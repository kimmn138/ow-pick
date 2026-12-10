// 작은 창 (PLAN 20장): 게임 위에 띄워 두고 키보드로 맵 · 영웅을 넣는 창. 이 탭의 상태(ctx)를 같이 쓰고,
// 작은 창에서 바꾸면 이 탭도, 이 탭에서 바꾸면 작은 창도 다시 그립니다.
// Chrome · Edge는 항상 위에 뜨는 문서 PiP 창(Document Picture-in-Picture), 다른 브라우저는 팝업 창으로 엽니다.
// 둘 다 이 탭이 만든 빈 문서라서 스타일시트와 SVG 아이콘을 복사해 넣고, 마크업은 이 탭의 그리기 함수를 그대로 씁니다.
// 게임 화면을 읽거나 게임에 입력을 보내는 일은 하지 않습니다. 영웅은 사람이 칩니다.
// 게임 창을 오가면 입력기가 영문으로 바뀌므로, 입력칸에 영문 글자가 들어오면 두벌식 자리의 한글로 바꿉니다(PLAN 23장).
// 밴 단계(상대 팀이 빔)에는 밴 줄에 밴 추천을 붙입니다(PLAN 24장).
// 경기가 끝나면 아래 결과 버튼이나 '승리' · '패배' · '무승부'를 쳐서 경기 기록을 남깁니다(PLAN 26장). 내 영웅은 '나' 칸의 영웅입니다.
import { type Undone, ctx } from '../ctx.ts';
import { RESULT } from '../core/games.ts';
import { dropLastKey, toHangul } from '../core/hangul.ts';
import { ROLE, josa } from '../core/ko.ts';
import { type Plan, type QuickTarget, type QuickTeam, applyPlan, clearTeams, newMatch, planHero, teamsEmpty } from '../core/quick.ts';
import { fold, heroNames, search } from '../core/search.ts';
import { MAX_BANS, SLOT_ROLES } from '../core/state.ts';
import { tierLabel } from '../core/stats.ts';
import type { GameData, GameResult, HeroId, MapId, Role, Side } from '../types.ts';
import { avatar, installImageFallback } from './art.ts';
import { quickBanRecsHTML } from './banrec.ts';
import { chipsHTML, esc, icon, nm } from './dom.ts';
import { pct, wcLabel, winFor } from './win.ts';

/** 작은 창이 이 탭에 맡기는 일 (app.ts가 엶. ui는 app.ts를 가져오지 않으므로 열 때 넘겨받음) */
export interface QuickActions {
  /** 되돌리기 기록을 남기고 상태를 바꾼 뒤 저장하고 다시 그림 */
  mutate(fn: () => void): void;
  /** 되돌리기. 되돌린 것: 'state' 화면 상태, 'game' 경기 기록, 'fail' 경기 기록을 저장하지 못함. 되돌릴 것이 없으면 null */
  undo(): Undone;
  /** 내 역할을 바꾸고 알림 문구(우리 팀에서 뺀 · 다시 넣은 영웅)를 돌려줌 */
  setRole(r: Role): string;
  /** 순위의 영웅을 내 픽으로 봄 (운영법 패널이 그 영웅으로) */
  select(id: HeroId): void;
  /** 경기 결과를 기록하고 알림 문구를 돌려줌 (PLAN 26장). 내 영웅은 '나' 칸의 영웅(고른 영웅, 없으면 1위) */
  record(res: GameResult): string;
}

/** 찾은 것 한 줄 */
type Cand =
  | { kind: 'hero'; id: HeroId; plan: Plan }
  | { kind: 'map'; id: MapId }
  | { kind: 'side'; side: Side }
  | { kind: 'role'; role: Role }
  | { kind: 'clear' }
  | { kind: 'new' }
  | { kind: 'res'; res: GameResult };

type Entry = { names: readonly string[] } & (
  | { kind: 'hero'; id: HeroId }
  | { kind: 'map'; id: MapId }
  | { kind: 'side'; side: Side }
  | { kind: 'role'; role: Role }
  | { kind: 'clear' }
  | { kind: 'new' }
  | { kind: 'res'; res: GameResult }
);

/** 되돌리기 뒤 알림. 경기 기록 쪽은 되돌리기가 남긴 문구 (휴대폰 빠른 입력도 씀) */
export const undoNote = (r: Undone) => (r === 'game' || r === 'fail' ? ctx.games.msg : r ? '되돌렸어요' : '되돌릴 것이 없어요');

interface Quick {
  win: Window;
  doc: Document;
  act: QuickActions;
  /** 넣을 곳 */
  target: QuickTarget;
  cands: Cand[];
  /** 찾은 것 중 고른 줄 */
  hi: number;
  /** 같은 역할 칸이 다 차서 바꿀 영웅을 고르는 중 */
  pending: { id: HeroId; team: QuickTeam; slots: number[] } | null;
  /** 마지막으로 한 일의 알림 */
  msg: string;
  /** 영문 글자를 한글로 바꾼 직후의 입력칸 값. 입력칸이 이 값이면 백스페이스가 입력기처럼 낱자 하나씩 지움 */
  conv: string | null;
}

let q: Quick | null = null;

/** 창 크기. 화면이 작으면 브라우저가 줄이고, 넘치는 부분은 창 안에서 스크롤 */
const WIN = { width: 400, height: 700 };
/** 찾은 것은 몇 줄까지 */
const MAX_CANDS = 6;
/** 추천은 몇 명까지 */
const MAX_RECS = 5;

export const TEAM: Record<QuickTeam, string> = { enemies: '상대', allies: '우리' };

/** 영웅 하나를 넣은 뒤나 넣지 못할 때의 알림 (작은 창과 휴대폰 빠른 입력, PLAN 27장).
 *  how = 내 역할을 바꾸는 법: 'type' 작은 창(역할 이름을 침), 'tap' 휴대폰(역할 버튼을 누름) */
export function heroNote(p: Plan, id: HeroId, target: QuickTarget, how: 'type' | 'tap' = 'type'): string {
  const { d } = ctx;
  const h = d.by[id];
  const r = ROLE[h.role];
  switch (p.kind) {
    case 'no':
      return {
        banned: `${h.name}${josa(h.name, '은', '는')} 밴된 영웅이에요`,
        dup: `${h.name}${josa(h.name, '은', '는')} 이미 ${target === 'allies' ? '우리' : '상대'} 팀에 있어요`,
        me: `우리 팀 ${r} 자리는 나예요. 내 역할을 바꾸려면 ${how === 'tap' ? '위에서 ' : ''}'${r}'${josa(r, '을', '를')} ${how === 'tap' ? '누르세요' : '치세요'}`,
        banDup: `${h.name}${josa(h.name, '은', '는')} 이미 밴했어요`,
        banFull: `밴은 ${MAX_BANS}명까지예요`,
      }[p.why];
    case 'ban':
      return `${h.name}${josa(h.name, '을', '를')} 밴했어요`;
    case 'put':
      return p.out ? `${TEAM[p.team]} ${r}: ${d.by[p.out].name} → ${h.name}` : `${h.name}${josa(h.name, '을', '를')} ${TEAM[p.team]} 팀 ${r}에 넣었어요`;
    case 'choose':
      return `${TEAM[p.team]} ${r} 칸이 다 찼어요. ${h.name}${josa(h.name, '을', '를')} 누구 대신 넣을까요?`;
  }
}

interface DocPip {
  requestWindow(o?: { width?: number; height?: number }): Promise<Window>;
}
const docPip = (): DocPip | undefined => (window as unknown as { documentPictureInPicture?: DocPip }).documentPictureInPicture;

/** 작은 창을 엶. 이미 열려 있으면 그 창으로.
 *  'pip' = 항상 위 창, 'popup' = 팝업 창, 'open' = 이미 열려 있음, 'blocked' = 팝업이 막힘 */
export async function openQuick(act: QuickActions): Promise<'pip' | 'popup' | 'open' | 'blocked'> {
  if (q && !q.win.closed) {
    q.win.focus();
    focusInput();
    return 'open';
  }
  let win: Window | null = null;
  let pip = false;
  const api = docPip();
  if (api) {
    try {
      win = await api.requestWindow(WIN);
      pip = true;
    } catch {
      win = null;
    }
  }
  win ??= window.open('', 'owpick-quick', `popup,width=${WIN.width},height=${WIN.height}`);
  if (!win) return 'blocked';
  q = { win, doc: win.document, act, target: 'enemies', cands: [], hi: 0, pending: null, msg: '', conv: null };
  build(q);
  renderQuick();
  focusInput();
  return pip ? 'pip' : 'popup';
}

let hooked = false;

/** 빈 문서에 스타일시트 · 아이콘 · 뼈대를 넣고 이벤트를 붙임 */
function build(x: Quick): void {
  const { doc, win } = x;
  doc.documentElement.lang = 'ko';
  const theme = document.documentElement.dataset.theme;
  if (theme) doc.documentElement.dataset.theme = theme;
  doc.head.replaceChildren(...copyStyles(doc));
  doc.title = '작은 창 · 오버워치 픽 추천기';
  const sprite = document.querySelector('svg symbol')?.closest('svg');
  const root = doc.createElement('div');
  root.className = 'qw';
  root.innerHTML = SKELETON;
  doc.body.replaceChildren(...(sprite ? [doc.importNode(sprite, true)] : []), root);
  installImageFallback(doc);

  const input = qInput(x);
  input.addEventListener('input', e => {
    if (q !== x) return;
    // 한글 입력기로 조합 중인 글자는 건드리지 않음
    if (!(e as InputEvent).isComposing) korean(x, input);
    x.pending = null;
    x.msg = '';
    refreshCands();
  });
  input.addEventListener('keydown', onKeyDown);
  // Enter는 keyup에서: 한글 입력 중 Enter는 입력기마다 keydown이 두 번 오거나(조합 중 · 끝) 조합 중으로만 와서
  input.addEventListener('keyup', e => {
    if (e.key === 'Enter' && !e.isComposing) commit(x.hi);
  });
  doc.addEventListener('click', onClick);
  win.addEventListener('pagehide', () => {
    if (q === x) q = null;
  });
  if (!hooked) {
    hooked = true;
    // 이 탭을 닫거나 새로 고치면 작은 창은 쓸 수 없게 되므로 닫음 (문서 PiP 창은 브라우저가 닫음)
    window.addEventListener('pagehide', () => q?.win.close());
  }
}

/** 이 탭의 스타일시트를 작은 창으로. 이 사이트의 시트는 규칙을 <style>로 옮겨 바로 적용하고
 *  (링크로 다시 받으면 받기 전에 스타일 없는 큰 아이콘이 잠깐 보이고 화면이 밀림), 규칙을 읽을 수 없는
 *  다른 사이트의 시트(글꼴)는 <link>를 절대 주소로 */
function copyStyles(doc: Document): Node[] {
  return [...document.styleSheets].flatMap((sh): Node[] => {
    try {
      const st = doc.createElement('style');
      st.textContent = [...sh.cssRules].map(r => r.cssText).join('\n');
      return [st];
    } catch {
      if (!sh.href) return [];
      const l = doc.createElement('link');
      l.rel = 'stylesheet';
      l.href = sh.href;
      if (sh.media.mediaText) l.media = sh.media.mediaText;
      return [l];
    }
  });
}

const SKELETON = `
<header class="qhd">
  <div class="qmap" id="qMap"></div>
  <div class="seg qside" role="group" aria-label="공수"><button type="button" data-qside="atk"><svg class="ri" aria-hidden="true"><use href="#s-atk"/></svg>공격</button><button type="button" data-qside="def"><svg class="ri" aria-hidden="true"><use href="#s-def"/></svg>수비</button></div>
</header>
<div class="qrow">
  <div class="seg qrole" role="group" aria-label="내 역할">${(['tank', 'damage', 'support'] as Role[]).map(r => `<button type="button" data-qrole="${r}">${icon(r)}${ROLE[r]}</button>`).join('')}</div>
  <span class="qtier" id="qTier"></span>
</div>
<div class="qtg" role="group" aria-label="넣을 곳 (숫자 키 1 · 2 · 3)">
  <button type="button" class="en" data-qt="enemies"><kbd>1</kbd>상대 팀</button><button type="button" class="al" data-qt="allies"><kbd>2</kbd>우리 팀</button><button type="button" class="bn" data-qt="bans"><kbd>3</kbd>밴</button>
</div>
<div class="qin">
  <input id="qQ" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="qC" autocomplete="off" spellcheck="false" aria-label="영웅이나 맵 이름" placeholder="영웅 · 맵 이름이나 초성 (예: ㄹㅇ, 도라도)">
  <div class="qc" id="qC" role="listbox" aria-label="찾은 것" hidden></div>
</div>
<p class="qmsg" id="qM" role="status"></p>
<section class="qteams" aria-label="조합">
  <div class="qt en"><span class="ql">상대</span><div class="qs" id="qEn"></div></div>
  <div class="qt al"><span class="ql">우리</span><div class="qs" id="qAl"></div></div>
  <div class="qt bn"><span class="ql">밴</span><div class="qs qb" id="qBn"></div></div>
</section>
<section class="qrec" aria-labelledby="qRT">
  <h2 class="disp" id="qRT"></h2>
  <ol id="qR"></ol>
</section>
<footer class="qft">
  <div class="qres" role="group" aria-labelledby="qResL"><span class="ql" id="qResL">결과</span><button type="button" class="win" data-qres="win">승리</button><button type="button" class="loss" data-qres="loss">패배</button><button type="button" class="draw" data-qres="draw">무승부</button></div>
  <button class="btn" type="button" data-q="undo">되돌리기</button><button class="btn" type="button" data-q="clear" title="두 팀과 밴을 비워요. 맵은 그대로예요">전체 비우기</button><button class="btn" type="button" data-q="new" title="맵까지 모두 비워요">새 경기</button>
  <p class="fine">Enter 넣기 · ↑↓ 고르기 · Esc 지우기 · Ctrl+Z 되돌리기 · 영문 자판으로 쳐도 한글</p>
</footer>`;

const qInput = (x: Quick) => x.doc.getElementById('qQ') as HTMLInputElement;
const el = (x: Quick, id: string) => x.doc.getElementById(id)!;

/** 영문 자판으로 친 글자를 두벌식 한글로 (PLAN 23장). 커서 앞과 뒤를 따로 바꿔 커서 자리를 지킴 */
function korean(x: Quick, input: HTMLInputElement): void {
  const v = input.value;
  if (!/[A-Za-z]/.test(v)) {
    x.conv = null;
    return;
  }
  const at = input.selectionStart ?? v.length;
  const head = toHangul(v.slice(0, at));
  input.value = head + toHangul(v.slice(at));
  input.setSelectionRange(head.length, head.length);
  x.conv = input.value;
}

function focusInput(): void {
  // 창이 스크롤되지 않게: 입력칸은 늘 위쪽에 있음
  if (q) qInput(q).focus({ preventScroll: true });
}

// ── 찾기 ────────────────────────────────────────────────────

let entriesFor: GameData | null = null;
let entries: Entry[] = [];

/** 찾을 것: 영웅(시즌 픽률 순), 맵, 명령(공수 · 내 역할 · 전체 비우기 · 새 경기 · 경기 결과 기록). 점수가 같으면 이 순서 */
function entriesOf(d: GameData): Entry[] {
  if (entriesFor === d) return entries;
  entriesFor = d;
  entries = [
    ...[...d.heroes].sort((a, b) => b.pick - a.pick).map((h): Entry => ({ kind: 'hero', id: h.id, names: heroNames(h) })),
    ...d.maps.map((m): Entry => ({ kind: 'map', id: m.id, names: [m.name, m.slug] })),
    { kind: 'side', side: 'atk', names: ['공격'] },
    { kind: 'side', side: 'def', names: ['수비'] },
    { kind: 'role', role: 'tank', names: ['탱커'] },
    { kind: 'role', role: 'damage', names: ['딜러'] },
    { kind: 'role', role: 'support', names: ['지원', '힐러'] },
    { kind: 'clear', names: ['전체 비우기', '모두 비우기'] },
    { kind: 'new', names: ['새 경기', '초기화'] },
    { kind: 'res', res: 'win', names: ['승리'] },
    { kind: 'res', res: 'loss', names: ['패배'] },
    { kind: 'res', res: 'draw', names: ['무승부'] },
  ];
  return entries;
}

function refreshCands(): void {
  if (!q) return;
  const { S, d } = ctx;
  const t = q.target;
  q.cands = search(entriesOf(d), e => e.names, qInput(q).value, MAX_CANDS).map((e): Cand => {
    if (e.kind === 'hero') return { kind: 'hero', id: e.id, plan: planHero(S, d, t, e.id) };
    if (e.kind === 'map') return { kind: 'map', id: e.id };
    if (e.kind === 'side') return { kind: 'side', side: e.side };
    if (e.kind === 'role') return { kind: 'role', role: e.role };
    if (e.kind === 'res') return { kind: 'res', res: e.res };
    return { kind: e.kind };
  });
  q.hi = Math.min(q.hi, Math.max(0, q.cands.length - 1));
  paintCands();
  paintMsg();
}

/** 찾은 영웅을 넣으면 어떻게 되는지 (줄 오른쪽) */
function planText(p: Plan, id: HeroId): string {
  const role = ROLE[ctx.d.by[id].role];
  switch (p.kind) {
    case 'put':
      return p.out ? `${TEAM[p.team]} ${ctx.d.by[p.out].name} 대신` : `${TEAM[p.team]} ${role}`;
    case 'choose':
      return `${TEAM[p.team]} ${role} · 바꿀 영웅 고르기`;
    case 'ban':
      return '밴';
    case 'no':
      return { banned: '밴됨', dup: '이미 있음', me: '내 자리', banDup: '이미 밴함', banFull: '밴이 다 참' }[p.why];
  }
}

function candHTML(c: Cand, i: number, on: boolean): string {
  const { d, S } = ctx;
  let body: string;
  let off = false;
  switch (c.kind) {
    case 'hero':
      off = c.plan.kind === 'no';
      body = `${avatar(c.id, 's')}<b>${nm(c.id)}</b><span class="qa">${esc(planText(c.plan, c.id))}</span>`;
      break;
    case 'map': {
      const m = d.mapBy[c.id];
      body = `<span class="qk">맵</span><b>${esc(m.name)}</b><span class="qa">${esc(m.mode)}</span>`;
      break;
    }
    case 'side': {
      const m = d.mapBy[S.map];
      off = !m || m.sym;
      body = `<svg class="ri" aria-hidden="true"><use href="#s-${c.side}"/></svg><b>${c.side === 'atk' ? '공격' : '수비'}</b><span class="qa">${!m ? '맵을 먼저 넣어 주세요' : m.sym ? '공수 구분 없는 맵' : '공수'}</span>`;
      break;
    }
    case 'role':
      body = `${icon(c.role)}<b>${ROLE[c.role]}</b><span class="qa">내 역할</span>`;
      break;
    case 'clear':
      body = `<span class="qk">×</span><b>전체 비우기</b><span class="qa">두 팀 · 밴 비우기, 맵은 그대로</span>`;
      break;
    case 'new':
      body = `<span class="qk">↺</span><b>새 경기</b><span class="qa">맵 · 팀 · 밴 비우기</span>`;
      break;
    case 'res': {
      const f = ctx.focus;
      body = `<span class="qk">기록</span><b>${RESULT[c.res]}</b><span class="qa">경기 결과 기록 · ${f ? `나 ${nm(f.id)}` : '내 영웅 없음'}</span>`;
      break;
    }
  }
  return `<div class="qo${off ? ' off' : ''}" id="qo-${i}" role="option" aria-selected="${on}" data-qi="${i}">${body}</div>`;
}

function paintCands(): void {
  if (!q) return;
  const box = el(q, 'qC');
  const input = qInput(q);
  let html = '';
  if (q.pending) {
    const p = q.pending;
    html =
      `<p class="qch">${esc(heroNote({ kind: 'choose', team: p.team, slots: p.slots }, p.id, p.team))}</p>` +
      p.slots
        .map((s, i) => {
          const id = ctx.S[p.team][s]!;
          return `<div class="qo" id="qo-${i}" role="option" aria-selected="${i === q!.hi}" data-qi="${i}"><kbd>${i + 1}</kbd>${avatar(id, 's')}<b>${nm(id)}</b><span class="qa">대신 넣기</span></div>`;
        })
        .join('');
  } else if (q.cands.length) html = q.cands.map((c, i) => candHTML(c, i, i === q!.hi)).join('');
  else if (fold(input.value)) html = '<p class="qch">찾은 것이 없어요. 이름이나 초성을 확인해 주세요.</p>';
  box.innerHTML = html;
  box.hidden = !html;
  const opts = !!q.pending || q.cands.length > 0;
  input.setAttribute('aria-expanded', String(opts));
  if (opts) input.setAttribute('aria-activedescendant', `qo-${q.hi}`);
  else input.removeAttribute('aria-activedescendant');
}

// ── 키보드 · 누르기 ─────────────────────────────────────────

function onKeyDown(e: KeyboardEvent): void {
  if (!q || e.isComposing) return;
  const input = qInput(q);
  const plain = !e.ctrlKey && !e.metaKey && !e.altKey;
  const n = q.pending ? q.pending.slots.length : q.cands.length;
  // 영문 자판으로 친 한글: 백스페이스는 입력기처럼 낱자 하나 (커서가 끝에 있을 때)
  const v = input.value;
  if (e.key === 'Backspace' && plain && !e.shiftKey && v && v === q.conv && input.selectionStart === v.length && input.selectionEnd === v.length) {
    e.preventDefault();
    input.value = dropLastKey(v);
    q.conv = input.value || null;
    q.pending = null;
    q.msg = '';
    refreshCands();
    return;
  }
  if (plain && /^[1-9]$/.test(e.key)) {
    // 바꿀 영웅 고르는 중이면 그 번호, 입력칸이 비었으면 넣을 곳(1 상대 · 2 우리 · 3 밴)
    if (q.pending) {
      e.preventDefault();
      if (+e.key <= n) commit(+e.key - 1);
    } else if (!input.value && +e.key <= 3) {
      e.preventDefault();
      setTarget((['enemies', 'allies', 'bans'] as const)[+e.key - 1]);
    }
    return;
  }
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) {
    e.preventDefault();
    q.hi = (q.hi + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
    paintCands();
    return;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    if (q.pending) {
      q.pending = null;
      q.msg = '바꾸지 않았어요';
    } else {
      input.value = '';
      q.msg = '';
    }
    refreshCands();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && !input.value) {
    e.preventDefault();
    say(undoNote(q.act.undo()));
  }
}

function onClick(e: MouseEvent): void {
  const x = q;
  if (!x) return;
  const t = (e.target as Element | null)?.closest?.<HTMLElement>('button, [data-qi], [data-qto]');
  if (!t || (t as HTMLButtonElement).disabled) return;
  const ds = t.dataset;
  const { S, d } = ctx;
  if (ds.qi !== undefined) commit(+ds.qi);
  else if (ds.qt) setTarget(ds.qt as QuickTarget);
  else if (ds.qto) setTarget(ds.qto as QuickTarget);
  else if (ds.qside) setSide(ds.qside as Side);
  else if (ds.qrole) setRole(ds.qrole as Role);
  else if (ds.qrm) {
    const team = ds.qrm as QuickTeam;
    const id = S[team][+ds.i!];
    if (id) {
      x.msg = `${TEAM[team]} 팀에서 ${d.by[id].name}${josa(d.by[id].name, '을', '를')} 뺐어요`;
      x.act.mutate(() => {
        S[team][+ds.i!] = null;
      });
    }
  } else if (ds.qunban) {
    const id = ds.qunban;
    x.msg = `${d.by[id].name} 밴을 풀었어요`;
    x.act.mutate(() => {
      S.bans = S.bans.filter(b => b !== id);
    });
  } else if (ds.qban) {
    // 밴 추천 (PLAN 24장): 3을 누르고 이름을 친 것과 같음
    const id = ds.qban;
    const plan = planHero(S, d, 'bans', id);
    if (plan.kind === 'ban') {
      x.msg = `${d.by[id].name}${josa(d.by[id].name, '을', '를')} 밴했어요 (밴 추천)`;
      x.act.mutate(() => {
        applyPlan(S, plan, id);
      });
    }
  } else if (ds.qpick) x.act.select(ds.qpick);
  else if (ds.qres) say(x.act.record(ds.qres as GameResult));
  else if (ds.q === 'undo') say(undoNote(x.act.undo()));
  else if (ds.q === 'clear') run({ kind: 'clear' });
  else if (ds.q === 'new') run({ kind: 'new' });
  if (q === x && !x.win.closed) focusInput();
}

function setTarget(t: QuickTarget): void {
  if (!q) return;
  q.target = t;
  q.pending = null;
  q.msg = '';
  paintTarget();
  refreshCands();
}

function setSide(side: Side): void {
  const m = ctx.d.mapBy[ctx.S.map];
  if (!m) return say('맵을 먼저 넣어 주세요');
  if (m.sym) return say(`${m.name}${josa(m.name, '은', '는')} 공수 구분이 없는 맵이에요`);
  const name = side === 'atk' ? '공격' : '수비';
  if (side === ctx.S.side) return say(`이미 ${name}${josa(name, '이에요', '예요')}`);
  q!.msg = `${name}${josa(name, '으로', '로')} 바꿨어요`;
  q!.act.mutate(() => {
    ctx.S.side = side;
  });
}

function setRole(role: Role): void {
  if (role === ctx.S.role) return say(`이미 ${ROLE[role]}${josa(ROLE[role], '이에요', '예요')}`);
  q!.msg = '';
  const note = q!.act.setRole(role);
  say(note || `내 역할을 ${ROLE[role]}${josa(ROLE[role], '으로', '로')} 바꿨어요`);
}

/** 고른 줄을 실행: 찾은 것, 또는 바꿀 영웅 고르기 */
function commit(i: number): void {
  if (!q) return;
  const p = q.pending;
  if (p) {
    const slot = p.slots[i];
    if (slot === undefined) return;
    const { S } = ctx;
    const out = S[p.team][slot]!;
    q.pending = null;
    q.hi = 0;
    q.msg = heroNote({ kind: 'put', team: p.team, slot, out }, p.id, p.team);
    q.act.mutate(() => {
      applyPlan(S, { kind: 'choose', team: p.team, slots: p.slots }, p.id, slot);
    });
    return;
  }
  const c = q.cands[i];
  if (c) run(c);
}

function run(c: Cand): void {
  const x = q;
  if (!x) return;
  const { S, d } = ctx;
  const input = qInput(x);
  const done = (msg: string, fn?: () => void) => {
    input.value = '';
    x.cands = [];
    x.hi = 0;
    x.msg = msg;
    if (fn) x.act.mutate(fn);
    else renderQuick();
  };
  switch (c.kind) {
    case 'hero': {
      const p = c.plan;
      if (p.kind === 'no') return say(heroNote(p, c.id, x.target));
      if (p.kind === 'choose') {
        input.value = '';
        x.cands = [];
        x.hi = 0;
        x.pending = { id: c.id, team: p.team, slots: p.slots };
        x.msg = '';
        renderQuick();
        return;
      }
      return done(heroNote(p, c.id, x.target), () => applyPlan(S, p, c.id));
    }
    case 'map': {
      const m = d.mapBy[c.id];
      if (c.id === S.map) return done(`이미 ${m.name}${josa(m.name, '이에요', '예요')}`);
      return done(`맵: ${m.name} (${m.mode}${m.sym ? ' · 공수 구분 없음' : ''})`, () => {
        S.map = c.id;
      });
    }
    case 'side':
      input.value = '';
      x.cands = [];
      return setSide(c.side);
    case 'role':
      input.value = '';
      x.cands = [];
      return setRole(c.role);
    case 'clear':
      if (teamsEmpty(S)) return done('비울 영웅이 없어요');
      return done('전체 비우기: 두 팀 · 밴을 비웠어요. 맵은 그대로예요', () => {
        clearTeams(S);
        ctx.bench = [];
      });
    case 'new':
      return done('새 경기: 맵 · 팀 · 밴을 비웠어요', () => {
        newMatch(S);
        ctx.bench = [];
      });
    case 'res':
      return done(x.act.record(c.res));
  }
}

/** 알림만 바꿈 (상태는 그대로) */
function say(msg: string): void {
  if (!q) return;
  q.msg = msg;
  renderQuick();
}

// ── 그리기 ──────────────────────────────────────────────────

/** 이 탭이 다시 그릴 때마다 (app.ts render). 작은 창이 없으면 아무것도 안 함 */
export function renderQuick(): void {
  if (!q) return;
  if (q.win.closed) {
    q = null;
    return;
  }
  const x = q;
  const { S, d } = ctx;
  // 바꿀 영웅을 고르는 사이에 칸이 비었거나 그 영웅이 들어갔거나 밴됐으면(이 탭에서 바꿈, 되돌리기) 고르기를 그만둠
  const p = x.pending;
  if (p && (p.slots.some(i => !S[p.team][i]) || S[p.team].includes(p.id) || S.bans.includes(p.id))) x.pending = null;
  const m = d.mapBy[S.map];
  el(x, 'qMap').innerHTML = m
    ? `<b class="disp">${esc(m.name)}</b><small>${esc(m.mode)}${m.sym ? ' · 공수 구분 없음' : ''}</small>`
    : '<b class="disp">맵 없음</b><small>맵 이름을 치면 넣어요</small>';
  for (const b of x.doc.querySelectorAll<HTMLButtonElement>('[data-qside]')) {
    b.setAttribute('aria-pressed', String(!!m && !m.sym && b.dataset.qside === S.side));
    b.disabled = !m || m.sym;
  }
  for (const b of x.doc.querySelectorAll<HTMLButtonElement>('[data-qrole]')) b.setAttribute('aria-pressed', String(b.dataset.qrole === S.role));
  el(x, 'qTier').textContent = `티어 ${tierLabel(ctx.statsTiers)}`;
  paintTarget();
  paintTeams();
  paintRecs();
  refreshCands();
}

function paintTarget(): void {
  if (!q) return;
  for (const b of q.doc.querySelectorAll<HTMLButtonElement>('[data-qt]')) b.setAttribute('aria-pressed', String(b.dataset.qt === q.target));
}

function paintMsg(): void {
  if (!q) return;
  const { S, d } = ctx;
  let t = q.msg;
  if (!t && !qInput(q).value && !q.pending) {
    if (!d.mapBy[S.map]) t = '맵부터 넣어 보세요. 예: 도라도';
    else if (!S.enemies.some(Boolean)) t = '상대를 넣기 전에는 이 맵에서 자주 나오는 영웅 기준(시작 픽)이에요';
  }
  el(q, 'qM').textContent = t;
}

function slotHTML(team: QuickTeam, i: number, id: HeroId | null, role: Role): string {
  if (!id) return `<div class="qsl e" data-qto="${team}" title="${TEAM[team]} 팀 ${ROLE[role]}">${icon(role)}<span class="n">${ROLE[role]}</span></div>`;
  const name = ctx.d.by[id].name;
  return `<div class="qsl">${avatar(id, 's')}<span class="n">${esc(name)}</span><button type="button" class="qx" data-qrm="${team}" data-i="${i}" aria-label="${TEAM[team]} 팀에서 ${esc(name)} 빼기">×</button></div>`;
}

function paintTeams(): void {
  if (!q) return;
  const { S, d, focus } = ctx;
  el(q, 'qEn').innerHTML = SLOT_ROLES.map((r, i) => slotHTML('enemies', i, S.enemies[i], r)).join('');
  // 우리 팀: 한 팀 칸 순서(탱 · 딜 · 딜 · 지 · 지)에서 내 역할 첫 칸이 나, 나머지 네 칸이 우리 팀 슬롯
  const me = SLOT_ROLES.indexOf(S.role);
  el(q, 'qAl').innerHTML = SLOT_ROLES.map((r, j) => {
    if (j === me) return `<div class="qsl me" title="나 (추천 1위 또는 고른 영웅)">${focus ? avatar(focus.id, 's') : icon(r)}<span class="n">나${focus ? ' · ' + esc(d.by[focus.id].name) : ''}</span></div>`;
    const i = j < me ? j : j - 1;
    return slotHTML('allies', i, S.allies[i], r);
  }).join('');
  // 밴한 영웅, 그 뒤에 밴 단계면 밴 추천(PLAN 24장). 둘 다 없으면 넣는 법
  el(q, 'qBn').innerHTML =
    (S.bans.length
      ? S.bans.map(id => `<span class="qbn">${avatar(id, 's')}<button type="button" class="qx" data-qunban="${id}" aria-label="${nm(id)} 밴 풀기">×</button></span>`).join('')
      : ctx.banRecs.length
        ? ''
        : '<span class="fine">없음 (3을 누르고 영웅 이름)</span>') + quickBanRecsHTML();
}

function paintRecs(): void {
  if (!q) return;
  const { S, visible, field, focus } = ctx;
  el(q, 'qRT').textContent = `${field ? '시작 픽 추천' : '추천'} · ${ROLE[S.role]}`;
  const rows = visible.slice(0, MAX_RECS);
  el(q, 'qR').innerHTML = rows.length
    ? rows
        .map(r => {
          const cur = !!focus && focus.id === r.id;
          const w = winFor(r.id);
          return `<li><button type="button" class="qr${cur ? ' on' : ''}" data-qpick="${r.id}"${cur ? ' aria-current="true"' : ''} aria-label="${nm(r.id)} ${r.score}점${wcLabel(w)}, 내 픽으로 보기"><span class="no">${r.rank}</span>${avatar(r.id, 's')}<span class="who"><span class="qn"><b>${nm(r.id)}</b>${w ? `<small>예상 승률 ${pct(w)}%</small>` : ''}</span><span class="why">${chipsHTML(r, 2)}</span></span><span class="sc">${r.score}</span></button></li>`;
        })
        .join('')
    : `<li class="fine">추천할 영웅이 없어요. 밴이나 주력 영웅 필터를 확인해 주세요.</li>`;
}
