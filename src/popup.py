# 첫 화면(5개 언어) 클룩 베트남 숙소 팝업. klook-popup.js 를 복사하고 </body> 위에 한 줄을 넣음
import sys, shutil, pathlib
OUT = pathlib.Path(sys.argv[1]); here = pathlib.Path(__file__).parent
TITLE = {"": "베트남 숙소 특가", "en": "Vietnam hotel deals", "ja": "ベトナムのホテル特集", "zh": "越南酒店特惠", "zh-tw": "越南飯店特惠"}
shutil.copy(here / "klook-popup.js", OUT / "klook-popup.js")
for lang, title in TITLE.items():
    f = OUT / lang / "index.html"; s = f.read_text(encoding="utf-8")
    if "klook-popup.js" in s: continue
    path = f"/{lang}/" if lang else "/"
    tag = f'<script src="/klook-popup.js" data-aid="150227" data-dest="1013" data-site="govietnam.org" data-title="{title}" data-path="{path}" defer></script>\n'
    i = s.rindex("</body>"); f.write_text(s[:i] + tag + s[i:], encoding="utf-8")
print("klook popup", len(TITLE))
