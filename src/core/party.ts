// 2·3인큐 조합: 나와 파티원이 함께 바꿀 영웅 조합을 모두 계산해 점수 순으로 냅니다. 공식은 docs/PLAN.md 15장.
// 각자의 점수는 evalHero 그대로이고, 각자의 아군 = 파티가 아닌 아군 + 조합의 다른 파티원(나 포함)입니다.
// 파티원 한 사람만 바꿀 때의 순위(soloRankings)는 21장입니다.
// 주력 영웅 필터는 나에게는 내 것(pool · poolOnly), 파티원에게는 그 파티원의 것(mates)을 씁니다(25장).
// 파티원은 필터를 켜도 지금 영웅을 후보에 남깁니다(그대로 두는 조합과 '지금' 비교).
import type { Combo, Eval, GameData, HeroId, Mate, PartyInput, PartyPick, Role, Solo } from '../types.ts';
import { clamp, evalHero, fieldFor, pairVal, scoreOf, totalOf } from './score.ts';
import { allyRoles, noMate } from './state.ts';

interface Member {
  slot: number | null;
  role: Role;
  cur: HeroId | null;
  /** 이 사람의 주력 영웅과 필터 */
  mate: Mate;
}

/** 이 파티원 슬롯의 설정 (없으면 빈 설정) */
const mateAt = (s: Pick<PartyInput, 'mates'>, slot: number): Mate => s.mates?.[slot] ?? noMate();

/** 이 사람의 필터를 지나는 영웅인지: 필터를 껐거나, 주력 영웅이거나, 지금 그 칸의 영웅 */
const passes = (m: Member, id: HeroId) => !m.mate.only || m.mate.pool.includes(id) || id === m.cur;

/** 조합 하나의 계산 중간값 */
interface Row {
  /** 파티원 순서(나, 그다음 슬롯 번호 순)대로 고른 영웅 */
  ids: HeroId[];
  total: number;
  /** 같은 total일 때 쓰는 시즌 Meta score 합 */
  meta: number;
  /** 팀 구성 (영웅 id 순). 같은 역할인 두 사람이 영웅만 맞바꾼 조합은 같은 팀이라 한 줄로 냄 */
  team: string;
  /** 지금 영웅을 그대로 쓰는 파티원 수 */
  keeps: number;
  /** 자기 주력 영웅(별)을 맡는 사람 수 (나 포함) */
  favs: number;
  /** 내 영웅이 주력 영웅(별)이면 1 */
  mine: number;
  key: string;
}

const order = (a: string, b: string) => (a < b ? 1 : a > b ? -1 : 0);
/** 팀 순서. a가 앞이면 양수: 평균 total ↓, 시즌 Meta 합 ↓, 팀 id 순 */
const cmp = (a: Row, b: Row) => a.total - b.total || a.meta - b.meta || order(a.team, b.team);
/** 같은 팀 안에서 누가 어느 영웅을 맡을지. a가 낫으면 양수: 지금 영웅을 그대로 쓰는 사람이 많은 쪽,
 *  자기 주력 영웅을 맡는 사람이 많은 쪽, 내가 주력 영웅을 맡는 쪽, id 순 */
const pref = (a: Row, b: Row) => a.keeps - b.keeps || a.favs - b.favs || a.mine - b.mine || order(a.key, b.key);

/** 파티 조합을 점수 순으로 limit개, 그리고 기준선(파티원은 지금 영웅 그대로, 나만 고를 때 가장 좋은 조합).
 *  기준선은 파티원 슬롯이 모두 그 역할의 고를 수 있는 영웅일 때만 있음. 파티를 표시하지 않았으면 null */
export function partyCombos(d: GameData, s: PartyInput, limit = 5): { combos: Combo[]; base: Combo | null } | null {
  const slots = s.party;
  if (!slots.length) return null;
  const ar = allyRoles(s.role);
  const mem: Member[] = [
    { slot: null, role: s.role, cur: null, mate: { pool: s.pool, only: s.poolOnly } },
    ...slots.map(i => ({ slot: i, role: ar[i], cur: s.allies[i], mate: mateAt(s, i) })),
  ];
  const k = mem.length;
  /** 파티가 아닌 아군 (조합과 상관없이 고정) */
  const fixed = s.allies.map((a, i) => (slots.includes(i) ? null : a));
  const out = new Set<HeroId>([...s.bans, ...fixed.filter((x): x is HeroId => !!x)]);
  // 후보: 나는 내 역할, 파티원은 그 슬롯 역할. 밴과 고정 아군은 빠지고, 필터를 켠 사람은 자기 주력 영웅만(파티원은 지금 영웅도)
  const cands = mem.map(m => d.heroes.filter(h => h.role === m.role && !out.has(h.id) && passes(m, h.id)).map(h => h.id));
  const field = fieldFor(d, s) ?? undefined;

  // 조합과 상관없는 부분(상성·메타·맵, 고정 아군과의 시너지 합)은 영웅마다 한 번만
  const solo = { ...s, allies: fixed };
  const part = new Map<HeroId, { comp: Eval['comp']; sum: number; n: number }>();
  for (const id of new Set(cands.flat())) {
    const e = evalHero(d, solo, id, field);
    let sum = 0;
    let n = 0;
    for (const a of e.det.allies)
      if (a.v !== null) {
        sum += a.v;
        n++;
      }
    part.set(id, { comp: e.comp, sum, n });
  }
  // 파티원끼리의 시너지 (궁합은 두 문서 평균이라 a·b 순서와 상관없음)
  const syc = new Map<string, number | null>();
  const sy = (a: HeroId, b: HeroId) => {
    const key = a < b ? `${a} ${b}` : `${b} ${a}`;
    let v = syc.get(key);
    if (v === undefined) {
      v = pairVal(d, a, b, 'sy', false);
      syc.set(key, v);
    }
    return v;
  };

  const ids: HeroId[] = new Array(k);
  const tt: number[] = new Array(k);
  const xs = [...Array(k).keys()];
  /** ids[x] 파티원의 total. 평가값이 0.5 단위라 시너지 합이 정확해서 evalHero와 끝자리까지 같음 */
  const totalAt = (x: number) => {
    const p = part.get(ids[x])!;
    let sum = p.sum;
    let n = p.n;
    for (let y = 0; y < k; y++) {
      if (y === x) continue;
      const v = sy(ids[x], ids[y]);
      if (v !== null) {
        sum += v;
        n++;
      }
    }
    return totalOf({ ...p.comp, syn: clamp((n ? sum / n : 0) / 0.5, -2, 2) }, s.weights);
  };
  /** 영웅 id 순서 (같은 팀이면 누가 맡든 같은 순서로 더해서 total이 끝자리까지 같음) */
  const byHero = () => [...xs].sort((a, b) => (ids[a] < ids[b] ? -1 : 1));
  const top: Row[] = [];
  let base = null as Row | null;
  const visit = (j: number): void => {
    if (j === k) {
      for (let x = 0; x < k; x++) tt[x] = totalAt(x);
      const hs = byHero();
      let t = 0;
      for (const x of hs) t += tt[x];
      t /= k;
      let keeps = 0;
      for (let x = 1; x < k; x++) if (mem[x].cur === ids[x]) keeps++;
      const keepAll = keeps === k - 1;
      if (top.length < limit || t >= top[top.length - 1].total || keepAll) {
        const r: Row = {
          ids: [...ids],
          total: t,
          meta: ids.reduce((a, id) => a + d.by[id].meta, 0),
          team: hs.map(x => ids[x]).join(','),
          keeps,
          favs: ids.reduce((a, id, x) => a + (mem[x].mate.pool.includes(id) ? 1 : 0), 0),
          mine: s.pool.includes(ids[0]) ? 1 : 0,
          key: ids.join(','),
        };
        if (keepAll && (!base || cmp(r, base) > 0)) base = r;
        const same = top.findIndex(o => o.team === r.team);
        if (same >= 0) {
          if (pref(r, top[same]) > 0) top[same] = r;
        } else if (top.length < limit || cmp(r, top[top.length - 1]) > 0) {
          let i = top.findIndex(o => cmp(r, o) > 0);
          if (i < 0) i = top.length;
          top.splice(i, 0, r);
          if (top.length > limit) top.pop();
        }
      }
      return;
    }
    for (const id of cands[j]) {
      if (ids.slice(0, j).includes(id)) continue;
      ids[j] = id;
      visit(j + 1);
    }
  };
  visit(0);

  /** 화면에 보일 조합은 파티원마다 evalHero로 다시 계산 (이유 칩·점수 분해에 쓰는 det까지) */
  const build = (r: Row): Combo => {
    const pick = (i: number, a: HeroId | null) => {
      const y = slots.indexOf(i);
      return y >= 0 ? r.ids[y + 1] : a;
    };
    const picks: PartyPick[] = mem.map((m, x) => {
      const allies = x === 0 ? s.allies.map((a, i) => pick(i, a)) : [r.ids[0], ...s.allies.map((a, i) => (i === m.slot ? null : pick(i, a)))];
      return { slot: m.slot, role: m.role, cur: m.cur, ev: evalHero(d, { ...s, allies }, r.ids[x], field) };
    });
    const total = [...xs].sort((a, b) => (r.ids[a] < r.ids[b] ? -1 : 1)).reduce((a, x) => a + picks[x].ev.total, 0) / k;
    return { picks, total, score: scoreOf(total) };
  };
  return { combos: top.map(build), base: base ? build(base) : null };
}

/** 파티원마다 그 사람만 바꿀 때의 순위 (PLAN 21장). 나머지 아군과 나는 그대로 둡니다.
 *  me = 내 카드의 영웅(고른 영웅, 없으면 1위). 없으면 null.
 *  파티원의 아군 = 나 + 다른 아군 3칸 (partyCombos에서 파티원의 아군과 같은 순서).
 *  후보 = 그 슬롯 역할 영웅 중 밴 · 다른 아군 · 나를 뺀 것. 지금 그 슬롯의 영웅도 들어감.
 *  내 주력 영웅 필터는 쓰지 않고, 그 파티원이 필터를 켰으면 visible은 그 파티원의 주력 영웅과 지금 영웅만(PLAN 25장).
 *  순서는 내 순위(computeRanking)와 같음: total ↓, 같으면 시즌 Meta score ↓ */
export function soloRankings(d: GameData, s: PartyInput, me: HeroId | null): Solo[] {
  const ar = allyRoles(s.role);
  const field = fieldFor(d, s) ?? undefined;
  return s.party.map(slot => {
    const others = s.allies.map((a, i) => (i === slot ? null : a));
    const allies = [me, ...others];
    const taken = new Set<HeroId>([...s.bans, ...allies.filter((x): x is HeroId => !!x)]);
    const ranking = d.heroes
      .filter(h => h.role === ar[slot] && !taken.has(h.id))
      .map(h => evalHero(d, { ...s, allies }, h.id, field))
      .sort((a, b) => b.total - a.total || d.by[b.id].meta - d.by[a.id].meta);
    ranking.forEach((r, i) => {
      r.rank = i + 1;
    });
    const m: Member = { slot, role: ar[slot], cur: s.allies[slot], mate: mateAt(s, slot) };
    return { slot, role: m.role, cur: m.cur, ranking, visible: m.mate.only ? ranking.filter(r => passes(m, r.id)) : ranking };
  });
}
