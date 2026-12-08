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

describe('내 역할 바꾸기: 한 팀은 탱커 1 · 딜러 2 · 지원 2 (PLAN 16장)', () => {
  const ex = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });

  it('우리 팀에 탱커가 있는데 내가 탱커가 되면 그 탱커를 빼고, 딜러로 되돌리면 다시 넣음', () => {
    const s = ex();
    const r1 = changeRole(s, d, 'tank');
    expect(r1).toEqual({ out: ['reinhardt'], back: [], bench: [{ id: 'reinhardt', party: false }] });
    // 라인하르트 칸은 빈 딜러 칸이 되고 나머지는 제자리
    expect(s.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
    // 탱커 추천에서 라인하르트가 아군이 아니므로 후보가 되고, 시너지는 남은 아군과만
    const { ranking } = computeRanking(d, s);
    expect(ranking.every(r => d.by[r.id].role === 'tank')).toBe(true);
    expect(ranking.some(r => r.id === 'reinhardt')).toBe(true);
    expect(ranking[0].det.allies.map(a => a.id)).toEqual(['junkrat', 'moira', 'juno']);
    const r2 = changeRole(s, d, 'damage', r1.bench);
    expect(r2).toEqual({ out: [], back: ['reinhardt'], bench: [] });
    expect(s.allies).toEqual(EXAMPLE.allies);
  });

  it('딜러·지원처럼 두 칸인 역할: 칸 역할이 바뀌는 쪽 영웅을 빼고, 되돌리면 그 자리로', () => {
    const s = ex();
    const r1 = changeRole(s, d, 'support');
    expect(r1.out).toEqual(['moira']);
    expect(s.allies).toEqual(['reinhardt', 'junkrat', null, 'juno']);
    const r2 = changeRole(s, d, 'damage', r1.bench);
    expect(r2.back).toEqual(['moira']);
    expect(s.allies).toEqual(EXAMPLE.allies);
  });

  it('그 역할 칸이 비어 있으면 아무도 빼지 않음', () => {
    const s = ex({ allies: [null, 'junkrat', 'moira', 'juno'] });
    expect(changeRole(s, d, 'tank')).toEqual({ out: [], back: [], bench: [] });
    expect(s.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
  });

  it('뺀 영웅이 그사이 밴되면 돌아오지 않고 대기 목록에서도 지움', () => {
    const s = ex();
    const r1 = changeRole(s, d, 'tank');
    s.bans.push('reinhardt');
    expect(changeRole(s, d, 'damage', r1.bench)).toEqual({ out: [], back: [], bench: [] });
    expect(s.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
  });

  it('대기 영웅은 그 역할로 되돌릴 때만 돌아옴 (다른 역할의 빈 칸에는 넣지 않음)', () => {
    // 딜러 → 지원(모이라 빠짐) → 탱커: 라인하르트가 빠지고, 지원 칸이 하나 생기므로 모이라가 돌아옴
    const s = ex();
    const r1 = changeRole(s, d, 'support');
    const r2 = changeRole(s, d, 'tank', r1.bench);
    expect(r2.out).toEqual(['reinhardt']);
    expect(r2.back).toEqual(['moira']);
    expect(s.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
    // 모이라를 다시 빼도(밴 아님) 탱커에서 딜러로 바꿀 때는 지원 영웅이 돌아오지 않음
    const t = ex({ allies: ['reinhardt', 'junkrat', null, 'juno'] });
    expect(changeRole(t, d, 'tank', [{ id: 'moira', party: false }]).back).toEqual([]);
  });

  it('저장된 상태에 역할이 맞지 않는 칸의 영웅이 있으면 맞는 칸으로 옮기고, 자리가 없으면 뺌 (예전 버전)', () => {
    const s = norm({ ...structuredClone(EXAMPLE), role: 'tank', allies: ['junkrat', 'reinhardt', 'moira', 'juno'], party: [1, 2] }, d);
    expect(s.allies).toEqual(['junkrat', null, 'moira', 'juno']);
    expect(s.party).toEqual([2]);
    const e = norm({ ...structuredClone(EXAMPLE), enemies: ['tracer', 'junker-queen', 'cassidy', 'kiriko', 'ana'] }, d);
    expect(e.enemies).toEqual(['junker-queen', 'tracer', 'cassidy', 'kiriko', 'ana']);
    // 맞는 상태는 그대로 (빈 칸이 있어도 영웅을 앞으로 당기지 않음)
    const ok = norm({ ...structuredClone(EXAMPLE), allies: ['reinhardt', null, null, 'juno'], party: [2] }, d);
    expect(ok.allies).toEqual(['reinhardt', null, null, 'juno']);
    expect(ok.party).toEqual([2]);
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

  it('내 역할을 바꾸면 파티 표시가 그 아군 영웅을 따라감. 빠지는 파티원은 내 옛 역할 칸으로', () => {
    // 딜러 → 지원: 칸 역할이 탱·딜·지·지 → 탱·딜·딜·지. 2번 칸이 딜러 칸이 되어 모이라가 빠지고,
    // 모이라를 하던 파티원은 나와 역할을 맞바꿔 그 딜러 칸(영웅 모름)으로
    const s = ex({ party: [1, 2] });
    changeRole(s, d, 'support');
    expect(s.role).toBe('support');
    expect(s.allies).toEqual(['reinhardt', 'junkrat', null, 'juno']);
    expect(s.party).toEqual([1, 2]);
  });

  it('영웅이 없는 파티 칸은 역할이 그대로면 그 자리, 없어지면 내 옛 역할 칸으로', () => {
    // 딜러 → 탱커: 칸 역할이 딜·딜·지·지. 1번 딜러 칸은 그대로라 파티 표시도 그대로. 라인하르트는 빠짐
    const a = ex({ allies: ['reinhardt', null, 'moira', 'juno'], party: [1] });
    changeRole(a, d, 'tank');
    expect(a.allies).toEqual([null, null, 'moira', 'juno']);
    expect(a.party).toEqual([1]);
    // 빈 탱커 파티 칸은 내가 탱커가 되면 없어지므로, 그 파티원은 내 옛 역할(딜러) 칸으로
    const b = ex({ allies: [null, 'junkrat', 'moira', 'juno'], party: [0, 2] });
    changeRole(b, d, 'tank');
    expect(b.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
    expect(b.party).toEqual([0, 2]);
  });

  it('파티원 영웅이 빠졌다가 돌아오면 파티 표시도 그 영웅에게', () => {
    // 딜러 → 탱커: 라인하르트(파티원)가 빠지고 파티원은 빈 딜러 칸으로. 그 칸에 겐지를 넣고 다시 딜러로 바꾸면
    // 겐지가 빠지고 라인하르트와 파티 표시가 돌아옴. 다시 탱커로 바꾸면 겐지가 돌아옴
    const s = ex({ party: [0] });
    const r1 = changeRole(s, d, 'tank');
    expect(s.allies).toEqual([null, 'junkrat', 'moira', 'juno']);
    expect(s.party).toEqual([0]);
    expect(r1.bench).toEqual([{ id: 'reinhardt', party: true }]);
    s.allies[0] = 'genji';
    const r2 = changeRole(s, d, 'damage', r1.bench);
    expect(r2).toEqual({ out: ['genji'], back: ['reinhardt'], bench: [{ id: 'genji', party: true }] });
    expect(s.allies).toEqual(['reinhardt', 'junkrat', 'moira', 'juno']);
    expect(s.party).toEqual([0]);
    const r3 = changeRole(s, d, 'tank', r2.bench);
    expect(r3.back).toEqual(['genji']);
    expect(s.allies).toEqual(['genji', 'junkrat', 'moira', 'juno']);
    expect(s.party).toEqual([0]);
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
