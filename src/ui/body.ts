// 상대법·궁합 본문 블록. 본문 글자는 모두 이스케이프하고, 각주 표시만 <sup>으로 바꿉니다.
// DOM을 쓰지 않는 문자열 함수라서 테스트에서 바로 부릅니다.
import { esc } from '../core/html.ts';
import { parseBody } from '../core/text.ts';
import type { TextEntry } from '../types.ts';

const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/2.0/kr/';

/** 본문 하나 → 문단들과 각주 목록. 각주 표시 [n]은 목록의 n번째 */
export function entryHTML(e: TextEntry): string {
  const { paras, notes } = parseBody(e);
  const ps = paras.map(p => `<p>${p.map(s => (typeof s === 'number' ? `<sup class="fnr">[${s + 1}]</sup>` : esc(s))).join('')}</p>`).join('');
  return ps + (notes.length ? `<ol class="fns">${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ol>` : '');
}

/** 본문을 보여 줄 문서 하나: 이 영웅 문서가 상대(또는 아군)에 대해 쓴 본문 */
export interface DocPart {
  name: string;
  page: string;
  entry: TextEntry | undefined;
}

/** 두 문서(미러전이면 하나)의 본문과 출처 줄 */
export function pairHTML(docs: DocPart[]): string {
  if (docs.every(d => !d.entry)) return '<p class="fine">나무위키에 이 조합의 본문이 없어요.</p>';
  const parts = docs.map(d => `<h4>${esc(d.name)} 문서</h4>${d.entry ? entryHTML(d.entry) : '<p class="fine">이 문서에는 본문이 없어요.</p>'}`).join('');
  const pages = docs.map(d => `<a href="${esc(d.page)}">${esc(d.name)}</a>`).join(' · ');
  return `${parts}<p class="src">출처: 나무위키 ${pages} 문서 (<a href="${LICENSE_URL}">CC BY-NC-SA 2.0 KR</a>)</p>`;
}
