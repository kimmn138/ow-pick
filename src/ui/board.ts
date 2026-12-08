// 위쪽 보드: 우리 팀·상대 팀 슬롯, 1위 카드, 밴, '이 조합의 약점'. 프로토타입과 같은 마크업이고,
// 상대가 없을 때(시작 픽)는 1위 카드 문구와 '자주 나오는 영웅'이 바뀝니다. 우리 팀 아래 '파티' 줄은 2·3인큐 조합용입니다.
import { ctx } from '../ctx.ts';
import { CL, MU_L, ROLE, SY_L, f1, fmt } from '../core/ko.ts';
import { likelyTeam, pairVal, weakList } from '../core/score.ts';
import { MAX_PARTY, SLOT_ROLES, allyRoles } from '../core/state.ts';
import type { Eval, HeroId, Role } from '../types.ts';
import { $, $$, chipsHTML, esc, fieldPlace, icon, nm, tierB } from './dom.ts';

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
  return `<div class="slot${h ? '' : ' empty'}${pt ? ' pt' : ''}"><button class="sb" data-team="${team}" data-i="${i}" aria-label="${label}">${icon(h ? h.role : role)}<span class="nm">${h ? esc(h.name) : ROLE[role] + ' 선택'}</span>${pt ? '<span class="ptag" aria-hidden="true">파티</span>' : ''}${mk}</button>${h ? `<button class="rm" data-rm="${team}" data-i="${i}" aria-label="${esc(h.name)} 빼기">×</button>` : ''}</div>`;
}

function focusHTML(f: Eval | null): string {
  const { S, d, visible, field } = ctx;
  if (!f) return `<p class="lab">추천 픽 · ${ROLE[S.role]}</p><p class="empty" style="margin:8px 0 0">조건에 맞는 영웅이 없습니다. 밴 목록이나 주력 영웅 필터를 확인하세요.</p>`;
  const h = d.by[f.id];
  const st = f.det.st;
  const lab = f === visible[0] ? `${field ? '시작 픽 1위' : '추천 1위'} · ${ROLE[S.role]}` : `선택한 픽 · 전체 ${f.rank}위`;
  const nexts = visible
    .filter(r => r !== f)
    .slice(0, 2)
    .map(r => `${nm(r.id)} ${r.score}`)
    .join(' · ');
  return `<p class="lab">${lab}</p>
    <div class="fh"><h2 class="disp fname">${esc(h.name)}</h2><p class="fs"><b>${f.score}</b><small>점</small></p></div>
    <div class="badges">${tierB('시즌', h.tier)}${st ? tierB('이 맵', st[0]) : ''}${chipsHTML(f, 3)}</div>
    ${nexts ? `<p class="next">${f === visible[0] ? '다음 후보' : '다른 후보'} ${nexts}</p>` : ''}
    ${field ? `<p class="next">상대를 넣기 전이라 ${esc(fieldPlace().at)} 자주 나오는 영웅을 상대로 가정했어요.</p>` : ''}
    <button class="btn fbtn" id="goPanel">${esc(h.name)} 운영법 보기</button>`;
}

/** 파티원 고르기: 우리 팀 슬롯마다 켜고 끄는 버튼. 2명을 고르면 나머지는 비활성 */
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
  return `<span class="lab" id="partyLab">파티</span>${btns}<p class="pn">같이 큐를 돌리는 아군을 고르면 함께 바꿀 조합을 추천해요. 최대 2명.</p>`;
}

function weakHTML(): string {
  const { S, d, field } = ctx;
  // 시작 픽: 상대 대신 이 맵(맵을 고르지 않으면 시즌)에서 자주 나오는 한 팀
  const team = field ? likelyTeam(d, field) : [];
  if (team.length)
    return `<span class="lab">자주 나오는 영웅 · ${esc(fieldPlace().name)} 픽률</span>${team.map(x => `<span class="wk">${icon(d.by[x.id].role)}${nm(x.id)}<em class="pr">${f1(x.pick)}%</em></span>`).join('')}`;
  const en = S.enemies.filter(Boolean);
  if (en.length < 2) return '<span class="lab">이 조합의 약점</span><p class="wn">상대를 2명 이상 넣으면 역할과 상관없이 상성 좋은 영웅을 보여줘요.</p>';
  const list = weakList(d, S);
  return `<span class="lab">이 조합에 상성 좋은 영웅 · 역할 무관</span>${list.map(x => `<span class="wk">${icon(d.by[x.id].role)}${nm(x.id)}<em>${fmt(x.v)}</em></span>`).join('')}`;
}

export function renderBoard(f: Eval | null): void {
  const { S, d } = ctx;
  const ar = allyRoles(S.role);
  $('#alS').innerHTML = S.allies.map((id, i) => slotHTML('allies', i, id, ar[i], f)).join('');
  $('#party').innerHTML = partyHTML();
  $('#enS').innerHTML = S.enemies.map((id, i) => slotHTML('enemies', i, id, SLOT_ROLES[i], f)).join('');
  $('#meRole').textContent = `나: ${ROLE[S.role]}`;
  $('#enCnt').textContent = `${S.enemies.filter(Boolean).length}/5`;
  $('#exn').hidden = !S.example;
  $<HTMLSelectElement>('#mapSel').value = S.map;
  const m = d.mapBy[S.map];
  for (const b of $$<HTMLButtonElement>('#sideSeg button')) {
    b.setAttribute('aria-pressed', String(!!m && !m.sym && b.dataset.side === S.side));
    b.disabled = !m || m.sym;
  }
  $('#sideLab').textContent = !m ? '공수 (맵 선택 시)' : m.sym ? '공수 구분 없는 맵' : '공수';
  for (const b of $$('#roleSeg button')) b.setAttribute('aria-pressed', String(b.dataset.role === S.role));
  $('#focus').innerHTML = focusHTML(f);
  $('#weak').innerHTML = weakHTML();
  $('#bans').innerHTML = `<span class="lab">밴</span>${S.bans.map(id => `<span class="bchip">${nm(id)}<button data-unban="${id}" aria-label="${nm(id)} 밴 해제">×</button></span>`).join('')}${S.bans.length < 6 ? '<button class="addb" id="addBan">+ 밴 추가</button>' : ''}`;
}
