# 모바일 가독성 보정 CSS를 모든 페이지에 주입 (한글 단어 단위 줄바꿈, 빈 칸 제거, 월별 날씨 4열, 출처 표 카드형)
import sys, pathlib
OUT = pathlib.Path(sys.argv[1]); css = (pathlib.Path(__file__).parent / "mobile.css").read_text(encoding="utf-8")
tag = "<style id=\"mfix\">" + css.replace("\n", "") + "</style>"
n = 0
for f in OUT.rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    if 'id="mfix"' in s: continue
    if f.name == "credits.html": s = s.replace("<table>", '<table class="cred">', 1)
    f.write_text(s.replace("</head>", tag + "\n</head>", 1), encoding="utf-8"); n += 1
print("mobile css", n)
