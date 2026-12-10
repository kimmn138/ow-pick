// 경기 기록 창 (PLAN 26장): 이번 경기 결과 버튼과 내 영웅, 내 승률(역할 · 영웅 · 맵별), 최근 경기, 내보내기 · 가져오기.
// 기록을 바꾸는 일(기록 · 지우기 · 가져오기 · 모두 지우기 · 되돌리기)은 app.ts가 하고, 이 파일은 저장값 읽고 쓰기와 그리기만 합니다.
// 모달 창이 열려 있으면 화면 아래 알림(toast)이 창 뒤에 가려지므로, 알림은 창 아래 줄(#gMsg)에 씁니다.
import { ctx } from '../ctx.ts';
import {
  GAMES_KEY,
  RECENT,
  RES1,
  RESULT,
  type Group,
  type Tally,
  gameStats,
  gameWhere,
  heroName,
  mapName,
  normGames,
  wcMean,
  whenText,
  winRate,
  wlText,
} from '../core/games.ts';
import { ROLE } from '../core/ko.ts';
import type { Game, HeroId, Role } from '../types.ts';
import { avatar } from './art.ts';
import { $, esc } from './dom.ts';
import { pct, winFor } from './win.ts';

/** 최근 경기를 처음에 몇 줄 보일지 */
const SHOW = 10;

/** 저장된 경기 기록 (시각 순). 없거나 읽지 못하면 빈 목록 */
export function readGames(): Game[] {
  try {
    return normGames(JSON.parse(localStorage.getItem(GAMES_KEY) ?? 'null'));
  } catch {
    return [];
  }
}

/** 경기 기록 저장. 저장 공간이 모자라거나 저장이 막힌 브라우저면 false */
export function writeGames(gs: readonly Game[]): boolean {
  try {
    localStorage.setItem(GAMES_KEY, JSON.stringify({ v: 1, games: gs }));
    return true;
  } catch {
    return false;
  }
}

const isOpen = () => $<HTMLDialogElement>('#gl').open;

/** 기록할 내 영웅의 후보: 내 역할 영웅 중 밴되지 않았고 우리 팀에 없는 영웅(추천 순위의 후보와 같음), 이름 순 */
function meOptions(): HeroId[] {
  const { S, d } = ctx;
  return d.heroes
    .filter(h => h.role === S.role && !S.allies.includes(h.id) && !S.bans.includes(h.id))
    .map(h => h.id)
    .sort((a, b) => d.by[a].name.localeCompare(d.by[b].name, 'ko'));
}

/** 기록할 내 영웅: 창에서 고른 영웅, 고르지 않았거나 이제 후보가 아니면 내 카드의 영웅. null = 고르지 않음 */
export function gamesMe(): HeroId | null {
  const opts = meOptions();
  const pick = ctx.games.me;
  if (pick === null) return null;
  if (pick !== undefined && opts.includes(pick)) return pick;
  const f = ctx.focus?.id ?? null;
  return f && opts.includes(f) ? f : null;
}

const wcText = (me: HeroId | null) => {
  const w = winFor(me);
  return w ? `예상 승률 <b>${pct(w)}%</b>` : '';
};

/** 승률 문구. 승 · 패가 없으면 '—' */
const rateText = (t: Tally) => {
  const r = winRate(t);
  return r === null ? '—' : `${Math.round(100 * r)}%`;
};

/** 창 열기: 내 영웅은 내 카드의 영웅, 승률은 전체 역할, 최근 경기는 10줄부터 */
export function openGames(): void {
  const v = ctx.games;
  v.me = undefined;
  v.role = null;
  v.all = false;
  v.msg = '';
  v.last = null;
  renderGames(true);
  const dlg = $<HTMLDialogElement>('#gl');
  if (dlg.showModal) dlg.showModal();
  else dlg.setAttribute('open', '');
  $('#glb').scrollTop = 0;
  $('#gMe').focus();
}

export function closeGames(): void {
  const dlg = $<HTMLDialogElement>('#gl');
  if (dlg.open) {
    if (dlg.close) dlg.close();
    else dlg.removeAttribute('open');
  }
}

/** 창 전체를 다시 그림. 창이 닫혀 있으면 아무것도 안 함 (force = 열기 직전) */
export function renderGames(force = false): void {
  renderGamesNow(force);
  renderGamesStats(force);
}

/** 이번 경기: 맵 · 두 팀 · 밴 · 파티, 내 영웅 고르기와 그 영웅의 예상 승률. 화면 상태가 바뀔 때마다 (app.ts render) */
export function renderGamesNow(force = false): void {
  if (!force && !isOpen()) return;
  const { S, d } = ctx;
  const m = d.mapBy[S.map];
  const me = gamesMe();
  const bits = [
    `<b>${esc(gameWhere(d, { map: m ? S.map : '', side: m && !m.sym ? S.side : null }))}</b>`,
    `상대 ${S.enemies.filter(Boolean).length}/5`,
    `우리 ${S.allies.filter(Boolean).length}/4`,
    `밴 ${S.bans.length}`,
    ...(S.party.length ? [`${S.party.length + 1}인큐`] : []),
  ];
  const focused = document.activeElement?.id === 'gMe';
  $('#gCur').innerHTML =
    `<p class="gctx">${bits.join(' · ')}</p>` +
    `<div class="gme"><label for="gMe">내 영웅 · ${ROLE[S.role]}</label><select id="gMe" aria-describedby="gWc">` +
    `<option value=""${me === null ? ' selected' : ''}>고르지 않음</option>` +
    meOptions()
      .map(id => `<option value="${esc(id)}"${id === me ? ' selected' : ''}>${esc(d.by[id].name)}</option>`)
      .join('') +
    `</select><span class="gwc" id="gWc">${wcText(me)}</span></div>` +
    (S.example ? '<p class="gwarn">예시 조합이 들어 있어요. 실제 경기의 맵과 두 팀으로 바꾼 뒤 기록하세요.</p>' : '');
  if (focused) $('#gMe').focus();
  paintBar();
}

/** 내 영웅을 바꿨을 때 예상 승률만 고침 (고르는 칸은 그대로 두어 포커스가 남게) */
export function paintGamesWc(): void {
  $('#gWc').innerHTML = wcText(gamesMe());
}

/** 표 하나: 영웅별 · 맵별 */
function table(cap: string, col: string, rows: Group[], label: (key: string) => string): string {
  const body = rows
    .map(x => `<tr><th scope="row"><span class="gk">${label(x.key)}</span></th><td>${x.t.n}</td><td>${x.t.win}</td><td>${x.t.loss}</td><td><b>${rateText(x.t)}</b></td></tr>`)
    .join('');
  return `<div class="scroll"><table class="st gtb"><caption>${cap}</caption><thead><tr><th scope="col">${col}</th><th scope="col">경기</th><th scope="col">승</th><th scope="col">패</th><th scope="col">승률</th></tr></thead><tbody>${body}</tbody></table></div>`;
}

/** 팀 한 줄의 초상화. 지금 데이터에 없는 영웅은 이름 글자로 */
function teamHTML(ids: readonly (HeroId | null)[]): { pics: string; names: string } {
  const list = ids.filter((x): x is HeroId => !!x);
  return {
    pics: list.map(id => avatar(id, 's') || `<span class="gtn">${esc(heroName(ctx.d, id))}</span>`).join(''),
    names: list.map(id => heroName(ctx.d, id)).join(', '),
  };
}

/** 최근 경기 한 줄: 결과, 내 영웅, 맵 · 역할 · 파티 · 시각, 예상 승률, 지우기, 두 팀 초상화 */
function rowHTML(g: Game, now: Date): string {
  const d = ctx.d;
  const when = whenText(g.at, now);
  const me = g.me ? `${avatar(g.me, 's')}<b>${esc(heroName(d, g.me))}</b>` : '<b class="gno">영웅 고르지 않음</b>';
  const party = g.party.length ? ` · ${g.party.length + 1}인큐` : '';
  const us = teamHTML([g.me, ...g.allies]);
  const them = teamHTML(g.enemies);
  const team =
    us.pics || them.pics
      ? `<span class="gtm">${us.pics ? `<span class="gtl al" aria-hidden="true">우리</span>${us.pics}` : ''}${them.pics ? `<span class="gtl en" aria-hidden="true">상대</span>${them.pics}` : ''}` +
        `<span class="vh">${esc([us.names && `우리 팀 ${us.names}`, them.names && `상대 팀 ${them.names}`].filter(Boolean).join('. '))}</span></span>`
      : '';
  return (
    `<li class="gli${g.id === ctx.games.last ? ' hi' : ''}"><span class="gb ${g.res}"><span aria-hidden="true">${RES1[g.res]}</span><span class="vh">${RESULT[g.res]}</span></span>` +
    `<span class="gm">${me}<small>${esc(gameWhere(d, g))} · ${ROLE[g.role]}${party} · ${esc(when)}</small></span>` +
    `<span class="gp">${g.wc === null ? '' : `예상 <b>${Math.round(g.wc)}%</b>`}</span>` +
    `<button class="gx" type="button" data-gdel="${esc(g.id)}" aria-label="${esc(when)} ${RESULT[g.res]} 기록 지우기">×</button>` +
    team +
    '</li>'
  );
}

/** 내 승률: 역할 고르기, 승률 요약, 영웅별 · 맵별 표, 최근 경기 */
export function renderGamesStats(force = false): void {
  if (!force && !isOpen()) return;
  const gs = readGames();
  const v = ctx.games;
  const st = gameStats(gs, v.role);
  const roles: (Role | 'all')[] = ['all', 'tank', 'damage', 'support'];
  const seg = `<div class="seg gseg" role="group" aria-label="볼 역할">${roles
    .map(r => {
      const on = (r === 'all' ? null : r) === v.role;
      return `<button type="button" data-grole="${r}" aria-pressed="${on}">${r === 'all' ? '전체' : ROLE[r]} <small>${r === 'all' ? gs.length : st.byRole[r]}</small></button>`;
    })
    .join('')}</div>`;
  let body: string;
  if (!st.all.n) {
    body = `<p class="empty">${gs.length && v.role ? `${ROLE[v.role]} 경기 기록이 없어요.` : '아직 기록한 경기가 없어요. 경기가 끝나면 위에서 결과를 누르세요.'}</p>`;
  } else {
    const mean = wcMean(st.all);
    const notes = [
      st.all.n > RECENT ? `최근 ${RECENT}경기 ${rateText(st.recent)} (${wlText(st.recent)})` : '',
      mean === null ? '' : `기록할 때 예상 승률 평균 ${Math.round(mean)}%`,
    ].filter(Boolean);
    const now = new Date();
    body =
      `<div class="gsum"><p class="gbig"><b>${rateText(st.all)}</b><span>승률 · ${st.all.n}경기 <small>${wlText(st.all)}</small></span></p>` +
      (notes.length ? `<p class="fine">${notes.join(' · ')}</p>` : '') +
      '</div>' +
      `<div class="gtabs">${table('영웅별', '영웅', st.heroes, k => (k ? `${avatar(k, 's')}${esc(heroName(ctx.d, k))}` : '고르지 않음'))}${table('맵별', '맵', st.maps, k => esc(mapName(ctx.d, k)))}</div>` +
      `<h5 class="gsub">최근 경기</h5><ol class="glist">${(v.all ? st.list : st.list.slice(0, SHOW)).map(g => rowHTML(g, now)).join('')}</ol>` +
      (st.list.length > SHOW ? `<button class="btn more" type="button" id="gMore">${v.all ? `최근 ${SHOW}경기만 보기` : `전체 보기 (${st.list.length}경기)`}</button>` : '') +
      '<p class="fine">승률은 승 ÷ (승 + 패)이고 무승부는 빼요. 경기 수가 적으면 승률이 크게 흔들려서(100경기여도 ±10%p쯤), 예상 승률이 맞는지 가리기는 어려워요.</p>';
  }
  $('#gStats').innerHTML = seg + body;
  $<HTMLButtonElement>('#gExp').disabled = !gs.length;
  $<HTMLButtonElement>('#gWipe').disabled = !gs.length;
  paintBar();
}

/** 창 아래 알림 줄. 되돌리기는 마지막으로 한 일이 경기 기록을 바꾼 것일 때만 (화면 상태 되돌리기는 머리말의 되돌리기) */
function paintBar(): void {
  const canUndo = typeof ctx.hist.at(-1) === 'object';
  $('#gMsg').textContent = ctx.games.msg;
  $('#gUndo').hidden = !canUndo;
  $('#gBar').classList.toggle('on', !!ctx.games.msg || canUndo);
}

/** 창 아래 알림 */
export function gamesSay(msg: string): void {
  ctx.games.msg = msg;
  paintBar();
}

/** 파일로 내려받기. 모달 창 밖은 누를 수 없으므로(inert) 링크는 창 안에 잠깐 넣음 */
export function download(name: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.hidden = true;
  $('#gl').append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
