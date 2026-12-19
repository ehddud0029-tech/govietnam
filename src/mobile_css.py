# 모바일 가독성 보정 CSS를 모든 페이지에 주입 (한글 단어 단위 줄바꿈, 빈 칸 제거, 월별 날씨 4열, 출처 표 카드형)
import sys, pathlib
OUT = pathlib.Path(sys.argv[1]); css = (pathlib.Path(__file__).parent / "mobile.css").read_text(encoding="utf-8")
tag = "<style id=\"mfix\">" + css.replace("\n", "") + "</style><script>addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[data-end]').forEach(function(e){if(Date.now()>Date.parse(e.dataset.end))e.remove()});document.querySelectorAll('.deals').forEach(function(d){if(!d.querySelector('.deal'))d.remove()})})</script>"
js = "<script id=\"ptabs\">" + (pathlib.Path(__file__).parent / "tabs.js").read_text(encoding="utf-8") + "</script>"
n = 0
for f in OUT.rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    if 'id="mfix"' in s: continue
    if f.name == "credits.html": s = s.replace("<table>", '<table class="cred">')
    s = s.replace("</head>", tag + "\n</head>", 1)
    if "<main" in s: s = s.replace("</body>", js + "\n</body>", 1)
    f.write_text(s, encoding="utf-8"); n += 1
print("mobile css", n)
