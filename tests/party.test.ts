import { describe, expect, it } from 'vitest';
import { partyCombos } from '../src/core/party.ts';
import { evalHero, fieldFor, indexData } from '../src/core/score.ts';
import { EXAMPLE, allyRoles } from '../src/core/state.ts';
import type { Hero, HeroId, MapRec, PartyInput, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));
/** 예시 조합 (남극 반도 · 공격 · 딜러, 우리 팀 라인하르트 · 정크랫 · 모이라 · 주노) */
const example = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });

/** 비교 기준: 모든 조합을 evalHero로 하나씩 계산하고, 같은 팀(같은 역할끼리 영웅만 맞바꾼 것)은 하나로 묶음 */
function brute(s: PartyInput) {
  const ar = allyRoles(s.role);
  const roles = [s.role, ...s.party.map(i => ar[i])];
  const fixed = s.allies.map((a, i) => (s.party.includes(i) ? null : a));
  const field = fieldFor(d, s) ?? undefined;
  const cands = roles.map((r, j) =>
    d.heroes.filter(h => h.role === r && !s.bans.includes(h.id) && !fixed.includes(h.id) && (j > 0 || !s.poolOnly || s.pool.includes(h.id))).map(h => h.id),
  );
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

  it('주력 영웅 필터는 나에게만', () => {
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
