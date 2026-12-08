import { describe, expect, it } from 'vitest';
import { computeRanking, evalHero, indexData } from '../src/core/score.ts';
import { EXAMPLE } from '../src/core/state.ts';
import type { Hero, MapRec, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));
const example = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });
const top = (s: State, from: number, to: number) =>
  computeRanking(d, s)
    .ranking.slice(from, to)
    .map(r => [r.id, r.score]);

describe('예시 조합: 남극 반도 · 공격 · 딜러 (스냅샷 2026-12-08, Americas · 전체 유저)', () => {
  it('1~3위는 캐서디 74, 시온 71, 리퍼 68', () => {
    expect(top(example(), 0, 3)).toEqual([
      ['cassidy', 74],
      ['shion', 71],
      ['reaper', 68],
    ]);
  });

  it('4~8위도 프로토타입과 같음', () => {
    expect(top(example(), 3, 8)).toEqual([
      ['torbjorn', 65],
      ['soldier-76', 63],
      ['genji', 61],
      ['sojourn', 60],
      ['sierra', 57],
    ]);
  });

  it('캐서디 점수 분해: 상성 +0.833, 메타 +0.767, 맵 +1.471, 시너지 +1.000', () => {
    const r = evalHero(d, example(), 'cassidy');
    expect(r.comp.counter).toBeCloseTo(0.8333, 3);
    expect(r.comp.meta).toBeCloseTo(0.7667, 3);
    expect(r.comp.map).toBeCloseTo(1.4711, 3);
    expect(r.comp.syn).toBeCloseTo(1, 6);
    expect(r.total).toBeCloseTo(0.9692, 3);
    // 상대 팀에도 캐서디가 있어서 미러전 한 명은 상성 평균에서 빠짐
    expect(r.det.enemies.find(e => e.id === 'cassidy')?.mirror).toBe(true);
    expect(r.det.cN).toBe(4);
  });

  it('후보: 내 역할 영웅 중 우리 팀·밴은 빠지고 상대와 같은 영웅은 남음', () => {
    const ids = computeRanking(d, example()).ranking.map(r => r.id);
    const damage = d.heroes.filter(h => h.role === 'damage').map(h => h.id);
    expect(ids).not.toContain('junkrat');
    expect(ids).toContain('tracer');
    expect(ids).toContain('cassidy');
    expect(ids.every(id => damage.includes(id))).toBe(true);
    expect(ids).toHaveLength(damage.length - 1);
    const tanks = computeRanking(d, example({ role: 'tank' })).ranking.map(r => r.id);
    expect(tanks).not.toContain('doomfist');
    expect(tanks).not.toContain('zarya');
  });
});

describe('입력에 따라 빠지는 항목', () => {
  it('상대가 없으면 상성 항목이 빠짐', () => {
    const r = evalHero(d, example({ enemies: [null, null, null, null, null] }), 'cassidy');
    expect(Object.keys(r.comp)).toEqual(['syn', 'meta', 'map']);
  });

  it('우리 팀이 없으면 시너지 항목이 빠짐', () => {
    const r = evalHero(d, example({ allies: [null, null, null, null] }), 'cassidy');
    expect(Object.keys(r.comp)).toEqual(['counter', 'meta', 'map']);
  });

  it('맵을 고르지 않으면 맵 항목이 빠지고 메타는 시즌 Meta score', () => {
    const r = evalHero(d, example({ map: '' }), 'cassidy');
    expect(Object.keys(r.comp)).toEqual(['counter', 'syn', 'meta']);
    expect(r.comp.meta).toBeCloseTo((d.by.cassidy.meta - 50) / 6, 6);
    expect(r.det.st).toBeUndefined();
  });

  it('고른 티어의 맵 표에 없는 영웅(표본 부족)은 시즌 Meta score를 쓰고 맵 항목이 빠짐', () => {
    const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
    const before = evalHero(d, example(), 'cassidy');
    delete maps.find(m => m.id === '남극-반도')!.st.cassidy;
    const d2 = indexData(d.heroes, maps);
    const r = evalHero(d2, example(), 'cassidy');
    expect(Object.keys(r.comp)).toEqual(['counter', 'syn', 'meta']);
    expect(r.comp.meta).toBeCloseTo((d.by.cassidy.meta - 50) / 6, 6);
    expect(r.det.st).toBeUndefined();
    // 나무위키 추천 픽 정보는 통계와 상관없이 그대로
    expect(r.det.rec).toEqual(before.det.rec);
    // 다른 영웅은 그대로
    expect(evalHero(d2, example(), 'shion')).toEqual(evalHero(d, example(), 'shion'));
  });

  it('가중치를 모두 0으로 하면 모두 50점이고 시즌 Meta score 순으로 정렬', () => {
    const s = example({ weights: { counter: 0, meta: 0, map: 0, syn: 0 } });
    const { ranking } = computeRanking(d, s);
    expect(ranking.every(r => r.score === 50)).toBe(true);
    const metas = ranking.map(r => d.by[r.id].meta);
    expect(metas).toEqual([...metas].sort((a, b) => b - a));
  });

  it('주력 영웅만 보기: visible은 별 표시한 영웅만, 순위는 전체 기준', () => {
    const { visible } = computeRanking(d, example({ pool: ['reaper', 'genji'], poolOnly: true }));
    expect(visible.map(r => [r.id, r.rank])).toEqual([
      ['reaper', 3],
      ['genji', 6],
    ]);
  });
});
