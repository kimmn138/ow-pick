import { describe, expect, it } from 'vitest';
import { partyCombos, soloRankings } from '../src/core/party.ts';
import { evalHero, fieldFor, indexData } from '../src/core/score.ts';
import { EXAMPLE, allyRoles, noMates } from '../src/core/state.ts';
import type { Hero, HeroId, MapRec, Mate, PartyInput, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));
/** 예시 조합 (남극 반도 · 공격 · 딜러, 우리 팀 라인하르트 · 정크랫 · 모이라 · 주노) */
const example = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });
/** 파티원 설정: 슬롯 번호 → 주력 영웅. only = '주력 영웅만' */
const mates = (pools: Record<number, HeroId[]>, only = true): Mate[] => noMates().map((m, i) => (pools[i] ? { pool: pools[i], only } : m));

/** 비교 기준: 모든 조합을 evalHero로 하나씩 계산하고, 같은 팀(같은 역할끼리 영웅만 맞바꾼 것)은 하나로 묶음.
 *  주력 영웅 필터: 나는 내 것, 파티원은 그 파티원의 것(지금 영웅은 남김) */
function brute(s: PartyInput) {
  const ar = allyRoles(s.role);
  const roles = [s.role, ...s.party.map(i => ar[i])];
  const fixed = s.allies.map((a, i) => (s.party.includes(i) ? null : a));
  const field = fieldFor(d, s) ?? undefined;
  const allowed = (j: number, id: HeroId) => {
    if (j === 0) return !s.poolOnly || s.pool.includes(id);
    const slot = s.party[j - 1];
    const m = s.mates[slot];
    return !m.only || m.pool.includes(id) || id === s.allies[slot];
  };
  const cands = roles.map((r, j) => d.heroes.filter(h => h.role === r && !s.bans.includes(h.id) && !fixed.includes(h.id) && allowed(j, h.id)).map(h => h.id));
  const alliesOf = (ids: HeroId[], x: number) => {
    const put = (a: HeroId | null, i: number) => {
      const y = s.party.indexOf(i);
      return y >= 0 ? ids[y + 1] : a;
    };
    return x === 0 ? s.allies.map(put) : [ids[0], ...s.allies.map((a, i) => (i === s.party[x - 1] ? null : put(a, i)))];
  };
  const teams = new Map<string, { total: number; meta: number }>();
  const rec = (ids: HeroId[]) => {
    if (ids.length === roles.length) {
      const total = ids.reduce((a, id, x) => a + evalHero(d, { ...s, allies: alliesOf(ids, x) }, id, field).total, 0) / ids.length;
      teams.set([...ids].sort().join(','), { total, meta: ids.reduce((a, id) => a + d.by[id].meta, 0) });
      return;
    }
    for (const id of cands[ids.length]) if (!ids.includes(id)) rec([...ids, id]);
  };
  rec([]);
  return [...teams].sort((a, b) => b[1].total - a[1].total || b[1].meta - a[1].meta || (a[0] < b[0] ? -1 : 1));
}

const teamOf = (c: { picks: { ev: { id: HeroId } }[] }) =>
  c.picks
    .map(p => p.ev.id)
    .sort()
    .join(',');

describe('파티 조합: 모든 조합을 evalHero로 직접 계산한 것과 같음 (PLAN 15장)', () => {
  const cases: [string, Partial<State>][] = [
    ['2인큐 · 탱커 파티원', { party: [0] }],
    ['3인큐 · 탱커 + 지원', { party: [0, 2] }],
    ['3인큐 · 같은 역할(딜러) 파티원 + 지원', { party: [1, 2] }],
    ['2인큐 · 시작 픽(상대 없음)', { party: [3], enemies: [null, null, null, null, null] }],
    ['2인큐 · 우리 팀 빈칸, 맵 없음', { party: [1], allies: [null, null, null, null], map: '' }],
    ['2인큐 · 탱커 파티원은 주력 영웅만 (PLAN 25장)', { party: [0], mates: mates({ 0: ['winston', 'sigma', 'ana'] }) }],
    [
      '3인큐 · 나와 딜러 · 지원 파티원 모두 주력 영웅만 (PLAN 25장)',
      { party: [1, 2], pool: ['reaper', 'genji', 'tracer'], poolOnly: true, mates: mates({ 1: ['genji', 'sojourn'], 2: ['kiriko'] }) },
    ],
  ];
  for (const [name, patch] of cases)
    it(name, () => {
      const s = example(patch);
      const want = brute(s).slice(0, 5);
      const got = partyCombos(d, s)!;
      expect(got.combos.map(teamOf)).toEqual(want.map(([team]) => team));
      got.combos.forEach((c, i) => {
        expect(c.total).toBeCloseTo(want[i][1].total, 12);
        expect(c.score).toBe(Math.round(Math.max(0, Math.min(100, 50 + 25 * c.total))));
      });
    });
});

describe('파티 조합 규칙', () => {
  it('파티를 표시하지 않으면 null', () => {
    expect(partyCombos(d, example())).toBeNull();
  });

  it('조합 total = 파티원 evalHero total의 평균. 각자의 아군 = 파티가 아닌 아군 + 다른 파티원', () => {
    const s = example({ party: [0, 2] });
    const c = partyCombos(d, s)!.combos[0];
    const [me, tank, sup] = c.picks;
    expect([me.slot, tank.slot, sup.slot]).toEqual([null, 0, 2]);
    expect(me.ev).toEqual(evalHero(d, { ...s, allies: [tank.ev.id, 'junkrat', sup.ev.id, 'juno'] }, me.ev.id));
    expect(tank.ev).toEqual(evalHero(d, { ...s, allies: [me.ev.id, 'junkrat', sup.ev.id, 'juno'] }, tank.ev.id));
    expect(sup.ev).toEqual(evalHero(d, { ...s, allies: [me.ev.id, tank.ev.id, 'junkrat', 'juno'] }, sup.ev.id));
    expect(c.total).toBeCloseTo((me.ev.total + tank.ev.total + sup.ev.total) / 3, 12);
  });

  it('후보: 파티원은 그 슬롯 역할, 밴과 파티가 아닌 아군은 빠지고, 한 조합 안에서 겹치지 않음', () => {
    const s = example({ party: [0, 1] });
    const all = partyCombos(d, s, 10000)!.combos;
    expect(all.length).toBeGreaterThan(100);
    for (const c of all) {
      const ids = c.picks.map(p => p.ev.id);
      expect(c.picks.map(p => d.by[p.ev.id].role)).toEqual(['damage', 'tank', 'damage']);
      expect(c.picks.map(p => p.role)).toEqual(['damage', 'tank', 'damage']);
      expect(new Set(ids).size).toBe(3);
      for (const x of ['doomfist', 'zarya', 'moira', 'juno']) expect(ids).not.toContain(x);
    }
    // 파티원의 지금 영웅(라인하르트, 정크랫)은 조합에 다시 들어갈 수 있음 (고정 아군이 아니므로)
    expect(all.some(c => c.picks.some(p => p.ev.id === 'reinhardt'))).toBe(true);
    expect(all.some(c => c.picks.some(p => p.ev.id === 'junkrat'))).toBe(true);
  });

  it('내 주력 영웅 필터는 나에게만 (파티원은 그 파티원의 필터, PLAN 25장)', () => {
    const s = example({ party: [2], pool: ['reaper', 'genji', 'ana'], poolOnly: true });
    const all = partyCombos(d, s, 10000)!.combos;
    expect(new Set(all.map(c => c.picks[0].ev.id))).toEqual(new Set(['reaper', 'genji']));
    expect(new Set(all.map(c => c.picks[1].ev.id)).size).toBeGreaterThan(5);
    // 내 역할 주력 영웅이 없으면 조합이 없음
    expect(partyCombos(d, example({ party: [2], pool: ['ana'], poolOnly: true }))).toEqual({ combos: [], base: null });
  });

  it('같은 역할 두 사람이 영웅만 맞바꾼 조합은 한 줄. 파티원이 지금 영웅을 그대로 쓰는 쪽으로', () => {
    const s = example({ party: [1] });
    const all = partyCombos(d, s, 10000)!.combos;
    const teams = all.map(teamOf);
    expect(new Set(teams).size).toBe(teams.length);
    const withJunkrat = all.filter(c => c.picks.some(p => p.ev.id === 'junkrat'));
    expect(withJunkrat.length).toBeGreaterThan(0);
    expect(withJunkrat.every(c => c.picks[1].ev.id === 'junkrat' && c.picks[1].cur === 'junkrat')).toBe(true);
  });

  it('기준선: 파티원은 지금 영웅 그대로, 나만 가장 좋은 영웅', () => {
    const s = example({ party: [0, 2] });
    const { base } = partyCombos(d, s)!;
    expect(base!.picks.slice(1).map(p => p.ev.id)).toEqual(['reinhardt', 'moira']);
    const keep = brute(s).filter(([team]) => team.split(',').includes('reinhardt') && team.split(',').includes('moira'));
    expect(teamOf(base!)).toBe(keep[0][0]);
    expect(base!.total).toBeCloseTo(keep[0][1].total, 12);
  });

  it('기준선이 없는 경우: 파티원 슬롯이 비었거나, 그 영웅을 고를 수 없을 때(밴)', () => {
    expect(partyCombos(d, example({ party: [0], allies: [null, 'junkrat', 'moira', 'juno'] }))!.base).toBeNull();
    expect(partyCombos(d, example({ party: [0], bans: ['reinhardt'] }))!.base).toBeNull();
  });
});

describe('파티원 혼자 바꿀 때 (PLAN 21장)', () => {
  const count = (role: string) => d.heroes.filter(h => h.role === role).length;

  it('파티를 표시하지 않으면 빈 목록', () => {
    expect(soloRankings(d, example(), 'cassidy')).toEqual([]);
  });

  it('파티원마다 그 슬롯 역할 영웅을 evalHero로 계산한 순위. 파티원의 아군 = 나 + 다른 아군 3칸', () => {
    const s = example({ party: [0, 2] });
    const solos = soloRankings(d, s, 'cassidy');
    expect(solos.map(x => [x.slot, x.role, x.cur])).toEqual([
      [0, 'tank', 'reinhardt'],
      [2, 'support', 'moira'],
    ]);
    for (const x of solos) {
      const allies = ['cassidy', ...s.allies.map((a, i) => (i === x.slot ? null : a))];
      const want = d.heroes
        .filter(h => h.role === x.role && !s.bans.includes(h.id) && !allies.includes(h.id))
        .map(h => evalHero(d, { ...s, allies }, h.id))
        .sort((a, b) => b.total - a.total || d.by[b.id].meta - d.by[a.id].meta);
      expect(x.ranking).toEqual(want.map((r, i) => ({ ...r, rank: i + 1 })));
    }
  });

  it('후보: 밴 · 다른 아군 · 나는 빠지고 지금 그 슬롯의 영웅은 들어감. 주력 영웅 필터는 쓰지 않음', () => {
    const [tank] = soloRankings(d, example({ party: [0] }), 'cassidy');
    expect(tank.ranking.map(r => r.id)).toContain('reinhardt');
    expect(tank.ranking.map(r => r.id)).not.toContain('doomfist');
    expect(tank.ranking).toHaveLength(count('tank') - 2); // 밴 둠피스트 · 자리야
    const [dps, sup] = soloRankings(d, example({ party: [1, 2], pool: ['cassidy'], poolOnly: true }), 'cassidy');
    expect(dps.ranking.map(r => r.id)).toContain('junkrat');
    expect(dps.ranking.map(r => r.id)).not.toContain('cassidy');
    expect(dps.ranking).toHaveLength(count('damage') - 1); // 나(캐서디)만 빠짐
    expect(sup.ranking.map(r => r.id)).toContain('moira');
    expect(sup.ranking.map(r => r.id)).not.toContain('juno');
    expect(sup.ranking).toHaveLength(count('support') - 1); // 다른 아군(주노)만 빠짐
  });

  it('파티 조합과 같은 계산: 내 영웅이 같은 조합의 그 파티원 점수와 끝자리까지 같음', () => {
    const s = example({ party: [0] });
    const [tank] = soloRankings(d, s, 'cassidy');
    const combos = partyCombos(d, s, 10000)!.combos.filter(c => c.picks[0].ev.id === 'cassidy');
    expect(combos).toHaveLength(tank.ranking.length);
    for (const r of tank.ranking) expect({ ...combos.find(c => c.picks[1].ev.id === r.id)!.picks[1].ev, rank: r.rank }).toEqual(r);
  });

  it('내 영웅이 없으면(null) 파티원의 아군은 다른 아군 3칸만', () => {
    const s = example({ party: [0] });
    const [tank] = soloRankings(d, s, null);
    const top = tank.ranking[0];
    expect(top).toEqual({ ...evalHero(d, { ...s, allies: [null, null, 'junkrat', 'moira', 'juno'] }, top.id), rank: 1 });
    expect(top.det.allies.map(a => a.id)).toEqual(['junkrat', 'moira', 'juno']);
  });

  it('시작 픽(상대 없음)은 내 순위와 같은 예상 상대로, 빈 파티원 슬롯은 지금 영웅 없이', () => {
    const s = example({ party: [3], allies: ['reinhardt', 'junkrat', 'moira', null], enemies: [null, null, null, null, null] });
    const [sup] = soloRankings(d, s, 'cassidy');
    expect(sup.cur).toBeNull();
    expect(sup.ranking).toHaveLength(count('support') - 1); // 다른 아군(모이라)만 빠짐
    const top = sup.ranking[0];
    expect(top.det.exp).toBe(true);
    expect(top).toEqual({ ...evalHero(d, { ...s, allies: ['cassidy', 'reinhardt', 'junkrat', 'moira', null] }, top.id, fieldFor(d, s)!), rank: 1 });
  });
});

describe('파티원 주력 영웅 (PLAN 25장)', () => {
  const members = (s: State) => new Set(partyCombos(d, s, 10000)!.combos.map(c => c.picks[1].ev.id));

  it('필터를 켠 파티원은 주력 영웅과 지금 영웅 중에서만. 기준선(파티원은 지금 영웅 그대로)은 그대로', () => {
    const s = example({ party: [0], mates: mates({ 0: ['winston', 'sigma', 'ana'] }) });
    expect(members(s)).toEqual(new Set(['winston', 'sigma', 'reinhardt']));
    expect(partyCombos(d, s)!.base).toEqual(partyCombos(d, example({ party: [0] }))!.base);
  });

  it('필터를 끄면 주력 영웅이 있어도 모든 영웅 (주력 영웅이 없을 때와 같음)', () => {
    const s = example({ party: [0], mates: mates({ 0: ['winston'] }, false) });
    expect(partyCombos(d, s, 50)).toEqual(partyCombos(d, example({ party: [0] }), 50));
  });

  it('그 슬롯 역할 주력 영웅이 없으면 지금 영웅만, 슬롯도 비었으면 조합이 없음', () => {
    expect(members(example({ party: [0], mates: mates({ 0: ['ana'] }) }))).toEqual(new Set(['reinhardt']));
    const empty = example({ party: [0], allies: [null, 'junkrat', 'moira', 'juno'], mates: mates({ 0: ['ana'] }) });
    expect(partyCombos(d, empty)).toEqual({ combos: [], base: null });
    expect(soloRankings(d, empty, 'cassidy')[0].visible).toEqual([]);
  });

  it('같은 역할 두 사람이 맡을 영웅: 자기 주력 영웅을 맡는 사람이 많은 쪽, 같으면 내가 주력 영웅을 맡는 쪽', () => {
    // 딜러 파티원 슬롯을 비워서(지금 영웅 없음) '지금 영웅 그대로'가 순서를 정하지 않게
    const base = { party: [1], allies: ['reinhardt', null, 'moira', 'juno'] } satisfies Partial<State>;
    const top0 = partyCombos(d, example(base))!.combos[0];
    const [x, y] = top0.picks.map(p => p.ev.id);
    const top1 = partyCombos(d, example({ ...base, mates: mates({ 1: [x] }, false) }))!.combos[0];
    expect(teamOf(top1)).toBe(teamOf(top0));
    expect(top1.picks.map(p => p.ev.id)).toEqual([y, x]);
    // 나도 x가 주력 영웅이면 한 사람씩 같으므로 내가 x
    const top2 = partyCombos(d, example({ ...base, pool: [x], mates: mates({ 1: [x] }, false) }))!.combos[0];
    expect(top2.picks.map(p => p.ev.id)).toEqual([x, y]);
  });

  it('혼자 바꿀 때: visible은 주력 영웅과 지금 영웅만, ranking과 순위 번호는 그대로', () => {
    const s = example({ party: [0, 2], mates: mates({ 0: ['winston', 'sigma'], 2: ['kiriko'] }) });
    const [tank, sup] = soloRankings(d, s, 'cassidy');
    const [tank0, sup0] = soloRankings(d, example({ party: [0, 2] }), 'cassidy');
    expect(tank0.visible).toEqual(tank0.ranking);
    expect(tank.ranking).toEqual(tank0.ranking);
    expect(sup.ranking).toEqual(sup0.ranking);
    expect(tank.visible).toEqual(tank0.ranking.filter(r => ['winston', 'sigma', 'reinhardt'].includes(r.id)));
    expect(sup.visible.map(r => r.id).sort()).toEqual(['kiriko', 'moira']);
    // 필터는 그 파티원에게만: 다른 파티원 설정을 꺼도 이 파티원은 그대로
    const [, sup1] = soloRankings(d, example({ party: [0, 2], mates: mates({ 2: ['kiriko'] }) }), 'cassidy');
    expect(sup1.visible).toEqual(sup.visible);
  });
});
