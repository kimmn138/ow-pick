// 화면 전체가 함께 쓰는 상태. 프로토타입 스크립트의 클로저 변수(H, by, S, ranking, visible, hist, pick …)를 한곳에 모았습니다.
import type { BanRec } from './core/ban.ts';
import { EXAMPLE } from './core/state.ts';
import type { WinPrep } from './core/win.ts';
import type { Benched, Combo, DataMeta, Eval, GameData, HeroBase, HeroId, Likely, MapBase, RankTier, Role, Solo, State } from './types.ts';

export type Team = 'allies' | 'enemies' | 'bans';

export interface Picker {
  team: Team;
  i: number;
  role: Role | 'all';
  back: Element | null;
}

export interface Ctx {
  /** 데이터를 다 받고 첫 화면을 그렸는지 */
  ready: boolean;
  meta: DataMeta | null;
  /** 통계를 붙이기 전 기본 데이터 */
  base: { heroes: HeroBase[]; maps: MapBase[] };
  /** 고른 티어의 통계를 붙인 데이터 (점수 계산이 씀) */
  d: GameData;
  /** d에 반영된 티어 */
  statsTiers: RankTier[];
  S: State;
  ranking: Eval[];
  visible: Eval[];
  /** 상대 팀이 비었을 때(시작 픽)의 예상 상대. 상대가 있으면 null */
  field: Likely[] | null;
  /** 2·3인큐 조합 추천. 파티원을 고르지 않았으면 null */
  party: { combos: Combo[]; base: Combo | null } | null;
  /** 파티원마다 그 사람만 바꿀 때의 순위 (PLAN 21장). 파티원을 고르지 않았으면 빈 목록 */
  solos: Solo[];
  /** 추천 목록의 '혼자 바꿀 때'에서 보는 사람: null = 나, 숫자 = 파티원의 우리 팀 슬롯 번호. 저장하지 않음 */
  soloTab: number | null;
  /** 내 카드와 운영법 패널에 보이는 영웅 */
  focus: Eval | null;
  /** 예상 승률 준비물 (PLAN 22장). 다시 그릴 때마다 만듦. 데이터를 받기 전이면 null */
  win: WinPrep | null;
  /** 밴 추천 (PLAN 24장). 밴 단계(상대 팀이 비어 있음)가 아니면 빈 목록 */
  banRecs: BanRec[];
  showAll: boolean;
  /** 추천 목록(내 카드를 누르면 열림)이 열려 있는지. 저장하지 않음 */
  rkOpen: boolean;
  /** 내 역할을 바꿀 때 우리 팀에서 뺀 영웅. 역할을 되돌리면 다시 넣음 (core/state.ts changeRole). 저장하지 않음 */
  bench: Benched[];
  /** 운영법 패널에서 펼친 본문. 키 = 'mu:<상대>' 또는 'sy:<아군>'. 저장하지 않음 */
  open: Set<string>;
  /** open이 누구의 패널 기준인지. 패널 영웅이 바뀌면 모두 접음 */
  openFor: HeroId | null;
  /** 되돌리기 기록 (상태 JSON) */
  hist: string[];
  pick: Picker | null;
}

export const ctx: Ctx = {
  ready: false,
  meta: null,
  base: { heroes: [], maps: [] },
  d: { heroes: [], maps: [], by: {}, ix: {}, mapBy: {} },
  statsTiers: ['All'],
  S: structuredClone(EXAMPLE),
  ranking: [],
  visible: [],
  field: null,
  party: null,
  solos: [],
  soloTab: null,
  focus: null,
  win: null,
  banRecs: [],
  showAll: false,
  rkOpen: false,
  bench: [],
  open: new Set(),
  openFor: null,
  hist: [],
  pick: null,
};
