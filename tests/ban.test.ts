import { describe, expect, it } from 'vitest';
import { BAN_RECS, MIN_GAIN, banPhase, banRecs } from '../src/core/ban.ts';
import { indexData, pairVal } from '../src/core/score.ts';
import { EXAMPLE, MAX_BANS, noMates } from '../src/core/state.ts';
import { teamOf, winChance, winPrep } from '../src/core/win.ts';
import type { Hero, HeroId, MapRec, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const heroes = readJson<Hero[]>(SNAPSHOT, 'heroes.json');
const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
const d = indexData(heroes, maps);
const NO_ENEMY: (HeroId | null)[] = [null, null, null, null, null];
/** 예시 조합에서 상대 팀만 비운 것 (밴 단계): 남극 반도 · 공격 · 딜러, 우리 팀 라인하르트 · 정크랫 · 모이라 · 주노, 밴 둠피스트 · 자리야 */
const phase = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), enemies: [...NO_ENEMY], ...patch });

/** 하나씩 밴해 본 오름폭 (%p) */
function bruteGain(s: State, me: HeroId | null, id: HeroId): number {
  const team = teamOf(s.allies, me);
  const before = winChance(winPrep(d, s), team).p;
  return 100 * (winChance(winPrep(d, { ...s, bans: [...s.bans, id] }), team).p - before);
}

describe('밴 추천 (PLAN 24장)', () => {
  it('밴 단계: 상대 팀이 비어 있고 밴할 자리가 남았을 때만', () => {
    expect(banPhase(phase())).toBe(true);
    expect(banPhase(phase({ enemies: ['tracer', null, null, null, null] }))).toBe(false);
    const full = heroes.slice(0, MAX_BANS).map(h => h.id);
    expect(banPhase(phase({ bans: full }))).toBe(false);
    expect(banRecs(d, phase({ enemies: [...EXAMPLE.enemies] }), 'cassidy')).toEqual([]);
    expect(banRecs(d, phase({ bans: full }), 'cassidy')).toEqual([]);
  });

  it('하나씩 밴해 본 오름폭과 같고, 많이 오르는 순으로 MIN_GAIN 이상만 최대 3명', () => {
    const s = phase();
    const recs = banRecs(d, s, 'cassidy');
    const ours = new Set(['cassidy', ...s.allies]);
    const brute = heroes
      .filter(h => !s.bans.includes(h.id) && !ours.has(h.id))
      .map(h => ({ id: h.id, gain: bruteGain(s, 'cassidy', h.id) }))
      .filter(x => x.gain >= MIN_GAIN)
      .sort((a, b) => b.gain - a.gain);
    expect(BAN_RECS).toBe(3);
    expect(recs).toHaveLength(Math.min(3, brute.length));
    expect(recs.map(r => r.id)).toEqual(brute.slice(0, 3).map(x => x.id));
    recs.forEach((r, i) => {
      expect(r.gain).toBeCloseTo(brute[i].gain, 10);
      expect(100 * r.p).toBeCloseTo(100 * winChance(winPrep(d, { ...s, bans: [...s.bans, r.id] }), teamOf(s.allies, 'cassidy')).p, 10);
      expect(r.parts.heroes + r.parts.counter + r.parts.syn).toBeCloseTo(r.gain, 10);
    });
    expect(banRecs(d, s, 'cassidy', 99).length).toBe(brute.length);
  });

  it('이미 밴한 영웅 · 우리 팀 · 나 · 주력 영웅은 추천하지 않음', () => {
    const s = phase();
    const all = banRecs(d, s, 'cassidy', 99);
    const top = all[0].id;
    const ids = all.map(r => r.id);
    for (const x of ['cassidy', ...s.bans, ...s.allies]) expect(ids).not.toContain(x);
    const pooled = banRecs(d, phase({ pool: [top, 'cassidy'] }), 'cassidy', 99);
    expect(pooled.map(r => r.id)).toEqual(ids.filter(x => x !== top));
    // 주력 영웅은 후보에서만 빠지고 계산은 그대로
    pooled.forEach(r => expect(r.gain).toBeCloseTo(all.find(x => x.id === r.id)!.gain, 12));
  });

  it('파티원의 주력 영웅도 추천하지 않음: 파티 표시를 한 칸의 설정만 (PLAN 25장)', () => {
    const all = banRecs(d, phase(), 'cassidy', 99).map(r => r.id);
    const [a, b] = all;
    const mates = noMates();
    mates[0] = { pool: [a], only: false };
    mates[3] = { pool: [b], only: true };
    expect(banRecs(d, phase({ party: [0, 3], mates }), 'cassidy', 99).map(r => r.id)).toEqual(all.filter(x => x !== a && x !== b));
    expect(banRecs(d, phase({ party: [3], mates }), 'cassidy', 99).map(r => r.id)).toEqual(all.filter(x => x !== b));
  });

  it('나와 우리 팀이 모두 비면 추천 없음 (두 팀 빈 칸을 같은 영웅들로 채워서 밴해도 50%)', () => {
    expect(banRecs(d, phase({ allies: [null, null, null, null] }), null, 99)).toEqual([]);
  });

  it('내 역할이 아닌 영웅은 영웅 승률 몫이 0 (두 팀 빈 칸에서 똑같이 빠짐), 오름폭은 상성 · 궁합에서', () => {
    const s = phase({ allies: [null, null, null, null] });
    const all = banRecs(d, s, 'cassidy', 99);
    const other = all.filter(r => d.by[r.id].role !== 'damage');
    expect(other.length).toBeGreaterThan(0);
    for (const r of other) expect(Math.abs(r.parts.heroes)).toBeLessThan(1e-9);
  });

  it('나에게 매우 유리한 영웅으로 바꾸면 오름폭이 커지고 까닭(over)에 내가 들어감', () => {
    const s = phase();
    // 리퍼: 원래 오름폭이 0 근처(캐서디 상대로 불리)이고 이 맵에서 자주 나오는 영웅
    const target = 'reaper';
    expect(pairVal(d, target, 'cassidy', 'mu', true)).toBeLessThan(0);
    const before = bruteGain(s, 'cassidy', target);
    const hs = structuredClone(heroes);
    const set = (h: Hero, i: number, c: string) => {
      h.mu = h.mu.slice(0, i) + c + h.mu.slice(i + 1);
    };
    set(hs.find(h => h.id === target)!, d.ix.cassidy, '4');
    set(hs.find(h => h.id === 'cassidy')!, d.ix[target], '0');
    const d2 = indexData(hs, maps);
    expect(pairVal(d2, target, 'cassidy', 'mu', true)).toBe(2);
    const r = banRecs(d2, s, 'cassidy', 99).find(x => x.id === target)!;
    expect(r.gain).toBeGreaterThan(before + 0.1);
    expect(r.over[0]).toEqual({ id: 'cassidy', v: 2 });
  });

  it('over: 그 영웅이 0.5 이상 유리한 우리 팀 영웅만, 센 순', () => {
    const s = phase();
    for (const r of banRecs(d, s, 'cassidy', 99)) {
      const want = ['cassidy', ...s.allies]
        .filter((x): x is HeroId => !!x)
        .map(x => ({ id: x, v: pairVal(d, r.id, x, 'mu', true) }))
        .filter(o => o.v !== null && o.v >= 0.5);
      expect(r.over.map(o => o.id).sort()).toEqual(want.map(o => o.id).sort());
      for (let i = 1; i < r.over.length; i++) expect(r.over[i - 1].v).toBeGreaterThanOrEqual(r.over[i].v);
    }
  });

  it('예시 조합에서 상대만 비우면: 미즈키 +0.64 · 정커퀸 +0.54 · 시에라 +0.52 (캐서디, 스냅샷 2026-12-08, Americas · 전체 유저)', () => {
    const recs = banRecs(d, phase(), 'cassidy');
    expect(recs.map(r => [r.id, +r.gain.toFixed(2)])).toEqual([
      ['mizuki', 0.64],
      ['junker-queen', 0.54],
      ['sierra', 0.52],
    ]);
    // 정커퀸은 승률(55.5%)로, 시에라는 상성(캐서디 상대로 매우 유리)으로 오름
    const [, jq, si] = recs;
    expect(jq.parts.heroes).toBeGreaterThan(jq.parts.counter);
    expect(si.parts.counter).toBeGreaterThan(si.parts.heroes);
    expect(si.over[0]).toEqual({ id: 'cassidy', v: 2 });
  });
});
