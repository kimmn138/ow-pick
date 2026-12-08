// PNG 파일의 머리(IHDR)에서 가로·세로를 읽고, 청크를 끝(IEND)까지 따라가며 CRC를 맞춰 봅니다. 그림을 풀지는 않습니다.
// 랭크 엠블럼이 정말 PNG인지, 잘리거나 뒤에 다른 것이 붙지 않았는지, 너무 크지 않은지 확인하는 데 씁니다 (fetch-ranks.ts, 테스트).
import { crc32 } from 'node:zlib';
import type { ImageLimits } from './webp.ts';

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

/** PNG의 가로·세로. 서명, 첫 청크 IHDR, 모든 청크의 CRC, 끝의 IEND가 맞지 않거나 IEND 뒤에 무엇이 붙었으면 null */
export function pngSize(b: Uint8Array): { w: number; h: number } | null {
  if (b.length < 8 || SIGNATURE.some((v, i) => b[i] !== v)) return null;
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let size: { w: number; h: number } | null = null;
  // 청크 = 길이(4) + 종류(4) + 내용 + CRC(4). CRC는 종류와 내용에 대해 계산
  for (let at = 8; at + 12 <= b.length; ) {
    const len = view.getUint32(at);
    const end = at + 12 + len;
    if (end > b.length) return null;
    if (crc32(b.subarray(at + 4, at + 8 + len)) !== view.getUint32(at + 8 + len)) return null;
    const type = String.fromCharCode(...b.subarray(at + 4, at + 8));
    if (at === 8) {
      if (type !== 'IHDR' || len !== 13) return null;
      size = { w: view.getUint32(at + 8), h: view.getUint32(at + 12) };
    }
    if (type === 'IEND') return end === b.length ? size : null;
    at = end;
  }
  return null;
}

/** 사이트에 올릴 수 없는 PNG면 그 까닭, 괜찮으면 null */
export function pngProblem(b: Uint8Array, lim: ImageLimits): string | null {
  const s = pngSize(b);
  if (!s) return 'PNG 파일이 아님';
  if (b.byteLength > lim.maxBytes) return `파일이 ${Math.ceil(b.byteLength / 1024)}KB (상한 ${Math.floor(lim.maxBytes / 1024)}KB)`;
  if (!s.w || !s.h || s.w > lim.maxSide || s.h > lim.maxSide) return `크기가 ${s.w}×${s.h} (상한 ${lim.maxSide}px)`;
  return null;
}
