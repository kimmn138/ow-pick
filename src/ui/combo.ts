// 2·3인큐 조합 추천 상자. 보드에서 파티원을 고르면 추천 목록(내 카드를 누르면 열림)의 맨 위에 나옵니다. 계산은 core/party.ts
import { ctx } from '../ctx.ts';
import { CL, ROLE, SY_L } from '../core/ko.ts';
import { pairVal } from '../core/score.ts';
import type { Combo, HeroId, PartyPick } from '../types.ts';
import { avatar } from './art.ts';
import { $, nm } from './dom.ts';
import { pct, wcLabel, winFor } from './win.ts';

/** '나' 또는 파티원의 역할 이름 */
const who = (p: PartyPick) => (p.slot === null ? '나' : ROLE[p.role]);

/** 파티원 한 사람: 아바타, 나/역할, 영웅, 개인 점수, 지금 영웅에서 바뀌는지 */
function memberHTML(p: PartyPick): string {
  const ch = p.slot === null || !p.cur ? '' : p.cur === p.ev.id ? '그대로' : `${nm(p.cur)}에서 바꿈`;
  return `<span class="cpm">${avatar(p.ev.id, 's')}<small>${who(p)}</small><b>${nm(p.ev.id)}</b><em>${p.ev.score}</em>${ch ? `<small class="cch">${ch}</small>` : ''}</span>`;
}

/** 파티원끼리 궁합 칩: 가장 좋은 쌍(좋음 이상)과 가장 나쁜 쌍(나쁨 이하) */
function pairChips(c: Combo): string {
  const ids = c.picks.map(p => p.ev.id);
  const pairs: { a: HeroId; b: HeroId; v: number }[] = [];
  for (let i = 0; i < ids.length; i++)
    for (let j = i + 1; j < ids.length; j++) {
      const v = pairVal(ctx.d, ids[i], ids[j], 'sy', false);
      if (v !== null) pairs.push({ a: ids[i], b: ids[j], v });
    }
  pairs.sort((x, y) => y.v - x.v);
  const good = pairs.find(p => p.v >= 0.5);
  const bad = pairs.filter(p => p.v <= -0.5).at(-1);
  return [good, bad]
    .filter(p => !!p)
    .map(p => `<span class="chip ${CL(p.v)}">${nm(p.a)}·${nm(p.b)} 궁합 ${SY_L(p.v)}</span>`)
    .join('');
}

/** 이 조합을 적용했을 때의 예상 승률 (PLAN 22장): 나 + 파티원 슬롯을 조합대로 바꾼 우리 팀 */
const comboWin = (c: Combo) => winFor(c.picks[0].ev.id, new Map(c.picks.slice(1).map(p => [p.slot!, p.ev.id])));

function comboHTML(c: Combo, i: number): string {
  const chips = pairChips(c);
  const w = comboWin(c);
  const label = `${i + 1}위 조합 적용: ${c.picks.map(p => `${who(p)} ${nm(p.ev.id)}`).join(', ')}${wcLabel(w)}`;
  return `<li class="cmb${i === 0 ? ' top' : ''}"><span class="no">${i + 1}</span><div class="cms">${c.picks.map(memberHTML).join('')}</div><div class="cav"><p class="cs"><small>평균</small><b>${c.score}</b></p>${w ? `<p class="cwc">예상 승률 <b>${pct(w)}%</b></p>` : ''}<button class="btn cap" data-combo="${i}" aria-label="${label}">적용</button></div>${chips ? `<div class="why">${chips}</div>` : ''}</li>`;
}

export function renderCombos(): void {
  const r = ctx.party;
  $('#cbox').hidden = !r;
  if (!r) return;
  $('#cTitle').textContent = `${r.combos[0]?.picks.length ?? ctx.S.party.length + 1}인큐 조합 추천`;
  $('#cList').innerHTML = r.combos.length
    ? r.combos.map(comboHTML).join('')
    : '<li class="empty">조건에 맞는 조합이 없습니다. 밴 목록이나 주력 영웅 필터를 확인하세요.</li>';
  // 기준선: 파티원은 지금 영웅 그대로 두고 나만 고를 때
  const b = r.base;
  const top = r.combos[0];
  const same = !!b && !!top && b.picks.every((p, x) => p.ev.id === top.picks[x].ev.id);
  const base = $('#cBase');
  base.hidden = !b;
  base.textContent = !b
    ? ''
    : same
      ? `파티원은 지금 영웅 그대로 두는 조합이 가장 좋아요(평균 ${b.score}점).`
      : `파티원은 그대로 두고 나만 고르면 평균 ${b.score}점(${ctx.d.by[b.picks[0].ev.id].name})이에요.`;
  // 나와 같은 역할인 파티원이 있으면: 두 사람이 영웅을 맞바꿔도 같은 조합
  const roles = [ctx.S.role, ...(top?.picks.slice(1).map(p => p.role) ?? [])];
  $('#cSwap').hidden = !top || new Set(roles).size === roles.length;
}
