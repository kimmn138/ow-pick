// 파일 읽기·쓰기. JSON은 git diff가 영웅·맵 단위로 보이도록 레코드마다 줄을 나눠 쓰고, 줄바꿈은 항상 LF입니다.
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/**
 * JSON 문자열. 깊이가 breakDepth보다 얕은 객체는 항목마다 줄을 나누고, 그보다 깊은 값은 한 줄로 씁니다.
 * 배열은 맨 바깥(깊이 0)일 때만 줄을 나눕니다. 예: breakDepth 1 → 바깥 배열의 레코드마다 한 줄
 */
export function toLines(v: unknown, breakDepth: number, depth = 0): string {
  if (depth >= breakDepth || v === null || typeof v !== 'object') return JSON.stringify(v);
  if (Array.isArray(v)) {
    if (depth > 0) return JSON.stringify(v);
    return `[\n${v.map(x => toLines(x, breakDepth, depth + 1)).join(',\n')}\n]`;
  }
  const entries = Object.entries(v).filter(([, x]) => x !== undefined);
  return `{\n${entries.map(([k, x]) => `${JSON.stringify(k)}:${toLines(x, breakDepth, depth + 1)}`).join(',\n')}\n}`;
}

/** 폴더를 만들고 LF로 씀. 끝에 줄바꿈 하나 */
export function writeText(file: string, text: string): void {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text.replace(/\r\n/g, '\n').replace(/\n*$/, '\n'), 'utf8');
}

export function readJsonFile<T>(file: string): T {
  return JSON.parse(readFileSync(file, 'utf8')) as T;
}

export const exists = existsSync;

/** dir 안에서 keep에 없는 .json 파일을 지움 (사라진 영웅·티어의 파일 정리) */
export function removeStaleJson(dir: string, keep: Set<string>): void {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir)) if (f.endsWith('.json') && !keep.has(f)) rmSync(path.join(dir, f));
}

/** 한국 시간 기준 오늘 날짜 'YYYY-MM-DD' */
export function todayKST(now = new Date()): string {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 10);
}
