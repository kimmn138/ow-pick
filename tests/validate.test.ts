import { describe, expect, it } from 'vitest';
import { imageHash } from '../scripts/build-data.ts';
import { fit3, fitMinimax } from '../scripts/lib/fit.ts';
import type { BuiltData } from '../scripts/types.ts';
import { DEFAULT_VALIDATE, footnoteProblem, validateData } from '../scripts/validate-data.ts';
import { RANK_TIERS } from '../src/core/stats.ts';
import type { HeroBase, HeroText, MapBase, MapStat, Role, TierStats } from '../src/types.ts';
import { fakeWebp } from './helpers.ts';

const IDS = ['h0', 'h1', 'h2', 'h3', 'h4', 'h5'];
const META = [44, 52, 47, 58, 50, 41];
const FIT = [20, 85, 50, 10, 95, 60];
const cfg = { ...DEFAULT_VALIDATE, expectedHeroes: IDS.length, expectedMaps: 2 };
const round1 = (v: number) => Math.round(v * 10) / 10;

/** 영웅 6명 · 맵 2개 · 티어 9개. 통계는 검증식 Total = 0.8·Meta + 0.05·Fit + 6 을 소수 첫째 자리 반올림으로 만족.
 *  이미지는 모두 있음 (머리만 맞춘 가짜 WebP) */
function built(): BuiltData {
  const roles: Role[] = ['tank', 'damage', 'support'];
  const heroPics = Object.fromEntries(IDS.map((id, i) => [id, fakeWebp(256, 256, i)]));
  const mapPics = { 'antarctic-peninsula': fakeWebp(200, 125, 100), 'route-66': fakeWebp(200, 125, 101) };
  const heroes: HeroBase[] = IDS.map((id, i) => {
    const ratings = IDS.map((_, j) => (j === i ? '.' : String((i + j) % 5))).join('');
    return { id, name: `영웅${i}`, en: `Hero ${i}`, role: roles[i % 3], sub: 'Sub', page: 'https://namu.wiki/w/x', mu: ratings, sy: ratings, img: imageHash(heroPics[id]) };
  });
  const maps: MapBase[] = [
    { id: '남극-반도', name: '남극 반도', mode: '쟁탈', slug: 'antarctic-peninsula', page: 'https://namu.wiki/w/a', sym: true, atk: [['h0', null]], def: [['h0', null]], img: imageHash(mapPics['antarctic-peninsula']) },
    { id: '66번-국도', name: '66번 국도', mode: '호위', slug: 'route-66', page: 'https://namu.wiki/w/b', sym: false, atk: [['h1', '메모']], def: [['h2', null]], img: imageHash(mapPics['route-66']) },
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
    images: { heroes: heroPics, maps: mapPics },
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

describe('fitMinimax (a 고정, 가장 큰 잔차를 가장 작게)', () => {
  it('정확히 맞는 데이터는 b·c를 되찾고 잔차 0', () => {
    const y = META.map((m, i) => 0.8 * m + 0.05 * FIT[i] + 6);
    const f = fitMinimax(META, FIT, y, 0.8);
    expect(f.b).toBeCloseTo(0.05, 9);
    expect(f.c).toBeCloseTo(6, 9);
    expect(f.maxRes).toBeLessThan(1e-9);
  });

  it('한 영웅만 0.5 어긋나도 잔차 기준 0.1을 크게 넘음 (b·c를 움직여도 절반 근처까지만 줄어듦)', () => {
    const y = META.map((m, i) => 0.8 * m + 0.05 * FIT[i] + 6 + (i === 3 ? 0.5 : 0));
    const r = fitMinimax(META, FIT, y, 0.8).maxRes;
    expect(r).toBeGreaterThan(0.2);
    expect(r).toBeLessThanOrEqual(0.25 + 1e-9);
  });

  it('소수 첫째 자리 반올림만 있으면 가장 큰 잔차는 0.05·(1 + a + b)를 넘지 않음 (최소제곱은 넘을 수 있음)', () => {
    // 고정 시드 난수: 54명 × 300번
    let seed = 12345;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
    let lsOver = 0;
    for (let k = 0; k < 300; k++) {
      const b = 0.04 + 0.28 * rnd();
      const c = -10 + 10 * rnd();
      const meta = Array.from({ length: 54 }, () => 40 + 25 * rnd());
      const fit = Array.from({ length: 54 }, () => 100 * rnd());
      const y = meta.map((m, i) => round1(0.8 * m + b * fit[i] + c));
      const m1 = meta.map(round1);
      const f1 = fit.map(round1);
      const bound = 0.05 * (1 + 0.8 + b);
      expect(fitMinimax(m1, f1, y, 0.8).maxRes).toBeLessThanOrEqual(bound + 1e-9);
      if (fit3(m1, f1, y).maxRes > bound) lsOver++;
    }
    // 최소제곱으로는 반올림만으로도 한계를 넘는 표가 생김 (첫 전체 수집에서 실제로 0.104까지 나옴)
    expect(lsOver).toBeGreaterThan(0);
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

  it('맵 통계에서 영웅이 몇 명 빠지면 주의만 (표본이 적은 티어)', () => {
    const b = built();
    delete b.stats.Grandmaster!.maps['route-66'].h4;
    expect(errors(b)).toEqual([]);
    const warns = validateData(b, null, cfg).filter(i => i.level === 'warn');
    expect(warns.map(i => i.where)).toEqual(['통계 Grandmaster · route-66']);
    expect(warns[0].msg.startsWith('h4 없음')).toBe(true);
  });

  it('맵 통계에서 허용보다 많이 빠지면 오류', () => {
    const b = built();
    for (const id of ['h1', 'h2', 'h4']) delete b.stats.Bronze!.maps['route-66'][id];
    expect(errors(b)).toEqual([]);
    delete b.stats.Bronze!.maps['route-66'].h5;
    expect(errors(b)).toContain('통계 Bronze · route-66: 영웅 4명 없음 (허용 3명): h1, h2, h4, h5');
  });

  it('시즌 표에서 영웅이 빠지면 오류', () => {
    const b = built();
    delete b.stats.Bronze!.overall.h4;
    expect(errors(b)).toContain('통계 Bronze · 시즌: h4 없음');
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

  it('자기 자신 평가(나무위키 미러전 평가)는 정보로만 알림', () => {
    const b = built();
    b.heroes[0].mu = `3${b.heroes[0].mu.slice(1)}`;
    b.meta.counts.mu++;
    expect(errors(b)).toEqual([]);
    expect(validateData(b, null, cfg).some(i => i.level === 'info' && i.msg === '자기 자신 평가(미러전, 점수에는 안 씀): h0(mu)')).toBe(true);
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

  it('공수 구분은 모드와 맞아야 함 (호위 · 혼합만 공수가 있음), 모르는 모드는 오류', () => {
    const b = built();
    b.maps[0].sym = false;
    b.maps[1].sym = true;
    expect(errors(b)).toEqual(['맵 남극-반도: 쟁탈 맵인데 공수 구분 있음으로 되어 있음', '맵 66번-국도: 호위 맵인데 공수 구분 없음으로 되어 있음']);
    const c = built();
    c.maps[0].mode = '새 모드';
    expect(errors(c)).toEqual(["맵 남극-반도: 공수가 있는지 모르는 모드 '새 모드'. scripts/config.ts의 MODE_SIDES에 추가하세요"]);
  });

  it('영웅 id는 파일 이름에 쓰므로 영문 소문자 · 숫자 · 하이픈만', () => {
    const b = built();
    b.heroes[0].id = '../h0';
    expect(errors(b)).toContain('영웅 ../h0: id에 영문 소문자 · 숫자 · 하이픈 말고 다른 글자가 있음 (파일 이름에 씀)');
  });

  it('이미지가 없는 영웅·맵은 주의만 (사이트가 직접 그린 그림을 씀)', () => {
    const b = built();
    delete b.heroes[1].img;
    delete b.images.heroes.h1;
    delete b.maps[1].img;
    delete b.images.maps['route-66'];
    expect(errors(b)).toEqual([]);
    const all = validateData(b, null, cfg);
    expect(all.filter(i => i.level === 'warn').map(i => i.msg)).toEqual(['없어서 직접 그린 그림으로 보임: 영웅 h1, 맵 66번-국도']);
    expect(all.some(i => i.level === 'info' && i.msg === '영웅 초상화 5/6, 맵 이미지 1/2')).toBe(true);
  });

  it('이미지 파일이 없거나, WebP가 아니거나, 상한을 넘거나, 해시가 다르거나, 목록에 없는 것이면 오류', () => {
    const b = built();
    delete b.images.maps['route-66'];
    b.images.heroes.h2 = fakeWebp(256, 256, 99);
    b.images.heroes.h3 = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    b.images.heroes.h4 = fakeWebp(2048, 256, 4);
    b.images.heroes.zz = fakeWebp(256, 256, 5);
    delete b.heroes[5].img;
    expect(errors(b)).toEqual([
      `영웅 h2: img 값 ${b.heroes[2].img}이 이미지 해시 ${imageHash(b.images.heroes.h2)}와 다름`,
      '영웅 h3: WebP 파일이 아님',
      '영웅 h4: 크기가 2048×256 (상한 1024px)',
      '영웅 h5: img 값이 없는데 이미지가 있음',
      `맵 66번-국도: img 값(${b.maps[1].img})은 있는데 이미지 파일이 없음`,
      '이미지: 영웅 목록에 없는 zz의 초상화',
    ]);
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
