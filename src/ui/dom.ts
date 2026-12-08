// DOM 도우미와 여러 화면 조각이 함께 쓰는 마크업
import { ctx } from '../ctx.ts';
import { esc } from '../core/html.ts';
import { reasons } from '../core/reasons.ts';
import type { Eval, HeroId } from '../types.ts';

export { esc };

export const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
export const $$ = <T extends HTMLElement = HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];

/** 직접 그린 역할 아이콘 (index.html의 SVG symbol) */
export const icon = (r: string) => `<svg class="ri" aria-hidden="true"><use href="#r-${r}"/></svg>`;

/** 영웅 이름 (이스케이프됨) */
export const nm = (id: HeroId) => esc(ctx.d.by[id].name);
export const names = (ids: HeroId[]) => ids.map(nm).join(', ');
export const lastName = (ids: HeroId[]) => ctx.d.by[ids[ids.length - 1]].name;

/** 시작 픽의 예상 상대 픽률을 낸 곳 (이스케이프 전). 고른 맵, 맵을 고르지 않았으면 이번 시즌.
 *  at = '남극 반도에서' / '이번 시즌에' */
export function fieldPlace(): { name: string; at: string } {
  const m = ctx.d.mapBy[ctx.S.map];
  return m ? { name: m.name, at: `${m.name}에서` } : { name: '이번 시즌', at: '이번 시즌에' };
}

export const chipsHTML = (r: Eval, n: number) =>
  reasons(ctx.d, r)
    .slice(0, n)
    .map(([c, t]) => `<span class="chip ${c}">${esc(t)}</span>`)
    .join('');

/** 등급 배지. 예: 시즌 S */
export const tierB = (lab: string, t: string) => `<span class="tier t-${esc(t)}">${lab}<i>${esc(t)}</i></span>`;

let toastT = 0;
/** 화면 아래 알림. ms = 보이는 시간 (긴 문장은 길게) */
export function toast(t: string, ms = 1800): void {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => el.classList.remove('on'), ms);
}

/** 넓은 화면(보드 옆에 운영법 패널)인지. styles.css의 1180px 기준과 같음 */
export const wide = () => window.matchMedia?.('(min-width:1180px)').matches ?? true;
