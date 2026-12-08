// HTML 이스케이프. 외부에서 온 글자(이름, 본문, 각주, 메모)는 모두 이것을 거친 뒤 마크업에 넣습니다.
const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ESC[c]);
