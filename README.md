# govietnam.org

베트남 여행 가이드 (한국어 · English · 日本語 · 简体中文 · 繁體中文)

- `site/` — 배포되는 정적 사이트 (Cloudflare Pages 출력 폴더)
- `src/` — 원본 소스. `cd src && sh build.sh` 로 `site/`를 다시 만듭니다
  (필요: Node, Python 3, `pip install opencc-python-reimplemented`)

수정 → `site/` 재빌드 → 커밋·푸시하면 Cloudflare Pages가 자동 배포합니다.

## 클룩 (2026-12-25)
- AID 150227 (govietnam.org). app.html KL{도시:[[activityId,ko,en,평점,후기]]}, klUrl, klBox(ids). 도시 #book(popBox), 홈, booking 에 노출. 비한국어는 KLL 로케일(en-US/ja/zh-CN/zh-TW).
