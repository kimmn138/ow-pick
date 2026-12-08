import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { mapImageName, readOwcImages } from '../scripts/fetch-owc.ts';
import { fakeWebp, tarEntry } from './helpers.ts';

describe('owc 묶음의 영웅 초상화 · 맵 이미지', () => {
  const gz = gzipSync(
    Buffer.concat([
      tarEntry('./public/guide-images/', '', '5'),
      tarEntry('./public/guide-images/heroes/ana.webp', fakeWebp(256, 256, 1)),
      tarEntry('./public/guide-images/heroes/genji.webp', fakeWebp(4096, 256, 2)),
      tarEntry('./public/guide-images/heroes/notahero.webp', fakeWebp(256, 256, 3)),
      tarEntry('./public/guide-images/maps/리알토.webp', fakeWebp(200, 125, 4)),
      tarEntry('./public/guide-images/maps/네온-교차로.jpg', Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(700)])),
      tarEntry('./public/guide-images/maps/눔바니.webp', fakeWebp(200, 125, 5)),
      Buffer.alloc(1024),
    ]),
  );

  it('영웅 id와 맵의 image로 찾고, 없거나 WebP가 아니거나 상한을 넘는 것은 까닭과 함께 뺌', () => {
    const out = readOwcImages(
      gz,
      [{ id: 'ana' }, { id: 'genji' }, { id: 'mercy' }],
      [
        { id: '리알토', image: './guide-images/maps/리알토.webp' },
        { id: '네온-교차로', image: './guide-images/maps/네온-교차로.jpg' },
        { id: '눔바니' }, // image가 없으면 <맵 id>.webp
        { id: '이상한-맵', image: '../../../etc/passwd' },
      ],
    );
    expect(Object.keys(out.heroes)).toEqual(['ana']);
    expect(out.heroes.ana.equals(fakeWebp(256, 256, 1))).toBe(true);
    expect(Object.keys(out.maps)).toEqual(['리알토', '눔바니']);
    expect(out.skipped).toEqual({
      '영웅 genji': '크기가 4096×256 (상한 1024px) (public/guide-images/heroes/genji.webp)',
      '영웅 mercy': 'owc 묶음에 없음 (public/guide-images/heroes/mercy.webp)',
      '맵 네온-교차로': 'WebP 파일이 아님 (public/guide-images/maps/네온-교차로.jpg)',
      '맵 이상한-맵': 'image 값의 모양이 이상함 ("../../../etc/passwd")',
    });
  });

  it('mapImageName: ./guide-images/maps/ 바로 아래 파일만', () => {
    expect(mapImageName({ id: '리알토', image: './guide-images/maps/리알토.webp' })).toBe('public/guide-images/maps/리알토.webp');
    expect(mapImageName({ id: 'x', image: null })).toBe('public/guide-images/maps/x.webp');
    expect(mapImageName({ id: 'x', image: './guide-images/maps/a/b.webp' })).toBeNull();
    expect(mapImageName({ id: 'x', image: './guide-images/maps/..\\b.webp' })).toBeNull();
    expect(mapImageName({ id: 'x', image: '/guide-images/maps/b.webp' })).toBeNull();
    expect(mapImageName({ id: 'a/b' })).toBeNull();
  });
});
