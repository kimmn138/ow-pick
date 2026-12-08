// owc 릴리스 데이터 + OW ATHENA 통계 → 사이트가 읽는 JSON. 프로토타입 scripts/build_data.py를 옮긴 것입니다.
// 바뀐 점: 통계를 티어별 파일로 떼어 냄, 본문을 영웅별 파일로 나눔, 각주 표시 {{fn:N}}을 그대로 둠.
import path from 'node:path';
import { RANK_TIERS, tierFile } from '../src/core/stats.ts';
import type { DataMeta, HeroBase, HeroId, HeroText, MapBase, Rec, TextEntry, TierStats } from '../src/types.ts';
import { MAP_SLUG } from './config.ts';
import { exists, readJsonFile, removeStaleJson, toLines, writeText } from './lib/io.ts';
import type { AthenaSnapshot, BuiltData, OwcData, OwcRating, OwcRelease } from './types.ts';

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

  const heroes: HeroBase[] = owc.overwatch.heroes.map(h => {
    const nm = ath.names[h.id];
    if (!nm) throw new Error(`OW ATHENA에서 ${h.id}(${h.name})의 영문 이름을 찾지 못함`);
    return {
      id: h.id,
      name: h.name,
      en: nm.en,
      role: h.role,
      sub: nm.sub,
      page: h.page,
      mu: ratingString(owc.overwatch.matchups[h.id], idx, `${h.id} 상성`),
      sy: ratingString(owc.guide.heroSynergies[h.id], idx, `${h.id} 궁합`),
    };
  });

  const maps: MapBase[] = owc.guide.mapModes.flatMap(mode =>
    mode.maps.map(mp => {
      const slug = MAP_SLUG[mp.id];
      if (!slug) throw new Error(`맵 ${mp.id}(${mp.name})의 OW ATHENA slug가 없음: scripts/config.ts의 MAP_SLUG에 추가하세요`);
      const atk: Rec[] = mp.attack.map(r => [r.id, r.note ?? null]);
      const def: Rec[] = mp.defense.map(r => [r.id, r.note ?? null]);
      const sym = atk.length === def.length && atk.every((a, i) => a[0] === def[i][0]);
      return { id: mp.id, name: mp.name, mode: mode.label, slug, page: mp.page, sym, atk, def };
    }),
  );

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
  return { meta, heroes, maps, stats: ath.tiers, texts };
}

/** public/data에 씀. 더는 없는 티어·영웅의 파일은 지움 */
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
  removeStaleJson(path.join(dir, 'stats'), statFiles);
  const textFiles = new Set<string>();
  for (const t of Object.values(b.texts)) {
    textFiles.add(`${t.id}.json`);
    writeText(path.join(dir, 'text', `${t.id}.json`), toLines(t, 2));
  }
  removeStaleJson(path.join(dir, 'text'), textFiles);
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
  return { meta, heroes, maps, stats, texts };
}
