// 사이트와 데이터 파이프라인이 함께 쓰는 타입.
// 파이프라인(Node)도 이 파일을 가져다 쓰므로 DOM 타입에 기대지 않습니다.

export type Role = 'tank' | 'damage' | 'support';
export type Side = 'atk' | 'def';
/** owc 영웅 id. 예: 'cassidy', 'soldier-76' */
export type HeroId = string;
/** owc 맵 id(한글). 예: '남극-반도' */
export type MapId = string;
/** 영웅 등급 배지 (OW ATHENA) */
export type Grade = 'OPS' | 'S' | 'A' | 'B' | 'C' | 'D';
/** 플레이어 랭크 티어 (OW ATHENA의 티어 선택과 같은 키) */
export type RankTier = 'All' | 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Emerald' | 'Diamond' | 'Master' | 'Grandmaster';
export type RatingKey = 'mu' | 'sy';
export type WeightKey = 'counter' | 'meta' | 'map' | 'syn';
export type Weights = Record<WeightKey, number>;

/** heroes.json의 한 줄 (통계 없음). 배열 순서 = owc 영웅 순서(역할별).
 *  mu·sy의 i번째 글자 = 이 영웅 문서가 heroes[i]를 평가한 등급 */
export interface HeroBase {
  id: HeroId;
  name: string;
  /** 영문 이름 (영웅 검색에 씀) */
  en: string;
  role: Role;
  /** 영문 세부 역할. 예: 'Initiator' */
  sub: string;
  /** 나무위키 문서 주소 */
  page: string;
  /** 상성 '0'~'4' = 매우 불리~매우 유리, '.' = 평가 없음 */
  mu: string;
  /** 궁합 '0'~'4' = 매우 나쁨~매우 좋음, '.' = 평가 없음 */
  sy: string;
  /** 초상화(data/img/heroes/<id>.webp, 블리자드 이미지)의 내용 해시 8자리. 주소 끝에 붙여 바뀌면 새로 받게 함.
   *  없으면 초상화 없음 (직접 그린 아바타) */
  img?: string;
}

/** 나무위키 맵 추천 픽 [영웅, 메모] */
export type Rec = [HeroId, string | null];

/** maps.json의 한 줄 (통계 없음) */
export interface MapBase {
  id: MapId;
  name: string;
  /** 모드 이름. 예: '쟁탈' */
  mode: string;
  /** OW ATHENA 맵 slug. 예: 'antarctic-peninsula' */
  slug: string;
  page: string;
  /** 공수 구분 없는 맵이면 true. 모드로 정함: 호위 · 혼합만 공수가 있음 (scripts/config.ts의 MODE_SIDES) */
  sym: boolean;
  /** 나무위키 공격 추천 픽. atk · def는 문서에 적힌 그대로이고, 공수 구분 없는 맵에서는 둘을 합쳐 씀 (sideRecs) */
  atk: Rec[];
  /** 나무위키 수비 추천 픽 */
  def: Rec[];
  /** 맵 이미지(data/img/maps/<slug>.webp, 블리자드 이미지)의 내용 해시 8자리. 없으면 직접 그린 그림 */
  img?: string;
}

/** [등급, Total, Meta score, Fit, Win%, Pick%, Ban%] — 프로토타입 maps.json의 st와 같음 */
export type MapStat = [Grade, number, number, number, number, number, number];
/** [등급, Meta score, Win%, Pick%, Ban%] */
export type SeasonStat = [Grade, number, number, number, number];

/** public/data/stats/<tier>.json: OW ATHENA 한국 · 경쟁전 · 그 티어의 통계 */
export interface TierStats {
  tier: RankTier;
  /** 시즌 전체 */
  overall: Record<HeroId, SeasonStat>;
  /** 키 = 맵 slug */
  maps: Record<string, Record<HeroId, MapStat>>;
}

/** 통계 표 두 가지. 티어 파일 하나, 또는 여러 티어를 합친 것 */
export type StatTables = Pick<TierStats, 'overall' | 'maps'>;

/** 브라우저에서 기본 데이터와 통계를 합친 모양 = 프로토타입 heroes.json 한 줄 */
export interface Hero extends HeroBase {
  tier: Grade;
  meta: number;
  win: number;
  pick: number;
  ban: number;
}

/** 브라우저에서 합친 모양 = 프로토타입 maps.json 한 줄 */
export interface MapRec extends MapBase {
  st: Record<HeroId, MapStat>;
}

/** 나무위키 본문 하나 */
export interface TextEntry {
  /** 본문. 각주 자리는 {{fn:N}}(0부터), 문단은 \n */
  b: string;
  /** 각주. n[N]이 {{fn:N}}의 내용 */
  n?: string[];
}

/** public/data/text/<heroId>.json: 이 영웅 문서의 본문 (본문이 있는 대상만) */
export interface HeroText {
  id: HeroId;
  /** 대상 영웅 → 상대법 */
  mu: Record<HeroId, TextEntry>;
  /** 대상 영웅 → 궁합 */
  sy: Record<HeroId, TextEntry>;
}

/** public/data/meta.json: 출처 기준 문구와 캐시 무효화에 씀 */
export interface DataMeta {
  schema: 1;
  owc: {
    /** 예: 'guide-data-2026-12-06' */
    tag: string;
    /** 예: '2026-12-06' */
    date: string;
  };
  athena: {
    /** 항상 'Korea' (데이터 검증에서 확인) */
    region: string;
    /** 항상 'competitive' */
    mode: string;
    /** 화면에 보이는 시즌 이름. 예: 'S5 Mid' */
    season: string;
    /** API 시즌 키. 예: 'S5_mid' */
    seasonKey: string;
    /** 받은 티어 */
    tiers: RankTier[];
    /** ATHENA 데이터 기준일 (응답의 date) */
    dataDate: string;
    /** 수집한 날 (한국 시간) */
    collectedAt: string;
  };
  counts: {
    heroes: number;
    maps: number;
    /** 상성 평가 수 */
    mu: number;
    /** 궁합 평가 수 */
    sy: number;
    /** 상대법 본문 수 */
    muTexts: number;
    /** 궁합 본문 수 */
    syTexts: number;
  };
}

/** localStorage 'owpick.v1'에 저장하는 화면 상태 */
export interface State {
  /** '' = 맵 선택 안 함 */
  map: MapId;
  side: Side;
  role: Role;
  /** 우리 팀 4칸 (내 역할 한 칸을 뺀 탱1·딜2·힐2) */
  allies: (HeroId | null)[];
  /** 상대 팀 5칸 (탱1·딜2·힐2) */
  enemies: (HeroId | null)[];
  bans: HeroId[];
  weights: Weights;
  /** 주력 영웅 (별) */
  pool: HeroId[];
  poolOnly: boolean;
  /** 순위 목록에서 고른 영웅 */
  sel: HeroId | null;
  /** 예시 조합 안내를 보일지 */
  example: boolean;
  /** 고른 랭크 티어 */
  tiers: RankTier[];
  /** 같이 큐를 돌리는 아군의 우리 팀 슬롯 번호(0~3), 최대 2개 */
  party: number[];
  /** 파티원마다 주력 영웅과 필터 (PLAN 25장). 우리 팀 슬롯(0~3) 순서이고, 파티 표시가 없는 칸은 빈 설정.
   *  파티 표시가 다른 칸으로 옮겨 가면(내 역할을 바꿀 때) 같이 옮기고, 표시를 풀면 지움 */
  mates: Mate[];
}

/** 파티원 한 사람의 주력 영웅(별)과 '주력 영웅만' 필터. 나의 pool · poolOnly와 같은 뜻 (PLAN 25장) */
export interface Mate {
  pool: HeroId[];
  only: boolean;
}

/** 경기 결과 */
export type GameResult = 'win' | 'loss' | 'draw';

/** 기록한 경기 하나 (PLAN 26장). localStorage 'owpick.games.v1'에 화면 상태와 따로 저장 */
export interface Game {
  /** 기록마다 다른 값. 가져오기에서 이미 있는 기록인지 볼 때 씀 */
  id: string;
  /** 기록한 시각 (ms) */
  at: number;
  res: GameResult;
  /** '' = 맵 없음 */
  map: MapId;
  /** 공수. 맵이 없거나 공수 구분 없는 맵이면 null */
  side: Side | null;
  /** 내 역할 */
  role: Role;
  /** 내 영웅. null = 고르지 않음 */
  me: HeroId | null;
  /** 우리 팀 4칸 (State.allies와 같은 순서: 내 역할 한 칸을 뺀 탱 · 딜 · 딜 · 지 · 지) */
  allies: (HeroId | null)[];
  /** 상대 팀 5칸 */
  enemies: (HeroId | null)[];
  bans: HeroId[];
  /** 파티원의 우리 팀 슬롯 번호 */
  party: number[];
  /** 기록할 때 계산한 예상 승률(%, 반올림하지 않은 값). 계산할 수 없었으면 null */
  wc: number | null;
  /** 예상 승률에 쓴 통계의 티어 */
  tiers: RankTier[];
  /** 통계의 시즌 이름 (meta.json의 athena.season). 예: 'S5 Mid' */
  season: string;
}

/** 점수 계산에 쓰는 데이터와 색인 */
export interface GameData {
  heroes: Hero[];
  maps: MapRec[];
  by: Record<HeroId, Hero>;
  ix: Record<HeroId, number>;
  mapBy: Record<MapId, MapRec>;
}

export interface PairDetail {
  id: HeroId;
  v: number | null;
  mirror?: boolean;
}

export interface EvalDetail {
  enemies: PairDetail[];
  allies: PairDetail[];
  /** 상성이 상대를 모를 때의 예상 상성(시작 픽)이면 true. 이때 cMean은 예상 상대 기준 가중 평균 */
  exp?: boolean;
  cMean?: number;
  cN?: number;
  sMean?: number;
  sN?: number;
  st?: MapStat;
  rec?: Rec | null;
}

/** 후보 영웅 한 명의 계산 결과 */
export interface Eval {
  id: HeroId;
  rank: number;
  /** 항목별 점수 (−2~+2). 입력이 없는 항목은 빠짐 */
  comp: Partial<Record<WeightKey, number>>;
  det: EvalDetail;
  total: number;
  score: number;
}

export type ScoreInput = Pick<State, 'map' | 'side' | 'allies' | 'enemies' | 'weights'>;
export type RankInput = ScoreInput & Pick<State, 'role' | 'bans' | 'pool' | 'poolOnly'>;
export type PartyInput = RankInput & Pick<State, 'party' | 'mates'>;

/** 상대를 모를 때 상대 팀에 나올 영웅 (시작 픽) */
export interface Likely {
  id: HeroId;
  /** 상대 팀에 이 영웅이 있을 기대 인원. 역할마다 합이 슬롯 수(탱커 1 · 딜러 2 · 지원 2) */
  n: number;
  /** 계산에 쓴 픽률(%): 고른 맵의 픽률, 맵을 고르지 않았으면 시즌 픽률 */
  pick: number;
}

/** 파티 조합의 한 사람 */
export interface PartyPick {
  /** 우리 팀 슬롯 번호. null = 나 */
  slot: number | null;
  role: Role;
  /** 지금 그 슬롯의 영웅 (나는 null) */
  cur: HeroId | null;
  /** 이 조합에서 고를 영웅의 계산 결과. 아군 = 파티가 아닌 아군 + 조합의 다른 파티원 */
  ev: Eval;
}

/** 파티원 한 사람만 바꿀 때의 순위 (PLAN 21장) */
export interface Solo {
  /** 우리 팀 슬롯 번호 */
  slot: number;
  role: Role;
  /** 지금 그 슬롯의 영웅 */
  cur: HeroId | null;
  /** 그 슬롯 역할 영웅을 점수 순으로. 지금 영웅도 들어 있음 */
  ranking: Eval[];
  /** 보여 주고 추천하는 줄: 이 파티원이 '주력 영웅만'을 켰으면 주력 영웅과 지금 영웅만, 아니면 ranking 그대로 (순위 번호는 ranking 기준) */
  visible: Eval[];
}

/** 내 역할을 바꿀 때 우리 팀에서 뺀 영웅 (내 역할과 겹쳐서). 그 역할로 되돌리면 다시 넣음. 저장하지 않음 */
export interface Benched {
  id: HeroId;
  /** 뺄 때 파티원 표시가 있었는지 */
  party: boolean;
}

/** 2·3인큐 조합 하나 */
export interface Combo {
  /** 나, 그다음 파티원 (슬롯 번호 순) */
  picks: PartyPick[];
  /** 파티원 total의 평균 */
  total: number;
  score: number;
}
