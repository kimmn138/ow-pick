# 프로토타입 (Claude 채팅에서 만든 버전)

새 사이트를 만들 때 기준으로 삼는 참고용 폴더입니다. 점수 공식, 화면 구성, 문구는 여기와 같게 유지합니다.

## 파일

- `index.html`: 사이트 전체 (UI, 점수 계산 `evalHero()`, 게임 플랜 문구, localStorage 저장). 같은 폴더의 `heroes.json`, `maps.json`을 fetch로 불러옵니다.
- `heroes.json`: 영웅 54명. 이름, 역할, 시즌 통계(`tier`, `meta`, `win`, `pick`, `ban`), 상성 등급 문자열 `mu`, 궁합 등급 문자열 `sy`.
  - `mu`/`sy`는 heroes.json의 영웅 순서대로 대상 영웅 1명당 한 글자입니다. `0` 매우 불리(매우 나쁨), `1` 불리, `2` 보통, `3` 유리, `4` 매우 유리, `.` 평가 없음.
- `maps.json`: 맵 31개. 모드, OW ATHENA slug, 나무위키 공격/수비 추천 픽(메모 포함), 영웅별 통계 `st = [티어, Total, Meta, Fit, Win, Pick, Ban]`.
- `data/athena/*.csv`: OW ATHENA 표 스냅샷 (2026-12-08 수집, S5 Mid, Americas, 경쟁전). `_overall.csv`는 시즌 전체, 나머지는 맵별입니다.
- `scripts/build_data.py`: owc 데이터 릴리스와 CSV를 JSON으로 변환합니다. `--owc`에 `guide-data.tar.gz`를 푼 폴더를 넘기면 됩니다.
- `scripts/check_athena.py`: CSV 검증. 맵마다 Total ≈ a×Meta + b×Fit + c (a≈0.8)가 잔차 0.1 이내로 맞는지 봅니다.

## 로컬에서 보기

`prototype` 폴더에서 `python3 -m http.server 8000`을 실행하고 http://localhost:8000 을 엽니다. 파일을 더블클릭해서 file://로 열면 fetch가 막혀서 데이터가 안 뜹니다.

## 데이터 출처

- 상성·궁합 등급, 맵 추천 픽과 메모: 나무위키 각 문서 (CC BY-NC-SA 2.0 KR), scarf005/owc의 2026-12-06 데이터 릴리스로 수집.
- 시즌 통계: OW ATHENA (https://www.ow-athena.com).
