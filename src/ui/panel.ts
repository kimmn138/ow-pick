// 운영법 패널: 점수 분해, 게임 플랜, 상대별 상성·상대법, 아군과의 호흡, 맵·통계. 프로토타입과 같은 마크업에
// 통계 기준 줄(지역 · 모드 · 티어)을 더했습니다.
import { ctx } from '../ctx.ts';
import { CL, MU_L, ROLE, SY_L, W_LABEL, f1, fmt, josa } from '../core/ko.ts';
import { pairVal, rate, sideRecs } from '../core/score.ts';
import type { Eval, HeroId, MapStat, WeightKey } from '../types.ts';
import { $, esc, lastName, names, nm, tierB } from './dom.ts';
import { statsBasis } from './stamp.ts';

const OWC = 'https://scarf005.github.io/owc/';

const owcLink = (view: string, c: HeroId, t: HeroId) =>
  `${OWC}?view=${view}&hero=${encodeURIComponent(c)}${ctx.S.map ? '&map=' + encodeURIComponent(ctx.S.map) : ''}&target=${encodeURIComponent(t)}`;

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
  if (!S.enemies.some(Boolean)) li.push('상대 조합을 넣으면 노릴 대상과 조심할 대상, 상대별 대처법이 채워집니다.');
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
          : `정면 대결은 피하고, 아래 링크로 ${esc(en)} 상대법을 먼저 읽어 두세요.`),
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
    counter: () => `상대 ${det.cN}명 평균 ${fmt(det.cMean!)} (−2~+2)${det.enemies.some(e => e.mirror) ? ', 미러 제외' : ''}`,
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
  const h = d.by[c];
  const det = f.det;
  const m = d.mapBy[S.map];
  const ens = [...det.enemies].sort((a, b) => (a.v ?? 9) - (b.v ?? 9));
  const muHTML = ens.length
    ? `<ul class="mul">${ens
        .map(e => {
          const x = rate(d, c, e.id, 'mu');
          const y = rate(d, e.id, c, 'mu');
          const lab = e.mirror ? '미러전' : e.v === null ? '평가 없음' : MU_L(e.v);
          const cls = e.mirror || e.v === null ? 'z0' : CL(e.v);
          const src = e.mirror ? '같은 영웅끼리의 대결' : `${nm(c)} 문서: ${x === null ? '평가 없음' : MU_L(x)} · ${nm(e.id)} 문서: ${y === null ? '평가 없음' : nm(e.id) + ' ' + MU_L(y)}`;
          return `<li><span class="chip ${cls}">${lab}</span><span class="mt"><b>vs ${nm(e.id)}</b><small>${src}</small></span><a class="rd" href="${esc(owcLink('matchups', c, e.id))}">상대법 읽기</a></li>`;
        })
        .join('')}</ul><p class="fine" style="margin:8px 0 0">위험한 상대부터 정렬했어요. 상대법 본문은 나무위키 서술을 모아 둔 OWC에서 원문으로 열립니다.</p>`
    : '<p class="fine">상대 팀 슬롯에 영웅을 넣으면 상대별 상성과 상대법 링크가 여기에 나옵니다.</p>';
  const syHTML = det.allies.length
    ? `<ul class="mul">${[...det.allies]
        .sort((a, b) => (b.v ?? -9) - (a.v ?? -9))
        .map(a => {
          const x = rate(d, c, a.id, 'sy');
          const y = rate(d, a.id, c, 'sy');
          const lab = a.v === null ? '평가 없음' : SY_L(a.v);
          const cls = a.v === null ? 'z0' : CL(a.v);
          const src = `${nm(c)} 문서: ${x === null ? '평가 없음' : SY_L(x)} · ${nm(a.id)} 문서: ${y === null ? '평가 없음' : SY_L(y)}`;
          return `<li><span class="chip ${cls}">${lab}</span><span class="mt"><b>${nm(a.id)}${josa(d.by[a.id].name, '과', '와')} 함께</b><small>${src}</small></span><a class="rd" href="${esc(owcLink('synergies', c, a.id))}">궁합 읽기</a></li>`;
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
  P.innerHTML = `<header class="ph"><div><p class="lab">운영법 · ${ROLE[h.role]} · 전체 ${f.rank}위</p><h2 class="disp">${esc(h.name)}</h2><div class="badges">${tierB('시즌', h.tier)}${st ? tierB('이 맵', st[0]) : ''}</div></div><div class="big">${f.score}<small>점</small></div></header>
    <div class="brk">${breakdownHTML(f)}</div>
    <h3>게임 플랜</h3>${planHTML(f)}
    <h3>상대별 상성 · 상대법</h3>${muHTML}
    <h3>아군과의 호흡</h3>${syHTML}
    <h3>${m ? '맵 · 통계' : '시즌 통계'}</h3>${mapHTML}
    <p class="links"><a href="${esc(h.page)}">나무위키 ${esc(h.name)} 문서</a><a href="${esc(owcUrl)}">OWC 상성표</a><a href="${m ? 'https://www.ow-athena.com/ko/map/' + esc(m.slug) : 'https://www.ow-athena.com/ko'}">OW ATHENA ${m ? esc(m.name) : ''}</a></p>`;
}
