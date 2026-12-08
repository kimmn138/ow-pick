// 티어 선택 상자. 선택 규칙은 OW ATHENA와 같습니다(core/stats.ts toggleTier).
// 랭크 엠블럼은 블리자드 이미지라서 쓰지 않고 글자와 체크 상자만 씁니다.
import { ctx } from '../ctx.ts';
import { RANK_TIERS, TIER_LABEL, sameTiers, tierLabel } from '../core/stats.ts';
import type { RankTier } from '../types.ts';
import { $, $$ } from './dom.ts';

/** 체크 상자 목록을 만듦 (한 번) */
export function initTierBox(): void {
  $('#tierSet').innerHTML = RANK_TIERS.map(t => `<label><input type="checkbox" name="tier" value="${t}"> ${TIER_LABEL[t]}</label>`).join('');
}

/** 고른 티어 표시. 고른 티어의 통계가 아직 반영되지 않았으면(받는 중) '통계 불러오는 중…' */
export function renderTierBox(): void {
  const busy = !sameTiers(ctx.S.tiers, ctx.statsTiers);
  const box = $('#tsel');
  box.classList.toggle('busy', busy);
  box.setAttribute('aria-busy', String(busy));
  $('#tierSum').textContent = busy ? '통계 불러오는 중…' : tierLabel(ctx.S.tiers);
  for (const el of $$<HTMLInputElement>('#tierSet input')) el.checked = ctx.S.tiers.includes(el.value as RankTier);
}

/** 상자 닫기 (Esc나 바깥 클릭) */
export function closeTierBox(focusSummary = false): void {
  const box = $<HTMLDetailsElement>('#tsel');
  if (!box.open) return;
  box.open = false;
  if (focusSummary) $('#tierSum').focus();
}
