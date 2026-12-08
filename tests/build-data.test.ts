import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { buildData, readBuilt, textEntry, writeBuilt } from '../scripts/build-data.ts';
import { toLines } from '../scripts/lib/io.ts';
import type { AthenaSnapshot, OwcData } from '../scripts/types.ts';
import { FIXTURES, readJson } from './helpers.ts';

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

  it('meta: 출처와 개수', () => {
    expect(b.meta.owc).toEqual({ tag: 'guide-data-2026-12-06', date: '2026-12-06' });
    expect(b.meta.athena).toMatchObject({ region: 'Korea', seasonKey: 'S5_mid', tiers: ['All'], dataDate: '2026-12-07', collectedAt: '2026-12-08' });
    expect(b.meta.counts).toEqual({ heroes: 3, maps: 2, mu: 5, sy: 3, muTexts: 2, syTexts: 2 });
  });

  it('알 수 없는 등급, slug가 없는 맵, 영문 이름이 없는 영웅은 오류', () => {
    const bad1 = owc();
    bad1.overwatch.matchups.ana[0].rating = 'superGood';
    expect(() => buildData(bad1, ath(), release)).toThrow(/알 수 없는 등급/);
    const bad2 = owc();
    bad2.guide.mapModes[0].maps[0].id = '새-맵';
    expect(() => buildData(bad2, ath(), release)).toThrow(/MAP_SLUG/);
    const a = ath();
    delete a.names.ana;
    expect(() => buildData(owc(), a, release)).toThrow(/영문 이름/);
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
