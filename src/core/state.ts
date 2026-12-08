// 화면 상태의 기본값과 슬롯 규칙. 값은 프로토타입과 같습니다.
import type { Role, State, Weights } from '../types.ts';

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
};

/** 우리 팀 4칸의 역할: 한 팀 슬롯에서 내 역할 한 칸을 뺀 것 */
export const allyRoles = (role: Role): Role[] => {
  const r = [...SLOT_ROLES];
  r.splice(r.indexOf(role), 1);
  return r;
};
