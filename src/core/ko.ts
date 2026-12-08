// 한국어 문구 도우미와 등급 이름. 기준값은 프로토타입과 같습니다.
import type { Role, WeightKey } from '../types.ts';

export const ROLE: Record<Role, string> = { tank: '탱커', damage: '딜러', support: '지원' };
export const W_LABEL: Record<WeightKey, string> = { counter: '상성', meta: '메타', map: '맵', syn: '시너지' };

/** 상성 값(−2~+2) → 이름 */
export const MU_L = (v: number) => (v >= 1.5 ? '매우 유리' : v >= 0.5 ? '유리' : v > -0.5 ? '보통' : v > -1.5 ? '불리' : '매우 불리');
/** 궁합 값(−2~+2) → 이름 */
export const SY_L = (v: number) => (v >= 1.5 ? '매우 좋음' : v >= 0.5 ? '좋음' : v > -0.5 ? '보통' : v > -1.5 ? '나쁨' : '매우 나쁨');
/** 값(−2~+2) → 칩 색 클래스 */
export const CL = (v: number) => (v >= 1.5 ? 'p2' : v >= 0.5 ? 'p1' : v > -0.5 ? 'z0' : v > -1.5 ? 'n1' : 'n2');

/** 소수 첫째 자리 */
export const f1 = (v: number) => Number(v).toFixed(1);
/** 부호 붙은 소수 첫째 자리 (음수는 '−' 기호) */
export const fmt = (v: number) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);

/** 마지막 글자에 받침이 있는지 (숫자·영문은 읽는 소리 기준) */
export const jong = (s: string) => {
  const ch = String(s).trim().slice(-1);
  const c = ch.charCodeAt(0);
  if (c >= 0xac00 && c <= 0xd7a3) return (c - 0xac00) % 28 !== 0;
  if (/[0-9]/.test(ch)) return '013678'.includes(ch);
  return /[lmn]/i.test(ch);
};
/** 받침이 있으면 a, 없으면 b. 예: josa('겐지', '과', '와') → '와' */
export const josa = (s: string, a: string, b: string) => (jong(s) ? a : b);

const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
/** 한글을 초성으로 바꿈. 예: '정크랫' → 'ㅈㅋㄹ' */
export const cho = (s: string) =>
  [...s]
    .map(ch => {
      const c = ch.charCodeAt(0) - 0xac00;
      return c >= 0 && c < 11172 ? CHO[Math.floor(c / 588)] : ch;
    })
    .join('');
