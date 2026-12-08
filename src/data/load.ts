// 사이트 데이터 로딩. meta·heroes·maps와 고른 티어의 통계를 함께 받습니다.
// 주간 갱신 뒤 바로 새 데이터를 쓰도록 'no-cache'(ETag로 다시 확인)로 받습니다.
import { tierFile } from '../core/stats.ts';
import type { DataMeta, HeroBase, MapBase, RankTier, TierStats } from '../types.ts';

const DATA = `${import.meta.env.BASE_URL}data/`;

async function getJSON<T>(path: string): Promise<T> {
  const r = await fetch(DATA + path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${path} ${r.status}`);
  return r.json() as Promise<T>;
}

export interface BaseData {
  meta: DataMeta;
  heroes: HeroBase[];
  maps: MapBase[];
}

export async function loadBase(): Promise<BaseData> {
  const [meta, heroes, maps] = await Promise.all([getJSON<DataMeta>('meta.json'), getJSON<HeroBase[]>('heroes.json'), getJSON<MapBase[]>('maps.json')]);
  return { meta, heroes, maps };
}

const statsCache = new Map<RankTier, Promise<TierStats>>();

/** 티어 통계 파일. 한 번 받은 것은 기억하고, 실패하면 다음에 다시 받음 */
export function loadStats(t: RankTier): Promise<TierStats> {
  let p = statsCache.get(t);
  if (!p) {
    p = getJSON<TierStats>(`stats/${tierFile(t)}.json`);
    statsCache.set(t, p);
    p.catch(() => statsCache.delete(t));
  }
  return p;
}
