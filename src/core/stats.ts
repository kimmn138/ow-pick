// 랭크 티어별 통계: 티어 목록·선택 규칙, 등급 계산, 여러 티어 합치기, 기본 데이터에 통계를 붙여 프로토타입 모양으로 되돌리는 함수.
import type { Grade, Hero, HeroBase, HeroId, MapBase, MapRec, RankTier, StatTables, TierStats } from '../types.ts';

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

/** 저장된 값 → 올바른 티어 목록. 순서는 ATHENA 목록 순, '전체 유저'는 단독, 비면 '전체 유저' */
export function normTiers(x: unknown): RankTier[] {
  const picked = RANK_TIERS.filter(t => Array.isArray(x) && x.includes(t));
  if (!picked.length || picked.includes('All')) return ['All'];
  return picked;
}

/** 화면에 보이는 티어 문구. 1개: 이름 · 2개: 'A · B' · 3개 이상: 'n개 티어' (ATHENA와 같음) */
export const tierLabel = (ts: readonly RankTier[]) =>
  ts.length === 1 ? TIER_LABEL[ts[0]] : ts.length === 2 ? ts.map(t => TIER_LABEL[t]).join(' · ') : `${ts.length}개 티어`;

/** 티어 하나를 눌렀을 때의 새 목록. '전체 유저'를 누르면 그것만 남고, 다른 티어는 켜고 끄며, 다 끄면 '전체 유저' */
export function toggleTier(cur: readonly RankTier[], t: RankTier): RankTier[] {
  if (t === 'All') return ['All'];
  const rest = cur.filter(x => x !== 'All');
  return normTiers(rest.includes(t) ? rest.filter(x => x !== t) : [...rest, t]);
}

/** 정리된(normTiers) 두 목록이 같은지 */
export const sameTiers = (a: readonly RankTier[], b: readonly RankTier[]) => a.length === b.length && a.every((t, i) => t === b[i]);

/** 정렬된 값의 분위수 (선형 보간) */
function quantile(sorted: number[], p: number): number {
  if (!sorted.length) return 0;
  const r = (sorted.length - 1) * p;
  const lo = Math.floor(r);
  const hi = Math.ceil(r);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (r - lo);
}

/** z점수: 사분위 범위(IQR)의 1.5배 밖 값을 뺀 평균·표준편차 기준 */
export function zScores(values: number[]): number[] {
  if (!values.length) return [];
  const s = [...values].sort((a, b) => a - b);
  const q1 = quantile(s, 0.25);
  const q3 = quantile(s, 0.75);
  const iqr = q3 - q1;
  const kept = values.filter(v => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
  const u = kept.length ? kept : values;
  const mean = u.reduce((a, b) => a + b, 0) / u.length;
  const sd = Math.sqrt(u.reduce((a, b) => a + (b - mean) ** 2, 0) / u.length) || 1;
  return values.map(v => (v - mean) / sd);
}

/** z점수 → 등급. OW ATHENA와 같은 기준: 2 이상 OPS, 1 이상 S, 0.5 이상 A, −0.5 이상 B, −1.5 이상 C, 나머지 D */
export const gradeOfZ = (z: number): Grade => (z >= 2 ? 'OPS' : z >= 1 ? 'S' : z >= 0.5 ? 'A' : z >= -0.5 ? 'B' : z >= -1.5 ? 'C' : 'D');

/** 값 목록 → 등급 (맵 표는 Total, 시즌 표는 Meta score 기준) */
export const gradeByZ = (values: number[]): Grade[] => zScores(values).map(gradeOfZ);

/** 등급 + 숫자 열 (SeasonStat, MapStat) */
type StatRow = [Grade, ...number[]];

/** 표 여러 개 → 영웅마다 숫자 열을 단순 평균하고, 평균한 둘째 열(시즌 표 Meta score, 맵 표 Total)로 등급을 다시 매김.
 *  어떤 표에 없는 영웅은 그 영웅이 있는 표끼리만 평균 (검증을 통과한 데이터에는 빠진 영웅이 없음) */
function mergeRows<R extends StatRow>(tables: readonly Record<HeroId, R>[]): Record<HeroId, R> {
  const ids = [...new Set(tables.flatMap(t => Object.keys(t)))];
  const rows = ids.map(id => {
    const have = tables.flatMap(t => (t[id] ? [t[id]] : []));
    const mean = (k: number) => have.reduce((a, r) => a + (r[k] as number), 0) / have.length;
    return have[0].map((_, k) => (k === 0 ? have[0][0] : mean(k))) as R;
  });
  const grades = gradeByZ(rows.map(r => r[1] as number));
  const out: Record<HeroId, R> = {};
  ids.forEach((id, i) => {
    rows[i][0] = grades[i];
    out[id] = rows[i];
  });
  return out;
}

/** 고른 티어들의 통계 → 하나로. 한 개면 그대로(ATHENA가 준 등급), 여러 개면 OW ATHENA처럼 단순 평균 + 등급 다시 매김 */
export function mergeTiers(list: readonly TierStats[]): StatTables {
  if (!list.length) throw new Error('mergeTiers: 티어가 없습니다');
  if (list.length === 1) return list[0];
  const slugs = [...new Set(list.flatMap(t => Object.keys(t.maps)))];
  return {
    overall: mergeRows(list.map(t => t.overall)),
    maps: Object.fromEntries(slugs.map(s => [s, mergeRows(list.flatMap(t => (t.maps[s] ? [t.maps[s]] : [])))])),
  };
}

/** 기본 데이터 + 통계 → 프로토타입 heroes.json·maps.json과 같은 모양 (점수 코드가 그대로 씀) */
export function withStats(heroes: HeroBase[], maps: MapBase[], st: StatTables): { heroes: Hero[]; maps: MapRec[] } {
  return {
    heroes: heroes.map(h => {
      const [tier, meta, win, pick, ban] = st.overall[h.id];
      return { ...h, tier, meta, win, pick, ban };
    }),
    maps: maps.map(m => ({ ...m, st: st.maps[m.slug] })),
  };
}
