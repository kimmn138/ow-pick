// 상태 바꾸기, 다시 그리기, 이벤트 연결. 프로토타입 스크립트의 state·copy·events 부분입니다.
// 내 카드를 누르면 열리는 추천 목록과 맵 선택 창, 역할을 바꿀 때의 알림은 PLAN 16장입니다.
// 휴대폰 빠른 입력(PLAN 27장)은 작은 창과 같은 일(QUICK)을 맡기고, 이 탭 안의 화면 전체 창으로 엽니다.
import { type Team, ctx } from './ctx.ts';
import { ROLE, josa } from './core/ko.ts';
import { partyCombos, soloRankings } from './core/party.ts';
import { computeRanking, focusRow, indexData } from './core/score.ts';
import { applyPlan, clearTeams, planHero } from './core/quick.ts';
import { DEF_W, EXAMPLE, KEY, type RoleChange, changeRole, noMate, norm, normParty, summary } from './core/state.ts';
import { mergeTiers, sameTiers, toggleTier, withStats } from './core/stats.ts';
import { winPrep } from './core/win.ts';
import { loadStats } from './data/load.ts';
import type { HeroId, RankTier, Role, Side, TierStats, WeightKey } from './types.ts';
import { adviseBans } from './ui/banrec.ts';
import { renderBoard, syncMeBtn } from './ui/board.ts';
import { renderCombos } from './ui/combo.ts';
import { $, toast, wide } from './ui/dom.ts';
import { renderList } from './ui/list.ts';
import { closeMapPicker, openMapPicker } from './ui/mappick.ts';
import { renderPanel, toggleBody } from './ui/panel.ts';
import { initPhone, openPhone, phoneOpen, renderPhone } from './ui/phone.ts';
import { closePicker, openPicker, pickerList } from './ui/picker.ts';
import { type QuickActions, openQuick, renderQuick } from './ui/quick.ts';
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
  ctx.win = winPrep(ctx.d, ctx.S);
  ctx.party = partyCombos(ctx.d, ctx.S);
  const f = focusRow(visible, ctx.S.sel);
  ctx.focus = f;
  // 밴 추천 (PLAN 24장): 나는 내 카드의 영웅
  ctx.banRecs = adviseBans(f?.id ?? null);
  // 파티원 혼자 바꿀 때: 나는 내 카드의 영웅 그대로
  ctx.solos = soloRankings(ctx.d, ctx.S, f?.id ?? null);
  if (ctx.soloTab !== null && !ctx.S.party.includes(ctx.soloTab)) ctx.soloTab = null;
  renderBoard(f);
  renderCombos();
  renderList(f);
  renderPanel(f);
  renderTierBox();
  $<HTMLButtonElement>('#undo').disabled = !ctx.hist.length;
  renderQuick();
  renderPhone();
}

/** 운영법 패널 높이: 처음 화면에서 패널 아래 끝이 창 안에 들어오게 패널 위치를 잼 (styles.css의 --ptop) */
export function measure(): void {
  const g = document.querySelector('.mgrid');
  if (g) document.documentElement.style.setProperty('--ptop', `${Math.round(g.getBoundingClientRect().top + window.scrollY)}px`);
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

/** 되돌리기. 되돌릴 것이 없으면 false */
export function undo(): boolean {
  if (!ctx.hist.length) return false;
  ctx.S = norm(JSON.parse(ctx.hist.pop()!), ctx.d);
  ctx.bench = [];
  save();
  render();
  renderWeights();
  void syncStats();
  return true;
}

/** 내 역할을 바꾸고 알림 문구를 돌려줌 (뺀 영웅 · 다시 넣은 영웅이 없으면 빈 문자열) */
export function setRole(v: Role): string {
  if (v === ctx.S.role) return '';
  let r: RoleChange = { out: [], back: [], bench: ctx.bench };
  mutate(() => {
    r = changeRole(ctx.S, ctx.d, v, ctx.bench);
    ctx.S.sel = null;
    ctx.showAll = false;
    // 파티원의 슬롯 번호가 바뀔 수 있어서 '혼자 바꿀 때'는 나로
    ctx.soloTab = null;
  });
  ctx.bench = r.bench;
  return roleNote(r, v);
}

/** 순위의 영웅을 내 픽으로 봄 (되돌리기 기록 없이) */
function select(id: HeroId): void {
  ctx.S.sel = id;
  save();
  render();
}

/** 작은 창(ui/quick.ts)과 휴대폰 빠른 입력(ui/phone.ts)이 이 탭에 맡기는 일 */
const QUICK: QuickActions = { mutate: fn => mutate(fn), undo, setRole, select };

/** 데이터를 받고 첫 화면을 그린 뒤 (main.ts): 휴대폰 빠른 입력 준비. 주소가 #quick이면 바로 엶 */
export function startPhone(): void {
  initPhone(QUICK);
}

/** 다시 그리면 버튼이 새로 만들어지므로 키보드 포커스를 같은 버튼으로 */
const refocus = (sel: string) => document.querySelector<HTMLElement>(sel)?.focus();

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

// ── 추천 목록 (내 카드를 누르면 열림) ───────────────────────

/** 추천 목록 열기. at = 처음 보일 곳: 'list' 내 순위의 고른 줄, 'combos' 파티 조합, 'solo' 혼자 바꿀 때(고른 사람 버튼으로 포커스).
 *  focusList = 키보드로 열었으면 고른 줄로 포커스 */
function openSheet(focusList: boolean, at: 'list' | 'combos' | 'solo' = 'list'): void {
  ctx.rkOpen = true;
  $('#rk').hidden = false;
  syncMeBtn();
  const body = $('#rkb');
  const sel = document.querySelector<HTMLElement>('#rank .row.sel .rb') ?? document.querySelector<HTMLElement>('#rank .rb');
  if (at === 'solo') body.scrollTop = Math.max(0, $('#solo').offsetTop - body.offsetTop - 8);
  else if (at === 'combos' || !sel) body.scrollTop = 0;
  else body.scrollTop = Math.max(0, sel.offsetTop - body.offsetTop - 60);
  if (at === 'combos') refocus('#cList .cap');
  else if (at === 'solo') refocus('#soloSeg [aria-pressed="true"]');
  else if (focusList && sel) sel.focus();
}

function closeSheet(returnFocus: boolean): void {
  if (!ctx.rkOpen) return;
  ctx.rkOpen = false;
  $('#rk').hidden = true;
  syncMeBtn();
  if (returnFocus) refocus('#meBtn');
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
      // 파티원 표시를 켜고 끔. 끄면 그 파티원의 주력 영웅도 지움(PLAN 25장, 되돌리기로 살릴 수 있음)
      const i = +ds.party;
      const lost = ctx.S.party.includes(i) ? ctx.S.mates[i].pool.length : 0;
      mutate(() => {
        const S = ctx.S;
        S.party = S.party.includes(i) ? S.party.filter(x => x !== i) : normParty([...S.party, i]);
        S.mates[i] = noMate();
      }, true);
      refocus(`[data-party="${i}"]`);
      if (lost) toast(`파티원 표시를 풀어서 그 파티원의 주력 영웅 ${lost}명도 지웠어요. 되돌리기로 살릴 수 있어요`, 4500);
      return;
    }
    if (ds.combo) {
      const c = ctx.party?.combos[+ds.combo];
      if (!c) return;
      // 파티원 슬롯에 조합의 영웅을 넣고 내 픽은 조합의 내 영웅으로. 목록을 닫아 바뀐 보드를 보여 줌
      mutate(() => {
        for (const p of c.picks) if (p.slot !== null) ctx.S.allies[p.slot] = p.ev.id;
        ctx.S.sel = c.picks[0].ev.id;
      });
      closeSheet(true);
      toast('조합을 적용했어요');
      return;
    }
    if (ds.solo !== undefined) {
      // 혼자 바꿀 때: 나 · 파티원 중 누구의 순위를 볼지
      ctx.soloTab = ds.solo === 'me' ? null : +ds.solo;
      ctx.showAll = false;
      renderList(ctx.focus);
      refocus(`[data-solo="${ds.solo}"]`);
      return;
    }
    if (ds.soloOpen !== undefined) {
      // 보드 파티 줄의 '혼자 바꾸면': 추천 목록을 그 파티원의 순위로 엶
      ctx.soloTab = +ds.soloOpen;
      ctx.showAll = false;
      renderList(ctx.focus);
      openSheet(e.detail === 0, 'solo');
      return;
    }
    if (ds.mate !== undefined) {
      // 파티원 순위의 영웅을 그 파티원 슬롯에 넣음
      const slot = +ds.mate;
      const id = ds.mhero!;
      const old = ctx.S.allies[slot];
      const name = (x: HeroId) => ctx.d.by[x].name;
      const role = ROLE[ctx.d.by[id].role];
      mutate(() => {
        ctx.S.allies[slot] = id;
      });
      refocus(`[data-solo="${slot}"]`);
      toast(old ? `${role} 파티원: ${name(old)} → ${name(id)}` : `${name(id)}${josa(name(id), '을', '를')} ${role} 슬롯에 넣었어요`);
      return;
    }
    if (ds.unban) {
      const id = ds.unban;
      mutate(() => {
        ctx.S.bans = ctx.S.bans.filter(x => x !== id);
      });
      refocus('#addBan');
      return;
    }
    if (ds.banRec) {
      // 밴 추천을 누르면 밴 (영웅 선택 창으로 밴할 때와 같음). 포커스는 남은 추천, 없으면 '밴 추가'로
      const id = ds.banRec;
      const plan = planHero(ctx.S, ctx.d, 'bans', id);
      if (plan.kind !== 'ban') return;
      const name = ctx.d.by[id].name;
      mutate(() => {
        applyPlan(ctx.S, plan, id);
      });
      (document.querySelector<HTMLElement>('#brs .brb') ?? document.querySelector<HTMLElement>('#addBan'))?.focus();
      toast(`${name}${josa(name, '을', '를')} 밴했어요`);
      return;
    }
    if (ds.map !== undefined) {
      const v = ds.map;
      closeMapPicker();
      if (v !== ctx.S.map)
        mutate(() => {
          ctx.S.map = v;
        });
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
      const note = setRole(ds.role as Role);
      if (note) toast(note, 4500);
      return;
    }
    if (ds.pick) {
      select(ds.pick);
      // 넓은 화면은 목록을 연 채로 옆 운영법 패널과 비교, 좁은 화면은 닫고 내 카드로
      if (wide()) refocus(`[data-pick="${ds.pick}"]`);
      else closeSheet(true);
      return;
    }
    if (ds.star) {
      const id = ds.star;
      mutate(() => {
        ctx.S.pool = ctx.S.pool.includes(id) ? ctx.S.pool.filter(x => x !== id) : [...ctx.S.pool, id];
      }, true);
      refocus(`[data-star="${id}"]`);
      return;
    }
    if (ds.mstar) {
      // 파티원 순위의 별: 그 파티원의 주력 영웅 (PLAN 25장)
      const id = ds.mstar;
      const slot = +ds.slot!;
      if (!ctx.S.party.includes(slot)) return;
      mutate(() => {
        const m = ctx.S.mates[slot];
        m.pool = m.pool.includes(id) ? m.pool.filter(x => x !== id) : [...m.pool, id];
      }, true);
      refocus(`[data-mstar="${id}"]`);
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
      case 'meBtn':
        if (ctx.rkOpen) closeSheet(false);
        else {
          // 내 카드로 열면 내 순위로
          if (ctx.soloTab !== null) {
            ctx.soloTab = null;
            ctx.showAll = false;
            renderList(ctx.focus);
          }
          openSheet(e.detail === 0);
        }
        break;
      case 'openCombos':
        openSheet(true, 'combos');
        break;
      case 'rkX':
        closeSheet(true);
        break;
      case 'mapBtn':
        openMapPicker();
        break;
      case 'mpX':
        closeMapPicker();
        break;
      case 'addBan':
        openPicker('bans', 0);
        break;
      case 'more':
        ctx.showAll = !ctx.showAll;
        render();
        refocus('#more');
        break;
      case 'undo':
        undo();
        break;
      case 'quick':
        void openQuick(QUICK).then(r => {
          if (r === 'blocked') toast('팝업이 막혀 있어요. 주소창에서 이 사이트의 팝업을 허용해 주세요', 4500);
        });
        break;
      case 'phone':
        openPhone();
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
          clearTeams(ctx.S);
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
  // 추천 목록 바깥을 누르면 닫음. 운영법 패널과 열린 창(영웅·맵 선택)은 목록과 함께 보는 곳이라 빼고
  document.addEventListener('click', e => {
    if (!ctx.rkOpen) return;
    const t = e.target as Element | null;
    if (!t?.isConnected || t.closest('#rk, #meBtn, #openCombos, [data-solo-open], #panel, dialog, .toast')) return;
    closeSheet(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && ctx.rkOpen && !document.querySelector('dialog[open]') && !$<HTMLDetailsElement>('#tsel').open) closeSheet(true);
  });
  $('#poolOnly').addEventListener('change', e => {
    const v = (e.target as HTMLInputElement).checked;
    mutate(() => {
      ctx.S.poolOnly = v;
      ctx.S.sel = null;
    }, true);
  });
  // '혼자 바꿀 때'에서 고른 파티원의 '주력 영웅만' (PLAN 25장)
  $('#mateOnly').addEventListener('change', e => {
    const v = (e.target as HTMLInputElement).checked;
    const slot = ctx.soloTab;
    if (slot === null || !ctx.S.party.includes(slot)) return;
    mutate(() => {
      ctx.S.mates[slot].only = v;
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
  // 빠른 입력에서 연 맵 선택 창이면 빠른 입력의 맵 버튼으로
  $('#mp').addEventListener('close', () => refocus(phoneOpen() ? '#phMap' : '#mapBtn'));
  $('#mp').addEventListener('click', e => {
    if (e.target === $('#mp')) closeMapPicker();
  });
  let rt = 0;
  window.addEventListener('resize', () => {
    clearTimeout(rt);
    rt = window.setTimeout(measure, 120);
  });
}
