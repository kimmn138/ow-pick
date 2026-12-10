// 휴대폰 빠른 입력 (PLAN 27장): 휴대폰을 게임 옆에 두고 초상화를 눌러 영웅을 넣는 화면입니다.
// 작은 창(PLAN 20장)과 같은 일을 휴대폰 화면 전체로 합니다. 휴대폰에는 항상 위에 뜨는 창이 없어서 이 탭 안에서 화면 전체를 덮는 창으로 엽니다.
// 넣는 규칙은 작은 창과 같고(core/quick.ts), 키보드 대신 역할별 초상화 판(이 맵에서 자주 나오는 영웅부터)을 누릅니다.
// 이미 넣은 영웅을 다시 누르면 빼고, 칸이 둘인 역할이 다 찼으면 뺄 영웅을 한 번 더 누릅니다.
// 바뀌는 것은 이 기기 안의 화면뿐입니다. 서버가 없어서 PC 화면과는 이어지지 않습니다.
// 열면 주소에 #quick을 더해 휴대폰의 뒤로 가기로 닫히게 하고, 열려 있는 동안 화면이 꺼지지 않게 합니다(Screen Wake Lock, 되는 브라우저만).
import { ctx } from '../ctx.ts';
import { ROLE, josa } from '../core/ko.ts';
import { type QuickTarget, type QuickTeam, applyPlan, applyTap, boardOrder, clearTeams, newMatch, planHero, tapHero, teamsEmpty } from '../core/quick.ts';
import { SLOT_ROLES } from '../core/state.ts';
import { tierLabel } from '../core/stats.ts';
import type { GameData, GameResult, HeroId, MapId, Role, Side } from '../types.ts';
import { avatar } from './art.ts';
import { quickBanRecsHTML } from './banrec.ts';
import { $, esc, fieldPlace, icon, nm } from './dom.ts';
import { openMapPicker } from './mappick.ts';
import { type QuickActions, TEAM, heroNote, undoNote } from './quick.ts';
import { pct, wcLabel, winFor } from './win.ts';

/** 이 화면을 여는 주소 끝. 휴대폰 홈 화면에 이 주소로 바로 가기를 만들 수 있음 */
const HASH = '#quick';
/** 추천은 몇 명까지 */
const MAX_RECS = 5;

let act: QuickActions | null = null;
/** 넣을 곳. 닫았다 열어도 그대로 */
let target: QuickTarget = 'enemies';
/** 같은 역할 칸이 다 차서 뺄 영웅을 고르는 중 */
let pending: { id: HeroId; team: QuickTeam; slots: number[] } | null = null;
/** 마지막으로 한 일의 알림 */
let msg = '';
/** 판을 만든 데이터와 맵. 바뀌면 판을 다시 만들고, 누를 때마다는 표시만 바꿈(초상화를 다시 받지 않게) */
let built: { d: GameData; map: MapId } | null = null;

const dlg = () => $<HTMLDialogElement>('#ph');
const el = (id: string) => document.getElementById(id)!;

/** 빠른 입력이 열려 있는지 */
export const phoneOpen = (): boolean => !!document.querySelector('#ph[open]');

/** 데이터를 받고 첫 화면을 그린 뒤 한 번 (app.ts): 주소가 #quick이면 열고, 뒤로 · 앞으로 가기를 따라 열고 닫음 */
export function initPhone(a: QuickActions): void {
  act = a;
  const d = dlg();
  d.innerHTML = SKELETON;
  d.addEventListener('click', onClick);
  d.addEventListener('close', onClose);
  window.addEventListener('popstate', syncHash);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void keepAwake();
  });
  syncHash();
}

/** 머리말의 '빠른 입력' 버튼: 주소에 #quick을 더해(휴대폰의 뒤로 가기로 닫히게) 엶 */
export function openPhone(): void {
  if (!act || phoneOpen()) return;
  if (location.hash !== HASH) history.pushState({ owpickQuick: true }, '', HASH);
  show();
}

/** 주소를 따라 열고 닫음 (처음 열 때, 뒤로 · 앞으로 가기) */
function syncHash(): void {
  const want = location.hash === HASH;
  if (want && !phoneOpen()) show();
  else if (!want && phoneOpen()) dlg().close();
}

function show(): void {
  if (!act) return;
  const d = dlg();
  pending = null;
  msg = '';
  if (d.showModal) d.showModal();
  else d.setAttribute('open', '');
  document.documentElement.classList.add('ph-on');
  renderPhone();
  d.querySelector('.phx')?.scrollTo?.(0, 0);
  void keepAwake();
}

/** 닫힘 (닫기 버튼, Esc, 휴대폰의 뒤로 가기): 버튼으로 열었으면 더한 주소를 뒤로 가기로 지우고,
 *  #quick 주소로 바로 열었으면 주소에서 #quick만 지움 */
function onClose(): void {
  document.documentElement.classList.remove('ph-on');
  pending = null;
  release();
  if (location.hash === HASH) {
    if ((history.state as { owpickQuick?: boolean } | null)?.owpickQuick) history.back();
    else history.replaceState(history.state, '', location.pathname + location.search);
  }
  document.querySelector<HTMLElement>('#phone')?.focus();
}

// ── 화면 켜 두기 (Screen Wake Lock) ─────────────────────────

interface Sentinel {
  release(): Promise<void>;
  addEventListener(type: 'release', fn: () => void): void;
}
let lock: Sentinel | null = null;
let asking = false;
/** 'on' 켜 둠, 'off' 브라우저가 지원하지 않거나 거절함, null 아직 모름 */
let awake: 'on' | 'off' | null = null;

/** 열려 있고 화면에 보이는 동안 화면이 꺼지지 않게. 다른 앱으로 가면 브라우저가 풀고, 돌아오면 다시 요청 */
async function keepAwake(): Promise<void> {
  const api = (navigator as unknown as { wakeLock?: { request(type: 'screen'): Promise<Sentinel> } }).wakeLock;
  if (!api) {
    awake = 'off';
    paintAwake();
    return;
  }
  if (lock || asking || !phoneOpen() || document.visibilityState !== 'visible') return;
  asking = true;
  try {
    const l = await api.request('screen');
    if (phoneOpen()) {
      lock = l;
      awake = 'on';
      l.addEventListener('release', () => {
        if (lock === l) lock = null;
      });
    } else void l.release().catch(() => {});
  } catch {
    awake = 'off';
  }
  asking = false;
  paintAwake();
}

function release(): void {
  const l = lock;
  lock = null;
  if (l) void l.release().catch(() => {});
}

function paintAwake(): void {
  if (!phoneOpen()) return;
  el('phAw').textContent =
    awake === 'on' ? '이 화면이 열려 있는 동안 휴대폰 화면이 꺼지지 않아요.' : awake === 'off' ? '화면을 켜 두지 못했어요(지원하지 않는 브라우저이거나 절전 모드). 화면이 자주 꺼지면 휴대폰의 화면 꺼짐 시간을 늘려 주세요.' : '';
}

// ── 뼈대 ────────────────────────────────────────────────────

// 위에서부터 맵 · 되돌리기 · 닫기, 공수 · 내 역할, 두 팀 · 밴, 넣을 곳, 알림, 초상화 판, 결과 · 비우기, 그리고 추천 5명.
// 추천은 화면 아래에 붙어 있어서 판을 스크롤해도 늘 보임. 넓은 화면(가로로 둔 휴대폰, 태블릿)은 두 열 (styles.css)
const SKELETON = `<div class="phx">
<header class="phd">
  <button type="button" class="mapb phmap" id="phMap" data-ph="map" aria-haspopup="dialog"><span class="mtx"><b class="disp" id="phMapN"></b><small id="phMapM"></small></span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></button>
  <button type="button" class="btn" data-ph="undo">되돌리기</button>
  <button type="button" class="phcl" data-ph="close" aria-label="빠른 입력 닫기">×</button>
</header>
<div class="phrow">
  <div class="seg" role="group" aria-label="공수"><button type="button" data-phside="atk"><svg class="ri" aria-hidden="true"><use href="#s-atk"/></svg>공격</button><button type="button" data-phside="def"><svg class="ri" aria-hidden="true"><use href="#s-def"/></svg>수비</button></div>
  <div class="seg" role="group" aria-label="내 역할">${(['tank', 'damage', 'support'] as Role[]).map(r => `<button type="button" data-phrole="${r}">${icon(r)}${ROLE[r]}</button>`).join('')}</div>
</div>
<section class="qteams phteams" aria-label="조합">
  <div class="qt en"><span class="ql">상대</span><div class="qs" id="phEn"></div></div>
  <div class="qt al"><span class="ql">우리</span><div class="qs" id="phAl"></div></div>
  <div class="qt bn"><span class="ql">밴</span><div class="qs qb" id="phBn"></div></div>
</section>
<div class="qtg phtg" role="group" aria-label="넣을 곳">
  <button type="button" class="en" data-pht="enemies">상대 팀</button><button type="button" class="al" data-pht="allies">우리 팀</button><button type="button" class="bn" data-pht="bans">밴</button>
</div>
<div class="phmsg"><p class="qmsg" id="phM" role="status"></p><button type="button" class="btn" id="phNo" data-ph="cancel" hidden>취소</button></div>
<section class="phbd" aria-labelledby="phBc">
  <p class="phbc" id="phBc"></p>
  <div id="phB"></div>
</section>
<footer class="qft phft">
  <div class="qres" role="group" aria-labelledby="phResL"><span class="ql" id="phResL">결과</span><button type="button" class="win" data-phres="win">승리</button><button type="button" class="loss" data-phres="loss">패배</button><button type="button" class="draw" data-phres="draw">무승부</button></div>
  <button class="btn" type="button" data-ph="clear" title="두 팀과 밴을 비워요. 맵은 그대로예요">전체 비우기</button><button class="btn" type="button" data-ph="new" title="맵까지 모두 비워요">새 경기</button>
  <p class="fine" id="phAw"></p>
  <p class="fine">이 화면에서 바꾼 것은 이 기기에만 남아요. PC 화면과는 이어지지 않아요.</p>
</footer>
<section class="phrec" aria-labelledby="phRT">
  <div class="phrh"><h2 class="disp" id="phRT"></h2><span class="qtier" id="phTier"></span></div>
  <ol id="phR"></ol>
</section>
</div>`;

// ── 누르기 ──────────────────────────────────────────────────

function onClick(e: MouseEvent): void {
  const b = (e.target as Element | null)?.closest?.<HTMLButtonElement>('button');
  if (!b || b.disabled || !act || !ctx.ready) return;
  const a = act;
  const ds = b.dataset;
  const { S, d } = ctx;
  // 다시 그리면 버튼이 새로 만들어지는 곳(팀 칸 · 추천 · 밴)이 있어서, 포커스가 있던 버튼은 같은 버튼으로 돌려놓음
  const had = document.activeElement === b ? focusKey(b) : null;
  if (ds.phh) tapTile(ds.phh);
  else if (ds.phslot) tapSlot(ds.phslot as QuickTeam, +ds.phi!);
  else if (ds.pht) setTarget(ds.pht as QuickTarget);
  else if (ds.phunban) {
    const id = ds.phunban;
    msg = `${d.by[id].name} 밴을 풀었어요`;
    a.mutate(() => {
      S.bans = S.bans.filter(x => x !== id);
    });
  } else if (ds.qban) {
    // 밴 추천 (PLAN 24장): 밴을 고르고 그 영웅을 누른 것과 같음
    const id = ds.qban;
    const plan = planHero(S, d, 'bans', id);
    if (plan.kind === 'ban') {
      pending = null;
      msg = `${d.by[id].name}${josa(d.by[id].name, '을', '를')} 밴했어요 (밴 추천)`;
      a.mutate(() => {
        applyPlan(S, plan, id);
      });
    }
  } else if (ds.phside) setSide(ds.phside as Side);
  else if (ds.phrole) setRole(ds.phrole as Role);
  else if (ds.phrec) a.select(ds.phrec);
  else if (ds.phres) say(a.record(ds.phres as GameResult));
  else
    switch (ds.ph) {
      case 'close':
        dlg().close();
        return;
      case 'map':
        openMapPicker();
        return;
      case 'undo':
        say(undoNote(a.undo()));
        break;
      case 'cancel':
        pending = null;
        say('바꾸지 않았어요');
        break;
      case 'clear':
        if (teamsEmpty(S)) {
          say('비울 영웅이 없어요');
          break;
        }
        pending = null;
        msg = '전체 비우기: 두 팀 · 밴을 비웠어요. 맵은 그대로예요';
        a.mutate(() => {
          clearTeams(S);
          ctx.bench = [];
        });
        break;
      case 'new':
        pending = null;
        msg = '새 경기: 맵 · 팀 · 밴을 비웠어요';
        a.mutate(() => {
          newMatch(S);
          ctx.bench = [];
        });
        break;
    }
  if (had && phoneOpen() && !dlg().contains(document.activeElement))
    (dlg().querySelector<HTMLElement>(had) ?? dlg().querySelector<HTMLElement>('[data-pht][aria-pressed="true"]'))?.focus();
}

/** 버튼을 다시 찾을 선택자 (data-ph* · data-qban 속성) */
function focusKey(b: HTMLElement): string {
  return Object.keys(b.dataset)
    .filter(k => k.startsWith('ph') || k === 'qban')
    .map(k => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${b.dataset[k]}"]`)
    .join('');
}

/** 판의 초상화를 누름: 넣을 곳에 넣거나, 이미 있으면 뺌(밴이면 밴을 풂). 뺄 영웅을 고르는 중이면 그 영웅과 바꿈 */
function tapTile(id: HeroId): void {
  const { S, d } = ctx;
  const p = pending;
  if (p) {
    if (id === p.id) {
      pending = null;
      return say('바꾸지 않았어요');
    }
    const slot = p.slots.find(i => S[p.team][i] === id);
    if (slot !== undefined) return swap(slot);
    // 다른 영웅을 누르면 고르기를 그만두고 그 영웅을 넣음
    pending = null;
  }
  const t = tapHero(S, d, target, id);
  const name = d.by[id].name;
  switch (t.kind) {
    case 'no':
      return say(heroNote(t, id, target, 'tap'));
    case 'choose':
      pending = { id, team: t.team, slots: t.slots };
      msg = '';
      return renderPhone();
    case 'remove':
      msg = `${TEAM[t.team]} 팀에서 ${name}${josa(name, '을', '를')} 뺐어요`;
      break;
    case 'unban':
      msg = `${name} 밴을 풀었어요`;
      break;
    default:
      msg = heroNote(t, id, target, 'tap');
  }
  act!.mutate(() => {
    applyTap(S, t, id);
  });
}

/** 뺄 영웅을 골랐음: 그 칸에 고르던 영웅을 넣음 */
function swap(slot: number): void {
  const p = pending!;
  const S = ctx.S;
  pending = null;
  msg = heroNote({ kind: 'put', team: p.team, slot, out: S[p.team][slot] }, p.id, p.team, 'tap');
  act!.mutate(() => {
    applyPlan(S, { kind: 'choose', team: p.team, slots: p.slots }, p.id, slot);
  });
}

/** 팀 칸의 영웅을 누름: 그 영웅을 뺌. 뺄 영웅을 고르는 중이면 그 칸과 바꿈 */
function tapSlot(team: QuickTeam, i: number): void {
  const { S, d } = ctx;
  const id = S[team][i];
  if (!id) return;
  const p = pending;
  if (p) {
    if (p.team === team && p.slots.includes(i)) swap(i);
    return;
  }
  msg = `${TEAM[team]} 팀에서 ${d.by[id].name}${josa(d.by[id].name, '을', '를')} 뺐어요`;
  act!.mutate(() => {
    S[team][i] = null;
  });
}

function setTarget(t: QuickTarget): void {
  target = t;
  pending = null;
  msg = '';
  renderPhone();
}

function setSide(side: Side): void {
  const name = side === 'atk' ? '공격' : '수비';
  if (side === ctx.S.side) return say(`이미 ${name}${josa(name, '이에요', '예요')}`);
  msg = `${name}${josa(name, '으로', '로')} 바꿨어요`;
  act!.mutate(() => {
    ctx.S.side = side;
  });
}

function setRole(role: Role): void {
  if (role === ctx.S.role) return say(`이미 ${ROLE[role]}${josa(ROLE[role], '이에요', '예요')}`);
  pending = null;
  msg = '';
  const note = act!.setRole(role);
  say(note || `내 역할을 ${ROLE[role]}${josa(ROLE[role], '으로', '로')} 바꿨어요`);
}

/** 알림만 바꿈 (상태는 그대로) */
function say(t: string): void {
  msg = t;
  renderPhone();
}

// ── 그리기 ──────────────────────────────────────────────────

/** 이 탭이 다시 그릴 때마다 (app.ts render). 닫혀 있으면 아무것도 안 함 */
export function renderPhone(): void {
  if (!phoneOpen() || !act) return;
  const { S, d } = ctx;
  // 고르는 사이에 칸이 비었거나 그 영웅이 들어갔거나 밴됐으면(되돌리기, 다른 칸을 누름) 고르기를 그만둠
  const p = pending;
  if (p && (p.slots.some(i => !S[p.team][i]) || S[p.team].includes(p.id) || S.bans.includes(p.id))) pending = null;
  const m = d.mapBy[S.map];
  el('phMapN').textContent = m ? m.name : '맵 없음';
  el('phMapM').textContent = m ? `${m.mode}${m.sym ? ' · 공수 구분 없음' : ''}` : '눌러서 맵 고르기';
  el('phMap').setAttribute('aria-label', `맵 ${m ? m.name : '없음'}, 바꾸기`);
  const box = dlg();
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-phside]')) {
    b.setAttribute('aria-pressed', String(!!m && !m.sym && b.dataset.phside === S.side));
    b.disabled = !m || m.sym;
  }
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-phrole]')) b.setAttribute('aria-pressed', String(b.dataset.phrole === S.role));
  box.querySelector<HTMLButtonElement>('[data-ph="undo"]')!.disabled = !ctx.hist.length;
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-pht]:not(.qsl)')) b.setAttribute('aria-pressed', String(b.dataset.pht === target));
  el('phTier').textContent = `티어 ${tierLabel(ctx.statsTiers)}`;
  paintRecs();
  paintTeams();
  paintBoard();
  paintMsg();
  paintAwake();
}

function paintRecs(): void {
  const { S, visible, field, focus } = ctx;
  el('phRT').textContent = `${field ? '시작 픽 추천' : '추천'} · ${ROLE[S.role]}`;
  const rows = visible.slice(0, MAX_RECS);
  el('phR').innerHTML = rows.length
    ? rows
        .map(r => {
          const cur = !!focus && focus.id === r.id;
          const w = winFor(r.id);
          return `<li><button type="button" class="phr${cur ? ' on' : ''}" data-phrec="${r.id}"${cur ? ' aria-current="true"' : ''} aria-label="${r.rank}위 ${nm(r.id)} ${r.score}점${wcLabel(w)}, 내 픽으로 보기"><span class="no">${r.rank}</span>${avatar(r.id)}<b>${nm(r.id)}</b><span class="sc">${r.score}${w ? `<small>${pct(w)}%</small>` : ''}</span></button></li>`;
        })
        .join('')
    : '<li class="fine">추천할 영웅이 없어요. 밴이나 주력 영웅 필터를 확인해 주세요.</li>';
}

function slotHTML(team: QuickTeam, i: number, id: HeroId | null, role: Role): string {
  if (!id) return `<button type="button" class="qsl e" data-pht="${team}" aria-label="${TEAM[team]} 팀 ${ROLE[role]} 빈 칸, 넣을 곳을 ${TEAM[team]} 팀으로">${icon(role)}<span class="n">${ROLE[role]}</span></button>`;
  const name = nm(id);
  const p = pending;
  const face = `${avatar(id, 's')}<span class="n">${name}</span>`;
  if (!p) return `<button type="button" class="qsl" data-phslot="${team}" data-phi="${i}" aria-label="${TEAM[team]} 팀에서 ${name} 빼기">${face}<span class="qx" aria-hidden="true">×</span></button>`;
  if (p.team === team && p.slots.includes(i)) return `<button type="button" class="qsl pout" data-phslot="${team}" data-phi="${i}" aria-label="${name} 대신 ${nm(p.id)} 넣기">${face}</button>`;
  return `<div class="qsl">${face}</div>`;
}

function paintTeams(): void {
  const { S, d, focus } = ctx;
  el('phEn').innerHTML = SLOT_ROLES.map((r, i) => slotHTML('enemies', i, S.enemies[i], r)).join('');
  // 우리 팀: 한 팀 칸 순서(탱 · 딜 · 딜 · 지 · 지)에서 내 역할 첫 칸이 나, 나머지 네 칸이 우리 팀 슬롯 (작은 창과 같음)
  const me = SLOT_ROLES.indexOf(S.role);
  el('phAl').innerHTML = SLOT_ROLES.map((r, j) => {
    if (j === me) return `<div class="qsl me" title="나 (추천 1위 또는 고른 영웅)">${focus ? avatar(focus.id, 's') : icon(r)}<span class="n">나${focus ? ' · ' + esc(d.by[focus.id].name) : ''}</span></div>`;
    const i = j < me ? j : j - 1;
    return slotHTML('allies', i, S.allies[i], r);
  }).join('');
  // 밴한 영웅(누르면 밴을 풂), 밴 단계면 밴 추천(PLAN 24장). 둘 다 없으면 넣는 법
  el('phBn').innerHTML =
    (S.bans.length
      ? S.bans.map(id => `<button type="button" class="qbn" data-phunban="${id}" aria-label="${nm(id)} 밴 풀기">${avatar(id, 's')}<span class="qx" aria-hidden="true">×</span></button>`).join('')
      : ctx.banRecs.length
        ? ''
        : '<span class="fine">없음 (밴을 고르고 초상화를 누르세요)</span>') + quickBanRecsHTML();
}

/** 초상화 위 표시: 밴 표시, 다른 팀에 있음(상대 빨강 · 우리 파랑 점). 보일지는 styles.css가 칸의 class로 정함 */
const TILE_MARKS = '<svg class="pbx" aria-hidden="true"><use href="#i-ban"/></svg><i class="pde" aria-hidden="true"></i><i class="pda" aria-hidden="true"></i>';

/** 초상화 판: 역할마다 자주 나오는 영웅부터 (core/quick.ts boardOrder) */
function buildBoard(): void {
  const { d, S } = ctx;
  built = { d, map: S.map };
  el('phB').innerHTML = boardOrder(d, S.map)
    .map(
      g =>
        `<div class="phg" role="group" aria-label="${ROLE[g.role]}"><span class="phgl" aria-hidden="true">${icon(g.role)}</span><div class="phgg">${g.ids
          .map(id => `<button type="button" class="pb" data-phh="${id}" title="${nm(id)}">${avatar(id)}${TILE_MARKS}</button>`)
          .join('')}</div></div>`,
    )
    .join('');
}

function paintBoard(): void {
  const { S, d } = ctx;
  if (!built || built.d !== d || built.map !== S.map) buildBoard();
  el('phBc').textContent = `${fieldPlace().at} 자주 나오는 영웅부터`;
  const box = el('phB');
  box.dataset.t = target;
  const en = new Set(S.enemies);
  const al = new Set(S.allies);
  const bn = new Set(S.bans);
  const p = pending;
  const outs = new Set(p ? p.slots.map(i => S[p.team][i]) : []);
  for (const b of box.querySelectorAll<HTMLButtonElement>('[data-phh]')) {
    const id = b.dataset.phh!;
    const t = tapHero(S, d, target, id);
    const on = target === 'bans' ? bn.has(id) : (target === 'enemies' ? en : al).has(id);
    const off = t.kind === 'no';
    b.setAttribute('aria-pressed', String(on));
    if (off) b.setAttribute('aria-disabled', 'true');
    else b.removeAttribute('aria-disabled');
    b.classList.toggle('off', off);
    b.classList.toggle('ban', bn.has(id));
    b.classList.toggle('en', en.has(id));
    b.classList.toggle('al', al.has(id));
    b.classList.toggle('pnew', p?.id === id);
    b.classList.toggle('pout', outs.has(id));
    const name = d.by[id].name;
    b.setAttribute(
      'aria-label',
      p && outs.has(id)
        ? `${name} 대신 ${d.by[p.id].name} 넣기`
        : name + (bn.has(id) ? ', 밴됨' : '') + (en.has(id) ? ', 상대 팀' : '') + (al.has(id) ? ', 우리 팀' : '') + (t.kind === 'no' && t.why === 'me' ? ', 내 자리' : ''),
    );
  }
}

function paintMsg(): void {
  const { S, d } = ctx;
  const p = pending;
  let t = msg;
  if (p) t = `${heroNote({ kind: 'choose', team: p.team, slots: p.slots }, p.id, p.team, 'tap')} 뺄 영웅을 누르세요`;
  else if (!t)
    t = !d.mapBy[S.map]
      ? '맵부터 골라 보세요. 그 맵에서 자주 나오는 영웅부터 놓여요'
      : { enemies: '누르면 상대 팀에 넣고, 다시 누르면 빼요', allies: '누르면 우리 팀에 넣고, 다시 누르면 빼요', bans: '누르면 밴하고, 다시 누르면 밴을 풀어요' }[target];
  el('phM').textContent = t;
  el('phNo').hidden = !p;
}
