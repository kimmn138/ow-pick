// 진입점: 데이터를 받고, 저장된 상태를 되살리고, 첫 화면을 그립니다.
// 첫 화면은 등급·통계 데이터만으로 그리고, 나무위키 본문 파일은 나중에 받습니다(data/texts.ts).
import { applyStats, bindEvents, loadSaved, render } from './app.ts';
import { ctx } from './ctx.ts';
import { EXAMPLE, norm } from './core/state.ts';
import { normTiers } from './core/stats.ts';
import { loadBase, loadStats } from './data/load.ts';
import { setTextListener } from './data/texts.ts';
import type { RankTier, TierStats } from './types.ts';
import { $, esc, toast } from './ui/dom.ts';
import { refreshBodies } from './ui/panel.ts';
import { renderStamp } from './ui/stamp.ts';
import { initTierBox } from './ui/tier.ts';
import { renderWeights } from './ui/weights.ts';

/** 저장된 티어의 통계. 받지 못하면 '전체 유저'로 (저장된 티어 파일이 없어졌을 때 등) */
async function firstStats(saved: RankTier[]): Promise<{ tiers: RankTier[]; stats: TierStats[]; fellBack: boolean }> {
  try {
    return { tiers: saved, stats: await Promise.all(saved.map(loadStats)), fellBack: false };
  } catch (err) {
    if (saved.length === 1 && saved[0] === 'All') throw err;
    return { tiers: ['All'], stats: [await loadStats('All')], fellBack: true };
  }
}

async function boot(): Promise<void> {
  initTierBox();
  bindEvents();
  setTextListener(refreshBodies);
  const saved = loadSaved();
  let base;
  let first;
  try {
    [base, first] = await Promise.all([loadBase(), firstStats(normTiers((saved as { tiers?: unknown } | null)?.tiers))]);
  } catch (err) {
    $('#focus').innerHTML = `<p class="empty">데이터를 불러오지 못했습니다. 새로고침해 주세요. (${esc((err as Error).message)})</p>`;
    return;
  }
  ctx.meta = base.meta;
  ctx.base = { heroes: base.heroes, maps: base.maps };
  applyStats(first.tiers, first.stats);
  const maps = base.maps;
  const modes = [...new Set(maps.map(m => m.mode))];
  $('#mapSel').innerHTML =
    '<option value="">맵 선택 안 함</option>' +
    modes
      .map(
        md =>
          `<optgroup label="${esc(md)}">${maps
            .filter(m => m.mode === md)
            .map(m => `<option value="${esc(m.id)}">${esc(m.name)}</option>`)
            .join('')}</optgroup>`,
      )
      .join('');
  ctx.S = norm(saved || structuredClone(EXAMPLE), ctx.d);
  ctx.S.tiers = [...ctx.statsTiers];
  renderStamp();
  renderWeights();
  render();
  ctx.ready = true;
  if (first.fellBack) toast('고른 티어의 통계를 불러오지 못해 전체 유저로 보여 줘요');
}

void boot();
