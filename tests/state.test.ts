import { describe, expect, it } from 'vitest';
import { partyCombos } from '../src/core/party.ts';
import { computeRanking, indexData } from '../src/core/score.ts';
import { EXAMPLE, changeRole, norm, normParty, summary } from '../src/core/state.ts';
import type { Hero, MapRec, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));

describe('저장된 상태 정리', () => {
  it('티어: 저장값이 없으면 전체 유저, 있으면 정리해서 유지', () => {
    expect(norm({}, d).tiers).toEqual(['All']);
    expect(norm({ tiers: ['Master', 'Diamond'] }, d).tiers).toEqual(['Diamond', 'Master']);
    expect(norm({ tiers: ['Iron'] }, d).tiers).toEqual(['All']);
  });

  it('티어가 없던 예전 저장값(프로토타입)도 그대로 읽음', () => {
    const old = { ...structuredClone(EXAMPLE), example: false } as Record<string, unknown>;
    delete old.tiers;
    const s = norm(old, d);
    expect(s.tiers).toEqual(['All']);
    expect(s.enemies).toEqual(EXAMPLE.enemies);
  });
});

describe('조합 복사 문구', () => {
  it('첫 줄에 점수에 쓴 통계의 티어를 적음', () => {
    const s = structuredClone(EXAMPLE);
    const { visible } = computeRanking(d, s);
    const lines = summary(s, d, visible, ['Diamond', 'Master']).split('\n');
    expect(lines[0]).toBe('[오버워치 픽 추천] 맵: 남극 반도 · 내 역할: 딜러 · 티어: 다이아몬드 · 마스터');
    expect(lines[4]).toBe('추천: 1. 캐서디 74점  2. 시온 71점  3. 리퍼 68점');
  });

  it('상대가 없으면 시작 픽 추천', () => {
    const s = { ...structuredClone(EXAMPLE), enemies: [null, null, null, null, null] };
    const { visible } = computeRanking(d, s);
    const lines = summary(s, d, visible, ['All']).split('\n');
    expect(lines[1]).toBe('상대: 없음');
    expect(lines[4]).toBe('시작 픽 추천: 1. 캐서디 71점  2. 리퍼 64점  3. 트레이서 60점');
  });
});

describe('파티 표시 (PLAN 15장)', () => {
  const ex = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });

  it('정리: 우리 팀 슬롯 번호(0~3)만, 겹치지 않게, 작은 번호부터 최대 2개', () => {
    expect(normParty([3, 1, 1, 5, -1, 0.5, '2', null])).toEqual([1, 3]);
    expect(normParty([2, 0, 1])).toEqual([0, 1]);
    expect(normParty('x')).toEqual([]);
    expect(norm({ party: [2, 2] }, d).party).toEqual([2]);
  });

  it('파티가 없던 예전 저장값은 빈 파티', () => {
    const old = { ...structuredClone(EXAMPLE) } as Record<string, unknown>;
    delete old.party;
    expect(norm(old, d).party).toEqual([]);
  });

  it('내 역할을 바꾸면 파티 표시가 그 아군 영웅을 따라감', () => {
    // 딜러 → 지원: 슬롯 역할이 탱·딜·지·지 → 탱·딜·딜·지. 주노는 남는 칸(2)으로, 모이라는 지원 칸(3)으로
    const s = ex({ party: [1, 2] });
    changeRole(s, d, 'support');
    expect(s.role).toBe('support');
    expect(s.allies).toEqual(['reinhardt', 'junkrat', 'juno', 'moira']);
    expect(s.party).toEqual([1, 3]);
  });

  it('영웅이 없는 파티 슬롯은 같은 역할의 빈 슬롯으로, 없으면 지움', () => {
    // 딜러 → 탱커: 슬롯 역할이 딜·딜·지·지. 빈 딜러 파티 슬롯(1)은 빈 딜러 칸으로
    const a = ex({ allies: ['reinhardt', null, 'moira', 'juno'], party: [1] });
    changeRole(a, d, 'tank');
    expect(a.allies).toEqual(['reinhardt', null, 'moira', 'juno']);
    expect(a.party).toEqual([1]);
    // 빈 탱커 파티 슬롯은 내가 탱커가 되면 갈 곳이 없음
    const b = ex({ allies: [null, 'junkrat', 'moira', 'juno'], party: [0, 2] });
    changeRole(b, d, 'tank');
    expect(b.party).toEqual([b.allies.indexOf('moira')]);
  });

  it('조합 복사: 파티 조합 1위를 한 줄로', () => {
    const s = ex({ party: [0] });
    const { visible } = computeRanking(d, s);
    const top = partyCombos(d, s)!.combos[0];
    const lines = summary(s, d, visible, ['All'], top).split('\n');
    expect(lines).toHaveLength(6);
    expect(lines[5]).toBe(`파티 조합: 나 ${d.by[top.picks[0].ev.id].name} · 탱커 ${d.by[top.picks[1].ev.id].name} (평균 ${top.score}점)`);
    expect(summary(s, d, visible, ['All']).split('\n')).toHaveLength(5);
  });
});
