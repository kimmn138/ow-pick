// OW ATHENA 통계 수집: 한국 · 경쟁전 · 티어 9개.
// /en HTML 1쪽(시즌 키, 영문 이름)과, ATHENA 화면이 지역·티어를 바꿀 때 부르는 공개 API를 씁니다.
// robots.txt가 막는 /data/ 경로는 쓰지 않습니다. 요청은 순차로 보내고 사이에 3~4초를 둡니다(약 17분).
// 받은 원본은 .cache/athena/<날짜>/에 남겨서, 도중에 실패해도 같은 날 다시 돌리면 이어서 받습니다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { RANK_TIERS, gradeByZ, tierFile } from '../src/core/stats.ts';
import type { HeroId, MapStat, RankTier, SeasonStat, TierStats } from '../src/types.ts';
import { CONFIG, athenaId } from './config.ts';
import { getText } from './lib/http.ts';
import { todayKST } from './lib/io.ts';
import { checkMapResp, checkSeasonResp, parseHome } from './parse-athena.ts';
import type { AthenaSnapshot } from './types.ts';

export interface FetchAthenaOptions {
  cacheDir: string;
  /** 받을 맵 slug (owc 맵 31개) */
  mapSlugs: string[];
  tiers?: readonly RankTier[];
  log?: (msg: string) => void;
  now?: Date;
  /** 요청 사이 최소 간격 (테스트에서만 바꿈) */
  gapMs?: number;
}

export async function fetchAthena(o: FetchAthenaOptions): Promise<AthenaSnapshot> {
  const { base, region, mode } = CONFIG.athena;
  const gapMs = o.gapMs ?? CONFIG.athena.gapMs;
  const tiers = o.tiers ?? RANK_TIERS;
  const log = o.log ?? (() => {});
  const day = todayKST(o.now);
  const dir = path.join(o.cacheDir, 'athena', day);
  let fetched = 0;
  let reused = 0;

  /** 같은 날 받은 원본이 있으면 다시 받지 않음 */
  const cached = async (file: string, url: string, accept: string): Promise<string> => {
    const f = path.join(dir, file);
    if (existsSync(f)) {
      reused++;
      return readFileSync(f, 'utf8');
    }
    const text = await getText(url, { accept, gapMs });
    fetched++;
    mkdirSync(path.dirname(f), { recursive: true });
    writeFileSync(f, text, 'utf8');
    return text;
  };
  const json = (text: string, where: string): unknown => {
    try {
      return JSON.parse(text);
    } catch {
      throw new Error(`OW ATHENA ${where}: JSON이 아님`);
    }
  };

  const total = 1 + tiers.length * (o.mapSlugs.length + 1);
  log(`OW ATHENA: 요청 최대 ${total}건, 사이 간격 ${gapMs / 1000}~${gapMs / 1000 + 1}초 (원본: ${dir})`);
  const home = parseHome(await cached('en.html', `${base}/en`, 'text/html'));
  const dates = new Set<string>();
  let latestSeason: string | null = null;
  const out: AthenaSnapshot['tiers'] = {};

  for (const tier of tiers) {
    const q = new URLSearchParams({ region, tier, season: home.seasonKey, mode }).toString();
    const koToId = new Map<string, HeroId>();
    const maps: TierStats['maps'] = {};
    for (const slug of o.mapSlugs) {
      const where = `${tier} · ${slug}`;
      const url = `${base}/api/map-heroes?${q}&map=${encodeURIComponent(slug)}`;
      const r = checkMapResp(json(await cached(`${tierFile(tier)}/${slug}.json`, url, 'application/json'), where), where);
      if (r.season !== home.seasonKey) throw new Error(`OW ATHENA ${where}: 시즌이 ${r.season} (요청은 ${home.seasonKey})`);
      dates.add(r.date);
      latestSeason ??= r.seasons?.at(-1)?.id ?? null;
      const st: Record<HeroId, MapStat> = {};
      for (const h of r.heroes) {
        const id = athenaId(h.heroSlug);
        koToId.set(h.hero, id);
        // 표의 'Pick Adj.' 열에 보이는 값은 pickRate (adjPickRate가 아님)
        st[id] = [h.isOp ? 'OPS' : h.tierGrade, h.score, h.metaScore, h.fitScore, h.winRate, h.pickRate, h.banRate];
      }
      maps[slug] = st;
    }
    const where = `${tier} · 시즌 전체`;
    const url = `${base}/api/hero-tier-season?${q}`;
    const s = checkSeasonResp(json(await cached(`${tierFile(tier)}/_season.json`, url, 'application/json'), where), where);
    if (s.season !== home.seasonKey) throw new Error(`OW ATHENA ${where}: 시즌이 ${s.season} (요청은 ${home.seasonKey})`);
    dates.add(s.date);
    // 시즌 표는 응답에 등급이 없어서 ATHENA 화면과 같은 규칙(Meta score의 z점수)으로 매김
    const grades = gradeByZ(s.heroRank.map(h => h.metaScore));
    const overall: Record<HeroId, SeasonStat> = {};
    s.heroRank.forEach((h, i) => {
      const id = koToId.get(h.hero);
      if (!id) throw new Error(`OW ATHENA ${where}: '${h.hero}'를 맵 응답에서 찾지 못함`);
      overall[id] = [grades[i], h.metaScore, h.winRate, h.pickRate, h.banRate];
    });
    out[tier] = { tier, overall, maps };
    log(`  ${tier}: 맵 ${o.mapSlugs.length}개 + 시즌 표 (지금까지 받음 ${fetched}건, 재사용 ${reused}건)`);
  }

  if (dates.size > 1) log(`  주의: 응답의 데이터 기준일이 여러 개입니다 (${[...dates].sort().join(', ')}). 가장 늦은 날을 씁니다.`);
  if (latestSeason && latestSeason !== home.seasonKey) log(`  주의: 더 새 시즌(${latestSeason})이 있지만 ATHENA 첫 화면 기준인 ${home.seasonKey}을 받았습니다.`);
  return {
    source: { region, mode, season: home.seasonLabel, seasonKey: home.seasonKey, dataDate: [...dates].sort().at(-1)!, collectedAt: day },
    names: home.names,
    tiers: out,
  };
}
