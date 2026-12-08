import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { type EmblemTier, RANK_DIR, RANK_FILES, RANK_LIMITS, rankFileName } from '../scripts/fetch-ranks.ts';
import { pngProblem } from '../scripts/lib/png.ts';
import { RANK_TIERS } from '../src/core/stats.ts';

describe('랭크 엠블럼 (public/img/ranks, 커밋된 파일)', () => {
  const tiers = RANK_TIERS.filter((t): t is EmblemTier => t !== 'All');

  it("'전체'를 뺀 티어마다 Blizzard 파일 이름이 있고, 그 티어의 이름", () => {
    expect(Object.keys(RANK_FILES)).toEqual(tiers);
    for (const t of tiers) expect(RANK_FILES[t]).toMatch(new RegExp(`^Rank_${t}Tier\\.[0-9a-f]{40}\\.png$`));
  });

  it('티어마다 한 장(<티어 소문자>.png), 그 밖의 파일은 없음', () => {
    expect(readdirSync(RANK_DIR).sort()).toEqual(tiers.map(rankFileName).sort());
  });

  it('모두 상한 안의 PNG', () => {
    for (const t of tiers) expect(pngProblem(readFileSync(path.join(RANK_DIR, rankFileName(t))), RANK_LIMITS), t).toBeNull();
  });
});
