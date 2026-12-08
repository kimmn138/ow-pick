// 데이터 파이프라인 안에서만 쓰는 타입: 원본(owc, OW ATHENA)과 변환 결과
import type { DataMeta, HeroBase, HeroId, HeroText, MapBase, MapId, RankTier, Role, TierStats } from '../src/types.ts';

/** owc 릴리스 src/data/overwatch.json의 영웅 */
export interface OwcHero {
  id: HeroId;
  name: string;
  role: Role;
  page: string;
}

/** owc 상성·궁합 평가 하나 */
export interface OwcRating {
  target: HeroId;
  /** veryBad | bad | neutral | good | veryGood */
  rating: string;
  body?: string | null;
  /** 각주. 한 줄에 하나 */
  note?: string | null;
}

export interface OwcPick {
  id: HeroId;
  note?: string | null;
}

export interface OwcMap {
  id: string;
  name: string;
  page: string;
  /** 맵 이미지 (owc 사이트 기준 경로). 예: './guide-images/maps/리알토.webp' */
  image?: string | null;
  attack: OwcPick[];
  defense: OwcPick[];
}

/** owc 묶음에서 꺼낸 블리자드 이미지 중 사이트에 올릴 수 있는 것 (WebP, 상한 안) */
export interface OwcImages {
  /** 영웅 id → 초상화 */
  heroes: Record<HeroId, Buffer>;
  /** owc 맵 id → 맵 이미지 */
  maps: Record<MapId, Buffer>;
  /** 쓰지 못한 것과 까닭. 키는 '영웅 <id>' · '맵 <id>' (keepPrevImages의 결과와 같은 모양) */
  skipped: Record<string, string>;
}

export interface OwcData {
  overwatch: { heroes: OwcHero[]; matchups: Record<HeroId, OwcRating[]> };
  guide: { heroSynergies: Record<HeroId, OwcRating[]>; mapModes: { label: string; maps: OwcMap[] }[] };
  /** 없으면 이미지 없이 만듦 */
  images?: OwcImages;
}

export interface OwcRelease {
  /** 예: 'guide-data-2026-12-06' */
  tag: string;
  /** 예: '2026-12-06' */
  date: string;
  assetUrl: string;
}

/** OW ATHENA에서 받은 것 */
export interface AthenaSource {
  region: string;
  mode: string;
  season: string;
  seasonKey: string;
  dataDate: string;
  collectedAt: string;
}

export interface AthenaSnapshot {
  source: AthenaSource;
  /** 영문 이름과 영문 세부 역할 */
  names: Record<HeroId, { en: string; sub: string }>;
  tiers: Partial<Record<RankTier, TierStats>>;
}

/** 사이트에 올리는 이미지: public/data/img/heroes/<영웅 id>.webp, public/data/img/maps/<맵 slug>.webp.
 *  img 값(내용 해시)이 있는 영웅·맵의 것만 */
export interface BuiltImages {
  heroes: Record<HeroId, Buffer>;
  /** 키 = 맵 slug */
  maps: Record<string, Buffer>;
}

/** 변환 결과 = public/data 아래 파일들 */
export interface BuiltData {
  meta: DataMeta;
  heroes: HeroBase[];
  maps: MapBase[];
  stats: Partial<Record<RankTier, TierStats>>;
  texts: Record<HeroId, HeroText>;
  images: BuiltImages;
}
