// 운영법 패널(보드 오른쪽): 점수 분해, 게임 플랜, 상대별 상성·상대법, 아군과의 호흡, 맵·통계. 프로토타입과 같은 마크업에
// 통계 기준 줄(지역 · 모드 · 티어)을 더했고, 상대법·궁합은 OWC 링크 대신 이 자리에서 나무위키 본문을 펼칩니다.
// 상대가 없을 때(시작 픽)는 자주 나오는 상대로 게임 플랜과 상대 목록을 채웁니다.
import { ctx } from '../ctx.ts';
import { CL, MU_L, ROLE, SY_L, W_LABEL, f1, fmt, josa } from '../core/ko.ts';
import { likelyTeam, pairVal, rate, sideRecs } from '../core/score.ts';
import { ensureText, textOf, textStatus } from '../data/texts.ts';
import type { Eval, HeroId, MapStat, PairDetail, WeightKey } from '../types.ts';
import { avatar } from './art.ts';
import { pairHTML } from './body.ts';
import { $, esc, fieldPlace, lastName, names, nm, tierB } from './dom.ts';
import { statsBasis } from './stamp.ts';
import { winBlockHTML, winFor } from './win.ts';

const OWC = 'https://scarf005.github.io/owc/';

const owcLink = (view: string, c: HeroId, t: HeroId) =>
  `${OWC}?view=${view}&hero=${encodeURIComponent(c)}${ctx.S.map ? '&map=' + encodeURIComponent(ctx.S.map) : ''}&target=${encodeURIComponent(t)}`;

type Kind = 'mu' | 'sy';
const READ_LABEL: Record<Kind, string> = { mu: '상대법 읽기', sy: '궁합 읽기' };
const bodyId = (kind: Kind, t: HeroId) => `rd-${kind}-${t}`;
const textVersion = () => ctx.meta?.owc.tag ?? '';

/** 펼친 본문 내용. c = 패널 영웅, t = 상대(또는 아군). 두 영웅 문서가 서로에 대해 쓴 본문 (미러전이면 하나) */
function bodyHTML(kind: Kind, c: HeroId, t: HeroId): string {
  const ids = c === t ? [c] : [c, t];
  const st = ids.map(textStatus);
  if (st.some(s => s !== 'ok' && s !== 'error')) return '<p class="fine">본문 불러오는 중…</p>';
  if (st.includes('error'))
    return `<p class="fine">본문을 불러오지 못했어요. <a href="${esc(owcLink(kind === 'mu' ? 'matchups' : 'synergies', c, t))}">OWC에서 원문 보기</a></p>`;
  const { d } = ctx;
  return pairHTML(ids.map((id, i) => ({ name: d.by[id].name, page: d.by[id].page, entry: textOf(id)?.[kind][ids.length > 1 ? ids[1 - i] : id] })));
}

/** 행의 '읽기' 버튼과 그 아래 본문 자리 */
function readHTML(kind: Kind, c: HeroId, t: HeroId): string {
  const key = `${kind}:${t}`;
  const open = ctx.open.has(key);
  return (
    `<button class="rd" type="button" data-rd="${esc(key)}" aria-expanded="${open}" aria-controls="${bodyId(kind, t)}">${open ? '접기' : READ_LABEL[kind]}</button>` +
    `<div class="rdb" id="${bodyId(kind, t)}"${open ? '' : ' hidden'}>${open ? bodyHTML(kind, c, t) : ''}</div>`
  );
}

/** 본문 펼치기·접기. 패널 전체를 다시 그리지 않고 그 행만 바꿔서 포커스가 버튼에 남음 */
export function toggleBody(key: string): void {
  const f = ctx.focus;
  if (!f) return;
  const [kind, t] = key.split(':') as [Kind, HeroId];
  const open = !ctx.open.has(key);
  if (open) {
    ctx.open.add(key);
    ensureText(f.id, textVersion());
    ensureText(t, textVersion());
  } else ctx.open.delete(key);
  const btn = document.querySelector<HTMLButtonElement>(`button[data-rd="${key}"]`);
  const box = document.getElementById(bodyId(kind, t));
  if (btn) {
    btn.setAttribute('aria-expanded', String(open));
    btn.textContent = open ? '접기' : READ_LABEL[kind];
  }
  if (box) {
    box.hidden = !open;
    box.innerHTML = open ? bodyHTML(kind, f.id, t) : '';
  }
}

/** 본문 파일이 도착하거나 실패했을 때: 펼쳐 둔 본문만 다시 채움 */
export function refreshBodies(): void {
  const f = ctx.focus;
  if (!f) return;
  for (const key of ctx.open) {
    const [kind, t] = key.split(':') as [Kind, HeroId];
    const box = document.getElementById(bodyId(kind, t));
    if (box && !box.hidden) box.innerHTML = bodyHTML(kind, f.id, t);
  }
}

/** 한가할 때 실행 (requestIdleCallback이 없는 Safari는 잠시 뒤) */
function idle(fn: () => void): void {
  if (typeof window.requestIdleCallback === 'function') window.requestIdleCallback(() => fn());
  else setTimeout(fn, 200);
}

/** 상대 목록 한 줄: 상성 칩, 두 문서의 평가, 상대법 읽기. pre = 작은 글씨 앞에 붙일 것 (이스케이프된 마크업) */
function muRow(c: HeroId, e: PairDetail, pre = ''): string {
  const { d } = ctx;
  const x = rate(d, c, e.id, 'mu');
  const y = rate(d, e.id, c, 'mu');
  const lab = e.mirror ? '미러전' : e.v === null ? '평가 없음' : MU_L(e.v);
  const cls = e.mirror || e.v === null ? 'z0' : CL(e.v);
  const src = e.mirror ? '같은 영웅끼리의 대결' : `${nm(c)} 문서: ${x === null ? '평가 없음' : MU_L(x)} · ${nm(e.id)} 문서: ${y === null ? '평가 없음' : nm(e.id) + ' ' + MU_L(y)}`;
  return `<li><span class="chip ${cls}">${lab}</span><span class="mt"><b>${avatar(e.id, 's')}vs ${nm(e.id)}</b><small>${pre}${src}</small></span>${readHTML('mu', c, e.id)}</li>`;
}

function planHTML(f: Eval): string {
  const { S, d, visible } = ctx;
  const c = f.id;
  const h = d.by[c];
  const det = f.det;
  const m = d.mapBy[S.map];
  const li: string[] = [];
  const good = det.enemies
    .filter(e => e.v !== null && e.v >= 1)
    .sort((a, b) => b.v! - a.v!)
    .map(e => e.id);
  const bad = det.enemies.filter(e => e.v !== null && e.v <= -1).sort((a, b) => a.v! - b.v!);
  const friends = det.allies
    .filter(a => a.v !== null && a.v >= 1)
    .sort((a, b) => b.v! - a.v!)
    .map(a => a.id);
  const sour = det.allies.filter(a => a.v !== null && a.v <= -1).map(a => a.id);
  if (ctx.field) {
    // 시작 픽: 상대 대신 자주 나오는 한 팀(탱1·딜2·힐2) 기준
    li.push(
      `<b>시작 픽</b> 상대 픽을 모를 때의 추천이에요. ${esc(fieldPlace().at)} 자주 나오는 영웅을 상대로 가정해 상성을 냈어요. 상대가 보이면 상대 팀 슬롯에 넣어 다시 확인하세요.`,
    );
    const likely = likelyTeam(d, ctx.field)
      .filter(x => x.id !== c)
      .map(x => ({ id: x.id, v: pairVal(d, c, x.id, 'mu', true) }));
    const lg = likely.filter(x => x.v !== null && x.v >= 1).sort((a, b) => b.v! - a.v!);
    const lb = likely.filter(x => x.v !== null && x.v <= -1).sort((a, b) => a.v! - b.v!);
    if (lg.length) li.push(`<b>자주 나오는 상대 중 노릴 대상</b> ${names(lg.map(x => x.id))}.`);
    if (lb.length) li.push(`<b>자주 나오는 상대 중 조심할 대상</b> ${lb.map(x => `${nm(x.id)} (${MU_L(x.v!)})`).join(', ')}. 아래에서 상대법을 먼저 읽어 두세요.`);
  } else if (!S.enemies.some(Boolean)) li.push('상대 조합을 넣으면 노릴 대상과 조심할 대상, 상대별 대처법이 채워집니다.');
  if (good.length) li.push(`<b>노릴 대상</b> ${names(good)}. ${esc(h.name)} 쪽이 상성상 유리하니 교전을 이 영웅들 쪽으로 걸어 이득을 챙기세요.`);
  for (const e of bad) {
    const helpers = S.allies
      .filter((a): a is HeroId => !!a)
      .filter(a => {
        const v = pairVal(d, a, e.id, 'mu', true);
        return v !== null && v >= 1;
      });
    const en = d.by[e.id].name;
    li.push(
      `<b>조심할 대상</b> ${esc(en)} (${MU_L(e.v!)}). ` +
        (helpers.length
          ? `${names(helpers)}${josa(lastName(helpers), '이', '가')} ${esc(en)} 상대로 유리하니 그 아군 근처에서 싸우고 ${esc(en)}${josa(en, '은', '는')} 맡기세요.`
          : `정면 대결은 피하고, 아래에서 ${esc(en)} 상대법을 먼저 읽어 두세요.`),
    );
  }
  if (S.enemies.some(Boolean) && !good.length && !bad.length) li.push('상대 조합에 뚜렷한 유불리가 없는 무난한 픽입니다. 메타와 맵 점수가 순위를 가릅니다.');
  if (friends.length) li.push(`<b>함께 움직일 아군</b> ${names(friends)}. 시너지 평가가 좋아 같이 들어가거나 서로 받쳐 주기 좋습니다.`);
  if (sour.length) li.push(`<b>호흡 주의</b> ${names(sour)}${josa(lastName(sour), '과', '와')}는 시너지 평가가 나쁩니다. 동선을 따로 가져가는 편이 낫습니다.`);
  if (m) {
    const st = det.st;
    const rec = det.rec;
    li.push(
      (st
        ? `<b>${esc(m.name)}</b> 맵 티어 ${esc(st[0])}, 승률 ${f1(st[4])}%, 픽률 ${f1(st[5])}%, 적합도 ${Math.round(st[3])}.`
        : `<b>${esc(m.name)}</b> 고른 티어의 OW ATHENA 맵 표에 없어서 맵 통계 없이 계산했어요.`) +
        (rec ? ` 나무위키가 ${m.sym ? '' : S.side === 'atk' ? '공격 ' : '수비 '}추천 픽으로 꼽은 영웅이에요.` : ''),
    );
  }
  const ban = det.st ? det.st[6] : h.ban;
  if (ban >= 15) {
    const alt = visible.find(r => r.id !== c);
    li.push(`<b>밴 주의</b> 밴률 ${f1(ban)}%라 밴될 수 있습니다.` + (alt ? ` 그럴 땐 ${nm(alt.id)}${josa(d.by[alt.id].name, '을', '를')} 고려하세요(${alt.score}점).` : ''));
  }
  return `<ul class="plan">${li.map(x => `<li>${x}</li>`).join('')}</ul>`;
}

function breakdownHTML(f: Eval): string {
  const { S, d } = ctx;
  const keys = Object.keys(f.comp) as WeightKey[];
  const tw = keys.reduce((a, k) => a + S.weights[k], 0);
  const det = f.det;
  const h = d.by[f.id];
  const raw: Record<WeightKey, () => string> = {
    counter: () =>
      det.exp
        ? `예상: 자주 나오는 상대 기준 평균 ${fmt(det.cMean!)} (−2~+2)`
        : `상대 ${det.cN}명 평균 ${fmt(det.cMean!)} (−2~+2)${det.enemies.some(e => e.mirror) ? ', 미러 제외' : ''}`,
    meta: () => (det.st ? `이 맵 메타 점수 ${f1(det.st[2])} · 시즌 ${f1(h.meta)}` : `시즌 메타 점수 ${f1(h.meta)}`),
    map: () => `맵 적합도 ${Math.round(det.st![3])}${det.rec ? ' · 나무위키 추천 가산' : ''}`,
    syn: () => `아군 ${det.sN}명 평균 ${fmt(det.sMean!)} (−2~+2)`,
  };
  const off: Record<WeightKey, string> = {
    counter: '상대 조합을 넣으면 반영',
    meta: '',
    map: d.mapBy[S.map] ? '고른 티어에 이 맵 통계가 없어 빠짐' : '맵을 고르면 반영',
    syn: '우리 팀을 넣으면 반영',
  };
  return (['counter', 'meta', 'map', 'syn'] as WeightKey[])
    .map(k => {
      if (!(k in f.comp)) return `<div class="brow off"><span>${W_LABEL[k]}</span><span class="dv"></span><b>–</b><small>${off[k]}</small></div>`;
      const v = f.comp[k]!;
      const w = tw ? Math.round((S.weights[k] / tw) * 100) : 0;
      return `<div class="brow"><span>${W_LABEL[k]}</span><span class="dv"><i class="ng" style="width:${v < 0 ? Math.min(100, -v * 50) : 0}%"></i><i class="ps" style="width:${v > 0 ? Math.min(100, v * 50) : 0}%"></i></span><b>${fmt(v)}</b><small>${raw[k]()} · 비중 ${w}%</small></div>`;
    })
    .join('');
}

export function renderPanel(f: Eval | null): void {
  const { S, d } = ctx;
  const P = $('#panel');
  if (!f) {
    P.innerHTML = '<p class="fine">추천할 영웅이 없어 운영법을 보여줄 수 없습니다.</p>';
    return;
  }
  const c = f.id;
  // 패널 영웅이 바뀌면 펼친 본문을 모두 접고, 그 영웅의 본문 파일을 한가할 때 미리 받음
  if (ctx.openFor !== c) {
    ctx.open.clear();
    ctx.openFor = c;
    idle(() => {
      if (ctx.openFor === c) ensureText(c, textVersion());
    });
  }
  const h = d.by[c];
  const det = f.det;
  const m = d.mapBy[S.map];
  const ens = [...det.enemies].sort((a, b) => (a.v ?? 9) - (b.v ?? 9));
  // 시작 픽: 상대 대신 자주 나오는 한 팀. 줄마다 픽률을 붙이고 똑같이 위험한 상대부터
  const likely = !ens.length && ctx.field ? likelyTeam(d, ctx.field) : [];
  const lrows = likely
    .map(x => ({ id: x.id, v: x.id === c ? null : pairVal(d, c, x.id, 'mu', true), mirror: x.id === c || undefined, pick: x.pick }))
    .sort((a, b) => (a.v ?? 9) - (b.v ?? 9));
  const muTitle = lrows.length ? '자주 나오는 상대 · 상성과 상대법' : '상대별 상성 · 상대법';
  const muHTML = ens.length
    ? `<ul class="mul">${ens.map(e => muRow(c, e)).join('')}</ul><p class="fine" style="margin:8px 0 0">위험한 상대부터 정렬했어요. 상대법 읽기를 누르면 두 영웅의 나무위키 문서 서술을 바로 보여 줍니다.</p>`
    : lrows.length
      ? `<ul class="mul">${lrows.map(e => muRow(c, e, `픽률 ${f1(e.pick)}% · `)).join('')}</ul><p class="fine" style="margin:8px 0 0">${esc(fieldPlace().name)} 픽률이 높은 영웅을 탱커 1 · 딜러 2 · 지원 2로 골랐어요. 상대 팀 슬롯에 영웅을 넣으면 실제 상대로 바뀝니다.</p>`
      : '<p class="fine">상대 팀 슬롯에 영웅을 넣으면 상대별 상성과 상대법이 여기에 나옵니다.</p>';
  const syHTML = det.allies.length
    ? `<ul class="mul">${[...det.allies]
        .sort((a, b) => (b.v ?? -9) - (a.v ?? -9))
        .map(a => {
          const x = rate(d, c, a.id, 'sy');
          const y = rate(d, a.id, c, 'sy');
          const lab = a.v === null ? '평가 없음' : SY_L(a.v);
          const cls = a.v === null ? 'z0' : CL(a.v);
          const src = `${nm(c)} 문서: ${x === null ? '평가 없음' : SY_L(x)} · ${nm(a.id)} 문서: ${y === null ? '평가 없음' : SY_L(y)}`;
          return `<li><span class="chip ${cls}">${lab}</span><span class="mt"><b>${avatar(a.id, 's')}${nm(a.id)}${josa(d.by[a.id].name, '과', '와')} 함께</b><small>${src}</small></span>${readHTML('sy', c, a.id)}</li>`;
        })
        .join('')}</ul>`
    : '<p class="fine">우리 팀 슬롯에 영웅을 넣으면 아군별 시너지 평가가 나옵니다.</p>';
  const st = det.st;
  // 맵 열 한 칸. 고른 티어의 맵 표에 이 영웅이 없으면 '–'
  const mc = (v: (s: MapStat) => string) => (m ? `<td>${st ? v(st) : '–'}</td>` : '');
  let mapHTML = `<div class="scroll"><table class="st"><thead><tr><th></th><th>시즌 전체</th>${m ? `<th>${esc(m.name)}</th>` : ''}</tr></thead><tbody>
    <tr><td>티어</td><td>${esc(h.tier)}</td>${mc(s => esc(s[0]))}</tr>
    <tr><td>메타 점수</td><td>${f1(h.meta)}</td>${mc(s => f1(s[2]))}</tr>
    <tr><td>승률</td><td>${f1(h.win)}%</td>${mc(s => `${f1(s[4])}%`)}</tr>
    <tr><td>픽률</td><td>${f1(h.pick)}%</td>${mc(s => `${f1(s[5])}%`)}</tr>
    <tr><td>밴률</td><td>${f1(h.ban)}%</td>${mc(s => `${f1(s[6])}%`)}</tr>
    ${m ? `<tr><td>맵 적합도</td><td>–</td>${mc(s => f1(s[3]))}</tr>` : ''}
  </tbody></table></div><p class="fine basis">${esc(statsBasis())} 기준</p>`;
  if (m) {
    const recs = sideRecs(m, S.side);
    const sideTxt = m.sym ? '' : S.side === 'atk' ? ' 공격' : ' 수비';
    mapHTML += recs.length
      ? `<p class="recs"><b>나무위키${sideTxt} 추천 픽</b> ${recs.map(r => (r[0] === c ? `<mark>${nm(r[0])}</mark>` : nm(r[0]))).join(', ')}</p>`
      : '<p class="recs fine">나무위키에 이 맵의 추천 픽 정보가 없습니다.</p>';
    if (det.rec && det.rec[1]) mapHTML += `<p class="recs">${esc(det.rec[1])}</p>`;
  }
  const owcUrl = `${OWC}?view=matchups&hero=${encodeURIComponent(c)}${m ? '&map=' + encodeURIComponent(m.id) : ''}`;
  const w = winFor(c);
  P.innerHTML = `<header class="ph"><div class="phn">${avatar(c, 'l')}<div><p class="lab">운영법 · ${ROLE[h.role]} · 전체 ${f.rank}위</p><h2 class="disp">${esc(h.name)}</h2></div></div><div class="big">${f.score}<small>점</small></div></header>
    <div class="badges">${tierB('시즌', h.tier)}${st ? tierB('이 맵', st[0]) : ''}</div>
    <div class="brk">${breakdownHTML(f)}</div>
    ${w ? `<h3>예상 승률</h3>${winBlockHTML(w)}` : ''}
    <h3>게임 플랜</h3>${planHTML(f)}
    <h3>${muTitle}</h3>${muHTML}
    <h3>아군과의 호흡</h3>${syHTML}
    <h3>${m ? '맵 · 통계' : '시즌 통계'}</h3>${mapHTML}
    <p class="links"><a href="${esc(h.page)}">나무위키 ${esc(h.name)} 문서</a><a href="${esc(owcUrl)}">OWC 상성표</a><a href="${m ? 'https://www.ow-athena.com/ko/map/' + esc(m.slug) : 'https://www.ow-athena.com/ko'}">OW ATHENA ${m ? esc(m.name) : ''}</a></p>`;
}
