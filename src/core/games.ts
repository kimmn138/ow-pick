// 경기 기록 (PLAN 26장): 경기가 끝나면 결과와 그때의 맵 · 공수 · 두 팀 · 밴 · 내 영웅 · 예상 승률을 남기고, 내 승률을 셉니다.
// 이 파일은 기록 한 줄 만들기, 저장값과 가져온 파일 정리, 합치기, 승률 세기, 문구만 합니다(DOM 없음).
// 저장과 화면은 ui/games.ts, 기록 버튼은 app.ts와 작은 창(ui/quick.ts)입니다.
import type { Game, GameData, GameResult, HeroId, RankTier, Role, State } from '../types.ts';
import { ROLE, josa } from './ko.ts';
import { normParty } from './state.ts';
import { normTiers } from './stats.ts';

/** localStorage 키. 화면 상태(owpick.v1)와 따로 둠: 상태를 저장할 때마다 기록 전체를 다시 쓰지 않게 */
export const GAMES_KEY = 'owpick.games.v1';
/** 기록을 몇 경기까지 둘지. 넘으면 오래된 것부터 버림 (아주 큰 파일을 가져올 때) */
export const MAX_GAMES = 5000;
/** 최근 몇 경기의 승률을 따로 볼지 */
export const RECENT = 20;

export const RESULT: Record<GameResult, string> = { win: '승리', loss: '패배', draw: '무승부' };
/** 표 · 목록에 쓰는 한 글자 */
export const RES1: Record<GameResult, string> = { win: '승', loss: '패', draw: '무' };

const RESULTS: readonly GameResult[] = ['win', 'loss', 'draw'];
const ROLES: readonly Role[] = ['tank', 'damage', 'support'];

/** 기록 한 줄을 만들 때 상태 밖에서 받는 것 */
export interface GameInfo {
  id: string;
  /** 기록한 시각 (ms) */
  at: number;
  res: GameResult;
  /** 내 영웅. null = 고르지 않음 */
  me: HeroId | null;
  /** 예상 승률 (0~1). 계산할 수 없었으면 null */
  p: number | null;
  /** 예상 승률에 쓴 통계의 티어 */
  tiers: readonly RankTier[];
  season: string;
}

/** 지금 화면의 경기를 기록 한 줄로. 배열은 복사함 */
export function makeGame(s: Pick<State, 'map' | 'side' | 'role' | 'allies' | 'enemies' | 'bans' | 'party'>, d: GameData, o: GameInfo): Game {
  const m = d.mapBy[s.map];
  return {
    id: o.id,
    at: o.at,
    res: o.res,
    map: m ? s.map : '',
    side: m && !m.sym ? s.side : null,
    role: s.role,
    me: o.me,
    allies: [...s.allies],
    enemies: [...s.enemies],
    bans: [...s.bans],
    party: [...s.party],
    // 반올림하지 않음: 화면의 예상 승률(정수 %, ui/win.ts pct)과 기록의 값이 늘 같게
    wc: o.p === null || !Number.isFinite(o.p) ? null : o.p * 100,
    tiers: [...o.tiers],
    season: o.season,
  };
}

// ── 저장값 · 가져온 파일 정리 ────────────────────────────────

/** 영웅 id 모양(영문 소문자 · 숫자 · 붙임표)만. 지금 데이터에 없는 영웅도 기록은 남김 (나중에 영웅이 빠져도 기록은 그대로) */
const heroId = (x: unknown): HeroId | null => (typeof x === 'string' && /^[a-z0-9-]{1,40}$/.test(x) ? x : null);
const text = (x: unknown, max: number): string => (typeof x === 'string' && x.length <= max ? x : '');
const heroIds = (x: unknown, n: number) => Array.from({ length: n }, (_, i) => heroId(Array.isArray(x) ? x[i] : null));

/** 기록 한 줄 정리. id · 시각 · 결과 · 역할이 맞지 않으면 버림. 나머지 값은 틀리면 빈 값으로, 모르는 속성은 뺌 */
function normGame(x: unknown): Game | null {
  if (!x || typeof x !== 'object') return null;
  const o = x as Record<string, unknown>;
  const id = typeof o.id === 'string' && o.id.length > 0 && o.id.length <= 64 ? o.id : null;
  // Date가 나타낼 수 있는 시각만
  const at = typeof o.at === 'number' && Number.isFinite(o.at) && o.at > 0 && o.at < 8.64e15 ? Math.round(o.at) : null;
  const res = RESULTS.find(r => r === o.res);
  const role = ROLES.find(r => r === o.role);
  if (id === null || at === null || !res || !role) return null;
  const wc = typeof o.wc === 'number' && Number.isFinite(o.wc) && o.wc >= 0 && o.wc <= 100 ? o.wc : null;
  const bans = (Array.isArray(o.bans) ? o.bans : []).map(heroId).filter((v): v is HeroId => v !== null);
  return {
    id,
    at,
    res,
    map: text(o.map, 80),
    side: o.side === 'atk' || o.side === 'def' ? o.side : null,
    role,
    me: heroId(o.me),
    allies: heroIds(o.allies, 4),
    enemies: heroIds(o.enemies, 5),
    bans: [...new Set(bans)].slice(0, 6),
    party: normParty(o.party),
    wc,
    tiers: normTiers(o.tiers),
    season: text(o.season, 40),
  };
}

/** 저장값이나 가져온 파일을 기록 목록으로. 기록 배열, 또는 내보내기 파일 모양({ games: [...] })을 읽음.
 *  틀린 줄은 버리고, 같은 id는 처음 것만, 시각 순으로, 많으면 최근 MAX_GAMES경기만 */
export function normGames(x: unknown): Game[] {
  const arr = Array.isArray(x) ? x : x && typeof x === 'object' && Array.isArray((x as { games?: unknown }).games) ? (x as { games: unknown[] }).games : [];
  const seen = new Set<string>();
  const out: Game[] = [];
  for (const v of arr) {
    const g = normGame(v);
    if (!g || seen.has(g.id)) continue;
    seen.add(g.id);
    out.push(g);
  }
  out.sort((a, b) => a.at - b.at || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return out.slice(-MAX_GAMES);
}

/** 내보내기 파일 내용 (JSON, 한 줄에 한 경기) */
export function exportGames(gs: readonly Game[], now: Date): string {
  const head = JSON.stringify({ app: 'ow-pick', kind: 'games', v: 1, exported: now.toISOString() }).slice(0, -1);
  return `${head},"games":[${gs.length ? '\n' + gs.map(g => JSON.stringify(g)).join(',\n') + '\n' : ''}]}\n`;
}

/** 가져올 파일 읽기. JSON이 아니거나 기록 배열 · 내보내기 파일 모양이 아니면 null (맞는 줄이 없으면 빈 배열) */
export function parseGames(t: string): Game[] | null {
  let x: unknown;
  try {
    x = JSON.parse(t);
  } catch {
    return null;
  }
  const ok = Array.isArray(x) || (!!x && typeof x === 'object' && Array.isArray((x as { games?: unknown }).games));
  return ok ? normGames(x) : null;
}

/** 가져온 기록을 합침. 이미 있는 id는 건너뜀. added = 새로 들어간 수, dup = 이미 있어서 건너뛴 수 */
export function mergeGames(cur: readonly Game[], add: readonly Game[]): { games: Game[]; added: number; dup: number } {
  const have = new Set(cur.map(g => g.id));
  const fresh = new Set(add.filter(g => !have.has(g.id)).map(g => g.id));
  const games = normGames([...cur, ...add.filter(g => fresh.has(g.id))]);
  return { games, added: games.filter(g => fresh.has(g.id)).length, dup: add.length - fresh.size };
}

// ── 승률 세기 ───────────────────────────────────────────────

/** 경기 수와 결과 */
export interface Tally {
  n: number;
  win: number;
  loss: number;
  draw: number;
  /** 기록할 때 예상 승률(%)의 합과 그 경기 수 (예상 승률이 없는 경기는 뺌) */
  wcSum: number;
  wcN: number;
}

export function tally(gs: readonly Game[]): Tally {
  const t: Tally = { n: 0, win: 0, loss: 0, draw: 0, wcSum: 0, wcN: 0 };
  for (const g of gs) {
    t.n++;
    t[g.res]++;
    if (g.wc !== null) {
      t.wcSum += g.wc;
      t.wcN++;
    }
  }
  return t;
}

/** 승률 (0~1) = 승 ÷ (승 + 패). 무승부는 뺌. 승 · 패가 없으면 null */
export const winRate = (t: Tally): number | null => (t.win + t.loss ? t.win / (t.win + t.loss) : null);

/** 기록할 때 예상 승률의 평균(%). 없으면 null */
export const wcMean = (t: Tally): number | null => (t.wcN ? t.wcSum / t.wcN : null);

/** 묶음 하나 (영웅별 · 맵별). key = 영웅 id · 맵 id, '' = 고르지 않음 · 맵 없음 */
export interface Group {
  key: string;
  t: Tally;
}

/** 묶어서 세기. 경기 수가 많은 순, 같으면 승률이 높은 순(승률 없음은 뒤), 같으면 key 순 */
function groupBy(gs: readonly Game[], key: (g: Game) => string): Group[] {
  const m = new Map<string, Game[]>();
  for (const g of gs) {
    const k = key(g);
    const list = m.get(k);
    if (list) list.push(g);
    else m.set(k, [g]);
  }
  return [...m]
    .map(([k, list]) => ({ key: k, t: tally(list) }))
    .sort((a, b) => b.t.n - a.t.n || (winRate(b.t) ?? -1) - (winRate(a.t) ?? -1) || (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

export interface GameStats {
  /** 고른 역할(없으면 전체)의 경기 */
  all: Tally;
  /** 그중 최근 RECENT경기 */
  recent: Tally;
  /** 내 영웅별 */
  heroes: Group[];
  /** 맵별 */
  maps: Group[];
  /** 고른 역할의 경기, 최근 것부터 */
  list: Game[];
  /** 역할마다 경기 수 (역할을 고르는 버튼에 씀, 고른 역할과 상관없이 전체에서) */
  byRole: Record<Role, number>;
}

/** 내 승률. role = 볼 역할 (null = 전체). gs는 시각 순 (normGames) */
export function gameStats(gs: readonly Game[], role: Role | null): GameStats {
  const f = role ? gs.filter(g => g.role === role) : [...gs];
  const byRole: Record<Role, number> = { tank: 0, damage: 0, support: 0 };
  for (const g of gs) byRole[g.role]++;
  return {
    all: tally(f),
    recent: tally(f.slice(-RECENT)),
    heroes: groupBy(f, g => g.me ?? ''),
    maps: groupBy(f, g => g.map),
    list: [...f].reverse(),
    byRole,
  };
}

// ── 문구 ────────────────────────────────────────────────────

/** 영웅 이름. 지금 데이터에 없는 영웅은 id 그대로 */
export const heroName = (d: GameData, id: HeroId) => d.by[id]?.name ?? id;

/** 맵 이름. '' = 맵 없음. 지금 데이터에 없는 맵은 id의 붙임표를 띄어 씀 */
export const mapName = (d: GameData, id: string) => (!id ? '맵 없음' : (d.mapBy[id]?.name ?? id.replace(/-/g, ' ')));

/** 맵과 공수. 예: '리알토 공격', '남극 반도', '맵 없음' */
export function gameWhere(d: GameData, g: Pick<Game, 'map' | 'side'>): string {
  const name = mapName(d, g.map);
  return g.map && g.side ? `${name} ${g.side === 'atk' ? '공격' : '수비'}` : name;
}

/** 승 · 패 · 무. 예: '11승 9패', '3승 2패 1무' */
export const wlText = (t: Tally) => `${t.win}승 ${t.loss}패${t.draw ? ` ${t.draw}무` : ''}`;

/** 기록한 시각. 오늘 · 어제는 '오늘 15:20' · '어제 23:05', 올해는 '12월 9일 21:40', 그 전은 '2025년 12월 9일 21:40' (이 기기의 시간대) */
export function whenText(at: number, now: Date): string {
  const t = new Date(at);
  const hm = `${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(t)) / 86400000);
  if (diff === 0) return `오늘 ${hm}`;
  if (diff === 1) return `어제 ${hm}`;
  const md = `${t.getMonth() + 1}월 ${t.getDate()}일 ${hm}`;
  return t.getFullYear() === now.getFullYear() ? md : `${t.getFullYear()}년 ${md}`;
}

/** 기록한 뒤 알림. 예: '승리를 기록했어요 · 나 캐서디 · 남극 반도 공격 · 예상 승률 53%' */
export function recordNote(d: GameData, g: Game): string {
  const r = RESULT[g.res];
  const me = g.me ? `나 ${heroName(d, g.me)}` : `내 영웅은 고르지 않음(${ROLE[g.role]})`;
  return [`${r}${josa(r, '을', '를')} 기록했어요`, me, gameWhere(d, g), ...(g.wc === null ? [] : [`예상 승률 ${Math.round(g.wc)}%`])].join(' · ');
}
