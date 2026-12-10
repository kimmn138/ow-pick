# ow-pick 구현 계획

> **상태: 승인됨** · 2026-12-08 · ATHENA 공개 API 사용과 나머지 추천안을 승인받았습니다. 결정은 14장에 적었습니다.
> 2차 수정 내용: **지역은 한국(Korea)으로 고정**, **티어를 ATHENA처럼 고를 수 있게** (요청 반영).
> 3차 추가: **시작 픽**(상대를 모를 때 맵과 우리 팀만으로), **2·3인큐 조합 추천** (요청 반영, 15장).
> 4차 수정: **화면 개편**(맨 위 설정 줄, 우리 팀 줄 안의 내 카드, 오른쪽 운영법 패널, 직접 그린 영웅·맵·티어 그림)과 **역할을 바꿀 때 우리 팀이 겹치던 버그** (요청 반영, 16장).
> 5차 수정: **공식 이미지** — 영웅 초상화 54장과 맵 이미지 31장을 owc 데이터 릴리스에서 가져와 씀. "블리자드 공식 이미지는 쓰지 않음" 규칙을 이미지에 한해 바꿈. 티어 배지는 직접 그린 것 그대로 (요청 반영, 17장).
> 6차 수정: **랭크 엠블럼** — 티어 배지를 Overwatch 공식 사이트 경력 페이지의 랭크 엠블럼 8장(Blizzard 서버의 PNG)으로 바꿈. '전체 유저'와 못 받았을 때는 직접 그린 배지 (요청 반영, 18장).
> 7차 수정: **맵의 공수 구분** — 공수가 있는지를 나무위키 추천이 같은지가 아니라 맵 모드로 정함(호위 · 혼합만 공수가 있음). 호위 · 혼합 5곳에서 공수를 고를 수 없던 버그. 공수가 없는 맵은 나무위키 공격 · 수비 추천을 합쳐 씀 (요청 반영, 19장).
> 8차 추가: **작은 창** — 게임 위에 띄워 두고 키보드로 맵 · 영웅을 넣는 창(Chrome · Edge는 항상 위에 뜨는 문서 PiP 창, 다른 브라우저는 팝업). 이름 · 초성으로 찾고, 넣을 곳(상대 · 우리 · 밴)만 정하면 칸은 영웅 역할로 정함. 게임 화면은 읽지 않음 (요청 반영, 20장).
> 9차 추가: **파티원 혼자 바꿀 때** — 2·3인큐에서 나뿐 아니라 파티원마다 그 사람만 바꿀 때의 순위(지금 영웅보다 몇 점인지)를 추천 목록과 보드 파티 줄에 보여 줌 (요청 반영, 21장).
> 10차 추가: **예상 승률** — 두 팀 영웅의 OW ATHENA 승률에 상성 · 궁합을 작게 더한 추정치를 내 카드 · 추천 목록 · 파티 조합 · 운영법 패널 · 작은 창에 보여 줌. 점수와 따로 계산 (요청 반영, 22장). **작은 창 다듬기** — 전체 비우기 버튼, 영문 자판으로 쳐도 한글로 바꿔 찾기 (요청 반영, 23장).
> 11차 수정: **데이터 갱신 요일** — 매주 월요일에서 매주 목요일 12:17(한국 시간)로 바꿈. 시각과 하는 일은 그대로 (요청 반영, 9.2절).
> 12차 추가: **밴 추천** — 밴 단계(상대 팀을 넣기 전)에 밴하면 예상 승률(22장)이 가장 많이 오르는 영웅 3명을 경기 설정 줄과 작은 창 밴 줄에 보여 줌. 나는 내 카드의 영웅, 우리 팀은 넣은 그대로 두고 계산. 누르면 밴 (요청 반영, 24장).
> 13차 추가: **파티원 주력 영웅** — 파티원마다 주력 영웅(별)과 '주력 영웅만' 필터를 둠. 필터를 켠 파티원은 혼자 바꿀 때 순위와 파티 조합에서 주력 영웅(과 지금 영웅) 중에서만 추천. 별과 필터는 '혼자 바꿀 때'의 파티원 순위에 (요청 반영, 25장).
> 14차 추가: **경기 기록** — 경기가 끝나면 승리 · 패배 · 무승부를 눌러 그때의 맵 · 공수, 두 팀, 밴, 파티, 내 영웅과 예상 승률(22장)을 이 브라우저에 남기고, 역할 · 영웅 · 맵별 내 승률과 최근 경기를 보여 줌. 머리말의 '경기 기록' 창과 작은 창의 결과 버튼에서 기록하고, 되돌리기 · 내보내기 · 가져오기(JSON 파일)를 둠 (요청 반영, 26장). → **28장에서 삭제**
> 15차 추가: **휴대폰 빠른 입력** — 휴대폰을 게임 옆에 두고 쓰는 화면. 휴대폰 · 태블릿에서는 머리말의 '작은 창' 대신 '빠른 입력'으로 화면 전체에 열고, 역할별 초상화 판(이 맵에서 자주 나오는 영웅부터)을 눌러 넣거나(다시 누르면 뺌) 바꿈. 추천 5명은 화면 아래에 늘 보임. 주소 `#quick`, 휴대폰의 뒤로 가기로 닫힘, 열려 있는 동안 화면 켜 둠. PC 화면과는 이어지지 않음 (요청 반영, 27장).
> 16차 수정: **경기 기록 삭제** — 경기 기록(26장)을 모두 뺌: 머리말의 '경기 기록' 버튼과 기록 창, 작은 창 · 빠른 입력의 결과 버튼과 결과 명령, 경기 기록 되돌리기. 이미 브라우저에 저장된 기록은 지우지 않고 그대로 둠 (요청 반영, 28장).
> 표시: **[해석]** 말씀에 없어서 제가 정한 것 · **[변경]** 말씀이나 프로토타입과 달라지는 것 · **[질문]** 답이 필요했던 것 (14장에 결정 기록)

## 0. 요약

- **2차 수정의 핵심**: 한국 지역 통계와 티어별 통계는 ATHENA 페이지 HTML에 없습니다. ATHENA 화면도 지역·티어를 바꾸면 `/api/…`에서 받아 옵니다. 그래서 처음 정하신 **"공개 페이지 HTML만" 규칙을 "HTML 1쪽 + 페이지가 쓰는 공개 API"로 바꿔야** 합니다. `/api/`는 robots.txt가 막지 않고, 막혀 있는 `/data/`는 계속 쓰지 않습니다. 수집량은 주 289건(기존 32건)이고, 3~4초 간격으로 약 17분 걸립니다. **[질문 1]**
- 티어: 전체 유저 · 브론즈 · 실버 · 골드 · 플래티넘 · 에메랄드 · 다이아몬드 · 마스터 · 그랜드마스터+ 9개를 주마다 모두 받아 둡니다. 화면에서는 ATHENA처럼 여러 개를 고를 수 있고, 여러 개면 ATHENA와 같은 방식(단순 평균, 등급은 z점수로 다시 매김)으로 합칩니다.
- 프로토타입 `evalHero()`를 그대로 옮겨 스냅샷으로 돌리면 예시 조합이 **캐서디 74 · 시온 71 · 리퍼 68**입니다. 이 값을 단위 테스트로 고정합니다. 점수 코드는 바뀌지 않고, 고른 티어의 통계를 넣어 주기만 합니다.
- 결정 추천 (3장)
  1. 프런트엔드: **Vite + TypeScript, 프레임워크 없음** (말씀하신 안)
  2. 갱신: **Actions가 main에 데이터 커밋** (말씀하신 안). `GITHUB_TOKEN`으로 한 push는 배포를 실행시키지 않으므로, 갱신 워크플로가 커밋 뒤 배포를 직접 호출
  3. 통계: **ATHENA 한국 · 티어별을 공개 API로**
  4. 본문: **영웅별 파일 54개**, 필요할 때 받기
  5. 티어 선택: **ATHENA처럼 여러 개 선택**
  6. (추가) 데이터 파이프라인도 **TypeScript로 통일**

---

## 1. 요구사항 다시 정리

| # | 요구사항 (제 말로) | 메모 |
|---|---|---|
| R1 | 입력: 맵(선택 안 함 가능), 공수(공수 구분 있는 맵만), 내 역할, 우리 팀 4칸(탱1·딜2·힐2에서 내 역할 한 칸을 뺀 것), 상대 5칸(탱1·딜2·힐2), 밴 최대 6명, **티어** | 티어만 새로 추가 (R13) |
| R2 | 출력: 내 역할 영웅을 점수 순으로. 우리 팀과 밴은 빼고, 상대와 같은 영웅(미러)은 후보에 남김. 1위 카드, 순위 목록(8명 + 전체 보기), 주력 영웅(별) 필터 | 프로토타입과 같음 |
| R3 | 점수 = 상성 40 · 메타 25 · 맵 20 · 시너지 15의 가중 평균. 입력이 없는 항목은 빠지고 남은 가중치로 다시 나눔. 가중치는 슬라이더(0~100, 5 단위) | 6장. 메타·맵 항목에 쓰는 통계가 고른 티어의 것으로 바뀔 뿐 공식은 같음 |
| R4 | 운영법 패널: 점수 분해, 게임 플랜(노릴 대상 / 조심할 대상과 맡길 아군 / 함께 움직일 아군 / 호흡 주의 / 맵 성적 / 밴 주의), 상대별 상성·상대법, 아군 궁합, 맵·통계 표, 나무위키 맵 추천 픽과 메모 | 같음 |
| R5 | **바꿀 점 1** 상대법·궁합 본문을 OWC로 넘기지 않고 패널 안에서 펼쳐 읽기. `{{fn:N}}` → 각주 번호 `[N+1]`, `note`의 각 줄 → 각주 목록. 첫 화면은 등급 데이터로 그리고 본문은 나중에 받기 | 7.1장. **[해석]** 두 방향 본문(내 영웅 문서 + 상대 영웅 문서)을 함께 보여 줌. 점수도 두 문서 평가의 평균이라서 |
| R6 | **바꿀 점 2** 주 1회 Actions가 owc 최신 릴리스와 ATHENA 통계를 받아 JSON을 다시 만들고, 검증을 통과했을 때만 반영. 실패하면 이전 데이터를 그대로 둠 | 9장 |
| R7 | **바꿀 점 3** 통계 지역 | **2차: 한국(Korea)으로 고정**. 화면에 지역·시즌·티어·수집일 표시 |
| R8 | **바꿀 점 4** 테스트: 예시 조합 1~3위 74·71·68 점수 테스트, 데이터 검증 스크립트(영웅 54, 맵 31, 통계 검증식) | 10장. 검증은 9개 티어 모두에 적용 |
| R9 | 지킬 것: 블리자드 이미지·로고 없음(직접 그린 SVG 아이콘만. **17장에서 바뀜**: 영웅 초상화 · 맵 이미지는 씀, 로고 · 랭크 엠블럼은 여전히 안 씀), 광고·후원 없음, 하단 출처·라이선스 고지 유지, 스크래핑은 주 1회·요청 간격·UA에 레포 주소, UI 한국어 · 식별자 영어 · 주석과 README 한국어, LICENSE를 코드와 데이터로 나눔 | 11장. **[질문 1]** "HTML만" 규칙은 바뀌어야 함 |
| R10 | 진행: PLAN 승인 → 단계별 conventional commits → README에 로컬 미리보기와 GitHub Pages 설정 방법 | 12장 |
| R11 | 그 밖의 화면 구성, 문구, 점수 공식은 프로토타입과 같게 | 바뀌는 문구는 7.3장에 모두 나열 |
| R12 | **2차 추가** 우리끼리 쓰는 사이트라서 통계 지역은 한국 고정. 지역 선택 UI는 없음 | |
| R13 | **2차 추가** 티어에 따라 통계가 달라지므로 ATHENA처럼 티어를 고를 수 있게 | 7.2장. **[해석]** ATHENA처럼 여러 개 선택 가능 |

### 말씀과 달라지거나 제가 해석한 점

1. **[변경]** ATHENA 수집 경로: `/en` HTML 1쪽(시즌, 영문 이름)과 `/api/map-heroes`, `/api/hero-tier-season` 288건. 한국 · 티어별 통계를 받을 방법이 이것뿐입니다. **[질문 1]**
2. **[변경]** 데이터 파일 모양: 통계를 `heroes.json`, `maps.json`에서 떼어 `stats/<티어>.json` 9개로 나눕니다. 브라우저에서 고른 티어의 통계를 붙여 프로토타입과 같은 모양으로 되돌리므로 점수 코드는 그대로입니다.
3. **[변경]** 화면에 티어 선택 상자가 하나 생기고, 출처 기준 문구가 "Americas"에서 "한국 · 티어"로 바뀝니다. 바뀌는 문구는 7.3장에 모두 적었습니다.
4. **[해석]** 모드는 경쟁전으로 고정합니다. ATHENA의 빠른대전 선택은 넣지 않습니다.
5. **[해석]** 고른 티어는 localStorage에 저장합니다. 가중치처럼 "예시 조합"을 눌러도 유지됩니다. 기본값은 "전체 유저"입니다.
6. **[해석]** ATHENA의 랭크 엠블럼 이미지는 블리자드 이미지라서 쓰지 않습니다. 티어는 글자로만 표시합니다. (16장에서 직접 그린 배지를 붙였고, 17장에서도 엠블럼은 쓰지 않습니다)
7. **[해석]** 우리끼리 쓰는 사이트이므로 검색엔진에 노출되지 않게 `<meta name="robots" content="noindex">`를 넣습니다. GitHub Pages 사이트는 주소를 아는 사람이면 누구나 열 수 있습니다(무료·Pro 계정 기준, 접근 제한은 Enterprise만 가능). 그래서 출처 고지와 비상업 원칙은 그대로 지킵니다.
8. **[변경]** OWC로 넘기던 링크와 관련된 문구가 바뀝니다(7.3장).
9. **[해석]** "영웅 54명, 맵 31개" 검사는 설정값(`EXPECTED_HEROES`, `EXPECTED_MAPS`)으로 둡니다. 새 영웅이 나오면 검증이 실패해 갱신이 멈추고, 매핑과 기대값을 고친 뒤 다시 돌립니다. 의도된 안전장치입니다.
10. **[해석]** 검증은 전부 아니면 전무입니다. owc와 ATHENA 중 하나라도, 티어 하나라도 실패하면 모두 이전 데이터를 유지합니다.
11. **[변경]** 본문 JSON에서 `{{fn:N}}`을 `build_data.py`처럼 `[N+1]` 글자로 바꾸지 않고 그대로 둡니다. 화면에서 위첨자로 바꿉니다.
12. **[해석]** 점수 테스트는 매주 바뀌는 데이터가 아니라 고정 스냅샷(`tests/fixtures/snapshot-2026-12-08/`, 프로토타입 JSON 사본, Americas · 전체 유저)으로 돌립니다. 실제 사이트(한국)에서는 같은 예시 조합이라도 점수가 다르게 나옵니다.
13. **[해석]** 프로토타입 `<head>`의 `<meta name="claude:search">`는 일반 `<meta name="description">`으로 바꿉니다.

---

## 2. 조사 결과

조사하며 보낸 요청: ATHENA 9건(robots.txt, sitemap, 페이지 2개, JS 파일 5개), Blizzard 3건, GitHub API·릴리스 다운로드 몇 건. 모두 한 번씩 손으로 확인한 것입니다. 2차 수정 때는 이미 받아 둔 파일만 분석했고 새 요청은 보내지 않았습니다. ATHENA `/api/`는 아직 한 번도 호출하지 않았습니다.

### 2.1 프로토타입 재현

`prototype/index.html`의 점수 함수를 그대로 옮겨 `prototype/heroes.json`, `maps.json`으로 예시 조합(남극 반도, 딜러, 우리 라인하르트·정크랫·모이라·주노, 상대 정커퀸·트레이서·캐서디·키리코·아나, 밴 둠피스트·자리야)을 계산했습니다.

| 순위 | 영웅 | 점수 | total | 상성 | 메타 | 맵 | 시너지 |
|---|---|---|---|---|---|---|---|
| 1 | 캐서디 | **74** | 0.9692 | +0.833 | +0.767 | +1.471 | +1.000 |
| 2 | 시온 | **71** | 0.8512 | +1.500 | +0.233 | +0.964 | 0.000 |
| 3 | 리퍼 | **68** | 0.7268 | +0.833 | +1.083 | +0.613 | 0.000 |

4~8위: 토르비욘 65 · 솔저: 76 63 · 겐지 61 · 소전 60 · 시에라 57. 이것도 회귀 테스트에 넣습니다.

### 2.2 owc 데이터 릴리스

- 최신 태그는 `guide-data-2026-12-06`으로 프로토타입과 같습니다. 지금 보이는 릴리스는 11-08, 11-29, 12-06 세 개라서 주기가 일정하지 않고 오래된 태그는 사라질 수 있습니다. 그래서 항상 "가장 최신 `guide-data-YYYY-MM-DD`"를 고르고 태그를 `meta.json`에 기록합니다. 세 개 모두 일요일 15시 무렵(UTC)에 올라왔습니다.
- 에셋은 4.1MB입니다. `src/data/overwatch.json`(2.8MB), `src/data/guide.json`(1.5MB) 외에 **`public/guide-images/`에 영웅 54개·맵 31개 이미지**가 들어 있습니다. 두 JSON만 골라서 풉니다. (17장에서 이미지도 꺼내게 바꿈)
- 본문
  - 상성 평가 2,864개 중 본문이 있는 것 2,652개(그중 각주 있는 것 335개), 궁합 평가 2,816개 중 본문 1,827개(각주 155개).
  - 평문입니다. HTML이나 위키 문법이 없고, 줄바꿈이 있는 본문 160개는 문단으로 나눕니다. 길이 중앙값 281자, 최대 1,677자.
  - 각주가 있는 본문 490개 모두 `{{fn:N}}` 개수와 `note` 줄 수가 같고, N은 0부터 연속입니다. 이 성질을 검증 항목으로 씁니다.
- `build_data.py`를 이 릴리스와 스냅샷 CSV로 다시 돌리면 `heroes.json`, `maps.json`이 프로토타입과 **줄바꿈(CRLF)만 다르고 똑같습니다.** 변환이 결정적이라는 뜻입니다. Windows에서 Python으로 쓰면 CRLF가 되므로, 새 파이프라인은 `\n`을 고정하고 `.gitattributes`로 LF를 강제합니다.
- 본문 JSON 크기는 상대법 2.64MB + 궁합 1.30MB = **3.9MB**로, 말씀하신 "약 4MB"와 같습니다.

### 2.3 OW ATHENA 페이지 (HTML)

- robots.txt는 `Disallow: /data/` 하나뿐입니다. Next.js가 서버에서 그린 HTML이라 `/en`, `/en/map/<slug>`에 `table.rank-table` 54행이 그대로 들어 있습니다.
- **HTML에 들어 있는 지역은 요청한 곳의 위치로 정해집니다.** 이 PC에서 받으면 Korea, 프로토타입 스냅샷(아마 미국에서 수집)은 Americas였습니다. 페이지 URL은 지역·티어 파라미터를 받지 않고, 티어도 항상 "전체 유저"입니다. 사용자가 고른 지역·티어는 브라우저 sessionStorage에만 저장됩니다.
  - 같은 날 두 지역 차이 예: Korea 1위는 윈스턴 S 57.7, 둠피스트 밴률 60.1%. Americas 1위는 라인하르트 OPS 56.6, 둠피스트 밴률 34.6%.
- `/en` HTML에는 표 외에도 시즌 선택값(`S5_mid` / `S5 Mid`), 한글 이름→slug 표(`slugByName`), 한글→영문 이름 표(`nameEnByKo`), 맵 목록(`modeGroups`)이 들어 있습니다.
- sitemap의 맵은 33개입니다. owc 31개가 모두 있고, `hanaoka`, `throne-of-anubis`는 owc에 없어서 받지 않습니다.
- 검증식
  - Americas 스냅샷 31개 맵 모두 a = 0.798~0.801, **최대 잔차 0.094**(neon-junction).
  - 이 PC에서 받은 Korea 남극 반도도 a = 0.801, 최대 잔차 0.092로 지역과 상관없이 맞습니다.
  - 다만 Total · Meta · Fit이 소수 첫째 자리로 반올림돼 있어서, 반올림만으로도 잔차가 0.092 안팎까지 나올 수 있습니다. 0.1 기준은 여유가 작습니다. **[질문 6]**
- 약관 페이지는 없고 `/en/contact`만 있습니다.

### 2.4 OW ATHENA 티어와 API (2차 추가, 받아 둔 JS·HTML 분석)

- **티어 선택지**: 전체 유저(All) · 브론즈 · 실버 · 골드 · 플래티넘 · 에메랄드 · 다이아몬드 · 마스터 · 그랜드마스터+(Grandmaster). 모드는 경쟁전 / 빠른대전이고, 빠른대전은 티어 구분이 없습니다.
- **선택 규칙**: 여러 개를 고를 수 있습니다. "전체 유저"를 누르면 그것만 남고, 다른 티어는 켜고 끄는 방식이며, 다 끄면 "전체 유저"로 돌아갑니다. 표시 문구는 1개면 이름, 2개면 "A · B", 3개 이상이면 "n개 티어"입니다.
- **API** (화면이 지역·티어를 바꿀 때 부르는 것)
  - 맵별: `/api/map-heroes?region=Korea&tier=<T>&season=<S5_mid>&mode=competitive&map=<slug>` → `{ heroes: [...] }`
  - 시즌 전체: `/api/hero-tier-season?region=Korea&tier=<T>&season=<S5_mid>&mode=competitive` → `{ heroRank: [...] }` (`/api/home-summary`도 있음)
  - 티어를 여러 개 고르면 **티어마다 따로 받아 브라우저에서 합칩니다.** 서버에 "여러 티어" 요청은 없습니다.
- **합치는 방식**: 영웅마다 각 값을 **가중치 없는 단순 평균**(Total, Meta, Fit, 승률, 픽률, 밴률)으로 내고, 등급은 평균값으로 다시 매깁니다.
- **등급 규칙**: 사분위 범위(IQR)의 1.5배 밖 값을 뺀 평균·표준편차로 z점수를 구해 z ≥ 1 S, ≥ 0.5 A, ≥ −0.5 B, ≥ −1.5 C, 나머지 D, z ≥ 2면 OPS입니다. 맵 표는 Total, 시즌 표는 Meta score 기준입니다. 이 규칙을 직접 구현해 스냅샷 CSV의 배지 **1,728개 중 1,727개를 재현**했습니다. 다른 1개(왕의 길 아나)는 z가 거의 정확히 1인 경계값이라 서버의 반올림 전 값 차이로 보입니다.
- **응답 필드** (맵 페이지 HTML 안에 같은 모양의 데이터가 들어 있어 확인)
  - 맵별 영웅: `heroSlug`, `hero`(한글), `score`(= Total), `metaScore`, `fitScore`, `winRate`, `pickRate`, `adjPickRate`, `banRate`, `tierGrade`, `isOp`
  - 시즌 전체 영웅: `hero`(한글), `role`, `subrole`(한글), `metaScore`(소수 둘째 자리까지), `winRate`, `pickRate`, `adjPickRate`, `banRate`. slug와 등급은 없습니다.
- `heroSlug`는 owc id와 2개(`dmon`↔`d-mon`, `dva`↔`d-va`)만 다릅니다.
- 표의 "Pick Adj." 열에 실제로 보이는 값은 `adjPickRate`가 아니라 `pickRate`입니다(캐서디 35.0, `adjPickRate`는 38.5). 프로토타입과 같게 `pickRate`를 씁니다.
- 시즌 목록은 JS에 들어 있고 지금은 `S5_mid`(2026-11-04~)입니다. 새 시즌이 시작되면 바뀌므로 시즌 키는 매번 `/en` HTML에서 읽습니다.
- **0단계 확인 (승인 후 2026-12-08, 요청 3건)**: `map-heroes`(전체 유저 · 그랜드마스터, 남극 반도)와 `hero-tier-season`(전체 유저)을 한 번씩 불렀습니다.
  - 응답은 `{ map, mapMode, season, date, dateCode, heroes[54], seasons[11] }`와 `{ season, date, dateCode, heroRank[54], seasons[11] }`입니다. `date`(예: 2026-12-07)는 ATHENA 데이터 기준일이라 `meta.json`에 함께 기록합니다.
  - 그랜드마스터에서도 영웅 54명이 모두 있었고, 검증식은 전체 유저 a = 0.801 · 최대 잔차 0.092, 그랜드마스터 a = 0.800 · 최대 잔차 0.071로 맞았습니다.
  - `heroSlug`를 고친 id 집합이 owc와 같고, 시즌 표의 한글 이름도 모두 맵 응답의 slug로 찾아졌습니다.
  - 나머지 티어·맵은 첫 전체 수집에서 확인합니다.

### 2.5 Blizzard 공식 통계 (`/ko-kr/rates/`)

- robots.txt가 막지 않습니다. 데이터는 `<blz-data-table allrows="[…]">` 속성 안의 JSON입니다(영웅마다 `winrate`, `pickrate`, `banrate`).
- 필터: 역할, 입력(PC/콘솔), 모드(`rq` 0 빠른 대전 / 1 경쟁전), 등급(전체, 브론즈~그랜드마스터·챔피언), 맵(전체 + 31개), 지역(Americas · Asia · Europe). **Korea는 없습니다.** URL 쿼리가 서버 렌더링에 반영됩니다.
- 메타 점수, 맵 적합도(Fit), 티어가 없어서 점수 공식에 쓸 수 없습니다. 한국 고정으로 정해졌으니 이번에는 쓰지 않습니다.

### 2.6 GitHub Pages · Actions

- Pages는 gzip만 합니다(brotli를 요청해도 gzip). `Cache-Control: max-age=600`.
- `GITHUB_TOKEN`으로 push한 커밋은 `on: push` 워크플로를 실행시키지 않습니다(`workflow_dispatch`, `repository_dispatch`만 예외). 그래서 데이터 커밋 뒤 배포는 직접 호출해야 합니다.
- 공개 레포에서 60일간 활동이 없으면 예약(schedule) 워크플로가 자동으로 꺼집니다. 매주 데이터 커밋이 생기면 저절로 해결됩니다.
- 2026-12-08 기준 최신 버전: Vite 8.4(Node ^20.19 또는 22.12 이상), Vitest 5.1, TypeScript 7.0, `actions/checkout@v7`, `setup-node@v7`, `configure-pages@v6`, `upload-pages-artifact@v5`, `deploy-pages@v5`. 이 PC의 Node는 24.14입니다.

---

## 3. 결정할 것: 비교와 추천

### 3.1 프런트엔드

| 안 | 장점 | 단점 |
|---|---|---|
| **A. Vite + TS, 프레임워크 없음 (말씀하신 안)** | 프로토타입의 템플릿 문자열과 문구를 거의 그대로 옮길 수 있어 화면·문구를 똑같이 지키기 쉬움. 런타임 의존성 0. Vitest와 도구를 공유. `base: '/ow-pick/'`와 해시 파일명 처리 | 상태가 바뀌면 직접 다시 그려야 함(프로토타입처럼 전체 다시 그리기). 펼친 행 같은 UI 상태를 따로 기억해야 함 |
| B. 빌드 없는 ES 모듈 + JSDoc 타입 | 빌드 단계가 없음 | 타입 검사가 약함. 캐시 무효화와 테스트 구성을 직접 해야 함 |
| C. Vite + lit-html(템플릿만) | 자동 이스케이프, 바뀐 부분만 갱신해서 펼침·포커스가 유지됨 | 템플릿을 모두 다시 써야 함. 의존성 1개 |
| D. Preact, Svelte 등 | 컴포넌트와 상태 관리가 편함 | 다시 쓰는 범위가 커서 화면·문구가 어긋날 위험. 화면이 하나뿐이라 얻는 게 적음 |

**추천: A.** 보완할 점 세 가지:
1. `core/`(DOM 없는 순수 로직)와 `ui/`(innerHTML 렌더)를 나눠서 점수 테스트를 DOM 없이 돌립니다.
2. 외부 텍스트(본문, 각주, 이름)는 모두 `esc()`를 거친 뒤 각주 표시만 마크업으로 바꿉니다. 테스트로 고정합니다.
3. 펼친 행은 `Set`으로 기억해서, 다시 그려도 펼친 상태가 유지되게 합니다.

### 3.2 갱신 방식

| 안 | 장점 | 단점 |
|---|---|---|
| **A. Actions가 main에 데이터 커밋 → 배포 (말씀하신 안)** | 데이터 변화가 git diff로 남아서 점수가 왜 바뀌었는지 추적하고 되돌리기 쉬움. 로컬 미리보기도 같은 데이터. 수집은 갱신 때 한 번뿐. 검증 실패 = 커밋 안 함이라 이전 데이터가 저절로 유지됨. 매주 커밋이 60일 비활성 문제도 막음 | 봇 커밋이 주 1개씩 쌓임(티어별 통계 9개, 약 770KB가 매주 바뀜. git이 차이만 저장해서 1년에 수십 MB 이내 예상). `GITHUB_TOKEN` push로는 배포가 실행되지 않아 `workflow_call`로 호출해야 함. main에 보호 규칙을 켜면 push가 막힘 |
| B. 커밋 없이 배포할 때마다 데이터 생성 | 히스토리가 깨끗함 | 코드를 push할 때마다 289건을 수집하게 되어 "주 1회" 규칙과 충돌(캐시를 따로 둬야 함). 외부 사이트 장애가 곧 배포 실패. 실패했을 때 돌아갈 이전 데이터를 따로 보관해야 함(아티팩트 90일, 캐시는 7일 안 쓰면 삭제). 데이터 히스토리 없음. 60일 비활성 시 예약이 꺼짐 |
| C. 데이터 전용 브랜치(`data`)에 커밋 | main 히스토리가 깨끗하고 데이터 히스토리도 남음 | 배포와 로컬에서 브랜치 두 개를 합쳐야 함. `GITHUB_TOKEN` 제약은 A와 같음 |
| D. 봇이 PR을 열고 사람이 병합 | 매주 사람이 검토 | 매주 손이 감. `GITHUB_TOKEN`으로 연 PR에서는 CI가 돌지 않아 PAT나 GitHub App이 필요 |

**추천: A.** 바뀐 게 있을 때만 커밋하고, 같은 실행 안에서 `deploy.yml`을 `workflow_call`로 불러 새 커밋 SHA를 배포합니다. owc 원본(4.3MB)은 커밋하지 않고 태그만 기록합니다. 티어별 통계 JSON이 곧 수집 스냅샷이므로 별도 원본 CSV는 두지 않습니다. `meta.json`의 수집일이 매주 바뀌므로 사실상 매주 커밋이 하나 생깁니다.

### 3.3 통계 소스와 수집 경로 (2차 수정)

| 안 | 한국 | 티어별 | 자동 | 비고 |
|---|---|---|---|---|
| A. ATHENA HTML만 (처음 규칙) | GitHub 러너에서는 ✕(Americas가 옴), 이 PC에서 수동 실행하면 ○ | ✕ (전체 유저만) | 한국을 원하면 ✕ | 요청 R13을 만족 못 함 |
| **B. ATHENA `/en` HTML 1쪽 + 공개 API 288건** | ○ (`region=Korea`를 직접 지정) | ○ (9개) | ○ | `/api/`는 robots.txt가 허용. 처음 규칙을 바꿔야 함. 공개 문서가 없는 API라 바뀔 수 있음(검증이 반영을 막음) |
| C. 헤드리스 브라우저로 ATHENA를 띄우고 드롭다운을 조작 | ○ | ○ | ○ | 결국 같은 `/api/`를 부르면서 페이지·스크립트·이미지까지 받아서 부하가 더 크고 잘 깨짐 |
| D. Blizzard 공식 | ✕ (Asia까지) | ○ | ○ | 메타·Fit이 없어 점수 공식에 못 씀 |

**추천: B.** 요청은 순차로 보내고, 3초 + 0~1초 무작위 간격, UA에 레포 주소, 주 1회로 약 17분 걸립니다. 운영자에게 `/en/contact`로 사용 사실을 알리는 것을 권합니다. **[질문 1]**

### 3.4 본문 데이터 로딩

2026-12-06 데이터로 잰 크기입니다(Pages는 gzip으로 보냄).

| 안 | 첫 본문까지 받는 양 (gzip) | 전체 (gzip) | 복잡도 |
|---|---|---|---|
| A. 한 파일, 첫 화면 뒤 백그라운드로 | 1.2MB를 다 받아야 함 | 1.2MB. 데이터가 바뀌면 통째로 다시 | 낮음 |
| **B. 영웅별 파일 54개(그 영웅 문서의 상대법 + 궁합), 필요할 때** | 1~2개. 파일당 중앙값 25KB (7~42KB) | 쓰는 만큼. 보통 50~250KB | 중간 |
| C. 영웅별 양방향(그 영웅이 주어이거나 대상인 것 전부) | 1개. 중앙값 48KB (최대 80KB) | 같은 본문이 두 번 들어가 총량이 B의 2배 | 중간 |
| D. 직접 압축(.br) + 브라우저에서 풀기 | 한 파일 823KB | | 높음. Pages가 이미 gzip이라 줄어드는 건 3분의 1뿐 |

**추천: B.** 첫 렌더가 끝나고 브라우저가 한가할 때 1위(포커스) 영웅 파일을 미리 받고, "상대법 읽기"를 누르면 상대 영웅 파일도 받습니다. 같은 조합에서는 상대·아군 파일을 다시 씁니다. URL에 `?v=<owc 태그>`를 붙여 본문이 바뀔 때만 캐시가 무효화되게 합니다.

### 3.5 (추가) 데이터 파이프라인 언어

| 안 | 장점 | 단점 |
|---|---|---|
| **A. TypeScript (Node 24에서 `.ts`를 그대로 실행)** | 사이트와 타입·함수(`Hero`, 등급 계산 등)를 공유해서 생성 데이터와 사이트가 어긋나면 타입 오류가 남. 테스트 도구 하나(Vitest), CI 런타임 하나. Windows에서도 `npm run` 하나로 돎 | `build_data.py`와 `check_athena.py`를 옮겨 써야 함(약 150줄). 최소제곱은 numpy 대신 2×2 정규방정식으로 구현(numpy와 소수 넷째 자리까지 같은 결과 확인함) |
| B. Python 유지 | 기존 스크립트를 그대로 씀 | CI에 Python과 numpy가 추가됨. 타입·등급 계산을 사이트와 공유할 수 없음. 테스트 도구가 둘 |

**추천: A.** 옮긴 뒤 owc 2026-12-06과 스냅샷 CSV로 만든 결과가 프로토타입 JSON과 **값이 같은지** 확인합니다. 바이트 비교는 하지 않습니다(Python은 `58.0`, JS는 `58`로 씀).

### 3.6 (2차 추가) 티어 선택 방식

| 안 | 장점 | 단점 |
|---|---|---|
| **A. ATHENA처럼 여러 개 선택, 고른 티어를 평균** | ATHENA에서 같은 티어를 골랐을 때와 같은 수치·등급. 파티원 티어가 섞였을 때 유용 | 메뉴가 조금 복잡함. 여러 개 고르면 파일도 여러 개 받음(티어당 gzip 약 20KB) |
| B. 하나만 선택 | 단순 | "ATHENA처럼"과 다름 |

**추천: A.** 평균과 등급 계산은 2.4장에서 확인한 ATHENA 방식과 같게 구현합니다.

---

## 4. 구조

### 4.1 폴더 구조

```
ow-pick/
├─ index.html                  Vite 진입점. 프로토타입 마크업 그대로(+ 티어 선택 상자), <style>은 src/styles.css로
├─ src/                        사이트 (브라우저)
│  ├─ main.ts                  boot(): 데이터 로딩 → 상태 복원 → 첫 렌더 → 이벤트 연결
│  ├─ app.ts                   상태 S, 되돌리기 기록, mutate(), render(), 이벤트 위임
│  ├─ types.ts                 공용 타입 (사이트와 파이프라인이 같이 씀)
│  ├─ core/                    DOM 없는 순수 로직 (단위 테스트 대상)
│  │  ├─ score.ts              indexData, rate, pairVal, evalHero, computeRanking, weakList
│  │  ├─ stats.ts              RANK_TIERS, toggleTier, tierLabel, gradeByZ, mergeTiers, withStats
│  │  ├─ reasons.ts            reasons(): 이유 칩 [클래스, 문구]
│  │  ├─ state.ts              EXAMPLE, DEF_W, norm, remapAllies, allyRoles, summary
│  │  ├─ ko.ts                 jong, josa, cho, MU_L, SY_L, CL, fmt, f1
│  │  └─ text.ts               parseBody(): 본문 → 문단·각주 토큰
│  ├─ data/
│  │  ├─ load.ts               meta, heroes, maps, 고른 티어의 stats 병렬 로딩
│  │  └─ texts.ts              영웅별 본문 지연 로딩과 캐시
│  ├─ ui/
│  │  ├─ dom.ts                $, esc, icon, tierB, chipsHTML, toast
│  │  ├─ board.ts              slotHTML, focusHTML, weakHTML, renderBoard
│  │  ├─ tier.ts               티어 선택 상자 (체크 목록, ATHENA와 같은 선택 규칙)
│  │  ├─ list.ts               renderList
│  │  ├─ panel.ts              renderPanel, breakdownHTML, planHTML, 본문 펼침, bodyHTML
│  │  ├─ picker.ts             영웅 선택 dialog (초성·영문 검색)
│  │  ├─ weights.ts            가중치 슬라이더
│  │  └─ stamp.ts              머리말·바닥글·통계 표의 기준 문구 (meta.json + 고른 티어)
│  └─ styles.css               프로토타입 <style> 블록을 순서대로 모은 것 + 본문·티어 상자 스타일
├─ public/data/                생성 데이터. 사이트가 fetch함. 갱신 워크플로가 커밋
│  ├─ meta.json  heroes.json  maps.json
│  ├─ stats/<tier>.json        9개: all, bronze, silver, gold, platinum, emerald, diamond, master, grandmaster
│  └─ text/<heroId>.json       54개
├─ scripts/                    데이터 파이프라인 (Node 24로 .ts를 그대로 실행)
│  ├─ config.ts                기대값(54, 31, 티어 9), id·slug 매핑, UA, 요청 간격
│  ├─ lib/http.ts              politeFetch(): 요청 간격, 재시도, UA
│  ├─ lib/fit.ts               fit3(): Total ≈ a·Meta + b·Fit + c
│  ├─ lib/io.ts                dumpLines(): 레코드 한 줄씩, LF / 임시 폴더에 쓰고 교체
│  ├─ fetch-owc.ts             최신 guide-data 릴리스 → JSON 2개만 추출 (.cache/owc/<tag>/)
│  ├─ athena.ts                /en HTML 1쪽 + /api 288건 → 티어별 통계
│  ├─ parse-athena.ts          /en HTML에서 시즌 키, 영문 이름·역할 읽기 (순수 함수)
│  ├─ build-data.ts            owc + 티어별 통계 → public/data/* (build_data.py 이식)
│  ├─ validate-data.ts         검증 (함수 겸 CLI)
│  └─ update-data.ts           수집 → 변환 → 검증 → 교체 (주간 작업 진입점)
├─ tests/
│  ├─ fixtures/snapshot-2026-12-08/   heroes.json, maps.json (프로토타입 사본) + athena CSV
│  ├─ fixtures/owc-mini/       영웅 3명·맵 2개짜리 owc 축소판
│  ├─ fixtures/athena/         구조만 흉내 낸 작은 HTML·API 응답
│  └─ score / stats / text / parse-athena / build-data / validate .test.ts
├─ .github/workflows/          deploy.yml, update-data.yml
├─ prototype/                  참고용 원본 (수정하지 않음)
├─ docs/PLAN.md
├─ LICENSE (코드)  LICENSE-DATA.md (데이터)  README.md
├─ package.json  package-lock.json  tsconfig.json  tsconfig.node.json  vite.config.ts
└─ .gitattributes (LF 고정)  .gitignore (node_modules/, dist/, .cache/)
```

### 4.2 모듈 사이 호출

| 모듈 | 부르는 것 | 불리는 곳 |
|---|---|---|
| `main.ts` | `load.ts`, `state.norm`, `app.render`, `texts.setTextListener` | 페이지 진입 |
| `app.ts` | `stats.mergeTiers/withStats` → `score.indexData/computeRanking`, `ui/*` 렌더 함수 | 이벤트, 통계·본문 로딩 완료 |
| `ui/tier.ts` | `stats.toggleTier/tierLabel`, `app.mutate` | 티어 상자 클릭 |
| `ui/panel.ts` | `score.pairVal/rate`, `reasons`, `texts.ensureText/textStatus`, `core/text.parseBody` | `app.render` |
| `update-data.ts` | `fetch-owc` → `athena`(→ `parse-athena`, `http`, `stats.gradeByZ`) → `build-data` → `validate-data` | `npm run data:update`, 주간 워크플로 |
| `validate-data.ts` | `lib/fit` | `update-data`, `npm run validate:data`, 배포 워크플로 |

### 4.3 호출 흐름

```
[매주 · update-data.yml]
  fetch-owc ───────► .cache/owc/<tag>/src/data/{overwatch,guide}.json   (이미지는 풀지 않음 → 17장에서 초상화 · 맵 이미지도 꺼냄)
  athena ──────────► /en HTML 1쪽: 시즌 키(S5_mid), 영문 이름·역할
       │             /api 9티어 × (hero-tier-season 1 + map-heroes 31) = 288건
       │             region=Korea, mode=competitive, 순차, 3~4초 간격 (약 17분)
       ▼
  build-data ──────► (임시 폴더) heroes.json, maps.json, stats/<tier>.json ×9, text/<id>.json ×54, meta.json
       ▼
  validate-data ── 오류 ──► exit 1: 아무것도 바꾸지 않음 → 워크플로 실패 알림 메일
       │ 통과
       ▼
  public/data/ 교체 → (바뀐 게 있으면) commit & push
       ▼
  deploy.yml (workflow_call, 새 SHA): typecheck → test → validate:data → vite build → Pages

[브라우저]
  main.boot()
    ├─ localStorage 'owpick.v1'에서 고른 티어를 먼저 읽음 (없으면 전체 유저)
    ├─ load: meta · heroes · maps · stats/<고른 티어>.json 병렬 fetch
    ├─ mergeTiers(고른 티어들) → withStats(기본 데이터, 통계) → indexData()   ← 프로토타입 모양
    ├─ state: norm()
    └─ app.render()
         ├─ computeRanking() → 후보마다 evalHero()    (점수 코드는 프로토타입 그대로)
         ├─ renderBoard / renderList / renderPanel     (등급·통계만으로 첫 화면 완성)
         └─ (브라우저가 한가할 때) ensureText(포커스 영웅)
  이벤트 → mutate() → save() → render()
  티어 변경 → 없는 stats 파일만 받고 → 다시 합쳐서 render()
  '상대법 읽기' → ensureText(내 영웅), ensureText(상대) → 도착하면 패널만 다시 그림
```

---

## 5. 데이터 스키마

**[변경]** 프로토타입은 `heroes.json`, `maps.json` 안에 통계가 들어 있었습니다. 티어가 9개가 되면서 통계를 `stats/<tier>.json`으로 떼어 냅니다. 브라우저에서 `withStats()`가 다시 붙여 **프로토타입과 같은 `Hero`, `MapRec` 모양**을 만들기 때문에 점수 코드와 테스트 스냅샷은 그대로 씁니다.

```ts
// src/types.ts (발췌)
export type Role = 'tank' | 'damage' | 'support';
export type Side = 'atk' | 'def';
export type HeroId = string;   // owc id. 예: 'cassidy', 'soldier-76'
export type MapId = string;    // owc id(한글). 예: '남극-반도'
export type Tier = 'OPS' | 'S' | 'A' | 'B' | 'C' | 'D';      // 영웅 등급 배지
export type RankTier = 'All' | 'Bronze' | 'Silver' | 'Gold' | 'Platinum' | 'Emerald' | 'Diamond' | 'Master' | 'Grandmaster';

/** heroes.json의 한 줄 (통계 없음). 배열 순서 = owc 영웅 순서(역할별).
 *  mu·sy의 i번째 글자 = 이 영웅 문서가 heroes[i]를 평가한 등급 */
export interface HeroBase {
  id: HeroId; name: string; en: string; role: Role; sub: string; page: string;
  mu: string; // 상성 '0'~'4' = 매우 불리~매우 유리, '.' = 평가 없음
  sy: string; // 궁합 '0'~'4' = 매우 나쁨~매우 좋음, '.' = 평가 없음
}

/** maps.json의 한 줄 (통계 없음) */
export interface MapBase {
  id: MapId; name: string; mode: string; slug: string; page: string;
  sym: boolean;           // 공격·수비 추천이 같으면 true (공수 구분 없는 맵). 19장에서 바뀜: 모드로 정함 (호위·혼합만 공수)
  atk: Rec[]; def: Rec[]; // 나무위키 추천 픽 [영웅, 메모]
}
export type Rec = [HeroId, string | null];

/** [등급, Total, Meta score, Fit, Win%, Pick%, Ban%] — 프로토타입 st와 같음 */
export type MapStat = [Tier, number, number, number, number, number, number];
/** [등급, Meta score, Win%, Pick%, Ban%] */
export type SeasonStat = [Tier, number, number, number, number];

/** public/data/stats/<tier>.json: ATHENA 한국 · 경쟁전 · 그 티어 */
export interface TierStats {
  tier: RankTier;
  overall: Record<HeroId, SeasonStat>;                // 시즌 전체
  maps: Record<string, Record<HeroId, MapStat>>;      // 키 = 맵 slug
}

/** 브라우저에서 합친 모양 = 프로토타입 heroes.json / maps.json 한 줄 */
export type Hero = HeroBase & { tier: Tier; meta: number; win: number; pick: number; ban: number };
export type MapRec = MapBase & { st: Record<HeroId, MapStat> };

/** public/data/text/<heroId>.json: 이 영웅 문서의 본문. 본문이 있는 대상만 */
export interface HeroText {
  id: HeroId;
  mu: Record<HeroId, TextEntry>; // 대상 영웅 → 상대법
  sy: Record<HeroId, TextEntry>; // 대상 영웅 → 궁합
}
export interface TextEntry {
  b: string;    // 본문. {{fn:N}}(0부터)은 그대로, 문단은 \n
  n?: string[]; // 각주. n[N]이 {{fn:N}}의 내용
}

/** public/data/meta.json: 화면의 출처 기준 문구와 캐시 무효화에 씀 */
export interface DataMeta {
  schema: 1;
  builtAt: string;                              // ISO 시각
  owc: { tag: string; updatedAt: string };      // 'guide-data-2026-12-06', '2026-12-06'
  athena: {
    region: 'Korea';                            // 고정
    season: string; seasonKey: string;          // 'S5 Mid', 'S5_mid'
    mode: 'Competitive';                        // 고정
    tiers: RankTier[];                          // 받은 티어 9개
    collectedAt: string;                        // '2026-12-15'
  };
  counts: { heroes: number; maps: number; muTexts: number; syTexts: number };
}

/** localStorage 'owpick.v1': 프로토타입 State + tiers */
export interface State {
  map: MapId | ''; side: Side; role: Role;
  allies: (HeroId | null)[]; enemies: (HeroId | null)[]; bans: HeroId[];
  weights: Record<'counter' | 'meta' | 'map' | 'syn', number>;
  pool: HeroId[]; poolOnly: boolean; sel: HeroId | null; example: boolean;
  tiers: RankTier[];                            // 새 필드. 없으면 ['All']
}
```

파일 예 (한 줄에 레코드 하나라서 git diff가 영웅·맵 단위로 보임):

```
public/data/stats/diamond.json
{"tier":"Diamond","overall":{
"d-va":["C",44.12,45.1,5.2,3.0],
…
},"maps":{
"antarctic-peninsula":{"junker-queen":["S",58.9,58.7,96.2,55.7,10.2,10.1],…},
…
}}

public/data/text/cassidy.json
{"id":"cassidy","mu":{
"d-va":{"b":"캐서디의 운영 중 핵심을 담당하는 섬광탄의 존재가 … 상대하기 어려운 적이다.{{fn:0}} 또한 …","n":["황야의 무법자, 섬광탄, 피스키퍼 모든 공격기가 …"]},
"d-mon":{"b":"…"}
},"sy":{
"ana":{"b":"…"}
}}
```

(stats 값은 예시입니다.) 값은 API가 준 정밀도 그대로(소수 첫째~둘째 자리) 저장합니다. 티어 파일 하나는 원본 약 85KB, gzip 약 20KB입니다.

---

## 6. 점수 공식 (프로토타입과 같음)

후보 c = 내 역할 영웅 중 우리 팀·밴이 아닌 영웅. 등급 글자 → 점수: `0`→−2, `1`→−1, `2`→0, `3`→+1, `4`→+2, `.`→없음.

```
상성  (상대가 1명 이상일 때)
  v_e  = 평균( mu(c→e), −mu(e→c) )      있는 값만. e = c(미러)는 제외
  상성 = clamp( 평균_e(v_e) / 0.6, −2, 2 )   평가가 하나도 없으면 평균 0

시너지 (아군이 1명 이상일 때)
  v_a    = 평균( sy(c→a), sy(a→c) )
  시너지 = clamp( 평균_a(v_a) / 0.5, −2, 2 )

메타   = clamp( (M − 50) / 6, −2, 2 )    M = 맵을 골랐으면 그 맵 Meta score, 아니면 시즌 Meta score
맵     = clamp( (Fit − 50) / 45 + 0.4·[현재 공수의 나무위키 추천 픽], −2, 2 )   맵을 골랐을 때만

total = Σ w_k·x_k / Σ w_k                 들어간 항목만. 기본 w = 상성 40 · 메타 25 · 맵 20 · 시너지 15
점수  = round( clamp(50 + 25·total, 0, 100) )
정렬  = total 내림차순, 같으면 시즌 Meta score 내림차순
```

M, Fit, 시즌 Meta, 밴률, 등급 배지는 모두 **고른 티어의 값**입니다. 여러 개를 골랐으면 그 평균입니다(7.2장).

예: 캐서디 = (40×0.833 + 25×0.767 + 20×1.471 + 15×1.000) / 100 = 0.969 → 50 + 25×0.969 = 74.2 → **74**

---

## 7. 화면에서 바뀌는 것 (이것만 바뀝니다)

### 7.1 본문 펼침

상대별 상성 목록의 각 행에 있던 "상대법 읽기" **링크**가 행 아래를 펼치는 **버튼**이 됩니다. 아군 목록의 "궁합 읽기"도 같습니다.

```
┌ [불리] vs 트레이서                                      [상대법 읽기] ┐
│        캐서디 문서: 불리 · 트레이서 문서: 트레이서 유리                │
├─ 펼친 뒤 ─────────────────────────────────────────────────────────┤
│ 캐서디 문서                                                          │
│   본문 문단 … [1] …                                                  │
│   1. 각주 내용                                                       │
│ 트레이서 문서                                                         │
│   본문 문단 …                                                        │
│ 출처: 나무위키 캐서디 · 트레이서 문서 (CC BY-NC-SA 2.0 KR)              │
└────────────────────────────────────────────────────────────────────┘
```

- `<button class="rd" aria-expanded aria-controls>`. 펼치면 버튼 문구가 "접기"로 바뀝니다.
- 한쪽 문서에 본문이 없으면 그 자리에 "이 문서에는 본문이 없어요.", 둘 다 없으면 "나무위키에 이 조합의 본문이 없어요."
- 받는 중에는 "본문 불러오는 중…". 실패하면 "본문을 불러오지 못했어요." 옆에 지금의 OWC 원문 링크를 대신 보여 줍니다.
- 펼친 행은 다시 그려도 유지되고, 포커스 영웅이 바뀌면 접힙니다. 저장(localStorage)은 하지 않습니다.

### 7.2 티어 선택 (2차 추가)

1위 카드 위쪽 입력 칸에 "티어" 줄을 맵 바로 아래에 추가합니다.

```
┌ 맵 ─────────────────────────────────┐
│ [남극 반도                      ▾]   │
├ 티어 ───────────────────────────────┤
│ [다이아몬드 · 마스터            ▾]   │  ← 누르면 아래 목록이 열림
│   ☐ 전체 유저                        │
│   ☐ 브론즈   ☐ 실버     ☐ 골드        │
│   ☐ 플래티넘 ☐ 에메랄드              │
│   ☑ 다이아몬드 ☑ 마스터              │
│   ☐ 그랜드마스터+                    │
├ 공수 ──────────────┬ 내 역할 ────────┤
│ [공격][수비]        │ [탱커][딜러][지원]│
└────────────────────┴─────────────────┘
```

- 선택 규칙은 ATHENA와 같습니다. "전체 유저"를 누르면 그것만 남고, 다른 티어는 켜고 끄며, 다 끄면 "전체 유저"로 돌아갑니다.
- 상자에 보이는 문구도 ATHENA와 같습니다. 1개면 이름, 2개면 "A · B", 3개 이상이면 "n개 티어".
- 여러 개를 고르면 영웅·맵마다 각 값을 단순 평균하고, 등급(OPS~D)은 평균값으로 다시 매깁니다(2.4장 규칙). 한 개만 고르면 ATHENA가 준 등급을 그대로 씁니다.
- 바꾸면 되돌리기 기록에 남고(`mutate`), localStorage에 저장됩니다. 필요한 티어 파일이 아직 없으면 받는 동안 이전 결과를 그대로 보여 주고, 도착하면 다시 그립니다.
- 랭크 엠블럼 이미지는 쓰지 않습니다(블리자드 이미지). 글자와 체크 상자만 씁니다.
- 접근성: `<details>`/`<summary>` 안에 체크 상자 목록(`<fieldset>`). Esc를 누르거나 바깥을 누르면 닫힙니다.

### 7.3 바뀌는 문구 전체

| 위치 | 지금 | 바뀜 |
|---|---|---|
| 상대 행 버튼 | `상대법 읽기` (OWC 링크) | `상대법 읽기` / 펼치면 `접기` (버튼) |
| 아군 행 버튼 | `궁합 읽기` (OWC 링크) | `궁합 읽기` / 펼치면 `접기` (버튼) |
| 상대 목록 아래 안내 | 위험한 상대부터 정렬했어요. 상대법 본문은 나무위키 서술을 모아 둔 OWC에서 원문으로 열립니다. | 위험한 상대부터 정렬했어요. 상대법 읽기를 누르면 두 영웅의 나무위키 문서 서술을 바로 보여 줍니다. |
| 상대가 없을 때 | …상대별 상성과 상대법 링크가 여기에 나옵니다. | …상대별 상성과 상대법이 여기에 나옵니다. |
| 게임 플랜 · 조심할 대상 (도와줄 아군이 없을 때) | 정면 대결은 피하고, 아래 링크로 {영웅} 상대법을 먼저 읽어 두세요. | 정면 대결은 피하고, 아래에서 {영웅} 상대법을 먼저 읽어 두세요. |
| 머리말 출처 줄 | 상성·운영법 나무위키 (2026-12-06 수집) · 통계 OW ATHENA S5 Mid, Americas 경쟁전 | 상성·운영법 나무위키 ({owc 날짜} 수집) · 통계 OW ATHENA {시즌}, 한국 경쟁전 · {티어 문구} ({수집일} 수집) |
| 맵·통계 표 아래 (새 줄) | | 한국 · 경쟁전 · {티어 문구} 기준 |
| 바닥글 1문단 가운데 | …2026-12-06 데이터 릴리스를 썼고, 상대법·궁합 본문은 OWC 상성 선택기에서 원문으로 열립니다. | …{owc 날짜} 데이터 릴리스를 썼고, 상대법·궁합 본문도 이 데이터에서 가져와 이 페이지에 보여 줍니다. (뒤 문장 "나무위키 평가는 패치 이전 내용이…"는 그대로) |
| 바닥글 2문단 | 시즌 통계(…): OW ATHENA, S5 Mid · Americas · 경쟁전 기준, 2026-12-08 수집. | 시즌 통계(…): OW ATHENA, {시즌} · 한국 · 경쟁전 · {티어 문구} 기준, {수집일} 수집. (14장 10) |
| 조합 복사 첫 줄 | [오버워치 픽 추천] 맵: … · 내 역할: … | [오버워치 픽 추천] 맵: … · 내 역할: … · 티어: {티어 문구} (점수가 티어에 따라 달라져서) |
| 티어 상자 (새) | | 라벨 `티어`, 항목 전체 유저 / 브론즈 / 실버 / 골드 / 플래티넘 / 에메랄드 / 다이아몬드 / 마스터 / 그랜드마스터+, 2개면 `A · B`, 3개 이상이면 `n개 티어`, 받는 중 `통계 불러오는 중…` |
| 티어 통계를 받지 못했을 때 (새) | | 알림 `통계를 불러오지 못했어요` (고르기 전 티어로 돌아감) / 저장된 티어를 못 받으면 `고른 티어의 통계를 불러오지 못해 전체 유저로 보여 줘요` |
| 본문 (새) | | 본문 불러오는 중… / 본문을 불러오지 못했어요. `OWC에서 원문 보기`(링크) / 이 문서에는 본문이 없어요. / 나무위키에 이 조합의 본문이 없어요. / {영웅} 문서 / 출처: 나무위키 {영웅} · {영웅} 문서 (CC BY-NC-SA 2.0 KR) |
| 맵 표에 없는 영웅 (새, 14장 8) | | 게임 플랜: **{맵}** 고른 티어의 OW ATHENA 맵 표에 없어서 맵 통계 없이 계산했어요. / 점수 분해 맵 줄: 고른 티어에 이 맵 통계가 없어 빠짐 / 맵·통계 표의 맵 열: – |

### 7.4 그대로인 것

보드, 1위 카드, 순위 목록, 이유 칩, 점수 분해, 게임 플랜의 나머지 문장, 맵·통계 표의 행과 열, 링크 줄(나무위키 문서, OWC 상성표, OW ATHENA), 영웅 선택 창, 가중치, 되돌리기, 예시 조합, 저장 키 `owpick.v1`, 폰트(Black Han Sans, Pretendard CDN), 직접 그린 SVG 아이콘.

---

## 8. 핵심 함수 시그니처와 코드 스케치

### 8.1 `src/core/score.ts`: 프로토타입 계산을 그대로, 전역 대신 인자로

```ts
import type { GameData, Hero, MapRec, HeroId, Side, Eval, ScoreInput, RankInput, WeightKey } from '../types.ts';

const DIG: Record<string, number> = { '0': -2, '1': -1, '2': 0, '3': 1, '4': 2 };
export const DEF_W = { counter: 40, meta: 25, map: 20, syn: 15 } as const;
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function indexData(heroes: Hero[], maps: MapRec[]): GameData {
  const by: GameData['by'] = {}, ix: GameData['ix'] = {}, mapBy: GameData['mapBy'] = {};
  heroes.forEach((h, i) => { by[h.id] = h; ix[h.id] = i; });
  maps.forEach(m => { mapBy[m.id] = m; });
  return { heroes, maps, by, ix, mapBy };
}

/** a 문서가 b를 평가한 값 (−2~+2). 평가가 없으면 null */
export function rate(d: GameData, a: HeroId, b: HeroId, key: 'mu' | 'sy'): number | null {
  const c = d.by[a][key][d.ix[b]];
  return c === undefined || c === '.' ? null : DIG[c];
}

/** 두 문서 평가의 평균. 상성은 b 문서의 평가를 뒤집어(flip) a 기준으로 맞춤 */
export function pairVal(d: GameData, a: HeroId, b: HeroId, key: 'mu' | 'sy', flip: boolean): number | null {
  const x = rate(d, a, b, key);
  let y = rate(d, b, a, key);
  if (y !== null && flip) y = -y;
  const v = [x, y].filter((z): z is number => z !== null);
  return v.length ? v.reduce((p, q) => p + q, 0) / v.length : null;
}

export const sideRecs = (m: MapRec, side: Side) => (m.sym || side === 'atk' ? m.atk : m.def);
// 19장에서 바뀜: 공수 구분 없는 맵은 공격 · 수비 추천을 합침

export function evalHero(d: GameData, s: ScoreInput, c: HeroId): Eval {
  const comp: Eval['comp'] = {}, det: Eval['det'] = { enemies: [], allies: [] };
  const en = s.enemies.filter((x): x is HeroId => !!x), al = s.allies.filter((x): x is HeroId => !!x);
  if (en.length) {
    let sum = 0, n = 0;
    for (const e of en) {
      if (e === c) { det.enemies.push({ id: e, v: null, mirror: true }); continue; }
      const v = pairVal(d, c, e, 'mu', true);
      det.enemies.push({ id: e, v });
      if (v !== null) { sum += v; n++; }
    }
    det.cMean = n ? sum / n : 0; det.cN = n;
    comp.counter = clamp(det.cMean / 0.6, -2, 2);
  }
  if (al.length) { /* 상성과 같은 방식: pairVal(…, 'sy', false), ÷ 0.5 → comp.syn */ }
  const m = d.mapBy[s.map];
  if (m) {
    const st = m.st[c];
    det.st = st; det.rec = sideRecs(m, s.side).find(r => r[0] === c) ?? null;
    comp.meta = clamp((st[2] - 50) / 6, -2, 2);
    comp.map = clamp((st[3] - 50) / 45 + (det.rec ? 0.4 : 0), -2, 2);
  } else comp.meta = clamp((d.by[c].meta - 50) / 6, -2, 2);
  let tw = 0, tot = 0;
  for (const k of Object.keys(comp) as WeightKey[]) { tw += s.weights[k]; tot += s.weights[k] * comp[k]!; }
  const total = tw ? tot / tw : 0;
  return { id: c, rank: 0, comp, det, total, score: Math.round(clamp(50 + 25 * total, 0, 100)) };
}

export function computeRanking(d: GameData, s: RankInput): { ranking: Eval[]; visible: Eval[] } {
  const ranking = d.heroes
    .filter(h => h.role === s.role && !s.allies.includes(h.id) && !s.bans.includes(h.id))
    .map(h => evalHero(d, s, h.id))
    .sort((a, b) => b.total - a.total || d.by[b.id].meta - d.by[a.id].meta);
  ranking.forEach((r, i) => { r.rank = i + 1; });
  return { ranking, visible: s.poolOnly ? ranking.filter(r => s.pool.includes(r.id)) : ranking };
}
```

`ScoreInput`은 `State`에서 `map, side, allies, enemies, weights`만, `RankInput`은 여기에 `role, bans, pool, poolOnly`를 더한 것입니다.

### 8.2 `src/core/stats.ts`: 티어 선택·평균·등급 (2차 추가)

```ts
export const RANK_TIERS = ['All', 'Bronze', 'Silver', 'Gold', 'Platinum', 'Emerald', 'Diamond', 'Master', 'Grandmaster'] as const;
export const TIER_LABEL: Record<RankTier, string> = {
  All: '전체 유저', Bronze: '브론즈', Silver: '실버', Gold: '골드', Platinum: '플래티넘',
  Emerald: '에메랄드', Diamond: '다이아몬드', Master: '마스터', Grandmaster: '그랜드마스터+',
};

/** ATHENA와 같은 규칙: '전체 유저'는 단독, 나머지는 켜고 끔, 다 끄면 '전체 유저' */
export function toggleTier(cur: RankTier[], t: RankTier): RankTier[] {
  if (t === 'All') return ['All'];
  const rest = cur.filter(x => x !== 'All');
  if (!rest.includes(t)) return [...rest, t];
  const left = rest.filter(x => x !== t);
  return left.length ? left : ['All'];
}

/** 1개: 이름 · 2개: 'A · B' · 3개 이상: 'n개 티어' */
export const tierLabel = (ts: RankTier[]) =>
  ts.length === 1 ? TIER_LABEL[ts[0]] : ts.length === 2 ? ts.map(t => TIER_LABEL[t]).join(' · ') : `${ts.length}개 티어`;

/** IQR 1.5배 밖 값을 뺀 평균·표준편차로 z점수 → 등급. 스냅샷 배지 1,728개 중 1,727개 재현 */
export function gradeByZ(values: number[]): Tier[] {
  const s = [...values].sort((a, b) => a - b);
  const q = (p: number) => { const r = (s.length - 1) * p, lo = Math.floor(r), hi = Math.ceil(r); return s[lo] + (s[hi] - s[lo]) * (r - lo); };
  const q1 = q(0.25), q3 = q(0.75), iqr = q3 - q1;
  const kept = values.filter(v => v >= q1 - 1.5 * iqr && v <= q3 + 1.5 * iqr);
  const u = kept.length ? kept : values;
  const mean = u.reduce((a, b) => a + b, 0) / u.length;
  const sd = Math.sqrt(u.reduce((a, b) => a + (b - mean) ** 2, 0) / u.length) || 1;
  return values.map(v => {
    const z = (v - mean) / sd;
    return z >= 2 ? 'OPS' : z >= 1 ? 'S' : z >= 0.5 ? 'A' : z >= -0.5 ? 'B' : z >= -1.5 ? 'C' : 'D';
  });
}

/** 여러 티어 → 영웅·맵마다 단순 평균 (ATHENA와 같음). 등급은 평균값으로 다시 매김:
 *  시즌은 Meta score, 맵은 Total 기준. 한 개면 그대로 돌려줌 */
export function mergeTiers(list: TierStats[]): TierStats { /* … */ }

/** 기본 데이터 + 통계 → 프로토타입 모양 Hero[], MapRec[] (점수 코드가 그대로 씀) */
export function withStats(heroes: HeroBase[], maps: MapBase[], st: TierStats): { heroes: Hero[]; maps: MapRec[] } {
  return {
    heroes: heroes.map(h => { const [tier, meta, win, pick, ban] = st.overall[h.id]; return { ...h, tier, meta, win, pick, ban }; }),
    maps: maps.map(m => ({ ...m, st: st.maps[m.slug] })),
  };
}
```

### 8.3 `src/core/text.ts` + `src/ui/panel.ts`: 본문과 각주

```ts
export type Seg = { t: 'text'; v: string } | { t: 'fn'; n: number }; // n은 1부터

/** 본문을 문단으로 나누고 {{fn:N}}을 각주 번호 N+1로 바꾼 토큰 배열 */
export function parseBody(body: string): Seg[][] {
  return body.split(/\n+/).filter(p => p.trim()).map(p => {
    const out: Seg[] = [];
    let last = 0;
    for (const m of p.matchAll(/\{\{fn:(\d+)\}\}/g)) {
      if (m.index > last) out.push({ t: 'text', v: p.slice(last, m.index) });
      out.push({ t: 'fn', n: Number(m[1]) + 1 });
      last = m.index + m[0].length;
    }
    if (last < p.length) out.push({ t: 'text', v: p.slice(last) });
    return out;
  });
}

// ui/panel.ts: 글자는 모두 esc()를 거치고, 각주 표시만 마크업
export function bodyHTML(e: TextEntry): string {
  const paras = parseBody(e.b)
    .map(segs => `<p>${segs.map(s => (s.t === 'text' ? esc(s.v) : `<sup class="fnr">[${s.n}]</sup>`)).join('')}</p>`)
    .join('');
  const notes = e.n?.length ? `<ol class="fns">${e.n.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : '';
  return paras + notes;
}
```

### 8.4 `src/data/texts.ts`: 영웅별 본문 지연 로딩

```ts
type TextState = { state: 'loading' } | { state: 'ok'; data: HeroText } | { state: 'error' };
const store = new Map<HeroId, TextState>();
let notify = () => {};
export const setTextListener = (fn: () => void) => { notify = fn; };
export const textStatus = (id: HeroId) => store.get(id);

/** 아직 없거나 실패했던 파일만 받음. 끝나면 notify() → 패널만 다시 그림 */
export function ensureText(id: HeroId, version: string): void {
  const cur = store.get(id);
  if (cur && cur.state !== 'error') return;
  store.set(id, { state: 'loading' });
  fetch(`${import.meta.env.BASE_URL}data/text/${id}.json?v=${encodeURIComponent(version)}`)
    .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<HeroText>; })
    .then(data => { store.set(id, { state: 'ok', data }); }, () => { store.set(id, { state: 'error' }); })
    .finally(notify);
}
```

`src/data/load.ts`는 `meta.json`, `heroes.json`, `maps.json`, 고른 티어의 `stats/<tier>.json`을 동시에 받습니다. `meta`, `heroes`, `maps`는 `cache: 'no-cache'`(ETag로 재검증), stats는 `?v=<수집일>`을 붙입니다. 티어 파일도 본문처럼 한 번 받은 것은 기억해 둡니다.

### 8.5 `scripts/lib/http.ts`: 예의 바른 요청

```ts
export const UA = 'ow-pick-data-bot/1.0 (+https://github.com/kimmn138/ow-pick)';
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));
let lastAt = 0;

/** 요청 사이 최소 gapMs(+0~1초 무작위)를 두고, 429·5xx는 최대 2번 재시도(Retry-After 존중) */
export async function politeFetch(url: string, accept: string, { gapMs = 3000, retries = 2 } = {}): Promise<string> {
  for (let attempt = 0; ; attempt++) {
    const wait = lastAt + gapMs + Math.random() * 1000 - Date.now();
    if (wait > 0) await sleep(wait);
    lastAt = Date.now();
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, signal: AbortSignal.timeout(30_000) });
    if (res.ok) return res.text();
    if (attempt < retries && (res.status === 429 || res.status >= 500)) {
      const ra = Number(res.headers.get('retry-after'));
      await sleep(ra > 0 ? ra * 1000 : 15_000 * (attempt + 1));
      continue;
    }
    throw new Error(`GET ${url} → ${res.status}`); // 403(차단 등)은 재시도 없이 전체 실패
  }
}
```

### 8.6 `scripts/fetch-owc.ts`: 최신 릴리스에서 JSON 두 개만

```ts
const TAG = /^guide-data-(\d{4}-\d{2}-\d{2})$/;

export async function latestGuideRelease(token?: string): Promise<{ tag: string; date: string; assetUrl: string }> {
  const res = await fetch('https://api.github.com/repos/scarf005/owc/releases?per_page=30', {
    headers: { 'User-Agent': UA, Accept: 'application/vnd.github+json', ...(token && { Authorization: `Bearer ${token}` }) },
  });
  if (!res.ok) throw new Error(`owc 릴리스 목록 ${res.status}`);
  const list = (await res.json()) as GhRelease[];
  const cands = list
    .filter(r => !r.draft && !r.prerelease && TAG.test(r.tag_name))
    .map(r => ({ tag: r.tag_name, date: TAG.exec(r.tag_name)![1], asset: r.assets.find(a => a.name === 'guide-data.tar.gz') }))
    .filter(r => r.asset)
    .sort((a, b) => b.date.localeCompare(a.date)); // API 순서 대신 태그 날짜로 정렬
  if (!cands.length) throw new Error('guide-data 릴리스를 찾지 못함');
  return { tag: cands[0].tag, date: cands[0].date, assetUrl: cands[0].asset!.browser_download_url };
}

/** .cache/owc/<tag>/src/data/{overwatch,guide}.json 준비. 이미지 등 나머지는 풀지 않음 (17장에서 바뀜) */
export async function fetchOwc(cacheDir: string, token?: string): Promise<{ tag: string; date: string; dir: string }> {
  const r = await latestGuideRelease(token);
  const dir = path.join(cacheDir, r.tag);
  if (!existsSync(path.join(dir, 'src/data/guide.json'))) {
    mkdirSync(dir, { recursive: true });
    const tgz = path.join(dir, 'guide-data.tar.gz');
    writeFileSync(tgz, Buffer.from(await (await fetch(r.assetUrl, { headers: { 'User-Agent': UA } })).arrayBuffer()));
    execFileSync('tar', ['-xzf', tgz, '-C', dir, 'src/data/overwatch.json', 'src/data/guide.json']); // 이름을 지정해 두 개만
  }
  return { ...r, dir };
}
```

### 8.7 `scripts/athena.ts` + `scripts/parse-athena.ts`: 한국 · 티어별 통계 (2차 수정)

```ts
const BASE = 'https://www.ow-athena.com';
const REGION = 'Korea', MODE = 'competitive';
const idOf = (slug: string) => ({ dmon: 'd-mon', dva: 'd-va' })[slug] ?? slug;  // ATHENA slug → owc id

export async function fetchAthena(mapSlugs: string[]): Promise<AthenaSnapshot> {
  // 1) HTML 1쪽: 시즌 키와 영문 이름·역할 (지역과 무관한 정보만 씀)
  const home = parseHome(await politeFetch(`${BASE}/en`, 'text/html'));
  // 2) 티어마다 맵 31개 + 시즌 전체 1개
  const tiers = {} as Record<RankTier, TierStats>;
  for (const tier of RANK_TIERS) {
    const q = `region=${REGION}&tier=${tier}&season=${home.seasonKey}&mode=${MODE}`;
    const maps: TierStats['maps'] = {}, koToId = new Map<string, HeroId>();
    for (const slug of mapSlugs) {
      const { heroes } = JSON.parse(await politeFetch(`${BASE}/api/map-heroes?${q}&map=${slug}`, 'application/json')) as { heroes: ApiMapHero[] };
      maps[slug] = Object.fromEntries(heroes.map(h => {
        koToId.set(h.hero, idOf(h.heroSlug));
        // 표의 'Pick Adj.' 열에 보이는 값은 pickRate
        return [idOf(h.heroSlug), [h.isOp ? 'OPS' : h.tierGrade, h.score, h.metaScore, h.fitScore, h.winRate, h.pickRate, h.banRate]];
      }));
    }
    const { heroRank } = JSON.parse(await politeFetch(`${BASE}/api/hero-tier-season?${q}`, 'application/json')) as { heroRank: ApiHeroRank[] };
    const grades = gradeByZ(heroRank.map(h => h.metaScore)); // 시즌 등급은 응답에 없어서 ATHENA와 같은 규칙으로 계산
    const overall = Object.fromEntries(heroRank.map((h, i) => {
      const id = koToId.get(h.hero);
      if (!id) throw new Error(`시즌 표의 영웅 이름을 맵 응답에서 찾지 못함: ${h.hero}`);
      return [id, [grades[i], h.metaScore, h.winRate, h.pickRate, h.banRate]];
    }));
    tiers[tier] = { tier, overall, maps };
  }
  return {
    source: { region: REGION, season: home.seasonLabel, seasonKey: home.seasonKey, mode: 'Competitive', collectedAt: todayKST() },
    names: home.names, // id → { en, sub }
    tiers,
  };
}

// parse-athena.ts (node-html-parser)
/** /en HTML → 시즌 키·이름과 영문 이름·역할. 구조가 바뀌면 예외 */
export function parseHome(html: string): { seasonKey: string; seasonLabel: string; names: Record<HeroId, { en: string; sub: string }> } {
  // select#home-hero-rank-season option[selected] → value 'S5_mid', 글자 'S5 Mid'
  // table.rank-table의 .rank-hero-name(영문), .rank-hero-role-sub(영문 역할) → 영문 이름 규칙(build_data.py의 NAME2ID)으로 id
}
```

`scripts/config.ts`의 맵 slug 31개는 `build_data.py`의 `SLUG` 표를 옮깁니다.

### 8.8 `scripts/lib/fit.ts` + `scripts/validate-data.ts`

```ts
/** y ≈ a·x1 + b·x2 + c 최소제곱. 평균을 빼고 2×2 정규방정식으로 풂 (numpy lstsq와 같은 값 확인함) */
export function fit3(x1: number[], x2: number[], y: number[]) {
  const n = y.length, mean = (v: number[]) => v.reduce((p, q) => p + q, 0) / n;
  const [m1, m2, my] = [mean(x1), mean(x2), mean(y)];
  let s11 = 0, s12 = 0, s22 = 0, s1y = 0, s2y = 0;
  for (let i = 0; i < n; i++) {
    const u = x1[i] - m1, v = x2[i] - m2, w = y[i] - my;
    s11 += u * u; s12 += u * v; s22 += v * v; s1y += u * w; s2y += v * w;
  }
  const det = s11 * s22 - s12 * s12;
  const a = (s1y * s22 - s2y * s12) / det, b = (s2y * s11 - s1y * s12) / det, c = my - a * m1 - b * m2;
  const res = y.map((v, i) => Math.abs(v - (a * x1[i] + b * x2[i] + c)));
  return { a, b, c, maxRes: Math.max(...res), res };
}

export interface Issue { level: 'error' | 'warn'; where: string; msg: string }

/** 오류가 하나라도 있으면 반영하지 않음. prev는 지금 커밋된 데이터 (급감 감지용) */
export function validateData(cur: BuiltData, prev: BuiltData | null, cfg = CONFIG): Issue[] {
  // 1. 영웅: 정확히 cfg.expectedHeroes(54)명, id 중복 없음, 역할 3종,
  //    mu·sy는 길이 54에 [0-4.]만. 자기 자신 평가(나무위키 미러전 평가)는 정보로만 알림 (14장 7)
  // 2. 맵: 정확히 cfg.expectedMaps(31)개, 추천 픽 영웅 id가 모두 존재
  // 3. 통계: 티어 9개 모두, 티어마다 시즌 54명 · 맵 31개, 등급 ∈ {OPS,S,A,B,C,D}, 수치는 0~100.
  //    맵 표 하나에 영웅이 cfg.maxMissingPerMap(3)명까지 빠지면 주의, 넘으면 오류 (14장 8)
  // 4. 검증식: 티어 × 맵(279개)마다 fit3(Meta, Fit → Total)이 |a − 0.8| ≤ 0.01,
  //    a = 0.8로 두고 b·c를 최소최대로 고른 fitMinimax의 최대 잔차 ≤ cfg.maxResidual(0.1) (14장 7)
  //    (실패하면 티어, 맵, 최악의 영웅, 잔차를 메시지에 넣음)
  // 5. 본문: text 파일 54개, 각주가 있는 본문은 {{fn:N}} 개수 = n 길이, N은 0부터 연속
  // 6. 급감: 평가 수·본문 수가 prev보다 10% 넘게 줄면 오류 (부분 수집 방지)
  // 7. 기준: meta.athena.region === 'Korea', 모든 요청이 같은 시즌 키
}
// CLI: node scripts/validate-data.ts [public/data] → 결과를 출력하고 오류가 있으면 exit 1
```

### 8.9 `scripts/update-data.ts`: 주간 작업 진입점

```ts
async function main() {
  const athenaMode = arg('--athena') ?? 'fetch';                          // 'fetch' | 'keep'
  const owc = await fetchOwc(CACHE_DIR, process.env.GITHUB_TOKEN);         // 1. owc
  const ath = athenaMode === 'fetch'
    ? await fetchAthena(CONFIG.mapSlugs)                                   // 2. ATHENA 289건
    : readCommittedStats(PUBLIC_DATA);                                     //    keep: 커밋된 stats 그대로
  const built = buildData(readOwc(owc.dir), ath, owc);                     // 3. 변환 (메모리)
  const issues = validateData(built, readBuilt(PUBLIC_DATA));              // 4. 검증
  report(issues);                                                          //    콘솔 + $GITHUB_STEP_SUMMARY
  if (issues.some(i => i.level === 'error')) { process.exitCode = 1; return; } // 기존 데이터 그대로
  writeBuiltAndSwap(built, PUBLIC_DATA);                                   // 5. 임시 폴더에 쓴 뒤 교체
}
```

`npm` 스크립트: `dev`, `build`, `preview`, `typecheck`, `test`, `data:update`(`node scripts/update-data.ts`), `validate:data`(`node scripts/validate-data.ts public/data`). Node 24는 `.ts`를 따로 빌드하지 않고 실행합니다. 그러려면 `enum`처럼 타입만 지워서는 안 되는 문법을 쓰지 않아야 해서 `erasableSyntaxOnly`를 켭니다. `--athena=keep`은 Actions에서 ATHENA가 막혔을 때 owc만 자동 갱신하고, ATHENA는 이 PC에서 돌려 push하는 비상 경로입니다.

### 8.10 `tests/score.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import heroes from './fixtures/snapshot-2026-12-08/heroes.json';
import maps from './fixtures/snapshot-2026-12-08/maps.json';
import { indexData, computeRanking } from '../src/core/score.ts';
import { EXAMPLE } from '../src/core/state.ts';

describe('예시 조합 (남극 반도 · 딜러, 스냅샷 = Americas · 전체 유저)', () => {
  const d = indexData(heroes as Hero[], maps as MapRec[]);
  const { ranking } = computeRanking(d, structuredClone(EXAMPLE));
  it('1~3위는 캐서디 74, 시온 71, 리퍼 68', () => {
    expect(ranking.slice(0, 3).map(r => [r.id, r.score])).toEqual([['cassidy', 74], ['shion', 71], ['reaper', 68]]);
  });
  it('4~8위도 프로토타입과 같음', () => {
    expect(ranking.slice(3, 8).map(r => [r.id, r.score]))
      .toEqual([['torbjorn', 65], ['soldier-76', 63], ['genji', 61], ['sojourn', 60], ['sierra', 57]]);
  });
  it('기본 데이터 + 통계로 나눴다가 withStats로 합쳐도 같은 결과', () => {
    // 스냅샷을 HeroBase/MapBase와 TierStats로 쪼갠 뒤 withStats → computeRanking → 74 · 71 · 68
  });
});
```

---

## 9. GitHub Actions 초안

### 9.1 `.github/workflows/deploy.yml`

```yaml
name: 배포
on:
  push:
    branches: [main]
  workflow_dispatch:
  workflow_call:                 # 데이터 갱신 워크플로가 커밋한 뒤 호출
    inputs:
      ref:
        description: 배포할 커밋 SHA
        type: string
        required: false
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ inputs.ref || github.sha }}   # 호출될 때는 방금 커밋한 SHA
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm test
      - run: npm run validate:data          # 커밋된 public/data를 한 번 더 검증
      - run: npm run build                  # dist/ (base: /ow-pick/)
      - uses: actions/configure-pages@v6
      - uses: actions/upload-pages-artifact@v5
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    concurrency:
      group: pages
      cancel-in-progress: false
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v5
```

### 9.2 `.github/workflows/update-data.yml`

```yaml
name: 데이터 갱신
on:
  schedule:
    - cron: '17 3 * * 4'         # 매주 목요일 03:17 UTC = 12:17 KST (11차 수정, 처음엔 월요일). owc는 보통 일요일 15시쯤(UTC) 릴리스
  workflow_dispatch:
    inputs:
      athena:
        description: ATHENA 통계를 새로 받을지 (keep이면 커밋된 통계를 그대로 씀)
        type: choice
        options: [fetch, keep]
        default: fetch
concurrency:
  group: data-update
  cancel-in-progress: false
jobs:
  update:
    runs-on: ubuntu-latest
    timeout-minutes: 45            # ATHENA 289건 × 3~4초 ≈ 17분 + 여유
    permissions:
      contents: write
    outputs:
      changed: ${{ steps.commit.outputs.changed }}
      sha: ${{ steps.commit.outputs.sha }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - name: 수집 → 변환 → 검증 (실패하면 여기서 멈추고 기존 데이터 유지)
        run: npm run data:update -- --athena="$ATHENA_MODE"
        env:
          ATHENA_MODE: ${{ inputs.athena || 'fetch' }}
          GITHUB_TOKEN: ${{ github.token }}   # owc 릴리스 조회 시 API 한도용
      - name: 바뀐 데이터만 커밋
        id: commit
        run: |
          git add public/data
          if git diff --cached --quiet; then
            echo "changed=false" >> "$GITHUB_OUTPUT"; exit 0
          fi
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git commit -m "chore(data): 주간 데이터 갱신 $(date -u +%F)"
          git pull --rebase origin main
          git push origin HEAD:main
          echo "changed=true" >> "$GITHUB_OUTPUT"
          echo "sha=$(git rev-parse HEAD)" >> "$GITHUB_OUTPUT"
  deploy:
    needs: update
    if: needs.update.outputs.changed == 'true'
    permissions:                 # 불리는 워크플로에 넘길 권한
      contents: read
      pages: write
      id-token: write
    uses: ./.github/workflows/deploy.yml
    with:
      ref: ${{ needs.update.outputs.sha }}
```

메모
- `GITHUB_TOKEN`으로 push하면 `deploy.yml`의 `on: push`가 실행되지 않으므로 배포를 두 번 하지 않습니다.
- 실패하면 커밋 단계까지 가지 않으므로 데이터는 그대로이고, GitHub가 cron을 마지막으로 고친 사람에게 실패 메일을 보냅니다.
- GitHub 예약 실행은 몇 분에서 수십 분 늦을 수 있습니다. 급하면 Actions 탭에서 수동으로 실행합니다(주 1회 원칙 안에서).

---

## 10. 테스트

| 파일 | 확인하는 것 |
|---|---|
| `tests/score.test.ts` | 예시 조합 1~8위 영웅과 점수(8.10장), 기본 데이터·통계로 나눴다 합쳐도 같은 결과. 상대가 없으면 상성 항목이 빠짐, 미러 제외, 가중치를 모두 0으로 하면 50점, 동점이면 시즌 Meta 순 |
| `tests/stats.test.ts` | `toggleTier` 규칙(전체 유저 단독, 다 끄면 전체 유저), `tierLabel`(1개·2개·3개 이상), `gradeByZ`가 스냅샷 CSV 배지를 재현(경계 ±0.01 밖은 전부 일치), `mergeTiers`가 단순 평균이고 등급을 다시 매김 |
| `tests/text.test.ts` | `parseBody` 문단·각주 번호, 본문에 `<script>`가 있어도 이스케이프됨, 각주 목록 번호가 표시와 맞음 |
| `tests/parse-athena.test.ts` | 구조만 흉내 낸 작은 HTML로 시즌 키·영문 이름 읽기, 구조가 바뀌면 예외. 작은 API 응답으로 `idOf`(dmon, dva), `pickRate` 사용, `isOp` → OPS |
| `tests/build-data.test.ts` | owc 축소판으로 등급 문자열, `sym` 판정(19장에서 바뀜: 모드로), 본문 파일 분할, 각주 불일치 시 오류 |
| `tests/validate.test.ts` | `fit3`를 합성 데이터로. 영웅 53명, 티어 8개, 잔차 0.2, 본문 20% 감소일 때 각각 오류 |
| `npm run validate:data` | 커밋된 `public/data`에 대한 데이터 검증 스크립트(8.8장 항목). 배포 워크플로에서도 실행 |
| (로컬 1회) 동등성 확인 | owc 2026-12-06 + 스냅샷 CSV로 만든 결과가 프로토타입 `heroes.json`, `maps.json`과 값이 같은지. `.cache/owc/guide-data-2026-12-06`이 있을 때만 도는 테스트로 둠 (19장에서 바뀜: 맵 8곳의 `sym`만 다름) |

---

## 11. 라이선스와 고지

- `LICENSE`: 이 레포의 **코드**. MIT를 제안합니다. **[질문 4]**
- `LICENSE-DATA.md`: **데이터**를 출처별로 나눠 적습니다.
  - 나무위키에서 온 것: `heroes.json`의 `mu`·`sy`, `maps.json`의 `atk`·`def`(메모 포함), `text/*.json`. **CC BY-NC-SA 2.0 KR**. 원문은 각 레코드의 `page` 문서이고, scarf005/owc 데이터 릴리스로 수집했습니다. 바꾼 점: 등급을 숫자로 부호화, 각주 표기 형식.
  - OW ATHENA에서 온 것: `stats/*.json`, `heroes.json`의 `en`·`sub`. 출처 표기, 권리는 ATHENA와 각 권리자에게 있음, 비상업 참고용. 여러 티어 평균과 그 등급은 이 사이트가 계산한 값.
  - 상표: Overwatch와 영웅 이름은 Blizzard Entertainment의 상표.
  - owc 코드는 AGPL이라 가져오지 않습니다. 릴리스 데이터만 씁니다. ATHENA의 클라이언트 코드도 가져오지 않고, 평균·등급 규칙만 같은 결과가 나오게 직접 구현합니다.
- 화면: 바닥글 고지는 그대로 두고(7.3장 문구만 수정), 펼친 본문마다 출처 문서 이름과 라이선스를 한 줄로 붙입니다. 광고·후원 링크는 없습니다.
- 이미지: owc 아카이브의 이미지, ATHENA·Blizzard의 초상화와 랭크 엠블럼은 쓰지 않습니다. 프로토타입의 직접 그린 SVG(역할 아이콘, 별)만 씁니다. **[변경] 17장**: owc 아카이브의 영웅 초상화와 맵 이미지를 씁니다(LICENSE-DATA.md 4번, 바닥글에 Blizzard 고지). 랭크 엠블럼과 로고는 여전히 쓰지 않습니다.

---

## 12. 구현 순서 (커밋 단위)

커밋 메시지 형식은 `type(scope): 한국어 요약`입니다. 커밋마다 `typecheck`와 `test`가 통과하는 상태를 유지합니다.

0. (구현 전) 승인을 받으면 ATHENA API를 한 번씩만 불러 응답 모양을 확인합니다. 9개 티어 모두 맵마다 영웅 54명이 있는지, 티어별로도 검증식이 맞는지 봅니다. 다르면 이 계획을 고쳐서 알려 드립니다.
1. `chore: 프로토타입, 킥오프, 계획 문서 추가`
2. `chore: Vite와 TypeScript 프로젝트 구성` (package.json, tsconfig, vite.config, .gitattributes, .gitignore)
3. `feat(core): 점수 계산을 모듈로 옮기고 예시 조합 테스트 추가` (74 · 71 · 68)
4. `feat(ui): 프로토타입 화면을 모듈로 이전` (화면 동일. 이 시점의 데이터는 프로토타입 JSON을 기본·통계로 나눈 것)
5. `feat(data): owc 수집과 변환 파이프라인` (변환 테스트, 프로토타입과 동등성 확인)
6. `feat(data): ATHENA 한국 · 티어별 통계 수집`
7. `feat(data): 데이터 검증 스크립트`
8. `feat(stats): 티어 선택 (여러 개면 평균, 등급 다시 매김)`
9. `feat(panel): 상대법·궁합 본문을 패널에서 펼쳐 읽기` (각주, 영웅별 지연 로딩)
10. `feat(ui): 통계 기준(지역·시즌·티어·수집일) 표시`
11. `ci: GitHub Pages 배포 워크플로`
12. `ci: 주간 데이터 갱신 워크플로`
13. `docs: README(로컬 미리보기, Pages 설정)와 라이선스 정리`

README에 넣을 것
- 로컬 미리보기: `npm ci` → `npm run dev` → http://localhost:5173/ow-pick/ , 배포본 확인은 `npm run build && npm run preview` → http://localhost:4173/ow-pick/
- GitHub Pages: Settings → Pages → Build and deployment → Source를 **GitHub Actions**로. 첫 배포는 main에 push하거나 Actions 탭에서 "배포"를 수동 실행
- 데이터 갱신 수동 실행, ATHENA가 막혔을 때 이 PC에서 돌리고 `--athena=keep`을 쓰는 법, 새 영웅·맵이 나왔을 때 고칠 곳(`scripts/config.ts`)

---

## 13. 위험과 대응

| 위험 | 대응 |
|---|---|
| ATHENA API는 공개 문서가 없어 예고 없이 바뀔 수 있음 | 응답 모양을 검사하고 검증이 실패하면 반영하지 않음 → 이전 데이터 유지, 메일 알림 |
| Cloudflare가 GitHub 러너 IP의 API 요청을 막을 수 있음 | 403이면 재시도 없이 실패. 그 주는 이 PC에서 `npm run data:update`로 받아 push하고, 막힘이 계속되면 Actions는 `--athena=keep`으로 owc만 갱신 |
| 수집량이 주 289건으로 늘어남 | 순차, 3~4초 간격, UA에 레포 주소, 주 1회. ATHENA에 `/en/contact`로 알리는 것을 권함 |
| 표본이 적은 티어(브론즈, 그랜드마스터+ 등)에서 일부 맵의 영웅이 빠질 수 있음 | 구현 전 0단계에서 확인. 빠지는 경우가 있으면 그 영웅은 그 맵 통계가 없는 것으로 처리(메타는 시즌 값, 맵 항목 제외)하도록 계획을 고쳐 알려 드림 |
| 티어별 데이터에서도 검증식이 맞는지 아직 모름 | 0단계에서 확인. 안 맞으면 검증 기준을 고쳐 알려 드림 |
| 새 시즌 시작 직후 데이터가 적음 | 시즌 키는 매번 HTML에서 읽음. 영웅 수 검사에서 걸리면 그 주는 이전 데이터 유지 |
| 새 영웅·새 맵 | 매핑이나 기대값이 안 맞아 실패 → `scripts/config.ts` 수정 후 수동 실행 |
| owc가 일부만 수집됨 | 평가·본문 수가 이전보다 10% 넘게 줄면 실패 |
| 검증식 잔차가 반올림 때문에 0.1 근처 | 기준을 설정값으로 두고, 실패 메시지에 티어·맵·영웅·잔차를 넣어 바로 판단할 수 있게. **첫 전체 수집에서 실제로 넘음 → 14장 7** |
| 나무위키 본문 재배포 조건 | 본문마다 출처 문서와 라이선스 표기, 비상업, 데이터 파일은 같은 라이선스로 |
| 사이트가 공개 주소로 열림 | `noindex`로 검색 노출만 막음. 출처·비상업 원칙은 그대로 |
| Windows 줄바꿈 | `.gitattributes`로 LF 고정, 파이프라인은 `\n`으로 씀 |

---

## 14. 결정 기록 (2026-12-08)

답: "API 써도 돼, 나머지는 추천대로 진행해줘"

1. **ATHENA 수집 규칙**: 승인. `/en` HTML 1쪽 + 공개 API(`/api/map-heroes`, `/api/hero-tier-season`) 288건을 주 1회. `/data/`는 쓰지 않습니다.
2. 3장 추천안대로: Vite + TS 프레임워크 없음 / main에 데이터 커밋 / 영웅별 본문 파일 / 파이프라인 TS.
3. 티어는 ATHENA처럼 여러 개 선택(평균).
4. 코드 라이선스는 MIT.
5. 추천안이 없던 질문이라 안전한 쪽으로 정했습니다. 작업 브랜치 `feat/initial-build`에 단계별로 커밋하고, GitHub에 push하는 것은 확인을 받은 뒤에 합니다. 원격에 아직 main이 없으므로 확인을 받으면 이 브랜치를 main으로 올립니다.
6. 검증식 잔차 기준은 킥오프에 적힌 0.1을 그대로 씁니다(설정값 `maxResidual`). 첫 전체 수집에서 반올림 때문에 넘는 맵이 나오면 그때 알려 드립니다.

### 첫 전체 수집 뒤 (2026-12-08)

첫 전체 수집(요청 289건)은 검증 오류 7건으로 반영되지 않았습니다(이전 데이터 유지 규칙대로). 원인을 보고 아래처럼 고친 뒤, 같은 날 받아 둔 원본으로 다시 돌려 통과했습니다(추가 요청 없음).

7. **검증식 잔차 (6의 후속)**: 최소제곱으로 a·b·c를 모두 맞추면 279개 표 중 3개가 0.101~0.104로 0.1을 넘었습니다(All · route-66, Silver · esperanca, Grandmaster · blizzard-world). Total · Meta · Fit이 모두 소수 첫째 자리로 반올림돼 있어서, 반올림만으로도 잔차가 0.05 × (1 + 0.8 + b)까지 나옵니다. 맵마다 b가 0.04~0.32라 이 한계가 0.092~0.106입니다. 그래서 **기준 0.1은 그대로 두고** 재는 방법을 바꿨습니다. 킥오프의 식 `Total ≈ 0.8×Meta + b×Fit + c`대로 a를 0.8로 두고, b·c는 가장 큰 잔차가 가장 작아지도록(최소최대) 고릅니다. "어떤 b, c로 모든 영웅이 0.1 안에 드는가"를 그대로 묻는 방법입니다. 이렇게 재면 279개 표 모두 0.092 이하입니다. a가 0.8 ± 0.01인지는 전처럼 최소제곱으로 봅니다(0.7975~0.8019). 영웅 하나가 0.5 어긋나면 잔차가 0.2를 넘어 여전히 걸립니다. 되돌리려면 `scripts/validate-data.ts`의 `fitMinimax`를 `fit3`로 바꾸면 됩니다.
8. **맵 표에 없는 영웅**: 그랜드마스터+ 도라도 표에 라마트라가 없었습니다(시즌 픽률 1.3%, 표본 부족). 13장 위험 표의 대응대로, 그 영웅은 그 맵 통계가 없는 것으로 계산합니다(메타는 시즌 값, 맵 항목 제외, 표에는 '–'). 검증은 맵 표 하나에 3명까지는 주의, 넘으면 오류입니다(`maxMissingPerMap`). 여러 티어를 고르면 그 영웅이 있는 티어끼리 평균합니다.
9. **자기 자신 평가**: 파라·한조·루시우 문서에 미러전 평가(유리)가 있어 "자기 자신 자리는 '.'" 검사에 걸렸습니다. 프로토타입 데이터에도 똑같이 있고, 점수는 미러전을 빼고 계산하므로 정보로만 알립니다.
10. **바닥글 통계 문구**: 7.3장 초안의 "(티어는 위에서 선택)" 대신 지금 반영된 티어 문구를 넣었습니다. 예: "S5 Mid · 한국 · 경쟁전 · 다이아몬드 · 마스터 기준, 2026-12-08 수집." 머리말 출처 줄, 맵·통계 표 아래 줄과 같은 기준을 보여 줍니다.

---

## 15. 추가 기능: 시작 픽과 2·3인큐 조합 (2026-12-08 요청)

요청: "게임 처음 시작할 때 상대방의 픽을 모르기 때문에 맵과 우리 팀의 픽만으로 시작 픽을 추천하는 기능과 2인큐 혹은 3인큐로 게임을 돌리게 될 때 여러명이 한꺼번에 조합을 바꿔야 할 수 있기 때문에 2명이나 3명이 동시에 바꿀만한 픽을 추천하는 기능도 추가해줘."

### 15.1 정한 것

1. **[해석]** 시작 픽은 따로 켜는 모드가 아니라 **상대 팀 슬롯이 모두 비어 있으면 자동**입니다. 새 판마다 "모두 비우기"를 누르고 맵과 우리 팀만 넣으면 시작 픽이 나오고, 상대를 한 명이라도 넣으면 지금과 같은 상대 기준 추천으로 바뀝니다. 화면 제목과 1위 카드 라벨이 "시작 픽"으로 바뀌어 어느 쪽인지 보입니다.
2. **[변경]** 지금은 상대가 없으면 상성 항목(가중치 40)이 통째로 빠지고 메타·맵·시너지만으로 순위를 냅니다. 시작 픽에서는 이 자리를 **예상 상성**으로 채웁니다. 상대가 고를 영웅은 모르지만 이 맵(고른 티어)에서 자주 나오는 영웅은 알 수 있으므로, 그 영웅들을 픽률만큼 섞은 상대를 가정해 상성을 냅니다. 자주 나오는 영웅에게 약한 픽(블라인드 픽으로 위험한 픽)이 내려갑니다. 상대를 넣었을 때의 계산과 예시 조합 74 · 71 · 68은 그대로입니다.
3. **[해석]** 2·3인큐는 **우리 팀 슬롯 중 같이 큐를 돌리는 아군을 표시**하는 방식입니다(최대 2명). 표시하면 순위 목록 위에 "2인큐/3인큐 조합 추천"이 나오고, 나와 파티원이 함께 바꿀 조합을 점수 순으로 5개 보여 줍니다. 파티원 역할은 그 슬롯의 역할(역할 고정 대기열)입니다.
4. **[해석]** 조합 점수는 **파티원 각자의 점수(지금 공식 그대로)의 평균**입니다. 각자의 아군에는 파티가 아닌 아군과 조합의 다른 파티원이 들어가므로, 파티원끼리의 시너지가 저절로 반영됩니다. 모든 조합을 다 계산합니다(최대 딜·딜·지원 23 × 22 × 16 = 8,096개).
5. **[해석]** 주력 영웅(별) 필터는 나에게만 적용합니다. 파티원의 주력 영웅은 알 수 없어서 그 역할 영웅을 모두 후보로 둡니다. (**25장에서 바뀜**: 파티원마다 주력 영웅과 필터를 정할 수 있음)
6. **[해석]** 파티 표시는 저장(localStorage)됩니다. "모두 비우기"를 눌러도 남고(다음 판에도 같은 친구와 돌기 때문), "예시 조합"을 누르면 지웁니다(예시는 다른 우리 팀이라서). 내 역할을 바꾸면 우리 팀 영웅이 다른 슬롯으로 옮겨지므로 파티 표시도 그 영웅을 따라 옮깁니다. 비어 있는 파티 슬롯은 같은 역할의 빈 슬롯으로 옮기고, 없으면 지웁니다. (역할을 바꿀 때의 규칙은 16.2에서 바뀜)
7. **[해석]** 조합의 "적용" 버튼은 파티원 슬롯에 그 영웅을 넣고 내 픽을 그 영웅으로 고릅니다. 되돌리기 기록에 남습니다.
8. **[해석]** (구현하며 추가) 나와 파티원이 같은 역할이면 "나 캐서디 · 친구 시온"과 "나 시온 · 친구 캐서디"가 점수가 같은 같은 팀입니다. 둘을 따로 보이면 5개 중 절반이 겹쳐서, **같은 팀은 한 줄**로 냅니다. 누가 어느 영웅을 맡을지는 지금 영웅을 그대로 쓰는 사람이 많은 쪽, 내가 주력 영웅을 맡는 쪽, 영웅 id 순으로 고르고, 상자 아래에 "같은 역할인 두 사람은 영웅을 서로 바꿔 맡아도 점수가 같아요."를 보입니다.

### 15.2 공식

```
시작 픽 (상대 팀 슬롯이 모두 비었을 때 상성 자리)
  예상 상대  n_e = 슬롯(역할) × p_e / Σ p (같은 역할, 밴 제외)      슬롯: 탱커 1 · 딜러 2 · 지원 2
             p_e = 고른 맵의 픽률(맵 표에 없는 영웅은 0). 맵을 고르지 않았거나 그 역할 합이 0이면 시즌 픽률
             n_e = 그 영웅이 상대 팀에 있을 기대 인원. 우리 팀 영웅도 상대가 고를 수 있으므로 빼지 않음
  예상 상성  E   = Σ n_e·v_e / Σ n_e        e ≠ c(미러 제외), v_e = 상성 평균(6장)이 있는 것만
  상성       = clamp( E / 0.6, −2, 2 )     가중치는 상성 가중치 그대로

파티 조합 (나 + 표시한 아군 슬롯)
  후보     나: 내 역할 / 파티원: 그 슬롯 역할. 밴과 파티가 아닌 아군 영웅은 빠짐. 한 조합 안에서 겹치지 않음
  점수_j   = 6장 공식. 아군 = 파티가 아닌 아군 + 조합의 다른 파티원(나 포함)
  조합     = 평균_j total_j → round( clamp(50 + 25·평균, 0, 100) )
  정렬     = 평균 total ↓, 같으면 시즌 Meta 합 ↓, 같으면 영웅 id 순
  기준선   = 파티원이 지금 영웅 그대로이고 나만 고를 때 가장 좋은 조합 (파티원 슬롯이 모두 그 역할 영웅일 때만)
```

상성·메타·맵은 조합과 상관없어서 영웅마다 한 번만 계산하고, 조합마다 시너지만 더합니다. 평가값이 0.5 단위라 합이 정확해서, 이렇게 나눠 계산해도 `evalHero`와 total이 똑같습니다(테스트로 확인). 같은 팀(15.1의 8)은 파티원 total을 영웅 id 순으로 더해 누가 맡든 평균이 끝자리까지 같게 합니다. 한국 데이터로 가장 큰 경우(딜·딜·지원, 8천여 개)가 Node에서 약 15ms입니다.

한국 · 전체 유저 데이터로 예시 조합에서 상대만 비우면 지금은 캐서디 81 · 트레이서 75 · 메이 67이고, 시작 픽은 캐서디 73 · 리퍼 62 · 시온 60입니다. 트레이서·메이는 이 맵에서 자주 나오는 영웅(아나, 키리코, 캐서디 등)에게 불리해서 내려갑니다.

### 15.3 화면

```
우리 팀                          ┌ 2인큐 조합 추천 ────────────────────────────┐
[탱] 라인하르트  [파티]           │ 1  [딜] 나  캐서디 74               평균 72 │
[딜] 정크랫                       │    [탱] 탱커 윈스턴 70 · 라인하르트에서 바꿈 [적용]│
[지] 모이라                       │    (캐서디·윈스턴 궁합 좋음)                 │
[지] 주노                         │ 2  …                                        │
파티 [라인하르트✓] [정크랫] …     │ 파티원은 그대로 두고 나만 고르면 평균 68점  │
                                  └────────────────────────────────────────────┘
```

- 보드의 우리 팀 슬롯 아래에 "파티" 줄을 둡니다. 슬롯마다 토글 버튼(`aria-pressed`)이고, 2명을 고르면 나머지는 비활성입니다. 파티원 슬롯은 테두리를 진하게 하고 "파티" 표시를 붙입니다.
- 조합 상자는 순위 목록 위(좁은 화면에서는 우리 팀 바로 다음)에 파티원을 1명 이상 골랐을 때만 나옵니다.
- 시작 픽일 때 상대 팀 칸 아래의 "이 조합의 약점" 자리에 "자주 나오는 영웅"(탱1·딜2·지원2, 픽률)을 보여 줍니다. 운영법 패널의 상대별 상성 목록도 이 다섯 명으로 채워서 시작 전에 상대법을 읽을 수 있습니다.

### 15.4 새 문구

| 위치 | 문구 |
|---|---|
| 순위 제목 (시작 픽) | `시작 픽 추천 · {역할}` (상대가 있으면 지금처럼 `추천 순위 · {역할}`) |
| 1위 카드 (시작 픽) | 라벨 `시작 픽 1위 · {역할}`, 아래 줄 `상대를 넣기 전이라 {맵 이름 / 이번 시즌}에서 자주 나오는 영웅을 상대로 가정했어요.` |
| 상대 팀 칸 아래 (시작 픽) | `자주 나오는 영웅 · {맵 이름 / 이번 시즌} 픽률` + 영웅 칩(이름, 픽률) |
| 이유 칩 (시작 픽) | `자주 나오는 상대에 유리` (E ≥ 0.3) / `자주 나오는 상대에 불리` (E ≤ −0.3) |
| 점수 분해 상성 줄 (시작 픽) | `예상: 자주 나오는 상대 기준 평균 {+0.3} (−2~+2)` |
| 게임 플랜 (시작 픽) | `시작 픽 상대 픽을 모를 때의 추천이에요. {곳}에서 자주 나오는 영웅을 상대로 가정해 상성을 냈어요. 상대가 보이면 상대 팀 슬롯에 넣어 다시 확인하세요.` / `자주 나오는 상대 중 노릴 대상 {영웅}.` / `자주 나오는 상대 중 조심할 대상 {영웅} ({불리}). 아래에서 상대법을 먼저 읽어 두세요.` (상대를 넣으라는 지금 문장 대신) |
| 패널 상대 목록 (시작 픽) | 제목 `자주 나오는 상대 · 상성과 상대법`, 줄마다 `픽률 {x}%`, 아래 `{곳} 픽률이 높은 영웅을 탱커 1 · 딜러 2 · 지원 2로 골랐어요. 상대 팀 슬롯에 영웅을 넣으면 실제 상대로 바뀝니다.` |
| 점수 설명 (접힌 상자) | 상성 문장 뒤에 `상대를 넣기 전(시작 픽)에는 고른 맵의 픽률(맵을 고르지 않으면 시즌 픽률)로 자주 나오는 영웅을 섞어 예상 상성을 냅니다.` 첫 문단 끝 `입력이 없는 항목은 자동으로 빠집니다.` → `입력이 없는 항목은 자동으로 빠지고, 상대가 없을 때 상성은 예상값으로 채웁니다.` |
| 보드 파티 줄 | 라벨 `파티`, 버튼 `{영웅}` 또는 `{역할} 슬롯`, 안내 `같이 큐를 돌리는 아군을 고르면 함께 바꿀 조합을 추천해요. 최대 2명.` |
| 조합 상자 | 제목 `2인큐 조합 추천` / `3인큐 조합 추천`, 파티원 `나` / `{역할}`, 바뀜 표시 `그대로` / `{지금 영웅}에서 바꿈`, `평균`, 버튼 `적용`, 칩 `{A}·{B} 궁합 {좋음/매우 좋음/나쁨/매우 나쁨}`, 기준선 `파티원은 그대로 두고 나만 고르면 평균 {N}점({영웅})이에요.`, 안내 `점수는 파티원 점수의 평균이에요. 파티원은 그 슬롯 역할 영웅 중에서 고르고, 주력 영웅 필터는 나에게만 적용돼요.`, 없을 때 `조건에 맞는 조합이 없습니다. 밴 목록이나 주력 영웅 필터를 확인하세요.` |
| 조합 상자 (구현하며 추가) | 같은 역할 파티원이 있을 때 `같은 역할인 두 사람은 영웅을 서로 바꿔 맡아도 점수가 같아요.`, 기준선이 1위와 같을 때 `파티원은 지금 영웅 그대로 두는 조합이 가장 좋아요(평균 {N}점).`, 적용 버튼 이름 `{n}위 조합 적용: 나 {영웅}, {역할} {영웅}`, 파티원 슬롯 버튼 이름 끝에 `, 파티원` |
| 알림 | `조합을 적용했어요` |
| 조합 복사 | 시작 픽이면 `추천:` → `시작 픽 추천:`. 파티가 있으면 줄 추가 `파티 조합: 나 {영웅} · {역할} {영웅} (평균 {N}점)` |

### 15.5 코드

```ts
// src/core/score.ts
export interface Likely { id: HeroId; n: number; pick: number }
export function likelyEnemies(d: GameData, map: MapId, bans: HeroId[]): Likely[]    // d.heroes 순서
export function likelyTeam(d: GameData, field: Likely[]): Likely[]                  // 탱1·딜2·지원2 상위
export function evalHero(d, s, c, field?: Likely[]): Eval   // 상대가 없고 field가 있으면 예상 상성 (det.exp = true)
export function computeRanking(d, s): { ranking; visible; field: Likely[] | null } // 상대가 없으면 field를 만들어 넘김
export function totalOf(comp, w): number                    // Σw·x / Σw, 항목 순서 고정 (counter, syn, meta, map)

// src/core/party.ts
export interface PartyPick { slot: number | null; role: Role; cur: HeroId | null; ev: Eval }  // slot null = 나
export interface Combo { picks: PartyPick[]; total: number; score: number }
export function partyCombos(d: GameData, s: PartyInput, limit = 5): { combos: Combo[]; base: Combo | null } | null  // 파티가 없으면 null

// src/core/state.ts
State.party: number[]                                       // 우리 팀 슬롯 번호, 최대 2
export function changeRole(s: State, d: GameData, role: Role): void   // remapAllies + 파티 표시 옮기기 (16.6에서 바뀜)
```

### 15.6 테스트

- 예상 상대: 역할별 기대 인원 합이 1 · 2 · 2, 밴 제외, 맵 픽률 사용과 시즌 픽률로 돌아가기, 맵 표에 없는 영웅은 0
- 예상 상성: 손으로 푼 가중 평균과 같음, 미러 제외, 상대를 한 명이라도 넣으면 지금과 같은 결과(74 · 71 · 68 그대로)
- 파티 조합: 2인큐·3인큐·같은 역할·시작 픽·빈 우리 팀 다섯 경우 모두 `evalHero`로 모든 조합을 직접 계산한 상위 5팀과 같음, 조합 total = 파티원 `evalHero` total 평균, 후보 규칙(역할, 밴, 고정 아군, 겹침 없음, 주력 필터는 나만), 같은 팀은 한 줄(지금 영웅을 그대로 쓰는 쪽), 기준선과 기준선이 없는 경우
- 상태: 파티 정리(범위, 중복, 최대 2), 역할을 바꾸면 파티 표시가 영웅을 따라감, 조합 복사 문구

### 15.7 커밋

1. `docs: 시작 픽과 2·3인큐 조합 설계 (PLAN 15장)`
2. `feat(core): 상대를 모를 때 예상 상성으로 시작 픽 추천`
3. `feat(ui): 시작 픽 표시 (자주 나오는 영웅, 예상 상성 설명)`
4. `feat(core): 2·3인큐 파티 조합 계산`
5. `feat(ui): 파티원 표시와 조합 추천 목록`
6. `docs: README에 시작 픽과 파티 조합`

## 16. 화면 개편과 역할 바꾸기 버그 (2026-12-08 요청)

요청 원문:

> - 영웅 이름만 있는게 아니라 얼굴사진도 같이 넣어달라고 하자. 맵도 마찬가지, 티어도
> - 공격 수비 포지션 이런것도 아이콘을 앞에 달아주자
> - 맵이랑 티어, 공격수비 정하는거는 맨위에 (헤더밑에) 길게 일자로 있음 좋겠음. 밴도 거기에 같이 있으면 좋을듯
> - 그리고 밴카드는 밴처럼 UI를 바꿔주면 좋겠다
> - 맵 사진이 section.band.board 쪽에 어느 부분에 알잘딱으로 깔렸으면 좋겠음
> - 이제 그 정보들이 다 위로 올라가면 나에게 추천해주는 1위 영웅 박스를 우리팀 영웅 리스트에 끼워넣어도 될듯. 내 영웅이니까 디자인은 튀게, 탱/딜/힐 내림차순 위치 맞춰서. 해당 카드에는 바로 보이는 꼭 필요한 정보만 (시즌 티어, 맵 티어, 누구에게 유리하고 누구에게 불리한지, 누구랑 시너지 나는지 등등)
> - 영웅 추천 카드 아래 운영법 보기 CTA는 삭제해도 될듯 어차피 바로아래에 있어서
> - 최대한 스크롤 안 하고 한 화면에서 해결하면 좋겠음. 차라리 메인섹션에 추천영웅 카드 없애서 자리 남으니까 오른쪽에 사이드패널 느낌으로 article#panel.panel 요 내용을 넣으면 좋을듯
> - 위에꺼랑 연계된 내용으로, 우리팀 영웅 리스트 안에 있는 내 영웅 추천 카드를 누르면 아래 섹션에 있었던 추천 영웅들 선택하는 UI (모달이나 드롭다운. 알아서..)가 펼쳐지게 해도 좋을듯. 그럼 이제 영웅 바꿀때마다 우측 사이드패널 정보랑 같이 볼수도 있고
> - 그럼 이제 아래섹션(두번째섹션)에 있는 정보를 다 위로 옮겼으니 아래섹션에는 가중치 조절 박스만 남게되는거임
> - 그리고 버그 하나 있는데 우리팀 네개 다 정해놓고 내 포지션 바꿔도 우리팀 그대로 남아있음. (ex. 우리팀 탱 이미 있어도 내가 탱으로 바꾸면 거기서 또 좋은탱 추천해줌) 이부분은 뭐 어케든 바꿔야함

이 장의 배치가 R2(1위 카드 · 순위 목록)와 15.3의 화면 설명을 대신합니다. 점수 공식과 데이터는 그대로입니다.

### 16.1 정한 것

1. **[해석]** 영웅 얼굴 · 맵 · 티어 그림: 공식 초상화, 맵 스크린샷, 랭크 엠블럼은 모두 블리자드 이미지라서 처음 정한 규칙("블리자드 공식 이미지와 로고는 쓰지 마. 텍스트와 직접 그린 아이콘만.")에 걸립니다. 그래서 **직접 그린 SVG**로 넣었습니다(16.5). 공식 이미지로 바꾸려면 이 규칙을 바꿔야 해서 따로 여쭙니다. → 여쭌 뒤 영웅 · 맵은 공식 이미지로 바꿨습니다(17장). 직접 그린 아바타와 맵 풍경은 이미지가 없을 때 대신 보입니다.
2. **[해석]** 공격 · 수비 버튼에 칼과 성탑, 내 역할 버튼에 역할 아이콘, 밴 라벨에 금지 표시를 앞에 붙입니다.
3. **[변경]** 헤더 밑에 **설정 줄** 하나: 맵 · 공수 · 티어 · 밴. 맵은 드롭다운 대신 맵 그림이 있는 버튼이고, 누르면 모드별로 그림과 이름이 나오는 선택 창이 열립니다. 쟁탈 맵이면(**19장에서 바뀜**: 공수가 없는 쟁탈 · 밀기 · 플래시포인트 맵이면) 공수 버튼을 끄고 라벨을 `공수 구분 없는 맵`으로 바꿉니다. 내 역할은 우리 팀 머리로 옮깁니다(우리 팀 줄 안에 내 카드가 들어가므로).
4. **[해석]** **밴 카드**: 빨간 바탕, 흑백 아바타에 빨간 사선, 이름에 취소선. ×로 해제합니다.
5. **[해석]** **보드 배경**: 고른 맵의 풍경을 흰 실루엣 세 겹으로 보드 아래쪽에 옅게(투명도 9~17%) 깔고, 오른쪽 아래에 맵 이름을 크고 옅게 씁니다. 파랑 · 빨강 경계는 기울어진 선이었는데, 가운데 1위 카드가 빠지면서 상대 팀 슬롯을 가로질러 두 팀 사이 틈으로 곧게 바꿨습니다.
6. **[변경]** 보드 가운데 1위 카드를 없애고 **우리 팀 줄의 내 자리에 내 카드**를 끼웁니다. 자리는 탱커 · 딜러 · 딜러 · 지원 · 지원 순에서 내 역할 첫 칸입니다(탱커면 맨 위, 딜러면 둘째, 지원이면 넷째). 흰 바탕과 주황 테두리로 눈에 띄게 하고, 보이는 것은 머리(`나` · 역할 · 순위), 영웅과 점수, 시즌 등급 · 이 맵 등급(· 나무위키 맵 추천), `유리`(상성 +0.5 이상인 상대) · `불리`(−0.5 이하) · `시너지`(+0.5 이상인 아군)뿐입니다. 시작 픽이면 유리 · 불리는 자주 나오는 영웅 기준이고 한 줄 안내가 붙습니다. 이유 칩, 점수 분해, 운영법은 오른쪽 패널과 추천 목록에 있습니다.
7. **[변경]** `운영법 보기` 버튼은 지웁니다.
8. **[변경]** **한 화면**: 1180px 이상에서는 왼쪽 보드, 오른쪽 운영법 패널입니다. 패널은 창 높이에 맞춰 붙어 있고(sticky) 안에서 스크롤합니다. 1440×900에서 스크롤 없이 설정 줄, 보드 전체, 패널 위쪽(점수 분해, 게임 플랜)이 보입니다. 그보다 좁으면 패널은 보드 아래로 갑니다.
9. **[해석]** **추천 목록은 내 카드를 누르면 열리는 시트**입니다. 넓은 화면에서는 보드 위를 덮고(패널은 보이게), 좁은 화면에서는 아래에서 올라옵니다. 넓은 화면에서 영웅을 고르면 목록은 열린 채 내 카드와 패널이 바뀌어 옆에서 비교할 수 있고, 좁은 화면에서는 목록을 닫고 내 카드로 돌아갑니다. 닫기는 내 카드 다시 누르기, ×, Esc, 바깥 누르기(패널과 선택 창은 빼고)입니다. 드롭다운은 목록 줄이 커서(이유 칩, 별) 맞지 않고, 모달은 패널을 가려서 비교할 수 없어 시트로 했습니다.
10. **[해석]** 2·3인큐 조합 상자도 이 시트 맨 위로 옮기고, 파티 줄에는 1위 조합 한 줄과 `조합 보기`를 둡니다. 조합을 적용하면 시트를 닫아 바뀐 보드를 보여 줍니다. 파티가 있을 때 순위 목록 위에는 `나만 바꿀 때` 제목을 붙입니다.
11. **[변경]** 아래 영역에는 점수 설명 · 가중치 상자만 남습니다.
12. **[변경]** **역할을 바꾸면 겹치는 우리 팀 영웅을 뺍니다** (버그 수정, 16.2). 지금까지는 우리 팀 넷을 새 슬롯에 다시 나눌 때 맞는 슬롯이 없으면 역할이 다른 슬롯에 그대로 두어서, 탱커가 있는데 내가 탱커로 바꾸면 탱커가 둘인 팀으로 계산했습니다. 한 팀은 탱커 1 · 딜러 2 · 지원 2이므로 이제는 새 역할 슬롯 하나가 사라지면 그 슬롯 영웅을 빼고(그 아군이 나와 역할을 맞바꾼 것으로 봄) 알림으로 알립니다. 역할을 되돌리면 다시 넣습니다.
13. **[변경]** 같은 이유로 **영웅 선택 창은 그 슬롯 역할 영웅만** 보여 줍니다(역할 탭은 밴할 때만). 다른 역할 영웅을 검색하면 어느 슬롯을 눌러야 하는지 알려 줍니다. 전에 저장된 상태에 역할이 맞지 않는 영웅이 있으면 불러올 때 맞는 슬롯으로 옮기고, 맞는 슬롯이 없으면 뺍니다(상대 팀도 같음).

### 16.2 역할 바꾸기 규칙

```
우리 팀 슬롯 역할 = [탱커, 딜러, 딜러, 지원, 지원]에서 내 역할 첫 칸을 뺀 넷
  나 탱커 → [딜, 딜, 지원, 지원]   나 딜러 → [탱, 딜, 지원, 지원]   나 지원 → [탱, 딜, 딜, 지원]

내 역할 A → B
  1. 슬롯 역할이 그대로인 영웅은 그 자리에
  2. 나머지는 같은 역할 빈 슬롯 중 첫 칸으로, 없으면 뺌 → B 영웅 한 명이 빠지고 A 빈 슬롯이 하나 생김
  3. 뺀 영웅은 기억(최대 4명, 저장하지 않음). 나중에 내가 그 영웅의 역할을 떠나면 빈 슬롯에 다시 넣음(한 번에 한 명).
     밴했거나 이미 우리 팀에 있으면 기억에서 지움
  4. 파티 표시는 영웅을 따라감. 뺀 파티원의 표시는 A의 빈 슬롯으로(그 친구가 A를 맡음).
     비어 있던 파티 슬롯은 번호와 역할이 같으면 그대로, 아니면 [그 슬롯 역할, A] 순으로 빈 슬롯을 찾고, 없으면 지움.
     다시 넣은 영웅이 파티원이었으면 남는 파티 표시를 그 슬롯으로
  5. 되돌리기 · 예시 조합 · 모두 비우기는 기억을 지움

저장된 상태를 불러올 때: 우리 팀 · 상대 팀을 슬롯 역할에 맞게 1 · 2처럼 다시 놓음. 맞는 슬롯이 없는 영웅과 그 파티 표시는 뺌
```

예시 조합(딜러, 라인하르트 · 정크랫 · 모이라 · 주노, 한국 · 전체 유저)에서:

| 바꾸기 | 우리 팀 | 알림 |
|---|---|---|
| 딜러 → 탱커 | 빈 딜러 · 정크랫 · 모이라 · 주노. 추천은 탱커만(1위 윈스턴) | `라인하르트는 내가 탱커를 맡아서 우리 팀에서 뺐어요. 역할을 되돌리면 다시 넣어요.` |
| 탱커 → 딜러 | 라인하르트 · 정크랫 · 모이라 · 주노 | `라인하르트를 다시 넣었어요.` |
| 딜러 → 지원 | 라인하르트 · 정크랫 · 빈 딜러 · 주노 | `모이라는 내가 지원을 맡아서 우리 팀에서 뺐어요. 역할을 되돌리면 다시 넣어요.` |

### 16.3 화면

```
헤더      제목 · 출처 줄                                [되돌리기] [예시 조합] [모두 비우기] [조합 복사]
설정 줄   맵 [그림 리알토 · 호위 ▾]   공수 [칼 공격][탑 수비]   티어 [배지 다이아몬드 · 마스터 ▾]   밴 [둠피스트 ×] [+ 밴 추가]
본문      ┌ 보드 (맵 그림을 깔고) ────────────────────────┐  ┌ 운영법 패널 ─────────┐
          │ 우리 팀  내 역할 [탱커][딜러][지원] │ 상대 팀  0/5 │  │ 아나 67점, 시즌 · 이 맵 │
          │ 라인하르트                          │ 탱커 선택     │  │ 상성 · 메타 · 맵 · 시너지 │
          │ 정크랫                              │ 딜러 선택     │  │ 게임 플랜              │
          │ 겐지                                │ …            │  │ 상대별 상성 · 상대법     │
          │ ┏ 나 · 지원 · 시작 픽 1위  다른 영웅 ▾┓│              │  │ 아군과의 호흡           │
          │ ┃ 아나 67점 · 시즌 S · 이 맵 S        ┃│ 자주 나오는 영웅│  │ 맵 · 통계              │
          │ ┃ 유리 … / 불리 … / 시너지 …          ┃│              │  │ (창 높이, 안에서 스크롤) │
          │ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛│              │  └──────────────────────┘
          │ 주노                                │       리알토  │
          │ 파티 … 3인큐 1위 … 평균 74 [조합 보기]  │              │
          └───────────────────────────────────────────────────┘
아래      ▸ 점수는 이렇게 매깁니다 · 가중치 조절
```

| 폭 | 배치 |
|---|---|
| 1180px 이상 | 보드와 운영법 패널 두 칸. 추천 목록은 보드를 덮음 |
| 701~1179px | 설정 줄이 두 줄로 접힘. 패널은 보드 아래. 추천 목록은 아래에서 올라옴 |
| 700px 이하 | 설정 줄 세로. 우리 팀(내 카드 포함) → 상대 팀 → 패널 |

### 16.4 새 문구

| 위치 | 문구 |
|---|---|
| 설정 줄 | 라벨 `맵`, `공수`(쟁탈 맵 `공수 구분 없는 맵`, 맵 없음 `공수 (맵 선택 시)`. 19장: 쟁탈 · 밀기 · 플래시포인트 맵), `티어`, `밴`. 맵 버튼 `{맵}` + `{모드}`(쟁탈은 `· 공수 구분 없음`. 19장: 쟁탈 · 밀기 · 플래시포인트), 맵 없음 `맵 선택 안 함` / `고르면 맵 성적이 들어가요`. 밴 `+ 밴 추가`, 해제 버튼 이름 `{영웅} 밴 해제` |
| 맵 선택 창 | 제목 `맵 선택`, 첫 버튼 `맵 선택 안 함`, 모드별 제목 |
| 우리 팀 머리 | `내 역할` [탱커] [딜러] [지원] |
| 내 카드 | 머리 `나` + `{역할} · 추천 1위` / `시작 픽 1위` / `내 선택 · 전체 {n}위`, 오른쪽 `다른 영웅`(열렸을 때 `닫기`). 배지 `시즌 {등급}` `이 맵 {등급}` `나무위키 맵 추천`. 줄 `유리` `불리` `시너지`. 시작 픽 `상대를 넣기 전이라 {맵}에서 자주 나오는 영웅 기준이에요.`(맵이 없으면 `이번 시즌에`). 버튼 이름 `{영웅} {점수}점, 내 픽 {라벨}. 추천 영웅 목록 열기`(열렸을 때 `닫기`). 추천이 없을 때 `조건에 맞는 영웅이 없습니다. 밴 목록이나 주력 영웅 필터를 확인하세요.` |
| 파티 줄 | `{n}인큐 1위` `나 {영웅} · {역할} {영웅}` `평균 {N}` + `조합 보기`. 조합이 없을 때 `조건에 맞는 조합이 없어요. 밴 목록이나 주력 영웅 필터를 확인하세요.` |
| 추천 목록 | 제목은 그대로(`추천 순위 · {역할}` / `시작 픽 추천 · {역할}`), `주력 영웅만`, 닫기 버튼 이름 `추천 목록 닫기`, 파티가 있을 때 `나만 바꿀 때`, 줄 버튼 이름 `{영웅} {점수}점, 내 픽으로 보기` |
| 역할 바꾸기 알림 (4.5초) | `{영웅}은/는 내가 {역할}을/를 맡아서 우리 팀에서 뺐어요.` + `역할을 되돌리면 다시 넣어요.` / `{영웅}을/를 다시 넣었어요.` |
| 영웅 선택 창 | 제목 `우리 팀 · {역할} 슬롯` / `상대 팀 · {역할} 슬롯` / `밴할 영웅`. 다른 역할 영웅을 검색하면 `{영웅}은/는 {역할}이에요/예요. {역할} 슬롯을 눌러 넣어 주세요.` |
| 지운 것 | `운영법 보기` 버튼, 1위 카드와 그 문구(15.4의 `시작 픽 1위 · {역할}` 줄은 내 카드 머리와 안내로), 맵 드롭다운 |

### 16.5 직접 그린 그림 (`src/ui/art.ts`)

- **영웅 아바타**: 영웅 id 해시로 정한 색의 둥근 사각형에 이름 첫 글자, 오른쪽 아래에 역할 아이콘. 24 · 36 · 60px 세 크기로 슬롯, 내 카드, 추천 목록, 패널, 선택 창, 밴 카드, 칩에 씁니다.
- **맵 풍경**: 맵마다 테마와 색 다섯 개(하늘 위 · 아래, 먼 · 중간 · 가까운 실루엣)를 표로 두고(31개), 테마 20가지(설산, 사원, 도시, 네온, 해안, 열대, 사막, 성, 놀이공원, 경기장 등)가 산 · 탑 · 건물 · 돔 · 야자수 · 파도 · 로켓 · 관람차 · 다리 같은 도형을 세 겹으로 쌓습니다. 모양의 흔들림은 맵 id로 시드한 난수라 늘 같은 그림입니다. 표에 없는 새 맵은 모드별 기본 테마와 해시 색으로 그립니다. 맵 버튼과 선택 창은 색 그림의 가운데를 2:1로 잘라 쓰고, 보드 배경은 흰 실루엣으로 씁니다. 게임 화면을 옮긴 것이 아니라 맵 배경이 된 곳의 분위기를 도형으로 그린 것입니다.
- **티어 배지**: 전체 유저는 원, 브론즈~플래티넘은 육각형에 갈매기표 0~3개, 에메랄드는 팔각형, 다이아몬드는 보석, 마스터는 날개 단 보석, 그랜드마스터+는 거기에 왕관. 색은 티어 색입니다.

그림도 코드와 같이 MIT입니다(LICENSE-DATA.md 4번).

### 16.6 코드

```ts
// src/core/state.ts
export function placeTeam(d, ids, roles): { slots: (HeroId | null)[]; out: HeroId[] }  // 슬롯 역할에 맞게 놓기 (16.2의 1 · 2)
export interface RoleChange { out: HeroId[]; back: HeroId[]; bench: Benched[] }
export function changeRole(s, d, role, bench: Benched[] = []): RoleChange              // remapAllies를 대신함
// norm()은 마지막에 우리 팀 · 상대 팀을 슬롯 역할에 맞춤 (fixTeams)

// src/types.ts
export interface Benched { id: HeroId; party: boolean }   // 역할을 바꿀 때 뺀 영웅

// src/ui/art.ts (새 파일)      avatar(id, size?) · tierEmblem(t) · mapThumb(m) · mapBackdrop(m)
// src/ui/mappick.ts (새 파일)  initMapPicker · openMapPicker · closeMapPicker
// src/ui/board.ts             설정 줄(renderSetup), 내 카드(meHTML, syncMeBtn), 파티 1위 줄
// src/app.ts                  추천 목록 열고 닫기(openSheet, closeSheet), 역할 알림(roleNote), 패널 높이(measure → CSS --ptop)
// src/ctx.ts                  rkOpen(목록 열림), bench(뺀 영웅). 둘 다 저장하지 않음
```

### 16.7 테스트

- `tests/state.test.ts`에 역할 바꾸기 6개: 딜러→탱커(라인하르트를 빼고 추천은 탱커만, 되돌리면 다시 넣음), 딜러→지원, 탱커 슬롯이 비어 있으면 아무도 빼지 않음, 밴한 영웅은 기억에서 지움, 떠나는 역할이 그 영웅 역할일 때만 다시 넣음, 불러올 때 고치기(우리 팀 · 상대 팀 · 파티 표시). 파티 표시 테스트는 새 규칙에 맞게 고치고 하나를 더했습니다(파티원이 빠졌다가 돌아옴). 모두 108개.
- 화면은 저장소 밖 jsdom 스크립트로 눌러 보며 확인했습니다. 역할별 내 카드 자리, 목록 열고 닫기와 포커스(마우스, 키보드, Esc, 바깥, ×), 넓은 · 좁은 화면에서 고른 뒤, 역할 알림과 되돌리기, 맵 선택 창, 밴 카드, 슬롯 역할 고정 안내, 시작 픽과 3인큐 조합 적용을 봤습니다. Edge headless로 1440×900(밝은 · 어두운 테마), 1024×768, 390px 화면도 찍어 봤습니다.

### 16.8 커밋

1. `fix: 역할을 바꾸면 겹치는 우리 팀 영웅을 빼고 되돌리면 다시 넣음`
2. `feat(ui): 직접 그린 영웅 아바타 · 맵 그림 · 티어 배지`
3. `feat(ui): 설정 줄, 우리 팀 안 내 카드, 오른쪽 운영법 패널, 추천 목록 시트`
4. `docs: 화면 개편과 역할 바꾸기 (PLAN 16장, README, 데이터 라이선스)`

## 17. 공식 이미지: 영웅 초상화와 맵 이미지 (2026-12-08 요청)

요청 원문:

> athena 사이트나 owc 사이트에 있는 이미지 쓰면 안돼?
>
> 공식 이미지를 사용해줘

두 사이트의 이미지는 모두 Blizzard 것입니다. owc는 데이터 릴리스(`guide-data-*`)에 영웅 초상화와 맵 이미지를 넣어 두었고, ATHENA는 Blizzard CDN과 Fandom 위키의 이미지를 바로 불러 씁니다. Blizzard 법률 FAQ는 웹 페이지에 Blizzard 이미지를 쓰는 것을 "일정한 한도 안에서" 허락합니다(비상업 · 개인 용도, 저작권 · 상표 고지 유지, 고치지 않음, 언제든 거둘 수 있음). 그래서 처음 규칙("블리자드 공식 이미지와 로고는 쓰지 마")을 **이미지에 한해** 바꾸고, 남의 서버를 바로 부르는 대신 owc 릴리스의 이미지를 레포에 두고 씁니다.

### 17.1 정한 것

1. **[변경]** 영웅 초상화 54장(256×256 WebP, 8~19KB)과 맵 이미지 31장(200×112~125 WebP, 4~8KB)을 owc 릴리스 `public/guide-images/`에서 꺼내 `public/data/img/heroes/<영웅 id>.webp`, `public/data/img/maps/<맵 slug>.webp`에 둡니다. 모두 833KB. 주간 갱신이 같이 갱신합니다.
2. **[해석]** 티어 배지는 직접 그린 것 그대로입니다. owc 릴리스에 랭크 엠블럼이 없고, 받으려면 Blizzard CDN에서 따로 받아야 합니다. 로고도 쓰지 않습니다. → **18장에서 바꿈**: 랭크 엠블럼을 Blizzard 서버에서 받아 씁니다. 로고는 여전히 쓰지 않습니다.
3. **[해석]** 네온 교차로는 owc 릴리스에 3840×2077 JPG(1.9MB)로만 들어 있습니다. 그대로 올리면 맵 선택 창을 열 때마다 1.9MB를 받게 되어, 가운데를 16:10으로 잘라 다른 맵과 비슷한 200×125 WebP(6KB)로 한 번 줄였습니다(Pillow, 품질 80). 주간 갱신은 owc에서 쓸 수 있는 이미지를 얻지 못하면 **커밋된 이미지를 그대로 쓰므로** 이 파일이 남고, owc가 WebP를 내면 그것으로 바뀝니다.
4. **[해석]** 이미지를 못 받으면(파일 없음, 연결 끊김) 그 자리는 16장의 직접 그린 그림으로 보입니다. 아바타는 초상화 밑에 글자 아바타를 깔아 두고 초상화만 지우고, 맵은 그린 풍경으로 바꿉니다. 한 번 실패한 주소는 다시 그릴 때 또 요청하지 않습니다.
5. **[해석]** 보드 배경의 맵 이미지는 보드 전체에 깔되, 흐리게(blur 2px) 하고 `mix-blend-mode: luminosity`로 파랑 · 빨강 팀 색에 물들여 투명도 34%로 둡니다. 위로 갈수록 투명해서 팀 이름 · 슬롯 글자가 잘 읽힙니다. 좁은 화면에서는 우리 팀 위쪽 190px에만 깝니다.
6. **[변경]** 바닥글에 Blizzard 고지(`©2016 Blizzard Entertainment, Inc. All rights reserved. Overwatch is a trademark or registered trademark of Blizzard Entertainment, Inc. in the U.S. and/or other countries.`)와 이미지 출처, "Blizzard가 만들거나 승인 · 후원한 것이 아님"을 적습니다. Blizzard 저작권 고지 페이지에는 기호가 ®로 찍혀 있지만 저작권 기호 ©로 씁니다.

### 17.2 파이프라인

```
readOwcArchive(gz)
  JSON 두 개 (전과 같음)
  readOwcImages: 아카이브 안 이름을 영웅 id와 guide.json 맵의 image('./guide-images/maps/리알토.webp')로 정해 메모리로 꺼냄
                 image는 './guide-images/maps/' 바로 아래 파일만 받음. 아카이브의 이름을 파일을 쓸 경로로 쓰지 않음
                 WebP 머리(RIFF · VP8 / VP8L / VP8X)를 읽어 WebP가 아니거나 200KB · 1024px를 넘으면 빼고 까닭을 적음
buildData       이미지가 있는 영웅 · 맵에 img = 내용 SHA-256 앞 8자리. BuiltData.images = { heroes: id → 바이트, maps: slug → 바이트 }
keepPrevImages  img가 없는 영웅 · 맵은 커밋된 이미지(prev)를 그대로 씀
validateData    6. 이미지: img가 있으면 파일이 있고, WebP이고, 상한 안이고, 해시가 맞는지(오류). 없으면 주의. 영웅 id 모양(파일 이름에 씀)
writeBuilt      img/heroes · img/maps에 바이트 그대로. 더는 없는 .webp는 지움
readBuilt       img 값이 있는 것만 읽음 (쓰고 다시 읽으면 같은 값)
update-data     쓰지 못한 owc 이미지와 까닭, 커밋된 것을 그대로 쓴 것을 실행 요약에 '정보'로
```

- 사이트는 `data/img/heroes/<id>.webp?v=<img>`로 부릅니다. 이미지가 바뀌면 해시가 바뀌어 새로 받습니다.
- `.gitattributes`에 `*.webp binary`.

### 17.3 코드

```ts
// scripts/lib/webp.ts (새 파일)   webpSize(b) → {w, h} | null · imageProblem(b, {maxBytes, maxSide}) → 까닭 | null
// scripts/fetch-owc.ts           mapImageName(mp) · readOwcImages(gz, heroes, maps) → { heroes, maps, skipped }
// scripts/build-data.ts          imageHash(b) · keepPrevImages(cur, prev) → ['맵 네온-교차로', …]
// scripts/lib/io.ts              writeBytes · readBytes · removeStale(dir, keep, ext)  (removeStaleJson을 대신함)
// scripts/config.ts              CONFIG.owc.heroImages · CONFIG.owc.site · CONFIG.image = { maxBytes: 200_000, maxSide: 1024 }
// src/types.ts                   HeroBase.img? · MapBase.img?
// src/ui/art.ts                  avatar에 초상화 img, mapThumb · mapBackdrop은 맵 이미지(없으면 그린 그림), installImageFallback()
```

### 17.4 테스트

- `tests/webp.test.ts`: VP8 · VP8L · VP8X 머리에서 가로 · 세로, WebP가 아니거나 잘렸거나 뒤에 붙은 것, 상한.
- `tests/owc-images.test.ts`: 아카이브에서 꺼내기와 거르기(없음, 너무 큼, JPG, 이상한 image 값 `../../../etc/passwd`), `mapImageName`.
- `tests/build-data.test.ts`: img 해시, 파일 키, keepPrevImages, 쓰고 다시 읽기, 없어진 이미지 지우기.
- `tests/validate.test.ts`: 이미지가 없으면 주의만, 파일 없음 · WebP 아님 · 너무 큼 · 해시 다름 · img 없이 파일만 · 목록에 없는 영웅이면 오류, 영웅 id 모양.
- `tests/equivalence.test.ts`: 실제 2026-12-06 릴리스에서 초상화 54장, 맵 이미지는 네온 교차로만 없음. 프로토타입과 비교할 때는 img를 뺌. 모두 122개.
- 화면은 jsdom 스크립트(아바타마다 초상화 · 글자 · 역할 아이콘, 맵 버튼 · 선택 창 · 보드 배경 이미지, 이미지를 못 받았을 때 그린 그림으로 바뀌고 다시 요청하지 않음)와 Edge headless 스크린샷(1440×1000 밝은 · 어두운 테마, 390px, 맵 선택 창, 영웅 선택 창, 추천 목록, 이미지를 일부러 지운 빌드)으로 확인했습니다.

### 17.5 커밋

1. `feat(data): owc 묶음에서 영웅 초상화 · 맵 이미지를 꺼내 검사하고 public/data/img에 씀`
2. `feat(data): 영웅 초상화 54장 · 맵 이미지 31장 (블리자드 이미지, LICENSE-DATA 4번)`
3. `feat(ui): 영웅 초상화 · 맵 이미지 (못 받으면 직접 그린 그림), 바닥글에 Blizzard 고지`
4. `docs: 공식 이미지 (PLAN 17장, README)`

## 18. 랭크 엠블럼 (2026-12-08 요청)

요청 원문:

> 티어 배지도 공식 랭크 엠블럼으로 바꿔줘

17장의 규칙(Blizzard 이미지는 비상업 · 고지 유지 · 고치지 않음 한도 안에서, 레포에 두고 씀)을 랭크 엠블럼에도 그대로 적용합니다. 로고는 여전히 쓰지 않습니다.

### 18.1 엠블럼을 찾은 길

owc 릴리스에도, 받아 둔 ATHENA 페이지에도 Blizzard 엠블럼 주소는 없었습니다. ATHENA는 공개 스크립트(`/_next/static/`, `/data/`가 아님)를 보니 자기 서버의 사본(`/assets/icons/tier/*.webp`)을 써서 출처로 삼지 않았습니다. Blizzard 공식 사이트에서 엠블럼이 나오는 곳은 경력 페이지(`<img class="Profile-playerSummary--rank">`)뿐인데, 경력 페이지는 그 플레이어의 티어 하나만 보여 줍니다. 여러 사람의 경력 페이지를 열어 보지 않으려고 이렇게 찾았습니다.

1. OverFast API(비공식 Overwatch API, GitHub 공개)의 테스트용 경력 페이지에서 주소 모양을 확인했습니다: `https://static.playoverwatch.com/images/pages/career/icons/rank/Rank_<티어>Tier.<해시 40자리>.png`. 예전 모양은 `img/pages/…/Rank_<티어>Tier-<해시 10자리>.png`입니다.
2. 인터넷 아카이브의 주소 목록(`web.archive.org/cdx/search/cdx`)에서 이 폴더를 앞부분 검색하니 8개 티어(그리고 챔피언 `Rank_UltimateTier`)의 현재 파일 이름이 모두 나왔습니다.
3. Blizzard 서버에서 8장을 한 번씩 받았습니다. 모두 PNG이고 청크 CRC가 맞습니다.
4. 맞춰 본 것: 예전 이름의 해시 10자리는 파일 MD5의 앞 10자리였고, 에메랄드를 뺀 7장은 예전 이름(OverFast 테스트 페이지 2024~2025, 그랜드마스터는 인터넷 아카이브)의 해시와 MD5가 같습니다. 즉 같은 엠블럼이 이름만 바뀌어 이어진 것입니다. 에메랄드는 2026년 8월에 새 티어로 생긴 파일입니다.

Blizzard 서버에 보낸 요청은 모두 약 40건입니다: 조사 중 엠블럼 파일(옛 주소 확인 포함)과 공식 페이지 몇 쪽(robots.txt, 영웅 통계, 2026년 8월 패치 노트, 뉴스 2개, 로그인으로 넘어가는 경력 검색 첫 화면), 그리고 `npm run ranks:fetch` 한 번(8건). 연달아 보낸 요청 사이는 2~3초, User-Agent에는 레포 주소를 넣었습니다.

### 18.2 정한 것

1. **[변경]** 브론즈~그랜드마스터 티어 배지는 랭크 엠블럼입니다. PNG(80×80, 마스터 100×80, 그랜드마스터 118×80, 6~13KB, 모두 75KB)를 `public/img/ranks/<티어 소문자>.png`에 받은 바이트 그대로 둡니다. WebP로 바꾸지 않은 것은 "고치지 않음" 조건을 지키고, Blizzard 파일과 그대로 맞춰 볼 수 있게 하려는 것입니다.
2. **[해석]** '전체 유저'에는 공식 엠블럼이 없어 직접 그린 원 배지 그대로입니다.
3. **[해석]** '그랜드마스터+'(ATHENA의 그랜드마스터 = 그랜드마스터와 챔피언)에는 그랜드마스터 엠블럼을 씁니다. 챔피언 엠블럼은 쓰지 않습니다.
4. **[해석]** 주간 갱신에 넣지 않습니다. 엠블럼은 거의 바뀌지 않아서 Blizzard 서버에 매주 요청할 까닭이 없습니다. 바뀌면 `scripts/fetch-ranks.ts`의 파일 이름을 고치고 `npm run ranks:fetch`로 받습니다(README "랭크 엠블럼").
5. **[해석]** 엠블럼을 못 받으면 그 자리는 16장의 직접 그린 배지로 바뀝니다(초상화 · 맵 이미지와 같은 방식, `data-fb="r:<티어>"`). 한 번 실패한 주소는 다시 그릴 때 요청하지 않습니다.
6. **[해석]** 배지 칸은 26×20입니다. 80×80 엠블럼은 20×20으로, 마스터 · 그랜드마스터는 비율대로(25×20, 26×17.6) 들어가고, 직접 그린 배지는 가운데 20×20입니다. 요약 칸에서 3개까지 6px씩 겹치는 것은 그대로입니다.
7. **[변경]** 티어 목록 폭을 330px에서 350px로 늘렸습니다(배지 칸이 넓어져 '그랜드마스터+'가 두 줄로 꺾였음). 700px 이하에서는 목록을 티어 칸 오른쪽 끝에 맞춥니다. 좁은 화면에서는 티어 칸이 오른쪽 열이라 목록의 오른쪽 열(실버 · 플래티넘 · 다이아몬드 · 그랜드마스터+)이 화면 밖으로 나가던, 전부터 있던 문제입니다.
8. **[변경]** 바닥글, LICENSE-DATA 4 · 5번, README에 랭크 엠블럼 출처를 적고 "랭크 엠블럼은 쓰지 않음"을 지웠습니다.

### 18.3 코드

```ts
// scripts/lib/png.ts (새 파일)    pngSize(b) → {w, h} | null   서명, 첫 청크 IHDR, 청크마다 CRC, 끝의 IEND와 그 뒤에 붙은 것
//                                 pngProblem(b, {maxBytes, maxSide}) → 까닭 | null
// scripts/fetch-ranks.ts (새 파일) RANK_BASE · RANK_FILES(티어 → Blizzard 파일 이름) · RANK_DIR · rankFileName(t) · RANK_LIMITS(50KB · 256px)
//                                 main: 8장을 받아 모두 검사한 뒤에야 쓰고, 없어진 .png는 지움
// package.json                    "ranks:fetch": "node scripts/fetch-ranks.ts"
// src/ui/art.ts                   tierEmblem(t) → <img class="te" src=".../img/ranks/<t>.png" alt="" loading="lazy" data-fb="r:<t>">
//                                 drawnEmblem(t) (직접 그린 것, 비공개), installImageFallback에 r:<티어>
// src/styles.css                  .te 26×20, img.te { object-fit: contain }, 티어 목록 폭과 좁은 화면 위치
```

### 18.4 테스트

- `tests/png.test.ts`: IHDR에서 가로 · 세로, 잘림 · IEND 없음 · 뒤에 붙음 · CRC 틀림 · IHDR 없음, 상한.
- `tests/ranks.test.ts`: '전체'를 뺀 티어마다 Blizzard 파일 이름(`Rank_<티어>Tier.<40자리>.png`), 커밋된 파일이 티어마다 한 장이고 다른 파일이 없음, 모두 상한 안의 PNG. 모두 129개.
- 화면은 jsdom 스크립트(목록 9개 중 '전체 유저'만 그린 배지, 엠블럼 주소 · alt · lazy · data-fb, 요약 칸 3개, 하나를 못 받으면 그 자리만 그린 배지이고 다시 그려도 요청하지 않음, 모르는 티어 값은 지움)와 Edge headless 스크린샷(1440px 밝은 · 어두운 테마, 900px, 390px, 그랜드마스터+만, 엠블럼 폴더를 지운 빌드)으로 확인했습니다.

### 18.5 커밋

1. `feat(data): 랭크 엠블럼을 Blizzard 서버에서 받아 검사하고 public/img/ranks에 씀`
2. `feat(data): 랭크 엠블럼 8장 (블리자드 이미지, LICENSE-DATA 4번)`
3. `feat(ui): 티어 배지를 랭크 엠블럼으로 (못 받으면 직접 그린 배지), 바닥글 고지`
4. `docs: 랭크 엠블럼 (PLAN 18장, README)`

## 19. 맵의 공수 구분 (2026-12-08 요청)

요청 원문:

> 그리고 지금 화물맵을 선택했는데 공수구분없는 맵이라고 뜨면서 공격 수비를 못고르네? 이부분 수정해줄래? 호위랑 혼합은 공수 구분이 있어

### 19.1 원인

공수 구분(`sym`)을 나무위키 추천 픽으로 정하고 있었습니다. 공격 추천과 수비 추천의 영웅 목록이 같으면 공수 구분 없는 맵으로 봤고, 프로토타입 데이터와 같은 값이 나오는 규칙이었습니다. 그런데 나무위키 문서는 맵마다 적는 방식이 달라서 두 쪽으로 틀렸습니다.

- 호위 · 혼합 맵 5곳(66번 국도, 감시 기지: 지브롤터, 그림스뵈튼, 도라도, 네온 교차로)은 문서에 공격 · 수비 추천이 같게 적혀 있어서 공수 구분 없는 맵이 됐습니다. 화물 맵에서 공수를 고를 수 없던 것이 이것입니다.
- 밀기 맵 3곳(뉴 퀸 스트리트, 이스페란사, 콜로세오)은 문서에 공격 · 수비가 나뉘어 적혀 있어서 공수 버튼이 켜져 있었습니다.

### 19.2 정한 것

1. **[변경]** 공수가 있는지는 맵 모드로 정합니다. 호위 · 혼합만 공수가 있고, 쟁탈 · 밀기 · 플래시포인트는 없습니다(`scripts/config.ts`의 `MODE_SIDES`). 지금 데이터로는 호위 9곳 · 혼합 8곳이 공수가 있고, 쟁탈 7곳 · 밀기 4곳 · 플래시포인트 3곳이 없습니다. 위 8곳의 `sym`이 바뀝니다.
2. **[해석]** 공수가 없는 맵에서는 나무위키 공격 · 수비 추천을 합쳐 씁니다. 공격 쪽 순서대로 놓고, 수비 쪽에만 있는 영웅을 뒤에 붙입니다. 메모는 공격 쪽 것을 쓰고, 없으면 수비 쪽 것을 씁니다. 지금 데이터에는 두 쪽 메모가 서로 다른 영웅이 없습니다. 공수를 고를 수 없으니 한쪽만 쓰면 다른 쪽 추천이 빠지기 때문입니다. 그래서 밀기 3곳은 추천 픽이 늘어납니다(이스페란사: 공격 5명 · 수비 7명 → 10명, 뉴 퀸 스트리트 · 콜로세오 → 8명). 맵 점수의 추천 가산점(+0.4)도 합친 목록으로 줍니다.
3. **[해석]** `maps.json`의 `atk` · `def`는 문서에 적힌 그대로 두고, 합치는 것은 사이트의 `sideRecs`에서 합니다. 데이터는 출처 그대로 두고 해석은 코드에 두려는 것입니다.
4. **[해석]** 호위 · 혼합 5곳은 이제 공수를 고를 수 있지만, 문서의 공격 · 수비 추천이 같아서 어느 쪽을 골라도 점수는 같습니다. OW ATHENA 맵 통계에도 공수 구분이 없습니다. 공수를 고르면 추천 문구와 조합 복사 문구에 공격 · 수비가 붙습니다.
5. **[해석]** owc에 모르는 모드가 나오면 변환이 멈춥니다(새 맵의 slug가 없을 때와 같음). 주간 갱신은 ATHENA를 받기 전에 멈추고, `MODE_SIDES`에 그 모드를 넣으면 됩니다. 데이터 검증도 맵마다 모드를 아는지, `sym`이 모드와 맞는지 봅니다.
6. **[해석]** `public/data/maps.json`은 같은 입력(owc 2026-12-06 릴리스, 커밋된 ATHENA 통계)으로 다시 만들었습니다. 바뀐 값은 8곳의 `sym`뿐입니다. 다음 주간 갱신부터는 새 규칙으로 만듭니다.

### 19.3 코드

```ts
// scripts/config.ts         MODE_SIDES: 모드 이름 → 공수가 있는지 (쟁탈 false · 호위 true · 혼합 true · 밀기 false · 플래시포인트 false)
//                           modeHasSides(label): 모르는 모드면 오류
// scripts/build-data.ts     sym = !modeHasSides(mode.label)   (전: 공격 · 수비 추천의 영웅 목록이 같으면 true)
// scripts/update-data.ts    mapSlugsOf에서 모드도 확인 (ATHENA를 받기 전)
// scripts/validate-data.ts  맵마다 모드를 아는지, sym이 모드와 맞는지
// src/core/score.ts         sideRecs(m, side): 공수가 없는 맵은 공격 · 수비 추천을 합침
// src/types.ts              MapBase의 sym · atk · def 설명
```

화면 코드(`board.ts`, `panel.ts`, `state.ts`)는 전부터 `sym`을 보고 공수 버튼 · 라벨 · 문구를 정하므로 고치지 않았습니다.

### 19.4 테스트

- `tests/score.test.ts`: 공수가 있는 맵은 고른 쪽 추천만, 없는 맵은 합침(순서, 메모, 원래 데이터는 그대로), 공수가 없는 맵에서 수비 쪽에만 있는 영웅도 공격일 때 가산점을 받음.
- `tests/build-data.test.ts`: 쟁탈 맵에 공격 · 수비가 나뉘어 적혀 있어도 공수 없음, 호위 맵에 같게 적혀 있어도 공수 있음, 모르는 모드는 오류.
- `tests/validate.test.ts`: `sym`이 모드와 다르면 오류, 모르는 모드는 오류.
- `tests/equivalence.test.ts`: 프로토타입과 다른 것은 위 8곳의 `sym`뿐. 모두 134개.
- 화면은 jsdom 스크립트로 확인했습니다. 31개 맵 모두 모드대로 공수 버튼과 라벨이 나오고, 도라도에서 수비를 누르면 수비로 바뀌어 저장됩니다. 이스페란사(밀기)는 추천 줄이 합친 10명이고 공격 · 수비라는 말이 없으며, 수비 쪽에만 있는 캐서디와 공격 쪽에만 있는 리퍼가 모두 '나무위키 맵 추천' 칩을 받습니다.

### 19.5 커밋

1. `fix(core): 공수 구분이 없는 맵은 나무위키 공격·수비 추천을 합쳐서 씀`
2. `fix(data): 공수 구분을 맵 모드로 정함 (호위·혼합만 공격·수비가 있음)`
3. `docs: 맵의 공수 구분 (PLAN 19장, README)`

## 20. 작은 창: 게임 중에 빠르게 넣기 (2026-12-08 요청)

요청 원문:

> 혹시 이걸 이제 프로그램으로 만들어서 실제 인게임에서 실시간으로 우리팀 픽과 적팀 픽을 넣어서 바로 추천 픽을 뽑아주도록 할 수 있어?

> 1로 시작해줘

세 가지 안을 드렸습니다: ① 게임 위에 띄워 두고 사람이 빠르게 넣는 작은 창, ② Overwolf 앱, ③ 게임 화면을 읽는 프로그램. ①을 고르셨습니다.

### 20.1 정한 것

1. **[해석]** 게임 화면을 읽거나 게임에 입력을 보내지 않습니다. 영웅은 사람이 칩니다. 게임 화면을 읽어 경기 중에 조언하는 프로그램은 블리자드가 이용 약관 위반으로 본 적이 있어서(2018년 Visor), 사이트는 사람이 넣은 것만 씁니다.
2. **[해석]** 따로 설치하는 프로그램이 아니라 사이트 기능입니다. 맨 위 '작은 창' 버튼을 누르면 Chrome · Edge(116 이상)는 문서 PiP(Document Picture-in-Picture) 창을 엽니다. 다른 창 위에 늘 떠 있어서, 게임을 '테두리 없는 창 모드'로 하면 게임 위에 띄워 둘 수 있습니다. 문서 PiP가 없는 브라우저(Firefox, Safari 등)는 보통 팝업 창(400×700)으로 엽니다. 팝업은 다른 창 위에 늘 떠 있지는 않습니다. 전체 화면 모드에서는 어떤 창도 게임 위에 뜨지 않습니다.
3. **[해석]** 작은 창은 이 탭이 만든 문서라서 이 탭과 상태를 같이 씁니다. 작은 창에서 넣으면 이 탭이, 이 탭에서 바꾸면 작은 창이 바로 다시 그려지고, 되돌리기 기록도 하나입니다. 이 탭을 닫거나 새로 고치면 작은 창도 닫습니다. 이미 열려 있으면 버튼은 열린 창으로 갑니다.
4. **[해석]** 입력칸 하나에서 영웅 · 맵 · 명령을 찾습니다. 명령은 공격, 수비, 탱커, 딜러, 지원(힐러), 새 경기(초기화)입니다. 찾는 규칙(`src/core/search.ts`)은 이름이 같음 100 > 낱자로 풀어 앞부분이 맞음 80 > 자음만 쳤을 때 초성이 같음 70 > 초성 앞부분 60 > 이름 가운데 40 > 초성 가운데 30입니다. 낱자로 풀어 맞춰 보므로 받침이 다음 글자로 넘어가기 전 모양('라인'을 치는 중의 '랑')도 찾고, 입력기가 합친 겹자음(ㄻ, ㅄ)도 풀어서 봅니다. 영문 이름, id, 별명(디바, 디몬)도 찾습니다. 점수가 같으면 영웅(시즌 픽률 순) · 맵 · 명령 순이고, 6줄까지 보여 줍니다.
5. **[해석]** 넣을 곳(1 상대 팀 · 2 우리 팀 · 3 밴)만 정하면 칸은 영웅 역할로 정합니다(`src/core/quick.ts`). 같은 역할의 빈 칸이 있으면 앞쪽 빈 칸에 넣습니다. 다 찼으면 칸이 하나인 역할(상대 탱커, 우리 팀에서 내 역할 한 칸을 뺀 뒤 하나 남은 역할)은 그 칸의 영웅과 바꾸고, 둘인 역할은 누구 대신 넣을지 번호로 고릅니다. 경기 중에 상대가 영웅을 바꿨을 때 새 영웅 이름만 치면 되게 하려는 것입니다.
6. **[해석]** 밴된 영웅, 그 팀에 이미 있는 영웅, 우리 팀의 내 역할 자리(내가 탱커면 우리 팀 탱커)는 넣지 않고 까닭을 알립니다. 찾은 줄에도 흐리게 까닭이 보입니다. 상대 팀에 있는 영웅을 우리 팀에 넣는 것(미러)은 됩니다. 밴은 6명까지이고, 밴하면 두 팀에서 뺍니다(영웅 선택 창과 같음).
7. **[해석]** 키: Enter 넣기, ↑ ↓ 고르기, Esc 입력칸 비우기(바꿀 영웅을 고르는 중이면 그만두기), 입력칸이 비었을 때 1 · 2 · 3 넣을 곳, 입력칸이 비었을 때 Ctrl+Z 되돌리기(글자가 있으면 입력칸의 되돌리기). 한글을 치는 중의 Enter는 입력기마다 keydown이 다르게 와서, keyup에서 조합 중이 아닐 때만 받습니다.
8. **[해석]** 창에 보이는 것: 맵 · 공수, 내 역할 · 티어, 넣을 곳, 입력칸, 알림 한 줄, 상대 · 우리 · 밴 칸(×로 빼기, 빈 칸을 누르면 그 팀이 넣을 곳), 추천 5명(칩 2개, 누르면 내 픽). 우리 팀 줄에는 내 자리(추천 1위나 고른 영웅)도 보입니다. 티어 · 가중치 · 주력 영웅 · 파티는 큰 화면에서 바꿉니다. 꽉 찬 조합도 400×700 안에 들어가게 했고, 창이 더 작으면 스크롤합니다.
9. **[해석]** '새 경기'는 맵 · 공수(공격으로) · 두 팀 · 밴 · 고른 영웅을 비웁니다. 내 역할 · 티어 · 가중치 · 주력 영웅 · 파티 표시는 그대로이고, 되돌리기로 되돌릴 수 있습니다.
10. **[변경]** 큰 화면의 영웅 선택 창 검색도 같은 찾기 규칙을 씁니다. 겹자음 초성과 치는 중인 글자도 찾게 되고, 전에 찾던 것은 모두 그대로 찾습니다(검색어 288개로 전과 비교).
11. **[해석]** 600px 이하(휴대폰)에서는 버튼을 감춥니다. 휴대폰 브라우저에는 문서 PiP가 없고 팝업도 쓸모가 없어서입니다. 팝업이 막혀 있으면 '팝업이 막혀 있어요. 주소창에서 이 사이트의 팝업을 허용해 주세요'라고 알립니다.
12. **[해석]** 작은 창은 이 탭이 만든 빈 문서(about:blank)라서 이렇게 합니다. 이 사이트의 스타일시트는 규칙을 `<style>`로 옮기고(링크로 다시 받으면 받기 전에 스타일 없는 큰 아이콘이 잠깐 보이고 화면이 밀림), 규칙을 읽을 수 없는 다른 사이트의 시트(글꼴)는 `<link>`로 넣습니다. SVG 아이콘 묶음을 복사하고, 이미지 주소는 절대 주소로 쓰며(`src/ui/art.ts`), 이미지를 받지 못했을 때 직접 그린 그림으로 바꾸는 처리도 작은 창 문서에 설치합니다.

### 20.2 코드

```ts
// src/core/search.ts (새 파일)  fold(s): 소문자, 악센트 · 공백 · 문장 부호 빼기   jamo(s): 낱자로 (겹모음 · 겹받침 · 겹자음도 풂)
//                               nameScore(name, q) · namesScore(names, q) · search(items, names, q, limit)
//                               heroNames(h): 이름 · 별명 · 영문 · id
// src/core/quick.ts (새 파일)   planHero(s, d, target, id) → put | choose | ban | no(까닭)   applyPlan(s, plan, id, slot?)
//                               newMatch(s)   teamRoles(s, team)
// src/core/state.ts             MAX_BANS = 6 (norm과 영웅 선택 창이 같이 씀)
// src/ui/picker.ts              영웅 선택 창 검색을 namesScore로
// src/ui/quick.ts (새 파일)     openQuick(act) → 'pip' | 'popup' | 'open' | 'blocked'   renderQuick() (app.ts render 끝에서)
//                               copyStyles(doc), 찾기 · 키보드 · 누르기, 그리기(맵 · 공수 · 역할 · 넣을 곳 · 팀 · 추천)
// src/ui/art.ts                 이미지 주소를 절대 주소로, installImageFallback(doc = document)
// src/app.ts                    undo() · setRole(v) · select(id)를 함수로 빼서 작은 창과 같이 씀, '작은 창' 버튼
// index.html, src/styles.css    '작은 창' 버튼(600px 이하는 감춤), .qw 아래 작은 창 스타일
```

### 20.3 테스트

- `tests/search.test.ts`: 낱자 풀기(겹모음 · 겹받침 · 겹자음)와 다듬기, 점수 단계, 치는 중인 글자, 겹자음 초성, 영문 · 숫자, 스냅샷 영웅 찾기(이름 · 초성 · 영문 · id · 별명), 점수와 순서, limit.
- `tests/quick.test.ts`: 빈 칸에 넣기, 한 칸 역할은 바꾸기, 두 칸 역할은 고르기, 우리 팀의 내 자리, 밴된 영웅 · 이미 있는 영웅 · 미러, 밴 중복 · 6명, applyPlan(고른 칸 확인, 밴하면 두 팀에서 뺌), newMatch. 모두 152개.
- 화면은 jsdom 스크립트와 Edge headless 스크린샷으로 확인했습니다. jsdom 스크립트는 문서 PiP 창과 팝업을 jsdom 창으로 흉내 내고 49가지를 봅니다: 열기(창 크기, 스타일, 아이콘), 맵, 초성 · 치는 중인 글자 · 조합 중 Enter, 바꾸기, 번호로 고르기, 화살표, 이미 있음, Esc, 넣을 곳 숫자 키, 밴, Ctrl+Z, 공수 · 역할 · 새 경기 명령, 추천 누르기, ×로 빼기, 큰 화면에서 바꾸면 작은 창도 바뀜, 이미지 대체, 다시 열기, 팝업, 팝업 막힘. 스크린샷은 400×700에서 빈 상태 · 찾는 중 · 바꿀 영웅 고르는 중 · 꽉 찬 조합을 밝은 · 어두운 테마로 찍었습니다. headless에서는 실제 문서 PiP 창을 열 수 없어서 같은 출처의 빈 iframe으로 흉내 냈습니다.

### 20.4 커밋

1. `feat(core): 한글 검색 (이름 · 초성 · 치는 중인 글자 · 영문)`
2. `fix(ui): 영웅 선택 창 검색이 겹자음으로 합쳐진 초성과 치는 중인 글자도 찾음`
3. `feat(core): 빠른 입력 규칙 (넣을 곳만 정하면 칸은 영웅 역할로)`
4. `refactor(ui): 이미지 주소를 절대 주소로, 이미지 대체를 문서마다 설치`
5. `feat(ui): 작은 창 (게임 위에 띄워 두고 키보드로 맵 · 영웅을 넣는 창)`
6. `docs: 작은 창 (PLAN 20장, README)`

## 21. 파티원 혼자 바꿀 때 (2026-12-09 요청)

요청 원문:

> 지금 2인큐나 3인큐일 때 팀원이 모두 한꺼번에 바꿀만한 조합은 잘 알려주고 있는데 혼자서만 바꿀만한 픽은 내꺼만 확인할 수 있거든? 내꺼뿐만이 아니라 내 팀원들이 혼자 픽할만한 것들도 확인하고 싶어. 이에 대해서 수정해줘

### 21.1 정한 것

1. **[해석]** 파티원마다 그 사람만 바꿀 때의 순위를 냅니다. 나머지 아군과 나는 그대로 둡니다. 나는 내 카드의 영웅(고른 영웅, 없으면 1위)입니다.
2. **[해석]** 점수는 그 파티원 자신의 점수(6장 공식 그대로)입니다. 파티원의 아군은 나 + 다른 아군 3칸이고, 상대 · 맵 · 공수 · 가중치 · 티어는 내 순위와 같습니다. 내 순위가 '파티원은 그대로 두고 나만 바꿀 때'의 내 점수인 것과 같은 방식이라, 그 파티원이 이 사이트에서 자기 역할로 볼 순위와 같습니다. 파티 평균(조합 점수)이 아닌 것은, 파티원이 바꿀 때 달라지는 내 시너지까지 함께 보는 것은 조합 추천이 하기 때문입니다.
3. **[해석]** 후보는 그 슬롯 역할 영웅 중 밴, 다른 아군, 내 영웅을 뺀 것입니다. 지금 그 슬롯의 영웅도 넣어 '지금'으로 표시하고, 다른 영웅마다 지금보다 몇 점 높은지 낮은지 보여 줍니다. 상대 팀에 있는 영웅(미러)은 내 순위처럼 후보에 둡니다.
4. **[해석]** 주력 영웅 필터는 나에게만 적용합니다(15.1의 5와 같음). 파티원 순위에는 별 버튼이 없습니다. (**25장에서 바뀜**: 파티원 순위의 별은 그 파티원의 주력 영웅이고, 그 파티원의 필터가 따로 있음)
5. **[변경]** 추천 목록의 `나만 바꿀 때` 제목을 `혼자 바꿀 때`로 바꾸고, 그 아래 나 · 파티원 버튼으로 누구의 순위를 볼지 고릅니다. 파티원 순위의 영웅을 누르면 그 파티원 슬롯에 넣습니다(되돌리기 기록에 남음). 지금 영웅 줄은 누를 수 없습니다.
6. **[해석]** 누구의 순위를 보는지는 저장하지 않습니다. 내 카드를 눌러 열면 늘 내 순위이고, 역할을 바꾸거나 그 파티원 표시를 풀면 나로 돌아갑니다. 처음 보이는 줄 수(8줄)와 `전체 보기`는 내 순위와 같고, 지금 영웅이 위 8줄 밖이면 맨 아래에 붙여 늘 비교할 수 있게 합니다.
7. **[해석]** 보드 파티 줄에 `혼자 바꾸면`을 더합니다. 파티원마다 1위가 지금 영웅보다 점수가 높으면 `{역할} {지금} → {1위} +{차이}`, 아니면 `{역할} {지금} 그대로`, 슬롯이 비었으면 `{역할} 1위 {영웅}`입니다. 누르면 추천 목록을 그 파티원 순위로 엽니다. 차이는 화면에 보이는 0~100점끼리 뺀 값입니다.
8. **[변경]** (구현하며 고침) 세그먼트 버튼(내 역할 · 공수 · 혼자 바꿀 때 등)의 키보드 포커스 테두리가 `overflow:hidden`에 잘려 버튼 경계에 주황 줄만 보이던 것을, 버튼 안쪽에 그리게 했습니다.

### 21.2 새 문구

| 위치 | 문구 |
|---|---|
| 추천 목록 | 제목 `혼자 바꿀 때`, 버튼 `나` · `{파티원 영웅}`(비었으면 `{역할} 슬롯`), 파티원 버튼 이름 `파티원 {역할} {영웅}` |
| 설명 (나) | `파티원은 지금 영웅 그대로 두고 나만 바꿀 때예요.` |
| 설명 (파티원) | `{영웅}만 바꿀 때 그 파티원의 점수예요.`(빈 슬롯은 `비어 있는 {역할} 슬롯에 넣을 때 그 파티원의 점수예요.`) `나({내 영웅})와 다른 아군은 그대로예요. 누르면 그 슬롯에 넣어요.` 필터를 켰으면 `주력 영웅 필터는 나에게만 적용돼요.` |
| 파티원 순위 | `지금` 표시, 칩 `지금보다 +{n}` / `지금보다 −{n}` / `지금과 같은 점수`, 줄 버튼 이름 `{영웅} {점수}점, 지금보다 {n}점 높음(낮음), {역할} 파티원 슬롯에 넣기`, 없을 때 `넣을 수 있는 {역할} 영웅이 없습니다. 밴 목록을 확인하세요.` |
| 보드 파티 줄 | `혼자 바꾸면` + `{역할} {지금} → {1위} +{n}` / `{역할} {지금} 그대로` / `{역할} 1위 {영웅}` |
| 알림 | `{역할} 파티원: {전} → {후}` / `{영웅}을(를) {역할} 슬롯에 넣었어요` |

### 21.3 코드

```ts
// src/types.ts       Solo { slot; role; cur; ranking: Eval[] }
// src/core/party.ts  soloRankings(d, s, me) → Solo[] (파티원 슬롯 번호 순). 순서는 computeRanking과 같음(total ↓, 시즌 Meta ↓)
// src/ctx.ts         solos (render마다 다시 계산), soloTab (null = 나, 숫자 = 파티원 슬롯)
// src/app.ts         render에서 soloRankings(나 = 내 카드의 영웅). 버튼 data-solo(누구) · data-solo-open(보드 요약) · data-mate(넣기)
//                    openSheet(focusList, at: 'list' | 'combos' | 'solo')
// src/ui/list.ts     '혼자 바꿀 때' 머리, 내 순위(renderMine), 파티원 순위(renderMate)
// src/ui/board.ts    파티 줄의 '혼자 바꾸면'
```

### 21.4 테스트

- `tests/party.test.ts`: 파티가 없으면 빈 목록, `evalHero`로 직접 계산한 순위와 같음(아군 = 나 + 다른 아군 3칸), 후보(밴 · 다른 아군 · 나는 빠지고 지금 영웅은 들어감, 주력 필터는 쓰지 않음), 파티 조합에서 그 파티원의 점수와 끝자리까지 같음, 내 영웅이 없을 때, 시작 픽과 빈 파티원 슬롯. 모두 158개.
- 화면은 jsdom 스크립트(35가지: 파티 없음, 보드 요약 문구와 목록 1위 · 차이가 같음, 요약을 누르면 그 파티원 순위로 열림과 포커스, 버튼 이름, 지금 표시와 차이 칩, 나 · 지원으로 바꾸기, 넣기 · 알림 · 되돌리기, 내 카드로 열면 나, 8줄 밖의 지금 영웅, 전체 보기, 빈 슬롯, 파티를 풀거나 역할을 바꾸면 나, 주력 필터)로 확인했습니다. 15 · 16 · 18 · 19 · 20장 확인 스크립트도 다시 통과합니다(18장 스크립트는 20장에서 이미지 주소가 절대 주소로 바뀐 것에 맞춰 기대값만 고침). Edge headless 스크린샷은 1440px 보드와 추천 목록(밝은 · 어두운 테마), 390px 휴대폰 화면입니다.

### 21.5 커밋

1. `feat(core): 파티원 한 사람만 바꿀 때의 순위`
2. `feat(ui): 파티원마다 혼자 바꿀 때의 순위 (추천 목록, 보드 파티 줄 요약)`
3. `docs: 파티원 혼자 바꿀 때 (PLAN 21장, README)`

## 22. 예상 승률 (2026-12-10 요청)

요청 원문:

> 예상 승률 보여주는 기능도 추가해줘.

### 22.1 정한 것

1. **[해석]** 예상 승률은 지금 조합(우리 팀 5명과 상대 5명)으로 이길 확률의 추정치입니다. 점수(6장)와 따로 계산하고 가중치는 쓰지 않습니다. 추천 순서는 그대로 점수 순입니다. 그래서 점수 1위보다 예상 승률이 높은 영웅이 아래에 있을 수 있고, 화면에도 그렇게 적었습니다.
2. **[해석]** 모형은 영웅마다 승률을 더하는 가장 단순한 로지스틱 모형입니다.
   `로짓(예상 승률) = Σ우리 a − Σ상대 a + β · Σ(우리 i, 상대 j) 상성(i, j) + γ · (Σ우리 쌍 궁합 − Σ상대 쌍 궁합)`, `a = 로짓(영웅 승률)`.
   상성은 우리 5명과 상대 5명 사이 25쌍 모두(두 문서 평균, 6장의 `pairVal`, 평가 없음과 같은 영웅끼리는 0), 궁합은 같은 팀 10쌍입니다. 영웅 승률에는 그 영웅을 하는 사람들의 실력도 섞여 있어서, 이 값은 '그 영웅을 고르면 이만큼 이긴다'는 인과 효과가 아니라 통계로 본 추정치입니다.
3. **[해석]** 영웅 승률은 고른 티어의 OW ATHENA 맵 승률(맵을 고르지 않았거나 그 맵 표에 없으면 시즌 승률)입니다. 픽률이 낮아 표본이 적은 값은 당겨 씁니다.
   - 시즌: `(승률 × 픽률 + 50 × K시즌) / (픽률 + K시즌)`
   - 맵: `(맵 승률 × 맵 픽률 + 위 시즌 값 × K맵) / (맵 픽률 + K맵)`
   - `K맵 = max(1, c / 2.5)`, `K시즌 = 1 + c / (맵 수 × 5)`. c는 맵 승률의 잡음 크기로, 픽률 p인 칸의 잡음 분산을 c/p로 보고 칸마다 `(맵 승률 − 시즌 승률)² × p / 0.455 − 2.5 × p`의 중앙값으로 잽니다(0.455는 자유도 1 카이제곱의 중앙값). 2.5와 5는 전체 유저 표에서 픽률이 높은 영웅으로 잰 맵별 차이와 시즌 승률의 참 퍼짐(%p²)입니다.
   - 지금 데이터의 c: 전체 유저 1.9, 실버 8.7, 골드 7.2, 다이아몬드 30, 마스터 70, 그랜드마스터 215. 그래서 전체 유저는 맵 승률을 거의 그대로 쓰고(K맵 1), 그랜드마스터는 거의 시즌 승률로 당깁니다(K맵 86). 여러 티어를 고르면 합친 표에서 다시 잽니다.
4. **[해석]** β = 0.04, γ = 0.025입니다. 나무위키 평가 1점이 승률을 얼마나 바꾸는지는 경기 기록으로 잴 수 없어서 가정한 값입니다. 무작위 조합 400개에서 후보 영웅 사이로 세 항이 퍼지는 정도가 영웅 승률 : 상성 : 시너지 = 약 1 : 0.87 : 0.3이 되게 했습니다(기본 가중치 메타+맵 45 : 상성 40 : 시너지 15 = 1 : 0.89 : 0.33에 맞춤). 상대 한 명에게 '매우 유리'(+2)면 약 +2%p, 아군 한 명과 '매우 좋음'(+2)이면 약 +1.25%p입니다.
5. **[해석]** 비어 있는 칸은 그 칸 역할로 자주 나오는 영웅(15장 `likelyEnemies`: 고른 맵의 픽률, 밴 제외)을 픽률 비율로 섞은 기댓값입니다. 그 팀에 이미 있는 영웅은 빼고 섞습니다. 우리 팀 · 상대 팀 모두 같은 방법이라 두 팀이 다 비면 정확히 50%입니다. 영웅을 하나씩 넣을수록 값이 부드럽게 바뀝니다(점수의 상성 항이 상대를 한 명이라도 넣으면 예상 상성을 쓰지 않는 것과 다름).
6. **[해석]** 보여 주는 곳: 내 카드(점수 아래), 추천 목록 줄(이유 칩 앞), 파티원 순위 줄(21장), 파티 조합(평균 점수 아래), 운영법 패널(점수 분해 아래), 작은 창 추천(이름 옆). 줄마다 '그 픽을 했을 때 우리 팀 전체'의 값이고, 화면 읽기 이름에도 `, 예상 승률 N%`를 넣습니다. 정수 %로 보여 줍니다.
7. **[해석]** 운영법 패널에는 숫자와 함께 영웅 승률 · 상성 · 시너지가 50%에서 각각 몇 %p를 바꿨는지 보여 줍니다. 로짓 기여의 비율대로 (예상 승률 − 50%)를 나눠서 세 값의 합이 정확히 맞습니다. 그 아래에 팀 평균 승률, 25쌍 상성 합, 팀마다 궁합 합, 빈 칸을 채웠는지와 계산 방법을 적습니다.
8. **[변경]** 점수 설명의 제목을 `점수와 예상 승률은 이렇게 매깁니다 · 가중치 조절`로 바꾸고 예상 승률 문단을 더했습니다.
9. **[해석]** 조합 복사 문구에는 넣지 않았습니다(바꾸지 않음).
10. 확인한 분포: 맵마다 픽률 비례로 뽑은 조합 2,000개에서 전체 유저는 5% 지점 34%, 중앙 50%, 95% 지점 66%였고, 그랜드마스터는 36% · 50% · 63%였습니다. 준비와 후보 전체의 계산(추천 순위 계산 포함)은 5ms 안팎입니다.

### 22.2 새 문구

| 위치 | 문구 |
|---|---|
| 내 카드 | `예상 승률 {n}%` (점수 아래), 카드 이름 `{영웅} {점수}점, 예상 승률 {n}%, …` |
| 추천 목록 · 파티원 순위 · 작은 창 | `예상 승률 {n}%`, 줄 버튼 이름 `{영웅} {점수}점, 예상 승률 {n}%, …` |
| 파티 조합 | `예상 승률 {n}%` (평균 점수 아래), 적용 버튼 이름 끝에 `, 예상 승률 {n}%` |
| 운영법 패널 | 제목 `예상 승률`, `{n}%` `50%에서 시작해 세 가지를 더한 추정치`, 항목 `영웅 승률` `우리 팀 평균 {x}% · 상대 팀 평균 {y}% (이 맵 승률 / 시즌 승률)` · `상성` `우리 5명과 상대 5명, 25쌍의 상성 합 {합}` · `시너지` `팀 안 궁합 합 우리 {합} · 상대 {합}`, 값 `{±x.x}%p` |
| 패널 아래 설명 | (빈 칸이 있으면) `빈 칸(우리 {a}칸 · 상대 {b}칸)은 {맵}에서 그 역할로 자주 나오는 영웅으로 채웠어요.` `영웅 승률은 OW ATHENA 통계이고 픽률이 낮아 표본이 적으면 시즌 승률 · 50% 쪽으로 당겨 써요. 상성 · 시너지 효과의 크기는 경기 기록으로 잰 값이 아니라 가정한 값이에요. 추천 점수와 따로 계산해서 순서가 다를 수 있어요.` |
| 점수 설명 | 제목 `점수와 예상 승률은 이렇게 매깁니다 · 가중치 조절`, 예상 승률 문단 |

### 22.3 코드

```ts
// src/core/win.ts (새 파일)  BETA = 0.04, GAMMA = 0.025
//                            noiseOf(d) → { c, maps }   heroWinRates(d, map) → 영웅마다 당긴 승률(%)
//                            winPrep(d, s) → 상대 팀 쪽 합계(빈 칸은 자주 나오는 영웅의 기댓값)를 한 번만
//                            winChance(prep, team) → { p, parts, avg, filled, raw }   team = [나, 우리 팀 4칸]
//                            winShares(r) → 항목별 %p (합 = p − 50%)   teamOf(allies, me, swap?) → 우리 팀 칸
//                            상성 · 궁합 표(영웅 × 영웅)와 잡음 크기는 데이터마다 한 번 (WeakMap)
// src/ctx.ts, src/app.ts     ctx.win = winPrep(d, S) (render마다)
// src/ui/win.ts (새 파일)    winFor(me, swap?) · pct · wcHTML · wcLabel · winBlockHTML(패널)
// src/ui/board.ts · list.ts · combo.ts · panel.ts · quick.ts, src/styles.css, index.html
```

### 22.4 테스트

- `tests/win.test.ts` (16개): 잡음 크기(맵 승률이 시즌과 같으면 0, 멀리 벗어나면 큼), 당긴 승률(시즌은 50% 쪽, 맵은 시즌 쪽, 픽률이 낮을수록 많이, 맵 표에 없으면 시즌 값), 세 항을 하나씩 더한 값과 같음, 두 팀이 같은 영웅이면 50%, 두 팀을 맞바꾸면 1 − 승률, 빈 상대 칸 · 빈 우리 칸은 하나씩 넣은 로짓의 픽률 가중 평균, 두 팀이 다 비면 50%, 밴된 영웅은 섞지 않음, 항목별 몫의 합, 스냅샷 예시 조합 값.
- 화면은 jsdom 스크립트(20가지: 내 카드 · 패널 · 목록 8줄 · 조합 · 파티원 순위의 값이 core 계산과 같음, 화면 읽기 이름, 패널 항목과 몫, 빈 칸 설명, 맵 없음, 그랜드마스터)로 확인했습니다. 16 · 21장 스크립트는 화면 읽기 이름에 예상 승률이 들어간 것에 맞춰 기대값만 고쳤고, 15 · 18 · 19 · 20장 스크립트는 그대로 통과합니다. Edge headless 스크린샷은 1440px 보드 · 추천 목록 · 파티 조합 · 파티원 순위(밝은 · 어두운 테마), 390px 휴대폰, 작은 창입니다.

### 22.5 커밋

1. `feat(core): 예상 승률`
2. `feat(ui): 예상 승률 표시 (내 카드, 추천 목록, 파티 조합, 운영법 패널, 작은 창)`

## 23. 작은 창 다듬기: 전체 비우기, 영문 자판으로 쳐도 한글 (2026-12-10 요청)

요청 원문:

> 그리고 작은 창에서 전체 비우기 버튼도 추가해주고, 이게 오버워치 창이랑 작은창 왔다갔다 하면 계속 영어 타자로 바뀌어서 불편하니깐 한글 타자만 되게 바꿔줘

### 23.1 정한 것

1. **[해석]** 전체 비우기는 큰 화면의 `모두 비우기`와 같습니다: 두 팀 · 밴 · 고른 영웅을 비우고 맵 · 공수는 그대로 둡니다. 맵까지 비우는 `새 경기`는 그대로 두었습니다. 아래 버튼은 `되돌리기 · 전체 비우기 · 새 경기` 순이고, 버튼에 마우스를 올리면 차이(`두 팀과 밴을 비워요. 맵은 그대로예요` / `맵까지 모두 비워요`)가 보입니다. 입력칸에서 `전체 비우기` · `모두 비우기`로도 부릅니다. 비울 영웅이 없으면 `비울 영웅이 없어요`만 알리고 되돌리기 기록을 남기지 않습니다. 두 곳은 `core/quick.ts`의 `clearTeams`를 같이 씁니다.
2. **[해석]** 웹 페이지는 윈도우 입력기의 한/영 상태를 바꿀 수 없습니다. CSS `ime-mode`는 Chrome · Edge가 지원하지 않고, `lang`과 `inputmode`도 입력기를 바꾸지 않습니다. 그래서 작은 창 입력칸에 영문 글자가 들어오면 두벌식 자판에서 같은 키의 자모로 바꾸고 앞 글자와 이어서 입력기처럼 조합합니다. `fkdls` → `라인`, 한글로 치던 `라이` 뒤에 `s` → `라인`. Shift를 누른 Q · W · E · R · T · O · P는 ㅃ · ㅉ · ㄸ · ㄲ · ㅆ · ㅒ · ㅖ이고, 나머지 대문자는 소문자와 같습니다.
3. **[해석]** 조합 규칙(`core/hangul.ts`): 겹모음 7개(ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ)와 겹받침 11개를 만들고, 받침은 다음에 모음이 오면 다음 글자의 초성이 됩니다(겹받침이면 뒤 자음만). ㄸ · ㅃ · ㅉ는 받침이 못 되어 새 글자로 갑니다. 자음만 치면 초성 검색처럼 낱자로 두고, 겹받침이 되는 두 자음은 입력기처럼 합칩니다(ㄹ+ㅁ → ㄻ, 검색은 20장처럼 풀어서 봄). 띄어쓰기 · 숫자 · 기호는 그대로 두고 그 앞뒤를 따로 조합합니다.
4. **[해석]** 이렇게 바꾼 글자에서 백스페이스는 입력기처럼 낱자 하나씩 지웁니다(커서가 끝에 있을 때): `라인` → `라이` → `랑` → `라` → `ㄹ`. 남은 낱자는 이어서 친 것처럼 다시 조합해서, `라이`에서 지우면 입력기는 `라ㅇ`인데 여기서는 `랑`입니다. 찾는 결과는 같습니다. 한글 입력기로 친 글자의 백스페이스는 브라우저에 맡깁니다.
5. **[해석]** 한글 입력기로 조합 중인 글자(`isComposing`)는 건드리지 않습니다. 커서가 가운데 있으면 커서 앞과 뒤를 따로 바꿔 커서 자리를 지킵니다.
6. **[변경]** 작은 창 입력칸에서는 영문 이름과 맵 영문 slug로 찾을 수 없습니다(`genji`는 자모로 바뀜). 영문 글자를 그대로 둔 채 영문 이름까지 함께 찾으면 `d`(ㅇ) 같은 짧은 입력에서 D.Va · 둠피스트가 초성 결과보다 앞에 섞여서 뺐습니다. 큰 화면의 영웅 선택 창은 그대로 영문 이름을 찾습니다.
7. **[해석]** 아래 안내 줄 끝에 `영문 자판으로 쳐도 한글`을 더했습니다.

### 23.2 코드

```ts
// src/core/quick.ts             clearTeams(s) (두 팀 · 밴 · 고른 영웅), teamsEmpty(s). newMatch = clearTeams + 맵 · 공수
// src/app.ts                    '모두 비우기'를 clearTeams로
// src/core/hangul.ts (새 파일)  compose(keys): 낱자 → 글자 조합   toHangul(s): 영문 글자를 두벌식 자모로 바꿔 다시 조합 (없으면 그대로)
//                               dropLastKey(s): 낱자 하나 지우기. 낱자 풀기는 search.ts의 jamo
// src/ui/quick.ts               전체 비우기 버튼 · 명령, 입력칸 input에서 korean(x, input), keydown Backspace, Quick.conv
```

### 23.3 테스트

- `tests/quick.test.ts`: clearTeams(맵 · 공수 · 나머지는 그대로), teamsEmpty(밴만 남아도 비지 않음).
- `tests/hangul.test.ts` (13개): 영웅 · 맵 이름, 겹모음 · 겹받침과 받침 넘어가기, Shift, ㄸ · ㅃ · ㅉ, 자음만, 한글로 치던 글자에 이어서, 영문이 없으면 그대로, 띄어쓰기 · 숫자 · 기호, 모든 영웅 · 맵 이름을 영문 자판으로 치면 그 이름(구현과 따로 적은 자판표로), 입력기가 만든 한글을 풀었다가 다시 조합해도 같음, 바꾼 글자로 영웅 찾기, 백스페이스. 모두 189개.
- 화면은 jsdom 스크립트(31가지: 버튼 순서와 설명, 전체 비우기가 비우는 것과 남기는 것, 이 탭도 같이 바뀜, 빈 상태에서 다시 누름, 되돌리기, 명령 `전체` · `ㅈㅊ` · `모두 비`, 새 경기는 맵까지, 영문 한 글자씩 쳐서 `라인` · `겐지` 넣기와 맵 `도라도`, 백스페이스, 한글에 이어서 치기, 조합 중, 입력기로 친 한글의 백스페이스, 가운데 커서)와 Edge headless 스크린샷(영문으로 친 `라인` · `도라`, 밝은 · 어두운 테마)으로 확인했습니다. 실제 키보드로 한/영을 바꿔 가며 치는 것은 headless에서 흉내 낼 수 없어서, 입력 이벤트를 보내 확인했습니다.

### 23.4 커밋

1. `feat(ui): 작은 창에 전체 비우기 (두 팀 · 밴, 맵은 그대로)`
2. `feat(ui): 작은 창은 영문 자판으로 쳐도 한글`
3. `docs: 예상 승률, 작은 창 다듬기 (PLAN 22 · 23장, README)`

## 24. 밴 추천 (2026-12-11 요청)

요청 원문:

> 밴 추천부터 만들어줘

추가할 만한 기능으로 제안한 것 가운데 첫째입니다.

### 24.1 정한 것

1. **[해석]** 밴 추천은 밴 단계에 '이 영웅을 밴하면 우리 팀 예상 승률(22장)이 얼마나 오르는지'를 재서, 가장 많이 오르는 영웅을 보여 줍니다. 밴 단계는 상대 팀 칸이 모두 비어 있고 밴이 6명보다 적을 때입니다. 상대를 한 명이라도 넣으면 밴은 끝난 것으로 보고 추천하지 않습니다.
2. **[해석]** 계산: 후보 영웅마다 그 영웅을 밴 목록에 더해 예상 승률을 다시 계산하고, 지금 값과의 차이(%p)를 오름폭으로 씁니다. 나는 내 카드의 영웅(고른 영웅, 없으면 1위), 우리 팀은 넣은 그대로 두고, 빈 칸은 22장처럼 그 칸 역할로 자주 나오는 영웅(밴 제외)을 픽률 비율로 섞은 기댓값입니다. 밴한 영웅은 두 팀 모두 고를 수 없으므로 두 팀의 빈 칸 채우기에서 함께 빠집니다. 그래서 오름폭은 두 가지에서 나옵니다.
   - 상성: 그 영웅이 우리 팀 영웅(나, 넣은 아군)에게 유리하면, 상대 빈 칸에서 그 영웅이 빠질 때 오릅니다.
   - 영웅 승률: 그 영웅 역할의 상대 빈 칸이 우리 빈 칸보다 많으면, 승률 높은 영웅이 상대 쪽에서 더 많이 빠집니다. 예를 들어 내가 딜러면 상대 딜러 빈 칸은 2개, 우리 딜러 빈 칸은 1개입니다. 아군을 넣은 역할은 우리 빈 칸이 줄어서 그 역할의 강한 영웅도 올라옵니다.
   - 두 팀 빈 칸 수가 같은 역할(우리 팀에 그 역할 영웅을 넣지 않음)의 영웅은 양쪽에서 똑같이 빠져서 영웅 승률로는 오르지 않고, 상성 · 시너지의 차이만 남습니다.
3. **[해석]** 후보에서 빼는 영웅: 이미 밴한 영웅, 두 팀에 넣은 영웅, 나, 내 주력 영웅(별). 주력 영웅은 내가 고를 수도 있는 영웅이라 밴하지 않는 것으로 봤고, 주력 영웅 필터를 켜지 않아도 뺍니다.
4. **[해석]** 오름폭이 0.05%p 이상(소수 첫째 자리로 반올림해 +0.1%p 이상)인 영웅을 많이 오르는 순으로 3명까지 보여 줍니다. 오름폭이 같으면 픽률이 높은 영웅이 먼저입니다. 나와 우리 팀이 모두 비어 있으면 두 팀 빈 칸을 같은 영웅들로 채워 늘 50%라서 추천이 없습니다(화면에는 내 카드의 영웅이 늘 있어서 거의 생기지 않음).
5. **[해석]** 까닭 한 줄: 그 영웅이 우리 팀 영웅에게 유리(상성 +0.5 이상)하고 상성 몫이 영웅 승률 몫보다 작지 않으면(또는 영웅 승률 몫이 0 이하이면) `{우리 영웅} 상대로 {유리 · 매우 유리}`, 아니면 `{이 맵 · 시즌} 승률 {x.x}%`를 쓰고, 끝에 `픽률 {n}%`(이 맵, 맵을 고르지 않으면 시즌)를 붙입니다. 우리 영웅은 가장 센 평가와 같은 평가인 영웅을 2명까지(같으면 나 먼저) 적습니다. 몫은 22장의 운영법 패널처럼 로짓 변화의 비율대로 오름폭을 나눈 것입니다.
6. **[해석]** 보여 주는 곳:
   - 경기 설정 줄의 밴 아래 `밴 추천` 줄(넓은 화면은 한 줄 전체, 휴대폰은 한 명씩 한 줄). 버튼마다 초상화, 이름, 오름폭, 까닭이 있고, 아래에 누구 기준인지 적습니다. 누르면 그 영웅을 밴합니다(영웅 선택 창으로 밴할 때와 같고 되돌리기 기록에 남음). 그 뒤 포커스는 남은 추천, 없으면 `밴 추가`로 갑니다.
   - 상대를 넣은 뒤에는 언제 나오는지만 적고, 밴 6명이 다 찼거나 데이터를 받기 전이면 줄을 숨깁니다.
   - 작은 창의 밴 줄: 밴한 영웅 뒤에 `추천`과 초상화 · 오름폭 3개. 마우스를 올리면 이름과 까닭이 보이고, 누르면 밴합니다(3을 누르고 이름을 친 것과 같음). 상대를 넣으면 사라집니다.
7. **[변경]** 작은 창 밴 줄은 밴한 영웅이 없을 때 `없음 (3을 누르고 영웅 이름)`을 보여 주던 자리에, 밴 추천이 있으면 추천만 보여 줍니다.
8. **[해석]** 가중치는 쓰지 않습니다(예상 승률과 같음). 다만 나는 내 카드의 영웅이라, 영웅을 고르지 않았으면 가중치를 바꿔 1위가 바뀔 때 기준도 바뀝니다.
9. **[해석]** 오름폭은 보통 0.1~1%p로 작습니다. 영웅 하나를 밴해도 빈 칸 기댓값에서 그 영웅의 몫(픽률 비율)만 바뀌고, 상성 · 시너지 효과의 크기(β, γ)는 가정한 값입니다(22.1의 4). 그래서 숫자는 순서를 정하는 참고로 보고, 소수 첫째 자리까지만 적습니다.
10. **[해석]** 영웅마다 예상 승률을 다시 계산해서 모두 4~6ms쯤 걸립니다. 데이터와 맵 · 밴 · 두 팀 · 역할 · 주력 영웅 · 나가 지난번과 같으면 다시 계산하지 않습니다(가중치 막대를 끄는 동안처럼 다시 그리기가 잦을 때).
11. **[해석]** 점수 설명(`점수와 예상 승률은 이렇게 매깁니다 · 가중치 조절`)에 밴 추천 문단을 더했습니다. 조합 복사 문구에는 넣지 않았습니다.
12. 확인한 값(지금 데이터, 한국 · 전체 유저): 남극 반도 · 공격 · 딜러, 아군 라인하르트 · 정크랫 · 모이라 · 주노, 밴 둠피스트 · 자리야, 내 픽 캐서디에서 윈스턴 +0.7%p(`이 맵 승률 53.2% · 픽률 12%`), 정커퀸 +0.6%p, 젠야타 +0.6%p입니다. 아군 탱커 · 지원 칸이 차 있어서 상대 탱커 · 지원 빈 칸의 강한 영웅이 올라왔습니다. 윈스턴을 밴하면 정커퀸 · 젠야타 · 시에라가 됩니다.

### 24.2 새 문구

| 위치 | 문구 |
|---|---|
| 경기 설정 줄 | 제목 `밴 추천`, 버튼 `{영웅} +{x.x}%p`와 까닭, 아래 `밴하면 오르는 예상 승률 · 내 픽 {영웅} 기준`(주력 영웅이 있으면 끝에 ` · 주력 영웅 빼고`) |
| 까닭 | `{우리 영웅}( · {우리 영웅}) 상대로 {유리 · 매우 유리} · 픽률 {n}%` 또는 `{이 맵 · 시즌} 승률 {x.x}% · 픽률 {n}%` |
| 버튼 이름 (화면 읽기) | `{영웅} 밴하기. 밴하면 예상 승률 {x.x}%p 오름, {까닭}` |
| 추천 없음 · 밴 단계가 지남 | `밴해서 예상 승률이 0.1%p 넘게 오르는 영웅이 없어요.` · `상대 팀을 넣기 전(밴 단계)에 추천해요.` |
| 작은 창 밴 줄 | `추천` + 초상화와 `+{x.x}`, 마우스를 올리면 `{영웅} · {까닭}`, 버튼 이름은 위와 같음 |
| 알림 | `{영웅}을(를) 밴했어요`, 작은 창은 `{영웅}을(를) 밴했어요 (밴 추천)` |
| 점수 설명 | 밴 추천 문단 |

### 24.3 코드

```ts
// src/core/ban.ts (새 파일)   MIN_GAIN = 0.05(%p), BAN_RECS = 3
//                             banPhase(s): 상대 팀이 비고 밴할 자리가 남음
//                             banRecs(d, s, me, n?) → BanRec[] { id, gain, p, parts, over, rate, pick } (많이 오르는 순)
//                             영웅마다 winPrep(밴 + 그 영웅) → winChance(같은 우리 팀)
// src/ctx.ts, src/app.ts      ctx.banRecs = adviseBans(내 카드의 영웅) (render마다), data-ban-rec을 누르면 밴
// src/ui/banrec.ts (새 파일)  adviseBans(입력이 같으면 지난 결과) · banWhy(까닭) · banLabel(버튼 이름)
//                             renderBanRecs(설정 줄) · quickBanRecsHTML(작은 창 밴 줄)
// src/ui/board.ts · quick.ts, src/styles.css, index.html
```

### 24.4 테스트

- `tests/ban.test.ts` (8개): 밴 단계 판정(상대가 있거나 밴이 다 차면 아님)과 그때는 빈 목록, 영웅마다 밴 목록에 더해 직접 계산한 예상 승률과 같음(영웅 · 오름폭 · 밴한 뒤 승률 · 순서, 몫의 합 = 오름폭, n을 크게 주면 전부), 후보에서 빼는 영웅(밴 · 우리 팀 · 나 · 주력 영웅, 주력 영웅을 빼도 다른 영웅의 오름폭은 그대로), 나와 우리 팀이 모두 비면 추천 없음, 우리 팀을 비우면 내 역할이 아닌 영웅은 영웅 승률 몫이 0, 상성을 바꾸면(리퍼가 캐서디에게 매우 유리) 오름폭이 커지고 까닭 첫째가 캐서디, 유리한 우리 영웅 목록, 고정 스냅샷의 예시 조합에서 상대만 비운 값(미즈키 +0.64 · 정커퀸 +0.54 · 시에라 +0.52%p). 모두 197개.
- 화면은 jsdom 스크립트(26가지: 상대가 있으면 안내만, 줄 이름, 추천 3명 · 오름폭 · 까닭 · 버튼 이름 · 아래 안내가 core 계산과 같음, 누르면 밴 · 설정 줄 밴 카드 · 알림 · 다시 계산 · 포커스 · 되돌리기, 주력 영웅을 빼고 안내, 고른 영웅이 바뀌면 그 영웅 기준, 맵이 없으면 시즌 승률, 밴이 다 차면 숨김, 탱커, 작은 창 밴 줄의 추천 · 버튼 이름 · 누르면 밴 · 큰 화면도 같이 바뀜, 상대를 넣으면 두 곳 모두 추천 없음)로 확인했습니다. 15 · 16 · 18 · 19 · 20 · 21 · 22 · 23장 확인 스크립트도 다시 통과합니다. Edge headless 스크린샷은 1440px 설정 줄(밝은 · 어두운 테마), 상대를 넣은 뒤의 안내, 390px 휴대폰, 작은 창입니다.

### 24.5 커밋

1. `feat(core): 밴 추천`
2. `feat(ui): 밴 추천 표시 (설정 줄, 작은 창 밴 줄)`
3. `docs: 밴 추천 (PLAN 24장, README)`

## 25. 파티원 주력 영웅 (2026-12-11 요청)

요청 원문:

> 파티원 주력 영웅도 만들어줘

추가할 만한 기능으로 제안한 것 가운데 하나입니다. 제안할 때의 설명: 지금 주력 영웅 필터는 나에게만 적용돼서, 파티원 '혼자 바꿀 때'와 조합 추천에 파티원이 안 하는 영웅도 나옵니다. 파티원마다 주력 영웅을 정해 두면 그 안에서만 추천합니다.

### 25.1 정한 것

1. **[해석]** 파티원마다 나와 같은 두 가지를 둡니다: 주력 영웅(별)과 '주력 영웅만' 필터. 필터를 켠 파티원은 그 파티원의 주력 영웅 중에서만 추천합니다. 나와 같이 별을 다는 것만으로는 거르지 않습니다(별을 여러 개 다는 동안 목록이 줄어들지 않게).
2. **[변경]** 정하는 곳은 추천 목록의 '혼자 바꿀 때'입니다(21.1의 4를 바꿈). 파티원을 고르면 그 파티원 순위의 줄마다 별이 생기고, 설명 아래에 `이 파티원은 주력 영웅만` 체크박스가 나옵니다. 나를 고르면 체크박스는 숨깁니다.
3. **[해석]** 필터를 켜도 파티원의 지금 영웅은 후보에 남깁니다. 파티원 순위의 '지금' 줄(지금보다 몇 점인지)과 파티 조합의 '지금 영웅 그대로 두는 조합' · 기준선(15장)에 필요하기 때문입니다. 순위 번호는 내 순위처럼 거르기 전의 전체 순위입니다.
4. **[해석]** 파티원의 필터를 쓰는 곳: 그 파티원 순위, 보드 파티 줄의 '혼자 바꾸면' 1위, 파티 조합의 그 파티원 후보(그래서 조합 1위 한 줄과 조합 복사 문구도). 내 필터는 그대로 나에게만 씁니다.
5. **[해석]** 필터를 켰는데 넣을 수 있는 그 역할 주력 영웅이 없으면(없거나 모두 밴 · 다른 아군) 지금 영웅만 남습니다. 내 필터와 같은 규칙입니다. 파티원 순위에는 지금 영웅 줄과 안내가 나오고, 그 슬롯이 비어 있으면 조합이 없습니다(조합 없음 안내는 그대로 '주력 영웅 필터를 확인하세요').
6. **[해석]** 설정은 그 파티원(파티 표시)에 붙습니다. 상태에는 우리 팀 슬롯 번호(0~3) 순서로 저장하고(`mates`), 내 역할을 바꿔 파티 표시가 다른 칸으로 옮겨 가면(16장: 영웅을 따라감, 영웅이 빠지면 내 옛 역할 칸으로, 돌아오면 그 영웅에게) 설정도 같이 옮깁니다. 주력 영웅은 역할을 가리지 않고 저장하고 그 슬롯 역할 영웅만 씁니다. 그래서 역할을 맞바꾼 파티원은 새 역할의 별을 더 달면 되고, 되돌리면 원래 별을 그대로 씁니다.
7. **[해석]** 파티 표시를 풀면 그 파티원의 설정도 지웁니다(그 칸에 다른 사람이 들어올 수 있어서). 주력 영웅이 있었으면 알리고, 되돌리기로 살릴 수 있습니다. 다시 표시하면 빈 설정에서 시작합니다. 모두 비우기 · 새 경기는 파티 표시처럼 그대로 두고, 예시 조합은 파티 표시를 지우므로 설정도 지웁니다.
8. **[해석]** 같은 역할인 두 사람이 영웅만 맞바꾼 조합(15.1의 8)에서 누가 어느 영웅을 맡을지: 지금 영웅을 그대로 쓰는 사람이 많은 쪽, 자기 주력 영웅을 맡는 사람이 많은 쪽(새로 더함, 필터를 켜지 않아도 별로), 내가 주력 영웅을 맡는 쪽, id 순입니다.
9. **[해석]** 밴 추천(24장)은 표시한 파티원의 주력 영웅도 추천하지 않습니다(필터와 상관없이). 아래 안내의 ` · 주력 영웅 빼고`도 파티원 것까지 봅니다.
10. **[변경]** 추천 목록 맨 위의 `주력 영웅만`은 파티를 표시했으면 `내 주력 영웅만`으로 보입니다. 파티원 필터와 헷갈리지 않게 하려는 것입니다.
11. **[변경]** 조합 설명과 파티원 순위 설명의 `주력 영웅 필터는 나에게만 적용돼요.`를 바꾸고, 목록 아래 설명에 파티원 별을 더했습니다(새 문구 표).
12. 저장값: 예전 저장값(`mates` 없음)은 빈 설정으로 읽습니다. 없는 영웅 id는 버리고, 파티 표시가 없는 칸의 설정은 비웁니다.

### 25.2 새 문구

| 위치 | 문구 |
|---|---|
| 추천 목록 머리 | 파티를 표시했으면 `내 주력 영웅만` (아니면 `주력 영웅만` 그대로) |
| 혼자 바꿀 때 (파티원) | 체크박스 `이 파티원은 주력 영웅만`, 설명 끝에 `별은 이 파티원의 주력 영웅이에요.`, 필터를 켰으면 ` 지금은 주력 영웅과 지금 영웅만 보여요.` |
| 파티원 순위 | 별 버튼 이름 `{영웅} 파티원 주력 영웅 표시` / `해제`, 넣을 수 있는 주력 영웅이 없을 때 `넣을 수 있는 {역할} 주력 영웅이 없습니다. 이 파티원의 필터를 끄고 별을 눌러 추가하세요.` |
| 조합 설명 | `점수는 파티원 점수의 평균이에요. 파티원은 그 슬롯 역할 영웅 중에서 고르고, '주력 영웅만'을 켠 사람은 자기 주력 영웅(파티원은 지금 영웅도) 중에서 골라요. 파티원의 주력 영웅은 아래 '혼자 바꿀 때'에서 그 파티원을 골라 별로 정해요.` |
| 목록 아래 | `별을 누르면 주력 영웅으로 저장됩니다. 파티원 순위의 별은 그 파티원의 주력 영웅이에요. 이 브라우저에만 저장돼요.` |
| 알림 | `파티원 표시를 풀어서 그 파티원의 주력 영웅 {n}명도 지웠어요. 되돌리기로 살릴 수 있어요` |

### 25.3 코드

```ts
// src/types.ts       State.mates: Mate[] (우리 팀 슬롯 0~3 순서), Mate { pool, only }, Solo.visible
// src/core/state.ts  noMate · noMates, ourPools(s): 나와 표시한 파티원의 주력 영웅
//                    norm: 4칸 · 있는 영웅만 · 표시가 없는 칸은 비움. changeRole · fixTeams: 파티 표시가 옮겨 가는 대로 설정도
// src/core/party.ts  partyCombos: 사람마다 필터(나는 pool · poolOnly, 파티원은 mates, 파티원은 지금 영웅도 후보), 맡을 영웅 순서에 favs
//                    soloRankings: visible (필터를 켠 파티원은 주력 영웅과 지금 영웅만)
// src/core/ban.ts    후보에서 ourPools를 뺌
// src/app.ts         data-mstar(파티원 별) · #mateOnly · 파티 표시를 풀면 설정을 지우고 알림
// src/ui/list.ts     파티원 순위의 별 · 필터 · 안내, '내 주력 영웅만'    src/ui/board.ts  '혼자 바꾸면'은 visible 1위
// src/ui/banrec.ts   다시 계산할지 보는 키와 '주력 영웅 빼고'에 파티원 것도
// index.html, src/styles.css
```

### 25.4 테스트

- `tests/party.test.ts`: 모든 조합을 하나씩 계산한 결과와 같은지에 두 경우(탱커 파티원은 주력 영웅만, 나와 딜러 · 지원 파티원 모두 주력 영웅만)를 더했습니다. 필터를 켠 파티원은 주력 영웅과 지금 영웅만이고 기준선은 그대로, 필터를 끄면 주력 영웅이 없을 때와 같음, 그 역할 주력 영웅이 없으면 지금 영웅만이고 슬롯도 비면 조합 없음, 같은 역할 두 사람이 맡을 영웅(자기 주력 영웅이 먼저, 같으면 내 주력 영웅), 혼자 바꿀 때의 visible과 순위 번호.
- `tests/state.test.ts`: 정리(4칸, 있는 영웅만, 표시가 없는 칸은 비움), 예전 저장값, 저장된 상태에서 영웅이 맞는 칸으로 옮겨 갈 때, 내 역할을 바꾸면 따라감(다른 칸 번호로 옮겨 가고 되돌리면 돌아옴), 영웅이 빠진 파티원과 돌아온 영웅, 두 파티원이 서로의 칸 번호로 옮겨 가도 섞이지 않음, `ourPools`.
- `tests/ban.test.ts`: 파티원의 주력 영웅도 빼고, 표시한 파티원만. 모두 212개.
- 화면은 jsdom 스크립트(42가지: 파티 유무에 따른 `내 주력 영웅만`, 파티원 순위의 체크박스 · 설명 · 별과 버튼 이름, 별 두 개와 포커스, 내 주력 영웅은 그대로, 필터를 켜면 보이는 줄 · 순위 번호 · 조합 · 보드 '혼자 바꾸면' · 1위 조합이 core 계산과 같음, 두 파티원이 따로, 나로 돌아오면 내 별, 파티 표시를 풀면 지우고 알림 · 되돌리기 · 다시 표시하면 빈 설정, 넣을 수 있는 주력 영웅이 없을 때, 역할을 바꾸면 따라가고 되돌리면 돌아옴, 밴 추천에서 빠짐, 예전 저장값, 문구)로 확인했습니다. 21장 스크립트는 파티원 순위의 별과 설명이 바뀐 것에 맞춰 기대값 3개를 고쳤고, 15 · 16 · 18 · 19 · 20 · 22 · 23 · 24장 스크립트는 그대로 통과합니다. Edge headless 스크린샷은 1440px 추천 목록의 파티원 순위(필터 끔 · 켬, 밝은 · 어두운 테마)와 390px 휴대폰입니다.
- 확인한 값(지금 데이터, 한국 · 전체 유저): 예시 조합에서 탱커 · 지원을 파티원으로 하고 탱커 파티원의 주력 영웅을 D.Va · 해저드로 정해 필터를 켜면, 그 파티원 순위는 D.Va(4위) · 해저드(5위) · 라인하르트(지금, 6위)이고, 보드는 `혼자 바꾸면 탱커 라인하르트 → D.Va +6`, `3인큐 1위 나 캐서디 · 탱커 D.Va · 지원 키리코 평균 75`입니다.

### 25.5 커밋

1. `feat(core): 파티원 주력 영웅`
2. `feat(ui): 파티원 주력 영웅 (파티원 순위의 별과 필터)`
3. `docs: 파티원 주력 영웅 (PLAN 25장, README)`

## 26. 경기 기록 (2026-12-11 요청)

> **28장에서 모두 삭제했습니다.** 아래는 만들 때의 기록입니다.

요청 원문:

> 경기 기록도 만들어줘

추가할 만한 기능으로 제안한 것 가운데 하나입니다. 제안할 때의 설명: 경기가 끝나면 승 · 패를 눌러 맵, 조합, 예상 승률을 이 브라우저에 남기고, 영웅 · 맵별 내 승률을 보여 줍니다. 다만 한 사람의 경기 수로는 예상 승률이 맞는지까지 가리기는 어렵습니다.

### 26.1 정한 것

1. **[해석]** 한 경기에 남기는 것: 결과(승리 · 패배 · 무승부), 시각, 맵과 공수(공수가 있는 맵만), 내 역할, 내 영웅, 우리 팀 4칸 · 상대 팀 5칸, 밴, 파티 표시, 예상 승률, 예상 승률에 쓴 통계의 티어와 시즌입니다. 보드에 넣은 그대로 남기고, 가중치 · 주력 영웅 · 점수는 남기지 않습니다.
2. **[해석]** 예상 승률은 기록할 때 그 내 영웅으로 계산한 값(22장)을 반올림하지 않고 저장합니다. 화면에는 반올림해 보이므로 보드의 숫자와 늘 같고, 나중에 데이터가 바뀌어도 기록은 그대로입니다. 데이터를 받기 전이라 계산할 수 없으면 비워 둡니다.
3. **[해석]** 기록하는 곳은 두 군데입니다. 머리말의 `경기 기록` 버튼으로 여는 창 맨 위 `이번 경기 결과`의 승리 · 패배 · 무승부 버튼과, 작은 창 아래의 `결과` 버튼 · 검색 명령 `승리` · `패배` · `무승부`(20장의 다른 명령처럼 Enter)입니다. 머리말 버튼은 `조합 복사`와 `작은 창` 사이에 두고, 휴대폰(폭 600px 이하)에서는 버튼 줄 아래 한 줄을 다 씁니다.
4. **[해석]** 내 영웅: 창에서는 내 카드의 영웅(고른 영웅, 없으면 1위)이 기본이고 `내 영웅` 칸에서 바꿀 수 있습니다. 후보는 내 역할 영웅 중 밴 · 우리 팀을 뺀 영웅(추천 순위의 후보와 같음)을 이름 순으로 놓고, 맨 앞에 `고르지 않음`을 둡니다. 고르지 않음이면 예상 승률은 내 자리를 자주 나오는 영웅으로 채워 계산합니다(22장의 빈 칸 규칙). 창을 열 때마다 내 카드의 영웅으로 돌아가고, 보드가 바뀌어 고른 영웅이 후보에서 빠지면 내 카드의 영웅을 씁니다. 작은 창에서는 '나' 칸의 영웅(내 카드의 영웅)이고, 검색 줄에 `나 {영웅}`으로 보입니다.
5. **[해석]** 예시 조합이 들어 있으면 창에 경고를 보입니다. 기록은 막지 않습니다.
6. **[해석]** 저장은 화면 상태(`owpick.v1`)와 따로 `owpick.games.v1`에 합니다. 상태는 바뀔 때마다 저장하므로, 한곳에 두면 누를 때마다 기록 전체를 다시 쓰게 되기 때문입니다. 5,000경기를 넘으면 오래된 것부터 버립니다. 서버에는 아무것도 보내지 않습니다.
7. **[해석]** 승률 = 승 ÷ (승 + 패)이고 무승부는 뺍니다. 승 · 패가 없으면 `—`입니다.
8. **[해석]** 창의 `내 승률`: 역할 버튼(전체 · 탱커 · 딜러 · 지원과 경기 수), 승률 · 경기 수 · `N승 N패 N무`, 20경기보다 많으면 최근 20경기 승률, 기록할 때 예상 승률의 평균, 영웅별 · 맵별 표(경기 수가 많은 순, 같으면 승률이 높은 순), 최근 경기(처음 10줄, `전체 보기`)입니다. 예상 승률 평균은 실제 승률과 나란히 놓고 보라는 값입니다. 경기 수가 적으면 승률이 크게 흔들려서(100경기여도 ±10%p쯤) 예상 승률이 맞는지 가리기 어렵다는 것을 표 아래 설명에 적습니다.
9. **[해석]** 볼 역할은 창을 열 때마다 전체입니다. 다른 역할을 보는 중에 그 역할이 아닌 경기를 기록하면(작은 창에서 역할을 바꿔 기록한 경우 등) 방금 기록한 경기가 보이게 전체로 돌립니다.
10. **[해석]** 최근 경기 한 줄: 결과(승 · 패 · 무 글자와 색: 승리는 우리 팀 파랑, 패배는 상대 팀 빨강), 내 영웅, 맵 · 공수 · 역할 · N인큐 · 시각(`오늘 15:20`, `어제 23:05`, `12월 9일 21:40`, 지난해 것은 연도까지), 예상 승률, 지우기(×), 두 팀 초상화입니다. 방금 기록한 줄은 테두리로 표시합니다. 지금 데이터에 없는 영웅 · 맵(나중에 빠진 경우)도 기록은 남기고 id로 보입니다.
11. **[변경]** 머리말의 `되돌리기`와 작은 창의 되돌리기 · Ctrl+Z가 경기 기록도 되돌립니다. 기록 · 지우기 · 가져오기 · 모두 지우기는 바꾸기 전 목록을 되돌리기 기록(화면 상태와 같은 40개)에 남기므로, 보드를 바꾼 것과 섞여도 마지막에 한 일부터 차례로 되돌립니다. 경기 기록을 되돌리면 보드는 그대로라서 `경기 기록을 되돌렸어요`를 알립니다. 창 안에도 `되돌리기`가 있는데, 마지막에 한 일이 경기 기록을 바꾼 것일 때만 보입니다(보드를 바꾼 것을 창 안에서 되돌리지 않게).
12. **[해석]** 창이 열려 있으면 화면 아래 알림이 창 뒤에 가려지므로, 창의 알림은 창 맨 아래에 붙는 줄에 보입니다(화면 읽기 프로그램도 읽음). 작은 창에서 한 것은 작은 창의 알림 줄에 보입니다.
13. **[해석]** 내보내기는 JSON 파일(`ow-pick-games-YYYY-MM-DD.json`, 한 줄에 한 경기)입니다. 가져오기는 지금 기록에 합치고, 이미 있는 경기(같은 id)는 건너뜁니다. 20MB까지 읽고, id · 시각 · 결과 · 역할이 틀린 줄은 버리고 나머지 값은 틀리면 빈 값으로 읽습니다. 다른 브라우저로 옮기거나 백업할 때 씁니다.
14. **[해석]** `모두 지우기`는 확인을 묻습니다. 지운 기록은 되돌리기로만 살릴 수 있고 탭을 닫거나 새로 고치면 못 살린다는 것을 확인 문구에 적습니다.
15. **[해석]** 저장 공간이 모자라거나 저장이 막혀 있으면 기록하지 않고 알립니다. 되돌리기를 저장하지 못하면 그 되돌리기 기록을 그대로 두어 다시 해 볼 수 있게 합니다.

### 26.2 새 문구

| 위치 | 문구 |
|---|---|
| 머리말 | 버튼 `경기 기록` (마우스를 올리면 `경기가 끝나면 결과를 남기고 영웅 · 맵별 내 승률을 봐요`) |
| 창 · 이번 경기 결과 | `{맵 공수} · 상대 n/5 · 우리 n/4 · 밴 n · n인큐`, `내 영웅 · {역할}`(`고르지 않음`), `예상 승률 n%`, 버튼 `승리` `패배` `무승부`, `누르면 맵 · 공수, 두 팀, 밴, 파티, 내 영웅과 예상 승률을 이 브라우저에 저장해요.`, 예시 조합이면 `예시 조합이 들어 있어요. 실제 경기의 맵과 두 팀으로 바꾼 뒤 기록하세요.` |
| 창 · 내 승률 | 역할 버튼 `전체 n` `탱커 n` `딜러 n` `지원 n`, `n% 승률 · n경기 n승 n패 n무`, `최근 20경기 n% (n승 n패)`, `기록할 때 예상 승률 평균 n%`, 표 `영웅별` · `맵별`(경기 · 승 · 패 · 승률), `최근 경기`, `전체 보기 (n경기)` / `최근 10경기만 보기`, `승률은 승 ÷ (승 + 패)이고 무승부는 빼요. 경기 수가 적으면 승률이 크게 흔들려서(100경기여도 ±10%p쯤), 예상 승률이 맞는지 가리기는 어려워요.` |
| 빈 기록 | `아직 기록한 경기가 없어요. 경기가 끝나면 위에서 결과를 누르세요.`, `{역할} 경기 기록이 없어요.` |
| 최근 경기 줄 | `{영웅}`(없으면 `영웅 고르지 않음`), `{맵 공수} · {역할} · n인큐 · {시각}`, `예상 n%`, 지우기 버튼 이름 `{시각} {결과} 기록 지우기` |
| 창 아래 | `내보내기` `가져오기` `모두 지우기`, `기록은 이 브라우저에만 저장돼요. 브라우저 데이터를 지우면 사라지니 가끔 내보내기로 백업해 두세요. 내보낸 파일은 다른 브라우저에서 가져오기로 합칠 수 있어요.` |
| 알림 | `{결과}를 기록했어요 · 나 {영웅} · {맵 공수} · 예상 승률 n%`(영웅을 고르지 않았으면 `내 영웅은 고르지 않음({역할})`), `{시각} {결과} 기록을 지웠어요`, `경기 기록을 되돌렸어요`, `n경기를 {파일 이름} 파일로 내보냈어요`, `n경기를 가져왔어요 · 이미 있던 n경기는 건너뛰었어요`, `파일의 n경기는 모두 이미 있어요`, `경기 기록 n개를 모두 지웠어요` |
| 확인 창 | `경기 기록 n개를 모두 지울까요?` / `지운 기록은 되돌리기로만 살릴 수 있고, 이 탭을 닫거나 새로 고치면 살릴 수 없어요.` |
| 안 될 때 | `경기 기록 파일이 아니에요. 이 사이트에서 내보낸 JSON 파일을 골라 주세요`, `파일에 가져올 경기가 없어요`, `파일이 너무 커요 (20MB까지)`, `파일을 읽지 못했어요`, `브라우저 저장 공간이 모자라거나 저장이 막혀 있어 저장하지 못했어요. 내보내기로 백업한 뒤 기록을 지워 보세요`(작은 창은 `저장하지 못해서 기록하지 못했어요`), `저장하지 못해서 경기 기록을 되돌리지 못했어요` |
| 작은 창 | 아래 `결과` `승리` `패배` `무승부`, 검색 줄 `기록 {결과} 경기 결과 기록 · 나 {영웅}`(내 영웅이 없으면 `내 영웅 없음`) |

### 26.3 코드

```ts
// src/types.ts       GameResult, Game (기록 한 경기)
// src/core/games.ts  makeGame, normGames(저장값 · 가져온 파일 정리), exportGames · parseGames · mergeGames,
//                    tally · winRate · wcMean · gameStats(전체 · 최근 20경기 · 영웅별 · 맵별 · 역할마다 경기 수), 문구(gameWhere · whenText · recordNote)
// src/ctx.ts         Undo(되돌리기 기록: 상태 JSON 또는 { games: 바꾸기 전 목록 }), Undone, GamesView(창의 내 영웅 · 볼 역할 · 알림)
// src/app.ts         record · deleteGame · exportFile · importFile · wipeGames, setGames(저장하고 되돌리기 기록에 남김), undo가 경기 기록도
// src/ui/games.ts    저장값 읽고 쓰기(readGames · writeGames), 창 그리기(renderGamesNow · renderGamesStats), 알림 줄, 내려받기
// src/ui/quick.ts    아래 결과 버튼, 명령 '승리' · '패배' · '무승부', QuickActions.record
// index.html, src/styles.css
```

### 26.4 테스트

- `tests/games.test.ts`(17개): 기록 한 줄(보드의 값 · 내 영웅 · 예상 승률, 배열 복사, 공수가 있는 맵만, 내 영웅이나 예상 승률이 없을 때), 저장값 · 가져온 파일 정리(틀린 줄 버리기와 빈 값, 같은 id는 처음 것만, 시각 순, 두 모양, 5,000경기, 내보낸 파일 왕복, 가져올 파일이 아닐 때, 합치기), 승률 세기(무승부 빼기, 예상 승률 평균, 영웅별 · 맵별 순서, 역할, 최근 20경기), 문구(맵과 공수, 시각, 알림). 모두 229개.
- 화면은 jsdom 스크립트(92가지: 머리말 버튼과 창 열기 · 포커스, 내 영웅의 기본값 · 후보 · 예상 승률이 core 계산과 같음, 승리 · 패배 · 무승부의 저장값(예상 승률은 반올림하지 않은 값) · 알림 · 포커스, 요약 · 표 · 최근 경기 줄 · 화면 읽기용 글, 역할 버튼, 지우기와 포커스, 창 안 · 머리말 되돌리기와 보드 되돌리기가 섞일 때, 저장이 막혔을 때, 내보낸 파일, 가져오기(합치기 · 건너뛰기 · 틀린 파일 · 이스케이프 · 되돌리기), 모두 지우기 확인, 전체 보기 · 최근 20경기 · 맵별이 core와 같음, 작은 창의 결과 버튼 · 명령 · Ctrl+Z, 작은 창에서 바꾸면 열린 창도, 예시 조합 경고, 파티, 망가진 저장값, 내 역할을 바꾼 뒤의 후보)로 확인했습니다. 15 · 16 · 18 · 19 · 20 · 21 · 22 · 23 · 24 · 25장 스크립트는 그대로 통과합니다.
- Edge headless 스크린샷은 1440px 창(14경기를 넣어 두고 승리를 누른 뒤, 밝은 · 어두운 테마), 390px 휴대폰(창, 머리말 버튼), 작은 창의 결과 줄입니다. 스크린샷에서 화면 높이가 낮으면 창 맨 아래 알림 줄이 창 밖으로 잘리는 것을 찾아, 창의 본문만 남은 높이 안에서 스크롤하게 고쳤습니다.
- 확인한 값(지금 데이터, 한국 · 전체 유저): 예시 조합(남극 반도 · 딜러)에서 승리를 누르면 `승리를 기록했어요 · 나 캐서디 · 남극 반도 · 예상 승률 46%`이고, 내 영웅을 `고르지 않음`으로 두면 예상 승률은 44%입니다.

### 26.5 커밋

1. `feat(core): 경기 기록`
2. `feat(ui): 경기 기록 (기록 창, 작은 창 결과 버튼)`
3. `docs: 경기 기록 (PLAN 26장, README)`

## 27. 휴대폰 빠른 입력 (2026-12-11 요청)

요청 원문:

> 3번을 먼저 만들어줘

op.gg처럼 게임 내용(상대 픽 · 밴 · 맵)을 자동으로 넣고 싶다는 요청에, 자동으로 넣으려면 게임 화면이나 게임 데이터를 읽어야 해서(블리자드 약관, 2018년 Visor 사례) 만들지 않기로 하고, 대신 손으로 더 빨리 넣는 방법 네 가지를 제안했습니다(1 한 줄에 여러 영웅, 2 작은 창의 초상화 판, 3 휴대폰으로 넣기, 4 음성 입력). 그중 3번입니다. 제안할 때의 설명: 게임 창은 그대로 두고 옆에 둔 휴대폰에서 누릅니다. 휴대폰에 작은 창과 같은 화면(2번의 초상화 판과 추천 5명)을 띄우는데, 휴대폰에는 작은 창 버튼이 없어서 같은 화면을 휴대폰 화면 전체로 여는 모드를 만듭니다. 서버가 없어서 휴대폰과 PC는 이어지지 않고, 넣는 것도 추천을 보는 것도 휴대폰에서 합니다.

### 27.1 정한 것

1. **[해석]** 이름은 `빠른 입력`입니다. 머리말 버튼 줄의 `작은 창` 자리에 두고, 휴대폰에서는 버튼 줄 아래 줄을 `경기 기록`과 반씩 나눠 씁니다(**28장에서 바뀜**: 아래 줄 전체). 버튼은 주황 바탕으로 눈에 띄게 합니다.
2. **[변경]** 작은 창 버튼은 폭 600px 이하에서만 숨겼는데(20장), 이제 터치 화면 기기(마우스 없이 손가락으로 쓰는 기기, `(hover:none) and (pointer:coarse)`: 휴대폰 · 태블릿)에서도 숨기고 그 자리에 `빠른 입력`을 보입니다. 이 기기들에는 항상 위에 뜨는 창이 없고 팝업은 새 탭으로 열려서 작은 창이 쓸모가 없기 때문입니다. PC 브라우저도 폭이 600px 이하면 `빠른 입력`이 보이고 마우스로 쓸 수 있습니다.
3. **[해석]** 화면 전체를 덮는 창(모달 `dialog`)으로 엽니다. 위에서부터 맵(누르면 맵 선택 창) · 되돌리기 · 닫기, 공수 · 내 역할, 상대 · 우리 · 밴 칸, 넣을 곳(상대 팀 · 우리 팀 · 밴), 알림, 역할별 초상화 판, 결과(승리 · 패배 · 무승부) · 전체 비우기 · 새 경기이고, 추천 5명은 화면 아래에 붙어 있어 판을 스크롤해도 늘 보입니다. 390×844 창이면 전체 비우기 · 새 경기 버튼과 아래 안내 말고는 스크롤 없이 보이고, 주소창 때문에 화면이 낮으면 판을 스크롤합니다. 폭이 760px 이상(가로로 둔 휴대폰, 태블릿)이면 왼쪽 열에 맵 · 공수 · 역할 · 추천 · 두 팀 · 결과, 오른쪽 열에 넣을 곳 · 알림 · 판을 둡니다. (**28장에서 바뀜**: 결과 버튼은 뺌)
4. **[해석]** 초상화 판: 영웅을 탱커 · 딜러 · 지원 묶음으로 나누고, 묶음 안에서는 고른 맵의 픽률이 높은 순(맵을 고르지 않았거나 그 역할의 맵 통계가 없으면 시즌 픽률, 같으면 데이터 순서)으로 놓습니다. 픽률은 시작 픽의 예상 상대(15장)와 같은 값이고, 판 위에 `{맵}에서 자주 나오는 영웅부터`를 적습니다. 순서는 맵이나 티어를 바꿀 때만 바뀌고, 넣거나 밴할 때는 자리가 바뀌지 않습니다(밴된 영웅도 판에 남음). 판에는 이름 없이 초상화만 둡니다(390px 폭에서 한 줄 8명, 7줄). 이름은 화면 읽기 프로그램과 마우스를 올렸을 때 나오고, 넣은 뒤의 알림과 팀 칸에 보입니다.
5. **[해석]** 누르는 규칙은 작은 창의 넣기 규칙(20장)과 같습니다. 넣을 곳을 고르고 초상화를 누르면 그 역할 칸에 넣습니다. 칸이 하나인 역할(상대 탱커 등)이 찼으면 그 영웅과 바꾸고, 칸이 둘인 역할이 찼으면 `뺄 영웅을 누르세요`라고 알리고 그 두 영웅(판과 팀 칸 모두)을 깜빡이는 주황 테두리로 표시합니다. 둘 중 하나를 누르면 바꾸고, 넣으려던 영웅을 다시 누르거나 `취소`를 누르면 그만둡니다. 다른 영웅을 누르면 고르기를 그만두고 그 영웅을 넣습니다.
6. **[해석]** 작은 창과 달리, 넣을 곳에 이미 있는 영웅을 다시 누르면 그 팀에서 뺍니다(넣을 곳이 밴이면 밴을 풂). 작은 창에서는 `이미 있음`이라고만 알렸습니다. 판에서 그 영웅은 넣을 곳 팀 색(상대 빨강 · 우리 파랑 · 밴은 글자색) 테두리로 눌린 상태이고, 다른 팀에 있는 영웅은 위 모서리에 팀 색 점이 붙습니다. 밴된 영웅은 흑백에 밴 표시입니다. 넣을 곳 팀에 넣을 수 없는 영웅(밴됨, 내 역할이 탱커일 때 우리 팀의 탱커)은 흐리게 보이고, 누르면 까닭을 알립니다.
7. **[해석]** 팀 칸의 영웅을 누르면 그 팀에서 뺍니다(× 표시). 그래서 바뀐 영웅은 칸을 눌러 빼고 새 초상화를 눌러도 같은 칸에 들어갑니다(같은 역할의 빈 칸 중 앞쪽에 넣으므로). 빈 칸을 누르면 넣을 곳이 그 팀으로 바뀝니다. 밴 줄의 초상화를 누르면 밴을 풀고, 밴 단계(상대 팀이 빔)면 밴 추천 3명(24장)이 밴 줄에 붙어 누르면 밴합니다.
8. **[해석]** 맵은 큰 화면의 맵 선택 창을 빠른 입력 위에 띄워 고릅니다. 공수 · 내 역할 · 추천 고르기(내 픽) · 결과 기록 · 되돌리기 · 전체 비우기 · 새 경기는 작은 창과 같은 일을 하고 알림도 같습니다(**28장에서 바뀜**: 결과 기록은 뺌). 작은 창의 입력칸(이름 · 초성 찾기)은 두지 않습니다. 휴대폰에서 치면 화면 반을 자판이 가리고, 판 · 맵 선택 창 · 버튼으로 모두 할 수 있어서입니다.
9. **[해석]** 열면 주소에 `#quick`을 더합니다(방문 기록 하나). 그래서 휴대폰의 뒤로 가기(안드로이드 뒤로 버튼, iOS 뒤로 쓸기)로 닫히고, 앞으로 가기로 다시 열립니다. 닫기 버튼이나 Esc로 닫으면 더한 기록을 뒤로 가기로 지웁니다. `…/ow-pick/#quick` 주소로 바로 열 수도 있어서 휴대폰 홈 화면에 바로 가기를 만들어 둘 수 있습니다(이렇게 열었으면 닫을 때 주소에서 `#quick`만 지움).
10. **[해석]** 열려 있는 동안 휴대폰 화면이 꺼지지 않게 합니다(Screen Wake Lock API). 게임 중에 화면이 꺼지면 잠금을 풀어야 해서 빠르게 넣는 의미가 없어지기 때문입니다. 다른 앱으로 가면 브라우저가 풀고, 돌아오면 다시 요청하고, 닫으면 풉니다. 지원하지 않거나(HTTPS가 아닌 주소 포함) 거절하면(절전 모드 등) 창 아래에 `화면이 자주 꺼지면 휴대폰의 화면 꺼짐 시간을 늘려 주세요`를 알립니다. 따로 끄는 버튼은 두지 않습니다(닫으면 풀림).
11. **[해석]** 바뀌는 것은 그 기기의 이 탭뿐입니다. 서버가 없어서 PC 화면과는 이어지지 않는다는 것을 창 아래에 적습니다. 큰 화면과 같은 상태를 쓰므로 빠른 입력에서 바꾼 것은 닫으면 큰 화면에 그대로 보이고, 열린 동안 다시 그릴 일(통계를 늦게 받음 등)이 생기면 빠른 입력도 다시 그립니다. 넣을 곳은 닫았다 열어도 그대로이고, 알림과 뺄 영웅 고르기는 열 때마다 처음부터입니다.
12. **[해석]** 창이 열려 있으면 뒤의 큰 화면은 누를 수 없고(모달) 스크롤되지 않습니다. 맵 선택 창에서 맵을 고르면 포커스는 빠른 입력의 맵 버튼으로 돌아오고, 빠른 입력을 닫으면 머리말의 `빠른 입력` 버튼으로 돌아옵니다. 포커스가 있던 버튼이 다시 그려지면(팀 칸 · 추천 · 밴) 포커스를 같은 버튼으로, 그 버튼이 없어졌으면 고른 넣을 곳 버튼으로 옮깁니다.
13. **[해석]** 2번(PC 작은 창의 초상화 판)은 이번에 하지 않았습니다. 판 순서와 누르기 규칙은 core에 있어서(`boardOrder` · `tapHero`) 나중에 작은 창에서도 쓸 수 있습니다. 작은 창과 빠른 입력이 같이 쓰는 알림 문구는 `heroNote` 하나로 모았습니다(작은 창의 문구는 그대로).

### 27.2 새 문구

| 위치 | 문구 |
|---|---|
| 머리말 | 버튼 `빠른 입력` (마우스를 올리면 `휴대폰을 게임 옆에 두고 초상화를 눌러 영웅을 넣는 화면`) |
| 창 위 | 맵 버튼 `{맵}` / `{모드}`(공수가 없으면 `· 공수 구분 없음`), 맵이 없으면 `맵 없음` / `눌러서 맵 고르기`, `되돌리기`, 닫기 `×`(이름 `빠른 입력 닫기`), 공수 · 내 역할 버튼 |
| 넣을 곳 | `상대 팀` `우리 팀` `밴` |
| 팀 칸 | 영웅 칸 이름 `{팀} 팀에서 {영웅} 빼기`, 빈 칸 `{팀} 팀 {역할} 빈 칸, 넣을 곳을 {팀} 팀으로`, 밴 `{영웅} 밴 풀기`, 밴이 없으면 `없음 (밴을 고르고 초상화를 누르세요)` |
| 판 | `{맵}에서 자주 나오는 영웅부터`(맵이 없으면 `이번 시즌에 자주 나오는 영웅부터`), 초상화 이름 `{영웅}`에 `, 밴됨` · `, 상대 팀` · `, 우리 팀` · `, 내 자리`를 붙임, 뺄 후보는 `{영웅} 대신 {넣을 영웅} 넣기` |
| 알림(누르기 전) | `누르면 상대 팀에 넣고, 다시 누르면 빼요` / `누르면 우리 팀에 넣고, 다시 누르면 빼요` / `누르면 밴하고, 다시 누르면 밴을 풀어요`, 맵이 없으면 `맵부터 골라 보세요. 그 맵에서 자주 나오는 영웅부터 놓여요` |
| 알림 | `{영웅}을 {팀} 팀 {역할}에 넣었어요`, `{팀} {역할}: {뺀 영웅} → {넣은 영웅}`, `{팀} 팀에서 {영웅}을 뺐어요`, `{영웅}을 밴했어요`, `{영웅} 밴을 풀었어요`, `{영웅}을 밴했어요 (밴 추천)`, `{팀} {역할} 칸이 다 찼어요. {영웅}을 누구 대신 넣을까요? 뺄 영웅을 누르세요`와 버튼 `취소`, `바꾸지 않았어요`. 넣지 못할 때는 작은 창과 같고 내 자리만 `우리 팀 {역할} 자리는 나예요. 내 역할을 바꾸려면 위에서 '{역할}'을 누르세요` |
| 추천 | `추천 · {역할}`(상대가 없으면 `시작 픽 추천 · {역할}`), `티어 {티어}`, 카드 이름 `{순위}위 {영웅} {점수}점, 예상 승률 n%, 내 픽으로 보기` |
| 창 아래 | `이 화면이 열려 있는 동안 휴대폰 화면이 꺼지지 않아요.` / `화면을 켜 두지 못했어요(지원하지 않는 브라우저이거나 절전 모드). 화면이 자주 꺼지면 휴대폰의 화면 꺼짐 시간을 늘려 주세요.`, `이 화면에서 바꾼 것은 이 기기에만 남아요. PC 화면과는 이어지지 않아요.` |

### 27.3 코드

```ts
// src/core/quick.ts  boardOrder(판 순서: 역할마다 likelyEnemies의 픽률 순), tapHero · applyTap(다시 누르면 빼기 · 밴 풀기, 그 밖에는 planHero)
// src/ui/phone.ts    빠른 입력 창: 열기 · 닫기와 주소(#quick) · 뒤로 가기, 화면 켜 두기, 판 · 팀 칸 · 추천 그리기, 누르기
// src/ui/quick.ts    TEAM · undoNote · heroNote(넣은 뒤 · 넣지 못할 때의 알림)를 빠른 입력과 같이 씀
// src/app.ts         render가 빠른 입력도 다시 그림, '빠른 입력' 버튼, startPhone, 맵 선택 창을 닫으면 빠른 입력의 맵 버튼으로
// src/main.ts        데이터를 받고 첫 화면을 그린 뒤 startPhone (주소가 #quick이면 엶)
// index.html, src/styles.css  머리말 버튼, <dialog id="ph" class="qp"> (class는 운영법 패널 머리의 .ph와 겹치지 않게 qp)
```

### 27.4 테스트

- `tests/quick.test.ts`에 7개: 다시 누르면 빼기 · 밴 풀기, 그 밖에는 planHero와 같음(밴된 영웅 · 내 자리 · 바꾸기 · 고르기), 뺄 칸의 영웅이 그사이 바뀌었으면 바꾸지 않음, 판 순서(픽률 순 · 같으면 데이터 순, 맵 픽률과 그 역할의 맵 통계가 없을 때의 시즌 픽률, 스냅샷에서 모든 영웅이 한 번씩 · 남극 반도 순서). 모두 236개.
- 화면은 jsdom 스크립트(112가지: 머리말 버튼, 열기와 주소 · 방문 기록, 뒤 화면 스크롤 막기, 화면 켜 두기 요청 · 다시 요청 · 풀기 · 없을 때와 거절할 때 문구, 맵 · 공수 · 내 역할 · 티어 · 되돌리기 상태, 추천 5명이 core 순위 · 예상 승률과 같음, 두 팀 · 밴 칸, 판 순서가 core boardOrder와 같음, 초상화 상태와 이름, 넣기 · 빼기 · 바꾸기 · 뺄 영웅 고르기(판 · 칸) · 취소 · 다른 영웅, 밴된 영웅, 칸을 눌러 빼기와 포커스, 우리 팀, 내 자리, 밴 · 밴 풀기 · 밴 6명 · 밴 줄, 밴 추천이 큰 화면과 같음, 맵 선택 창과 포커스 · 판 다시 만들기, 공수, 추천 고르기, 결과 기록 · 되돌리기, 큰 화면에서 바꾸면 따라 그림, 새 경기, 닫기 · 뒤로 가기 · 앞으로 가기, `#quick` 주소로 열기 · 닫기, 고르는 중에 칸이 비면 그만둠, 큰 화면의 영웅 선택 창이 열리지 않음)로 확인했습니다. 15 · 16 · 18 · 19 · 20 · 21 · 22 · 23 · 24 · 25 · 26장 스크립트는 그대로 통과합니다.
- Edge headless 스크린샷: 390×844(밝은 · 어두운 테마, 뺄 영웅 고르기), 390×660(판이 스크롤되고 추천은 아래에 붙음), 360×640, 가로 844×390, 태블릿 768×1024, 휴대폰 · PC의 머리말 버튼 줄. 스크린샷에서 닫힌 창이 처음부터 보이는 것(class `ph`가 운영법 패널 머리의 `.ph{display:flex}`와 겹침)과 넓은 화면에서 판이 아래로 처지는 것을 찾아 고쳤습니다.

### 27.5 커밋

1. `feat(core): 휴대폰 빠른 입력의 판 순서와 누르기 규칙`
2. `feat(ui): 휴대폰 빠른 입력 (화면 전체 창, 초상화 판)`
3. `docs: 휴대폰 빠른 입력 (PLAN 27장, README)`

## 28. 경기 기록 삭제 (2026-12-11 요청)

요청 원문:

> 지금 사이트에서 경기 기록은 생각해보니 필요없을거 같아. 이 기능은 전부 삭제해줘.

### 28.1 정한 것

1. **[변경]** 경기 기록(26장)을 모두 뺍니다. 머리말의 `경기 기록` 버튼과 기록 창(이번 경기 결과 · 내 승률 · 최근 경기 · 내보내기 · 가져오기 · 모두 지우기), 작은 창의 `결과` 버튼과 검색 명령 `승리` · `패배` · `무승부`, 빠른 입력(27장)의 결과 버튼입니다. 작은 창에서 `승리`를 쳐도 찾는 것이 없습니다.
2. **[변경]** 되돌리기는 다시 보드(화면 상태)만 되돌립니다(26.1의 11 전으로). 머리말 · 작은 창 · 빠른 입력 모두 알림은 `되돌렸어요` · `되돌릴 것이 없어요`뿐입니다.
3. **[해석]** 머리말은 PC에서 경기 기록 전과 같고(`조합 복사` 다음이 `작은 창`), 휴대폰(폭 600px 이하)에서는 버튼 4개 아래 줄 전체를 `빠른 입력`이 씁니다(27.1의 1에서 `경기 기록`과 반씩 쓰던 줄). 빠른 입력은 결과 줄이 빠져 390×844 창에서 전체 비우기 · 새 경기까지 스크롤 없이 보입니다(아래 안내 두 줄만 스크롤).
4. **[해석]** 이미 브라우저에 저장된 기록(`owpick.games.v1`)은 지우지 않고 그대로 둡니다. 사이트는 이 값을 읽지도 쓰지도 않습니다. 지우면 되돌릴 수 없고, 나중에 기능을 다시 들이면 그대로 쓸 수 있어서입니다. 브라우저에서 이 사이트의 데이터를 지우면 함께 사라집니다(화면 상태도 같이 지워짐).
5. **[해석]** 예상 승률(22장)은 그대로입니다. 경기 기록이 예상 승률을 썼을 뿐, 예상 승률은 경기 기록을 쓰지 않습니다. 운영법 패널 설명의 `경기 기록으로 잰 값이 아니라`는 이 기능이 아니라 실제 경기 데이터를 뜻해서 그대로 둡니다.
6. **[해석]** 26장은 만들 때의 기록으로 남기고 머리에 `28장에서 모두 삭제`를, 27장에서 경기 기록에 기대던 곳에는 `28장에서 바뀜`을 적었습니다.

### 28.2 코드

```ts
// 지움: src/core/games.ts, src/ui/games.ts, tests/games.test.ts, types.ts의 Game · GameResult (types.ts · ctx.ts는 26장 전과 같아짐)
// src/app.ts        경기 기록(기록 · 지우기 · 내보내기 · 가져오기 · 모두 지우기)과 기록 창 이벤트를 뺌. mutate · undo는 26장 전으로(되돌리기 기록은 상태 JSON만, undo는 boolean)
// src/ui/quick.ts   결과 버튼 · 결과 명령과 QuickActions.record를 뺌. undoNote(되돌리기 알림)는 boolean을 받음 (빠른 입력도 씀)
// src/ui/phone.ts   결과 버튼을 뺌
// index.html, src/styles.css  머리말 버튼, 기록 창, 기록 창 · 결과 버튼 스타일, .vh(기록 창에서만 씀)를 뺌. 휴대폰 머리말의 빠른 입력은 한 줄 전체
```

### 28.3 테스트

- 단위 테스트는 경기 기록 17개가 빠져 219개입니다.
- 26장 전 코드(200c0bc)와 견주어 `src/app.ts` · `src/ui/quick.ts` · `index.html` · `src/styles.css`에는 빠른 입력(27장)으로 바뀐 것만 남고, `src/ctx.ts` · `src/types.ts`는 같은 것을 git diff로 확인했습니다.
- jsdom 스크립트(29가지): 머리말 버튼(`경기 기록` 없음, 순서), 기록 창 · 결과 · 역할 · 지우기 · 파일 버튼이 없음, 화면 글에 경기 기록이 없음(예상 승률 설명은 남음), 큰 화면 되돌리기는 보드만, 작은 창의 결과 버튼 · `승리` · `패배` · `무승부` 명령이 없음과 Ctrl+Z · 되돌리기 버튼, 빠른 입력의 결과 버튼이 없음과 되돌리기, 미리 넣어 둔 `owpick.games.v1`을 앱이 한 번도 읽거나 쓰거나 지우지 않고 값이 그대로임(localStorage 호출을 가로채 확인), 빌드한 JS · CSS · HTML에 경기 기록 코드 · 문구 · 스타일이 남지 않음. 27장 스크립트는 결과 기록 확인을 `결과 버튼 없음`으로 바꿔 110가지이고, 15 · 16 · 18 · 19 · 20 · 21 · 22 · 23 · 24 · 25장 스크립트는 그대로 통과합니다.
- Edge headless 스크린샷: 휴대폰 머리말(빠른 입력이 한 줄 전체), PC 머리말, 빠른 입력 390×844(결과 버튼 없음).

### 28.4 커밋

1. `feat(ui): 경기 기록 삭제 (기록 창, 작은 창 · 빠른 입력의 결과 버튼)`
2. `refactor(core): 경기 기록 코드와 테스트 삭제`
3. `docs: 경기 기록 삭제 (PLAN 28장, README)`
