// 추천 순위 목록. 내 카드를 누르면 열리는 추천 목록(PLAN 16장) 안에 있습니다. 줄 모양은 프로토타입과 같고 아바타를 더했습니다.
// 상대가 없을 때(시작 픽)는 제목만 바뀝니다. 파티를 고르면 위에 조합 추천이 있어서 '나만 바꿀 때' 제목을 붙입니다.
import { ctx } from '../ctx.ts';
import { ROLE } from '../core/ko.ts';
import type { Eval } from '../types.ts';
import { avatar } from './art.ts';
import { $, chipsHTML, esc, tierB } from './dom.ts';

export function renderList(f: Eval | null): void {
  const { S, d, visible, showAll } = ctx;
  $('#lTitle').textContent = `${ctx.field ? '시작 픽 추천' : '추천 순위'} · ${ROLE[S.role]}`;
  $('#rTitle').hidden = !ctx.party;
  $<HTMLInputElement>('#poolOnly').checked = S.poolOnly;
  if (!visible.length) {
    $('#rank').innerHTML = `<li class="empty">${S.poolOnly ? '주력 영웅으로 표시한 ' + ROLE[S.role] + ' 영웅이 없습니다. 필터를 끄고 별을 눌러 추가하세요.' : '추천할 영웅이 없습니다.'}</li>`;
    $('#more').hidden = true;
    return;
  }
  const rows = showAll ? visible : visible.slice(0, 8);
  $('#rank').innerHTML = rows
    .map(r => {
      const h = d.by[r.id];
      const st = r.det.st;
      const on = S.pool.includes(r.id);
      const cur = !!f && f.id === r.id;
      return `<li class="row${cur ? ' sel' : ''}"><button class="rb" data-pick="${r.id}"${cur ? ' aria-current="true"' : ''} aria-label="${esc(h.name)} ${r.score}점, 내 픽으로 보기">
      <span class="no">${r.rank}</span>${avatar(r.id)}
      <span class="who"><b>${esc(h.name)}</b>${tierB('시즌', h.tier)}${st ? tierB('맵', st[0]) : ''}</span>
      <span class="bar"><i style="width:${r.score}%"></i></span><span class="sc">${r.score}</span>
      <span class="why">${chipsHTML(r, 3)}</span>
    </button><button class="star" data-star="${r.id}" aria-pressed="${on}" aria-label="${esc(h.name)} 주력 영웅 ${on ? '해제' : '표시'}"><svg aria-hidden="true"><use href="#i-star"/></svg></button></li>`;
    })
    .join('');
  const more = $('#more');
  more.hidden = visible.length <= 8;
  more.textContent = showAll ? '상위 8명만 보기' : `전체 ${visible.length}명 보기`;
}
