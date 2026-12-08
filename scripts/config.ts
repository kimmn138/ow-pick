// 데이터 파이프라인 설정: 기대값, 이름·slug 매핑, 요청 예절.
// 새 영웅이나 맵이 나오면 이 파일의 기대값과 매핑을 고치고 갱신을 다시 돌립니다.
import path from 'node:path';
import type { HeroId, MapId } from '../src/types.ts';

export const ROOT = path.resolve(import.meta.dirname, '..');
/** 사이트가 읽는 데이터 (갱신 워크플로가 커밋) */
export const PUBLIC_DATA = path.join(ROOT, 'public', 'data');
/** 받은 원본을 두는 곳 (커밋하지 않음) */
export const CACHE_DIR = path.join(ROOT, '.cache');

/** 모든 요청의 User-Agent. 레포 주소를 넣어 누가 보내는 요청인지 알 수 있게 함 */
export const UA = 'ow-pick-data-bot/1.0 (+https://github.com/kimmn138/ow-pick)';

export const CONFIG = {
  /** 영웅 수. 다르면 검증 실패 */
  expectedHeroes: 54,
  /** 맵 수. 다르면 검증 실패 */
  expectedMaps: 31,
  /** 검증식 Total ≈ 0.8·Meta + b·Fit + c 의 최대 잔차 (b·c는 가장 큰 잔차가 가장 작게 고름) */
  maxResidual: 0.1,
  /** 맵 표 하나에 없어도 되는 영웅 수 (표본이 적은 티어). 넘으면 검증 실패 */
  maxMissingPerMap: 3,
  /** 검증식의 a는 0.8 근처여야 함 */
  metaCoef: 0.8,
  metaCoefTolerance: 0.01,
  /** 평가·본문 수가 이전보다 이 비율 넘게 줄면 부분 수집으로 보고 실패 */
  dropTolerance: 0.1,
  athena: {
    base: 'https://www.ow-athena.com',
    region: 'Korea',
    mode: 'competitive',
    /** 요청 사이 최소 간격(ms). 여기에 0~1초 무작위를 더함 */
    gapMs: 3000,
  },
  owc: {
    repo: 'scarf005/owc',
    asset: 'guide-data.tar.gz',
    overwatch: 'src/data/overwatch.json',
    guide: 'src/data/guide.json',
    /** 영웅 초상화: <이 폴더>/<영웅 id>.webp */
    heroImages: 'public/guide-images/heroes',
    /** guide.json 맵의 image('./guide-images/maps/리알토.webp')가 가리키는 기준 폴더 */
    site: 'public',
  },
  /** 블리자드 이미지(영웅 초상화 · 맵 이미지) 한 장의 상한. 넘으면 쓰지 않음.
   *  owc 묶음의 것은 영웅 256×256 · 8~19KB, 맵 200×112~125 · 4~8KB */
  image: { maxBytes: 200_000, maxSide: 1024 },
} as const;

/** OW ATHENA 영문 이름 → owc id (규칙: 소문자, 공백은 '-') 중 규칙에서 벗어나는 것 */
export const NAME2ID: Record<string, HeroId> = {
  'Soldier: 76': 'soldier-76',
  'Torbjörn': 'torbjorn',
  'Lúcio': 'lucio',
  'D.Va': 'd-va',
  'D.Mon': 'd-mon',
  'Wrecking Ball': 'wrecking-ball',
  'Junker Queen': 'junker-queen',
  'Jetpack Cat': 'jetpack-cat',
};
export const hid = (name: string): HeroId => NAME2ID[name] ?? name.toLowerCase().replace(/ /g, '-');

/** OW ATHENA heroSlug → owc id 중 다른 것 */
export const ATHENA_SLUG_FIX: Record<string, HeroId> = { dmon: 'd-mon', dva: 'd-va' };
export const athenaId = (slug: string): HeroId => ATHENA_SLUG_FIX[slug] ?? slug;

/** owc 맵 id → OW ATHENA 맵 slug */
export const MAP_SLUG: Record<MapId, string> = {
  '남극-반도': 'antarctic-peninsula',
  '네팔': 'nepal',
  '리장-타워': 'lijiang-tower',
  '부산': 'busan',
  '사모아': 'samoa',
  '오아시스': 'oasis',
  '일리오스': 'ilios',
  '66번-국도': 'route-66',
  '감시-기지-지브롤터': 'watchpoint-gibraltar',
  '그림스뵈튼': 'grimsvotn',
  '도라도': 'dorado',
  '리알토': 'rialto',
  '샴발리-수도원': 'shambali-monastery',
  '서킷-로얄': 'circuit-royal',
  '쓰레기촌': 'junkertown',
  '하바나': 'havana',
  '네온-교차로': 'neon-junction',
  '눔바니': 'numbani',
  '미드타운': 'midtown',
  '블리자드-월드': 'blizzard-world',
  '아이헨발데': 'eichenwalde',
  '왕의-길': 'king-s-row',
  '파라이수': 'paraiso',
  '할리우드': 'hollywood',
  '뉴-퀸-스트리트': 'new-queen-street',
  '루나사피': 'runasapi',
  '이스페란사': 'esperanca',
  '콜로세오': 'colosseo',
  '뉴-정크-시티': 'new-junk-city',
  '수라바사': 'suravasa',
  '아틀리스': 'aatlis',
};

/** owc 모드 이름(mapModes의 label) → 공격 · 수비가 있는지. 호위 · 혼합만 한 팀이 밀고 다른 팀이 막음.
 *  쟁탈 · 밀기 · 플래시포인트는 두 팀이 같은 목표를 두고 싸워서 공수가 없음 */
export const MODE_SIDES: Record<string, boolean> = {
  '쟁탈': false,
  '호위': true,
  '혼합': true,
  '밀기': false,
  '플래시포인트': false,
};

/** 그 모드 맵에 공수가 있는지. 모르는 모드면 오류 (새 모드가 나오면 MODE_SIDES에 추가) */
export function modeHasSides(label: string): boolean {
  if (!Object.hasOwn(MODE_SIDES, label)) throw new Error(`모드 '${label}'에 공격 · 수비가 있는지 모름: scripts/config.ts의 MODE_SIDES에 추가하세요`);
  return MODE_SIDES[label];
}
