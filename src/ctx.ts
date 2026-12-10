// 화면 전체가 함께 쓰는 상태. 프로토타입 스크립트의 클로저 변수(H, by, S, ranking, visible, hist, pick …)를 한곳에 모았습니다.
import type { BanRec } from './core/ban.ts';
import { EXAMPLE } from './core/state.ts';
import type { WinPrep } from './core/win.ts';
import type { Benched, Combo, DataMeta, Eval, Game, GameData, HeroBase, HeroId, Likely, MapBase, RankTier, Role, Solo, State } from './types.ts';

export type Team = 'allies' | 'enemies' | 'bans';

/** 되돌리기 기록 하나: 화면 상태(JSON), 또는 경기 기록을 바꾸기 전 목록 (PLAN 26장) */
export type Undo = string | { games: Game[] };

/** 되돌리기 결과: 'state' 화면 상태, 'game' 경기 기록, 'fail' 경기 기록을 저장하지 못해 되돌리지 못함, null 되돌릴 것이 없음.
 *  경기 기록 쪽('game' · 'fail')의 알림 문구는 ctx.games.msg에 남김 */
export type Undone = 'state' | 'game' | 'fail' | null;

/** 경기 기록 창 (PLAN 26장). 저장하지 않음 */
export interface GamesView {
  /** 기록할 내 영웅: undefined = 내 카드의 영웅, null = 고르지 않음 */
  me: HeroId | null | undefined;
  /** 승률을 볼 역할. null = 전체 */
  role: Role | null;
  /** 최근 경기를 모두 볼지 */
  all: boolean;
  /** 창 아래 알림 */
  msg: string;
  /** 방금 기록한 경기 (목록에서 표시) */
  last: string | null;
}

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
  /** 되돌리기 기록 (상태 JSON, 경기 기록을 바꾸기 전 목록) */
  hist: Undo[];
  games: GamesView;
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
  games: { me: undefined, role: null, all: false, msg: '', last: null },
  pick: null,
};
