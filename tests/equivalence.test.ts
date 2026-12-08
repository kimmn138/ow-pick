// owc 2026-12-06 릴리스 + 프로토타입 ATHENA CSV로 만든 결과가 프로토타입 heroes.json·maps.json과 값이 같은지.
// 맵의 공수 구분(sym)만은 PLAN 19장에서 모드로 정하도록 바꿔서 프로토타입과 다른 맵이 있습니다.
// 릴리스 아카이브는 커밋하지 않으므로 .cache/owc/guide-data-2026-12-06/에 있을 때만 돕니다
// (npm run data:update를 한 번 돌리면 생김).
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildData } from '../scripts/build-data.ts';
import { CACHE_DIR, MODE_SIDES } from '../scripts/config.ts';
import { readOwcArchive } from '../scripts/fetch-owc.ts';
import { withStats } from '../src/core/stats.ts';
import type { MapRec } from '../src/types.ts';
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
    // 이미지 해시(img)는 프로토타입에 없는 값이라 빼고 비교
    const noImg = <T extends { img?: string }>(xs: T[]) =>
      xs.map(x => {
        const c = { ...x };
        delete c.img;
        return c;
      });
    expect(noImg(merged.heroes)).toEqual(readJson(SNAPSHOT, 'heroes.json'));
    // 프로토타입은 공격 · 수비 추천이 같으면 공수 구분 없음으로 봐서 호위 · 혼합 5곳은 공수가 없고 밀기 3곳은 공수가 있었음
    const proto = readJson<MapRec[]>(SNAPSHOT, 'maps.json');
    const byMode = (m: MapRec) => !MODE_SIDES[m.mode];
    expect(proto.filter(m => m.sym !== byMode(m)).map(m => m.id)).toEqual(['66번-국도', '감시-기지-지브롤터', '그림스뵈튼', '도라도', '네온-교차로', '뉴-퀸-스트리트', '이스페란사', '콜로세오']);
    expect(noImg(merged.maps)).toEqual(proto.map(m => ({ ...m, sym: byMode(m) })));
    expect(b.heroes.filter(h => h.img)).toHaveLength(54);
    // 네온 교차로는 owc 묶음에 3840×2077 JPG만 있어서 owc에서는 이미지를 얻지 못함
    expect(b.maps.filter(m => !m.img).map(m => m.id)).toEqual(['네온-교차로']);
  });
});
