import { describe, expect, it } from 'vitest';
import { computeRanking, indexData } from '../src/core/score.ts';
import { EXAMPLE, norm, summary } from '../src/core/state.ts';
import type { Hero, MapRec } from '../src/types.ts';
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
