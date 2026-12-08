// 한글 검색: 이름, 초성, 영문. 영웅 선택 창과 작은 창(PLAN 20장)이 씁니다.
// 입력기는 글자를 다 치기 전에도 값을 바꿉니다. '라인'을 치는 동안 값은 '랑'이 되었다가 '라이'가 되므로,
// 글자를 낱자(ㄹㅏㅇ)로 풀어 앞부분을 비교합니다. 자음만 치면 겹자음으로 합쳐지기도 해서(ㄹ+ㅁ → ㄻ) 그것도 풉니다.
import { cho } from './ko.ts';

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = ['ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅗㅏ', 'ㅗㅐ', 'ㅗㅣ', 'ㅛ', 'ㅜ', 'ㅜㅓ', 'ㅜㅔ', 'ㅜㅣ', 'ㅠ', 'ㅡ', 'ㅡㅣ', 'ㅣ'];
const JONG = ['', 'ㄱ', 'ㄲ', 'ㄱㅅ', 'ㄴ', 'ㄴㅈ', 'ㄴㅎ', 'ㄷ', 'ㄹ', 'ㄹㄱ', 'ㄹㅁ', 'ㄹㅂ', 'ㄹㅅ', 'ㄹㅌ', 'ㄹㅍ', 'ㄹㅎ', 'ㅁ', 'ㅂ', 'ㅂㅅ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ'];
/** 따로 친 겹자음 · 겹모음 → 낱자 */
const SPLIT: Record<string, string> = {
  ㄳ: 'ㄱㅅ',
  ㄵ: 'ㄴㅈ',
  ㄶ: 'ㄴㅎ',
  ㄺ: 'ㄹㄱ',
  ㄻ: 'ㄹㅁ',
  ㄼ: 'ㄹㅂ',
  ㄽ: 'ㄹㅅ',
  ㄾ: 'ㄹㅌ',
  ㄿ: 'ㄹㅍ',
  ㅀ: 'ㄹㅎ',
  ㅄ: 'ㅂㅅ',
  ㅘ: 'ㅗㅏ',
  ㅙ: 'ㅗㅐ',
  ㅚ: 'ㅗㅣ',
  ㅝ: 'ㅜㅓ',
  ㅞ: 'ㅜㅔ',
  ㅟ: 'ㅜㅣ',
  ㅢ: 'ㅡㅣ',
};

/** 비교용으로 다듬음: 소문자, 라틴 문자의 악센트를 뺌(Lúcio → lucio), 한글 · 영문 · 숫자 말고는 뺌(솔저: 76 → 솔저76) */
export const fold = (s: string): string =>
  s
    .normalize('NFC')
    .toLowerCase()
    .replace(/[À-ɏ]/g, c => c.normalize('NFD')[0])
    .replace(/[^0-9a-zㄱ-ㆎ가-힣]/g, '');

/** 한글을 낱자로 풂. 겹모음 · 겹받침과 따로 친 겹자음도 풂. 예: '왕' → 'ㅇㅗㅏㅇ', 'ㄻ' → 'ㄹㅁ' */
export function jamo(s: string): string {
  let out = '';
  for (const ch of s) {
    const c = ch.charCodeAt(0) - 0xac00;
    out += c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] + JUNG[Math.floor((c % 588) / 28)] + JONG[c % 28] : (SPLIT[ch] ?? ch);
  }
  return out;
}

const ONLY_CONSONANTS = /^[ㄱ-ㅎ]+$/;

/** 이름 하나가 검색어에 맞는 정도. 0 = 안 맞음. 같음 100, 앞부분(낱자 기준) 80,
 *  자음만 친 검색어는 초성이 같음 70 · 초성 앞부분 60 · 초성 가운데 30, 그 밖에는 이름 가운데 40 */
export function nameScore(name: string, q: string): number {
  const n = fold(name);
  const f = fold(q);
  if (!n || !f) return 0;
  if (n === f) return 100;
  const qj = jamo(f);
  if (jamo(n).startsWith(qj)) return 80;
  if (ONLY_CONSONANTS.test(qj)) {
    const c = cho(n);
    return c === qj ? 70 : c.startsWith(qj) ? 60 : c.includes(qj) ? 30 : 0;
  }
  return n.includes(f) ? 40 : 0;
}

/** 이름 여러 개(이름, 별명, 영문 …) 중 가장 잘 맞는 것의 점수 */
export const namesScore = (names: readonly string[], q: string): number => names.reduce((a, n) => Math.max(a, nameScore(n, q)), 0);

/** 검색어에 맞는 것만 점수 순으로. 점수가 같으면 주어진 순서 */
export function search<T>(items: readonly T[], names: (x: T) => readonly string[], q: string, limit = Infinity): T[] {
  return items
    .map((x, i) => ({ x, i, s: namesScore(names(x), q) }))
    .filter(r => r.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, limit)
    .map(r => r.x);
}

/** 영웅을 찾을 이름: 한글 이름, 별명, 영문 이름, id. 이름이 영문인 영웅은 한글로 읽는 이름을 별명으로 둠 */
const HERO_ALIAS: Record<string, string[]> = { 'd-va': ['디바'], 'd-mon': ['디몬'] };
export const heroNames = (h: { id: string; name: string; en: string }): string[] => [h.name, ...(HERO_ALIAS[h.id] ?? []), h.en, h.id];
