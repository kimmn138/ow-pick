// 나무위키 본문 파일(data/text/<영웅>.json) 받기. 첫 화면에는 필요 없어서, 본문을 펼치거나
// 운영법 패널의 영웅이 바뀌어 한가할 때 받습니다. 한 번 받은 것은 기억합니다.
// ?v=<owc 태그>: owc 릴리스가 바뀔 때만 새로 받도록
import type { HeroId, HeroText } from '../types.ts';

export type TextStatus = 'loading' | 'ok' | 'error';

const DATA = `${import.meta.env.BASE_URL}data/`;
const texts = new Map<HeroId, HeroText>();
const status = new Map<HeroId, TextStatus>();
let onChange: () => void = () => {};

/** 파일이 도착하거나 실패했을 때 부를 함수 (펼친 본문을 다시 그림) */
export function setTextListener(fn: () => void): void {
  onChange = fn;
}

export const textStatus = (id: HeroId): TextStatus | undefined => status.get(id);
export const textOf = (id: HeroId): HeroText | undefined => texts.get(id);

/** 아직 없으면 받기 시작. 실패한 것은 다음에 부를 때(본문을 다시 펼칠 때) 다시 받음 */
export function ensureText(id: HeroId, version: string): void {
  const s = status.get(id);
  if (s === 'loading' || s === 'ok') return;
  status.set(id, 'loading');
  fetch(`${DATA}text/${encodeURIComponent(id)}.json?v=${encodeURIComponent(version)}`)
    .then(r => {
      if (!r.ok) throw new Error(`text/${id}.json ${r.status}`);
      return r.json() as Promise<HeroText>;
    })
    .then(j => {
      texts.set(id, j);
      status.set(id, 'ok');
    })
    .catch(() => status.set(id, 'error'))
    .finally(() => onChange());
}
