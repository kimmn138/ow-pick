import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAP_SLUG } from '../scripts/config.ts';
import { gradeByZ, gradeOfZ, mergeTiers, normTiers, sameTiers, tierLabel, toggleTier, withStats, zScores } from '../src/core/stats.ts';
import type { MapStat, RankTier, SeasonStat, TierStats } from '../src/types.ts';
import { SNAPSHOT } from './helpers.ts';

/** 스냅샷 CSV의 [등급, 기준값]. 맵 표는 Total, 시즌 표는 Meta score */
function table(file: string, col: string): [string, number][] {
  const [head, ...lines] = readFileSync(path.join(SNAPSHOT, 'athena', file), 'utf8').trim().split(/\r?\n/);
  const keys = head.split(',');
  return lines.map(l => {
    const v = l.split(',');
    return [v[keys.indexOf('tier')], Number(v[keys.indexOf(col)])];
  });
}

describe('등급 (OW ATHENA와 같은 z점수 기준)', () => {
  it('z점수 경계값', () => {
    expect([2, 1.99, 1, 0.5, 0.49, -0.5, -0.51, -1.5, -1.6].map(gradeOfZ)).toEqual(['OPS', 'S', 'S', 'A', 'B', 'B', 'C', 'C', 'D']);
  });

  // 스냅샷 표의 값은 소수 첫째 자리로 반올림돼 있고, 맵 표 등급은 서버가 반올림 전 값으로 매깁니다.
  // 예: 왕의 길 아나·시에라는 표의 Total이 둘 다 52.1(z 0.959)인데 등급은 S와 A입니다.
  // 그래서 이 한 건만 다르게 나옵니다. 사이트가 직접 매기는 등급(시즌 표, 여러 티어 평균)은
  // ATHENA 화면과 같은 API 값으로 같은 계산을 하므로 이런 차이가 없습니다.
  it('스냅샷 배지 32개 표 1,728개를 재현 (반올림 때문에 다른 1건 제외)', () => {
    const files: [string, string][] = [['_overall.csv', 'meta'], ...Object.values(MAP_SLUG).map((s): [string, string] => [`${s}.csv`, 'total'])];
    const misses: string[] = [];
    let n = 0;
    for (const [file, col] of files) {
      const rows = table(file, col);
      const z = zScores(rows.map(r => r[1]));
      const g = gradeByZ(rows.map(r => r[1]));
      rows.forEach(([want], i) => {
        n++;
        if (g[i] !== want) misses.push(`${file} ${i}: ${want} → ${g[i]} (z ${z[i].toFixed(3)})`);
      });
    }
    expect(n).toBe(32 * 54);
    expect(misses).toEqual(['king-s-row.csv 10: S → A (z 0.959)']);
  });

  it('값이 하나뿐이거나 모두 같아도 계산됨', () => {
    expect(gradeByZ([50])).toEqual(['B']);
    expect(gradeByZ([50, 50, 50])).toEqual(['B', 'B', 'B']);
    expect(gradeByZ([])).toEqual([]);
  });
});

describe('티어 선택 규칙 (OW ATHENA와 같음)', () => {
  it("'전체 유저'를 누르면 그것만 남음", () => {
    expect(toggleTier(['Diamond', 'Master'], 'All')).toEqual(['All']);
    expect(toggleTier(['All'], 'All')).toEqual(['All']);
  });

  it("다른 티어는 켜고 끄며, 켜면 '전체 유저'는 빠짐", () => {
    expect(toggleTier(['All'], 'Gold')).toEqual(['Gold']);
    expect(toggleTier(['Gold'], 'Bronze')).toEqual(['Bronze', 'Gold']);
    expect(toggleTier(['Bronze', 'Gold'], 'Bronze')).toEqual(['Gold']);
  });

  it("다 끄면 '전체 유저'로 돌아감", () => {
    expect(toggleTier(['Gold'], 'Gold')).toEqual(['All']);
  });

  it('저장된 값 정리: ATHENA 목록 순서, 모르는 값은 버림, 비거나 전체 유저가 섞이면 전체 유저', () => {
    expect(normTiers(['Master', 'Bronze', 'Master'])).toEqual(['Bronze', 'Master']);
    expect(normTiers(['Iron', 'Gold'])).toEqual(['Gold']);
    expect(normTiers([])).toEqual(['All']);
    expect(normTiers(undefined)).toEqual(['All']);
    expect(normTiers('Gold')).toEqual(['All']);
    expect(normTiers(['Gold', 'All'])).toEqual(['All']);
  });

  it("문구: 1개는 이름, 2개는 'A · B', 3개 이상은 'n개 티어'", () => {
    expect(tierLabel(['All'])).toBe('전체 유저');
    expect(tierLabel(['Grandmaster'])).toBe('그랜드마스터+');
    expect(tierLabel(['Diamond', 'Master'])).toBe('다이아몬드 · 마스터');
    expect(tierLabel(['Gold', 'Platinum', 'Emerald'])).toBe('3개 티어');
  });

  it('같은 목록인지', () => {
    expect(sameTiers(['Gold'], ['Gold'])).toBe(true);
    expect(sameTiers(['Gold'], ['Gold', 'Master'])).toBe(false);
    expect(sameTiers(['Gold'], ['All'])).toBe(false);
  });
});

describe('여러 티어 합치기', () => {
  const IDS = ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'];
  /** 영웅 6명, 맵 1개. 값은 티어마다 조금씩 다르게 */
  function tierStats(tier: RankTier, shift: number): TierStats {
    const meta = [44, 52, 47, 58, 50, 41].map(v => v + shift);
    return {
      tier,
      overall: Object.fromEntries(IDS.map((id, i): [string, SeasonStat] => [id, ['B', meta[i], 50 + i, 5 + i, 1 + shift]])),
      maps: { m1: Object.fromEntries(IDS.map((id, i): [string, MapStat] => [id, ['B', meta[i] + 1, meta[i], 40 + 10 * i, 49 + i, 4 + i, 2 * shift]])) },
    };
  }
  const a = tierStats('Gold', 0);
  const b = tierStats('Platinum', 4);

  it('한 개면 받은 값과 등급을 그대로 씀', () => {
    expect(mergeTiers([a])).toBe(a);
  });

  it('여러 개면 값마다 단순 평균', () => {
    const m = mergeTiers([a, b]);
    expect(m.overall.h3.slice(1)).toEqual([60, 53, 8, 3]);
    expect(m.maps.m1.h0.slice(1)).toEqual([47, 46, 40, 49, 4, 4]);
  });

  it('등급은 평균값으로 다시 매김: 시즌 표는 Meta score, 맵 표는 Total', () => {
    const m = mergeTiers([a, b]);
    const metas = IDS.map(id => m.overall[id][1]);
    const totals = IDS.map(id => m.maps.m1[id][1]);
    expect(IDS.map(id => m.overall[id][0])).toEqual(gradeByZ(metas));
    expect(IDS.map(id => m.maps.m1[id][0])).toEqual(gradeByZ(totals));
    // 원래 표의 등급('B')이 아니라 새로 매긴 등급. 평균 Meta [46, 54, 49, 60, 52, 43], 평균 50.67, 표준편차 5.53
    // → z −0.84, 0.60, −0.30, 1.69, 0.24, −1.39
    expect(IDS.map(id => m.overall[id][0])).toEqual(['C', 'A', 'B', 'S', 'B', 'C']);
  });

  it('같은 표를 둘 합치면 값이 그대로', () => {
    const m = mergeTiers([a, structuredClone(a)]);
    for (const id of IDS) {
      expect(m.overall[id].slice(1)).toEqual(a.overall[id].slice(1));
      expect(m.maps.m1[id].slice(1)).toEqual(a.maps.m1[id].slice(1));
    }
  });

  it('어떤 티어에 없는 영웅·맵은 있는 티어끼리만 평균', () => {
    const c = structuredClone(b);
    delete c.overall.h5;
    c.maps.m2 = { h0: ['B', 1, 2, 3, 4, 5, 6] };
    const m = mergeTiers([a, c]);
    expect(m.overall.h5).toEqual([expect.any(String), ...a.overall.h5.slice(1)]);
    expect(m.maps.m2.h0.slice(1)).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('받은 표는 바꾸지 않음', () => {
    const before = JSON.stringify([a, b]);
    mergeTiers([a, b]);
    expect(JSON.stringify([a, b])).toBe(before);
  });

  it('합친 통계를 기본 데이터에 붙이면 프로토타입 모양', () => {
    const m = mergeTiers([a, b]);
    const heroes = IDS.map(id => ({ id, name: id, en: id, role: 'damage' as const, sub: '', page: '', mu: '', sy: '' }));
    const maps = [{ id: '맵', name: '맵', mode: '쟁탈', slug: 'm1', page: '', sym: true, atk: [], def: [] }];
    const w = withStats(heroes, maps, m);
    expect(w.heroes[3]).toMatchObject({ id: 'h3', tier: 'S', meta: 60, win: 53, pick: 8, ban: 3 });
    expect(w.maps[0].st).toBe(m.maps.m1);
  });
});
