import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildData, imageHash, keepPrevImages, readBuilt, textEntry, writeBuilt } from '../scripts/build-data.ts';
import { toLines } from '../scripts/lib/io.ts';
import type { AthenaSnapshot, OwcData, OwcImages } from '../scripts/types.ts';
import { FIXTURES, fakeWebp, readJson } from './helpers.ts';

const owc = (): OwcData => ({
  overwatch: readJson(FIXTURES, 'owc-mini', 'overwatch.json'),
  guide: readJson(FIXTURES, 'owc-mini', 'guide.json'),
});

const ath = (): AthenaSnapshot => ({
  source: { region: 'Korea', mode: 'competitive', season: 'S5 Mid', seasonKey: 'S5_mid', dataDate: '2026-12-07', collectedAt: '2026-12-08' },
  names: { 'd-va': { en: 'D.Va', sub: 'Initiator' }, cassidy: { en: 'Cassidy', sub: 'Sharpshooter' }, ana: { en: 'Ana', sub: 'Tactician' } },
  tiers: {
    All: {
      tier: 'All',
      overall: { 'd-va': ['C', 44.12, 45.1, 5.2, 3], cassidy: ['S', 55, 52, 30, 1], ana: ['A', 52.5, 51, 20, 2] },
      maps: {
        'antarctic-peninsula': { 'd-va': ['B', 50, 50, 50, 50, 5, 3], cassidy: ['S', 58, 57, 80, 53, 30, 1], ana: ['A', 53, 52, 60, 51, 20, 2] },
        'route-66': { 'd-va': ['B', 50, 50, 50, 50, 5, 3], cassidy: ['S', 58, 57, 80, 53, 30, 1], ana: ['A', 53, 52, 60, 51, 20, 2] },
      },
    },
  },
});

const release = { tag: 'guide-data-2026-12-06', date: '2026-12-06' };

/** owc 묶음의 이미지: 캐서디 초상화와 66번 국도 이미지는 없음 */
const pics = (): OwcImages => ({
  heroes: { 'd-va': fakeWebp(256, 256, 1), ana: fakeWebp(256, 256, 2) },
  maps: { '남극-반도': fakeWebp(200, 125, 3) },
  skipped: {},
});

describe('buildData: owc + OW ATHENA → 사이트 데이터', () => {
  const b = buildData(owc(), ath(), release);

  it('영웅: owc 순서, 영문 이름·세부 역할은 OW ATHENA에서', () => {
    expect(b.heroes.map(h => [h.id, h.name, h.en, h.role, h.sub])).toEqual([
      ['d-va', 'D.Va', 'D.Va', 'tank', 'Initiator'],
      ['cassidy', '캐서디', 'Cassidy', 'damage', 'Sharpshooter'],
      ['ana', '아나', 'Ana', 'support', 'Tactician'],
    ]);
  });

  it('등급 문자열: 영웅 순서대로 한 글자, 평가가 없거나 목록에 없는 대상은 무시', () => {
    expect(b.heroes.map(h => h.mu)).toEqual(['.13', '3.2', '0..']);
    expect(b.heroes.map(h => h.sy)).toEqual(['..4', '...', '31.']);
  });

  it('본문: 영웅별로 나누고 {{fn:N}}은 그대로, 각주는 줄마다 하나', () => {
    expect(b.texts['d-va'].mu).toEqual({ cassidy: { b: '섬광탄이 아프다.{{fn:0}} 조심해야 한다.\n둘째 문단', n: ['섬광탄 설명'] } });
    expect(b.texts.cassidy.mu).toEqual({ 'd-va': { b: '디바를 잡기 쉽다.' } }); // 공백뿐인 본문은 뺌
    expect(b.texts.ana.mu).toEqual({});
    expect(b.texts.ana.sy.cassidy.n).toEqual(['첫째 각주', '둘째 각주']);
    expect(Object.keys(b.texts)).toEqual(['d-va', 'cassidy', 'ana']);
  });

  it('맵: 모드 이름, ATHENA slug, 공수 구분, 메모가 없으면 null', () => {
    expect(b.maps).toEqual([
      {
        id: '남극-반도',
        name: '남극 반도',
        mode: '쟁탈',
        slug: 'antarctic-peninsula',
        page: 'https://namu.wiki/w/남극 반도',
        sym: true,
        atk: [['d-va', null], ['ana', '높은 곳']],
        def: [['d-va', null], ['ana', '높은 곳']],
      },
      { id: '66번-국도', name: '66번 국도', mode: '호위', slug: 'route-66', page: 'https://namu.wiki/w/66번 국도', sym: false, atk: [['cassidy', null]], def: [['ana', '수비 메모']] },
    ]);
  });

  it('공수 구분은 추천이 같은지가 아니라 모드로 정함: 호위 · 혼합만 공수가 있음 (PLAN 19장)', () => {
    const o = owc();
    const [control, escort] = o.guide.mapModes;
    control.maps[0].defense = [{ id: 'cassidy' }]; // 쟁탈인데 문서가 공수를 나눠 적음
    escort.maps[0].defense = structuredClone(escort.maps[0].attack); // 호위인데 공격 · 수비 추천이 같음
    const c = buildData(o, ath(), release);
    expect(c.maps.map(m => [m.id, m.sym])).toEqual([
      ['남극-반도', true],
      ['66번-국도', false],
    ]);
    // 추천은 문서에 적힌 그대로
    expect(c.maps[0].def).toEqual([['cassidy', null]]);
  });

  it('meta: 출처와 개수', () => {
    expect(b.meta.owc).toEqual({ tag: 'guide-data-2026-12-06', date: '2026-12-06' });
    expect(b.meta.athena).toMatchObject({ region: 'Korea', seasonKey: 'S5_mid', tiers: ['All'], dataDate: '2026-12-07', collectedAt: '2026-12-08' });
    expect(b.meta.counts).toEqual({ heroes: 3, maps: 2, mu: 5, sy: 3, muTexts: 2, syTexts: 2 });
  });

  it('알 수 없는 등급, slug가 없는 맵, 공수를 모르는 모드, 영문 이름이 없는 영웅은 오류', () => {
    const bad1 = owc();
    bad1.overwatch.matchups.ana[0].rating = 'superGood';
    expect(() => buildData(bad1, ath(), release)).toThrow(/알 수 없는 등급/);
    const bad2 = owc();
    bad2.guide.mapModes[0].maps[0].id = '새-맵';
    expect(() => buildData(bad2, ath(), release)).toThrow(/MAP_SLUG/);
    const bad3 = owc();
    bad3.guide.mapModes[1].label = '새 모드';
    expect(() => buildData(bad3, ath(), release)).toThrow(/MODE_SIDES/);
    const a = ath();
    delete a.names.ana;
    expect(() => buildData(owc(), a, release)).toThrow(/영문 이름/);
  });

  it('이미지: 있는 영웅·맵만 img(내용 해시 8자리), 파일 키는 영웅 id · 맵 slug', () => {
    const p = pics();
    const c = buildData({ ...owc(), images: p }, ath(), release);
    expect(c.heroes.map(h => h.img ?? null)).toEqual([imageHash(p.heroes['d-va']), null, imageHash(p.heroes.ana)]);
    expect(c.heroes[0].img).toMatch(/^[0-9a-f]{8}$/);
    expect('img' in c.heroes[1]).toBe(false);
    expect(c.maps.map(m => m.img ?? null)).toEqual([imageHash(p.maps['남극-반도']), null]);
    expect(Object.keys(c.images.heroes)).toEqual(['d-va', 'ana']);
    expect(Object.keys(c.images.maps)).toEqual(['antarctic-peninsula']);
    expect(b.images).toEqual({ heroes: {}, maps: {} }); // owc 이미지가 없으면 이미지 없이
  });

  it('keepPrevImages: owc 묶음에서 못 얻은 이미지만 커밋된 것을 그대로 씀', () => {
    const prev = buildData(
      { ...owc(), images: { heroes: { cassidy: fakeWebp(256, 256, 7), 'd-va': fakeWebp(256, 256, 8) }, maps: { '66번-국도': fakeWebp(200, 125, 9) }, skipped: {} } },
      ath(),
      release,
    );
    const cur = buildData({ ...owc(), images: pics() }, ath(), release);
    expect(keepPrevImages(cur, prev)).toEqual(['영웅 cassidy', '맵 66번-국도']);
    expect(cur.heroes[1].img).toBe(prev.heroes[1].img);
    expect(cur.images.heroes.cassidy).toBe(prev.images.heroes.cassidy);
    expect(cur.images.maps['route-66']).toBe(prev.images.maps['route-66']);
    expect(cur.heroes[0].img).toBe(imageHash(pics().heroes['d-va'])); // owc에서 얻은 것은 새것
    expect(keepPrevImages(cur, null)).toEqual([]);
  });
});

describe('파일 쓰기와 읽기', () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'owpick-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  it('레코드마다 한 줄, LF, 다시 읽으면 같은 값', () => {
    const b = buildData(owc(), ath(), release);
    writeBuilt(b, dir);
    const heroes = readFileSync(path.join(dir, 'heroes.json'), 'utf8');
    expect(heroes.split('\n')).toHaveLength(3 + 2 + 1); // [ + 3줄 + ] + 끝 줄바꿈
    expect(heroes).not.toContain('\r');
    expect(readdirSync(path.join(dir, 'stats'))).toEqual(['all.json']);
    expect(readdirSync(path.join(dir, 'text')).sort()).toEqual(['ana.json', 'cassidy.json', 'd-va.json']);
    expect(readBuilt(dir)).toEqual(b);
  });

  it('더는 없는 영웅의 본문 파일은 지움', () => {
    const b = buildData(owc(), ath(), release);
    delete b.texts.ana;
    writeBuilt(b, dir);
    expect(readdirSync(path.join(dir, 'text')).sort()).toEqual(['cassidy.json', 'd-va.json']);
  });

  it('이미지: img/heroes/<id>.webp · img/maps/<slug>.webp에 바이트 그대로, 다시 읽으면 같은 값, 없어진 것은 지움', () => {
    const p = pics();
    const b = buildData({ ...owc(), images: p }, ath(), release);
    writeBuilt(b, dir);
    expect(readdirSync(path.join(dir, 'img', 'heroes')).sort()).toEqual(['ana.webp', 'd-va.webp']);
    expect(readdirSync(path.join(dir, 'img', 'maps'))).toEqual(['antarctic-peninsula.webp']);
    expect(readFileSync(path.join(dir, 'img', 'heroes', 'ana.webp')).equals(p.heroes.ana)).toBe(true);
    expect(readBuilt(dir)).toEqual(b);
    writeBuilt(buildData(owc(), ath(), release), dir); // 이미지 없음
    expect(readdirSync(path.join(dir, 'img', 'heroes'))).toEqual([]);
    expect(readdirSync(path.join(dir, 'img', 'maps'))).toEqual([]);
    expect(readBuilt(dir)!.images).toEqual({ heroes: {}, maps: {} });
  });
});

describe('도우미', () => {
  it('textEntry: 각주가 없으면 n을 넣지 않음', () => {
    expect(textEntry(' 본문 ', null)).toEqual({ b: '본문' });
    expect(textEntry('a{{fn:0}}', '\n x \n')).toEqual({ b: 'a{{fn:0}}', n: ['x'] });
  });

  it('toLines: 깊이에 따라 줄을 나눔', () => {
    expect(toLines([{ a: 1 }, { a: 2 }], 1)).toBe('[\n{"a":1},\n{"a":2}\n]');
    expect(toLines({ t: 'x', o: { p: [1, 2] } }, 2)).toBe('{\n"t":"x",\n"o":{\n"p":[1,2]\n}\n}');
  });
});
