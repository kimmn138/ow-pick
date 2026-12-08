// 랭크 엠블럼(브론즈~그랜드마스터 8장)을 Blizzard 서버에서 받아 public/img/ranks/<티어>.png에 둡니다.
// Overwatch 공식 사이트의 경력 페이지(overwatch.blizzard.com/<언어>/career/…)가 쓰는 PNG를 바이트 그대로 둡니다
// (블리자드 이미지, LICENSE-DATA.md 4번). 엠블럼은 거의 바뀌지 않아서 주간 갱신에는 넣지 않고 손으로 돌립니다:
//   npm run ranks:fetch
// Blizzard가 엠블럼을 바꾸면 경력 페이지가 쓰는 새 파일 이름으로 RANK_FILES를 고치고 다시 돌립니다.
// 8장을 모두 받아 검사한 뒤에야 씁니다. 하나라도 이상하면 아무것도 바꾸지 않습니다.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { RankTier } from '../src/types.ts';
import { ROOT } from './config.ts';
import { getBytes } from './lib/http.ts';
import { removeStale, writeBytes } from './lib/io.ts';
import { pngProblem } from './lib/png.ts';
import type { ImageLimits } from './lib/webp.ts';

/** 엠블럼이 있는 티어 ('전체'에는 없음) */
export type EmblemTier = Exclude<RankTier, 'All'>;

/** 경력 페이지가 엠블럼을 두는 곳 */
export const RANK_BASE = 'https://static.playoverwatch.com/images/pages/career/icons/rank/';

/** 티어 → Blizzard 파일 이름. 이름의 40자리는 Blizzard가 붙인 것이라 파일이 바뀌면 이름도 바뀝니다 (2026-12-08 확인) */
export const RANK_FILES: Record<EmblemTier, string> = {
  Bronze: 'Rank_BronzeTier.f46bc3540601455a7768761396f9310d805052ad.png',
  Silver: 'Rank_SilverTier.305e60dca5e95356ced59825426844cc7cdb4948.png',
  Gold: 'Rank_GoldTier.8d40eab551020b46a84002019dd98714149ed5e2.png',
  Platinum: 'Rank_PlatinumTier.694340e3a5b2031d4fac9eb1d8f52c6855d4c072.png',
  Emerald: 'Rank_EmeraldTier.d82e76cb2deeac6d1f4d4cf4d8914517d903eeeb.png',
  Diamond: 'Rank_DiamondTier.bc8c5d6005f916c62c51728087aeb26f4facaa9b.png',
  Master: 'Rank_MasterTier.d5994999a94e84aeff892ddc2df4019afe41bf59.png',
  Grandmaster: 'Rank_GrandmasterTier.cf8bc4567786439baf485ca6d63f6ff27fe4a281.png',
};

/** 사이트에 두는 곳. src/ui/art.ts가 같은 이름(<티어 소문자>.png)으로 부름 */
export const RANK_DIR = path.join(ROOT, 'public', 'img', 'ranks');
export const rankFileName = (t: EmblemTier): string => `${t.toLowerCase()}.png`;

/** 엠블럼 한 장의 상한. Blizzard 것은 80×80(마스터 100×80, 그랜드마스터 118×80) · 6~13KB */
export const RANK_LIMITS: ImageLimits = { maxBytes: 50_000, maxSide: 256 };

async function main(): Promise<void> {
  const got: [EmblemTier, Buffer][] = [];
  for (const [t, name] of Object.entries(RANK_FILES) as [EmblemTier, string][]) {
    const b = await getBytes(RANK_BASE + name, { accept: 'image/png', gapMs: 3000 });
    const why = pngProblem(b, RANK_LIMITS);
    if (why) throw new Error(`${t}: ${why} (${name})`);
    got.push([t, b]);
  }
  for (const [t, b] of got) {
    writeBytes(path.join(RANK_DIR, rankFileName(t)), b);
    console.log(`${rankFileName(t)}: ${b.length}바이트, SHA-256 ${createHash('sha256').update(b).digest('hex').slice(0, 16)}…`);
  }
  removeStale(RANK_DIR, new Set(got.map(([t]) => rankFileName(t))), '.png');
  console.log(`랭크 엠블럼 ${got.length}장을 ${path.relative(ROOT, RANK_DIR)}에 썼습니다.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(err => {
    console.error(`랭크 엠블럼을 받지 못함: ${(err as Error).message}`);
    console.error('public/img/ranks는 그대로입니다.');
    process.exitCode = 1;
  });
}
