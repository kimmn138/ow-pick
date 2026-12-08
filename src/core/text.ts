// 나무위키 본문 나누기: 문단(\n)과 각주 표시({{fn:N}}, 0부터). 화면 마크업은 ui/body.ts가 만듭니다.
import type { TextEntry } from '../types.ts';

/** 문단 하나 = 글자 조각(string)과 각주 번호(number, 0부터)의 목록 */
export type Para = (string | number)[];

export function parseBody(e: TextEntry): { paras: Para[]; notes: string[] } {
  const notes = e.n ?? [];
  const paras = e.b
    .split('\n')
    .map(line =>
      line
        .split(/\{\{fn:(\d+)\}\}/)
        .map((s, i): string | number => (i % 2 ? Number(s) : s))
        // 빈 조각과 각주 목록에 없는 번호는 버림 (검증을 통과한 데이터에는 없음)
        .filter(s => (typeof s === 'string' ? s !== '' : s < notes.length)),
    )
    .filter(p => p.some(s => typeof s === 'string' && s.trim() !== ''));
  return { paras, notes };
}
