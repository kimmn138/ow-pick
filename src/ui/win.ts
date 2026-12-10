// 예상 승률 표시 (PLAN 22장): 내 카드, 추천 목록 줄, 파티 조합, 운영법 패널, 작은 창이 씁니다.
// 계산은 core/win.ts이고, 상대 팀 쪽 준비물(ctx.win)은 app.ts render가 다시 그릴 때마다 만듭니다.
import { ctx } from '../ctx.ts';
import { f1, fmt } from '../core/ko.ts';
import { type WinChance, teamOf, winChance, winShares } from '../core/win.ts';
import type { HeroId } from '../types.ts';
import { esc, fieldPlace } from './dom.ts';

/** 나 = me이고 우리 팀 슬롯을 swap대로 바꿨을 때의 예상 승률. 데이터를 받기 전이면 null */
export function winFor(me: HeroId | null, swap?: ReadonlyMap<number, HeroId>): WinChance | null {
  return ctx.win ? winChance(ctx.win, teamOf(ctx.S.allies, me, swap)) : null;
}

/** 예상 승률(%), 정수 */
export const pct = (w: WinChance) => Math.round(100 * w.p);

/** 목록 줄에 붙이는 예상 승률 */
export const wcHTML = (w: WinChance | null) => (w ? `<span class="wcp">예상 승률 <b>${pct(w)}%</b></span>` : '');

/** 화면 읽기 프로그램이 읽을 문구. 예: ', 예상 승률 53%' */
export const wcLabel = (w: WinChance | null) => (w ? `, 예상 승률 ${pct(w)}%` : '');

/** 항목 한 줄: 운영법 패널의 점수 분해와 같은 모양. 막대는 ±10%p가 끝 */
function rowHTML(lab: string, v: number, note: string): string {
  const r = Math.round(v * 10) / 10;
  return `<div class="brow"><span>${lab}</span><span class="dv"><i class="ng" style="width:${r < 0 ? Math.min(100, -r * 10) : 0}%"></i><i class="ps" style="width:${r > 0 ? Math.min(100, r * 10) : 0}%"></i></span><b>${fmt(r)}%p</b><small>${note}</small></div>`;
}

/** 운영법 패널의 예상 승률: 숫자, 영웅 승률 · 상성 · 시너지가 50%에서 몇 %p씩 바꿨는지, 계산 방법 */
export function winBlockHTML(w: WinChance): string {
  const sh = winShares(w);
  const where = ctx.d.mapBy[ctx.S.map] ? '이 맵' : '시즌';
  const filled = w.filled.us + w.filled.them;
  return (
    `<div class="wcx"><p class="wch"><b>${pct(w)}%</b><small>50%에서 시작해 세 가지를 더한 추정치</small></p>` +
    rowHTML('영웅 승률', sh.heroes, `우리 팀 평균 ${f1(w.avg.us)}% · 상대 팀 평균 ${f1(w.avg.them)}% (${where} 승률)`) +
    rowHTML('상성', sh.counter, `우리 5명과 상대 5명, 25쌍의 상성 합 ${fmt(w.raw.counter)}`) +
    rowHTML('시너지', sh.syn, `팀 안 궁합 합 우리 ${fmt(w.raw.synUs)} · 상대 ${fmt(w.raw.synThem)}`) +
    `<p class="fine">${filled ? `빈 칸(우리 ${w.filled.us}칸 · 상대 ${w.filled.them}칸)은 ${esc(fieldPlace().at)} 그 역할로 자주 나오는 영웅으로 채웠어요. ` : ''}` +
    '영웅 승률은 OW ATHENA 통계이고 픽률이 낮아 표본이 적으면 시즌 승률 · 50% 쪽으로 당겨 써요. 상성 · 시너지 효과의 크기는 경기 기록으로 잰 값이 아니라 가정한 값이에요. 추천 점수와 따로 계산해서 순서가 다를 수 있어요.</p></div>'
  );
}
