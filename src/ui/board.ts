// 경기 설정 줄(맵 · 공수 · 밴)과 보드: 맵 그림, 우리 팀·상대 팀 슬롯, 내 카드, 파티 줄, '이 조합의 약점'.
// 내 카드는 우리 팀 줄의 내 역할 자리(탱커 · 딜러 · 지원 순)에 들어가고, 누르면 추천 목록이 열립니다(PLAN 16장).
// 상대가 없을 때(시작 픽)는 내 카드의 유리·불리와 상대 팀 아래가 '자주 나오는 영웅' 기준으로 바뀝니다.
import { ctx } from '../ctx.ts';
import { CL, MU_L, ROLE, SY_L, f1, fmt } from '../core/ko.ts';
import { likelyTeam, pairVal, weakList } from '../core/score.ts';
import { MAX_BANS, MAX_PARTY, SLOT_ROLES, allyRoles } from '../core/state.ts';
import type { Eval, HeroId, Role } from '../types.ts';
import { avatar, mapBackdrop, mapThumb } from './art.ts';
import { renderBanRecs } from './banrec.ts';
import { $, $$, esc, fieldPlace, icon, nm, tierB } from './dom.ts';
import { pct, wcLabel, winFor } from './win.ts';

function slotHTML(team: 'allies' | 'enemies', i: number, id: HeroId | null, role: Role, f: Eval | null): string {
  const d = ctx.d;
  const h = id ? d.by[id] : null;
  let mk = '';
  if (h && f) {
    if (team === 'enemies') {
      const v = f.id === id ? null : pairVal(d, f.id, id!, 'mu', true);
      if (v !== null) mk = `<span class="mk ${CL(v)}">${MU_L(v)}</span>`;
    } else {
      const v = pairVal(d, f.id, id!, 'sy', false);
      if (v !== null) mk = `<span class="mk ${CL(v)}">${SY_L(v)}</span>`;
    }
  }
  const pt = team === 'allies' && ctx.S.party.includes(i);
  const label = (h ? `${esc(h.name)} 바꾸기` : `${ROLE[role]} 선택`) + (pt ? ', 파티원' : '');
  return `<div class="slot${h ? '' : ' empty'}${pt ? ' pt' : ''}"><button class="sb" data-team="${team}" data-i="${i}" aria-label="${label}">${h ? avatar(h.id) : icon(role)}<span class="nm">${h ? esc(h.name) : ROLE[role] + ' 선택'}</span>${pt ? '<span class="ptag" aria-hidden="true">파티</span>' : ''}${mk}</button>${h ? `<button class="rm" data-rm="${team}" data-i="${i}" aria-label="${esc(h.name)} 빼기">×</button>` : ''}</div>`;
}

type Rated = { id: HeroId; v: number };

/** 내 카드의 한 줄: 라벨과 영웅 칩 (칩 색 = 상성·궁합 세기) */
function heroLine(label: string, items: Rated[]): string {
  if (!items.length) return '';
  // 칸 사이 공백은 화면에는 안 보이고(flex) 화면 읽기 프로그램이 낱말을 띄어 읽게 함
  return `<span class="mer"><span class="ml">${label}</span> ${items.map(x => `<span class="hc ${CL(x.v)}">${avatar(x.id, 's')}${nm(x.id)}</span>`).join(' ')}</span> `;
}

const meLabel = (f: Eval | null, lab: string) =>
  `${f ? `${ctx.d.by[f.id].name} ${f.score}점${wcLabel(winFor(f.id))}, ` : ''}${lab}. 추천 영웅 목록 ${ctx.rkOpen ? '닫기' : '열기'}`;

/** 내 카드: 우리 팀 줄 안의 내 자리. 고른 영웅(없으면 1위)의 점수, 시즌·맵 등급, 누구에게 유리·불리한지, 누구와 시너지가 좋은지 */
function meHTML(f: Eval | null): string {
  const { S, d, visible, field } = ctx;
  const lab = !f ? '추천 없음' : f === visible[0] ? (field ? '시작 픽 1위' : '추천 1위') : `내 선택 · 전체 ${f.rank}위`;
  const head = `<span class="mel"><span class="mtag">나</span>${ROLE[S.role]} · ${lab}<span class="mchg"><span id="meChg">${ctx.rkOpen ? '닫기' : '다른 영웅'}</span><svg class="chev" aria-hidden="true"><use href="#i-chev"/></svg></span></span>`;
  const open = (body: string, describe = false) =>
    `<div class="me"><button class="mec" id="meBtn" aria-expanded="${ctx.rkOpen}" aria-controls="rk" aria-label="${esc(meLabel(f, `내 픽 ${lab}`))}"${describe ? ' aria-describedby="meInfo"' : ''}>${head}${body}</button></div>`;
  if (!f) return open('<span class="mnote">조건에 맞는 영웅이 없습니다. 밴 목록이나 주력 영웅 필터를 확인하세요.</span>');
  const h = d.by[f.id];
  const st = f.det.st;
  // 유리·불리: 상대가 있으면 그 상대, 시작 픽이면 자주 나오는 영웅(탱1·딜2·지원2). 미러전과 평가가 없는 상대는 뺌
  const vs = field
    ? likelyTeam(d, field)
        .filter(x => x.id !== f.id)
        .map(x => ({ id: x.id, v: pairVal(d, f.id, x.id, 'mu', true) }))
    : f.det.enemies.filter(e => !e.mirror);
  const rated = vs.filter((x): x is Rated => x.v !== null);
  const good = rated.filter(x => x.v >= 0.5).sort((a, b) => b.v - a.v);
  const bad = rated.filter(x => x.v <= -0.5).sort((a, b) => a.v - b.v);
  const syn = f.det.allies.filter((a): a is Rated => a.v !== null && a.v >= 0.5).sort((a, b) => b.v - a.v);
  const lines = heroLine('유리', good) + heroLine('불리', bad) + heroLine('시너지', syn);
  const note = field ? `<span class="mnote">상대를 넣기 전이라 ${esc(fieldPlace().at)} 자주 나오는 영웅 기준이에요.</span>` : '';
  // 예상 승률 (PLAN 22장): 이 영웅을 고를 때 우리 팀 전체의 추정치
  const w = winFor(f.id);
  return open(
    `<span class="meh">${avatar(f.id, 'l')}<span class="men">${esc(h.name)}</span><span class="mes"><b>${f.score}</b><small>점</small>${w ? `<span class="mwc">예상 승률 <strong>${pct(w)}%</strong></span>` : ''}</span></span>` +
      `<span class="badges">${tierB('시즌', h.tier)}${st ? tierB('이 맵', st[0]) : ''}${f.det.rec ? '<span class="chip o1">나무위키 맵 추천</span>' : ''}</span>` +
      (lines || note ? `<span class="mrs" id="meInfo">${lines}${note}</span>` : ''),
    !!(lines || note),
  );
}

/** 추천 목록을 열고 닫을 때 내 카드만 고침 (다시 그리지 않아서 포커스가 그대로) */
export function syncMeBtn(): void {
  const b = document.getElementById('meBtn');
  if (!b) return;
  const f = ctx.focus;
  const lab = !f ? '추천 없음' : f === ctx.visible[0] ? (ctx.field ? '시작 픽 1위' : '추천 1위') : `내 선택 · 전체 ${f.rank}위`;
  b.setAttribute('aria-expanded', String(ctx.rkOpen));
  b.setAttribute('aria-label', meLabel(f, `내 픽 ${lab}`));
  const chg = document.getElementById('meChg');
  if (chg) chg.textContent = ctx.rkOpen ? '닫기' : '다른 영웅';
}

/** 파티원 고르기: 우리 팀 슬롯마다 켜고 끄는 버튼. 2명을 고르면 나머지는 비활성. 고르면 조합 1위를 한 줄로 */
function partyHTML(): string {
  const { S, d } = ctx;
  const ar = allyRoles(S.role);
  const full = S.party.length >= MAX_PARTY;
  const btns = S.allies
    .map((id, i) => {
      const on = S.party.includes(i);
      return `<button class="pch" data-party="${i}" aria-pressed="${on}"${!on && full ? ' disabled' : ''}>${icon(id ? d.by[id].role : ar[i])}${id ? nm(id) : ROLE[ar[i]] + ' 슬롯'}</button>`;
    })
    .join('');
  const c = ctx.party?.combos[0];
  const tail = c
    ? `<p class="pbest"><b>${c.picks.length}인큐 1위</b> ${c.picks.map(p => `${p.slot === null ? '나' : ROLE[p.role]} ${nm(p.ev.id)}`).join(' · ')} <em>평균 ${c.score}</em> <button class="lnk" id="openCombos" type="button" aria-controls="rk">조합 보기</button></p>`
    : ctx.party
      ? '<p class="pn">조건에 맞는 조합이 없어요. 밴 목록이나 주력 영웅 필터를 확인하세요.</p>'
      : '<p class="pn">같이 큐를 돌리는 아군을 고르면 함께 바꿀 조합을 추천해요. 최대 2명.</p>';
  return `<span class="lab" id="partyLab">파티</span>${btns}${tail}${soloHTML()}`;
}

/** 파티원마다 혼자 바꿀 때 1위 (PLAN 21장): 지금 영웅보다 점수가 높으면 그 영웅과 오르는 점수, 아니면 그대로.
 *  그 파티원이 '주력 영웅만'을 켰으면 주력 영웅 중 1위(25장). 누르면 추천 목록을 그 파티원의 순위로 엶 */
function soloHTML(): string {
  const items = ctx.solos.flatMap(x => {
    const best = x.visible[0];
    if (!best) return [];
    const role = ROLE[x.role];
    const cur = x.ranking.find(r => r.id === x.cur);
    const gain = cur ? best.score - cur.score : 0;
    const text = !cur ? `${role} 1위 ${nm(best.id)}` : best !== cur && gain > 0 ? `${role} ${nm(cur.id)} → ${nm(best.id)} <em>+${gain}</em>` : `${role} ${nm(cur.id)} 그대로`;
    return [`<button class="lnk" type="button" data-solo-open="${x.slot}" aria-controls="rk">${text}</button>`];
  });
  return items.length ? `<p class="pbest psolo"><b>혼자 바꾸면</b> ${items.join(' ')}</p>` : '';
}

function weakHTML(): string {
  const { S, d, field } = ctx;
  // 시작 픽: 상대 대신 이 맵(맵을 고르지 않으면 시즌)에서 자주 나오는 한 팀
  const team = field ? likelyTeam(d, field) : [];
  if (team.length)
    return `<span class="lab">자주 나오는 영웅 · ${esc(fieldPlace().name)} 픽률</span>${team.map(x => `<span class="wk">${avatar(x.id, 's')}${nm(x.id)} <em class="pr">${f1(x.pick)}%</em></span>`).join('')}`;
  const en = S.enemies.filter(Boolean);
  if (en.length < 2) return '<span class="lab">이 조합의 약점</span><p class="wn">상대를 2명 이상 넣으면 역할과 상관없이 상성 좋은 영웅을 보여줘요.</p>';
  const list = weakList(d, S);
  return `<span class="lab">이 조합에 상성 좋은 영웅 · 역할 무관</span>${list.map(x => `<span class="wk">${avatar(x.id, 's')}${nm(x.id)} <em>${fmt(x.v)}</em></span>`).join('')}`;
}

let artMap: string | null = null;

/** 경기 설정 줄: 맵 버튼(그림 · 이름 · 모드), 공수, 밴 카드, 밴 추천(PLAN 24장). 맵이 바뀌면 보드 배경 그림도 */
function renderSetup(): void {
  const { S, d } = ctx;
  const m = d.mapBy[S.map];
  if (artMap !== S.map) {
    artMap = S.map;
    $('#mapThumb').innerHTML = m ? mapThumb(m) : '';
    $('#bart').innerHTML = m ? mapBackdrop(m) + `<span class="mname">${esc(m.name)}</span>` : '';
  }
  $('#mapName').textContent = m ? m.name : '맵 선택 안 함';
  $('#mapMode').textContent = m ? `${m.mode}${m.sym ? ' · 공수 구분 없음' : ''}` : '고르면 맵 성적이 들어가요';
  for (const b of $$<HTMLButtonElement>('#sideSeg button')) {
    b.setAttribute('aria-pressed', String(!!m && !m.sym && b.dataset.side === S.side));
    b.disabled = !m || m.sym;
  }
  $('#sideLab').textContent = !m ? '공수 (맵 선택 시)' : m.sym ? '공수 구분 없는 맵' : '공수';
  $('#bans').innerHTML =
    S.bans.map(id => `<span class="ban">${avatar(id, 's')}<span class="bn">${nm(id)}</span><button data-unban="${id}" aria-label="${nm(id)} 밴 해제">×</button></span>`).join('') +
    (S.bans.length < MAX_BANS ? '<button class="addb" id="addBan">+ 밴 추가</button>' : '');
  renderBanRecs();
}

export function renderBoard(f: Eval | null): void {
  const { S } = ctx;
  renderSetup();
  const ar = allyRoles(S.role);
  // 우리 팀 줄 = 탱커 · 딜러 · 딜러 · 지원 · 지원 중 내 역할 첫 칸에 내 카드
  const al = S.allies.map((id, i) => slotHTML('allies', i, id, ar[i], f));
  al.splice(SLOT_ROLES.indexOf(S.role), 0, meHTML(f));
  $('#alS').innerHTML = al.join('');
  $('#party').innerHTML = partyHTML();
  $('#enS').innerHTML = S.enemies.map((id, i) => slotHTML('enemies', i, id, SLOT_ROLES[i], f)).join('');
  $('#enCnt').textContent = `${S.enemies.filter(Boolean).length}/5`;
  $('#exn').hidden = !S.example;
  for (const b of $$('#roleSeg button')) b.setAttribute('aria-pressed', String(b.dataset.role === S.role));
  $('#weak').innerHTML = weakHTML();
}
