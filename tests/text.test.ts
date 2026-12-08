import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseBody } from '../src/core/text.ts';
import type { HeroText } from '../src/types.ts';
import { entryHTML, pairHTML } from '../src/ui/body.ts';
import { readJson } from './helpers.ts';

describe('parseBody', () => {
  it('문단은 \\n으로, 각주 표시는 번호(0부터)로 나눔', () => {
    const r = parseBody({ b: '첫 문단{{fn:0}} 이어서.\n둘째{{fn:1}}', n: ['각주 1', '각주 2'] });
    expect(r.paras).toEqual([['첫 문단', 0, ' 이어서.'], ['둘째', 1]]);
    expect(r.notes).toEqual(['각주 1', '각주 2']);
  });

  it('빈 문단과 각주 목록에 없는 번호는 버림', () => {
    expect(parseBody({ b: '가\n\n  \n나{{fn:3}}' }).paras).toEqual([['가'], ['나']]);
  });
});

describe('entryHTML', () => {
  it('각주 표시는 [n], 각주 목록은 같은 순서의 <ol>', () => {
    const h = entryHTML({ b: 'A{{fn:0}}B{{fn:1}}', n: ['x', 'y'] });
    expect(h).toBe('<p>A<sup class="fnr">[1]</sup>B<sup class="fnr">[2]</sup></p><ol class="fns"><li>x</li><li>y</li></ol>');
  });

  it('본문과 각주에 태그가 있어도 글자로 보임', () => {
    const h = entryHTML({ b: '<script>alert(1)</script> & "x"{{fn:0}}', n: ['<img src=x onerror=alert(1)>'] });
    expect(h).not.toMatch(/<script|<img/);
    expect(h).toContain('&lt;script&gt;alert(1)&lt;/script&gt; &amp; &quot;x&quot;');
    expect(h).toContain('<li>&lt;img src=x onerror=alert(1)&gt;</li>');
  });

  it('각주 없는 본문은 목록 없음', () => {
    expect(entryHTML({ b: '본문' })).toBe('<p>본문</p>');
  });
});

describe('pairHTML', () => {
  const doc = (name: string, b?: string) => ({ name, page: `https://namu.wiki/w/${name}`, entry: b ? { b } : undefined });

  it('두 문서의 본문과 출처 줄 (CC BY-NC-SA 2.0 KR)', () => {
    const h = pairHTML([doc('캐서디', '가'), doc('트레이서', '나')]);
    expect(h).toContain('<h4>캐서디 문서</h4><p>가</p><h4>트레이서 문서</h4><p>나</p>');
    expect(h).toContain('출처: 나무위키 <a href="https://namu.wiki/w/캐서디">캐서디</a> · <a href="https://namu.wiki/w/트레이서">트레이서</a> 문서');
    expect(h).toContain('<a href="https://creativecommons.org/licenses/by-nc-sa/2.0/kr/">CC BY-NC-SA 2.0 KR</a>');
  });

  it('한쪽에만 본문이 있으면 다른 쪽은 "이 문서에는 본문이 없어요."', () => {
    const h = pairHTML([doc('캐서디'), doc('트레이서', '나')]);
    expect(h).toContain('<h4>캐서디 문서</h4><p class="fine">이 문서에는 본문이 없어요.</p>');
  });

  it('둘 다 없으면 "나무위키에 이 조합의 본문이 없어요."만', () => {
    expect(pairHTML([doc('캐서디'), doc('트레이서')])).toBe('<p class="fine">나무위키에 이 조합의 본문이 없어요.</p>');
  });

  it('미러전은 문서 하나', () => {
    const h = pairHTML([doc('파라', '미러')]);
    expect(h.match(/<h4>/g)).toHaveLength(1);
    expect(h).toContain('출처: 나무위키 <a href="https://namu.wiki/w/파라">파라</a> 문서');
  });
});

describe('실제 본문 파일 (public/data/text)', () => {
  it('각주가 있는 본문 전부: 표시된 [n] 개수와 각주 목록 수가 같음', () => {
    const dir = path.join(import.meta.dirname, '..', 'public', 'data', 'text');
    let checked = 0;
    for (const id of ['ana', 'ashe', 'cassidy', 'genji', 'reinhardt', 'zenyatta']) {
      const t = readJson<HeroText>(dir, `${id}.json`);
      for (const e of [...Object.values(t.mu), ...Object.values(t.sy)]) {
        if (!e.n) continue;
        const h = entryHTML(e);
        const marks = new Set(h.match(/<sup class="fnr">\[\d+\]<\/sup>/g));
        expect(marks.size).toBe(e.n.length);
        expect(h.match(/<li>/g)).toHaveLength(e.n.length);
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});
