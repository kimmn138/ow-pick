import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { extractFromTarGz } from '../scripts/lib/tar.ts';

/** 테스트용 tar 항목 하나 (체크섬은 읽는 쪽이 쓰지 않아 비워 둠) */
function entry(name: string, content: string, type = '0'): Buffer {
  const data = Buffer.from(content, 'utf8');
  const h = Buffer.alloc(512);
  h.write(name.slice(0, 100), 0, 'utf8');
  h.write('0000644\0', 100, 'ascii');
  h.write(`${data.length.toString(8).padStart(11, '0')}\0`, 124, 'ascii');
  h.write(type, 156, 'ascii');
  h.write('ustar\0', 257, 'ascii');
  h.write('00', 263, 'ascii');
  return Buffer.concat([h, data, Buffer.alloc((512 - (data.length % 512)) % 512)]);
}

describe('extractFromTarGz', () => {
  const tar = Buffer.concat([
    entry('./src/', '', '5'),
    entry('./src/data/overwatch.json', '{"a":1}'),
    entry('././@LongLink', 'src/data/guide.json\0', 'L'),
    entry('src/data/잘린-이름', '{"b":2}'),
    entry('public/guide-images/x.webp', 'x'.repeat(700)),
    entry('src/data/other.json', '{}'),
    Buffer.alloc(1024),
  ]);

  it('원하는 파일만 꺼내고 ./ 와 GNU 긴 이름을 처리', () => {
    const out = extractFromTarGz(gzipSync(tar), ['src/data/overwatch.json', 'src/data/guide.json']);
    expect([...out.keys()].sort()).toEqual(['src/data/guide.json', 'src/data/overwatch.json']);
    expect(out.get('src/data/overwatch.json')!.toString()).toBe('{"a":1}');
    expect(out.get('src/data/guide.json')!.toString()).toBe('{"b":2}');
  });

  it('없는 이름은 결과에 없음', () => {
    expect(extractFromTarGz(gzipSync(tar), ['nope.json']).size).toBe(0);
  });
});
