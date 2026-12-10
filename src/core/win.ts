// 예상 승률 (PLAN 22장). 점수(score.ts)와 따로 계산하는 추정치이고, 가중치는 쓰지 않습니다.
// 로지스틱 모형: 로짓 = 우리 팀 영웅 승률(로짓) 합 − 상대 팀 합 + β · 두 팀 사이 25쌍의 상성 합 + γ · (우리 팀 궁합 합 − 상대 팀 궁합 합)
// 영웅 승률은 OW ATHENA 고른 티어의 맵 승률(맵을 고르지 않으면 시즌 승률)이고, 픽률이 낮아 표본이 적은 값은
// 맵 승률은 시즌 승률 쪽으로, 시즌 승률은 50% 쪽으로 당깁니다. 얼마나 당길지는 맵 승률이 시즌 승률에서 벗어난 정도로 잰 잡음 크기로 정합니다.
// 상성 · 궁합은 나무위키 평가라 경기 기록으로 잰 크기가 아닙니다: β · γ는 후보 영웅 사이에서 세 항이 퍼지는 정도가
// 기본 가중치(상성 40 · 메타와 맵 45 · 시너지 15)의 비율과 비슷하게 맞춘 가정입니다.
// 비어 있는 칸은 이 맵(맵을 고르지 않으면 이번 시즌)에서 그 역할로 자주 나오는 영웅을 픽률 비율로 섞은 기댓값으로 채웁니다.
import type { GameData, HeroId, Role, State } from '../types.ts';
import { likelyEnemies, pairVal } from './score.ts';
import { SLOT_ROLES, allyRoles } from './state.ts';

/** 상성 평가 1점(−2~+2)이 우리 영웅과 상대 영웅 한 쌍에서 로짓에 더하는 값 */
export const BETA = 0.04;
/** 궁합 평가 1점이 같은 팀 두 영웅 한 쌍에서 로짓에 더하는 값 */
export const GAMMA = 0.025;
/** 영웅 승률이 맵마다 시즌 승률과 다른 정도의 참 분산(%p²). 전체 유저 표에서 픽률이 높은 영웅으로 잰 값 */
const TAU_MAP = 2.5;
/** 시즌 승률이 50%와 다른 정도의 참 분산(%p²). 같은 방법으로 잰 값 */
const TAU_SEASON = 5;
/** 카이제곱(자유도 1)의 중앙값: 잡음 크기를 중앙값으로 잴 때 맞추는 값 */
const CHI1_MEDIAN = 0.455;

const logit = (p: number) => Math.log(p / (1 - p));
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

/** 데이터마다 한 번 만드는 표 */
interface Tables {
  n: number;
  /** mu[i·n + j] = 영웅 i가 영웅 j 상대로 유리한 정도(−2~+2, 평가 없음 0). 같은 영웅끼리는 0 */
  mu: Float64Array;
  /** sy[i·n + j] = 두 영웅의 궁합(−2~+2, 평가 없음 0). 같은 영웅끼리는 0 */
  sy: Float64Array;
  /** 시즌 승률을 50% 쪽으로 당긴 값(%) */
  season: Float64Array;
  /** 맵 승률을 시즌 승률 쪽으로 당기는 세기 (픽률 단위) */
  kMap: number;
}

const cache = new WeakMap<GameData, Tables>();

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/** 맵 승률의 잡음 크기 c: 픽률 p인 칸의 잡음 분산이 c/p라고 보고, 칸마다 (맵 승률 − 시즌 승률)²에서 잰 c의 중앙값.
 *  표본이 적은 티어일수록 큼 (전체 유저 2쯤, 그랜드마스터 200쯤) */
export function noiseOf(d: GameData): { c: number; maps: number } {
  const xs: number[] = [];
  let maps = 0;
  for (const m of d.maps) {
    let any = false;
    for (const h of d.heroes) {
      const st = m.st?.[h.id];
      if (!st || !(st[5] > 0)) continue;
      any = true;
      const dv = st[4] - h.win;
      xs.push((dv * dv * st[5]) / CHI1_MEDIAN - TAU_MAP * st[5]);
    }
    if (any) maps++;
  }
  return { c: xs.length ? Math.max(0, median(xs)) : 0, maps };
}

function tables(d: GameData): Tables {
  const hit = cache.get(d);
  if (hit) return hit;
  const n = d.heroes.length;
  const mu = new Float64Array(n * n);
  const sy = new Float64Array(n * n);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const a = d.heroes[i].id;
      const b = d.heroes[j].id;
      mu[i * n + j] = pairVal(d, a, b, 'mu', true) ?? 0;
      sy[i * n + j] = pairVal(d, a, b, 'sy', false) ?? 0;
    }
  const { c, maps } = noiseOf(d);
  // 시즌 표는 맵 표를 모두 합친 것이라 잡음이 맵 수만큼 작음. 1은 표본과 상관없이 두는 최소한의 당김
  const kSeason = 1 + c / (Math.max(1, maps) * TAU_SEASON);
  const season = new Float64Array(n);
  d.heroes.forEach((h, i) => {
    season[i] = (h.win * h.pick + 50 * kSeason) / (h.pick + kSeason);
  });
  const t: Tables = { n, mu, sy, season, kMap: Math.max(1, c / TAU_MAP) };
  cache.set(d, t);
  return t;
}

/** 영웅마다 계산에 쓰는 승률(%): 고른 맵의 승률을 줄인 값, 맵을 고르지 않았거나 그 맵 표에 없으면 줄인 시즌 승률 */
export function heroWinRates(d: GameData, map: string): Float64Array {
  const t = tables(d);
  const m = d.mapBy[map];
  return Float64Array.from(d.heroes, (h, i) => {
    const st = m?.st?.[h.id];
    return st && st[5] > 0 ? (st[4] * st[5] + t.season[i] * t.kMap) / (st[5] + t.kMap) : t.season[i];
  });
}

/** 한 칸: 영웅 번호(d.heroes 순서)와 확률. 영웅을 넣은 칸은 한 명(확률 1), 빈 칸은 자주 나오는 영웅들 */
interface Slot {
  ids: number[];
  p: number[];
}

/** 팀 하나의 합계 */
interface TeamSum {
  /** 영웅마다 이 팀에 있을 기대 인원 */
  mass: Float64Array;
  /** 승률 로짓 합 */
  a: number;
  /** 같은 팀 두 영웅 쌍의 궁합 합 */
  syn: number;
  /** 평균 승률(%) */
  avg: number;
  /** 채운 칸 수 */
  filled: number;
}

export interface WinPrep {
  d: GameData;
  /** 영웅마다 계산에 쓰는 승률(%) */
  rate: Float64Array;
  /** 승률 로짓 */
  a: Float64Array;
  /** 우리 팀 칸의 역할: 나, 그다음 우리 팀 4칸 */
  roles: Role[];
  /** 빈 칸을 채울 자주 나오는 영웅 (likelyEnemies) */
  fill: { ix: number; n: number; role: Role }[];
  them: TeamSum;
  /** cv[i] = 영웅 i가 상대 팀(기댓값) 전체에 대해 갖는 상성 합 */
  cv: Float64Array;
}

/** 승률 계산 결과 */
export interface WinChance {
  /** 예상 승률 (0~1) */
  p: number;
  /** 로짓에 더한 값. heroes = 우리 팀 승률 로짓 합 − 상대 팀 합, counter = β · 상성 합, syn = γ · (우리 궁합 합 − 상대 궁합 합) */
  parts: { heroes: number; counter: number; syn: number };
  /** 팀 평균 승률(%). 채운 칸은 기댓값 */
  avg: { us: number; them: number };
  /** 비어 있어서 채운 칸 수 */
  filled: { us: number; them: number };
  /** 상성 합(두 팀 사이 쌍, −2~+2 평가의 합)과 팀마다 궁합 합 */
  raw: { counter: number; synUs: number; synThem: number };
}

function slotsOf(w: Pick<WinPrep, 'd' | 'fill'>, team: readonly (HeroId | null)[], roles: readonly Role[]): Slot[] {
  const { d } = w;
  const taken = new Set(team.filter((x): x is HeroId => !!x).map(id => d.ix[id]));
  return roles.map((role, k) => {
    const id = team[k];
    if (id) return { ids: [d.ix[id]], p: [1] };
    const cand = w.fill.filter(f => f.role === role && !taken.has(f.ix));
    const sum = cand.reduce((s, f) => s + f.n, 0);
    return sum > 0 ? { ids: cand.map(f => f.ix), p: cand.map(f => f.n / sum) } : { ids: [], p: [] };
  });
}

function sumOf(t: Tables, a: Float64Array, rate: Float64Array, slots: Slot[]): TeamSum {
  const mass = new Float64Array(t.n);
  let filled = 0;
  let within = 0;
  let size = 0;
  for (const s of slots) {
    if (s.ids.length !== 1) filled++;
    s.ids.forEach((i, x) => {
      mass[i] += s.p[x];
      size += s.p[x];
    });
    // 같은 칸 안의 두 영웅은 한 팀에 함께 있을 수 없으므로 아래 쌍 합에서 뺌
    for (let x = 0; x < s.ids.length; x++) for (let y = 0; y < s.ids.length; y++) within += s.p[x] * s.p[y] * t.sy[s.ids[x] * t.n + s.ids[y]];
  }
  const on: number[] = [];
  let sa = 0;
  let sr = 0;
  for (let i = 0; i < t.n; i++)
    if (mass[i]) {
      on.push(i);
      sa += mass[i] * a[i];
      sr += mass[i] * rate[i];
    }
  let all = 0;
  for (const i of on) for (const j of on) all += mass[i] * mass[j] * t.sy[i * t.n + j];
  return { mass, a: sa, syn: (all - within) / 2, avg: size ? sr / size : 50, filled };
}

/** 이 경기(맵 · 밴 · 상대 팀 · 내 역할)에서 예상 승률을 낼 준비. 상대 팀 쪽 합계는 여기서 한 번만 */
export function winPrep(d: GameData, s: Pick<State, 'map' | 'bans' | 'enemies' | 'role'>): WinPrep {
  const t = tables(d);
  const rate = heroWinRates(d, s.map);
  const a = Float64Array.from(rate, r => logit(Math.min(99, Math.max(1, r)) / 100));
  const fill = likelyEnemies(d, s.map, s.bans)
    .filter(x => x.n > 0)
    .map(x => ({ ix: d.ix[x.id], n: x.n, role: d.by[x.id].role }));
  const base = { d, fill };
  const them = sumOf(t, a, rate, slotsOf(base, s.enemies, SLOT_ROLES));
  const cv = new Float64Array(t.n);
  const on = [...them.mass.keys()].filter(j => them.mass[j]);
  for (let i = 0; i < t.n; i++) {
    let v = 0;
    for (const j of on) v += them.mass[j] * t.mu[i * t.n + j];
    cv[i] = v;
  }
  return { d, rate, a, roles: [s.role, ...allyRoles(s.role)], fill, them, cv };
}

/** 우리 팀(나, 그다음 우리 팀 4칸. null = 빈 칸)의 예상 승률 */
export function winChance(w: WinPrep, team: readonly (HeroId | null)[]): WinChance {
  const t = tables(w.d);
  const us = sumOf(t, w.a, w.rate, slotsOf(w, team, w.roles));
  let counter = 0;
  for (let i = 0; i < t.n; i++) if (us.mass[i]) counter += us.mass[i] * w.cv[i];
  const parts = { heroes: us.a - w.them.a, counter: BETA * counter, syn: GAMMA * (us.syn - w.them.syn) };
  return {
    p: sigmoid(parts.heroes + parts.counter + parts.syn),
    parts,
    avg: { us: us.avg, them: w.them.avg },
    filled: { us: us.filled, them: w.them.filled },
    raw: { counter, synUs: us.syn, synThem: w.them.syn },
  };
}

/** 항목마다 승률을 몇 %p 바꿨는지. 로짓 기여의 비율대로 (예상 승률 − 50%)를 나눠서 합이 정확히 맞음 */
export function winShares(r: WinChance): { heroes: number; counter: number; syn: number } {
  const L = r.parts.heroes + r.parts.counter + r.parts.syn;
  // 로짓 0 근처에서 (p − 0.5)/L → 1/4
  const k = Math.abs(L) < 1e-9 ? 0.25 : (r.p - 0.5) / L;
  return { heroes: 100 * k * r.parts.heroes, counter: 100 * k * r.parts.counter, syn: 100 * k * r.parts.syn };
}

/** 우리 팀 칸(나 + 우리 팀 4칸)에 영웅을 넣은 모양. me = 나, swap = 우리 팀 슬롯 번호 → 바꿔 넣을 영웅 */
export const teamOf = (allies: readonly (HeroId | null)[], me: HeroId | null, swap: ReadonlyMap<number, HeroId> = new Map()) => [
  me,
  ...allies.map((a, i) => swap.get(i) ?? a),
];
