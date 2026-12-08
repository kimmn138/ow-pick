// 점수 계산. 프로토타입 index.html의 evalHero()·computeRanking()을 그대로 옮기고,
// 전역 변수 대신 데이터(d)와 상태(s)를 인자로 받습니다. 공식은 docs/PLAN.md 6장.
// 상대를 모를 때의 예상 상성(시작 픽)은 프로토타입에 없던 것입니다(15장).
import type {
  Eval,
  EvalDetail,
  GameData,
  Hero,
  HeroId,
  Likely,
  MapBase,
  MapId,
  MapRec,
  MapStat,
  RankInput,
  RatingKey,
  Rec,
  Role,
  ScoreInput,
  Side,
  WeightKey,
  Weights,
} from '../types.ts';

/** 등급 글자 → 점수 */
const DIG: Record<string, number> = { '0': -2, '1': -1, '2': 0, '3': 1, '4': 2 };

/** 한 팀의 역할별 슬롯 수: 탱1 · 딜2 · 힐2 */
const TEAM_SLOTS: Record<Role, number> = { tank: 1, damage: 2, support: 2 };

/** 항목 순서. 프로토타입 evalHero가 항목을 넣는 순서와 같음 (합하는 순서가 같아야 소수점 끝자리까지 같음) */
const KEYS: WeightKey[] = ['counter', 'syn', 'meta', 'map'];

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** 들어간 항목만의 가중 평균 (−2~+2) */
export function totalOf(comp: Eval['comp'], w: Weights): number {
  let tw = 0;
  let tot = 0;
  for (const k of KEYS) {
    const x = comp[k];
    if (x === undefined) continue;
    tw += w[k];
    tot += w[k] * x;
  }
  return tw ? tot / tw : 0;
}

/** total(−2~+2) → 0~100점 */
export const scoreOf = (total: number) => Math.round(clamp(50 + 25 * total, 0, 100));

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

/** 지금 공수에 맞는 나무위키 추천 픽. 공수 구분이 없는 맵(쟁탈 · 밀기 · 플래시포인트)은 문서가 공격 · 수비로
 *  나눠 적었더라도 둘을 합침: 공격 쪽 순서 뒤에 수비 쪽에만 있는 영웅. 메모는 공격 쪽 것, 없으면 수비 쪽 것 */
export function sideRecs(m: MapBase, side: Side): Rec[] {
  if (!m.sym) return side === 'atk' ? m.atk : m.def;
  const out = new Map<HeroId, Rec>();
  for (const [id, note] of [...m.atk, ...m.def]) {
    const prev = out.get(id);
    if (!prev) out.set(id, [id, note]);
    else if (!prev[1] && note) prev[1] = note;
  }
  return [...out.values()];
}

/** 상대를 모를 때 상대 팀에 나올 영웅(시작 픽). 역할마다 슬롯 수(탱1·딜2·힐2)를 픽률 비율로 나눠
 *  영웅마다 상대 팀에 있을 기대 인원 n을 냄. 픽률은 맵을 골랐으면 고른 티어의 그 맵 픽률(맵 표에 없는 영웅은 0),
 *  아니면 시즌 픽률. 그 맵에 한 역할의 픽률이 하나도 없으면 그 역할은 시즌 픽률.
 *  밴된 영웅은 빠지고, 우리 팀 영웅은 상대도 고를 수 있으므로 남김. 순서는 d.heroes 순서 */
export function likelyEnemies(d: GameData, map: MapId, bans: readonly HeroId[]): Likely[] {
  const m = d.mapBy[map];
  const live = d.heroes.filter(h => !bans.includes(h.id));
  const season = (h: Hero) => h.pick;
  const onMap = (h: Hero) => m?.st[h.id]?.[5] ?? 0;
  const roleSum = (role: Role, f: (h: Hero) => number) => live.reduce((a, h) => (h.role === role ? a + f(h) : a), 0);
  const pickOf = {} as Record<Role, (h: Hero) => number>;
  const sums = {} as Record<Role, number>;
  for (const role of Object.keys(TEAM_SLOTS) as Role[]) {
    pickOf[role] = m && roleSum(role, onMap) ? onMap : season;
    sums[role] = roleSum(role, pickOf[role]);
  }
  return live.map(h => {
    const pick = pickOf[h.role](h);
    return { id: h.id, n: sums[h.role] ? (TEAM_SLOTS[h.role] * pick) / sums[h.role] : 0, pick };
  });
}

/** 예상 상대 중 한 팀(탱커 1 · 딜러 2 · 지원 2)을 기대 인원이 많은 순으로. 같으면 d.heroes 순서 */
export function likelyTeam(d: GameData, field: readonly Likely[]): Likely[] {
  return (Object.keys(TEAM_SLOTS) as Role[]).flatMap(role =>
    field
      .filter(x => x.n > 0 && d.by[x.id].role === role)
      .sort((a, b) => b.n - a.n)
      .slice(0, TEAM_SLOTS[role]),
  );
}

/** 영웅 c 하나의 점수. field = 예상 상대(likelyEnemies): 상대가 한 명도 없을 때만 쓰고, 상성 자리에 예상 상성을 넣음.
 *  field 없이 부르면 프로토타입과 같음(상대가 없으면 상성 항목이 빠짐) */
export function evalHero(d: GameData, s: ScoreInput, c: HeroId, field?: readonly Likely[]): Eval {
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
  } else if (field) {
    // 시작 픽: 상대 영웅마다 상성 평균을 기대 인원만큼 섞음. 미러전과 평가가 없는 상대는 빼고 남은 인원으로 나눔
    let sum = 0;
    let w = 0;
    let n = 0;
    for (const e of field) {
      if (e.id === c || !e.n) continue;
      const v = pairVal(d, c, e.id, 'mu', true);
      if (v === null) continue;
      sum += e.n * v;
      w += e.n;
      n++;
    }
    det.exp = true;
    det.cMean = w ? sum / w : 0;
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
  const total = totalOf(comp, s.weights);
  return { id: c, rank: 0, comp, det, total, score: scoreOf(total) };
}

/** 상대 팀이 비었으면(시작 픽) 예상 상대, 아니면 null */
export const fieldFor = (d: GameData, s: Pick<RankInput, 'map' | 'enemies' | 'bans'>): Likely[] | null =>
  s.enemies.some(Boolean) ? null : likelyEnemies(d, s.map, s.bans);

/** 내 역할 영웅 중 우리 팀·밴이 아닌 영웅을 점수 순으로. 같으면 시즌 Meta score 순.
 *  상대가 한 명도 없으면 예상 상대(field)로 시작 픽 점수를 냄 */
export function computeRanking(d: GameData, s: RankInput): { ranking: Eval[]; visible: Eval[]; field: Likely[] | null } {
  const field = fieldFor(d, s);
  const ranking = d.heroes
    .filter(h => h.role === s.role && !s.allies.includes(h.id) && !s.bans.includes(h.id))
    .map(h => evalHero(d, s, h.id, field ?? undefined))
    .sort((a, b) => b.total - a.total || d.by[b.id].meta - d.by[a.id].meta);
  ranking.forEach((r, i) => {
    r.rank = i + 1;
  });
  return { ranking, visible: s.poolOnly ? ranking.filter(r => s.pool.includes(r.id)) : ranking, field };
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
