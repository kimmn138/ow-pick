import { describe, expect, it } from 'vitest';
import { indexData, likelyEnemies, pairVal } from '../src/core/score.ts';
import { EXAMPLE, SLOT_ROLES, allyRoles } from '../src/core/state.ts';
import { BETA, GAMMA, heroWinRates, noiseOf, teamOf, winChance, winPrep, winShares } from '../src/core/win.ts';
import type { GameData, Hero, HeroId, MapRec, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const heroes = readJson<Hero[]>(SNAPSHOT, 'heroes.json');
const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
const d = indexData(heroes, maps);
/** 예시 조합 (남극 반도 · 공격 · 딜러, 우리 팀 라인하르트 · 정크랫 · 모이라 · 주노, 상대 정커퀸 · 트레이서 · 캐서디 · 키리코 · 아나) */
const example = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });
const logit = (p: number) => Math.log(p / (1 - p));
const ids = (xs: readonly (HeroId | null)[]) => xs.filter((x): x is HeroId => !!x);

/** 맵 승률을 바꾼 데이터 */
function withMapWin(fn: (st: MapRec['st'][string], h: Hero) => void): GameData {
  const ms = structuredClone(maps);
  for (const m of ms) for (const h of heroes) if (m.st[h.id]) fn(m.st[h.id], h);
  return indexData(heroes, ms);
}

describe('영웅 승률 (PLAN 22장)', () => {
  it('맵 승률이 시즌 승률과 모두 같으면 잡음은 0', () => {
    const same = withMapWin((st, h) => {
      st[4] = h.win;
    });
    expect(noiseOf(same).c).toBe(0);
    expect(noiseOf(same).maps).toBe(maps.length);
  });

  it('맵 승률이 시즌 승률에서 멀리 벗어날수록 잡음이 큼', () => {
    const wide = withMapWin((st, h) => {
      st[4] = h.win + (st[5] < 5 ? 15 : -15);
    });
    expect(noiseOf(wide).c).toBeGreaterThan(noiseOf(d).c * 10);
  });

  it('맵을 고르지 않으면 시즌 승률을 50% 쪽으로 당긴 값', () => {
    const r = heroWinRates(d, '');
    d.heroes.forEach((h, i) => {
      expect(r[i]).toBeGreaterThanOrEqual(Math.min(h.win, 50) - 1e-9);
      expect(r[i]).toBeLessThanOrEqual(Math.max(h.win, 50) + 1e-9);
    });
    // 픽률이 높은 영웅은 거의 그대로
    const top = [...d.heroes].sort((a, b) => b.pick - a.pick)[0];
    expect(Math.abs(r[d.ix[top.id]] - top.win)).toBeLessThan(0.2);
  });

  it('맵 승률은 시즌 쪽으로 당기고, 픽률이 낮을수록 많이 당김', () => {
    const season = heroWinRates(d, '');
    const r = heroWinRates(d, '남극-반도');
    const st = d.mapBy['남극-반도'].st;
    const gap = (id: HeroId) => Math.abs(r[d.ix[id]] - st[id][4]) / Math.max(1e-9, Math.abs(season[d.ix[id]] - st[id][4]));
    const listed = d.heroes.filter(h => st[h.id] && Math.abs(season[d.ix[h.id]] - st[h.id][4]) > 1);
    for (const h of listed) {
      const v = r[d.ix[h.id]];
      expect(v).toBeGreaterThanOrEqual(Math.min(st[h.id][4], season[d.ix[h.id]]) - 1e-9);
      expect(v).toBeLessThanOrEqual(Math.max(st[h.id][4], season[d.ix[h.id]]) + 1e-9);
    }
    const lo = listed.reduce((a, b) => (st[a.id][5] < st[b.id][5] ? a : b));
    const hi = listed.reduce((a, b) => (st[a.id][5] > st[b.id][5] ? a : b));
    expect(gap(lo.id)).toBeGreaterThan(gap(hi.id));
  });

  it('맵 표에 없는 영웅은 시즌 값', () => {
    const ms = structuredClone(maps);
    delete ms.find(m => m.id === '남극-반도')!.st.cassidy;
    const d2 = indexData(heroes, ms);
    expect(heroWinRates(d2, '남극-반도')[d2.ix.cassidy]).toBe(heroWinRates(d2, '')[d2.ix.cassidy]);
  });
});

describe('예상 승률 (PLAN 22장)', () => {
  const s = example();
  const w = winPrep(d, s);
  const rate = heroWinRates(d, s.map);
  const a = (id: HeroId) => logit(rate[d.ix[id]] / 100);

  it('세 항을 하나씩 더한 값과 같음: 승률 로짓 합, β · 25쌍 상성 합, γ · 궁합 합의 차', () => {
    const us = ['cassidy', ...ids(s.allies)];
    const them = ids(s.enemies);
    const r = winChance(w, teamOf(s.allies, 'cassidy'));
    let mu = 0;
    for (const i of us) for (const j of them) if (i !== j) mu += pairVal(d, i, j, 'mu', true) ?? 0;
    const syn = (t: HeroId[]) => {
      let v = 0;
      for (let x = 0; x < t.length; x++) for (let y = x + 1; y < t.length; y++) v += pairVal(d, t[x], t[y], 'sy', false) ?? 0;
      return v;
    };
    const heroesPart = us.reduce((v, id) => v + a(id), 0) - them.reduce((v, id) => v + a(id), 0);
    expect(r.parts.heroes).toBeCloseTo(heroesPart, 12);
    expect(r.raw.counter).toBeCloseTo(mu, 12);
    expect(r.parts.counter).toBeCloseTo(BETA * mu, 12);
    expect(r.raw.synUs).toBeCloseTo(syn(us), 12);
    expect(r.raw.synThem).toBeCloseTo(syn(them), 12);
    expect(r.parts.syn).toBeCloseTo(GAMMA * (syn(us) - syn(them)), 12);
    expect(logit(r.p)).toBeCloseTo(heroesPart + BETA * mu + GAMMA * (syn(us) - syn(them)), 12);
    expect(r.filled).toEqual({ us: 0, them: 0 });
  });

  it('두 팀이 같은 영웅이면 50%', () => {
    const team = ['cassidy', 'reinhardt', 'tracer', 'kiriko', 'ana'];
    const r = winChance(winPrep(d, example({ enemies: team })), teamOf(['reinhardt', 'tracer', 'kiriko', 'ana'], 'cassidy'));
    expect(r.p).toBeCloseTo(0.5, 12);
    expect(r.raw.counter).toBeCloseTo(0, 12);
  });

  it('두 팀을 맞바꾸면 1 − 승률', () => {
    const us = ['reinhardt', 'cassidy', 'junkrat', 'moira', 'juno'];
    const them = ids(s.enemies);
    const p1 = winChance(winPrep(d, example({ enemies: us })), teamOf([them[0], them[2], them[3], them[4]], them[1])).p;
    const p2 = winChance(w, teamOf(s.allies, 'cassidy')).p;
    expect(p1 + p2).toBeCloseTo(1, 12);
  });

  it('빈 상대 칸은 자주 나오는 그 역할 영웅을 픽률 비율로 섞은 기댓값 (로짓이 하나씩 넣은 값의 가중 평균)', () => {
    const en = [null, ...s.enemies.slice(1)];
    const r = winChance(winPrep(d, example({ enemies: en })), teamOf(s.allies, 'cassidy'));
    const tanks = likelyEnemies(d, s.map, s.bans).filter(x => d.by[x.id].role === 'tank' && x.n > 0);
    const sum = tanks.reduce((v, x) => v + x.n, 0);
    const mix = tanks.reduce((v, x) => v + (x.n / sum) * logit(winChance(winPrep(d, example({ enemies: [x.id, ...en.slice(1)] })), teamOf(s.allies, 'cassidy')).p), 0);
    expect(logit(r.p)).toBeCloseTo(mix, 10);
    expect(r.filled).toEqual({ us: 0, them: 1 });
  });

  it('빈 우리 칸도 같은 방법. 우리 팀에 이미 있는 영웅은 빼고 섞음', () => {
    const al = [s.allies[0], null, s.allies[2], s.allies[3]];
    const r = winChance(w, teamOf(al, 'cassidy'));
    const dps = likelyEnemies(d, s.map, s.bans).filter(x => d.by[x.id].role === 'damage' && x.n > 0 && x.id !== 'cassidy');
    const sum = dps.reduce((v, x) => v + x.n, 0);
    const mix = dps.reduce((v, x) => v + (x.n / sum) * logit(winChance(w, teamOf([al[0], x.id, al[2], al[3]], 'cassidy')).p), 0);
    expect(logit(r.p)).toBeCloseTo(mix, 10);
    expect(r.filled).toEqual({ us: 1, them: 0 });
  });

  it('두 팀이 모두 비면 정확히 50% (양쪽을 같은 영웅들로 채움)', () => {
    const empty = example({ enemies: [null, null, null, null, null], allies: [null, null, null, null] });
    const r = winChance(winPrep(d, empty), teamOf(empty.allies, null));
    expect(r.p).toBeCloseTo(0.5, 12);
    expect(r.filled).toEqual({ us: 5, them: 5 });
  });

  it('밴된 영웅은 빈 칸에 섞지 않음', () => {
    const en = [null, ...s.enemies.slice(1)];
    const ban = likelyEnemies(d, s.map, []).filter(x => d.by[x.id].role === 'tank').sort((x, y) => y.n - x.n)[0].id;
    const banned = winChance(winPrep(d, example({ enemies: en, bans: [...s.bans, ban] })), teamOf(s.allies, 'cassidy'));
    const tanks = likelyEnemies(d, s.map, [...s.bans, ban]).filter(x => d.by[x.id].role === 'tank' && x.n > 0);
    expect(tanks.some(x => x.id === ban)).toBe(false);
    const sum = tanks.reduce((v, x) => v + x.n, 0);
    const mix = tanks.reduce((v, x) => v + (x.n / sum) * logit(winChance(winPrep(d, example({ enemies: [x.id, ...en.slice(1)] })), teamOf(s.allies, 'cassidy')).p), 0);
    expect(logit(banned.p)).toBeCloseTo(mix, 10);
  });

  it('우리 팀 칸의 역할은 나, 그다음 우리 팀 4칸 (내 역할 한 칸을 뺀 것)', () => {
    expect(winPrep(d, example({ role: 'support' })).roles).toEqual(['support', ...allyRoles('support')]);
    expect(SLOT_ROLES).toHaveLength(5);
  });

  it('항목별 몫(%p)의 합은 예상 승률 − 50%', () => {
    for (const id of ['cassidy', 'genji', 'sojourn']) {
      const r = winChance(w, teamOf(s.allies, id));
      const sh = winShares(r);
      expect(sh.heroes + sh.counter + sh.syn).toBeCloseTo(100 * (r.p - 0.5), 10);
      expect(Math.sign(sh.counter)).toBe(Math.sign(r.parts.counter));
    }
  });

  it('teamOf: 나, 그다음 우리 팀. swap은 그 슬롯만 바꿈', () => {
    expect(teamOf(['a', null, 'c', 'd'], 'me')).toEqual(['me', 'a', null, 'c', 'd']);
    expect(teamOf(['a', null, 'c', 'd'], null, new Map([[1, 'x']]))).toEqual([null, 'a', 'x', 'c', 'd']);
  });

  it('예시 조합: 캐서디 56.5% · 겐지 56.5% · 리퍼 60.0% (스냅샷 2026-12-08, Americas · 전체 유저)', () => {
    const pct = (id: HeroId) => +(100 * winChance(w, teamOf(s.allies, id)).p).toFixed(1);
    expect([pct('cassidy'), pct('genji'), pct('reaper')]).toEqual([56.5, 56.5, 60]);
  });
});
