import { describe, expect, it } from 'vitest';
import { applyPlan, applyTap, boardOrder, clearTeams, newMatch, planHero, tapHero, teamsEmpty } from '../src/core/quick.ts';
import { indexData } from '../src/core/score.ts';
import { EXAMPLE, MAX_BANS } from '../src/core/state.ts';
import type { Hero, MapRec, MapStat, Role, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));
/** 예시 조합: 내 역할 딜러, 상대 정커퀸 · 트레이서 · 캐서디 · 키리코 · 아나, 우리 라인하르트 · 정크랫 · 모이라 · 주노, 밴 둠피스트 · 자리야 */
const example = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });

describe('planHero: 넣을 곳만 정하면 칸은 영웅 역할로', () => {
  it('같은 역할의 빈 칸이 있으면 앞쪽 빈 칸에', () => {
    const s = example({ enemies: ['junker-queen', null, 'cassidy', null, null] });
    expect(planHero(s, d, 'enemies', 'genji')).toEqual({ kind: 'put', team: 'enemies', slot: 1, out: null });
    expect(planHero(s, d, 'enemies', 'ana')).toEqual({ kind: 'put', team: 'enemies', slot: 3, out: null });
  });

  it('칸이 하나뿐인 역할(상대 탱커)이 찼으면 그 영웅과 바꿈', () => {
    expect(planHero(example(), d, 'enemies', 'winston')).toEqual({ kind: 'put', team: 'enemies', slot: 0, out: 'junker-queen' });
  });

  it('칸이 둘인 역할이 다 찼으면 바꿀 칸을 고르게 함', () => {
    expect(planHero(example(), d, 'enemies', 'genji')).toEqual({ kind: 'choose', team: 'enemies', slots: [1, 2] });
  });

  it('우리 팀은 내 역할 한 칸을 뺀 칸: 딜러인 나와 같은 역할은 한 칸이라 바꿈, 탱커인 나와 같은 역할은 넣을 수 없음', () => {
    expect(planHero(example(), d, 'allies', 'genji')).toEqual({ kind: 'put', team: 'allies', slot: 1, out: 'junkrat' });
    expect(planHero(example({ role: 'tank', allies: [null, null, null, null] }), d, 'allies', 'winston')).toEqual({ kind: 'no', why: 'me' });
  });

  it('밴된 영웅, 그 팀에 이미 있는 영웅은 넣지 않음. 다른 팀에 있는 영웅(미러)은 넣음', () => {
    expect(planHero(example(), d, 'enemies', 'zarya')).toEqual({ kind: 'no', why: 'banned' });
    expect(planHero(example(), d, 'enemies', 'tracer')).toEqual({ kind: 'no', why: 'dup' });
    expect(planHero(example({ enemies: [null, null, null, null, null] }), d, 'enemies', 'reinhardt').kind).toBe('put');
  });

  it(`밴: 이미 밴한 영웅과 ${MAX_BANS}명이 찬 뒤는 안 됨`, () => {
    expect(planHero(example(), d, 'bans', 'tracer')).toEqual({ kind: 'ban' });
    expect(planHero(example(), d, 'bans', 'zarya')).toEqual({ kind: 'no', why: 'banDup' });
    const full = example({ bans: ['doomfist', 'zarya', 'sigma', 'orisa', 'mei', 'echo'] });
    expect(planHero(full, d, 'bans', 'tracer')).toEqual({ kind: 'no', why: 'banFull' });
  });
});

describe('applyPlan', () => {
  it('put과 고른 칸의 choose는 그 칸에 넣음. choose에 칸이 없거나 그 계획의 칸이 아니면 바꾸지 않음', () => {
    const s = example();
    expect(applyPlan(s, planHero(s, d, 'enemies', 'winston'), 'winston')).toBe(true);
    expect(s.enemies[0]).toBe('winston');
    const plan = planHero(s, d, 'enemies', 'genji');
    expect(applyPlan(s, plan, 'genji')).toBe(false);
    expect(applyPlan(s, plan, 'genji', 3)).toBe(false);
    expect(applyPlan(s, plan, 'genji', 2)).toBe(true);
    expect(s.enemies).toEqual(['winston', 'tracer', 'genji', 'kiriko', 'ana']);
  });

  it('밴하면 두 팀에서 뺌. no는 아무것도 바꾸지 않음', () => {
    const s = example({ allies: ['reinhardt', 'tracer', 'moira', 'juno'] });
    expect(applyPlan(s, planHero(s, d, 'bans', 'tracer'), 'tracer')).toBe(true);
    expect(s.bans).toEqual(['doomfist', 'zarya', 'tracer']);
    expect(s.enemies[1]).toBeNull();
    expect(s.allies[1]).toBeNull();
    const before = structuredClone(s);
    expect(applyPlan(s, planHero(s, d, 'enemies', 'zarya'), 'zarya')).toBe(false);
    expect(s).toEqual(before);
  });
});

describe('clearTeams (전체 비우기)', () => {
  it('두 팀 · 밴 · 고른 영웅만 비우고 맵 · 공수와 나머지는 그대로', () => {
    const s = example({ side: 'def', sel: 'cassidy', pool: ['genji'], tiers: ['Gold'], party: [1] });
    expect(teamsEmpty(s)).toBe(false);
    clearTeams(s);
    expect(s).toEqual({
      ...example({ side: 'def', pool: ['genji'], tiers: ['Gold'], party: [1] }),
      allies: [null, null, null, null],
      enemies: [null, null, null, null, null],
      bans: [],
      sel: null,
    });
    expect(teamsEmpty(s)).toBe(true);
  });

  it('밴만 남아 있어도 비지 않은 것', () => {
    expect(teamsEmpty(example({ allies: [null, null, null, null], enemies: [null, null, null, null, null] }))).toBe(false);
  });
});

describe('newMatch', () => {
  it('맵 · 공수 · 두 팀 · 밴 · 고른 영웅만 비우고 나머지는 그대로', () => {
    const s = example({ side: 'def', sel: 'cassidy', pool: ['genji'], tiers: ['Gold'], party: [1] });
    newMatch(s);
    expect(s).toEqual({
      ...example({ pool: ['genji'], tiers: ['Gold'], party: [1] }),
      map: '',
      side: 'atk',
      allies: [null, null, null, null],
      enemies: [null, null, null, null, null],
      bans: [],
      sel: null,
    });
  });
});

describe('tapHero · applyTap (휴대폰 판, PLAN 27장): 넣은 영웅을 다시 누르면 뺌', () => {
  it('넣을 곳의 팀에 이미 있으면 그 칸에서 뺌. 다른 팀에 있는 영웅(미러)은 넣음', () => {
    const s = example();
    const tap = tapHero(s, d, 'enemies', 'tracer');
    expect(tap).toEqual({ kind: 'remove', team: 'enemies', slot: 1 });
    expect(applyTap(s, tap, 'tracer')).toBe(true);
    expect(s.enemies).toEqual(['junker-queen', null, 'cassidy', 'kiriko', 'ana']);
    expect(tapHero(s, d, 'allies', 'cassidy')).toEqual({ kind: 'put', team: 'allies', slot: 1, out: 'junkrat' });
  });

  it('밴: 밴한 영웅이면 밴을 풀고, 아니면 밴함(두 팀에서 뺌)', () => {
    const s = example();
    expect(tapHero(s, d, 'bans', 'zarya')).toEqual({ kind: 'unban' });
    expect(applyTap(s, { kind: 'unban' }, 'zarya')).toBe(true);
    expect(s.bans).toEqual(['doomfist']);
    expect(applyTap(s, { kind: 'unban' }, 'zarya')).toBe(false);
    const ban = tapHero(s, d, 'bans', 'tracer');
    expect(ban).toEqual({ kind: 'ban' });
    expect(applyTap(s, ban, 'tracer')).toBe(true);
    expect(s.bans).toEqual(['doomfist', 'tracer']);
    expect(s.enemies[1]).toBeNull();
  });

  it('그 밖에는 planHero와 같음: 밴된 영웅, 내 자리, 바꾸기, 바꿀 칸 고르기', () => {
    const s = example();
    const cases = [
      ['enemies', 'zarya'],
      ['enemies', 'winston'],
      ['enemies', 'genji'],
      ['allies', 'ana'],
      ['bans', 'genji'],
    ] as const;
    for (const [t, id] of cases) expect(tapHero(s, d, t, id)).toEqual(planHero(s, d, t, id));
    expect(tapHero(example({ role: 'tank', allies: [null, null, null, null] }), d, 'allies', 'winston')).toEqual({ kind: 'no', why: 'me' });
    const choose = tapHero(s, d, 'enemies', 'genji');
    expect(applyTap(s, choose, 'genji')).toBe(false);
    expect(applyTap(s, choose, 'genji', 1)).toBe(true);
    expect(s.enemies[1]).toBe('genji');
  });

  it('뺄 칸의 영웅이 그사이 바뀌었으면 바꾸지 않음', () => {
    const s = example();
    expect(applyTap(s, { kind: 'remove', team: 'enemies', slot: 1 }, 'cassidy')).toBe(false);
    expect(s.enemies[1]).toBe('tracer');
  });
});

describe('boardOrder (휴대폰 판의 초상화 순서, PLAN 27장)', () => {
  /** 시즌 픽률: 탱커 t1 10 · t2 30, 딜러 d1 20 · d2 60 · d3 20, 지원 s1 · s2 50. 맵 m에는 딜러 통계만 (d1 5 · d2 1 · d3 9) */
  const mini = () => {
    const ids: [string, Role, number][] = [
      ['t1', 'tank', 10],
      ['t2', 'tank', 30],
      ['d1', 'damage', 20],
      ['d2', 'damage', 60],
      ['d3', 'damage', 20],
      ['s1', 'support', 50],
      ['s2', 'support', 50],
    ];
    const heroes: Hero[] = ids.map(([id, role, pick]) => ({ id, name: id, en: id, role, sub: '', page: '', mu: '.......', sy: '.......', tier: 'B', meta: 50, win: 50, pick, ban: 0 }));
    const st = (pick: number): MapStat => ['B', 50, 50, 50, 50, pick, 0];
    const m: MapRec = { id: 'm', name: 'm', mode: '쟁탈', slug: 'm', page: '', sym: true, atk: [], def: [], st: { d1: st(5), d2: st(1), d3: st(9) } };
    return indexData(heroes, [m]);
  };

  it('역할마다 픽률이 높은 순, 같으면 d.heroes 순서. 맵이 없으면 시즌 픽률', () => {
    expect(boardOrder(mini(), '')).toEqual([
      { role: 'tank', ids: ['t2', 't1'] },
      { role: 'damage', ids: ['d2', 'd1', 'd3'] },
      { role: 'support', ids: ['s1', 's2'] },
    ]);
  });

  it('맵을 고르면 그 맵 픽률. 그 역할의 맵 통계가 없으면 그 역할만 시즌 픽률', () => {
    expect(boardOrder(mini(), 'm')).toEqual([
      { role: 'tank', ids: ['t2', 't1'] },
      { role: 'damage', ids: ['d3', 'd1', 'd2'] },
      { role: 'support', ids: ['s1', 's2'] },
    ]);
  });

  it('스냅샷: 모든 영웅이 한 번씩(밴된 영웅도). 남극 반도면 그 맵 픽률 순이라 시즌 순과 다름', () => {
    const b = boardOrder(d, '남극-반도');
    expect(b.map(g => g.role)).toEqual(['tank', 'damage', 'support']);
    expect(b.flatMap(g => g.ids).sort()).toEqual(d.heroes.map(h => h.id).sort());
    for (const g of b) {
      expect(g.ids.every(id => d.by[id].role === g.role)).toBe(true);
      const p = g.ids.map(id => d.mapBy['남극-반도'].st[id][5]);
      expect(p).toEqual([...p].sort((x, y) => y - x));
    }
    expect(b[0].ids.slice(0, 3)).toEqual(['reinhardt', 'orisa', 'junker-queen']);
    expect(boardOrder(d, '')[0].ids.slice(0, 3)).toEqual(['reinhardt', 'orisa', 'sigma']);
    expect(b[0].ids).toContain('doomfist');
  });
});
