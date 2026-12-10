// 작은 창의 빠른 입력 규칙 (PLAN 20장). 영웅을 넣을 곳(상대 팀 · 우리 팀 · 밴)만 정하면 칸은 영웅 역할로 정합니다.
// 같은 역할 칸이 다 찼으면: 칸이 하나(탱커)면 그 칸의 영웅과 바꾸고, 둘(딜러 · 지원)이면 누구와 바꿀지 고르게 합니다.
// 경기 중에 상대가 영웅을 바꿨을 때 새 영웅만 치면 되게 하려는 것입니다.
// 휴대폰 빠른 입력(PLAN 27장)은 같은 규칙을 초상화 판으로 씁니다: 영웅을 누르면 넣고, 이미 넣은 영웅을 다시 누르면 뺍니다.
import type { GameData, HeroId, MapId, Role, State } from '../types.ts';
import { likelyEnemies } from './score.ts';
import { MAX_BANS, SLOT_ROLES, allyRoles } from './state.ts';

export type QuickTeam = 'enemies' | 'allies';
export type QuickTarget = QuickTeam | 'bans';

/** 영웅 하나를 넣는 계획 */
export type Plan =
  /** slot 칸에 넣음. out = 그 칸에 있던 영웅 (바꿈) */
  | { kind: 'put'; team: QuickTeam; slot: number; out: HeroId | null }
  /** 같은 역할 칸이 다 차서 바꿀 칸을 골라야 함 */
  | { kind: 'choose'; team: QuickTeam; slots: number[] }
  | { kind: 'ban' }
  /** 넣을 수 없음. banned = 밴된 영웅, dup = 그 팀에 이미 있음, me = 우리 팀의 그 역할 자리는 나,
   *  banDup = 이미 밴함, banFull = 밴이 다 참 */
  | { kind: 'no'; why: 'banned' | 'dup' | 'me' | 'banDup' | 'banFull' };

/** 팀 칸의 역할: 상대 팀은 탱1 · 딜2 · 힐2, 우리 팀은 거기서 내 역할 한 칸을 뺀 것 */
export const teamRoles = (s: State, team: QuickTeam): Role[] => (team === 'enemies' ? SLOT_ROLES : allyRoles(s.role));

export function planHero(s: State, d: GameData, target: QuickTarget, id: HeroId): Plan {
  if (target === 'bans') {
    if (s.bans.includes(id)) return { kind: 'no', why: 'banDup' };
    if (s.bans.length >= MAX_BANS) return { kind: 'no', why: 'banFull' };
    return { kind: 'ban' };
  }
  if (s.bans.includes(id)) return { kind: 'no', why: 'banned' };
  const list = s[target];
  if (list.includes(id)) return { kind: 'no', why: 'dup' };
  const role = d.by[id].role;
  const slots = teamRoles(s, target).flatMap((r, i) => (r === role ? [i] : []));
  if (!slots.length) return { kind: 'no', why: 'me' };
  const free = slots.find(i => !list[i]);
  if (free !== undefined) return { kind: 'put', team: target, slot: free, out: null };
  if (slots.length === 1) return { kind: 'put', team: target, slot: slots[0], out: list[slots[0]] };
  return { kind: 'choose', team: target, slots };
}

/** 계획대로 상태를 바꿈. choose는 고른 칸(slot)이 그 계획의 칸이어야 함. 밴하면 두 팀에서 뺌(영웅 선택 창과 같음).
 *  바꿨으면 true */
export function applyPlan(s: State, plan: Plan, id: HeroId, slot?: number): boolean {
  switch (plan.kind) {
    case 'put':
      s[plan.team][plan.slot] = id;
      return true;
    case 'choose':
      if (slot === undefined || !plan.slots.includes(slot)) return false;
      s[plan.team][slot] = id;
      return true;
    case 'ban':
      s.bans.push(id);
      s.allies = s.allies.map(x => (x === id ? null : x));
      s.enemies = s.enemies.map(x => (x === id ? null : x));
      return true;
    default:
      return false;
  }
}

/** 휴대폰 판에서 영웅을 누를 때 (PLAN 27장): 넣을 곳에 이미 있으면 뺌(밴이면 밴을 풂), 아니면 planHero와 같음 */
export type Tap = Plan | { kind: 'remove'; team: QuickTeam; slot: number } | { kind: 'unban' };

export function tapHero(s: State, d: GameData, target: QuickTarget, id: HeroId): Tap {
  if (target === 'bans') return s.bans.includes(id) ? { kind: 'unban' } : planHero(s, d, target, id);
  const slot = s[target].indexOf(id);
  return slot >= 0 ? { kind: 'remove', team: target, slot } : planHero(s, d, target, id);
}

/** tapHero대로 상태를 바꿈. 빼기 · 밴 풀기 말고는 applyPlan과 같음. 바꿨으면 true */
export function applyTap(s: State, tap: Tap, id: HeroId, slot?: number): boolean {
  if (tap.kind === 'remove') {
    if (s[tap.team][tap.slot] !== id) return false;
    s[tap.team][tap.slot] = null;
    return true;
  }
  if (tap.kind === 'unban') {
    const n = s.bans.length;
    s.bans = s.bans.filter(b => b !== id);
    return s.bans.length < n;
  }
  return applyPlan(s, tap, id, slot);
}

const BOARD_ROLES: readonly Role[] = ['tank', 'damage', 'support'];

/** 휴대폰 판의 초상화 순서 (PLAN 27장): 역할(탱커 · 딜러 · 지원)마다 자주 나오는 영웅부터.
 *  픽률은 시작 픽의 예상 상대(likelyEnemies)와 같음: 맵을 고르면 그 맵 픽률, 맵이 없거나 그 역할의 맵 통계가 없으면 시즌 픽률.
 *  같으면 d.heroes 순서. 밴된 영웅도 넣음(판에서 밴을 풀 수 있게, 밴할 때마다 자리가 바뀌지 않게) */
export function boardOrder(d: GameData, map: MapId): { role: Role; ids: HeroId[] }[] {
  const field = likelyEnemies(d, map, []);
  return BOARD_ROLES.map(role => ({
    role,
    ids: field
      .filter(x => d.by[x.id].role === role)
      .sort((a, b) => b.pick - a.pick)
      .map(x => x.id),
  }));
}

/** 전체 비우기: 두 팀 · 밴 · 고른 영웅을 비움. 맵 · 공수는 그대로 (이 탭의 '모두 비우기'와 작은 창의 '전체 비우기') */
export function clearTeams(s: State): void {
  s.allies = [null, null, null, null];
  s.enemies = [null, null, null, null, null];
  s.bans = [];
  s.sel = null;
}

/** 두 팀과 밴이 모두 비었는지 */
export const teamsEmpty = (s: State) => !s.allies.some(Boolean) && !s.enemies.some(Boolean) && !s.bans.length;

/** 새 경기: 전체 비우기에 더해 맵도 비우고 공수는 공격으로. 내 역할 · 티어 · 가중치 · 주력 영웅 · 파티 표시는 그대로 */
export function newMatch(s: State): void {
  clearTeams(s);
  s.map = '';
  s.side = 'atk';
}
