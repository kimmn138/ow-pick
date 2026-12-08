// 영웅 선택 창 (이름·초성·영문 검색). 프로토타입과 같은 마크업입니다. 고른 뒤의 상태 변경은 app.ts의 choose()가 합니다.
import { type Team, ctx } from '../ctx.ts';
import { ROLE, cho, f1 } from '../core/ko.ts';
import { SLOT_ROLES, allyRoles } from '../core/state.ts';
import type { Hero, Role } from '../types.ts';
import { $, $$, esc, icon } from './dom.ts';

function hit(h: Hero, q: string): boolean {
  q = q.toLowerCase().replace(/[\s.:\-]/g, '');
  if (!q) return true;
  const n = h.name.toLowerCase().replace(/[\s.:\-]/g, '');
  const en = h.en.toLowerCase().replace(/[\s.:\-]/g, '');
  if (n.includes(q) || en.includes(q) || h.id.replace(/-/g, '').includes(q)) return true;
  return /^[ㄱ-ㅎ]+$/.test(q) && cho(n).includes(q);
}

export function pickerList(): void {
  const { S, d, pick } = ctx;
  if (!pick) return;
  const q = $<HTMLInputElement>('#pkQ').value;
  const r = pick.role;
  const team = pick.team === 'bans' ? S.bans : S[pick.team];
  const cur = pick.team === 'bans' ? null : team[pick.i];
  const list = d.heroes.filter(h => (r === 'all' || h.role === r) && hit(h, q));
  for (const b of $$('#pkR button')) b.setAttribute('aria-pressed', String(b.dataset.r === r));
  $('#pkG').innerHTML =
    list
      .map(h => {
        const taken = team.includes(h.id) && h.id !== cur;
        const banned = pick.team !== 'bans' && S.bans.includes(h.id);
        const other = pick.team === 'enemies' ? S.allies.includes(h.id) : pick.team === 'allies' ? S.enemies.includes(h.id) : false;
        const note = banned ? '밴됨' : taken ? '이미 선택' : other ? (pick.team === 'enemies' ? '우리 팀에도 있음' : '상대 팀에도 있음') : `시즌 ${h.tier} · 승률 ${f1(h.win)}%`;
        return `<button class="hb${h.id === cur ? ' cur' : ''}" data-hero="${h.id}"${taken || banned ? ' disabled' : ''}>${icon(h.role)}<span><b>${esc(h.name)}</b><small>${esc(note)}</small></span></button>`;
      })
      .join('') || '<p class="fine">검색 결과가 없습니다.</p>';
  $('#pkN').textContent = `${list.length}명`;
}

export function openPicker(team: Team, i: number): void {
  const { S, d } = ctx;
  const role: Role | 'all' = team === 'enemies' ? SLOT_ROLES[i] : team === 'allies' ? allyRoles(S.role)[i] : 'all';
  const cur = team === 'bans' ? null : S[team][i];
  ctx.pick = { team, i, role: cur ? d.by[cur].role : role, back: document.activeElement };
  $('#pkT').textContent = team === 'bans' ? '밴할 영웅' : `${team === 'enemies' ? '상대 팀' : '우리 팀'} · ${ROLE[role as Role]} 슬롯`;
  $('#pkClear').hidden = team === 'bans' || !cur;
  $<HTMLInputElement>('#pkQ').value = '';
  pickerList();
  const dlg = $<HTMLDialogElement>('#pk');
  if (dlg.showModal) dlg.showModal();
  else dlg.setAttribute('open', '');
  if (window.innerWidth >= 600) $('#pkQ').focus();
}

export function closePicker(): void {
  const dlg = $<HTMLDialogElement>('#pk');
  const p = ctx.pick;
  ctx.pick = null;
  if (dlg.open) {
    if (dlg.close) dlg.close();
    else dlg.removeAttribute('open');
  }
  if (!p) return;
  const back = p.back instanceof HTMLElement && p.back.isConnected ? p.back : p.team === 'bans' ? $('#addBan') : $(`[data-team="${p.team}"][data-i="${p.i}"]`);
  if (back) back.focus();
}
