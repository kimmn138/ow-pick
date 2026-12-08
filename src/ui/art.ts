// 영웅 초상화 · 맵 이미지 · 티어 배지.
// 초상화와 맵 이미지는 owc 데이터 묶음에 든 블리자드 이미지(public/data/img), 티어 배지는 Overwatch 공식 사이트의
// 랭크 엠블럼(public/img/ranks, scripts/fetch-ranks.ts)을 씁니다 (LICENSE-DATA.md 4번).
// 이미지가 없거나 받지 못하면 같은 자리에 코드로 그린 그림(이름 첫 글자 아바타, 맵 풍경, 티어 배지)을 넣습니다.
// '전체 유저'에는 엠블럼이 없어 늘 직접 그린 배지입니다.
// 직접 그린 그림은 모두 이름이나 id에서 정해지므로 같은 영웅·맵은 항상 같은 그림입니다.
import { ctx } from '../ctx.ts';
import type { HeroBase, HeroId, MapBase, RankTier } from '../types.ts';
import { esc, icon } from './dom.ts';

/** 문자열 → 32비트 해시 (FNV-1a) */
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** 씨앗이 같으면 같은 수열 (mulberry32) */
function seeded(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── 공식 이미지 ─────────────────────────────────────────────

/** 사이트 안의 경로 → 절대 주소. 작은 창(ui/quick.ts)은 about:blank 문서라 '/ow-pick/…' 같은 경로가 풀리지 않을 수 있어서 */
const abs = (p: string) => (typeof location === 'undefined' ? p : new URL(p, location.href).href);
const IMG = abs(`${import.meta.env.BASE_URL}data/img/`);
/** 받지 못한 이미지 주소. 다시 그릴 때 또 요청하지 않고 바로 직접 그린 그림을 씀 */
const failed = new Set<string>();

/** 이미지 주소. 끝의 ?v=<내용 해시>로 이미지가 바뀌면 새로 받음. 이미지가 없거나 받지 못했으면 null */
function imgSrc(path: string, v: string | undefined): string | null {
  if (!v) return null;
  const src = `${IMG}${path}.webp?v=${v}`;
  return failed.has(src) ? null : src;
}
const heroSrc = (h: HeroBase) => imgSrc(`heroes/${h.id}`, h.img);
const mapSrc = (m: MapBase) => imgSrc(`maps/${m.slug}`, m.img);

/** 이미지를 받지 못하면(파일 없음, 연결 끊김) 그 자리를 직접 그린 그림으로 바꿈. 문서마다 처음에 한 번 설치
 *  (main.ts, 작은 창은 ui/quick.ts). data-fb: h = 초상화(지우면 아래의 글자 아바타가 보임), t:<맵 id> = 작은 맵 그림,
 *  b:<맵 id> = 보드 배경, r:<티어> = 티어 배지 */
export function installImageFallback(doc: Document = document): void {
  doc.addEventListener(
    'error',
    e => {
      // 작은 창의 요소는 그 창의 HTMLImageElement라서 instanceof 대신 태그 이름으로 봄
      const img = e.target as HTMLImageElement | null;
      if (img?.tagName !== 'IMG' || !img.dataset.fb) return;
      failed.add(img.getAttribute('src') ?? '');
      const fb = img.dataset.fb;
      const id = fb.slice(2);
      if (fb[0] === 'r') {
        if (Object.hasOwn(TIER_COLOR, id)) img.outerHTML = drawnEmblem(id as RankTier);
        else img.remove();
        return;
      }
      const m = fb === 'h' ? undefined : ctx.base.maps.find(x => x.id === id);
      if (m) img.outerHTML = fb[0] === 't' ? drawnThumb(m) : drawnBackdrop(m);
      else img.remove();
    },
    true, // error 이벤트는 위로 올라가지 않아서 잡는 단계에서 받음
  );
}

// ── 영웅 아바타 ─────────────────────────────────────────────

/** 아바타 글자: 이름 첫 글자 (영문은 대문자). 예: 캐서디 → 캐, D.Va → D */
const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';

/** 영웅 아바타: 초상화, 오른쪽 아래에 역할 아이콘. size = '' | 's' | 'l'.
 *  초상화 밑에 영웅마다 정해진 색 바탕과 이름 첫 글자를 깔아 두어, 초상화가 없거나 받는 동안에는 그것이 보임 */
export function avatar(id: HeroId, size = ''): string {
  const h = ctx.d.by[id];
  if (!h) return '';
  const src = heroSrc(h);
  const pic = src ? `<img src="${esc(src)}" alt="" loading="lazy" data-fb="h">` : '';
  return `<span class="av${size ? ' ' + size : ''}" style="--h:${hash(id) % 360}" aria-hidden="true"><b>${esc(initial(h.name))}</b>${pic}${icon(h.role)}</span>`;
}

// ── 티어 배지 ───────────────────────────────────────────────

const RANKS = abs(`${import.meta.env.BASE_URL}img/ranks/`);

/** 티어 배지: 랭크 엠블럼(public/img/ranks/<티어 소문자>.png). '전체 유저'와 받지 못한 엠블럼은 직접 그린 배지.
 *  엠블럼은 80×80(마스터 100×80, 그랜드마스터 118×80)이라 가로가 조금 넓은 칸(.te)에 비율대로 넣음 */
export function tierEmblem(t: RankTier): string {
  const src = t === 'All' ? null : `${RANKS}${t.toLowerCase()}.png`;
  if (!src || failed.has(src)) return drawnEmblem(t);
  return `<img class="te" src="${esc(src)}" alt="" loading="lazy" data-fb="r:${t}">`;
}

const TIER_COLOR: Record<RankTier, string> = {
  All: '#6b7686',
  Bronze: '#a5683a',
  Silver: '#8794a6',
  Gold: '#d59a0f',
  Platinum: '#23a0aa',
  Emerald: '#159a55',
  Diamond: '#3a72f0',
  Master: '#7c55e6',
  Grandmaster: '#d6336c',
};

const HEX = 'M12 2.4 20.3 7.2v9.6L12 21.6l-8.3-4.8V7.2z';
const GEM = 'M7.2 5.2h9.6l3.6 4.6L12 20.4 3.6 9.8z';
const WINGS = 'M3.4 7.6c-1.6 2.8-1.2 6.4 1.6 8.6-.3-2.6.3-4.9 1.6-6.7zM20.6 7.6c1.6 2.8 1.2 6.4-1.6 8.6.3-2.6-.3-4.9-1.6-6.7z';

/** 직접 그린 티어 배지. 브론즈~플래티넘은 육각형에 갈매기표 0~3개, 에메랄드는 팔각형, 다이아몬드는 보석, 마스터는 날개, 그랜드마스터는 왕관까지 */
function drawnEmblem(t: RankTier): string {
  const c = TIER_COLOR[t];
  const hi = 'fill="#fff" fill-opacity=".38"';
  let body: string;
  if (t === 'All') body = `<circle cx="12" cy="12" r="9.2" fill="${c}"/><circle cx="12" cy="12" r="4.6" ${hi}/>`;
  else if (t === 'Bronze' || t === 'Silver' || t === 'Gold' || t === 'Platinum') {
    const n = ['Bronze', 'Silver', 'Gold', 'Platinum'].indexOf(t);
    const marks = Array.from({ length: n }, (_, i) => `<path d="M8.4 ${15.6 - i * 3}l3.6 2.2 3.6-2.2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
    body = `<path d="${HEX}" fill="${c}"/><path d="M12 5.4 17.4 8.5v3.2L12 8.6 6.6 11.7V8.5z" ${hi}/>${marks}`;
  } else {
    const gem = `<path d="${GEM}" fill="${c}"/><path d="M3.6 9.8h16.8M9.4 5.2 8 9.8l4 10.6 4-10.6-1.4-4.6" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.1" stroke-linejoin="round"/>`;
    const wings = t === 'Master' || t === 'Grandmaster' ? `<path d="${WINGS}" fill="${c}" fill-opacity=".8"/>` : '';
    const crown = t === 'Grandmaster' ? `<path d="M8.6 4.6 7.9 1.6l2.3 1.6L12 .8l1.8 2.4 2.3-1.6-.7 3z" fill="${c}"/>` : '';
    body = t === 'Emerald' ? `<path d="M8.4 3.2h7.2l5 5v7.6l-5 5H8.4l-5-5V8.2z" fill="${c}"/><path d="M9.6 6.8h4.8l2.8 2.8v4.8l-2.8 2.8H9.6l-2.8-2.8V9.6z" ${hi}/>` : wings + gem + crown;
  }
  return `<svg class="te" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

// ── 맵 풍경 (맵 이미지가 없을 때) ───────────────────────────
// 1200×320 풍경을 먼 곳 · 중간 · 가까운 곳 세 겹의 실루엣으로 그립니다. 맵마다 테마(설산, 도시, 해안 …)와 색을 정하고,
// 실루엣 모양은 맵 id를 씨앗으로 한 난수로 정해서 같은 테마라도 맵마다 다릅니다.
// 보드 배경은 흰색 반투명 실루엣, 맵 선택 버튼과 맵 고르기 창의 작은 그림은 색을 입힌 것입니다.

const W = 1200;
const H = 320;
type R = () => number;
const n0 = (v: number) => Math.round(v);

/** 산등성이. sharp = 뾰족한 산, 아니면 둥근 언덕. y = 기준 높이, amp = 높이 변화, step = 봉우리 간격 */
function ridge(r: R, y: number, amp: number, step: number, sharp: boolean): string {
  const pts: [number, number][] = [];
  for (let x = -step; x <= W + step; x += step * (0.7 + 0.6 * r())) pts.push([x, y - amp * (0.25 + 0.75 * r())]);
  let d = `M${-step} ${H}L${n0(pts[0][0])} ${n0(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) {
    const [x, py] = pts[i];
    if (sharp) d += `L${n0(x)} ${n0(py)}`;
    else {
      const [px, pp] = pts[i - 1];
      d += `Q${n0(px)} ${n0(pp)} ${n0((px + x) / 2)} ${n0((pp + py) / 2)}`;
    }
  }
  return d + `L${W + step} ${H}Z`;
}

/** 탁자 모양 바위산 (66번 국도 같은 사막) */
function mesas(r: R, y: number, amp: number): string {
  let d = `M0 ${H}V${y}`;
  for (let x = 0; x < W; ) {
    const w = 90 + 160 * r();
    const top = y - amp * (0.4 + 0.6 * r());
    d += `H${n0(x + 20)}L${n0(x + 40)} ${n0(top)}H${n0(x + w - 30)}L${n0(x + w - 10)} ${y}`;
    x += w + 40 + 120 * r();
  }
  return d + `H${W}V${H}Z`;
}

/** 건물 줄. 높이 hMin~hMax, 폭 wMin~wMax. top = 지붕 모양. skip = 건물을 세우지 않을 x 구간 (다리 같은 것을 가리지 않게) */
function skyline(r: R, y: number, hMin: number, hMax: number, wMin: number, wMax: number, top: 'flat' | 'spire' | 'gable' | 'mixed' = 'mixed', skip: [number, number] = [Infinity, Infinity]): string {
  let d = '';
  for (let x = -10; x < W; ) {
    if (x + wMax > skip[0] && x < skip[1]) {
      x = skip[1];
      continue;
    }
    const w = wMin + (wMax - wMin) * r();
    const h = hMin + (hMax - hMin) * r();
    const t = y - h;
    const kind = top === 'mixed' ? ['flat', 'flat', 'spire', 'step'][Math.floor(r() * 4)] : top;
    d += `M${n0(x)} ${y}V${n0(t)}`;
    if (kind === 'spire') d += `H${n0(x + w / 2 - 3)}V${n0(t - h * 0.25)}H${n0(x + w / 2 + 3)}V${n0(t)}`;
    else if (kind === 'step') d += `H${n0(x + w * 0.2)}V${n0(t - h * 0.15)}H${n0(x + w * 0.8)}V${n0(t)}`;
    else if (kind === 'gable') d += `L${n0(x + w / 2)} ${n0(t - Math.min(w * 0.45, 40))}L${n0(x + w)} ${n0(t)}`;
    d += `H${n0(x + w)}V${y}Z`;
    x += w + (top === 'gable' ? 6 + 14 * r() : 2 + 8 * r());
  }
  return d + `M0 ${y}H${W}V${H}H0Z`;
}

/** 탑 지붕이 여러 층인 건물 (네팔, 리장 타워, 부산) */
function pagoda(x: number, y: number, s: number): string {
  let d = '';
  for (let i = 0; i < 3; i++) {
    const w = (70 - i * 16) * s;
    const b = y - i * 34 * s;
    d += `M${n0(x - w * 0.42)} ${n0(b)}V${n0(b - 20 * s)}H${n0(x + w * 0.42)}V${n0(b)}Z`;
    d += `M${n0(x - w * 0.72)} ${n0(b - 18 * s)}Q${n0(x - w * 0.4)} ${n0(b - 22 * s)} ${n0(x - w * 0.3)} ${n0(b - 32 * s)}H${n0(x + w * 0.3)}Q${n0(x + w * 0.4)} ${n0(b - 22 * s)} ${n0(x + w * 0.72)} ${n0(b - 18 * s)}Z`;
  }
  return d + `M${n0(x - 2 * s)} ${n0(y - 100 * s)}V${n0(y - 128 * s)}H${n0(x + 2 * s)}V${n0(y - 100 * s)}Z`;
}

/** 둥근 지붕 건물과 첨탑 (오아시스, 아틀리스, 수라바사) */
function domes(x: number, y: number, s: number): string {
  const w = 60 * s;
  return (
    `M${n0(x - w)} ${y}V${n0(y - 40 * s)}H${n0(x + w)}V${y}Z` +
    `M${n0(x - 34 * s)} ${n0(y - 40 * s)}A${n0(34 * s)} ${n0(38 * s)} 0 0 1 ${n0(x + 34 * s)} ${n0(y - 40 * s)}Z` +
    `M${n0(x - 1.5 * s)} ${n0(y - 76 * s)}V${n0(y - 92 * s)}H${n0(x + 1.5 * s)}V${n0(y - 76 * s)}Z` +
    `M${n0(x + w + 14 * s)} ${y}V${n0(y - 96 * s)}L${n0(x + w + 20 * s)} ${n0(y - 112 * s)}L${n0(x + w + 26 * s)} ${n0(y - 96 * s)}V${y}Z`
  );
}

/** 성 (아이헨발데, 블리자드 월드) */
function castle(x: number, y: number, s: number): string {
  const tower = (cx: number, h: number, w: number) =>
    `M${n0(cx - w)} ${y}V${n0(y - h)}L${n0(cx)} ${n0(y - h - w * 1.6)}L${n0(cx + w)} ${n0(y - h)}V${y}Z`;
  let d = `M${n0(x - 90 * s)} ${y}V${n0(y - 56 * s)}`;
  for (let i = 0; i < 9; i++) d += `h${n0(10 * s)}v${i % 2 ? n0(8 * s) : n0(-8 * s)}`;
  d += `H${n0(x + 90 * s)}V${y}Z`;
  return d + tower(x - 96 * s, 92 * s, 16 * s) + tower(x + 96 * s, 80 * s, 14 * s) + tower(x + 10 * s, 120 * s, 18 * s);
}

/** 아치가 줄지어 난 원형 경기장 (콜로세오). 아치 구멍은 바깥과 반대 방향으로 그려서 뚫음 (nonzero) */
function arena(x: number, y: number, s: number): string {
  const w = 300 * s;
  const h = 120 * s;
  let d = `M${n0(x - w / 2)} ${y}V${n0(y - h * 0.8)}Q${n0(x)} ${n0(y - h * 1.1)} ${n0(x + w / 2)} ${n0(y - h)}V${y}Z`;
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 11; i++) {
      const ax = x - w / 2 + 14 * s + i * 25.6 * s;
      const ab = y - 8 * s - row * 34 * s;
      d += `M${n0(ax + 14 * s)} ${n0(ab)}V${n0(ab - 16 * s)}A${n0(7 * s)} ${n0(7 * s)} 0 0 0 ${n0(ax)} ${n0(ab - 16 * s)}V${n0(ab)}Z`;
    }
  return d;
}

/** 야자수 */
function palm(x: number, y: number, s: number, lean: number): string {
  const tx = x + lean * 40 * s;
  const ty = y - 110 * s;
  let d = `M${n0(x - 4 * s)} ${y}Q${n0(x + lean * 10 * s)} ${n0(y - 60 * s)} ${n0(tx - 2 * s)} ${n0(ty)}H${n0(tx + 3 * s)}Q${n0(x + lean * 14 * s + 4 * s)} ${n0(y - 60 * s)} ${n0(x + 5 * s)} ${y}Z`;
  for (const a of [-160, -120, -60, -20, -90]) {
    const rad = (a * Math.PI) / 180;
    const ex = tx + Math.cos(rad) * 52 * s;
    const ey = ty + Math.sin(rad) * 30 * s + 22 * s;
    d += `M${n0(tx)} ${n0(ty)}Q${n0((tx + ex) / 2)} ${n0(ty - 20 * s)} ${n0(ex)} ${n0(ey)}Q${n0((tx + ex) / 2)} ${n0(ty - 6 * s)} ${n0(tx)} ${n0(ty)}Z`;
  }
  return d;
}

/** 침엽수 숲 */
function pines(r: R, y: number, h: number): string {
  let d = '';
  for (let x = -20; x < W + 20; x += 18 + 26 * r()) {
    const t = h * (0.6 + 0.6 * r());
    d += `M${n0(x - t * 0.3)} ${y}L${n0(x)} ${n0(y - t)}L${n0(x + t * 0.3)} ${y}Z`;
  }
  return d + `M0 ${y}H${W}V${H}H0Z`;
}

/** 물결 (바다, 운하) */
function waves(y: number, amp: number): string {
  let d = `M0 ${H}V${y}`;
  for (let x = 0; x < W; x += 60) d += `q15 ${-amp} 30 0t30 0`;
  return d + `V${H}Z`;
}

/** 발사대와 로켓 (감시 기지: 지브롤터) */
function rocket(x: number, y: number, s: number): string {
  return (
    `M${n0(x - 30 * s)} ${y}V${n0(y - 170 * s)}h${n0(10 * s)}V${y}Z` +
    `M${n0(x - 20 * s)} ${n0(y - 120 * s)}h${n0(22 * s)}v${n0(6 * s)}h${n0(-22 * s)}ZM${n0(x - 20 * s)} ${n0(y - 60 * s)}h${n0(22 * s)}v${n0(6 * s)}h${n0(-22 * s)}Z` +
    `M${n0(x + 2 * s)} ${y}V${n0(y - 150 * s)}Q${n0(x + 14 * s)} ${n0(y - 190 * s)} ${n0(x + 26 * s)} ${n0(y - 150 * s)}V${y}Z`
  );
}

/** 대관람차 (블리자드 월드) */
function wheel(x: number, y: number, rad: number): string {
  let d = `M${n0(x - 3)} ${y}L${n0(x - rad * 0.5)} ${y}L${n0(x)} ${n0(y - rad - 8)}L${n0(x + rad * 0.5)} ${y}Z`;
  d += `M${n0(x - rad)} ${n0(y - rad - 8)}a${rad} ${rad} 0 1 0 ${rad * 2} 0a${rad} ${rad} 0 1 0 ${-rad * 2} 0Zm6 0a${rad - 6} ${rad - 6} 0 1 1 ${(rad - 6) * 2} 0a${rad - 6} ${rad - 6} 0 1 1 ${-(rad - 6) * 2} 0Z`;
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    d += `M${n0(x + Math.cos(a) * rad - 5)} ${n0(y - rad - 8 + Math.sin(a) * rad - 5)}v10h10v-10Z`;
  }
  return d;
}

/** 다리 (리알토) */
function bridge(x: number, y: number, w: number): string {
  return `M${n0(x - w / 2)} ${y}V${n0(y - 46)}Q${n0(x)} ${n0(y - 90)} ${n0(x + w / 2)} ${n0(y - 46)}V${y}H${n0(x + w * 0.32)}Q${n0(x)} ${n0(y - 66)} ${n0(x - w * 0.32)} ${y}Z`;
}

/** 줄에 매단 등불 (도라도) */
function lanterns(r: R, y: number): string {
  let d = '';
  for (let x = 40; x < W; x += 120 + 60 * r()) {
    const len = 100 + 40 * r();
    for (let i = 1; i < 6; i++) {
      const lx = x + (len * i) / 6;
      const ly = y + Math.sin((Math.PI * i) / 6) * 26;
      d += `M${n0(lx - 4)} ${n0(ly)}a4 5 0 1 0 8 0a4 5 0 1 0 -8 0Z`;
    }
  }
  return d;
}

type Theme =
  | 'snow'
  | 'temple'
  | 'asia'
  | 'city'
  | 'gothic'
  | 'neon'
  | 'coast'
  | 'tropic'
  | 'dunes'
  | 'mesa'
  | 'scrap'
  | 'base'
  | 'castle'
  | 'park'
  | 'arena'
  | 'venice'
  | 'festival'
  | 'studio'
  | 'terraces'
  | 'palace';

/** 테마 → [먼 곳, 중간, 가까운 곳] 실루엣 */
function layers(theme: Theme, r: R): [string, string, string] {
  switch (theme) {
    case 'snow':
      return [ridge(r, 150, 120, 70, true), ridge(r, 220, 80, 50, true), ridge(r, 286, 18, 90, false)];
    case 'temple':
      return [ridge(r, 150, 120, 80, true), ridge(r, 238, 40, 120, false) + pagoda(380 + 60 * r(), 236, 0.9) + pagoda(760 + 60 * r(), 232, 0.7), ridge(r, 292, 10, 100, false)];
    case 'asia':
      return [skyline(r, 250, 60, 170, 40, 90, 'mixed'), pagoda(380 + 120 * r(), 262, 1.15) + skyline(r, 290, 20, 70, 50, 120, 'gable'), waves(300, 4)];
    case 'city':
      return [skyline(r, 280, 90, 230, 40, 90, 'mixed'), skyline(r, 296, 40, 140, 60, 130, 'flat'), `M0 304H${W}V${H}H0Z`];
    case 'gothic':
      return [skyline(r, 270, 60, 150, 50, 90, 'gable'), skyline(r, 292, 50, 110, 60, 110, 'gable') + `M${n0(560 + 80 * r())} 292V110h8l14-40 14 40h8V292Z`, `M0 304H${W}V${H}H0Z`];
    case 'neon':
      return [skyline(r, 270, 100, 220, 30, 70, 'spire'), skyline(r, 296, 50, 150, 50, 110, 'mixed'), `M0 304H${W}V${H}H0Z`];
    case 'coast':
      return [ridge(r, 190, 70, 120, false), ridge(r, 262, 30, 140, false) + skyline(r, 262, 16, 46, 26, 44, 'gable'), waves(292, 6)];
    case 'tropic':
      return [`M120 ${H}L${n0(420 + 60 * r())} 90L${n0(540 + 60 * r())} 96L900 ${H}Z` + ridge(r, 230, 40, 160, false), palm(340, 280, 1, -0.6) + palm(870, 282, 0.9, 0.7) + palm(1080, 286, 0.7, -0.4), waves(288, 6)];
    case 'dunes':
      return [ridge(r, 220, 50, 200, false), domes(380 + 80 * r(), 268, 1) + domes(800, 270, 0.8) + skyline(r, 270, 30, 120, 26, 40, 'spire'), ridge(r, 292, 12, 160, false)];
    case 'mesa':
      return [mesas(r, 230, 110), ridge(r, 262, 30, 150, false), `M0 296H${W}V${H}H0Z`];
    case 'scrap': {
      const cx = n0(640 + 160 * r());
      return [ridge(r, 210, 70, 50, true), ridge(r, 262, 50, 30, true) + `M${cx} 262V96h6V262ZM${cx - 40} 100h190v6H${cx - 40}Z`, ridge(r, 292, 14, 40, true)];
    }
    case 'base':
      return [`M0 ${H}V200Q180 40 420 120T760 210L1200 230V${H}Z`, rocket(800, 270, 1) + skyline(r, 278, 20, 60, 60, 120, 'flat'), waves(296, 5)];
    case 'castle':
      return [pines(r, 240, 60), castle(600 + 120 * r(), 262, 1) + ridge(r, 264, 16, 150, false), pines(r, 300, 34)];
    case 'park':
      return [ridge(r, 220, 40, 180, false), castle(450, 270, 0.85) + wheel(790, 270, 70), `M0 296H${W}V${H}H0Z`];
    case 'arena':
      return [ridge(r, 220, 40, 180, false), arena(600, 280, 1.1) + `M360 280h10V170h-10ZM830 280h10V180h-10Z`, `M0 290H${W}V${H}H0Z`];
    case 'venice':
      return [skyline(r, 250, 50, 120, 50, 90, 'gable'), bridge(600, 286, 300) + skyline(r, 286, 30, 90, 60, 110, 'flat', [430, 770]), waves(296, 5)];
    case 'festival':
      return [ridge(r, 200, 60, 150, false), skyline(r, 280, 30, 80, 50, 90, 'flat') + lanterns(r, 150), `M0 296H${W}V${H}H0Z`];
    case 'studio':
      return [ridge(r, 190, 70, 160, false), skyline(r, 284, 40, 90, 90, 160, 'flat') + palm(330, 290, 0.9, 0.3) + Array.from({ length: 9 }, (_, i) => `M${430 + i * 34} 128h24v30h-24Z`).join(''), `M0 300H${W}V${H}H0Z`];
    case 'terraces': {
      let t = '';
      for (let i = 0; i < 5; i++) t += `M${200 + i * 40} ${280 - i * 26}H${1000 - i * 40}V${H}H${200 + i * 40}Z`;
      return [ridge(r, 150, 130, 70, true), t, pines(r, 304, 30)];
    }
    case 'palace':
      return [ridge(r, 220, 50, 180, false), domes(600, 264, 1.3) + domes(250, 270, 0.7) + domes(960, 272, 0.7), waves(290, 5)];
  }
}

/** 맵 id → [테마, 하늘 위, 하늘 아래, 먼 곳, 중간, 가까운 곳] */
const MAP_ART: Record<string, [Theme, string, string, string, string, string]> = {
  '남극-반도': ['snow', '#9cc9ee', '#e6f3fb', '#b6d3ea', '#7ea9cc', '#f4f9fd'],
  네팔: ['temple', '#7fb0e0', '#dcebf6', '#c3d5e6', '#7b3b3b', '#e8eef3'],
  '리장-타워': ['asia', '#1d1840', '#5b2b5c', '#3a2a5a', '#b3262d', '#241a3a'],
  부산: ['asia', '#f6b6c8', '#fde7d8', '#d4a1b6', '#2f6f73', '#1f4f57'],
  사모아: ['tropic', '#4fc3d9', '#d9f4f2', '#6d8f6a', '#2d6a43', '#1f8fae'],
  오아시스: ['dunes', '#7fd0e0', '#f6e7c6', '#e2c48b', '#1f8f8a', '#d8b06a'],
  일리오스: ['coast', '#68b7f0', '#e6f4fb', '#c9d9a6', '#f2f2ea', '#2a72c4'],
  '66번-국도': ['mesa', '#f3a35a', '#fbe0b0', '#c4623a', '#a3502e', '#d79a5a'],
  '감시-기지-지브롤터': ['base', '#7fb5e6', '#e7f1f8', '#8f8a7d', '#e8eef3', '#2f6fa8'],
  그림스뵈튼: ['snow', '#40506b', '#b7c6d8', '#7d8aa0', '#3b4558', '#d9e2ec'],
  도라도: ['festival', '#2c1e4a', '#a3426a', '#4a2f5a', '#e07a3a', '#3a2340'],
  리알토: ['venice', '#f2b880', '#fbe6cf', '#c9795a', '#9a4a3a', '#2f7d8a'],
  '샴발리-수도원': ['temple', '#a8c6e6', '#eef4f9', '#d6e0ea', '#6b2f2f', '#e9eef2'],
  '서킷-로얄': ['coast', '#1b2a4a', '#3b5c8a', '#26375a', '#d8b45a', '#1d3f66'],
  쓰레기촌: ['scrap', '#f0a050', '#fbe3b6', '#c87a3a', '#7a4a2a', '#b56a34'],
  하바나: ['coast', '#5cc0e0', '#f9eccc', '#9cc78a', '#e48a6a', '#1f8fb0'],
  '네온-교차로': ['neon', '#160f2e', '#4a1d5e', '#2b1f4f', '#e2337c', '#0e0b1d'],
  눔바니: ['city', '#5fc3c9', '#f3e6b8', '#a7c7a0', '#d9a441', '#3a5a4a'],
  미드타운: ['city', '#8fb6d9', '#e7eef4', '#9aa9b8', '#5a6a7a', '#3a4450'],
  '블리자드-월드': ['park', '#6d5fd0', '#f5c6e0', '#8d7bd0', '#3b2f7a', '#2f8a5a'],
  아이헨발데: ['castle', '#e88a4a', '#f7d39a', '#4a5a3a', '#3a3030', '#2a3a26'],
  '왕의-길': ['gothic', '#1c2440', '#4a5a7a', '#2a3350', '#d9a14a', '#1a2033'],
  파라이수: ['coast', '#4fb0e0', '#e8f4dc', '#3f8a4a', '#f0c040', '#2a6a3a'],
  할리우드: ['studio', '#f08a5a', '#fbd59a', '#b0704a', '#7a4a6a', '#4a3048'],
  '뉴-퀸-스트리트': ['city', '#a9c4de', '#f1f5f9', '#b9c6d3', '#c0392b', '#e6edf3'],
  이스페란사: ['coast', '#5ab0e8', '#f6efd9', '#d8c27a', '#f1e7c8', '#2b6fb3'],
  콜로세오: ['arena', '#f2b36a', '#fbe8c6', '#c9a26a', '#b5703a', '#8a5a34'],
  루나사피: ['terraces', '#6fb3d9', '#e7f2e6', '#7a8f6a', '#4f7a3a', '#2f5a2a'],
  '뉴-정크-시티': ['scrap', '#e0b040', '#f7e7b0', '#a07a3a', '#6a4a2a', '#8a5a2a'],
  수라바사: ['palace', '#4ab0b8', '#f6e3c3', '#c0a070', '#e0a33a', '#1f8a8f'],
  아틀리스: ['palace', '#e8a85a', '#f8e2bc', '#c89a5a', '#2f8f8a', '#c4904a'],
};

/** 새 맵(아직 표에 없음): 모드에 따라 테마, 색은 id 해시 */
function artOf(m: MapBase): [Theme, string, string, string, string, string] {
  const known = MAP_ART[m.id];
  if (known) return known;
  const theme: Theme = m.mode === '쟁탈' ? 'snow' : m.mode === '호위' ? 'mesa' : m.mode === '밀기' ? 'city' : 'coast';
  const h = hash(m.id) % 360;
  return [theme, `hsl(${h} 55% 62%)`, `hsl(${h} 60% 90%)`, `hsl(${h} 25% 70%)`, `hsl(${(h + 30) % 360} 35% 42%)`, `hsl(${h} 30% 30%)`];
}

const artCache = new Map<string, [string, string, string]>();
function paths(m: MapBase): [string, string, string] {
  let p = artCache.get(m.id);
  if (!p) {
    p = layers(artOf(m)[0], seeded(m.id));
    artCache.set(m.id, p);
  }
  return p;
}

let gradN = 0;

/** 색을 입힌 작은 맵 그림. 하늘 그라데이션 id는 그림마다 다르게
 *  (같은 맵 그림이 두 군데 있을 때 닫힌 창 안의 것을 가리키면 하늘이 안 그려짐) */
function drawnThumb(m: MapBase): string {
  const [, top, bottom, far, mid, near] = artOf(m);
  const [a, b, c] = paths(m);
  const g = `sky${++gradN}`;
  return `<svg class="mart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${g})"/><path d="${a}" fill="${far}"/><path d="${b}" fill="${mid}"/><path d="${c}" fill="${near}"/></svg>`;
}

/** 흰색 반투명 실루엣 (보드 배경) */
function drawnBackdrop(m: MapBase): string {
  const [a, b, c] = paths(m);
  return `<svg class="mart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="${a}" fill="#fff" fill-opacity=".09"/><path d="${b}" fill="#fff" fill-opacity=".13"/><path d="${c}" fill="#fff" fill-opacity=".17"/></svg>`;
}

/** 맵 이미지 img. kind t = 작은 그림, b = 보드 배경 (못 받으면 installImageFallback이 직접 그린 그림으로 바꿈) */
function mapPhoto(m: MapBase, kind: 't' | 'b'): string | null {
  const src = mapSrc(m);
  return src ? `<img class="mart mpic" src="${esc(src)}" alt="" loading="lazy" data-fb="${kind}:${esc(m.id)}">` : null;
}

/** 작은 맵 그림 (맵 선택 버튼, 맵 고르기 창): 맵 이미지, 없으면 색을 입힌 풍경 */
export const mapThumb = (m: MapBase): string => mapPhoto(m, 't') ?? drawnThumb(m);

/** 보드 배경 (파랑·빨강 바탕 위에 깔림): 맵 이미지를 팀 색으로 물들인 것, 없으면 흰색 반투명 실루엣 */
export const mapBackdrop = (m: MapBase): string => mapPhoto(m, 'b') ?? drawnBackdrop(m);
