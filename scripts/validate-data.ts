// 데이터 검증. 오류가 하나라도 있으면 갱신은 기존 데이터를 그대로 둡니다.
// 직접 실행: node scripts/validate-data.ts [public/data]  → 결과를 출력하고, 오류가 있으면 exit 1
import { appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { RANK_TIERS } from '../src/core/stats.ts';
import type { HeroId, RankTier, TextEntry } from '../src/types.ts';
import { imageHash, readBuilt } from './build-data.ts';
import { CONFIG, MODE_SIDES, PUBLIC_DATA } from './config.ts';
import { fit3, fitMinimax } from './lib/fit.ts';
import { type ImageLimits, imageProblem } from './lib/webp.ts';
import type { BuiltData } from './types.ts';

export interface Issue {
  level: 'error' | 'warn' | 'info';
  where: string;
  msg: string;
}

export interface ValidateConfig {
  expectedHeroes: number;
  expectedMaps: number;
  maxResidual: number;
  maxMissingPerMap: number;
  metaCoef: number;
  metaCoefTolerance: number;
  dropTolerance: number;
  tiers: readonly RankTier[];
  region: string;
  mode: string;
  image: ImageLimits;
}

export const DEFAULT_VALIDATE: ValidateConfig = {
  expectedHeroes: CONFIG.expectedHeroes,
  expectedMaps: CONFIG.expectedMaps,
  maxResidual: CONFIG.maxResidual,
  maxMissingPerMap: CONFIG.maxMissingPerMap,
  metaCoef: CONFIG.metaCoef,
  metaCoefTolerance: CONFIG.metaCoefTolerance,
  dropTolerance: CONFIG.dropTolerance,
  tiers: RANK_TIERS,
  region: CONFIG.athena.region,
  mode: CONFIG.athena.mode,
  image: CONFIG.image,
};

const GRADES = new Set(['OPS', 'S', 'A', 'B', 'C', 'D']);
const ROLES = new Set(['tank', 'damage', 'support']);
const inRange = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 100;
const dupes = (xs: string[]) => [...new Set(xs.filter((x, i) => xs.indexOf(x) !== i))];
/** 영웅 id는 파일 이름(text/<id>.json, img/heroes/<id>.webp)에 쓰므로 영문 소문자 · 숫자 · 하이픈만 */
const SAFE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** 본문의 각주 표시 {{fn:N}}가 0부터 빠짐없이 이어지고, 각주 수와 같은지 */
export function footnoteProblem(e: TextEntry): string | null {
  const marks = [...e.b.matchAll(/\{\{fn:(\d+)\}\}/g)].map(m => Number(m[1]));
  const uniq = [...new Set(marks)].sort((a, b) => a - b);
  const notes = e.n?.length ?? 0;
  if (uniq.some((v, i) => v !== i)) return `각주 번호가 0부터 이어지지 않음 (${uniq.join(',')})`;
  if (uniq.length !== notes) return `각주 표시 ${uniq.length}개, 각주 ${notes}개`;
  return null;
}

export function validateData(cur: BuiltData, prev: BuiltData | null, cfg: ValidateConfig = DEFAULT_VALIDATE): Issue[] {
  const issues: Issue[] = [];
  const err = (where: string, msg: string) => issues.push({ level: 'error', where, msg });
  const warn = (where: string, msg: string) => issues.push({ level: 'warn', where, msg });
  const info = (where: string, msg: string) => issues.push({ level: 'info', where, msg });

  // 1. 영웅
  const ids = cur.heroes.map(h => h.id);
  const idSet = new Set<HeroId>(ids);
  const selfRated: string[] = [];
  if (ids.length !== cfg.expectedHeroes) err('영웅', `${ids.length}명 (기대 ${cfg.expectedHeroes}명). 새 영웅이면 scripts/config.ts의 기대값을 고치세요`);
  for (const d of dupes(ids)) err('영웅', `id 중복: ${d}`);
  cur.heroes.forEach((h, i) => {
    const w = `영웅 ${h.id}`;
    if (!SAFE_ID.test(h.id)) err(w, 'id에 영문 소문자 · 숫자 · 하이픈 말고 다른 글자가 있음 (파일 이름에 씀)');
    if (!h.name || !h.en || !h.sub || !h.page) err(w, '이름·영문 이름·세부 역할·문서 주소 중 빈 값이 있음');
    if (!ROLES.has(h.role)) err(w, `알 수 없는 역할 ${h.role}`);
    for (const key of ['mu', 'sy'] as const) {
      if (h[key].length !== ids.length || !/^[0-4.]*$/.test(h[key])) err(w, `${key} 등급 문자열이 이상함 (길이 ${h[key].length}, 기대 ${ids.length})`);
      else if (h[key][i] !== '.') selfRated.push(`${h.id}(${key})`);
    }
  });
  // 나무위키 문서에 미러전 평가가 있는 영웅 (프로토타입 데이터에도 있음). 점수는 미러전을 빼고 계산
  if (selfRated.length) info('영웅', `자기 자신 평가(미러전, 점수에는 안 씀): ${selfRated.join(', ')}`);

  // 2. 맵
  if (cur.maps.length !== cfg.expectedMaps) err('맵', `${cur.maps.length}개 (기대 ${cfg.expectedMaps}개). 새 맵이면 scripts/config.ts를 고치세요`);
  for (const d of dupes(cur.maps.map(m => m.id))) err('맵', `id 중복: ${d}`);
  for (const d of dupes(cur.maps.map(m => m.slug))) err('맵', `slug 중복: ${d}`);
  for (const m of cur.maps) {
    for (const [id] of [...m.atk, ...m.def]) if (!idSet.has(id)) err(`맵 ${m.id}`, `추천 픽에 없는 영웅 ${id}`);
    // 공수는 모드로 정함 (호위 · 혼합만 공수가 있음)
    if (!Object.hasOwn(MODE_SIDES, m.mode)) err(`맵 ${m.id}`, `공수가 있는지 모르는 모드 '${m.mode}'. scripts/config.ts의 MODE_SIDES에 추가하세요`);
    else if (m.sym === MODE_SIDES[m.mode]) err(`맵 ${m.id}`, `${m.mode} 맵인데 공수 구분 ${m.sym ? '없음' : '있음'}으로 되어 있음`);
  }

  // 3. 통계 (티어마다)
  if (cur.meta.athena.region !== cfg.region) err('통계 기준', `지역이 ${cur.meta.athena.region} (기대 ${cfg.region})`);
  if (cur.meta.athena.mode !== cfg.mode) err('통계 기준', `모드가 ${cur.meta.athena.mode} (기대 ${cfg.mode})`);
  if (!cur.meta.athena.seasonKey || !cur.meta.athena.season) err('통계 기준', '시즌이 비어 있음');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cur.meta.athena.collectedAt)) err('통계 기준', `수집일 형식이 이상함: ${cur.meta.athena.collectedAt}`);
  let worst = { res: 0, where: '' };
  let aMin = Infinity;
  let aMax = -Infinity;
  let missingTotal = 0;
  for (const t of cfg.tiers) {
    const st = cur.stats[t];
    if (!st) {
      err(`통계 ${t}`, '티어 통계가 없음');
      continue;
    }
    if (!cur.meta.athena.tiers.includes(t)) err(`통계 ${t}`, 'meta.json의 티어 목록에 없음');
    if (st.tier !== t) err(`통계 ${t}`, `파일 안의 티어가 ${st.tier}`);
    for (const id of ids) {
      const r = st.overall[id];
      if (!r) err(`통계 ${t} · 시즌`, `${id} 없음`);
      else if (!GRADES.has(r[0]) || !r.slice(1).every(inRange)) err(`통계 ${t} · 시즌`, `${id} 값이 이상함 ${JSON.stringify(r)}`);
    }
    for (const id of Object.keys(st.overall)) if (!idSet.has(id)) err(`통계 ${t} · 시즌`, `영웅 목록에 없는 ${id}`);
    for (const m of cur.maps) {
      const where = `통계 ${t} · ${m.slug}`;
      const rows = st.maps[m.slug];
      if (!rows) {
        err(where, '맵 통계가 없음');
        continue;
      }
      // 표본이 적은 티어에서는 맵 표에 없는 영웅이 있음 (예: 그랜드마스터 도라도 라마트라).
      // 사이트는 그 영웅을 그 맵 통계 없이(메타는 시즌 값, 맵 항목 제외) 계산. 많이 빠지면 응답이 잘못된 것으로 봄
      const missing = ids.filter(id => !rows[id]);
      missingTotal += missing.length;
      if (missing.length > cfg.maxMissingPerMap) err(where, `영웅 ${missing.length}명 없음 (허용 ${cfg.maxMissingPerMap}명): ${missing.join(', ')}`);
      else if (missing.length) warn(where, `${missing.join(', ')} 없음 (표본이 적은 듯. 이 영웅은 이 맵 통계 없이 계산)`);
      const ok = ids.filter(id => {
        const r = rows[id];
        if (r && (!GRADES.has(r[0]) || !r.slice(1).every(inRange))) err(where, `${id} 값이 이상함 ${JSON.stringify(r)}`);
        else return !!r;
        return false;
      });
      for (const id of Object.keys(rows)) if (!idSet.has(id)) err(where, `영웅 목록에 없는 ${id}`);
      if (ok.length < 3) continue;
      const meta = ok.map(id => rows[id][2]);
      const fit = ok.map(id => rows[id][3]);
      const total = ok.map(id => rows[id][1]);
      // a: 최소제곱으로 구해 0.8 근처인지. 잔차: a = 0.8로 두고 b·c를 가장 큰 잔차가 가장 작게 골라 기준 안인지
      const f = fit3(meta, fit, total);
      if (!Number.isFinite(f.a) || Math.abs(f.a - cfg.metaCoef) > cfg.metaCoefTolerance)
        err(where, `검증식 Total ≈ a·Meta + b·Fit + c 의 a가 ${f.a.toFixed(4)} (기대 ${cfg.metaCoef}±${cfg.metaCoefTolerance})`);
      const mm = fitMinimax(meta, fit, total, cfg.metaCoef);
      const wi = mm.res.indexOf(mm.maxRes);
      if (!(mm.maxRes <= cfg.maxResidual)) err(where, `검증식 잔차 ${mm.maxRes.toFixed(3)} > ${cfg.maxResidual} (가장 큰 영웅 ${ok[wi]})`);
      if (mm.maxRes > worst.res) worst = { res: mm.maxRes, where: `${t} · ${m.slug} · ${ok[wi]}` };
      aMin = Math.min(aMin, f.a);
      aMax = Math.max(aMax, f.a);
    }
  }
  for (const t of cur.meta.athena.tiers) if (!cfg.tiers.includes(t)) warn('통계 기준', `알 수 없는 티어 ${t}`);
  if (aMin <= aMax)
    info('검증식', `최소제곱 a = ${aMin.toFixed(4)} ~ ${aMax.toFixed(4)}, a = ${cfg.metaCoef}로 둔 최대 잔차 ${worst.res.toFixed(3)} (${worst.where})`);
  if (missingTotal) info('통계', `맵 표에 없는 영웅 모두 ${missingTotal}건 (위 '주의' 참고)`);

  // 4. 본문
  let muTexts = 0;
  let syTexts = 0;
  for (const id of ids) {
    const t = cur.texts[id];
    if (!t) {
      err(`본문 ${id}`, '파일이 없음');
      continue;
    }
    for (const key of ['mu', 'sy'] as const)
      for (const [target, e] of Object.entries(t[key])) {
        if (!idSet.has(target)) err(`본문 ${id} → ${target}`, '영웅 목록에 없는 대상');
        if (!e.b) err(`본문 ${id} → ${target}`, '본문이 비어 있음');
        const p = footnoteProblem(e);
        if (p) err(`본문 ${id} → ${target} (${key})`, p);
        if (key === 'mu') muTexts++;
        else syTexts++;
      }
  }

  // 5. 개수: meta.json과 실제가 같은지, 이전보다 크게 줄지 않았는지
  const rated = (key: 'mu' | 'sy') => cur.heroes.reduce((a, h) => a + [...h[key]].filter(c => c !== '.').length, 0);
  const actual = { heroes: ids.length, maps: cur.maps.length, mu: rated('mu'), sy: rated('sy'), muTexts, syTexts };
  for (const [k, v] of Object.entries(actual)) {
    const m = cur.meta.counts[k as keyof typeof actual];
    if (m !== v) err('meta.json', `counts.${k}가 ${m}인데 실제는 ${v}`);
  }
  if (prev) {
    for (const k of ['mu', 'sy', 'muTexts', 'syTexts'] as const) {
      const before = prev.meta.counts[k];
      if (before && actual[k] < before * (1 - cfg.dropTolerance)) err('개수', `${k}가 ${before} → ${actual[k]}로 ${Math.round(cfg.dropTolerance * 100)}% 넘게 줄어듦 (일부만 수집됐을 수 있음)`);
    }
  }
  info('개수', `영웅 ${actual.heroes}, 맵 ${actual.maps}, 상성 평가 ${actual.mu}, 궁합 평가 ${actual.sy}, 상대법 본문 ${muTexts}, 궁합 본문 ${syTexts}`);

  // 6. 이미지 (블리자드 이미지: 영웅 초상화 · 맵 이미지). img 값이 없는 영웅·맵은 사이트가 직접 그린 그림을 씀
  const noImg: string[] = [];
  const checkImg = (where: string, img: string | undefined, b: Buffer | undefined) => {
    if (!img) {
      if (b) err(where, 'img 값이 없는데 이미지가 있음');
      else noImg.push(where);
      return;
    }
    const p = b ? imageProblem(b, cfg.image) : `img 값(${img})은 있는데 이미지 파일이 없음`;
    if (p) err(where, p);
    else if (imageHash(b!) !== img) err(where, `img 값 ${img}이 이미지 해시 ${imageHash(b!)}와 다름`);
  };
  for (const h of cur.heroes) checkImg(`영웅 ${h.id}`, h.img, cur.images.heroes[h.id]);
  for (const m of cur.maps) checkImg(`맵 ${m.id}`, m.img, cur.images.maps[m.slug]);
  for (const k of Object.keys(cur.images.heroes)) if (!idSet.has(k)) err('이미지', `영웅 목록에 없는 ${k}의 초상화`);
  const slugs = new Set(cur.maps.map(m => m.slug));
  for (const k of Object.keys(cur.images.maps)) if (!slugs.has(k)) err('이미지', `맵 목록에 없는 ${k}의 이미지`);
  if (noImg.length) warn('이미지', `없어서 직접 그린 그림으로 보임: ${noImg.join(', ')}`);
  const withImg = (xs: { img?: string }[]) => xs.filter(x => x.img).length;
  info('이미지', `영웅 초상화 ${withImg(cur.heroes)}/${cur.heroes.length}, 맵 이미지 ${withImg(cur.maps)}/${cur.maps.length}`);
  return issues;
}

/** 콘솔에 쓰고, GitHub Actions에서는 실행 요약(GITHUB_STEP_SUMMARY)에도 붙임 */
export function report(issues: Issue[], title: string): void {
  const label = { error: '오류', warn: '주의', info: '정보' } as const;
  for (const i of issues) {
    const line = `[${label[i.level]}] ${i.where}: ${i.msg}`;
    if (i.level === 'error') console.error(line);
    else console.log(line);
  }
  const errors = issues.filter(i => i.level === 'error').length;
  console.log(errors ? `${title}: 오류 ${errors}건` : `${title}: 통과`);
  const file = process.env.GITHUB_STEP_SUMMARY;
  if (file) {
    const rows = issues.map(i => `| ${label[i.level]} | ${i.where} | ${i.msg.replace(/\|/g, '\\|')} |`);
    appendFileSync(file, [`### ${title}: ${errors ? `오류 ${errors}건` : '통과'}`, '', '| 구분 | 위치 | 내용 |', '|---|---|---|', ...rows, ''].join('\n') + '\n');
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = path.resolve(process.argv[2] ?? PUBLIC_DATA);
  const cur = readBuilt(dir);
  if (!cur) {
    console.error(`${dir}/meta.json이 없음`);
    process.exit(1);
  }
  const issues = validateData(cur, null);
  report(issues, `데이터 검증 (${path.relative(process.cwd(), dir) || '.'})`);
  if (issues.some(i => i.level === 'error')) process.exitCode = 1;
}
