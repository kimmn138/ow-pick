// 가중치 슬라이더
import { ctx } from '../ctx.ts';
import { W_LABEL } from '../core/ko.ts';
import { DEF_W } from '../core/state.ts';
import type { WeightKey } from '../types.ts';
import { $ } from './dom.ts';

export function renderWeights(): void {
  const w = ctx.S.weights;
  $('#wbox').innerHTML = (Object.keys(DEF_W) as WeightKey[])
    .map(
      k =>
        `<div class="w"><label for="w-${k}">${W_LABEL[k]}</label><input type="range" id="w-${k}" data-w="${k}" min="0" max="100" step="5" value="${w[k]}"><output id="o-${k}">${w[k]}</output></div>`,
    )
    .join('');
}
