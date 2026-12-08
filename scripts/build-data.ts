// owc 릴리스 데이터 + OW ATHENA 통계 → 사이트가 읽는 JSON. 프로토타입 scripts/build_data.py를 옮긴 것입니다.
// 바뀐 점: 통계를 티어별 파일로 떼어 냄, 본문을 영웅별 파일로 나눔, 각주 표시 {{fn:N}}을 그대로 둠,
// owc 묶음의 영웅 초상화 · 맵 이미지(블리자드 이미지)를 public/data/img에 둠.
import { createHash } from 'node:crypto';
import path from 'node:path';
import { RANK_TIERS, tierFile } from '../src/core/stats.ts';
import type { DataMeta, HeroBase, HeroId, HeroText, MapBase, Rec, TextEntry, TierStats } from '../src/types.ts';
import { MAP_SLUG, modeHasSides } from './config.ts';
import { exists, readBytes, readJsonFile, removeStale, toLines, writeBytes, writeText } from './lib/io.ts';
import type { AthenaSnapshot, BuiltData, BuiltImages, OwcData, OwcRating, OwcRelease } from './types.ts';

/** 이미지 내용 해시 8자리 (img 값). 사이트가 주소 끝에 붙여(?v=) 이미지가 바뀌면 새로 받게 함 */
export const imageHash = (b: Uint8Array): string => createHash('sha256').update(b).digest('hex').slice(0, 8);

/** owc 등급 → 한 글자 */
const DIG: Record<string, string> = { veryBad: '0', bad: '1', neutral: '2', good: '3', veryGood: '4' };

/** 영웅 순서대로 한 글자씩. 평가가 없으면 '.' */
function ratingString(src: OwcRating[] | undefined, idx: Map<HeroId, number>, where: string): string {
  const s = Array<string>(idx.size).fill('.');
  for (const m of src ?? []) {
    const i = idx.get(m.target);
    if (i === undefined) continue;
    const c = DIG[m.rating];
    if (!c) throw new Error(`${where}: 알 수 없는 등급 '${m.rating}' (대상 ${m.target})`);
    s[i] = c;
  }
  return s.join('');
}

/** 본문 하나: 앞뒤 공백을 지우고, 각주는 줄마다 하나 (빈 줄은 뺌) */
export function textEntry(body: string, note: string | null | undefined): TextEntry {
  const n = (note ?? '')
    .split('\n')
    .map(x => x.trim())
    .filter(Boolean);
  return n.length ? { b: body.trim(), n } : { b: body.trim() };
}

function textsOf(src: OwcRating[] | undefined, idx: Map<HeroId, number>): Record<HeroId, TextEntry> {
  const out: Record<HeroId, TextEntry> = {};
  for (const m of src ?? []) if (m.body?.trim() && idx.has(m.target)) out[m.target] = textEntry(m.body, m.note);
  return out;
}

export function buildData(owc: OwcData, ath: AthenaSnapshot, release: Pick<OwcRelease, 'tag' | 'date'>): BuiltData {
  const order = owc.overwatch.heroes.map(h => h.id);
  const idx = new Map(order.map((id, i) => [id, i]));

  // 이미지가 있는 영웅·맵만 img(내용 해시)를 넣음. 없으면 사이트가 직접 그린 그림을 씀
  const images: BuiltImages = { heroes: {}, maps: {} };
  const heroes: HeroBase[] = owc.overwatch.heroes.map(h => {
    const nm = ath.names[h.id];
    if (!nm) throw new Error(`OW ATHENA에서 ${h.id}(${h.name})의 영문 이름을 찾지 못함`);
    const pic = owc.images?.heroes[h.id];
    if (pic) images.heroes[h.id] = pic;
    return {
      id: h.id,
      name: h.name,
      en: nm.en,
      role: h.role,
      sub: nm.sub,
      page: h.page,
      mu: ratingString(owc.overwatch.matchups[h.id], idx, `${h.id} 상성`),
      sy: ratingString(owc.guide.heroSynergies[h.id], idx, `${h.id} 궁합`),
      ...(pic ? { img: imageHash(pic) } : {}),
    };
  });

  const maps: MapBase[] = owc.guide.mapModes.flatMap(mode => {
    // 공수는 모드로 정함. 나무위키 문서는 공수가 없는 모드(예: 밀기)에도 공격 · 수비를 나눠 적기도 하고,
    // 공수가 있는 모드(예: 호위)에도 같은 영웅을 적기도 해서 추천이 같은지로는 알 수 없음
    const sym = !modeHasSides(mode.label);
    return mode.maps.map(mp => {
      const slug = MAP_SLUG[mp.id];
      if (!slug) throw new Error(`맵 ${mp.id}(${mp.name})의 OW ATHENA slug가 없음: scripts/config.ts의 MAP_SLUG에 추가하세요`);
      const atk: Rec[] = mp.attack.map(r => [r.id, r.note ?? null]);
      const def: Rec[] = mp.defense.map(r => [r.id, r.note ?? null]);
      const pic = owc.images?.maps[mp.id];
      if (pic) images.maps[slug] = pic;
      return { id: mp.id, name: mp.name, mode: mode.label, slug, page: mp.page, sym, atk, def, ...(pic ? { img: imageHash(pic) } : {}) };
    });
  });

  const texts: Record<HeroId, HeroText> = {};
  for (const id of order) texts[id] = { id, mu: textsOf(owc.overwatch.matchups[id], idx), sy: textsOf(owc.guide.heroSynergies[id], idx) };

  const rated = (key: 'mu' | 'sy') => heroes.reduce((a, h) => a + [...h[key]].filter(c => c !== '.').length, 0);
  const written = (key: 'mu' | 'sy') => order.reduce((a, id) => a + Object.keys(texts[id][key]).length, 0);
  const s = ath.source;
  const meta: DataMeta = {
    schema: 1,
    owc: { tag: release.tag, date: release.date },
    athena: {
      region: s.region,
      mode: s.mode,
      season: s.season,
      seasonKey: s.seasonKey,
      tiers: RANK_TIERS.filter(t => ath.tiers[t]),
      dataDate: s.dataDate,
      collectedAt: s.collectedAt,
    },
    counts: { heroes: heroes.length, maps: maps.length, mu: rated('mu'), sy: rated('sy'), muTexts: written('mu'), syTexts: written('sy') },
  };
  return { meta, heroes, maps, stats: ath.tiers, texts, images };
}

/**
 * owc 묶음에서 쓸 수 있는 이미지를 얻지 못한 영웅·맵은 커밋된 이미지(prev)를 그대로 씀.
 * 예: 네온 교차로는 owc 묶음에 3840×2077 JPG(1.9MB)만 있어서, 한 번 줄여 넣은 WebP를 계속 씀 (LICENSE-DATA.md).
 * 그대로 쓴 것을 '영웅 <id>' · '맵 <id>' 모양으로 돌려줌
 */
export function keepPrevImages(cur: BuiltData, prev: BuiltData | null): string[] {
  const kept: string[] = [];
  if (!prev) return kept;
  for (const h of cur.heroes) {
    const old = prev.images.heroes[h.id];
    if (h.img || !old) continue;
    h.img = imageHash(old);
    cur.images.heroes[h.id] = old;
    kept.push(`영웅 ${h.id}`);
  }
  for (const m of cur.maps) {
    const old = prev.images.maps[m.slug];
    if (m.img || !old) continue;
    m.img = imageHash(old);
    cur.images.maps[m.slug] = old;
    kept.push(`맵 ${m.id}`);
  }
  return kept;
}

/** 이미지 폴더 하나를 씀. 더는 없는 영웅·맵의 이미지는 지움 */
function writeImages(dir: string, imgs: Record<string, Buffer>): void {
  const keep = new Set<string>();
  for (const [key, buf] of Object.entries(imgs)) {
    keep.add(`${key}.webp`);
    writeBytes(path.join(dir, `${key}.webp`), buf);
  }
  removeStale(dir, keep, '.webp');
}

/** public/data에 씀. 더는 없는 티어·영웅·이미지의 파일은 지움 */
export function writeBuilt(b: BuiltData, dir: string): void {
  writeText(path.join(dir, 'meta.json'), JSON.stringify(b.meta, null, 2));
  writeText(path.join(dir, 'heroes.json'), toLines(b.heroes, 1));
  writeText(path.join(dir, 'maps.json'), toLines(b.maps, 1));
  const statFiles = new Set<string>();
  for (const t of RANK_TIERS) {
    const st = b.stats[t];
    if (!st) continue;
    statFiles.add(`${tierFile(t)}.json`);
    writeText(path.join(dir, 'stats', `${tierFile(t)}.json`), toLines(st, 3));
  }
  removeStale(path.join(dir, 'stats'), statFiles);
  const textFiles = new Set<string>();
  for (const t of Object.values(b.texts)) {
    textFiles.add(`${t.id}.json`);
    writeText(path.join(dir, 'text', `${t.id}.json`), toLines(t, 2));
  }
  removeStale(path.join(dir, 'text'), textFiles);
  writeImages(path.join(dir, 'img', 'heroes'), b.images.heroes);
  writeImages(path.join(dir, 'img', 'maps'), b.images.maps);
}

/** 커밋된 데이터를 읽음. meta.json이 없으면 null */
export function readBuilt(dir: string): BuiltData | null {
  if (!exists(path.join(dir, 'meta.json'))) return null;
  const meta = readJsonFile<DataMeta>(path.join(dir, 'meta.json'));
  const heroes = readJsonFile<HeroBase[]>(path.join(dir, 'heroes.json'));
  const maps = readJsonFile<MapBase[]>(path.join(dir, 'maps.json'));
  const stats: BuiltData['stats'] = {};
  for (const t of meta.athena.tiers) {
    const f = path.join(dir, 'stats', `${tierFile(t)}.json`);
    if (exists(f)) stats[t] = readJsonFile<TierStats>(f);
  }
  const texts: BuiltData['texts'] = {};
  for (const h of heroes) {
    const f = path.join(dir, 'text', `${h.id}.json`);
    if (exists(f)) texts[h.id] = readJsonFile<HeroText>(f);
  }
  // img 값이 있는 것만 읽음 (파일이 없으면 검증에서 오류)
  const images: BuiltImages = { heroes: {}, maps: {} };
  for (const h of heroes) {
    const f = path.join(dir, 'img', 'heroes', `${h.id}.webp`);
    if (h.img && exists(f)) images.heroes[h.id] = readBytes(f);
  }
  for (const m of maps) {
    const f = path.join(dir, 'img', 'maps', `${m.slug}.webp`);
    if (m.img && exists(f)) images.maps[m.slug] = readBytes(f);
  }
  return { meta, heroes, maps, stats, texts, images };
}
