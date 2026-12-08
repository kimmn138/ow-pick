// 랭크 티어별 통계: 티어 목록과, 기본 데이터에 통계를 붙여 프로토타입 모양으로 되돌리는 함수.
import type { Hero, HeroBase, MapBase, MapRec, RankTier, TierStats } from '../types.ts';

/** OW ATHENA의 티어 선택과 같은 순서 */
export const RANK_TIERS: readonly RankTier[] = ['All', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald', 'Diamond', 'Master', 'Grandmaster'];

export const TIER_LABEL: Record<RankTier, string> = {
  All: '전체 유저',
  Bronze: '브론즈',
  Silver: '실버',
  Gold: '골드',
  Platinum: '플래티넘',
  Emerald: '에메랄드',
  Diamond: '다이아몬드',
  Master: '마스터',
  Grandmaster: '그랜드마스터+',
};

/** 통계 파일 이름: public/data/stats/<이 값>.json */
export const tierFile = (t: RankTier) => t.toLowerCase();

/** 기본 데이터 + 통계 → 프로토타입 heroes.json·maps.json과 같은 모양 (점수 코드가 그대로 씀) */
export function withStats(heroes: HeroBase[], maps: MapBase[], st: TierStats): { heroes: Hero[]; maps: MapRec[] } {
  return {
    heroes: heroes.map(h => {
      const [tier, meta, win, pick, ban] = st.overall[h.id];
      return { ...h, tier, meta, win, pick, ban };
    }),
    maps: maps.map(m => ({ ...m, st: st.maps[m.slug] })),
  };
}
