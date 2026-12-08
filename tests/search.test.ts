import { describe, expect, it } from 'vitest';
import { fold, heroNames, jamo, nameScore, search } from '../src/core/search.ts';
import type { Hero } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const heroes = readJson<Hero[]>(SNAPSHOT, 'heroes.json');
const find = (q: string, limit = 3) => search(heroes, heroNames, q, limit).map(h => h.id);

describe('낱자 풀기와 다듬기', () => {
  it('jamo: 글자를 낱자로, 겹모음 · 겹받침 · 따로 친 겹자음도 풂', () => {
    expect(jamo('라인')).toBe('ㄹㅏㅇㅣㄴ');
    expect(jamo('왕')).toBe('ㅇㅗㅏㅇ');
    expect(jamo('닭')).toBe('ㄷㅏㄹㄱ');
    expect(jamo('ㄻㅌㄹ')).toBe('ㄹㅁㅌㄹ');
    expect(jamo('ㅄ')).toBe('ㅂㅅ');
    expect(jamo('d.va 76')).toBe('d.va 76');
  });

  it('fold: 소문자, 악센트 · 공백 · 문장 부호를 뺌', () => {
    expect(fold('솔저: 76')).toBe('솔저76');
    expect(fold('Lúcio')).toBe('lucio');
    expect(fold('Torbjörn')).toBe('torbjorn');
    expect(fold(' D.Va ')).toBe('dva');
  });
});

describe('nameScore: 이름 하나와 검색어', () => {
  it('같음 > 앞부분 > 초성 같음 > 초성 앞부분 > 가운데 > 초성 가운데', () => {
    expect(nameScore('겐지', '겐지')).toBe(100);
    expect(nameScore('라인하르트', '라인')).toBe(80);
    expect(nameScore('정크랫', 'ㅈㅋㄹ')).toBe(70);
    expect(nameScore('라인하르트', 'ㄹㅇ')).toBe(60);
    expect(nameScore('정커퀸', '퀸')).toBe(40);
    expect(nameScore('정커퀸', 'ㅋㅋ')).toBe(30);
    expect(nameScore('겐지', '한조')).toBe(0);
    expect(nameScore('겐지', '')).toBe(0);
  });

  it('치는 중인 글자: 받침이 다음 글자로 넘어가기 전 모양도 앞부분으로 봄', () => {
    expect(nameScore('라인하르트', '랑')).toBe(80); // '라인'을 치는 중
    expect(nameScore('라인하르트', '라인할')).toBe(80); // '라인하르'를 치는 중
    expect(nameScore('위도우메이커', '오')).toBe(0);
    expect(nameScore('위도우메이커', '우')).toBe(80); // ㅟ = ㅜ + ㅣ
  });

  it('입력기가 합친 겹자음(ㄻ, ㅄ)도 초성으로 찾음', () => {
    expect(nameScore('라마트라', 'ㄻㅌㄹ')).toBe(70);
    expect(nameScore('바스티온', 'ㅄㅌ')).toBe(60);
  });

  it('영문과 숫자', () => {
    expect(nameScore('Reinhardt', 'rein')).toBe(80);
    expect(nameScore('Lúcio', 'luc')).toBe(80);
    expect(nameScore('솔저: 76', '76')).toBe(40);
    expect(nameScore('66번 국도', '66')).toBe(80);
  });
});

describe('search: 영웅 찾기 (스냅샷 영웅 목록)', () => {
  it('이름 · 초성 · 영문 · id · 별명', () => {
    expect(find('겐지', 1)).toEqual(['genji']);
    expect(find('ㅈㅋㄹ', 1)).toEqual(['junkrat']);
    expect(find('reinh', 1)).toEqual(['reinhardt']);
    expect(find('soldier76', 1)).toEqual(['soldier-76']);
    expect(find('디바', 1)).toEqual(['d-va']);
    expect(find('dva', 1)).toEqual(['d-va']);
  });

  it('점수 순, 같으면 주어진 순서: 앞부분이 맞는 영웅이 가운데가 맞는 영웅보다 앞', () => {
    const r = search(heroes, heroNames, '메');
    expect(r[0].id).toBe('mei');
    expect(r.map(h => h.id)).toContain('widowmaker'); // 위도우'메'이커 (가운데)
    expect(r.findIndex(h => h.id === 'mercy')).toBeLessThan(r.findIndex(h => h.id === 'widowmaker'));
  });

  it('없으면 빈 목록, limit만큼만', () => {
    expect(find('없는영웅')).toEqual([]);
    expect(search(heroes, heroNames, 'ㅅ', 2)).toHaveLength(2);
  });
});
