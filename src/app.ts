// 상태 바꾸기, 다시 그리기, 이벤트 연결. 프로토타입 스크립트의 state·copy·events 부분입니다.
import { type Team, ctx } from './ctx.ts';
import { computeRanking, focusRow, indexData } from './core/score.ts';
import { DEF_W, EXAMPLE, KEY, norm, remapAllies, summary } from './core/state.ts';
import { withStats } from './core/stats.ts';
import type { HeroId, RankTier, Role, Side, TierStats, WeightKey } from './types.ts';
import { renderBoard } from './ui/board.ts';
import { $, toast } from './ui/dom.ts';
import { renderList } from './ui/list.ts';
import { renderPanel } from './ui/panel.ts';
import { closePicker, openPicker, pickerList } from './ui/picker.ts';
import { renderWeights } from './ui/weights.ts';

export function save(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(ctx.S));
  } catch {
    // 저장이 막힌 브라우저에서는 저장 없이 씀
  }
}

export function loadSaved(): unknown {
  try {
    const t = localStorage.getItem(KEY);
    return t ? JSON.parse(t) : null;
  } catch {
    return null;
  }
}

/** 고른 티어의 통계를 기본 데이터에 붙여 점수 계산용 데이터로 */
export function applyStats(tiers: RankTier[], list: TierStats[]): void {
  const merged = withStats(ctx.base.heroes, ctx.base.maps, list[0]);
  ctx.d = indexData(merged.heroes, merged.maps);
  ctx.statsTiers = tiers;
}

export function render(): void {
  const { ranking, visible } = computeRanking(ctx.d, ctx.S);
  ctx.ranking = ranking;
  ctx.visible = visible;
  const f = focusRow(visible, ctx.S.sel);
  ctx.focus = f;
  renderBoard(f);
  renderList(f);
  renderPanel(f);
  $<HTMLButtonElement>('#undo').disabled = !ctx.hist.length;
}

/** 되돌리기 기록을 남기고 상태를 바꾼 뒤 저장하고 다시 그림. 조합을 바꾸면 예시 조합 안내를 숨김 */
export function mutate(fn: () => void, keepExample = false): void {
  ctx.hist.push(JSON.stringify(ctx.S));
  if (ctx.hist.length > 40) ctx.hist.shift();
  fn();
  if (!keepExample) ctx.S.example = false;
  save();
  render();
}

function choose(id: HeroId): void {
  const p = ctx.pick;
  if (!p) return;
  mutate(() => {
    const S = ctx.S;
    if (p.team === 'bans') {
      if (!S.bans.includes(id)) S.bans.push(id);
      S.allies = S.allies.map(a => (a === id ? null : a));
      S.enemies = S.enemies.map(a => (a === id ? null : a));
    } else S[p.team][p.i] = id;
  });
  closePicker();
}

async function copySummary(): Promise<void> {
  const t = summary(ctx.S, ctx.d, ctx.visible);
  try {
    await navigator.clipboard.writeText(t);
    toast('조합을 복사했어요');
  } catch {
    const ta = $<HTMLTextAreaElement>('#cpy');
    ta.value = t;
    ta.select();
    try {
      document.execCommand('copy');
      toast('조합을 복사했어요');
    } catch {
      toast('복사가 막혀 있어요');
    }
  }
}

export function bindEvents(): void {
  document.addEventListener('click', e => {
    const b = (e.target as Element | null)?.closest?.('button');
    if (!b || !ctx.ready) return;
    const ds = b.dataset;
    if (ds.team) {
      openPicker(ds.team as Team, +ds.i!);
      return;
    }
    if (ds.rm) {
      const t = ds.rm as 'allies' | 'enemies';
      const i = +ds.i!;
      mutate(() => {
        ctx.S[t][i] = null;
      });
      return;
    }
    if (ds.unban) {
      const id = ds.unban;
      mutate(() => {
        ctx.S.bans = ctx.S.bans.filter(x => x !== id);
      });
      return;
    }
    if (b.id === 'addBan') {
      openPicker('bans', 0);
      return;
    }
    if (ds.side && !b.disabled) {
      const v = ds.side as Side;
      if (v !== ctx.S.side)
        mutate(() => {
          ctx.S.side = v;
        });
      return;
    }
    if (ds.role) {
      const v = ds.role as Role;
      if (v !== ctx.S.role)
        mutate(() => {
          ctx.S.role = v;
          ctx.S.sel = null;
          remapAllies(ctx.S, ctx.d, v);
          ctx.showAll = false;
        });
      return;
    }
    if (ds.pick) {
      ctx.S.sel = ds.pick;
      save();
      render();
      if (window.innerWidth < 900) $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    if (ds.star) {
      const id = ds.star;
      mutate(() => {
        ctx.S.pool = ctx.S.pool.includes(id) ? ctx.S.pool.filter(x => x !== id) : [...ctx.S.pool, id];
      }, true);
      return;
    }
    if (ds.hero) {
      choose(ds.hero);
      return;
    }
    if (ds.r && ctx.pick) {
      ctx.pick.role = ds.r as Role | 'all';
      pickerList();
      return;
    }
    switch (b.id) {
      case 'goPanel':
        $('#panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
        break;
      case 'more':
        ctx.showAll = !ctx.showAll;
        render();
        break;
      case 'undo':
        if (ctx.hist.length) {
          ctx.S = norm(JSON.parse(ctx.hist.pop()!), ctx.d);
          save();
          render();
          renderWeights();
        }
        break;
      case 'ex':
        mutate(() => {
          const { pool, poolOnly, weights, tiers } = ctx.S;
          ctx.S = norm({ ...structuredClone(EXAMPLE), pool, poolOnly, weights, tiers }, ctx.d);
          remapAllies(ctx.S, ctx.d, ctx.S.role);
        }, true);
        renderWeights();
        break;
      case 'clr':
        mutate(() => {
          ctx.S.enemies = [null, null, null, null, null];
          ctx.S.allies = [null, null, null, null];
          ctx.S.bans = [];
          ctx.S.sel = null;
        });
        break;
      case 'copy':
        void copySummary();
        break;
      case 'wReset':
        mutate(() => {
          ctx.S.weights = { ...DEF_W };
        }, true);
        renderWeights();
        break;
      case 'pkX':
        closePicker();
        break;
      case 'pkClear':
        if (ctx.pick && ctx.pick.team !== 'bans') {
          const p = { team: ctx.pick.team, i: ctx.pick.i };
          mutate(() => {
            ctx.S[p.team][p.i] = null;
          });
          closePicker();
        }
        break;
    }
  });
  $('#mapSel').addEventListener('change', e => {
    const v = (e.target as HTMLSelectElement).value;
    mutate(() => {
      ctx.S.map = v;
    });
  });
  $('#poolOnly').addEventListener('change', e => {
    const v = (e.target as HTMLInputElement).checked;
    mutate(() => {
      ctx.S.poolOnly = v;
      ctx.S.sel = null;
    }, true);
  });
  $('#wbox').addEventListener('input', e => {
    const t = e.target as HTMLInputElement;
    const k = t.dataset.w as WeightKey | undefined;
    if (!k) return;
    ctx.S.weights[k] = +t.value;
    $('#o-' + k).textContent = t.value;
    save();
    render();
  });
  $('#pkQ').addEventListener('input', pickerList);
  $('#pkQ').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const first = document.querySelector<HTMLElement>('#pkG .hb:not(:disabled)');
      if (first) choose(first.dataset.hero!);
    }
  });
  $('#pk').addEventListener('close', () => {
    if (ctx.pick) {
      const back = ctx.pick.back;
      ctx.pick = null;
      if (back instanceof HTMLElement && back.isConnected) back.focus();
    }
  });
  $('#pk').addEventListener('click', e => {
    if (e.target === $('#pk')) closePicker();
  });
}
