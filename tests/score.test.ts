import { describe, expect, it } from 'vitest';
import { reasons } from '../src/core/reasons.ts';
import { computeRanking, evalHero, indexData, likelyEnemies, likelyTeam, sideRecs } from '../src/core/score.ts';
import { EXAMPLE } from '../src/core/state.ts';
import type { Hero, MapBase, MapRec, Role, State } from '../src/types.ts';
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
  it('상대가 없고 예상 상대(field)도 주지 않으면 상성 항목이 빠짐 (프로토타입)', () => {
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

describe('나무위키 맵 추천 픽과 공수 (PLAN 19장)', () => {
  const map = (sym: boolean, atk: MapBase['atk'], def: MapBase['def']): MapBase => ({ id: 'm', name: 'm', mode: sym ? '밀기' : '호위', slug: 'm', page: '', sym, atk, def });

  it('공수가 있는 맵은 고른 쪽 추천만', () => {
    const m = map(false, [['a', null]], [['b', '메모']]);
    expect(sideRecs(m, 'atk')).toEqual([['a', null]]);
    expect(sideRecs(m, 'def')).toEqual([['b', '메모']]);
  });

  it('공수 구분이 없는 맵은 공격 · 수비 추천을 합침: 공격 쪽 순서 뒤에 수비 쪽에만 있는 영웅, 메모는 공격 쪽 것이 없으면 수비 쪽 것', () => {
    const m = map(
      true,
      [
        ['a', null],
        ['b', '공격 메모'],
        ['c', null],
      ],
      [
        ['d', null],
        ['a', '수비 메모'],
        ['b', '다른 메모'],
      ],
    );
    const both = [
      ['a', '수비 메모'],
      ['b', '공격 메모'],
      ['c', null],
      ['d', null],
    ];
    expect(sideRecs(m, 'atk')).toEqual(both);
    expect(sideRecs(m, 'def')).toEqual(both);
    // 데이터는 그대로
    expect(m.atk[0]).toEqual(['a', null]);
    expect(m.def).toHaveLength(3);
  });

  it('점수: 공수 구분이 없는 맵에서는 수비 쪽에만 추천된 영웅도 공격일 때 맵 추천(+0.4)을 받음', () => {
    const before = evalHero(d, example(), 'cassidy');
    expect(before.det.rec).toEqual(['cassidy', null]);
    const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
    const m = maps.find(x => x.id === '남극-반도')!;
    m.atk = m.atk.filter(r => r[0] !== 'cassidy');
    const merged = evalHero(indexData(d.heroes, maps), example(), 'cassidy');
    expect(merged.det.rec).toEqual(['cassidy', null]);
    expect(merged.comp.map).toBe(before.comp.map);
    // 공수가 있는 맵이었다면 공격 추천에 없으니 가산점이 빠짐
    m.sym = false;
    const atkOnly = evalHero(indexData(d.heroes, maps), example(), 'cassidy');
    expect(atkOnly.det.rec).toBeNull();
    expect(atkOnly.comp.map).toBeCloseTo(before.comp.map! - 0.4, 12);
  });
});

describe('시작 픽: 상대를 모를 때 예상 상성 (PLAN 15장)', () => {
  const noEnemy = (patch: Partial<State> = {}) => example({ enemies: [null, null, null, null, null], ...patch });
  const roleSum = (f: { id: string; n: number }[], role: Role) => f.filter(x => d.by[x.id].role === role).reduce((a, x) => a + x.n, 0);

  // 손으로 풀 수 있는 작은 데이터. mu의 i번째 글자 = heroes[i]에 대한 평가 ('4' 매우 유리 … '0' 매우 불리, '.' 없음)
  const mini = () => {
    const ids: [string, Role, number][] = [
      ['t1', 'tank', 30],
      ['t2', 'tank', 10],
      ['d1', 'damage', 20],
      ['d2', 'damage', 60],
      ['d3', 'damage', 20],
      ['s1', 'support', 50],
      ['s2', 'support', 50],
    ];
    const heroes: Hero[] = ids.map(([id, role, pick]) => ({
      id,
      name: id,
      en: id,
      role,
      sub: '',
      page: '',
      mu: id === 'd1' ? '42.1.30' : '.......',
      sy: '.......',
      tier: 'B',
      meta: 50,
      win: 50,
      pick,
      ban: 0,
    }));
    return indexData(heroes, []);
  };

  it('예상 상대: 기대 인원 = 슬롯 수 × 픽률 / 같은 역할 픽률 합 (맵을 고르지 않으면 시즌 픽률)', () => {
    const f = likelyEnemies(mini(), '', []);
    expect(f.map(x => [x.id, x.n])).toEqual([
      ['t1', 0.75],
      ['t2', 0.25],
      ['d1', 0.4],
      ['d2', 1.2],
      ['d3', 0.4],
      ['s1', 1],
      ['s2', 1],
    ]);
    // 밴된 영웅은 빠지고 남은 영웅끼리 나눔
    expect(likelyEnemies(mini(), '', ['t1']).filter(x => x.id.startsWith('t'))).toEqual([{ id: 't2', n: 1, pick: 10 }]);
  });

  it('예상 상성: 상성 평균을 기대 인원으로 가중 평균. 미러(d1)와 평가 없는 상대(d3)는 빼고 나눔', () => {
    const m = mini();
    const r = evalHero(m, { map: '', side: 'atk', allies: [], enemies: [], weights: { counter: 40, meta: 25, map: 20, syn: 15 } }, 'd1', likelyEnemies(m, '', []));
    // (0.75×2 + 0.25×0 + 1.2×(−1) + 1×1 + 1×(−2)) / (0.75 + 0.25 + 1.2 + 1 + 1) = −0.7 / 4.2
    expect(r.det.exp).toBe(true);
    expect(r.det.cMean).toBeCloseTo(-0.7 / 4.2, 12);
    expect(r.det.cN).toBe(5);
    expect(r.comp.counter).toBeCloseTo(-0.7 / 4.2 / 0.6, 12);
    // 상성 40 · 메타 25 (메타 50 → 0): total = 40 × 상성 / 65
    expect(r.total).toBeCloseTo((40 * (-0.7 / 4.2 / 0.6)) / 65, 12);
  });

  it('스냅샷: 역할별 기대 인원 합이 1 · 2 · 2이고 밴된 영웅은 없음. 맵을 고르면 그 맵 픽률', () => {
    const f = likelyEnemies(d, '남극-반도', EXAMPLE.bans);
    expect(roleSum(f, 'tank')).toBeCloseTo(1, 9);
    expect(roleSum(f, 'damage')).toBeCloseTo(2, 9);
    expect(roleSum(f, 'support')).toBeCloseTo(2, 9);
    expect(f.map(x => x.id)).not.toContain('doomfist');
    expect(f).toHaveLength(d.heroes.length - 2);
    expect(f.find(x => x.id === 'ana')!.pick).toBe(d.mapBy['남극-반도'].st.ana[5]);
    expect(likelyEnemies(d, '', []).find(x => x.id === 'ana')!.pick).toBe(d.by.ana.pick);
  });

  it('맵 표에 없는 영웅은 0명, 그 맵에 한 역할이 통째로 없으면 그 역할은 시즌 픽률', () => {
    const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
    const st = maps.find(m => m.id === '남극-반도')!.st;
    delete st.ana;
    for (const h of d.heroes) if (h.role === 'tank') delete st[h.id];
    const f = likelyEnemies(indexData(d.heroes, maps), '남극-반도', []);
    expect(f.find(x => x.id === 'ana')!.n).toBe(0);
    expect(roleSum(f, 'support')).toBeCloseTo(2, 9);
    expect(f.find(x => x.id === 'reinhardt')!.pick).toBe(d.by.reinhardt.pick);
    expect(roleSum(f, 'tank')).toBeCloseTo(1, 9);
  });

  it('자주 나오는 한 팀: 탱커 1 · 딜러 2 · 지원 2를 기대 인원 순으로', () => {
    const team = likelyTeam(d, likelyEnemies(d, '남극-반도', EXAMPLE.bans));
    expect(team.map(x => d.by[x.id].role)).toEqual(['tank', 'damage', 'damage', 'support', 'support']);
    expect(team.map(x => x.id)).toEqual(['reinhardt', 'cassidy', 'genji', 'moira', 'kiriko']);
  });

  it('상대가 없으면 순위에 예상 상성이 들어감 (스냅샷 예시 조합에서 상대만 비움)', () => {
    const { ranking, field } = computeRanking(d, noEnemy());
    expect(field).not.toBeNull();
    expect(ranking.every(r => r.det.exp && 'counter' in r.comp)).toBe(true);
    expect(ranking.slice(0, 3).map(r => [r.id, r.score])).toEqual([
      ['cassidy', 71],
      ['reaper', 64],
      ['tracer', 60],
    ]);
  });

  it('상대를 한 명이라도 넣으면 지금과 같은 계산 (예상 상대 없음)', () => {
    const s = noEnemy({ enemies: ['junker-queen', null, null, null, null] });
    const { ranking, field } = computeRanking(d, s);
    expect(field).toBeNull();
    expect(ranking[0]).toEqual({ ...evalHero(d, s, ranking[0].id), rank: 1 });
    expect(ranking.some(r => r.det.exp)).toBe(false);
  });

  it('이유 칩: 예상 상성이 ±0.3을 넘으면 "자주 나오는 상대에 유리/불리"', () => {
    const { ranking } = computeRanking(d, noEnemy());
    const chip = (id: string) => reasons(d, ranking.find(r => r.id === id)!).find(([, t]) => t.startsWith('자주 나오는'));
    const soldier = ranking.find(r => r.id === 'soldier-76')!;
    expect(soldier.det.cMean).toBeGreaterThan(0.3);
    expect(chip('soldier-76')).toEqual(['p1', '자주 나오는 상대에 유리']);
    expect(chip('genji')).toBeUndefined();
  });
});
