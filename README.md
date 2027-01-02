# govietnam.org

베트남 여행 가이드 (한국어 · English · 日本語 · 简体中文 · 繁體中文)

- `site/` — 배포되는 정적 사이트 (Cloudflare Pages 출력 폴더)
- `src/` — 원본 소스. `cd src && sh build.sh` 로 `site/`를 다시 만듭니다
  (필요: Node, Python 3, `pip install opencc-python-reimplemented`)

수정 → `site/` 재빌드 → 커밋·푸시하면 Cloudflare Pages가 자동 배포합니다.

## 클룩 (2026-12-25)
- AID 150227 (govietnam.org). app.html KL{도시:[[activityId,ko,en,평점,후기]]}, klUrl, klBox(ids). 도시 #book(popBox), 홈, booking 에 노출. 비한국어는 KLL 로케일(en-US/ja/zh-CN/zh-TW).

## 맛집 (2026-12-26)
- app.html EAT/eatBox: 2026 미쉐린 가이드(하노이·호치민·다낭) 신규 빕 구르망·셀렉티드 각 4곳. 출처 guide.michelin.com 2026-06-04 발표. 사진 없으면 photos/cat-food.webp.

## 클룩 숙소 팝업 (2027-01-02)
- 첫 화면과 숙소(stay) 화면(5개 언어)에서 들어온 지 2.5초 뒤, 탭마다 화면별로 한 번씩. 도시 74(다낭), AID 150227. 파일 src/klook-popup.js, 붙이는 스크립트 src/popup.py (build.sh에서 실행).
- 숙소 이름의 언어는 방문자 브라우저 언어를 따름.
