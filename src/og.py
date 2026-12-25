# 모든 페이지에 Open Graph·트위터 카드 태그 통일 (제목·설명·주소는 각 페이지 값 사용)
import re, sys, shutil, pathlib, html
OUT = pathlib.Path(sys.argv[1]); here = pathlib.Path(__file__).parent
BASE = "https://govietnam.org"
shutil.copy(here / "og-image.jpg", OUT / "og-image.jpg")
for fn in ("favicon.svg", "favicon.ico", "apple-touch-icon.png"): shutil.copy(here / fn, OUT / fn)
ICON = '<link rel="icon" href="/favicon.ico" sizes="32x32">\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/apple-touch-icon.png">'
LOC = {"": "ko_KR", "en": "en_US", "ja": "ja_JP", "zh": "zh_CN", "zh-tw": "zh_TW"}
def get(p, s):
    m = re.search(p, s); return m.group(1) if m else ""
n = 0
for f in OUT.rglob("*.html"):
    rel = f.relative_to(OUT); lang = rel.parts[0] if len(rel.parts) > 1 else ""
    if lang not in LOC: continue
    s = f.read_text(encoding="utf-8")
    s = re.sub(r'\s*<meta (?:property|name)="(?:og|twitter):[^"]*" content="[^"]*">', "", s)
    t = get(r"<title>([^<]*)</title>", s); d = get(r'<meta name="description" content="([^"]*)"', s)
    u = get(r'<link rel="canonical" href="([^"]*)"', s)
    tags = ['<meta property="og:type" content="website">', '<meta property="og:site_name" content="go.viet">',
            f'<meta property="og:locale" content="{LOC[lang]}">', f'<meta property="og:title" content="{t}">']
    if d: tags.append(f'<meta property="og:description" content="{d}">')
    if u: tags.append(f'<meta property="og:url" content="{u}">')
    tags += [f'<meta property="og:image" content="{BASE}/og-image.jpg">', '<meta property="og:image:width" content="1200">',
             '<meta property="og:image:height" content="630">', '<meta name="twitter:card" content="summary_large_image">']
    s = re.sub(r'\s*<link rel="(?:icon|apple-touch-icon)"[^>]*>', "", s)
    s = s.replace("</head>", ICON + "\n" + "\n".join(tags) + "\n</head>", 1); f.write_text(s, encoding="utf-8"); n += 1
print("og tags", n)
