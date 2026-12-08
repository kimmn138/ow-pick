// 상태 바꾸기, 다시 그리기, 이벤트 연결. 프로토타입 스크립트의 state·copy·events 부분입니다.
// 역할을 바꿀 때 겹치는 우리 팀 영웅을 빼고 알리는 부분은 PLAN 16장입니다.
import { type Team, ctx } from './ctx.ts';
import { ROLE, josa } from './core/ko.ts';
import { partyCombos } from './core/party.ts';
import { computeRanking, focusRow, indexData } from './core/score.ts';
import { DEF_W, EXAMPLE, KEY, type RoleChange, changeRole, norm, normParty, summary } from './core/state.ts';
import { mergeTiers, sameTiers, toggleTier, withStats } from './core/stats.ts';
import { loadStats } from './data/load.ts';
import type { HeroId, RankTier, Role, Side, TierStats, WeightKey } from './types.ts';
import { renderBoard } from './ui/board.ts';
import { renderCombos } from './ui/combo.ts';
import { $, toast } from './ui/dom.ts';
import { renderList } from './ui/list.ts';
import { renderPanel, toggleBody } from './ui/panel.ts';
import { closePicker, openPicker, pickerList } from './ui/picker.ts';
import { renderStamp } from './ui/stamp.ts';
import { closeTierBox, renderTierBox } from './ui/tier.ts';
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

/** 고른 티어의 통계(여러 개면 합친 것)를 기본 데이터에 붙여 점수 계산용 데이터로 */
export function applyStats(tiers: RankTier[], list: TierStats[]): void {
  const merged = withStats(ctx.base.heroes, ctx.base.maps, mergeTiers(list));
  ctx.d = indexData(merged.heroes, merged.maps);
  ctx.statsTiers = [...tiers];
}

let statsReq = 0;

/** 상태의 티어와 화면에 반영된 티어가 다르면 통계를 받아 다시 그림.
 *  받는 동안은 이전 결과를 그대로 보여 주고, 그사이 티어를 또 바꾸면 마지막 것만 반영.
 *  받지 못하면 반영된 티어로 되돌림 */
export async function syncStats(): Promise<void> {
  const req = ++statsReq;
  const want = [...ctx.S.tiers];
  if (sameTiers(want, ctx.statsTiers)) return;
  try {
    const list = await Promise.all(want.map(loadStats));
    if (req !== statsReq) return;
    applyStats(want, list);
    renderStamp();
    render();
  } catch {
    if (req !== statsReq) return;
    ctx.S.tiers = [...ctx.statsTiers];
    // 되돌린 상태가 바로 전 기록과 같으면 그 기록은 지움 (되돌리기를 눌러도 바뀌는 게 없으므로)
    if (ctx.hist.at(-1) === JSON.stringify(ctx.S)) ctx.hist.pop();
    save();
    render();
    toast('통계를 불러오지 못했어요');
  }
}

export function render(): void {
  const { ranking, visible, field } = computeRanking(ctx.d, ctx.S);
  ctx.ranking = ranking;
  ctx.visible = visible;
  ctx.field = field;
  ctx.party = partyCombos(ctx.d, ctx.S);
  const f = focusRow(visible, ctx.S.sel);
  ctx.focus = f;
  renderBoard(f);
  renderCombos();
  renderList(f);
  renderPanel(f);
  renderTierBox();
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

/** 역할을 바꾼 뒤 알림: 뺀 영웅과 다시 넣은 영웅 */
function roleNote(r: RoleChange, role: Role): string {
  const parts: string[] = [];
  const name = (id: HeroId) => ctx.d.by[id].name;
  for (const id of r.out) parts.push(`${name(id)}${josa(name(id), '은', '는')} 내가 ${ROLE[role]}${josa(ROLE[role], '을', '를')} 맡아서 우리 팀에서 뺐어요.`);
  for (const id of r.back) parts.push(`${name(id)}${josa(name(id), '을', '를')} 다시 넣었어요.`);
  if (r.out.length && !r.back.length) parts.push('역할을 되돌리면 다시 넣어요.');
  return parts.join(' ');
}

async function copySummary(): Promise<void> {
  const t = summary(ctx.S, ctx.d, ctx.visible, ctx.statsTiers, ctx.party?.combos[0] ?? null);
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
    if (ds.rd) {
      toggleBody(ds.rd);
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
    if (ds.party) {
      const i = +ds.party;
      mutate(() => {
        const S = ctx.S;
        S.party = S.party.includes(i) ? S.party.filter(x => x !== i) : normParty([...S.party, i]);
      }, true);
      // 다시 그리면 버튼이 새로 만들어지므로 키보드 포커스를 같은 버튼으로
      document.querySelector<HTMLElement>(`[data-party="${i}"]`)?.focus();
      return;
    }
    if (ds.combo) {
      const c = ctx.party?.combos[+ds.combo];
      if (!c) return;
      // 파티원 슬롯에 조합의 영웅을 넣고 내 픽은 조합의 내 영웅으로
      mutate(() => {
        for (const p of c.picks) if (p.slot !== null) ctx.S.allies[p.slot] = p.ev.id;
        ctx.S.sel = c.picks[0].ev.id;
      });
      document.querySelector<HTMLElement>(`[data-combo="${ds.combo}"]`)?.focus();
      toast('조합을 적용했어요');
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
      if (v === ctx.S.role) return;
      let r: RoleChange = { out: [], back: [], bench: ctx.bench };
      mutate(() => {
        r = changeRole(ctx.S, ctx.d, v, ctx.bench);
        ctx.S.sel = null;
        ctx.showAll = false;
      });
      ctx.bench = r.bench;
      const note = roleNote(r, v);
      if (note) toast(note, 4500);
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
          ctx.bench = [];
          save();
          render();
          renderWeights();
          void syncStats();
        }
        break;
      case 'ex':
        mutate(() => {
          const { pool, poolOnly, weights, tiers } = ctx.S;
          ctx.S = norm({ ...structuredClone(EXAMPLE), pool, poolOnly, weights, tiers }, ctx.d);
          ctx.bench = [];
        }, true);
        renderWeights();
        break;
      case 'clr':
        mutate(() => {
          ctx.S.enemies = [null, null, null, null, null];
          ctx.S.allies = [null, null, null, null];
          ctx.S.bans = [];
          ctx.S.sel = null;
          ctx.bench = [];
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
  $('#tierSet').addEventListener('change', e => {
    const next = toggleTier(ctx.S.tiers, (e.target as HTMLInputElement).value as RankTier);
    // 준비 전이거나 바뀌는 게 없으면(예: '전체 유저'만 고른 채 그것을 끔) 체크 표시만 상태대로 되돌림
    if (!ctx.ready || sameTiers(next, ctx.S.tiers)) {
      renderTierBox();
      return;
    }
    mutate(() => {
      ctx.S.tiers = next;
    }, true);
    void syncStats();
  });
  $('#tsel').addEventListener('keydown', e => {
    if (e.key === 'Escape') closeTierBox(true);
  });
  document.addEventListener('click', e => {
    if (!$('#tsel').contains(e.target as Node)) closeTierBox();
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
