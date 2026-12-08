// owc 2026-12-06 릴리스 + 프로토타입 ATHENA CSV로 만든 결과가 프로토타입 heroes.json·maps.json과 값이 같은지.
// 릴리스 아카이브는 커밋하지 않으므로 .cache/owc/guide-data-2026-12-06/에 있을 때만 돕니다
// (npm run data:update를 한 번 돌리면 생김).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildData } from '../scripts/build-data.ts';
import { CACHE_DIR } from '../scripts/config.ts';
import { readOwcArchive } from '../scripts/fetch-owc.ts';
import { withStats } from '../src/core/stats.ts';
import { snapshotAthena } from './athena-csv.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const archive = path.join(CACHE_DIR, 'owc', 'guide-data-2026-12-06', 'guide-data.tar.gz');

describe.skipIf(!existsSync(archive))('프로토타입과 같은 결과 (owc 2026-12-06 + 스냅샷 CSV)', () => {
  it('heroes.json, maps.json의 값이 같음', () => {
    const b = buildData(readOwcArchive(readFileSync(archive)), snapshotAthena(path.join(SNAPSHOT, 'athena')), {
      tag: 'guide-data-2026-12-06',
      date: '2026-12-06',
    });
    const merged = withStats(b.heroes, b.maps, b.stats.All!);
    expect(merged.heroes).toEqual(readJson(SNAPSHOT, 'heroes.json'));
    expect(merged.maps).toEqual(readJson(SNAPSHOT, 'maps.json'));
  });
});
