// owc(scarf005/owc) GitHub 릴리스 중 가장 최신 guide-data-YYYY-MM-DD를 받아 JSON 두 개만 꺼냅니다.
// owc 코드는 AGPL이라 가져오지 않고, 릴리스에 올라온 데이터(나무위키 CC BY-NC-SA 2.0 KR)만 씁니다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { CONFIG } from './config.ts';
import { getBytes, getJson } from './lib/http.ts';
import { extractFromTarGz } from './lib/tar.ts';
import type { OwcData, OwcRelease } from './types.ts';

interface GhRelease {
  tag_name: string;
  draft: boolean;
  prerelease: boolean;
  assets: { name: string; browser_download_url: string }[];
}

const TAG = /^guide-data-(\d{4}-\d{2}-\d{2})$/;

/** API가 돌려주는 순서 대신 태그의 날짜로 가장 최신을 고름 */
export async function latestGuideRelease(token?: string): Promise<OwcRelease> {
  const list = await getJson<GhRelease[]>(`https://api.github.com/repos/${CONFIG.owc.repo}/releases?per_page=100`, {
    accept: 'application/vnd.github+json',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  const cands = list
    .flatMap(r => {
      const m = TAG.exec(r.tag_name);
      const asset = r.assets.find(a => a.name === CONFIG.owc.asset);
      return m && asset && !r.draft && !r.prerelease ? [{ tag: r.tag_name, date: m[1], assetUrl: asset.browser_download_url }] : [];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!cands.length) throw new Error(`${CONFIG.owc.repo}에서 guide-data 릴리스를 찾지 못함`);
  return cands[0];
}

/** 아카이브에서 overwatch.json, guide.json만 읽음 (이미지 등은 풀지 않음) */
export function readOwcArchive(gz: Buffer): OwcData {
  const files = extractFromTarGz(gz, [CONFIG.owc.overwatch, CONFIG.owc.guide]);
  const json = (name: string) => {
    const b = files.get(name);
    if (!b) throw new Error(`owc 아카이브에 ${name}이 없음`);
    return JSON.parse(b.toString('utf8'));
  };
  const overwatch = json(CONFIG.owc.overwatch);
  const guide = json(CONFIG.owc.guide);
  const ok =
    Array.isArray(overwatch?.heroes) &&
    typeof overwatch?.matchups === 'object' &&
    typeof guide?.heroSynergies === 'object' &&
    Array.isArray(guide?.mapModes);
  if (!ok) throw new Error('owc 데이터 구조가 예상과 다름 (heroes, matchups, heroSynergies, mapModes)');
  return { overwatch, guide };
}

/** 최신 릴리스를 받아(.cache/owc/<tag>/에 보관) 읽음. 같은 태그를 이미 받았으면 다시 받지 않음 */
export async function fetchOwc(cacheDir: string, token?: string): Promise<{ release: OwcRelease; data: OwcData }> {
  const release = await latestGuideRelease(token);
  const file = path.join(cacheDir, 'owc', release.tag, CONFIG.owc.asset);
  let gz: Buffer;
  if (existsSync(file)) gz = readFileSync(file);
  else {
    gz = await getBytes(release.assetUrl, { timeoutMs: 120_000 });
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, gz);
  }
  return { release, data: readOwcArchive(gz) };
}
