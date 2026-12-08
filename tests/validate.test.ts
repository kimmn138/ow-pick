import { describe, expect, it } from 'vitest';
import { fit3 } from '../scripts/lib/fit.ts';
import type { BuiltData } from '../scripts/types.ts';
import { DEFAULT_VALIDATE, footnoteProblem, validateData } from '../scripts/validate-data.ts';
import { RANK_TIERS } from '../src/core/stats.ts';
import type { HeroBase, HeroText, MapBase, MapStat, Role, TierStats } from '../src/types.ts';

const IDS = ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'];
const META = [44, 52, 47, 58, 50, 41];
const FIT = [20, 85, 50, 10, 95, 60];
const cfg = { ...DEFAULT_VALIDATE, expectedHeroes: IDS.length, expectedMaps: 2 };
const round1 = (v: number) => Math.round(v * 10) / 10;

/** 영웅 6명 · 맵 2개 · 티어 9개. 통계는 검증식 Total = 0.8·Meta + 0.05·Fit + 6 을 소수 첫째 자리 반올림으로 만족 */
function built(): BuiltData {
  const roles: Role[] = ['tank', 'damage', 'support'];
  const heroes: HeroBase[] = IDS.map((id, i) => {
    const ratings = IDS.map((_, j) => (j === i ? '.' : String((i + j) % 5))).join('');
    return { id, name: `영웅${i}`, en: `Hero ${i}`, role: roles[i % 3], sub: 'Sub', page: 'https://namu.wiki/w/x', mu: ratings, sy: ratings };
  });
  const maps: MapBase[] = [
    { id: '남극-반도', name: '남극 반도', mode: '쟁탈', slug: 'antarctic-peninsula', page: 'https://namu.wiki/w/a', sym: true, atk: [['h0', null]], def: [['h0', null]] },
    { id: '66번-국도', name: '66번 국도', mode: '호위', slug: 'route-66', page: 'https://namu.wiki/w/b', sym: false, atk: [['h1', '메모']], def: [['h2', null]] },
  ];
  const mapRows = Object.fromEntries(IDS.map((id, i): [string, MapStat] => [id, ['B', round1(0.8 * META[i] + 0.05 * FIT[i] + 6), META[i], FIT[i], 50, 10, 2]]));
  const stats: BuiltData['stats'] = {};
  for (const t of RANK_TIERS) {
    const st: TierStats = {
      tier: t,
      overall: Object.fromEntries(IDS.map((id, i) => [id, ['B', META[i], 50, 10, 2]])),
      maps: { 'antarctic-peninsula': structuredClone(mapRows), 'route-66': structuredClone(mapRows) },
    };
    stats[t] = st;
  }
  const texts: Record<string, HeroText> = Object.fromEntries(
    IDS.map((id, i) => [id, { id, mu: { [IDS[(i + 1) % IDS.length]]: { b: `본문${i}{{fn:0}}`, n: ['각주'] } }, sy: {} }]),
  );
  const n = IDS.length * (IDS.length - 1);
  return {
    meta: {
      schema: 1,
      owc: { tag: 'guide-data-2026-12-06', date: '2026-12-06' },
      athena: { region: 'Korea', mode: 'competitive', season: 'S5 Mid', seasonKey: 'S5_mid', tiers: [...RANK_TIERS], dataDate: '2026-12-07', collectedAt: '2026-12-08' },
      counts: { heroes: IDS.length, maps: 2, mu: n, sy: n, muTexts: IDS.length, syTexts: 0 },
    },
    heroes,
    maps,
    stats,
    texts,
  };
}

const errors = (b: BuiltData, prev: BuiltData | null = null) =>
  validateData(b, prev, cfg)
    .filter(i => i.level === 'error')
    .map(i => `${i.where}: ${i.msg}`);

describe('fit3', () => {
  it('정확히 맞는 데이터는 계수를 되찾고 잔차 0', () => {
    const y = META.map((m, i) => 0.8 * m + 0.05 * FIT[i] + 6);
    const f = fit3(META, FIT, y);
    expect(f.a).toBeCloseTo(0.8, 9);
    expect(f.b).toBeCloseTo(0.05, 9);
    expect(f.c).toBeCloseTo(6, 9);
    expect(f.maxRes).toBeLessThan(1e-9);
  });
});

describe('validateData', () => {
  it('맞는 데이터는 오류 없음', () => {
    expect(errors(built())).toEqual([]);
  });

  it('영웅·맵 수가 기대와 다르면 오류', () => {
    const e = validateData(built(), null, { ...cfg, expectedHeroes: 54, expectedMaps: 31 }).filter(i => i.level === 'error');
    expect(e.map(i => i.where)).toEqual(['영웅', '맵']);
  });

  it('티어 하나가 빠지면 오류', () => {
    const b = built();
    delete b.stats.Diamond;
    expect(errors(b)).toContain('통계 Diamond: 티어 통계가 없음');
  });

  it('맵 통계에서 영웅이 빠지면 오류', () => {
    const b = built();
    delete b.stats.Bronze!.maps['route-66'].h4;
    expect(errors(b)).toContain('통계 Bronze · route-66: h4 없음');
  });

  it('검증식이 안 맞으면 오류', () => {
    const b = built();
    b.stats.Gold!.maps['antarctic-peninsula'].h3[1] += 0.5;
    expect(errors(b).some(e => e.startsWith('통계 Gold · antarctic-peninsula: 검증식 잔차'))).toBe(true);
  });

  it('지역이 한국이 아니면 오류', () => {
    const b = built();
    b.meta.athena.region = 'Americas';
    expect(errors(b)).toContain('통계 기준: 지역이 Americas (기대 Korea)');
  });

  it('등급 문자열이 자기 자신을 평가하면 오류', () => {
    const b = built();
    b.heroes[0].mu = `3${b.heroes[0].mu.slice(1)}`;
    b.meta.counts.mu++;
    expect(errors(b)).toContain('영웅 h0: mu: 자기 자신을 평가함');
  });

  it('각주 표시와 각주 수가 다르면 오류', () => {
    const b = built();
    b.texts.h0.mu.h1.n = [];
    expect(errors(b).some(e => e.includes('각주 표시 1개, 각주 0개'))).toBe(true);
  });

  it('본문 수가 이전보다 10% 넘게 줄면 오류 (부분 수집 방지)', () => {
    const prev = built();
    prev.meta.counts.muTexts = 10;
    expect(errors(built(), prev).some(e => e.startsWith('개수: muTexts가 10 → 6'))).toBe(true);
  });
});

describe('footnoteProblem', () => {
  it('0부터 이어지고 각주 수와 같으면 문제 없음', () => {
    expect(footnoteProblem({ b: 'a{{fn:0}}b{{fn:1}}', n: ['x', 'y'] })).toBeNull();
    expect(footnoteProblem({ b: '각주 없음' })).toBeNull();
    expect(footnoteProblem({ b: 'a{{fn:1}}', n: ['x'] })).toMatch(/이어지지/);
    expect(footnoteProblem({ b: 'a{{fn:0}}', n: ['x', 'y'] })).toMatch(/1개, 각주 2개/);
  });
});
