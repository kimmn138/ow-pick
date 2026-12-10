// 화면 상태의 기본값, 저장된 상태 정리, 슬롯 규칙, 조합 복사 문구. 값은 프로토타입과 같습니다.
// 파티 표시(party)와 그 규칙은 프로토타입에 없던 것입니다(PLAN 15장). 역할을 바꿀 때 겹치는 영웅을 빼는 규칙은 16장.
// 파티원마다의 주력 영웅(mates)은 25장: 파티 표시를 따라 옮겨 다닙니다.
import type { Benched, Combo, Eval, GameData, HeroId, Mate, RankTier, Role, State, WeightKey, Weights } from '../types.ts';
import { ROLE } from './ko.ts';
import { clamp } from './score.ts';
import { normTiers, tierLabel } from './stats.ts';

/** localStorage 키 (프로토타입과 같음) */
export const KEY = 'owpick.v1';

/** 한 팀의 슬롯 역할: 탱1 · 딜2 · 힐2 */
export const SLOT_ROLES: Role[] = ['tank', 'damage', 'damage', 'support', 'support'];

/** 기본 가중치: 상성 40 · 메타 25 · 맵 20 · 시너지 15 */
export const DEF_W: Weights = { counter: 40, meta: 25, map: 20, syn: 15 };

/** 빈 파티원 설정 (주력 영웅 없음, 필터 꺼짐) */
export const noMate = (): Mate => ({ pool: [], only: false });
/** 우리 팀 4칸 모두 빈 파티원 설정 */
export const noMates = (): Mate[] => Array.from({ length: 4 }, noMate);

/** 예시 조합 (처음 열었을 때와 '예시 조합' 버튼) */
export const EXAMPLE: State = {
  map: '남극-반도',
  side: 'atk',
  role: 'damage',
  allies: ['reinhardt', 'junkrat', 'moira', 'juno'],
  enemies: ['junker-queen', 'tracer', 'cassidy', 'kiriko', 'ana'],
  bans: ['doomfist', 'zarya'],
  weights: { ...DEF_W },
  pool: [],
  poolOnly: false,
  sel: null,
  example: true,
  tiers: ['All'],
  party: [],
  mates: noMates(),
};

/** 파티원으로 표시할 수 있는 아군 수 (3인큐 = 나 + 2명) */
export const MAX_PARTY = 2;

/** 밴할 수 있는 영웅 수 */
export const MAX_BANS = 6;

/** 우리 팀 4칸의 역할: 한 팀 슬롯에서 내 역할 한 칸을 뺀 것 */
export const allyRoles = (role: Role): Role[] => {
  const r = [...SLOT_ROLES];
  r.splice(r.indexOf(role), 1);
  return r;
};

const list = <T>(x: unknown): T[] => (Array.isArray(x) ? x : []);

/** 저장된 상태(또는 아무 값)를 지금 데이터에 맞게 정리. 없는 영웅·맵은 비우고 빠진 값은 예시 조합 값으로 */
export function norm(x: unknown, d: GameData): State {
  const s = Object.assign(structuredClone(EXAMPLE), x && typeof x === 'object' ? x : {}) as State;
  const ok = (id: unknown): HeroId | null => (typeof id === 'string' && d.by[id] ? id : null);
  if (!ROLE[s.role]) s.role = 'damage';
  if (!d.mapBy[s.map]) s.map = '';
  if (s.side !== 'atk' && s.side !== 'def') s.side = 'atk';
  s.enemies = Array.from({ length: 5 }, (_, i) => ok(list(s.enemies)[i]));
  s.allies = Array.from({ length: 4 }, (_, i) => ok(list(s.allies)[i]));
  s.bans = [...new Set(list<HeroId>(s.bans).filter(id => d.by[id]))].slice(0, MAX_BANS);
  const w = { ...DEF_W };
  for (const k of Object.keys(DEF_W) as WeightKey[]) {
    const v = Number(((s.weights || {}) as Partial<Weights>)[k]);
    if (Number.isFinite(v)) w[k] = clamp(v, 0, 100);
  }
  s.weights = w;
  s.pool = [...new Set(list<HeroId>(s.pool).filter(id => d.by[id]))];
  s.poolOnly = !!s.poolOnly;
  s.sel = ok(s.sel);
  s.example = !!s.example;
  s.tiers = normTiers(s.tiers);
  s.party = normParty(s.party);
  s.mates = normMates(s.mates, d);
  fixTeams(s, d);
  return s;
}

/** 파티 표시 정리: 우리 팀 슬롯 번호(0~3)만, 겹치지 않게, 작은 번호부터 최대 2개 */
export function normParty(x: unknown): number[] {
  const ok = list<unknown>(x).filter((i): i is number => Number.isInteger(i) && (i as number) >= 0 && (i as number) < 4);
  return [...new Set(ok)].sort((a, b) => a - b).slice(0, MAX_PARTY);
}

/** 나와 파티원(표시한 칸)의 주력 영웅을 모두. 밴 추천에서 뺌 (PLAN 24 · 25장) */
export const ourPools = (s: Pick<State, 'pool' | 'party' | 'mates'>): HeroId[] => [...new Set([...s.pool, ...s.party.flatMap(i => s.mates?.[i]?.pool ?? [])])];

/** 파티원 설정 정리: 4칸, 주력 영웅은 있는 영웅만 겹치지 않게. 파티 표시가 없는 칸은 fixTeams가 비움 */
function normMates(x: unknown, d: GameData): Mate[] {
  const xs = list<unknown>(x);
  return Array.from({ length: 4 }, (_, i) => {
    const m = xs[i];
    if (!m || typeof m !== 'object') return noMate();
    const o = m as Record<string, unknown>;
    const pool = list<unknown>(o.pool).filter((id): id is HeroId => typeof id === 'string' && Object.hasOwn(d.by, id));
    return { pool: [...new Set(pool)], only: !!o.only };
  });
}

/** 영웅을 슬롯 역할에 맞게 넣음. ids[i] = 지금 i번 칸의 영웅.
 *  칸의 역할이 영웅 역할과 같으면 그 칸 그대로, 아니면 같은 역할의 앞쪽 빈 칸으로 옮김.
 *  들어갈 칸이 없는 영웅은 out (한 팀은 탱커 1 · 딜러 2 · 지원 2라서). 같은 영웅이 두 번 있으면 뒤의 것은 버림 */
export function placeTeam(
  d: GameData,
  ids: readonly (HeroId | null)[],
  roles: readonly Role[],
): { slots: (HeroId | null)[]; out: HeroId[] } {
  const slots: (HeroId | null)[] = roles.map(() => null);
  const seen = new Set<HeroId>();
  const rest: HeroId[] = [];
  ids.forEach((id, i) => {
    if (!id || seen.has(id)) return;
    seen.add(id);
    if (roles[i] === d.by[id].role) slots[i] = id;
    else rest.push(id);
  });
  const out: HeroId[] = [];
  for (const id of rest) {
    const k = roles.findIndex((r, i) => r === d.by[id].role && !slots[i]);
    if (k >= 0) slots[k] = id;
    else out.push(id);
  }
  return { slots, out };
}

/** 역할을 바꾼 결과. 알림 문구와 다음 역할 변경에 씀 */
export interface RoleChange {
  /** 내 역할과 겹쳐서 우리 팀에서 뺀 영웅 */
  out: HeroId[];
  /** 전에 뺐다가 이번에 다시 넣은 영웅 */
  back: HeroId[];
  /** 다음 역할 변경에 넘길 대기 목록 (최근 것부터) */
  bench: Benched[];
}

/** 내 역할을 바꿈 (PLAN 16장). 한 팀은 탱커 1 · 딜러 2 · 지원 2라서, 우리 팀에서 새 역할 칸 하나가 없어지고
 *  옛 역할 칸 하나가 생깁니다. 없어지는 칸의 영웅은 우리 팀에서 빼서 bench에 두고(그 아군이 나와 역할을 맞바꾼 것으로 봄),
 *  새로 생긴 칸에는 전에 그 역할에서 뺀 영웅을 다시 넣습니다. 그래서 역할을 바꿨다가 되돌리면 우리 팀이 그대로 돌아옵니다.
 *  나머지 영웅은 칸의 역할이 그대로면 그 칸에 남고(placeTeam), 파티 표시는 그 영웅을 따라갑니다.
 *  파티원의 영웅을 뺐거나 파티원의 빈 칸이 없어지면 그 파티원은 내 옛 역할 칸으로 옮깁니다(역할 맞바꿈).
 *  파티원 설정(mates: 주력 영웅)은 그 파티원의 표시를 따라 옮깁니다(PLAN 25장) */
export function changeRole(s: State, d: GameData, role: Role, bench: readonly Benched[] = []): RoleChange {
  const old = s.role;
  const prev = allyRoles(old);
  const roles = allyRoles(role);
  const { slots, out } = placeTeam(d, s.allies, roles);
  const markedIds = new Set(s.party.map(i => s.allies[i]).filter((x): x is HeroId => !!x));
  // 파티 표시: 영웅을 따라가거나 그 자리에 남음. 갈 곳이 없어진 파티원은 free (가고 싶은 칸 역할 순서).
  // from[x] = next[x] 표시가 있던 옛 칸 (파티원 설정을 옮길 때 씀)
  const next: number[] = [];
  const from: number[] = [];
  const free: { pref: Role[]; from: number }[] = [];
  /** 옛 칸 i의 파티 표시를 새 칸 k에 둠 */
  const mark = (k: number, i: number) => {
    next.push(k);
    from.push(i);
  };
  for (const i of s.party) {
    const id = s.allies[i];
    if (id && slots.includes(id)) mark(slots.indexOf(id), i);
    else if (id) free.push({ pref: [old], from: i });
    else if (roles[i] === prev[i] && !slots[i] && !next.includes(i)) mark(i, i);
    else free.push({ pref: [prev[i], old], from: i });
  }
  const empty = (r: Role) => roles.findIndex((x, i) => x === r && !slots[i] && !next.includes(i));
  // 새로 생긴 옛 역할 칸에 전에 뺀 그 역할 영웅을 다시 넣음. 밴됐거나 이미 우리 팀에 있는 영웅은 대기 목록에서 지움
  const back: HeroId[] = [];
  const keep: Benched[] = [];
  for (const b of bench) {
    if (!d.by[b.id] || s.bans.includes(b.id) || s.allies.includes(b.id)) continue;
    const k = !back.length && d.by[b.id].role === old ? empty(old) : -1;
    if (k < 0) {
      keep.push(b);
      continue;
    }
    slots[k] = b.id;
    back.push(b.id);
    // 파티원이던 영웅이 돌아오면 갈 곳이 없던 파티원 표시를 그 영웅에게 (역할을 되돌린 것)
    if (b.party && free.length) {
      const j = free.findIndex(p => p.pref.includes(old));
      const [f] = free.splice(j < 0 ? 0 : j, 1);
      mark(k, f.from);
    }
  }
  for (const f of free)
    for (const r of f.pref) {
      const k = empty(r);
      if (k >= 0) {
        mark(k, f.from);
        break;
      }
    }
  const mates = noMates();
  next.forEach((k, x) => {
    mates[k] = s.mates[from[x]] ?? noMate();
  });
  s.role = role;
  s.allies = slots;
  s.party = normParty(next);
  s.mates = mates;
  const benched = out.map(id => ({ id, party: markedIds.has(id) }));
  const ids = new Set(benched.map(b => b.id));
  return { out, back, bench: [...benched, ...keep.filter(b => !ids.has(b.id))].slice(0, 4) };
}

/** 저장된 상태의 팀을 슬롯 역할에 맞게 고침. 예전 버전은 역할을 바꾸면 영웅을 다른 역할 칸에 남겼음.
 *  파티 표시와 그 파티원 설정은 영웅을 따라가고, 빠진 영웅의 표시는 지움. 표시가 없는 칸의 파티원 설정도 지움 */
function fixTeams(s: State, d: GameData): void {
  const { slots } = placeTeam(d, s.allies, allyRoles(s.role));
  const next: number[] = [];
  const mates = noMates();
  for (const i of s.party) {
    const id = s.allies[i];
    const k = id ? slots.indexOf(id) : i;
    if (k < 0) continue;
    next.push(k);
    mates[k] = s.mates[i] ?? noMate();
  }
  s.allies = slots;
  s.party = normParty(next);
  s.mates = mates;
  s.enemies = placeTeam(d, s.enemies, SLOT_ROLES).slots;
}

/** '조합 복사' 문구. tiers = 점수에 쓴 통계의 티어 (점수가 티어에 따라 달라서 함께 적음).
 *  combo = 파티 조합 1위 (파티를 표시했을 때만 줄을 더함) */
export function summary(s: State, d: GameData, visible: Eval[], tiers: readonly RankTier[], combo: Combo | null = null): string {
  const m = d.mapBy[s.map];
  const names = (arr: (HeroId | null)[]) =>
    arr
      .filter((x): x is HeroId => !!x)
      .map(id => d.by[id].name)
      .join(', ') || '없음';
  return [
    `[오버워치 픽 추천] 맵: ${m ? m.name + (m.sym ? '' : s.side === 'atk' ? ' 공격' : ' 수비') : '미선택'} · 내 역할: ${ROLE[s.role]} · 티어: ${tierLabel(tiers)}`,
    `상대: ${names(s.enemies)}`,
    `우리: ${names(s.allies)}`,
    `밴: ${names(s.bans)}`,
    `${s.enemies.some(Boolean) ? '추천' : '시작 픽 추천'}: ${
      visible
        .slice(0, 3)
        .map((r, i) => `${i + 1}. ${d.by[r.id].name} ${r.score}점`)
        .join('  ') || '없음'
    }`,
    ...(combo ? [`파티 조합: ${combo.picks.map(p => `${p.slot === null ? '나' : ROLE[p.role]} ${d.by[p.ev.id].name}`).join(' · ')} (평균 ${combo.score}점)`] : []),
  ].join('\n');
}
