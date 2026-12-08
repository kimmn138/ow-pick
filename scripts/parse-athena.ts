// OW ATHENA에서 받은 것을 읽고 모양을 확인하는 순수 함수들. 구조가 바뀌었으면 예외를 던져 갱신을 멈춥니다.
import { parse } from 'node-html-parser';
import type { HeroId } from '../src/types.ts';
import { hid } from './config.ts';

export interface AthenaHome {
  /** API 시즌 키. 예: 'S5_mid' */
  seasonKey: string;
  /** 화면에 보이는 시즌 이름. 예: 'S5 Mid' */
  seasonLabel: string;
  /** 영문 이름과 영문 세부 역할 */
  names: Record<HeroId, { en: string; sub: string }>;
}

/** /en HTML: 시즌 표 위 선택 상자의 현재 시즌, 표의 영문 이름·세부 역할 (지역과 상관없는 정보만 씀) */
export function parseHome(html: string): AthenaHome {
  const doc = parse(html);
  const opt = doc.querySelector('select#home-hero-rank-season option[selected]');
  const seasonKey = opt?.getAttribute('value')?.trim() ?? '';
  const seasonLabel = opt?.text.trim() ?? '';
  if (!/^[A-Za-z0-9_]+$/.test(seasonKey) || !seasonLabel) throw new Error('OW ATHENA /en: 시즌 선택 상자(#home-hero-rank-season)에서 현재 시즌을 찾지 못함');
  const names: AthenaHome['names'] = {};
  for (const tr of doc.querySelectorAll('table.rank-table tbody tr')) {
    const en = tr.querySelector('.rank-hero-name')?.text.trim();
    const sub = tr.querySelector('.rank-hero-role-sub')?.text.trim();
    if (en && sub) names[hid(en)] = { en, sub };
  }
  if (!Object.keys(names).length) throw new Error('OW ATHENA /en: 영웅 표(table.rank-table)를 찾지 못함');
  return { seasonKey, seasonLabel, names };
}

export interface ApiSeason {
  id: string;
  label: string;
  start: string;
  end: string;
}

/** /api/map-heroes의 영웅 한 줄 */
export interface ApiMapHero {
  /** 한글 이름 */
  hero: string;
  heroSlug: string;
  /** Total */
  score: number;
  metaScore: number;
  fitScore: number;
  winRate: number;
  /** 표의 'Pick Adj.' 열에 보이는 값 */
  pickRate: number;
  banRate: number;
  tierGrade: 'S' | 'A' | 'B' | 'C' | 'D';
  isOp: boolean;
}

export interface ApiMapResp {
  season: string;
  date: string;
  heroes: ApiMapHero[];
  seasons?: ApiSeason[];
}

/** /api/hero-tier-season의 영웅 한 줄 (slug와 등급이 없음) */
export interface ApiSeasonHero {
  hero: string;
  metaScore: number;
  winRate: number;
  pickRate: number;
  banRate: number;
}

export interface ApiSeasonResp {
  season: string;
  date: string;
  heroRank: ApiSeasonHero[];
  seasons?: ApiSeason[];
}

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x);
const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
const str = (x: unknown) => typeof x === 'string' && x.length > 0;

function checkHead(j: unknown, list: string, where: string): Obj {
  if (!isObj(j) || !str(j.season) || !str(j.date) || !Array.isArray(j[list]) || !(j[list] as unknown[]).length)
    throw new Error(`OW ATHENA ${where}: 응답 모양이 예상과 다름 (season, date, ${list})`);
  return j;
}

export function checkMapResp(j: unknown, where: string): ApiMapResp {
  const o = checkHead(j, 'heroes', where);
  (o.heroes as unknown[]).forEach((h, i) => {
    const ok =
      isObj(h) &&
      str(h.hero) &&
      str(h.heroSlug) &&
      ['score', 'metaScore', 'fitScore', 'winRate', 'pickRate', 'banRate'].every(k => num(h[k])) &&
      ['S', 'A', 'B', 'C', 'D'].includes(h.tierGrade as string) &&
      typeof h.isOp === 'boolean';
    if (!ok) throw new Error(`OW ATHENA ${where}: ${i + 1}번째 영웅의 값이 예상과 다름 ${JSON.stringify(h).slice(0, 160)}`);
  });
  return o as unknown as ApiMapResp;
}

export function checkSeasonResp(j: unknown, where: string): ApiSeasonResp {
  const o = checkHead(j, 'heroRank', where);
  (o.heroRank as unknown[]).forEach((h, i) => {
    const ok = isObj(h) && str(h.hero) && ['metaScore', 'winRate', 'pickRate', 'banRate'].every(k => num(h[k]));
    if (!ok) throw new Error(`OW ATHENA ${where}: ${i + 1}번째 영웅의 값이 예상과 다름 ${JSON.stringify(h).slice(0, 160)}`);
  });
  return o as unknown as ApiSeasonResp;
}
