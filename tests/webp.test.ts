import { describe, expect, it } from 'vitest';
import { imageProblem, webpSize } from '../scripts/lib/webp.ts';
import { fakeWebp, riffWebp } from './helpers.ts';

describe('webpSize: WebP 머리에서 가로·세로', () => {
  it('무손실(VP8L): 서명 뒤 (가로 − 1), (세로 − 1)이 14비트씩', () => {
    expect(webpSize(fakeWebp(256, 125))).toEqual({ w: 256, h: 125 });
    expect(webpSize(fakeWebp(1, 16384))).toEqual({ w: 1, h: 16384 });
  });

  it('손실(VP8): 시작 코드 9d 01 2a 뒤 14비트씩 (위 2비트 배율은 무시)', () => {
    const d = Buffer.alloc(20);
    d.set([0x9d, 0x01, 0x2a], 3);
    d.writeUInt16LE(200 | (1 << 14), 6);
    d.writeUInt16LE(125, 8);
    expect(webpSize(riffWebp('VP8 ', d))).toEqual({ w: 200, h: 125 });
    d[4] = 0;
    expect(webpSize(riffWebp('VP8 ', d))).toBeNull(); // 시작 코드가 틀림
  });

  it('확장(VP8X): 캔버스 (가로 − 1), (세로 − 1)이 24비트씩', () => {
    const d = Buffer.alloc(10);
    d[0] = 0x10; // 투명도 있음
    d.writeUIntLE(255, 4, 3);
    d.writeUIntLE(1999, 7, 3);
    expect(webpSize(riffWebp('VP8X', d))).toEqual({ w: 256, h: 2000 });
  });

  it('RIFF·WEBP가 아니거나, 잘렸거나, 뒤에 다른 것이 붙었거나, 모르는 청크면 null', () => {
    const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(60)]);
    expect(webpSize(jpg)).toBeNull();
    const ok = fakeWebp(10, 10);
    expect(webpSize(ok.subarray(0, ok.length - 2))).toBeNull();
    expect(webpSize(Buffer.concat([ok, Buffer.alloc(2)]))).toBeNull();
    expect(webpSize(riffWebp('ALPH', Buffer.alloc(20)))).toBeNull();
    expect(webpSize(Buffer.alloc(0))).toBeNull();
  });
});

describe('imageProblem: 사이트에 올릴 수 있는지', () => {
  const lim = { maxBytes: 2048, maxSide: 512 };

  it('WebP이고 상한 안이면 null', () => {
    expect(imageProblem(fakeWebp(512, 512), lim)).toBeNull();
  });

  it('아니면 까닭', () => {
    expect(imageProblem(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>'), lim)).toBe('WebP 파일이 아님');
    expect(imageProblem(fakeWebp(513, 10), lim)).toBe('크기가 513×10 (상한 512px)');
    expect(imageProblem(fakeWebp(10, 10, 0, 3000), lim)).toBe('파일이 3KB (상한 2KB)');
  });
});
