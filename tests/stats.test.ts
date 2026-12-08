import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { MAP_SLUG } from '../scripts/config.ts';
import { gradeByZ, gradeOfZ, zScores } from '../src/core/stats.ts';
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
