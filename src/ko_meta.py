# 한국어 페이지 제목·설명 (네이버 권장: 제목 40자, 설명 80자 이내)
import json, re, sys, pathlib, html
OUT = pathlib.Path(sys.argv[1]); here = pathlib.Path(__file__).parent
M = json.load(open(here / "ko_meta.json", encoding="utf-8"))
def attr(s, key, val):
    v = html.escape(val, quote=True)
    return re.sub(r'(<meta (?:name|property)="' + re.escape(key) + r'" content=")[^"]*(")', lambda m: m.group(1) + v + m.group(2), s)
for f, (t, d) in M.items():
    p = OUT / f; s = p.read_text(encoding="utf-8")
    s = re.sub(r'<title>[^<]*</title>', lambda _: '<title>' + html.escape(t, quote=False) + '</title>', s, count=1)
    for k in ("og:title", "twitter:title"): s = attr(s, k, t)
    if d:
        for k in ("description", "og:description", "twitter:description"): s = attr(s, k, d)
    p.write_text(s, encoding="utf-8")
print("ko meta", len(M))
