// 화면 상태의 기본값, 저장된 상태 정리, 슬롯 규칙, 조합 복사 문구. 값은 프로토타입과 같습니다.
// 파티 표시(party)와 그 규칙은 프로토타입에 없던 것입니다(PLAN 15장).
import type { Combo, Eval, GameData, HeroId, RankTier, Role, State, WeightKey, Weights } from '../types.ts';
import { ROLE } from './ko.ts';
import { clamp } from './score.ts';
import { normTiers, tierLabel } from './stats.ts';

/** localStorage 키 (프로토타입과 같음) */
export const KEY = 'owpick.v1';

/** 한 팀의 슬롯 역할: 탱1 · 딜2 · 힐2 */
export const SLOT_ROLES: Role[] = ['tank', 'damage', 'damage', 'support', 'support'];

/** 기본 가중치: 상성 40 · 메타 25 · 맵 20 · 시너지 15 */
export const DEF_W: Weights = { counter: 40, meta: 25, map: 20, syn: 15 };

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
};

/** 파티원으로 표시할 수 있는 아군 수 (3인큐 = 나 + 2명) */
export const MAX_PARTY = 2;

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
  s.bans = [...new Set(list<HeroId>(s.bans).filter(id => d.by[id]))].slice(0, 6);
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
  return s;
}

/** 파티 표시 정리: 우리 팀 슬롯 번호(0~3)만, 겹치지 않게, 작은 번호부터 최대 2개 */
export function normParty(x: unknown): number[] {
  const ok = list<unknown>(x).filter((i): i is number => Number.isInteger(i) && (i as number) >= 0 && (i as number) < 4);
  return [...new Set(ok)].sort((a, b) => a - b).slice(0, MAX_PARTY);
}

/** 내 역할을 바꿨을 때 우리 팀 영웅을 새 슬롯 역할에 맞게 다시 배치 */
export function remapAllies(s: State, d: GameData, role: Role): void {
  const roles = allyRoles(role);
  const out: (HeroId | null)[] = [null, null, null, null];
  const rest: HeroId[] = [];
  for (const id of s.allies.filter((x): x is HeroId => !!x)) {
    const i = roles.findIndex((r, k) => r === d.by[id].role && !out[k]);
    if (i >= 0) out[i] = id;
    else rest.push(id);
  }
  for (const id of rest) {
    const i = out.indexOf(null);
    if (i >= 0) out[i] = id;
  }
  s.allies = out;
}

/** 내 역할을 바꿈. 우리 팀 영웅을 새 슬롯 역할에 맞게 옮기고(remapAllies), 파티 표시도 그 아군을 따라 옮김.
 *  영웅이 없는 파티 슬롯은 같은 역할의 빈 슬롯으로 옮기고, 그런 슬롯이 없으면 지움 */
export function changeRole(s: State, d: GameData, role: Role): void {
  const prev = allyRoles(s.role);
  const marks = s.party.map(i => ({ id: s.allies[i], role: prev[i] }));
  s.role = role;
  remapAllies(s, d, role);
  const roles = allyRoles(role);
  const next: number[] = [];
  for (const m of marks) if (m.id) next.push(s.allies.indexOf(m.id));
  for (const m of marks) {
    if (m.id) continue;
    const i = roles.findIndex((r, k) => r === m.role && !s.allies[k] && !next.includes(k));
    if (i >= 0) next.push(i);
  }
  s.party = normParty(next);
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
