# 데이터 라이선스

이 레포의 **코드**는 MIT입니다([LICENSE](LICENSE)). 아래 **데이터**는 MIT가 아니고, 출처마다 다른 조건을 따릅니다.

## 1. 나무위키에서 온 데이터: CC BY-NC-SA 2.0 KR

| 파일 | 항목 |
|---|---|
| `public/data/heroes.json` | `mu`, `sy` (상성·궁합 평가) |
| `public/data/maps.json` | `atk`, `def` (공격·수비 추천 픽과 메모) |
| `public/data/text/*.json` | 상대법·궁합 본문과 각주 전체 |
| `prototype/heroes.json`, `prototype/maps.json`, `tests/fixtures/snapshot-2026-12-08/heroes.json`, `maps.json` | 위와 같은 항목 |

- 원저작자: 나무위키 각 영웅·맵 문서의 기여자. 원문은 각 레코드의 `page` 주소입니다.
- 수집: [scarf005/owc](https://github.com/scarf005/owc)의 데이터 릴리스(`guide-data-*`). 지금 쓰는 릴리스는 `public/data/meta.json`의 `owc.tag`에 있습니다.
- 라이선스: [크리에이티브 커먼즈 저작자표시-비영리-동일조건변경허락 2.0 대한민국](https://creativecommons.org/licenses/by-nc-sa/2.0/kr/)
- 바꾼 점: 평가(매우 불리~매우 유리, 매우 나쁨~매우 좋음)를 0~4 숫자로 바꿔 영웅 순서대로 이어 붙였습니다. 본문 앞뒤 공백과 빈 각주 줄을 정리하고, 각주를 목록으로 나누고, 영웅마다 파일로 나눴습니다. 문장은 고치지 않았습니다.
- 이 데이터를 다시 쓰려면 같은 라이선스를 따라야 합니다. 출처를 밝히고, 영리 목적으로 쓰지 않고, 고친 것도 같은 조건으로 공개해야 합니다.
- 사이트는 바닥글에 출처와 라이선스를 적고, 펼친 본문마다 출처 문서와 라이선스를 한 줄로 붙입니다.

## 2. OW ATHENA에서 온 데이터

| 파일 | 항목 |
|---|---|
| `public/data/stats/*.json` | 티어별 시즌·맵 통계 (등급, Total, Meta score, Fit, 승률, 픽률, 밴률) |
| `public/data/heroes.json` | `en`, `sub` (영문 이름, 세부 역할) |
| `prototype/data/athena/*.csv`, `tests/fixtures/snapshot-2026-12-08/athena/*.csv` | 통계 표 스냅샷 |
| `prototype/heroes.json`, `prototype/maps.json`, `tests/fixtures/snapshot-2026-12-08/heroes.json`, `maps.json` | 통계 항목 (`tier`, `meta`, `win`, `pick`, `ban`, `st`) |

- 출처: [OW ATHENA](https://www.ow-athena.com). 한국 · 경쟁전 통계를 주 1회 수집합니다(프로토타입과 테스트 스냅샷은 2026-12-08 Americas).
- 이 레포는 이 데이터에 아무 라이선스도 주지 않습니다. 권리는 OW ATHENA와 각 권리자에게 있고, 이 사이트는 출처를 밝혀 비상업 참고용으로만 씁니다. 다른 곳에 쓰려면 OW ATHENA에 직접 확인하세요.
- 이 사이트가 계산한 값: 시즌 표 등급(Meta score 기준), 여러 티어를 골랐을 때의 평균과 그 등급. 등급은 OW ATHENA와 같은 z점수 기준으로 매깁니다.

## 3. owc

scarf005/owc의 코드(AGPL-3.0)는 가져오지 않았습니다. owc가 공개한 데이터 릴리스만 받아 씁니다. 나무위키에서 온 데이터는 1번, 릴리스에 든 영웅 초상화와 맵 이미지는 4번 조건을 따릅니다.

## 4. 블리자드 이미지: 영웅 초상화, 맵 이미지, 랭크 엠블럼

| 파일 | 내용 |
|---|---|
| `public/data/img/heroes/<영웅 id>.webp` | 영웅 초상화 54장 (256×256) |
| `public/data/img/maps/<맵 slug>.webp` | 맵 이미지 31장 (200×112~125) |
| `public/img/ranks/<티어>.png` | 랭크 엠블럼 8장, 브론즈~그랜드마스터 (80×80, 마스터 100×80, 그랜드마스터 118×80) |

- 권리자: Blizzard Entertainment, Inc. 이 레포는 이 이미지에 아무 라이선스도 주지 않습니다. MIT도, CC BY-NC-SA도 아닙니다.
- 영웅 초상화와 맵 이미지의 출처: scarf005/owc 데이터 릴리스(`guide-data-*`)의 `public/guide-images/`. 매주 갱신할 때 릴리스에서 꺼내 내용은 그대로 두고 파일 이름만 영웅 id · 맵 slug로 바꿔 둡니다.
- 랭크 엠블럼의 출처: Overwatch 공식 사이트의 경력 페이지가 쓰는 Blizzard 서버의 PNG(`https://static.playoverwatch.com/images/pages/career/icons/rank/Rank_<티어>Tier.<해시>.png`, 파일 이름은 `scripts/fetch-ranks.ts`). 2026-12-08에 `npm run ranks:fetch`로 한 번 받아 내용은 그대로 두고 파일 이름만 티어로 바꿨습니다. 주간 갱신에는 들지 않습니다.
- 네온 교차로(`neon-junction.webp`)만 예외입니다. 2026-12-06 릴리스에 3840×2077 JPG(1.9MB)로만 들어 있어서, 가운데를 16:10으로 잘라 다른 맵과 비슷한 200×125 WebP로 줄였습니다. 크기만 바꿨고 그림은 고치지 않았습니다. 주간 갱신은 owc 릴리스에서 쓸 수 있는 이미지를 얻지 못하면 커밋된 이미지를 그대로 쓰므로 이 파일이 남고, owc가 WebP를 내면 그것으로 바뀝니다.
- 쓰는 조건: Blizzard 법률 FAQ는 블리자드의 이미지 · 글 · 소리를 웹 페이지에 쓰는 것을 "일정한 한도 안에서" 허락합니다. 비상업 · 개인 용도일 것, 저작권 · 상표 고지를 지우지 말 것, 이미지를 고치지 말 것, Blizzard가 언제든 허락을 거둘 수 있다는 것이 그 한도입니다. 이 사이트는 광고 · 후원 없이 운영하고, 바닥글에 아래 고지를 둡니다.
- 고지: ©2016 Blizzard Entertainment, Inc. All rights reserved. Overwatch is a trademark or registered trademark of Blizzard Entertainment, Inc. in the U.S. and/or other countries.
- Blizzard가 허락을 거두거나 문제 삼으면 이미지를 지웁니다. 이미지가 없으면 사이트는 5번의 직접 그린 그림으로 보입니다.
- 로고는 쓰지 않습니다.
- 참고: [Blizzard 법률 FAQ](https://www.blizzard.com/legal/28d5ebbf-c245-4408-8ba9-043dd5f056bf/faq-prawny), [저작권 고지](https://www.blizzard.com/legal/5515ca11-1c96-42a0-b853-e7876a0d19bf/copyright-notices), [상표 사용 지침](https://www.blizzard.com/legal/38fd0408-8431-469a-99bc-2cd9eb9462c8)

## 5. 상표와 직접 그린 그림

- Overwatch와 영웅·맵 이름은 Blizzard Entertainment, Inc.의 상표입니다. 이 사이트는 Blizzard Entertainment와 관계가 없고, Blizzard가 만들거나 승인 · 후원한 것이 아닙니다.
- 직접 그린 SVG는 코드와 같이 MIT입니다: 아이콘(역할, 공격 · 수비, 밴, 별), '전체 유저' 티어 배지, 그리고 이미지가 없거나 받지 못할 때 대신 보이는 영웅 아바타(이름 첫 글자와 색), 맵 풍경 그림, 티어 배지(`src/ui/art.ts`, `index.html`). 맵 그림은 게임 화면을 옮긴 것이 아니라 맵 배경이 된 곳의 분위기를 도형으로 그린 것입니다.

## 6. 테스트용으로 만든 데이터

`tests/fixtures/owc-mini/*`는 owc 릴리스의 형식만 흉내 내 직접 쓴 데이터입니다. 코드와 같이 MIT입니다.
