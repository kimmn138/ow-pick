// 예의 바른 HTTP 요청: 같은 호스트에 보내는 요청 사이에 간격을 두고, UA에 레포 주소를 넣고,
// 429·5xx·네트워크 오류만 몇 번 다시 시도합니다(Retry-After를 따름). 403·404 등은 바로 실패합니다.
import { UA } from '../config.ts';

export interface GetOptions {
  accept?: string;
  headers?: Record<string, string>;
  /** 같은 호스트에 보내는 요청 사이 최소 간격(ms). 0~1초 무작위를 더함. 0이면 간격 없음 */
  gapMs?: number;
  retries?: number;
  timeoutMs?: number;
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
const lastAt = new Map<string, number>();

/** Retry-After 헤더(초 또는 HTTP 날짜) → ms */
function retryAfterMs(v: string | null): number | null {
  if (!v) return null;
  const sec = Number(v);
  if (Number.isFinite(sec) && sec >= 0) return sec * 1000;
  const at = Date.parse(v);
  return Number.isNaN(at) ? null : Math.max(0, at - Date.now());
}

export class HttpError extends Error {
  readonly status: number;
  constructor(url: string, status: number) {
    super(`GET ${url} → ${status}`);
    this.status = status;
  }
}

async function get(url: string, opts: GetOptions): Promise<Response> {
  const { accept = '*/*', headers = {}, gapMs = 0, retries = 2, timeoutMs = 30_000 } = opts;
  const host = new URL(url).host;
  for (let attempt = 0; ; attempt++) {
    if (gapMs > 0) {
      const wait = (lastAt.get(host) ?? 0) + gapMs + Math.random() * 1000 - Date.now();
      if (wait > 0) await sleep(wait);
    }
    lastAt.set(host, Date.now());
    let res: Response;
    try {
      res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept, ...headers }, signal: AbortSignal.timeout(timeoutMs) });
    } catch (err) {
      if (attempt < retries) {
        await sleep(10_000 * (attempt + 1));
        continue;
      }
      throw new Error(`GET ${url} 실패: ${(err as Error).message}`, { cause: err });
    }
    if (res.ok) return res;
    if (attempt < retries && (res.status === 429 || res.status >= 500)) {
      await res.body?.cancel();
      await sleep(Math.min(retryAfterMs(res.headers.get('retry-after')) ?? 15_000 * (attempt + 1), 120_000));
      continue;
    }
    await res.body?.cancel();
    throw new HttpError(url, res.status);
  }
}

export async function getText(url: string, opts: GetOptions = {}): Promise<string> {
  return (await get(url, opts)).text();
}

export async function getJson<T>(url: string, opts: GetOptions = {}): Promise<T> {
  const text = await getText(url, { accept: 'application/json', ...opts });
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(`GET ${url}: JSON이 아님 (${text.slice(0, 80)}…)`);
  }
}

export async function getBytes(url: string, opts: GetOptions = {}): Promise<Buffer> {
  return Buffer.from(await (await get(url, opts)).arrayBuffer());
}
