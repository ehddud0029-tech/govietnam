# go.viet build kit

Source files for the go.viet Vietnam travel guide, published as the Claude artifact
`794f3e2d-5f26-496a-85db-295eac8ec4c1` ("go.viet · 베트남 여행 가이드").
Five languages (ko at the root, en/, ja/, zh/, zh-tw/), 28 pages each, plus photos/.

## Files
- `app.html`: the Korean master app. All data lives here (CITIES, SPOTS, FOOD, PLANS, P, PROD, TPROD, PH, ...).
  Everything before the line `/* state */` is data; the build scripts read it.
- `gen.js`: builds the 9 city pages. `topics.js`: builds the topic pages, sitemap and robots.
- `split.js`: splits app.html into the 9 menu pages (index, cities, spots, eat, itinerary, getting-around, checklist, booking, qna).
- `i18n.py` + `seg.py` + `i18n/*.json`: translation build for en, ja, zh (Simplified) and zh-tw (Traditional, made from zh with OpenCC s2twp plus `tw_override.json`).
- `build.sh`: full build. Run it from this folder; it writes into `../goviet/`.

## Rebuild from this kit
```
mkdir -p ~/work/gen/i18n ~/work/goviet && cd ~/work/gen   # put every kit file here, i18n/*.json into i18n/
pip install --break-system-packages opencc-python-reimplemented
sh build.sh        # needs node and python3
```
Then publish the HTML files (every `*.html` at the root and in en/, ja/, zh/, zh-tw/, plus sitemap.xml and robots.txt)
to the artifact with `publish_files` in patch mode. Photos are already in the artifact under photos/ and are kept.

## Affiliate data (inside app.html)
- `P`: MyRealTrip products. Each entry: `key:[myrealt.rip link, Korean title, rating, review count, city id]`.
  `PROD` maps spot ids to P entries. `RATED` is the date the ratings were read.
- `TPROD`: Trip.com products. Each entry: `key:[Trip.com detail id, Korean title, rating, review count, city id]` (new Korean titles must also be added to i18n/en.json, ja.json, zh.json or they show untranslated; build prints "untranslated:").
  `TSPOT` maps spot ids to TPROD keys, `TCITY` gives each city's best Trip.com product.
  Links are built as `https://<host>/things-to-do/detail/<id>/?` + TRIP (affiliate params), so one id works in every language.
- MyRealTrip is Korean-only, so en/ja/zh/zh-tw builds empty `P`/`PROD` and use Trip.com only.

## Monthly refresh (what the scheduled task does)
1. In the built-in browser, open `https://experiences.myrealtrip.com/products/5009871` and run a fetch over every P product id
   (`fetch('/products/'+id)`, read the JSON-LD `offers.availability`, `aggregateRating.ratingValue/reviewCount`).
   Product ids are the numbers behind each myrealt.rip link (open the link once to see `/products/<id>`), or see `ids` below.
2. Do the same for TPROD on `https://kr.trip.com/things-to-do/detail/<id>/` (regex `"reviewCount"` and `"ratingValue"`).
3. Update ratings and review counts in P and TPROD, and set RATED to today's date (Korean format, e.g. 2027년 1월 12일).
4. For any product that is SoldOut or gone: search a replacement with the same theme and city
   (MyRealTrip: `https://www.myrealtrip.com/search?q=<keyword>`, pick the in-stock product with the most reviews;
   Trip.com: `https://kr.trip.com/things-to-do/list?keyword=<keyword>`).
   New MyRealTrip links are made in the person's Chrome (Mato) at
   `https://partner.myrealtrip.com/partnership-marketing/link-generator`: fill `input[placeholder*="URL"]` with
   `https://experiences.myrealtrip.com/products/<id>`, click `main button:not([id]):not([aria-label])`, read the new
   `https://myrealt.rip/...` link from `main`, click the same button again to reset before the next one.
   Check one new link by opening it: it must land on `/products/<id>`.
5. Rebuild, test (no JS errors, no broken links, no Korean in en/ja/zh pages except the 한국어 switcher), publish, report.

## MyRealTrip product ids (as of 2026-12-12)
bana 5009871, hanCruise 5542181, mika 4901286, haNight 3795284, haDay 4901275, myson 5905379, hueCitadel 3520263,
hueTombs 3441351, ntHop 3510284, vinNT 4447805, ntMud 5541563, ntCity 3510254, sand 3442880, dlDay 4393889,
coaster 5541509, hnCity 5820635, puppet 5905287, ninhbinh 3880869, sapa 5905488, halong 3880867, cuchi 5836245,
mekong 5541477, sgScoot 5541437, pqCable 3443012, pqSafari 3885297, pqHop 4773048, pqPepper 5029231
banaQR 6079649, banaHoi 3520244, hoiFull 3795277, hoiEco 3520254, ntSoi 3159964, ntDesert 3510271, dlFromNT 3441446,
hlKo 3888147, muine 4901366, muineSun 3442887, pqTreasure 3888053, pqSmall 5541928 (added 2026-12-25 for POPT)

## Popular picks (POPT / POPH in app.html)
- POPT: per-city MyRealTrip tours, chosen by "many viewed" count on `https://www.myrealtrip.com/search?tab=tour&q=<city>`.
- POPH: per-city Trip.com hotels `[hotelId, Korean name, English name, score/10, reviews]`, chosen from
  `https://kr.trip.com/hotels/<city>-hotels-list-<id>/` (popularity order, first 30) by most reviews with score 8.5+.
  Links: `https://kr.trip.com/hotels/detail/?hotelId=<id>&` + TRIP. Non-Korean pages show the English name.
