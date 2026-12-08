// 주간 데이터 갱신: 수집 → 변환 → 검증 → 교체.
// 사용법: node scripts/update-data.ts [--athena=fetch|keep]
//   fetch (기본): OW ATHENA 통계를 새로 받음 (요청 289건, 약 17분)
//   keep: 커밋된 통계를 그대로 쓰고 owc만 갱신 (Actions에서 ATHENA가 막혔을 때)
// 검증에서 오류가 하나라도 나오면 public/data를 건드리지 않고 exit 1로 끝냅니다.
import { fetchAthena } from './athena.ts';
import { buildData, keepPrevImages, readBuilt, writeBuilt } from './build-data.ts';
import { CACHE_DIR, MAP_SLUG, PUBLIC_DATA, modeHasSides } from './config.ts';
import { fetchOwc } from './fetch-owc.ts';
import type { AthenaSnapshot, BuiltData, OwcData } from './types.ts';
import { report, validateData } from './validate-data.ts';

const log = (msg: string) => console.log(msg);

function arg(name: string): string | undefined {
  const hit = process.argv.find(a => a.startsWith(`${name}=`));
  return hit?.slice(name.length + 1);
}

/** owc 맵 → ATHENA slug. 모르는 맵이나 공수를 모르는 모드가 있으면 ATHENA를 받기 전에 멈춤 */
function mapSlugsOf(owc: OwcData): string[] {
  return owc.guide.mapModes.flatMap(mode => {
    modeHasSides(mode.label);
    return mode.maps.map(mp => {
      const slug = MAP_SLUG[mp.id];
      if (!slug) throw new Error(`맵 ${mp.id}(${mp.name})의 OW ATHENA slug가 없음: scripts/config.ts의 MAP_SLUG에 추가하세요`);
      return slug;
    });
  });
}

/** --athena=keep: 커밋된 데이터에서 통계와 영문 이름을 되살림 */
function athenaFromBuilt(prev: BuiltData): AthenaSnapshot {
  const { region, mode, season, seasonKey, dataDate, collectedAt } = prev.meta.athena;
  return {
    source: { region, mode, season, seasonKey, dataDate, collectedAt },
    names: Object.fromEntries(prev.heroes.map(h => [h.id, { en: h.en, sub: h.sub }])),
    tiers: prev.stats,
  };
}

async function main() {
  const mode = arg('--athena') ?? 'fetch';
  if (mode !== 'fetch' && mode !== 'keep') throw new Error(`--athena는 fetch 또는 keep (받은 값: ${mode})`);
  const prev = readBuilt(PUBLIC_DATA);

  log('1/4 owc 최신 릴리스 받기');
  const owc = await fetchOwc(CACHE_DIR, process.env.GITHUB_TOKEN);
  log(`  ${owc.release.tag} (영웅 ${owc.data.overwatch.heroes.length}명)`);
  const slugs = mapSlugsOf(owc.data);

  let ath: AthenaSnapshot;
  if (mode === 'fetch') {
    log('2/4 OW ATHENA 통계 받기 (한국 · 경쟁전 · 티어 9개)');
    ath = await fetchAthena({ cacheDir: CACHE_DIR, mapSlugs: slugs, log });
  } else {
    if (!prev) throw new Error('--athena=keep: 커밋된 데이터(public/data/meta.json)가 없음');
    log(`2/4 OW ATHENA 통계는 커밋된 것을 그대로 씀 (${prev.meta.athena.collectedAt} 수집)`);
    ath = athenaFromBuilt(prev);
  }

  log('3/4 변환');
  const built = buildData(owc.data, ath, owc.release);
  // owc 묶음의 이미지를 쓸 수 없으면(없음, WebP가 아님, 너무 큼) 커밋된 이미지를 그대로 씀
  const kept = new Set(keepPrevImages(built, prev));

  log('4/4 검증');
  const issues = validateData(built, prev);
  for (const [what, why] of Object.entries(owc.data.images?.skipped ?? {}))
    issues.push({ level: 'info', where: what, msg: `owc 이미지를 쓰지 않음: ${why}${kept.has(what) ? ' → 커밋된 이미지를 그대로 씀' : ''}` });
  report(issues, '데이터 검증');
  if (issues.some(i => i.level === 'error')) {
    console.error('검증에 실패해서 public/data를 바꾸지 않았습니다.');
    process.exitCode = 1;
    return;
  }
  writeBuilt(built, PUBLIC_DATA);
  log(`public/data를 갱신했습니다 (owc ${built.meta.owc.date}, ATHENA ${built.meta.athena.season} · ${built.meta.athena.collectedAt} 수집).`);
}

main().catch(err => {
  console.error(`갱신 실패: ${(err as Error).message}`);
  console.error('public/data는 그대로입니다.');
  process.exitCode = 1;
});
