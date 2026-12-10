import { describe, expect, it } from 'vitest';
import { compose, dropLastKey, toHangul } from '../src/core/hangul.ts';
import { jamo, search } from '../src/core/search.ts';
import type { Hero, MapRec } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const heroes = readJson<Hero[]>(SNAPSHOT, 'heroes.json');
const maps = readJson<MapRec[]>(SNAPSHOT, 'maps.json');

/** 비교 기준: 두벌식 자판 (낱자 → 영문 키). 구현과 따로 적어 둔 표 */
const ROWS = ['qㅂ wㅈ eㄷ rㄱ tㅅ yㅛ uㅕ iㅑ oㅐ pㅔ', 'aㅁ sㄴ dㅇ fㄹ gㅎ hㅗ jㅓ kㅏ lㅣ', 'zㅋ xㅌ cㅊ vㅍ bㅠ nㅜ mㅡ', 'Qㅃ Wㅉ Eㄸ Rㄲ Tㅆ Oㅒ Pㅖ'];
const KEY_OF: Record<string, string> = Object.fromEntries(ROWS.flatMap(r => r.split(' ').map(x => [x[1], x[0]])));
/** 이름을 영문 자판 상태로 쳤을 때 입력칸에 들어오는 글자 */
const typed = (name: string) => [...jamo(name)].map(j => KEY_OF[j] ?? j).join('');

describe('toHangul: 영문 자판으로 친 글자 → 한글 (PLAN 23장)', () => {
  it('영웅 · 맵 이름', () => {
    expect(toHangul('fkdlsgkfmxm')).toBe('라인하르트');
    expect(toHangul('rpswl')).toBe('겐지');
    expect(toHangul('dksk')).toBe('아나');
    expect(toHangul('ehfkeh')).toBe('도라도');
    expect(toHangul('thfwj76')).toBe('솔저76');
  });

  it('겹모음 · 겹받침, 받침이 다음 모음으로 넘어감', () => {
    expect(toHangul('dhks')).toBe('완');
    expect(toHangul('dnjs')).toBe('원');
    expect(toHangul('dml')).toBe('의');
    expect(toHangul('ekfr')).toBe('닭');
    expect(toHangul('ekfrl')).toBe('달기');
    expect(toHangul('ekfrdl')).toBe('닭이');
    expect(toHangul('rmfo')).toBe('그래');
  });

  it('Shift: ㅃ ㅉ ㄸ ㄲ ㅆ ㅒ ㅖ, 나머지 대문자는 소문자와 같음', () => {
    expect(toHangul('Tkd')).toBe('쌍');
    expect(toHangul('Elql')).toBe('띠비');
    expect(toHangul('dP')).toBe('예');
    expect(toHangul('FKDLS')).toBe('라인');
  });

  it('받침이 될 수 없는 자음(ㄸ ㅃ ㅉ)은 새 글자', () => {
    expect(toHangul('gkE')).toBe('하ㄸ');
    expect(toHangul('gkEk')).toBe('하따');
  });

  it('자음만 치면 초성 검색처럼 낱자로, 겹받침이 되는 두 자음은 입력기처럼 합침', () => {
    expect(toHangul('fd')).toBe('ㄹㅇ');
    expect(toHangul('wzz')).toBe('ㅈㅋㅋ');
    expect(toHangul('fa')).toBe('ㄻ');
    expect(toHangul('rtk')).toBe('ㄱ사');
  });

  it('한글로 치던 글자에 이어서 침: 앞 글자와 다시 조합', () => {
    expect(toHangul('라이s')).toBe('라인');
    expect(toHangul('랑l')).toBe('라이');
    expect(toHangul('ㄹk')).toBe('라');
    expect(toHangul('도라e')).toBe('도랃');
    expect(toHangul('도랃h')).toBe('도라도');
  });

  it('영문 글자가 없으면 그대로', () => {
    for (const s of ['', '라인', 'ㄹㅇ', 'ㄻ', '솔저: 76', '66번 국도', '랑']) expect(toHangul(s)).toBe(s);
  });

  it('띄어쓰기 · 숫자 · 기호는 그대로 두고 그 앞뒤를 따로 조합', () => {
    expect(toHangul('66qjs rnreh')).toBe('66번 국도');
    expect(toHangul('thfwj: 76')).toBe('솔저: 76');
  });

  it('모든 영웅 · 맵 이름을 영문 자판으로 치면 그 이름이 됨', () => {
    const names = [...heroes.map(h => h.name), ...maps.map(m => m.name)].filter(n => /[가-힣]/.test(n));
    expect(names.length).toBeGreaterThan(60);
    for (const n of names) expect(toHangul(typed(n))).toBe(n);
  });

  it('입력기가 만든 한글은 낱자로 풀었다가 다시 조합해도 같음', () => {
    for (const n of [...heroes.map(h => h.name), ...maps.map(m => m.name)]) expect(compose(jamo(n))).toBe(n);
  });

  it('바꾼 글자로 영웅을 찾음 (치는 중인 글자도)', () => {
    const byName = (q: string) => search(heroes, h => [h.name], toHangul(q), 1)[0]?.id;
    expect(byName('fkd')).toBe('reinhardt');
    expect(byName('rpswl')).toBe('genji');
    expect(byName('wzz')).toBe('junker-queen');
    expect(byName('wzf')).toBe('junkrat');
  });
});

describe('dropLastKey: 입력기처럼 낱자 하나 지우기', () => {
  it('마지막 낱자부터 하나씩, 남은 낱자는 이어서 친 것처럼 다시 조합', () => {
    expect(dropLastKey('라인')).toBe('라이');
    expect(dropLastKey('라이')).toBe('랑');
    expect(dropLastKey('랑')).toBe('라');
    expect(dropLastKey('라')).toBe('ㄹ');
    expect(dropLastKey('ㄹ')).toBe('');
    expect(dropLastKey('')).toBe('');
  });

  it('겹받침 · 겹모음은 한 낱자씩', () => {
    expect(dropLastKey('닭')).toBe('달');
    expect(dropLastKey('완')).toBe('와');
    expect(dropLastKey('와')).toBe('오');
    expect(dropLastKey('ㄻ')).toBe('ㄹ');
  });
});
