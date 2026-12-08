import { describe, expect, it } from 'vitest';
import { pngProblem, pngSize } from '../scripts/lib/png.ts';
import { PNG_SIGNATURE, fakePng, fakeWebp, pngChunk } from './helpers.ts';

describe('pngSize: PNG 머리에서 가로·세로', () => {
  it('첫 청크 IHDR의 가로·세로 (청크마다 CRC, 끝의 IEND까지 확인)', () => {
    expect(pngSize(fakePng(80, 80))).toEqual({ w: 80, h: 80 });
    expect(pngSize(fakePng(118, 80, 300))).toEqual({ w: 118, h: 80 });
  });

  it('PNG가 아니거나, 잘렸거나, 뒤에 다른 것이 붙었거나, CRC가 틀렸거나, 첫 청크가 IHDR이 아니면 null', () => {
    const ok = fakePng(10, 10);
    expect(pngSize(fakeWebp(10, 10))).toBeNull();
    expect(pngSize(ok.subarray(0, ok.length - 1))).toBeNull(); // IEND가 잘림
    expect(pngSize(ok.subarray(0, ok.length - 12))).toBeNull(); // IEND가 없음
    expect(pngSize(Buffer.concat([ok, Buffer.from('x')]))).toBeNull(); // IEND 뒤에 붙음
    const bad = Buffer.from(ok);
    bad[20] ^= 1; // IHDR의 세로가 바뀜 → CRC가 틀림
    expect(pngSize(bad)).toBeNull();
    expect(pngSize(Buffer.concat([PNG_SIGNATURE, pngChunk('IEND')]))).toBeNull(); // IHDR이 없음
    expect(pngSize(PNG_SIGNATURE)).toBeNull();
    expect(pngSize(Buffer.alloc(0))).toBeNull();
  });
});

describe('pngProblem: 사이트에 올릴 수 있는지', () => {
  const lim = { maxBytes: 2048, maxSide: 256 };

  it('PNG이고 상한 안이면 null', () => {
    expect(pngProblem(fakePng(256, 80), lim)).toBeNull();
  });

  it('아니면 까닭', () => {
    expect(pngProblem(fakeWebp(10, 10), lim)).toBe('PNG 파일이 아님');
    expect(pngProblem(fakePng(257, 10), lim)).toBe('크기가 257×10 (상한 256px)');
    expect(pngProblem(fakePng(10, 10, 2900), lim)).toBe('파일이 3KB (상한 2KB)');
  });
});
