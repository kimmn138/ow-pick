// WebP 파일의 머리(RIFF)만 읽어 가로·세로를 알아냅니다. 그림을 풀지는 않습니다.
// owc 묶음의 이미지가 정말 WebP인지, 너무 크지 않은지 확인하는 데 씁니다 (fetch-owc.ts, validate-data.ts).

/** 이미지 한 장의 상한 */
export interface ImageLimits {
  /** 파일 크기(바이트) */
  maxBytes: number;
  /** 가로·세로(픽셀) */
  maxSide: number;
}

/** WebP의 가로·세로. WebP가 아니거나 머리가 깨졌으면 null */
export function webpSize(b: Uint8Array): { w: number; h: number } | null {
  const buf = Buffer.from(b.buffer, b.byteOffset, b.byteLength);
  if (buf.length < 30 || buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return null;
  // RIFF 크기 = 파일 크기 − 8 (잘렸거나 뒤에 다른 것이 붙은 파일을 거름)
  if (buf.readUInt32LE(4) + 8 !== buf.length) return null;
  const chunk = buf.toString('latin1', 12, 16);
  // 손실 압축: 프레임 머리 3바이트 뒤 시작 코드 9d 01 2a, 그다음 가로·세로 14비트씩
  if (chunk === 'VP8 ' && buf[23] === 0x9d && buf[24] === 0x01 && buf[25] === 0x2a) return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  // 무손실: 서명 2f 뒤 (가로 − 1), (세로 − 1)이 14비트씩
  if (chunk === 'VP8L' && buf[20] === 0x2f) {
    const v = buf.readUInt32LE(21);
    return { w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1 };
  }
  // 확장(투명도 등): 캔버스 (가로 − 1), (세로 − 1)이 24비트씩
  if (chunk === 'VP8X') return { w: buf.readUIntLE(24, 3) + 1, h: buf.readUIntLE(27, 3) + 1 };
  return null;
}

/** 사이트에 올릴 수 없는 이미지면 그 까닭, 괜찮으면 null */
export function imageProblem(b: Uint8Array, lim: ImageLimits): string | null {
  const s = webpSize(b);
  if (!s) return 'WebP 파일이 아님';
  if (b.byteLength > lim.maxBytes) return `파일이 ${Math.ceil(b.byteLength / 1024)}KB (상한 ${Math.floor(lim.maxBytes / 1024)}KB)`;
  if (!s.w || !s.h || s.w > lim.maxSide || s.h > lim.maxSide) return `크기가 ${s.w}×${s.h} (상한 ${lim.maxSide}px)`;
  return null;
}
