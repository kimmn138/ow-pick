# 오버워치 픽 추천기 (ow-pick)

맵, 내 역할, 우리 팀과 상대 팀 영웅을 넣으면 지금 고를 영웅을 점수 순으로 추천하고, 게임 플랜과 상대별 상성·상대법을 보여 주는 사이트입니다.

- 주소: https://kimmn138.github.io/ow-pick/
- 점수: 상성 40 · 메타 25 · 맵 20 · 시너지 15의 가중 평균 (가중치는 화면에서 조절)
- **시작 픽**: 상대 팀 칸이 비어 있으면 맵과 우리 팀만으로 추천합니다. 상성은 이 맵(맵을 고르지 않으면 시즌)에서 자주 나오는 영웅을 픽률만큼 섞은 상대를 가정해 예상합니다. 상대를 한 명이라도 넣으면 상대 기준 추천으로 바뀝니다.
- **2·3인큐 조합**: 우리 팀 아래 "파티"에서 같이 큐를 돌리는 아군을 고르면(최대 2명), 나와 파티원이 함께 바꿀 영웅 조합을 점수 순으로 보여 줍니다. 조합 점수는 각자 점수의 평균이고, 파티원끼리의 시너지도 들어갑니다. "적용"을 누르면 파티원 슬롯과 내 픽에 넣습니다.
- 통계: OW ATHENA **한국 · 경쟁전**. 티어는 화면에서 고르고, 여러 개를 고르면 평균을 냅니다.
- 상성·궁합·맵 추천 픽·상대법 본문: 나무위키 (scarf005/owc 데이터 릴리스로 수집)

화면 맨 위 출처 줄과 바닥글에 지금 쓰는 데이터의 시즌, 지역, 티어, 수집일이 나옵니다.

## 로컬에서 보기

Node.js 24 이상이 필요합니다.

```sh
npm ci
npm run dev
```

http://localhost:5173/ow-pick/ 을 엽니다. 코드를 고치면 바로 반영됩니다.

배포될 결과물 그대로 보려면:

```sh
npm run build
npm run preview
```

http://localhost:4173/ow-pick/ 을 엽니다. `dist/index.html`을 더블클릭해서 `file://`로 열면 데이터를 받지 못해 화면이 뜨지 않습니다.

데이터(`public/data/`)는 레포에 커밋돼 있어서 따로 받을 필요가 없습니다.

## GitHub Pages 설정

처음 한 번만 하면 됩니다.

1. GitHub 레포의 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
2. `main`에 push하면 **배포** 워크플로(`.github/workflows/deploy.yml`)가 돕니다. 타입 검사, 테스트, 데이터 검증, 빌드를 거쳐 Pages에 올립니다. Actions 탭에서 **배포 → Run workflow**로 직접 돌릴 수도 있습니다.
3. 첫 배포가 끝나면 https://kimmn138.github.io/ow-pick/ 에서 열립니다.

알아 둘 것:

- **데이터 갱신** 워크플로(`.github/workflows/update-data.yml`)는 매주 월요일 12:17(한국 시간)에 돌고, 바뀐 데이터를 `main`에 직접 커밋합니다. `main`에 보호 규칙(PR 필수 등)을 켜면 이 커밋이 막힙니다.
- 예약 실행은 GitHub 사정으로 몇십 분 늦을 수 있습니다.
- 갱신이나 검증이 실패하면 그 주는 데이터를 바꾸지 않고 이전 데이터가 그대로 남습니다. 실패하면 GitHub가 메일을 보내고, 실행 요약에 어느 티어·맵·영웅이 문제인지 나옵니다.
- 페이지에는 `noindex`가 있어 검색 엔진에는 나오지 않지만, 주소를 아는 사람은 누구나 열 수 있습니다.

## 데이터 갱신

### 자동 (매주)

데이터 갱신 워크플로가 하는 일:

1. owc의 최신 `guide-data-*` 릴리스를 받습니다.
2. OW ATHENA에서 시즌 정보(HTML 1쪽)와 티어 9개 × (맵 31개 + 시즌 표) = 288건의 통계를 받습니다. 요청 사이에 3~4초를 두고, User-Agent에 이 레포 주소를 넣습니다. 약 17분 걸립니다. 막혀 있는 `/data/` 경로는 쓰지 않습니다.
3. 사이트용 JSON으로 바꾸고 검증합니다. **하나라도 실패하면 아무것도 바꾸지 않습니다.**
4. 바뀐 것이 있으면 `main`에 커밋하고 배포 워크플로를 부릅니다.

### 직접 돌리기

```sh
npm run data:update                  # owc + ATHENA 모두 새로 받기 (약 17분)
npm run data:update -- --athena=keep # ATHENA 통계는 커밋된 것을 그대로 두고 owc만 갱신
npm run validate:data                # 커밋된 public/data만 검증
```

- 받은 원본은 `.cache/`에 남습니다(커밋하지 않음). 같은 날(한국 시간) 다시 돌리면 이미 받은 ATHENA 응답은 다시 요청하지 않습니다.
- 검증이 통과하면 `public/data/`를 바꾸고, 실패하면 이유를 출력하고 그대로 둡니다. 바뀐 데이터는 직접 커밋합니다.
- Actions 탭의 **데이터 갱신 → Run workflow**에서 `athena`를 `fetch` 또는 `keep`으로 골라 돌릴 수도 있습니다. ATHENA 요청은 주 1회 원칙을 지켜 주세요.

### 검증하는 것

- 영웅 54명, 맵 31개 (`scripts/config.ts`의 `expectedHeroes`, `expectedMaps`)
- 통계 기준이 한국 · 경쟁전이고 티어 9개가 모두 있는지, 값이 0~100이고 등급이 OPS·S·A·B·C·D인지
- 맵마다 `Total ≈ 0.8 × Meta + b × Fit + c`가 맞는지: 최소제곱으로 구한 Meta 계수가 0.8 ± 0.01이고, 계수를 0.8로 두고 b·c를 가장 큰 잔차가 가장 작게 골랐을 때 잔차가 모두 0.1 이하
- 맵 표에 빠진 영웅은 표 하나에 3명까지만 허용 (표본이 적은 티어에서 생김. 그 영웅은 그 맵 통계 없이 계산)
- 본문 각주 번호가 맞는지, 평가·본문 수가 이전보다 10% 넘게 줄지 않았는지

### 새 영웅이나 새 맵이 나왔을 때

검증이 "영웅 55명 (기대 54명)"처럼 실패합니다. `scripts/config.ts`를 고칩니다.

- `expectedHeroes`, `expectedMaps`: 새 개수로.
- 새 맵: `MAP_SLUG`에 `'owc 맵 id': 'ATHENA 맵 slug'`를 추가합니다. owc id는 나무위키 맵 이름(띄어쓰기는 `-`), slug는 ATHENA 맵 페이지 주소의 마지막 부분입니다.
- 새 영웅: 영문 이름을 소문자로 바꾸고 띄어쓰기를 `-`로 바꾼 것이 owc id와 다르면 `NAME2ID`에, ATHENA의 `heroSlug`가 owc id와 다르면 `ATHENA_SLUG_FIX`에 추가합니다.

고친 뒤 `npm run data:update`로 확인하고, 데이터와 함께 커밋합니다.

## 테스트

```sh
npm run typecheck
npm test
```

- `tests/score.test.ts`: 고정 스냅샷(2026-12-08, Americas · 전체 유저)으로 예시 조합(남극 반도 · 공격 · 딜러)이 1위 캐서디 74, 2위 시온 71, 3위 리퍼 68인지 확인합니다. 사이트는 한국 통계를 쓰므로 같은 조합이라도 점수가 다르게 나옵니다. 시작 픽의 예상 상대와 예상 상성도 여기서 확인합니다.
- `tests/party.test.ts`: 2·3인큐 조합이 모든 조합을 하나씩 계산한 결과와 같은지, 후보 규칙과 기준선
- `tests/validate.test.ts`: 위 검증 규칙
- `tests/stats.test.ts`: 티어 선택 규칙, 여러 티어 평균과 등급(OW ATHENA와 같은 z점수 기준)
- `tests/text.test.ts`: 본문 문단·각주, 태그 이스케이프
- 그 밖에 owc·ATHENA 변환, tar 읽기, 저장 상태 정리

## 폴더

```
index.html, src/        사이트 (Vite + TypeScript, 프레임워크 없음)
  core/                 점수 계산, 파티 조합, 상태, 티어 통계 (DOM 없음)
  ui/                   화면 조각
  data/                 데이터 받기
public/data/            사이트가 읽는 데이터 (갱신 워크플로가 커밋)
  meta.json             출처 기준 (owc 태그, 시즌, 지역, 수집일, 개수)
  heroes.json, maps.json  영웅·맵, 상성·궁합 등급, 맵 추천 픽
  stats/<티어>.json      OW ATHENA 통계 (티어 9개)
  text/<영웅>.json       나무위키 상대법·궁합 본문 (첫 화면 뒤에 필요한 것만 받음)
scripts/                데이터 수집 → 변환 → 검증
tests/                  테스트와 고정 스냅샷
prototype/              처음 만든 프로토타입 (점수 공식과 화면의 기준)
docs/PLAN.md            설계와 결정 기록
```

## 라이선스와 출처

- **코드**: MIT ([LICENSE](LICENSE))
- **데이터**: 출처마다 다릅니다 ([LICENSE-DATA.md](LICENSE-DATA.md)). 나무위키에서 온 것은 CC BY-NC-SA 2.0 KR, OW ATHENA 통계는 출처 표기와 비상업 참고용입니다.
- 비상업 사이트입니다. 광고나 후원 링크를 넣지 않습니다.
- 블리자드 공식 이미지와 로고, 영웅 초상화, 랭크 엠블럼은 쓰지 않습니다. 아이콘은 직접 그린 SVG입니다.
- owc는 코드(AGPL)를 가져오지 않고 데이터 릴리스만 씁니다.
- 글꼴: Black Han Sans(Google Fonts), Pretendard(jsDelivr). 둘 다 SIL Open Font License이고 CDN에서 불러옵니다.

고마운 곳: 나무위키 각 영웅·맵 문서 기여자, [scarf005/owc](https://github.com/scarf005/owc), [OW ATHENA](https://www.ow-athena.com).
