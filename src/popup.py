# 첫 화면과 숙소(stay) 화면(5개 언어) 클룩 다낭 숙소 팝업. 들어온 지 2.5초 뒤, 화면마다 한 번씩.
# 클룩 도시 번호: 다낭 74, 호이안 75, 호치민 33, 하노이 34, 후에 35, 베트남 전체 1013 (2027-01-02 확인). klook-popup.js 를 복사하고 </body> 위에 한 줄을 넣음
import sys, shutil, pathlib
OUT = pathlib.Path(sys.argv[1]); here = pathlib.Path(__file__).parent
TITLE = {"": "다낭 숙소 특가", "en": "Da Nang hotel deals", "ja": "ダナンのホテル特集", "zh": "岘港酒店特惠", "zh-tw": "峴港飯店特惠"}
shutil.copy(here / "klook-popup.js", OUT / "klook-popup.js")
for lang, title in TITLE.items():
    base = f"/{lang}/" if lang else "/"
    for page, path in (("index", base), ("stay", base + "stay")):
        f = OUT / lang / f"{page}.html"; s = f.read_text(encoding="utf-8")
        if "klook-popup.js" in s: continue
        tag = f'<script src="/klook-popup.js?v=1" data-aid="150227" data-dest="74" data-site="govietnam.org" data-title="{title}" data-path="{path}" defer></script>\n'
        i = s.rindex("</body>"); f.write_text(s[:i] + tag + s[i:], encoding="utf-8")
print("klook popup", len(TITLE) * 2)
