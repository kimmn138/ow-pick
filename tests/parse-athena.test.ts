import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import { fetchAthena } from '../scripts/athena.ts';
import { UA } from '../scripts/config.ts';
import { checkMapResp, checkSeasonResp, parseHome } from '../scripts/parse-athena.ts';

// 구조만 흉내 낸 작은 /en HTML
const HOME = `<!DOCTYPE html><html><body>
<select id="home-hero-rank-season"><option value="S5">S5</option><option value="S5_mid" selected="">S5 Mid</option></select>
<table class="rank-table"><thead><tr><th>Hero</th></tr></thead><tbody>
<tr><td><span class="rank-hero-name">Soldier: 76</span><span class="rank-hero-role"><span class="rank-hero-role-sub">Specialist</span></span></td></tr>
<tr><td><span class="rank-hero-name">Torbj&#xF6;rn</span><span class="rank-hero-role-sub">Specialist</span></td></tr>
<tr><td><span class="rank-hero-name">D.Mon</span><span class="rank-hero-role-sub">Stalwart</span></td></tr>
</tbody></table></body></html>`;

const mapHero = (hero: string, heroSlug: string, score: number, extra: object = {}) => ({
  hero,
  heroSlug,
  role: 'DAMAGE',
  subrole: '전문가',
  iconUrl: 'https://example.invalid/x.png',
  score,
  metaScore: score - 1,
  fitScore: 50,
  winRate: 50,
  pickRate: 10,
  adjPickRate: 12,
  banRate: 1,
  tierGrade: 'B',
  isOp: false,
  ...extra,
});
const mapResp = (season = 'S5_mid') => ({
  map: { id: 'x' },
  season,
  date: '2026-12-07',
  heroes: [mapHero('솔저: 76', 'soldier-76', 60, { tierGrade: 'S', isOp: true }), mapHero('토르비욘', 'torbjorn', 50), mapHero('디몬', 'dmon', 40, { tierGrade: 'D' })],
  seasons: [{ id: 'S5_mid', label: 'S5 Mid', start: '261104', end: '999999' }],
});
const seasonResp = () => ({
  season: 'S5_mid',
  date: '2026-12-07',
  heroRank: [
    { hero: '솔저: 76', role: 'DAMAGE', metaScore: 57.73, winRate: 54.3, pickRate: 14.1, adjPickRate: 17.15, banRate: 17.8 },
    { hero: '토르비욘', role: 'DAMAGE', metaScore: 50.12, winRate: 50, pickRate: 5, adjPickRate: 6, banRate: 1 },
    { hero: '디몬', role: 'TANK', metaScore: 44.5, winRate: 47, pickRate: 3, adjPickRate: 4, banRate: 0 },
  ],
});

describe('parseHome', () => {
  it('선택된 시즌과 영문 이름·세부 역할을 읽고 id로 바꿈', () => {
    expect(parseHome(HOME)).toEqual({
      seasonKey: 'S5_mid',
      seasonLabel: 'S5 Mid',
      names: {
        'soldier-76': { en: 'Soldier: 76', sub: 'Specialist' },
        torbjorn: { en: 'Torbjörn', sub: 'Specialist' },
        'd-mon': { en: 'D.Mon', sub: 'Stalwart' },
      },
    });
  });

  it('시즌 선택 상자나 표가 없으면 오류', () => {
    expect(() => parseHome(HOME.replace('home-hero-rank-season', 'other'))).toThrow(/시즌/);
    expect(() => parseHome(HOME.replace('rank-table', 'other'))).toThrow(/영웅 표/);
  });
});

describe('API 응답 확인', () => {
  it('맞는 모양은 통과', () => {
    expect(checkMapResp(mapResp(), 't').heroes).toHaveLength(3);
    expect(checkSeasonResp(seasonResp(), 't').heroRank).toHaveLength(3);
  });

  it('필드가 없거나 값이 이상하면 오류', () => {
    expect(() => checkMapResp({ season: 'S5_mid', date: 'x', heroes: [] }, 't')).toThrow(/모양/);
    const bad = mapResp();
    (bad.heroes[1] as Record<string, unknown>).score = '50';
    expect(() => checkMapResp(bad, 't')).toThrow(/2번째 영웅/);
    const bad2 = mapResp();
    (bad2.heroes[0] as Record<string, unknown>).tierGrade = 'X';
    expect(() => checkMapResp(bad2, 't')).toThrow(/1번째 영웅/);
    expect(() => checkSeasonResp({ season: 'S5_mid', date: 'x' }, 't')).toThrow(/모양/);
  });
});

describe('fetchAthena (가짜 응답)', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'owpick-athena-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  afterEach(() => vi.unstubAllGlobals());

  const serve = (overrides: Record<string, unknown> = {}) => {
    const urls: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string, init: RequestInit) => {
        urls.push(url);
        expect((init.headers as Record<string, string>)['User-Agent']).toBe(UA);
        const u = new URL(url);
        expect(u.pathname.startsWith('/data/')).toBe(false); // robots.txt가 막는 경로는 쓰지 않음
        if (u.pathname === '/en') return new Response(HOME);
        const body = overrides[u.pathname] ?? (u.pathname === '/api/map-heroes' ? mapResp() : seasonResp());
        return new Response(JSON.stringify(body));
      }),
    );
    return urls;
  };
  const opts = { cacheDir: dir, mapSlugs: ['antarctic-peninsula', 'route-66'], tiers: ['All', 'Grandmaster'] as const, gapMs: 0, now: new Date('2026-12-08T03:00:00Z') };

  it('한국 · 경쟁전 · 티어마다 맵과 시즌 표를 받아 통계로 바꿈', async () => {
    const urls = serve();
    const a = await fetchAthena(opts);
    expect(urls).toHaveLength(1 + 2 * 3);
    expect(urls[1]).toBe('https://www.ow-athena.com/api/map-heroes?region=Korea&tier=All&season=S5_mid&mode=competitive&map=antarctic-peninsula');
    expect(urls[3]).toBe('https://www.ow-athena.com/api/hero-tier-season?region=Korea&tier=All&season=S5_mid&mode=competitive');
    expect(urls[6]).toContain('tier=Grandmaster');
    expect(a.source).toEqual({ region: 'Korea', mode: 'competitive', season: 'S5 Mid', seasonKey: 'S5_mid', dataDate: '2026-12-07', collectedAt: '2026-12-08' });
    const all = a.tiers.All!;
    // isOp → OPS, dmon → d-mon, Pick은 pickRate
    expect(all.maps['antarctic-peninsula']['soldier-76']).toEqual(['OPS', 60, 59, 50, 50, 10, 1]);
    expect(all.maps['route-66']['d-mon'][0]).toBe('D');
    expect(Object.keys(all.overall)).toEqual(['soldier-76', 'torbjorn', 'd-mon']);
    expect(all.overall['soldier-76'].slice(1)).toEqual([57.73, 54.3, 14.1, 17.8]);
    expect(a.names['d-mon']).toEqual({ en: 'D.Mon', sub: 'Stalwart' });
  });

  it('같은 날 다시 돌리면 받아 둔 원본을 씀', async () => {
    const urls = serve();
    await fetchAthena(opts);
    expect(urls).toHaveLength(0);
  });

  it('요청과 다른 시즌이 오면 오류', async () => {
    serve({ '/api/map-heroes': mapResp('S5') });
    await expect(fetchAthena({ ...opts, now: new Date('2026-12-09T03:00:00Z') })).rejects.toThrow(/시즌이 S5/);
  });
});
