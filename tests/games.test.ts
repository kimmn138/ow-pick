import { describe, expect, it } from 'vitest';
import {
  MAX_GAMES,
  RECENT,
  exportGames,
  gameStats,
  gameWhere,
  heroName,
  makeGame,
  mergeGames,
  normGames,
  parseGames,
  recordNote,
  tally,
  wcMean,
  whenText,
  winRate,
  wlText,
} from '../src/core/games.ts';
import { indexData } from '../src/core/score.ts';
import { EXAMPLE } from '../src/core/state.ts';
import { teamOf, winChance, winPrep } from '../src/core/win.ts';
import type { Game, GameResult, Hero, MapRec, RankTier, State } from '../src/types.ts';
import { SNAPSHOT, readJson } from './helpers.ts';

const d = indexData(readJson<Hero[]>(SNAPSHOT, 'heroes.json'), readJson<MapRec[]>(SNAPSHOT, 'maps.json'));
/** 예시 조합 (남극 반도는 쟁탈이라 공수 구분 없음) */
const ex = (patch: Partial<State> = {}): State => ({ ...structuredClone(EXAMPLE), ...patch });
const T0 = new Date(2026, 11, 11, 15, 20).getTime();
const info = (patch: Partial<Parameters<typeof makeGame>[2]> = {}) => ({
  id: 'g1',
  at: T0,
  res: 'win' as GameResult,
  me: 'cassidy',
  p: 0.534,
  tiers: ['All'] as RankTier[],
  season: 'S5 Mid',
  ...patch,
});
/** 시험용 기록 (필요한 값만 바꿈) */
const G = (id: string, at: number, res: GameResult, o: Partial<Game> = {}): Game => ({
  id,
  at,
  res,
  map: '',
  side: null,
  role: 'damage',
  me: 'cassidy',
  allies: [null, null, null, null],
  enemies: [null, null, null, null, null],
  bans: [],
  party: [],
  wc: null,
  tiers: ['All'],
  season: '',
  ...o,
});

describe('기록 한 줄 (PLAN 26장)', () => {
  it('지금 화면의 맵 · 공수 · 두 팀 · 밴 · 파티와 내 영웅 · 예상 승률을 남김 (배열은 복사)', () => {
    const s = ex({ map: '리알토', side: 'def', party: [0, 2] });
    const p = winChance(winPrep(d, s), teamOf(s.allies, 'cassidy')).p;
    const g = makeGame(s, d, info({ p, tiers: ['Diamond', 'Master'] }));
    expect(g).toEqual({
      id: 'g1',
      at: T0,
      res: 'win',
      map: '리알토',
      side: 'def',
      role: 'damage',
      me: 'cassidy',
      allies: ['reinhardt', 'junkrat', 'moira', 'juno'],
      enemies: ['junker-queen', 'tracer', 'cassidy', 'kiriko', 'ana'],
      bans: ['doomfist', 'zarya'],
      party: [0, 2],
      wc: p * 100,
      tiers: ['Diamond', 'Master'],
      season: 'S5 Mid',
    });
    // 화면의 예상 승률(정수 %)과 기록의 값이 같게 반올림하지 않음
    expect(Math.round(g.wc!)).toBe(Math.round(100 * p));
    s.allies[0] = null;
    s.bans.push('ana');
    s.party.pop();
    expect([g.allies[0], g.bans.length, g.party.length]).toEqual(['reinhardt', 2, 2]);
  });

  it('공수는 공수가 있는 맵만. 맵이 없거나 데이터에 없는 맵이면 맵 없음', () => {
    expect(makeGame(ex(), d, info())).toMatchObject({ map: '남극-반도', side: null });
    expect(makeGame(ex({ map: '리알토', side: 'atk' }), d, info())).toMatchObject({ map: '리알토', side: 'atk' });
    expect(makeGame(ex({ map: '' }), d, info())).toMatchObject({ map: '', side: null });
    expect(makeGame(ex({ map: '없는-맵' }), d, info())).toMatchObject({ map: '', side: null });
  });

  it('내 영웅을 고르지 않았거나 예상 승률이 없어도 기록', () => {
    expect(makeGame(ex(), d, info({ me: null, p: null }))).toMatchObject({ me: null, wc: null });
    expect(makeGame(ex(), d, info({ p: Number.NaN })).wc).toBeNull();
  });
});

describe('저장값 · 가져온 파일 정리', () => {
  it('id · 시각 · 결과 · 역할이 틀린 줄은 버리고, 나머지 값은 틀리면 빈 값으로', () => {
    const good = G('a', T0, 'win', { map: '리알토', side: 'atk', wc: 53.4, party: [1], bans: ['ana'], tiers: ['Gold'], season: 'S5 Mid' });
    const messy = {
      ...G('m', T0 + 1, 'loss'),
      map: 'x'.repeat(81),
      side: 'both',
      me: 'Cassidy',
      allies: ['reinhardt', 'Bad ID', 5],
      enemies: 'tracer',
      bans: ['ana', 'ana', '<x>', 7, 'mercy', 'mei', 'genji', 'lucio', 'sombra'],
      party: [3, 0, 0, 9],
      wc: 120,
      tiers: ['Iron'],
      season: 123,
      extra: 'drop me',
    };
    const out = normGames([
      good,
      messy,
      { ...G('x1', T0, 'win'), id: undefined },
      { ...G('x2', T0, 'win'), id: '' },
      { ...G('x3', T0, 'win'), id: 'i'.repeat(65) },
      { ...G('x4', T0, 'win'), res: 'tie' },
      { ...G('x5', T0, 'win'), at: '1765400000000' },
      G('x6', -1, 'win'),
      G('x7', Number.NaN, 'win'),
      G('x8', 9e15, 'win'),
      { ...G('x9', T0, 'win'), role: 'healer' },
      null,
      3,
      'game',
    ]);
    expect(out.map(g => g.id)).toEqual(['a', 'm']);
    expect(out[0]).toEqual(good);
    expect(out[1]).toEqual({
      id: 'm',
      at: T0 + 1,
      res: 'loss',
      map: '',
      side: null,
      role: 'damage',
      me: null,
      allies: ['reinhardt', null, null, null],
      enemies: [null, null, null, null, null],
      bans: ['ana', 'mercy', 'mei', 'genji', 'lucio', 'sombra'],
      party: [0, 3],
      wc: null,
      tiers: ['All'],
      season: '',
    });
  });

  it('같은 id는 처음 것만, 시각 순 (같은 시각이면 id 순)', () => {
    const out = normGames([G('b', 2, 'win'), G('a', 1, 'win'), G('b', 3, 'loss'), G('d', 2, 'draw'), G('c', 2, 'loss')]);
    expect(out.map(g => `${g.id}${g.at}${g.res}`)).toEqual(['a1win', 'b2win', 'c2loss', 'd2draw']);
  });

  it('기록 배열과 내보내기 파일 모양({ games })을 읽고, 다른 모양은 빈 목록', () => {
    expect(normGames({ app: 'ow-pick', games: [G('a', 1, 'win')] }).map(g => g.id)).toEqual(['a']);
    for (const x of [{}, { games: 'x' }, 'x', null, undefined, 5]) expect(normGames(x)).toEqual([]);
  });

  it(`${MAX_GAMES}경기를 넘으면 최근 것만`, () => {
    const many = Array.from({ length: MAX_GAMES + 3 }, (_, i) => G(`g${i}`, i + 1, 'win'));
    const out = normGames(many);
    expect(out.length).toBe(MAX_GAMES);
    expect(out[0].id).toBe('g3');
    expect(out.at(-1)!.id).toBe(`g${MAX_GAMES + 2}`);
  });

  it('내보낸 파일(한 줄에 한 경기)을 다시 읽으면 같음', () => {
    const gs = [G('a', T0, 'win', { map: '리알토', side: 'atk', wc: 53.41234 }), G('b', T0 + 60000, 'draw', { me: null, party: [0, 2] })];
    const t = exportGames(gs, new Date(Date.UTC(2026, 11, 11, 6, 30)));
    expect(JSON.parse(t)).toMatchObject({ app: 'ow-pick', kind: 'games', v: 1, exported: '2026-12-11T06:30:00.000Z' });
    expect(t.split('\n').filter(l => l.startsWith('{"id"')).length).toBe(2);
    expect(parseGames(t)).toEqual(gs);
    expect(parseGames(exportGames([], new Date(0)))).toEqual([]);
  });

  it('가져올 파일: JSON이 아니거나 기록 모양이 아니면 null, 맞는 줄이 없으면 빈 목록', () => {
    expect(parseGames('nope')).toBeNull();
    expect(parseGames('{"a":1}')).toBeNull();
    expect(parseGames('"games"')).toBeNull();
    expect(parseGames('[]')).toEqual([]);
    expect(parseGames('[{"id":1}]')).toEqual([]);
  });

  it('합치기: 이미 있는 id는 건너뛰고 시각 순으로', () => {
    const cur = [G('a', 1, 'win'), G('b', 3, 'win')];
    const r = mergeGames(cur, [G('b', 3, 'loss'), G('c', 2, 'draw')]);
    expect(r.games.map(g => `${g.id}${g.res}`)).toEqual(['awin', 'cdraw', 'bwin']);
    expect([r.added, r.dup]).toEqual([1, 1]);
    expect(mergeGames([], []).games).toEqual([]);
  });
});

describe('승률 세기', () => {
  it('승률 = 승 ÷ (승 + 패), 무승부는 뺌. 예상 승률 평균은 값이 있는 경기만', () => {
    const t = tally([G('a', 1, 'win', { wc: 60 }), G('b', 2, 'loss', { wc: 40 }), G('c', 3, 'draw'), G('d', 4, 'win')]);
    expect(t).toEqual({ n: 4, win: 2, loss: 1, draw: 1, wcSum: 100, wcN: 2 });
    expect(winRate(t)).toBeCloseTo(2 / 3, 12);
    expect(wcMean(t)).toBe(50);
    expect(wlText(t)).toBe('2승 1패 1무');
    expect(wlText(tally([G('a', 1, 'win')]))).toBe('1승 0패');
    const draws = tally([G('a', 1, 'draw')]);
    expect([winRate(draws), wcMean(draws)]).toEqual([null, null]);
    expect(winRate(tally([]))).toBeNull();
  });

  it('영웅별 · 맵별: 경기 수가 많은 순, 같으면 승률이 높은 순, 같으면 id 순. 목록은 최근 것부터', () => {
    const gs = normGames([
      G('1', 1, 'loss', { me: 'genji', map: '리알토' }),
      G('2', 2, 'win', { me: 'genji', map: '리알토' }),
      G('3', 3, 'win', { me: 'tracer', map: '부산' }),
      G('4', 4, 'win', { me: 'ashe' }),
      G('5', 5, 'draw', { me: null, map: '부산' }),
      G('6', 6, 'loss', { me: 'sojourn', map: '리알토', role: 'damage' }),
      G('7', 7, 'win', { me: 'ana', role: 'support', map: '부산' }),
    ]);
    const st = gameStats(gs, null);
    expect(st.all).toMatchObject({ n: 7, win: 4, loss: 2, draw: 1 });
    expect(st.heroes.map(x => `${x.key}:${x.t.n}`)).toEqual(['genji:2', 'ana:1', 'ashe:1', 'tracer:1', 'sojourn:1', ':1']);
    // 리알토 · 부산 모두 3경기: 승률이 높은 부산이 먼저
    expect(st.maps.map(x => `${x.key}:${wlText(x.t)}`)).toEqual(['부산:2승 0패 1무', '리알토:1승 2패', ':1승 0패']);
    expect(st.list.map(g => g.id)).toEqual(['7', '6', '5', '4', '3', '2', '1']);
    expect(st.byRole).toEqual({ tank: 0, damage: 6, support: 1 });
  });

  it('역할을 고르면 그 역할 경기만 (역할마다 경기 수는 전체에서)', () => {
    const gs = normGames([G('1', 1, 'win'), G('2', 2, 'loss', { role: 'tank', me: 'dva' }), G('3', 3, 'win', { role: 'tank', me: 'dva' })]);
    const st = gameStats(gs, 'tank');
    expect(st.all).toMatchObject({ n: 2, win: 1, loss: 1 });
    expect(st.heroes.map(x => x.key)).toEqual(['dva']);
    expect(st.list.map(g => g.id)).toEqual(['3', '2']);
    expect(st.byRole).toEqual({ tank: 2, damage: 1, support: 0 });
    expect(gameStats([], 'support')).toMatchObject({ all: { n: 0 }, heroes: [], maps: [], list: [] });
  });

  it(`최근 ${RECENT}경기`, () => {
    const gs = normGames(Array.from({ length: RECENT + 5 }, (_, i) => G(`g${i}`, i + 1, i < 5 ? 'loss' : 'win')));
    const st = gameStats(gs, null);
    expect([st.all.n, st.all.win, st.recent.n, winRate(st.recent)]).toEqual([RECENT + 5, RECENT, RECENT, 1]);
  });
});

describe('문구', () => {
  it('맵과 공수', () => {
    expect(gameWhere(d, { map: '리알토', side: 'atk' })).toBe('리알토 공격');
    expect(gameWhere(d, { map: '리알토', side: 'def' })).toBe('리알토 수비');
    expect(gameWhere(d, { map: '남극-반도', side: null })).toBe('남극 반도');
    expect(gameWhere(d, { map: '', side: null })).toBe('맵 없음');
    expect(gameWhere(d, { map: '없는-맵', side: 'def' })).toBe('없는 맵 수비');
    expect([heroName(d, 'cassidy'), heroName(d, 'new-hero')]).toEqual(['캐서디', 'new-hero']);
  });

  it('기록한 시각: 오늘 · 어제 · 올해 · 그 전', () => {
    const now = new Date(2026, 11, 11, 18, 0);
    expect(whenText(new Date(2026, 11, 11, 15, 20).getTime(), now)).toBe('오늘 15:20');
    expect(whenText(new Date(2026, 11, 11, 0, 5).getTime(), now)).toBe('오늘 00:05');
    expect(whenText(new Date(2026, 11, 10, 23, 5).getTime(), now)).toBe('어제 23:05');
    expect(whenText(new Date(2026, 11, 9, 9, 40).getTime(), now)).toBe('12월 9일 09:40');
    expect(whenText(new Date(2026, 0, 1, 21, 40).getTime(), now)).toBe('1월 1일 21:40');
    expect(whenText(new Date(2025, 11, 31, 21, 40).getTime(), new Date(2026, 0, 1, 9, 0))).toBe('어제 21:40');
    expect(whenText(new Date(2025, 11, 9, 21, 40).getTime(), now)).toBe('2025년 12월 9일 21:40');
  });

  it('기록한 뒤 알림', () => {
    const p = 0.534;
    expect(recordNote(d, makeGame(ex({ map: '리알토', side: 'atk' }), d, info({ p })))).toBe('승리를 기록했어요 · 나 캐서디 · 리알토 공격 · 예상 승률 53%');
    expect(recordNote(d, makeGame(ex({ map: '' }), d, info({ res: 'loss', me: null, p: null })))).toBe('패배를 기록했어요 · 내 영웅은 고르지 않음(딜러) · 맵 없음');
    expect(recordNote(d, makeGame(ex(), d, info({ res: 'draw', p: 0.4949 })))).toBe('무승부를 기록했어요 · 나 캐서디 · 남극 반도 · 예상 승률 49%');
  });
});
