// 데이터 파이프라인 안에서만 쓰는 타입: 원본(owc, OW ATHENA)과 변환 결과
import type { DataMeta, HeroBase, HeroId, HeroText, MapBase, RankTier, Role, TierStats } from '../src/types.ts';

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
  attack: OwcPick[];
  defense: OwcPick[];
}

export interface OwcData {
  overwatch: { heroes: OwcHero[]; matchups: Record<HeroId, OwcRating[]> };
  guide: { heroSynergies: Record<HeroId, OwcRating[]>; mapModes: { label: string; maps: OwcMap[] }[] };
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

/** 변환 결과 = public/data 아래 파일들 */
export interface BuiltData {
  meta: DataMeta;
  heroes: HeroBase[];
  maps: MapBase[];
  stats: Partial<Record<RankTier, TierStats>>;
  texts: Record<HeroId, HeroText>;
}
