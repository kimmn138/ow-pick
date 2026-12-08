// 테스트 공용 도우미
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { crc32, deflateSync } from 'node:zlib';

export const FIXTURES = path.join(import.meta.dirname, 'fixtures');
/** 프로토타입 heroes.json·maps.json 사본과 OW ATHENA CSV (2026-12-08 수집, Americas · 전체 유저) */
export const SNAPSHOT = path.join(FIXTURES, 'snapshot-2026-12-08');

export const readJson = <T>(...parts: string[]): T => JSON.parse(readFileSync(path.join(...parts), 'utf8')) as T;

const u32 = (v: number) => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(v >>> 0);
  return b;
};

/** RIFF로 감싼 WebP 청크 하나 (홀수 길이면 한 바이트 채움) */
export function riffWebp(fourcc: string, data: Buffer): Buffer {
  const chunk = Buffer.concat([Buffer.from(fourcc, 'latin1'), u32(data.length), data, Buffer.alloc(data.length % 2)]);
  return Buffer.concat([Buffer.from('RIFF', 'latin1'), u32(4 + chunk.length), Buffer.from('WEBP', 'latin1'), chunk]);
}

/** 머리만 맞춘 가짜 WebP (무손실 VP8L). 그림으로 풀리지는 않지만 가로·세로와 RIFF 크기는 맞음.
 *  seed가 다르면 내용(해시)이 다르고, extra만큼 길어짐 */
export function fakeWebp(w: number, h: number, seed = 0, extra = 0): Buffer {
  const size = u32(((w - 1) & 0x3fff) | (((h - 1) & 0x3fff) << 14));
  return riffWebp('VP8L', Buffer.concat([Buffer.from([0x2f]), size, u32(seed), Buffer.alloc(3 + extra)]));
}

/** PNG 청크 하나: 길이 + 종류 + 내용 + CRC(종류와 내용) */
export function pngChunk(type: string, data: Buffer = Buffer.alloc(0)): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])));
  return Buffer.concat([head, data, crc]);
}

export const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** 투명한 RGBA PNG (픽셀은 모두 0). extra만큼 설명 청크(tEXt)가 붙어 길어짐 */
export function fakePng(w: number, h: number, extra = 0): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 6, 0, 0, 0], 8); // 8비트, RGBA, 기본 압축 · 필터, 인터레이스 없음
  const text = extra ? [pngChunk('tEXt', Buffer.concat([Buffer.from('Comment', 'latin1'), Buffer.alloc(1), Buffer.alloc(extra, 0x20)]))] : [];
  const rows = deflateSync(Buffer.alloc((w * 4 + 1) * h)); // 줄마다 필터 바이트 하나 + 픽셀
  return Buffer.concat([PNG_SIGNATURE, pngChunk('IHDR', ihdr), ...text, pngChunk('IDAT', rows), pngChunk('IEND')]);
}

/** 테스트용 tar 항목 하나 (체크섬은 읽는 쪽이 쓰지 않아 비워 둠) */
export function tarEntry(name: string, content: string | Buffer, type = '0'): Buffer {
  const data = typeof content === 'string' ? Buffer.from(content, 'utf8') : content;
  const h = Buffer.alloc(512);
  h.write(name, 0, 100, 'utf8');
  h.write('0000644\0', 100, 'ascii');
  h.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124, 'ascii');
  h.write(type, 156, 'ascii');
  h.write('ustar\0', 257, 'ascii');
  h.write('00', 263, 'ascii');
  return Buffer.concat([h, data, Buffer.alloc((512 - (data.length % 512)) % 512)]);
}
