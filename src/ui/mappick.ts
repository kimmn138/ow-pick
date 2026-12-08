// 맵 선택 창: 모드별로 맵 이미지(없으면 직접 그린 풍경, ui/art.ts)와 이름. 고르면 app.ts가 상태를 바꿉니다.
import { ctx } from '../ctx.ts';
import { mapThumb } from './art.ts';
import { $, $$, esc } from './dom.ts';

/** 맵 목록을 만듦 (데이터를 받은 뒤 한 번) */
export function initMapPicker(): void {
  const maps = ctx.base.maps;
  const modes = [...new Set(maps.map(m => m.mode))];
  $('#mpG').innerHTML =
    '<button class="mpc none" data-map="">맵 선택 안 함</button>' +
    modes
      .map(
        md =>
          `<section><h4>${esc(md)}</h4><div class="mpl">${maps
            .filter(m => m.mode === md)
            .map(m => `<button class="mpc" data-map="${esc(m.id)}"><span class="mth">${mapThumb(m)}</span>${esc(m.name)}</button>`)
            .join('')}</div></section>`,
      )
      .join('');
}

export function openMapPicker(): void {
  for (const b of $$<HTMLButtonElement>('#mpG [data-map]')) b.setAttribute('aria-pressed', String(b.dataset.map === ctx.S.map));
  const dlg = $<HTMLDialogElement>('#mp');
  if (dlg.showModal) dlg.showModal();
  else dlg.setAttribute('open', '');
  (document.querySelector<HTMLElement>('#mpG [aria-pressed="true"]') ?? $('#mpG [data-map]')).focus();
}

export function closeMapPicker(): void {
  const dlg = $<HTMLDialogElement>('#mp');
  if (dlg.open) {
    if (dlg.close) dlg.close();
    else dlg.removeAttribute('open');
  }
}
