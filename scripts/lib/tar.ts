// .tar.gz에서 이름이 맞는 파일만 메모리로 꺼냅니다. 디스크에 아무것도 풀지 않으므로
// 아카이브 안의 경로·링크가 이상해도 다른 곳에 파일이 써지지 않습니다.
import { gunzipSync } from 'node:zlib';

const BLOCK = 512;
const cstr = (b: Buffer) => {
  const z = b.indexOf(0);
  return (z < 0 ? b : b.subarray(0, z)).toString('utf8');
};

/** PAX 확장 헤더("길이 키=값\n" 반복)에서 path를 읽음 */
function paxPath(data: Buffer): string | null {
  let off = 0;
  while (off < data.length) {
    const sp = data.indexOf(0x20, off);
    if (sp < 0) break;
    const len = Number(data.subarray(off, sp).toString('ascii'));
    if (!Number.isFinite(len) || len <= 0) break;
    const rec = data.subarray(sp + 1, off + len - 1).toString('utf8');
    const eq = rec.indexOf('=');
    if (rec.slice(0, eq) === 'path') return rec.slice(eq + 1);
    off += len;
  }
  return null;
}

/** 일반 파일 중 이름(앞의 './'는 무시)이 wanted에 있는 것만 돌려줌 */
export function extractFromTarGz(gz: Buffer, wanted: readonly string[]): Map<string, Buffer> {
  const tar = gunzipSync(gz);
  const out = new Map<string, Buffer>();
  let off = 0;
  let nextName: string | null = null;
  while (off + BLOCK <= tar.length) {
    const h = tar.subarray(off, off + BLOCK);
    if (h.every(b => b === 0)) break; // 아카이브 끝
    const size = parseInt(cstr(h.subarray(124, 136)).trim() || '0', 8);
    if (!Number.isFinite(size) || size < 0) throw new Error(`tar 헤더의 크기를 읽지 못함 (위치 ${off})`);
    const type = String.fromCharCode(h[156]);
    let name = cstr(h.subarray(0, 100));
    if (cstr(h.subarray(257, 263)).startsWith('ustar')) {
      const prefix = cstr(h.subarray(345, 500));
      if (prefix) name = `${prefix}/${name}`;
    }
    const start = off + BLOCK;
    const data = tar.subarray(start, start + size);
    off = start + Math.ceil(size / BLOCK) * BLOCK;
    if (type === 'L') {
      nextName = cstr(data); // GNU 긴 이름: 다음 항목의 이름
      continue;
    }
    if (type === 'x') {
      nextName = paxPath(data) ?? nextName; // PAX: 다음 항목의 이름
      continue;
    }
    if (type === 'g') continue;
    if (nextName) {
      name = nextName;
      nextName = null;
    }
    name = name.replace(/^\.\//, '');
    if ((type === '0' || type === '\0') && wanted.includes(name)) out.set(name, Buffer.from(data));
  }
  return out;
}
