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

export const chipsHTML = (r: Eval, n: number) =>
  reasons(ctx.d, r)
    .slice(0, n)
    .map(([c, t]) => `<span class="chip ${c}">${esc(t)}</span>`)
    .join('');

/** 등급 배지. 예: 시즌 S */
export const tierB = (lab: string, t: string) => `<span class="tier t-${esc(t)}">${lab}<i>${esc(t)}</i></span>`;

let toastT = 0;
export function toast(t: string): void {
  const el = $('#toast');
  el.textContent = t;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = window.setTimeout(() => el.classList.remove('on'), 1800);
}
