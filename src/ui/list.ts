// 추천 순위 목록. 내 카드를 누르면 열리는 추천 목록(PLAN 16장) 안에 있습니다. 줄 모양은 프로토타입과 같고 아바타를 더했습니다.
// 상대가 없을 때(시작 픽)는 제목만 바뀝니다. 파티를 고르면 위에 조합 추천이 있고, 그 아래 '혼자 바꿀 때'에서
// 나와 파티원 중 한 사람을 골라 그 사람만 바꿀 때의 순위를 봅니다(PLAN 21장). 줄마다 그 영웅을 고를 때의 예상 승률(22장).
// 파티원 순위의 별과 '이 파티원은 주력 영웅만'은 그 파티원의 주력 영웅입니다(25장).
import { ctx } from '../ctx.ts';
import { ROLE } from '../core/ko.ts';
import type { Eval, HeroId, Solo } from '../types.ts';
import { avatar } from './art.ts';
import { $, chipsHTML, esc, icon, nm, tierB } from './dom.ts';
import { wcHTML, wcLabel, winFor } from './win.ts';

/** 처음에 보이는 줄 수 */
const TOP = 8;

/** 주력 영웅 별 버튼. slot = 파티원 슬롯(그 파티원의 주력 영웅), 없으면 나 */
function starBtn(id: HeroId, on: boolean, slot?: number): string {
  const name = esc(ctx.d.by[id].name);
  const data = slot === undefined ? `data-star="${id}"` : `data-mstar="${id}" data-slot="${slot}"`;
  const whose = slot === undefined ? '' : '파티원 ';
  return `<button class="star" ${data} aria-pressed="${on}" aria-label="${name} ${whose}주력 영웅 ${on ? '해제' : '표시'}"><svg aria-hidden="true"><use href="#i-star"/></svg></button>`;
}

export function renderList(f: Eval | null): void {
  const { S } = ctx;
  $('#lTitle').textContent = `${ctx.field ? '시작 픽 추천' : '추천 순위'} · ${ROLE[S.role]}`;
  $<HTMLInputElement>('#poolOnly').checked = S.poolOnly;
  // 파티원이 있으면 위 필터는 내 것임을 밝힘 (파티원 필터는 '혼자 바꿀 때'에서 그 파티원을 고르면)
  $('#poolLab').textContent = ctx.solos.length ? '내 주력 영웅만' : '주력 영웅만';
  const solo = ctx.solos.find(x => x.slot === ctx.soloTab);
  renderSoloHead(solo, f);
  if (solo) renderMate(solo);
  else renderMine(f);
}

function moreBtn(total: number): void {
  const more = $('#more');
  more.hidden = total <= TOP;
  more.textContent = ctx.showAll ? `상위 ${TOP}명만 보기` : `전체 ${total}명 보기`;
}

/** '혼자 바꿀 때' 제목, 나 · 파티원 버튼, 설명. 파티를 고르지 않았으면 감춤 */
function renderSoloHead(solo: Solo | undefined, f: Eval | null): void {
  const { S, d, solos } = ctx;
  $('#solo').hidden = !solos.length;
  if (!solos.length) return;
  $('#soloSeg').innerHTML =
    `<button type="button" data-solo="me" aria-pressed="${!solo}">${icon(S.role)}<span>나</span></button>` +
    solos
      .map(x => {
        const who = x.cur ? nm(x.cur) : `${ROLE[x.role]} 슬롯`;
        return `<button type="button" data-solo="${x.slot}" aria-pressed="${x === solo}" aria-label="파티원 ${ROLE[x.role]} ${who}">${icon(x.role)}<span>${who}</span></button>`;
      })
      .join('');
  const keep = `${f ? `나(${d.by[f.id].name})와 ` : ''}다른 아군은 그대로예요.`;
  const only = !!solo && S.mates[solo.slot].only;
  $('#soloNote').textContent = !solo
    ? '파티원은 지금 영웅 그대로 두고 나만 바꿀 때예요.'
    : `${solo.cur ? `${d.by[solo.cur].name}만 바꿀 때` : `비어 있는 ${ROLE[solo.role]} 슬롯에 넣을 때`} 그 파티원의 점수예요. ${keep} 누르면 그 슬롯에 넣어요. 별은 이 파티원의 주력 영웅이에요.` +
      (only ? ' 지금은 주력 영웅과 지금 영웅만 보여요.' : '');
  // 이 파티원의 '주력 영웅만' (PLAN 25장)
  $('#mateOnlyBox').hidden = !solo;
  $<HTMLInputElement>('#mateOnly').checked = only;
}

/** 내 순위: 누르면 내 픽, 별은 주력 영웅 */
function renderMine(f: Eval | null): void {
  const { S, d, visible, showAll } = ctx;
  if (!visible.length) {
    $('#rank').innerHTML = `<li class="empty">${S.poolOnly ? '주력 영웅으로 표시한 ' + ROLE[S.role] + ' 영웅이 없습니다. 필터를 끄고 별을 눌러 추가하세요.' : '추천할 영웅이 없습니다.'}</li>`;
    $('#more').hidden = true;
    return;
  }
  const rows = showAll ? visible : visible.slice(0, TOP);
  $('#rank').innerHTML = rows
    .map(r => {
      const h = d.by[r.id];
      const st = r.det.st;
      const on = S.pool.includes(r.id);
      const cur = !!f && f.id === r.id;
      const w = winFor(r.id);
      return `<li class="row${cur ? ' sel' : ''}"><button class="rb" data-pick="${r.id}"${cur ? ' aria-current="true"' : ''} aria-label="${esc(h.name)} ${r.score}점${wcLabel(w)}, 내 픽으로 보기">
      <span class="no">${r.rank}</span>${avatar(r.id)}
      <span class="who"><b>${esc(h.name)}</b>${tierB('시즌', h.tier)}${st ? tierB('맵', st[0]) : ''}</span>
      <span class="bar"><i style="width:${r.score}%"></i></span><span class="sc">${r.score}</span>
      <span class="why">${wcHTML(w)}${chipsHTML(r, 3)}</span>
    </button>${starBtn(r.id, on)}</li>`;
    })
    .join('');
  moreBtn(visible.length);
}

/** 파티원 한 사람의 순위: 지금 영웅은 '지금' 표시, 다른 영웅은 지금보다 몇 점인지. 누르면 그 파티원 슬롯에 넣음.
 *  별은 그 파티원의 주력 영웅이고, 그 파티원이 '주력 영웅만'을 켰으면 주력 영웅과 지금 영웅만 (PLAN 25장) */
function renderMate(x: Solo): void {
  const { S, d, showAll, focus } = ctx;
  const mate = S.mates[x.slot];
  if (!x.ranking.length) {
    $('#rank').innerHTML = `<li class="empty">넣을 수 있는 ${ROLE[x.role]} 영웅이 없습니다. 밴 목록을 확인하세요.</li>`;
    $('#more').hidden = true;
    return;
  }
  const cur = x.ranking.find(r => r.id === x.cur) ?? null;
  let rows = showAll ? x.visible : x.visible.slice(0, TOP);
  // 지금 영웅이 위쪽 줄에 없으면 맨 아래에 붙여서 비교할 수 있게
  if (cur && !rows.includes(cur)) rows = [...rows, cur];
  // 필터를 켰는데 넣을 수 있는 주력 영웅이 없음 (지금 영웅만 남음)
  const none = mate.only && !x.visible.some(r => r !== cur);
  $('#rank').innerHTML =
    rows
      .map(r => {
        const h = d.by[r.id];
        const st = r.det.st;
        const now = r === cur;
        const gain = cur && !now ? r.score - cur.score : null;
        // 나는 내 카드의 영웅 그대로, 이 파티원 슬롯에만 이 영웅
        const w = winFor(focus?.id ?? null, new Map([[x.slot, r.id]]));
        const diff =
          gain === null
            ? ''
            : `<span class="chip ${gain > 0 ? 'p1' : gain < 0 ? 'n1' : 'z0'}">${gain ? `지금보다 ${gain > 0 ? '+' : '−'}${Math.abs(gain)}` : '지금과 같은 점수'}</span>`;
        const body = `<span class="no">${r.rank}</span>${avatar(r.id)}
      <span class="who"><b>${esc(h.name)}</b>${now ? '<span class="mtag">지금</span>' : ''}${tierB('시즌', h.tier)}${st ? tierB('맵', st[0]) : ''}</span>
      <span class="bar"><i style="width:${r.score}%"></i></span><span class="sc">${r.score}</span>
      <span class="why">${wcHTML(w)}${diff}${chipsHTML(r, 3)}</span>`;
        const star = starBtn(r.id, mate.pool.includes(r.id), x.slot);
        if (now) return `<li class="row sel"><div class="rb" aria-current="true">${body}</div>${star}</li>`;
        const label = `${esc(h.name)} ${r.score}점${wcLabel(w)}${gain === null ? '' : gain ? `, 지금보다 ${gain > 0 ? gain + '점 높음' : -gain + '점 낮음'}` : ', 지금과 같은 점수'}, ${ROLE[x.role]} 파티원 슬롯에 넣기`;
        return `<li class="row"><button class="rb" data-mate="${x.slot}" data-mhero="${r.id}" aria-label="${label}">${body}</button>${star}</li>`;
      })
      .join('') +
    (none ? `<li class="empty">넣을 수 있는 ${ROLE[x.role]} 주력 영웅이 없습니다. 이 파티원의 필터를 끄고 별을 눌러 추가하세요.</li>` : '');
  moreBtn(x.visible.length);
}
