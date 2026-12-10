// 밴 추천 (PLAN 24장). 밴 단계(상대 팀을 넣기 전)에, 밴하면 예상 승률(win.ts)이 가장 많이 오르는 영웅을 찾습니다.
// 나는 내 카드의 영웅, 우리 팀은 넣은 그대로 두고, 빈 칸은 예상 승률처럼 그 역할로 자주 나오는 영웅으로 채운 기댓값입니다.
// 밴한 영웅은 두 팀 모두 못 고르므로 양쪽 빈 칸 채우기에서 빠집니다. 그래서 아래 두 경우에 많이 오릅니다.
//  - 그 영웅이 우리 팀 영웅(나, 넣은 아군)에게 유리할 때 (상성)
//  - 그 영웅의 역할에서 상대 빈 칸이 우리 빈 칸보다 많고 승률이 높을 때 (영웅 승률).
//    예: 내가 딜러면 상대 딜러 칸은 2개, 우리 빈 딜러 칸은 1개라서 강한 딜러를 밴하면 상대가 더 많이 잃음
// 다른 역할의 영웅은 두 팀 빈 칸에서 똑같이 빠지므로 승률만으로는 오르지 않습니다.
// 후보에서 빼는 영웅: 이미 밴한 영웅, 두 팀에 넣은 영웅, 나, 나와 파티원의 주력 영웅(별, 25장).
import type { GameData, HeroId, State } from '../types.ts';
import { likelyEnemies, pairVal } from './score.ts';
import { MAX_BANS, ourPools } from './state.ts';
import { teamOf, winChance, winPrep } from './win.ts';

/** 추천에 넣는 최소 오름폭(%p). 소수 첫째 자리로 반올림해 0.1%p가 안 되는 영웅은 뺌 */
export const MIN_GAIN = 0.05;
/** 보여 줄 추천 수 */
export const BAN_RECS = 3;

export interface BanRec {
  id: HeroId;
  /** 밴하면 예상 승률이 오르는 폭 (%p) */
  gain: number;
  /** 밴한 뒤의 예상 승률 (0~1) */
  p: number;
  /** gain을 항목(영웅 승률 · 상성 · 시너지)마다 나눈 것 (%p). 로짓 변화의 비율대로 나눠서 합이 gain */
  parts: { heroes: number; counter: number; syn: number };
  /** 이 영웅이 상성에서 유리한(0.5 이상) 우리 팀 영웅과 그 값(−2~+2). 센 순, 같으면 나 먼저 */
  over: { id: HeroId; v: number }[];
  /** 계산에 쓴 이 영웅의 승률 (%, heroWinRates) */
  rate: number;
  /** 이 맵(맵을 고르지 않으면 시즌)의 픽률 (%, likelyEnemies) */
  pick: number;
}

export type BanInput = Pick<State, 'map' | 'bans' | 'enemies' | 'allies' | 'role' | 'pool' | 'party' | 'mates'>;

/** 밴 추천을 낼 때인지: 상대 팀이 비어 있고(밴 단계) 밴할 자리가 남았을 때 */
export const banPhase = (s: Pick<State, 'enemies' | 'bans'>): boolean => !s.enemies.some(Boolean) && s.bans.length < MAX_BANS;

/** 밴하면 예상 승률이 오르는 영웅을 많이 오르는 순으로 최대 n명 (오름폭이 MIN_GAIN 이상인 영웅만).
 *  me = 내 카드의 영웅(없으면 null: 내 칸도 빈 칸처럼 채움). 밴 단계가 아니면 빈 목록 */
export function banRecs(d: GameData, s: BanInput, me: HeroId | null, n = BAN_RECS): BanRec[] {
  if (!banPhase(s)) return [];
  const team = teamOf(s.allies, me);
  const ours = team.filter((x): x is HeroId => !!x);
  const w0 = winPrep(d, s);
  const base = winChance(w0, team);
  const pick = new Map(likelyEnemies(d, s.map, s.bans).map(x => [x.id, x.pick]));
  const mains = new Set(ourPools(s));
  const out: BanRec[] = [];
  for (const h of d.heroes) {
    const id = h.id;
    if (s.bans.includes(id) || ours.includes(id) || s.enemies.includes(id) || mains.has(id)) continue;
    const after = winChance(winPrep(d, { ...s, bans: [...s.bans, id] }), team);
    const gain = 100 * (after.p - base.p);
    if (!(gain >= MIN_GAIN)) continue;
    const dh = after.parts.heroes - base.parts.heroes;
    const dc = after.parts.counter - base.parts.counter;
    const ds = after.parts.syn - base.parts.syn;
    const L = dh + dc + ds;
    const k = Math.abs(L) < 1e-12 ? 0 : gain / L;
    const over = ours
      .map(x => ({ id: x, v: pairVal(d, id, x, 'mu', true) }))
      .filter((o): o is { id: HeroId; v: number } => o.v !== null && o.v >= 0.5)
      .sort((a, b) => b.v - a.v);
    out.push({ id, gain, p: after.p, parts: { heroes: k * dh, counter: k * dc, syn: k * ds }, over, rate: w0.rate[d.ix[id]], pick: pick.get(id) ?? 0 });
  }
  return out.sort((a, b) => b.gain - a.gain || b.pick - a.pick).slice(0, n);
}
