#!/bin/sh
# 전체 빌드: 한국어 → 영어·일본어 → 언어 전환·hreflang·통합 sitemap
set -e
cd "$(dirname "$0")"
OUT=${OUT:-../site}
node gen.js app.html $OUT >/dev/null
node topics.js app.html $OUT >/dev/null
node split.js app.html $OUT >/dev/null
python3 i18n.py $OUT
python3 ko_meta.py $OUT
python3 og.py $OUT
python3 mobile_css.py $OUT
python3 popup.py $OUT
[ -n "$NOCLEAN" ] || python3 clean_urls.py $OUT
