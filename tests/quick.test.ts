import { describe, expect, it } from 'vitest';
import { applyPlan, clearTeams, newMatch, planHero, teamsEmpty } from '../src/core/quick.ts';
import { indexData } from '../src/core/score.ts';
import { EXAMPLE, MAX_BANS } from '../src/core/state.ts';
import type { Hero, MapRec, State } from '../src/types.ts';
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
