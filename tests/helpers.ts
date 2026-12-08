// 테스트 공용 도우미
import { readFileSync } from 'node:fs';
import path from 'node:path';

export const FIXTURES = path.join(import.meta.dirname, 'fixtures');
/** 프로토타입 heroes.json·maps.json 사본과 OW ATHENA CSV (2026-12-08 수집, Americas · 전체 유저) */
export const SNAPSHOT = path.join(FIXTURES, 'snapshot-2026-12-08');

export const readJson = <T>(...parts: string[]): T => JSON.parse(readFileSync(path.join(...parts), 'utf8')) as T;
