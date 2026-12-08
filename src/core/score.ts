// 점수 계산. 프로토타입 index.html의 evalHero()·computeRanking()을 그대로 옮기고,
// 전역 변수 대신 데이터(d)와 상태(s)를 인자로 받습니다. 공식은 docs/PLAN.md 6장.
import type { Eval, EvalDetail, GameData, Hero, HeroId, MapRec, MapStat, RankInput, RatingKey, ScoreInput, Side, WeightKey } from '../types.ts';

/** 등급 글자 → 점수 */
const DIG: Record<string, number> = { '0': -2, '1': -1, '2': 0, '3': 1, '4': 2 };

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function indexData(heroes: Hero[], maps: MapRec[]): GameData {
  const by: GameData['by'] = {};
  const ix: GameData['ix'] = {};
  const mapBy: GameData['mapBy'] = {};
  heroes.forEach((h, i) => {
    by[h.id] = h;
    ix[h.id] = i;
  });
  maps.forEach(m => {
    mapBy[m.id] = m;
  });
  return { heroes, maps, by, ix, mapBy };
}

/** a 문서가 b를 평가한 값 (−2~+2). 평가가 없으면 null */
export function rate(d: GameData, a: HeroId, b: HeroId, key: RatingKey): number | null {
  const c = d.by[a][key][d.ix[b]];
  return c === undefined || c === '.' ? null : DIG[c];
}

/** 두 문서 평가의 평균. 상성은 b 문서의 평가를 뒤집어(flip) a 기준으로 맞춤 */
export function pairVal(d: GameData, a: HeroId, b: HeroId, key: RatingKey, flip: boolean): number | null {
  const x = rate(d, a, b, key);
  let y = rate(d, b, a, key);
  if (y !== null && flip) y = -y;
  const v = [x, y].filter((z): z is number => z !== null);
  return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null;
}

/** 지금 공수에 맞는 나무위키 추천 픽 */
export const sideRecs = (m: MapRec, side: Side) => (m.sym || side === 'atk' ? m.atk : m.def);

export function evalHero(d: GameData, s: ScoreInput, c: HeroId): Eval {
  const comp: Eval['comp'] = {};
  const det: EvalDetail = { enemies: [], allies: [] };
  const en = s.enemies.filter((x): x is HeroId => !!x);
  const al = s.allies.filter((x): x is HeroId => !!x);
  if (en.length) {
    let sum = 0;
    let n = 0;
    for (const e of en) {
      if (e === c) {
        det.enemies.push({ id: e, v: null, mirror: true });
        continue;
      }
      const v = pairVal(d, c, e, 'mu', true);
      det.enemies.push({ id: e, v });
      if (v !== null) {
        sum += v;
        n++;
      }
    }
    det.cMean = n ? sum / n : 0;
    det.cN = n;
    comp.counter = clamp(det.cMean / 0.6, -2, 2);
  }
  if (al.length) {
    let sum = 0;
    let n = 0;
    for (const a of al) {
      const v = pairVal(d, c, a, 'sy', false);
      det.allies.push({ id: a, v });
      if (v !== null) {
        sum += v;
        n++;
      }
    }
    det.sMean = n ? sum / n : 0;
    det.sN = n;
    comp.syn = clamp(det.sMean / 0.5, -2, 2);
  }
  const m = d.mapBy[s.map];
  // 표본이 적은 티어에서는 맵 표에 없는 영웅이 있음: 그 영웅은 맵을 고르지 않았을 때처럼 시즌 메타를 쓰고 맵 항목은 뺌
  const st: MapStat | undefined = m?.st[c];
  if (m) {
    if (st) det.st = st;
    det.rec = sideRecs(m, s.side).find(r => r[0] === c) || null;
  }
  if (st) {
    comp.meta = clamp((st[2] - 50) / 6, -2, 2);
    comp.map = clamp((st[3] - 50) / 45 + (det.rec ? 0.4 : 0), -2, 2);
  } else comp.meta = clamp((d.by[c].meta - 50) / 6, -2, 2);
  let tw = 0;
  let tot = 0;
  for (const k of Object.keys(comp) as WeightKey[]) {
    tw += s.weights[k];
    tot += s.weights[k] * comp[k]!;
  }
  const total = tw ? tot / tw : 0;
  return { id: c, rank: 0, comp, det, total, score: Math.round(clamp(50 + 25 * total, 0, 100)) };
}

/** 내 역할 영웅 중 우리 팀·밴이 아닌 영웅을 점수 순으로. 같으면 시즌 Meta score 순 */
export function computeRanking(d: GameData, s: RankInput): { ranking: Eval[]; visible: Eval[] } {
  const ranking = d.heroes
    .filter(h => h.role === s.role && !s.allies.includes(h.id) && !s.bans.includes(h.id))
    .map(h => evalHero(d, s, h.id))
    .sort((a, b) => b.total - a.total || d.by[b.id].meta - d.by[a.id].meta);
  ranking.forEach((r, i) => {
    r.rank = i + 1;
  });
  return { ranking, visible: s.poolOnly ? ranking.filter(r => s.pool.includes(r.id)) : ranking };
}

/** 1위 카드와 운영법 패널에 보일 영웅: 고른 영웅이 목록에 있으면 그 영웅, 없으면 1위 */
export const focusRow = (visible: Eval[], sel: HeroId | null) => visible.find(r => r.id === sel) || visible[0] || null;

/** 역할과 상관없이 지금 상대 조합에 상성이 좋은 영웅 4명 (보드의 '이 조합의 약점') */
export function weakList(d: GameData, s: Pick<RankInput, 'enemies' | 'allies' | 'bans'>): { id: HeroId; v: number }[] {
  const en = s.enemies.filter((x): x is HeroId => !!x);
  return d.heroes
    .filter(h => !s.bans.includes(h.id) && !s.allies.includes(h.id))
    .map(h => {
      let sum = 0;
      let n = 0;
      for (const e of en) {
        if (e === h.id) continue;
        const v = pairVal(d, h.id, e, 'mu', true);
        if (v !== null) {
          sum += v;
          n++;
        }
      }
      return { id: h.id, v: n ? sum / n : -9 };
    })
    .sort((a, b) => b.v - a.v || d.by[b.id].meta - d.by[a.id].meta)
    .slice(0, 4);
}
