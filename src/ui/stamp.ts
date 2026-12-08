// 통계 기준 문구: 머리말 출처 줄과 바닥글. 지역·시즌·티어·수집일을 meta.json과 고른 티어로 채웁니다.
import { ctx } from '../ctx.ts';
import { tierLabel } from '../core/stats.ts';
import { $ } from './dom.ts';

const REGION_KO: Record<string, string> = { Korea: '한국', Asia: '아시아', Americas: '아메리카', Europe: '유럽' };
const MODE_KO: Record<string, string> = { competitive: '경쟁전', quickplay: '빠른대전' };

/** 예: '한국 · 경쟁전 · 다이아몬드 · 마스터' */
export function statsBasis(): string {
  const a = ctx.meta?.athena;
  if (!a) return '';
  return `${REGION_KO[a.region] ?? a.region} · ${MODE_KO[a.mode] ?? a.mode} · ${tierLabel(ctx.statsTiers)}`;
}

export function renderStamp(): void {
  const m = ctx.meta;
  if (!m) return;
  const a = m.athena;
  const region = REGION_KO[a.region] ?? a.region;
  const mode = MODE_KO[a.mode] ?? a.mode;
  const tiers = tierLabel(ctx.statsTiers);
  $('#stamp').textContent = `상성·운영법 나무위키 (${m.owc.date} 수집) · 통계 OW ATHENA ${a.season}, ${region} ${mode} · ${tiers} (${a.collectedAt} 수집)`;
  $('#fOwc').textContent = m.owc.date;
  $('#fStats').textContent = `${a.season} · ${region} · ${mode} · ${tiers} 기준, ${a.collectedAt} 수집`;
}
