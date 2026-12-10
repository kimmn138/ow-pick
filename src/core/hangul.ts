// 영문 자판으로 친 글자를 두벌식 한글로 (PLAN 23장). 게임 창과 작은 창을 오가면 입력기가 영문으로 바뀌는데,
// 웹 페이지는 입력기를 한글로 바꿀 수 없습니다. 그래서 작은 창 입력칸에 영문 글자가 들어오면 같은 키 자리의 자모로 바꾸고,
// 앞에 있던 한글과 이어서 입력기처럼 글자를 조합합니다. 예: 'fkdls' → '라인', '라이' + 's' → '라인'
import { jamo } from './search.ts';

/** 두벌식 자판: 영문 키 → 자모. 대문자(Shift)는 ㅃ · ㅉ · ㄸ · ㄲ · ㅆ · ㅒ · ㅖ만 다르고 나머지는 소문자와 같음 */
const KEYS: Record<string, string> = {
  q: 'ㅂ',
  w: 'ㅈ',
  e: 'ㄷ',
  r: 'ㄱ',
  t: 'ㅅ',
  y: 'ㅛ',
  u: 'ㅕ',
  i: 'ㅑ',
  o: 'ㅐ',
  p: 'ㅔ',
  a: 'ㅁ',
  s: 'ㄴ',
  d: 'ㅇ',
  f: 'ㄹ',
  g: 'ㅎ',
  h: 'ㅗ',
  j: 'ㅓ',
  k: 'ㅏ',
  l: 'ㅣ',
  z: 'ㅋ',
  x: 'ㅌ',
  c: 'ㅊ',
  v: 'ㅍ',
  b: 'ㅠ',
  n: 'ㅜ',
  m: 'ㅡ',
  Q: 'ㅃ',
  W: 'ㅉ',
  E: 'ㄸ',
  R: 'ㄲ',
  T: 'ㅆ',
  O: 'ㅒ',
  P: 'ㅖ',
};

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
const JUNG = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
/** 모음 두 개 → 겹모음 */
const VV: Record<string, string> = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
/** 자음 두 개 → 겹받침 (모음 없이 친 자음 두 개도 입력기처럼 이것으로 합침. 예: ㄹ + ㅁ → ㄻ) */
const CC: Record<string, string> = { ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
const SPLIT_CC: Record<string, [string, string]> = Object.fromEntries(Object.entries(CC).map(([k, v]) => [v, [k[0], k[1]]]));

const isVowel = (c: string) => c >= 'ㅏ' && c <= 'ㅣ';
const isCons = (c: string) => c >= 'ㄱ' && c <= 'ㅎ';
const LATIN = /[A-Za-z]/;

/** 영문 키 하나 → 자모. 영문 글자가 아니면 null */
const keyJamo = (ch: string): string | null => KEYS[ch] ?? (LATIN.test(ch) ? KEYS[ch.toLowerCase()] : null) ?? null;

/** 초성 · 중성 · 종성 → 글자. 모음이 없으면 자음(겹자음) 그대로, 초성이 없으면 모음 그대로 */
function block(cho: string, jung: string, jong: string): string {
  if (cho && jung) return String.fromCharCode(0xac00 + (CHO.indexOf(cho) * 21 + JUNG.indexOf(jung)) * 28 + JONG.indexOf(jong));
  return cho || jung;
}

/** 낱자(자판 한 번에 하나: 겹모음 · 겹받침은 둘로 푼 것)를 입력기처럼 글자로 조합. 한글 낱자가 아닌 글자는 그대로 */
export function compose(keys: string): string {
  let out = '';
  let cho = '';
  let jung = '';
  let jong = '';
  const flush = () => {
    out += block(cho, jung, jong);
    cho = jung = jong = '';
  };
  for (const c of keys) {
    if (isCons(c)) {
      if (jung) {
        if (cho && !jong && JONG.includes(c)) jong = c;
        else if (cho && jong && CC[jong + c]) jong = CC[jong + c];
        else {
          // 모음만 있는 글자 뒤, 받침이 될 수 없는 자음(ㄸ · ㅃ · ㅉ), 더 붙일 수 없는 받침 뒤: 새 글자
          flush();
          cho = c;
        }
      } else if (cho && CC[cho + c]) cho = CC[cho + c];
      else {
        flush();
        cho = c;
      }
    } else if (isVowel(c)) {
      if (jong) {
        // 받침은 다음 글자의 초성으로 (겹받침이면 뒤 자음만)
        const sp = SPLIT_CC[jong];
        const next = sp ? sp[1] : jong;
        jong = sp ? sp[0] : '';
        flush();
        cho = next;
        jung = c;
      } else if (jung && VV[jung + c]) jung = VV[jung + c];
      else if (jung) {
        flush();
        jung = c;
      } else if (SPLIT_CC[cho]) {
        // 모음 없이 합친 겹자음 뒤의 모음: 앞 자음은 홀로, 뒤 자음이 초성
        const [a, b] = SPLIT_CC[cho];
        cho = a;
        flush();
        cho = b;
        jung = c;
      } else jung = c;
    } else {
      flush();
      out += c;
    }
  }
  flush();
  return out;
}

/** 영문 글자가 있으면 두벌식 자리의 자모로 바꾸고 앞뒤 한글과 함께 다시 조합. 영문 글자가 없으면 그대로 */
export function toHangul(s: string): string {
  if (!LATIN.test(s)) return s;
  return compose([...jamo(s)].map(ch => keyJamo(ch) ?? ch).join(''));
}

/** 입력기에서 백스페이스를 누른 것처럼 마지막 낱자 하나를 지움. 예: '라인' → '라이', '랑' → '라' */
export function dropLastKey(s: string): string {
  return compose([...jamo(s)].slice(0, -1).join(''));
}
