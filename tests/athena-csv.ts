// 프로토타입이 쓴 OW ATHENA 표 CSV(2026-12-08, Americas · 전체 유저)를 파이프라인의 AthenaSnapshot 모양으로 읽음.
// 변환 결과가 프로토타입과 같은지 확인하는 테스트와 등급 계산 테스트에 씁니다.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { MAP_SLUG, hid } from '../scripts/config.ts';
import type { AthenaSnapshot } from '../scripts/types.ts';
import type { Grade, HeroId, MapStat, SeasonStat } from '../src/types.ts';

function csv(file: string): Record<string, string>[] {
  const [head, ...lines] = readFileSync(file, 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return lines.map(l => Object.fromEntries(l.split(',').map((v, i) => [keys[i], v])));
}

export function snapshotAthena(dir: string): AthenaSnapshot {
  const names: AthenaSnapshot['names'] = {};
  const overall: Record<HeroId, SeasonStat> = {};
  for (const r of csv(path.join(dir, '_overall.csv'))) {
    const id = hid(r.hero);
    names[id] = { en: r.hero, sub: r.role.split('/')[1] };
    overall[id] = [r.tier as Grade, +r.meta, +r.win, +r.pick, +r.ban];
  }
  const maps: Record<string, Record<HeroId, MapStat>> = {};
  for (const slug of Object.values(MAP_SLUG)) {
    maps[slug] = {};
    for (const r of csv(path.join(dir, `${slug}.csv`))) maps[slug][hid(r.hero)] = [r.tier as Grade, +r.total, +r.meta, +r.fit, +r.win, +r.pick, +r.ban];
  }
  return {
    source: { region: 'Americas', mode: 'competitive', season: 'S5 Mid', seasonKey: 'S5_mid', dataDate: '2026-12-08', collectedAt: '2026-12-08' },
    names,
    tiers: { All: { tier: 'All', overall, maps } },
  };
}
