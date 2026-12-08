// owc(scarf005/owc) GitHub 릴리스 중 가장 최신 guide-data-YYYY-MM-DD를 받아 JSON 두 개와 이미지를 꺼냅니다.
// owc 코드는 AGPL이라 가져오지 않고, 릴리스에 올라온 데이터(나무위키 CC BY-NC-SA 2.0 KR)와
// 영웅 초상화 · 맵 이미지(블리자드 이미지, LICENSE-DATA.md)만 씁니다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import type { HeroId } from '../src/types.ts';
import { CONFIG } from './config.ts';
import { getBytes, getJson } from './lib/http.ts';
import { extractFromTarGz } from './lib/tar.ts';
import { type ImageLimits, imageProblem } from './lib/webp.ts';
import type { OwcData, OwcHero, OwcImages, OwcMap, OwcRelease } from './types.ts';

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

/** 맵 이미지의 아카이브 안 이름. image가 없으면 '<맵 id>.webp'로 찾음. image 모양이 이상하면 null */
export function mapImageName(mp: Pick<OwcMap, 'id' | 'image'>): string | null {
  const rel = mp.image ?? `./guide-images/maps/${mp.id}.webp`;
  return /^\.\/guide-images\/maps\/[^/\\]+$/.test(rel) ? `${CONFIG.owc.site}/${rel.slice(2)}` : null;
}

/**
 * 영웅 초상화와 맵 이미지를 메모리로 꺼냄. 아카이브 안 이름은 영웅 id와 guide.json의 image로 정해서 찾기만 하고
 * 파일을 쓸 경로로는 쓰지 않음 (쓸 때는 영웅 id · 맵 slug, build-data.ts). WebP가 아니거나 상한을 넘는 것은 빼고 skipped에 적음
 */
export function readOwcImages(gz: Buffer, heroes: Pick<OwcHero, 'id'>[], maps: Pick<OwcMap, 'id' | 'image'>[], lim: ImageLimits = CONFIG.image): OwcImages {
  const heroName = (id: HeroId) => `${CONFIG.owc.heroImages}/${id}.webp`;
  const wanted = [...heroes.map(h => heroName(h.id)), ...maps.flatMap(mp => mapImageName(mp) ?? [])];
  const files = extractFromTarGz(gz, wanted);
  const out: OwcImages = { heroes: {}, maps: {}, skipped: {} };
  const take = (what: string, name: string | null, put: (b: Buffer) => void, raw?: unknown) => {
    const b = name ? files.get(name) : undefined;
    if (!name) out.skipped[what] = `image 값의 모양이 이상함 (${JSON.stringify(raw)})`;
    else if (!b) out.skipped[what] = `owc 묶음에 없음 (${name})`;
    else {
      const why = imageProblem(b, lim);
      if (why) out.skipped[what] = `${why} (${name})`;
      else put(b);
    }
  };
  for (const h of heroes) take(`영웅 ${h.id}`, heroName(h.id), b => (out.heroes[h.id] = b));
  for (const mp of maps) take(`맵 ${mp.id}`, mapImageName(mp), b => (out.maps[mp.id] = b), mp.image);
  return out;
}

/** 아카이브에서 overwatch.json, guide.json과 영웅 초상화 · 맵 이미지를 읽음 */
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
  const maps = (guide.mapModes as { maps?: OwcMap[] }[]).flatMap(md => md.maps ?? []);
  return { overwatch, guide, images: readOwcImages(gz, overwatch.heroes, maps) };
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
