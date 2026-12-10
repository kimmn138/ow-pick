// 밴 추천 표시 (PLAN 24장): 경기 설정 줄의 '밴 추천'과 작은 창의 밴 줄. 계산은 core/ban.ts이고,
// app.ts render가 다시 그릴 때마다 adviseBans로 ctx.banRecs를 만듭니다(입력이 같으면 지난 결과를 그대로 씀).
import { ctx } from '../ctx.ts';
import { type BanRec, banRecs } from '../core/ban.ts';
import { MU_L, f1, fmt } from '../core/ko.ts';
import { MAX_BANS, ourPools } from '../core/state.ts';
import type { GameData, HeroId } from '../types.ts';
import { avatar } from './art.ts';
import { $, esc, nm } from './dom.ts';

let memo: { d: GameData; key: string; recs: BanRec[] } | null = null;

/** 밴 추천. me = 내 카드의 영웅. 데이터와 입력(맵 · 밴 · 두 팀 · 역할 · 나와 파티원의 주력 영웅 · 나)이 지난번과 같으면
 *  다시 계산하지 않음 (가중치 막대를 끄는 동안처럼 다시 그리기가 잦을 때) */
export function adviseBans(me: HeroId | null): BanRec[] {
  const { d, S } = ctx;
  const key = JSON.stringify([S.map, S.bans, S.enemies, S.allies, S.role, ourPools(S), me]);
  if (memo?.d === d && memo.key === key) return memo.recs;
  const recs = banRecs(d, S, me);
  memo = { d, key, recs };
  return recs;
}

/** 추천 까닭 한 줄: 우리 팀 영웅에게 유리한지(상성 몫이 더 크면) 또는 승률, 그리고 픽률.
 *  예: '캐서디 상대로 매우 유리 · 픽률 13%', '이 맵 승률 55.5% · 픽률 9%' */
export function banWhy(r: BanRec): string {
  const d = ctx.d;
  const top = r.over[0];
  const vs = top
    ? `${r.over
        .filter(o => MU_L(o.v) === MU_L(top.v))
        .slice(0, 2)
        .map(o => d.by[o.id].name)
        .join(' · ')} 상대로 ${MU_L(top.v)}`
    : '';
  const strong = r.parts.heroes > 0 ? `${d.mapBy[ctx.S.map] ? '이 맵' : '시즌'} 승률 ${f1(r.rate)}%` : '';
  const first = vs && (r.parts.counter >= r.parts.heroes || !strong) ? vs : strong || vs;
  return [first, `픽률 ${Math.round(r.pick)}%`].filter(Boolean).join(' · ');
}

/** 화면 읽기 프로그램이 읽을 문구. 예: '미즈키 밴하기. 밴하면 예상 승률 0.6%p 오름, 캐서디 상대로 유리 · 픽률 13%' */
export const banLabel = (r: BanRec) => `${ctx.d.by[r.id].name} 밴하기. 밴하면 예상 승률 ${f1(r.gain)}%p 오름, ${banWhy(r)}`;

/** 경기 설정 줄의 '밴 추천'. 밴이 다 찼거나 데이터를 받기 전이면 숨김. 상대를 넣었으면(밴 단계가 지남) 언제 나오는지만 */
export function renderBanRecs(): void {
  const { S, focus } = ctx;
  const box = $('#banRec');
  box.hidden = !ctx.win || S.bans.length >= MAX_BANS;
  if (box.hidden) return;
  const body = $('#brs');
  if (S.enemies.some(Boolean)) {
    body.innerHTML = '<p class="brn">상대 팀을 넣기 전(밴 단계)에 추천해요.</p>';
    return;
  }
  const recs = ctx.banRecs;
  if (!recs.length) {
    body.innerHTML = '<p class="brn">밴해서 예상 승률이 0.1%p 넘게 오르는 영웅이 없어요.</p>';
    return;
  }
  body.innerHTML =
    recs
      .map(
        r =>
          `<button class="brb" type="button" data-ban-rec="${r.id}" aria-label="${esc(banLabel(r))}">${avatar(r.id, 's')}<span class="bt"><b>${nm(r.id)}<em>${fmt(r.gain)}%p</em></b><small>${esc(banWhy(r))}</small></span></button>`,
      )
      .join('') + `<p class="brn">밴하면 오르는 예상 승률${focus ? ` · 내 픽 ${nm(focus.id)} 기준` : ''}${ourPools(S).length ? ' · 주력 영웅 빼고' : ''}</p>`;
}

/** 작은 창 밴 줄의 추천: 초상화와 오르는 폭. 이름과 까닭은 마우스를 올리면 (화면 읽기 프로그램은 이름으로) */
export function quickBanRecsHTML(): string {
  const recs = ctx.banRecs;
  if (!recs.length) return '';
  return `<span class="qbr"><span class="qbl">추천</span>${recs
    .map(r => `<button type="button" class="qbb" data-qban="${r.id}" aria-label="${esc(banLabel(r))}" title="${esc(`${ctx.d.by[r.id].name} · ${banWhy(r)}`)}">${avatar(r.id, 's')}<em>${fmt(r.gain)}</em></button>`)
    .join('')}</span>`;
}
