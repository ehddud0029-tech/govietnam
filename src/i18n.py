# go.viet 다국어 빌드: 한국어 원본(app.html, gen.js, topics.js)을 영어·일본어로 바꿔 /en/, /ja/ 페이지를 만든다.
# 사용법: python3 i18n.py <출력 루트(goviet)>
import json, os, re, subprocess, sys, shutil, glob
sys.path.insert(0, os.path.dirname(__file__))
from seg import apply

G = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(sys.argv[1])
BASE = "https://govietnam.org"
LANGS = {
 "en": dict(host="www.trip.com", loc="&locale=en-US&curr=USD", sub="goviet_en", rate="3.80",
   months='["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"]',
   fx='"US$"+(v/100000*r).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})',
   money='x=>"US$"+Math.round(x).toLocaleString("en-US")',
   fxnote="The default (US$3.80 per 100,000 dong) is the mid-market rate of 25 December 2026, about 26,300 dong to the dollar. Check your bank app for the real rate.",
   fxlabel="100,000 dong = US$",
   budget=[2,3,450,60,20,80,25,15,60], label="English"),
 "ja": dict(host="jp.trip.com", loc="&locale=ja-JP&curr=JPY", sub="goviet_ja", rate="623",
   months='["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"]',
   fx='Math.round(v/100000*r).toLocaleString()+"円"',
   money='x=>Math.round(x).toLocaleString()+"円"',
   fxnote="初期値の623円は2026年12月25日の市場仲値(1円≒約160.5ドン)です。実際のレートは銀行アプリで確認してください。",
   fxlabel="10万ドン=(円)",
   budget=[2,3,60000,9000,3000,10000,4000,2000,8000], label="日本語"),
 "zh": dict(host="hk.trip.com", loc="&locale=zh-HK&curr=CNY", sub="goviet_zh", rate="25.7", hl="zh-Hans", font="SC",
   months='["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"]',
   fx='(v/100000*r).toLocaleString("zh-CN",{maximumFractionDigits:1})+"元"',
   money='x=>Math.round(x).toLocaleString()+"元"',
   fxnote="默认值25.7元是2026年12月25日的市场中间价(约1元≈3,890越南盾),实际汇率请在银行App中确认。",
   fxlabel="100,000越南盾 =(元)",
   budget=[2,3,3000,450,150,600,180,100,400], label="简体中文"),
 "zh-tw": dict(host="hk.trip.com", loc="&locale=zh-HK&curr=TWD", sub="goviet_tw", rate="127", hl="zh-Hant", font="TC",
   months='["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"]',
   fx='Math.round(v/100000*r).toLocaleString()+"元"',
   money='x=>Math.round(x).toLocaleString()+"元"',
   fxnote="預設值127元是2026年12月25日的市場中間匯率(約1元新台幣≈786越南盾),實際匯率請在銀行App中確認。",
   fxlabel="100,000越南盾 =(新台幣)",
   budget=[2,3,12000,2000,600,2500,800,400,1800], label="繁體中文"),
}
CITYKW = {"dad":"Da Nang","hoi":"Hoi An","hue":"Hue","cxr":"Nha Trang","dli":"Da Lat","han":"Hanoi","hlb":"Ha Long Bay","sgn":"Ho Chi Minh City","pqc":"Phu Quoc"}

def rep(s, a, b, cnt=1):
    if a not in s: raise SystemExit("override not found: " + a[:80])
    return s.replace(a, b) if cnt == 0 else s.replace(a, b, cnt)

def overrides(name, s, L, c):
    td = lambda kw: f'"https://{c["host"]}/things-to-do/list?keyword={kw}&"+TRIP'
    s = s.replace('lang="ko"', f'lang="{c.get("hl", L)}"')
    if L == "ja":
        s = s.replace("Noto+Sans+KR", "Noto+Sans+JP").replace('"Noto Sans KR"', '"Noto Sans JP"')
    if c.get("font"):
        s = s.replace("Noto+Sans+KR", "Noto+Sans+" + c["font"]).replace('"Noto Sans KR"', '"Noto Sans ' + c["font"] + '"')
    s = s.replace("https://kr.trip.com/", f"https://{c['host']}/")
    if name == "app.html":
        # 하단 탭 막대(모바일)용 짧은 이름
        for k, v in {"en": {"plan": "Trips", "move": "Transit"}, "ja": {"plan": "コース"}}.get(L, {}).items():
            s = re.sub(r'\["' + k + r'","[^"]*",', '["' + k + '","' + v + '",', s, count=1)
        s = rep(s, 'trip_sub1=goviet&trip_sub3=D21831077"', f'trip_sub1={c["sub"]}&trip_sub3=D21831077{c["loc"]}"')
        s = rep(s, 'tour:"https://myrealt.rip/1LCGI6f"', 'tour:' + td("Vietnam"))
        s = rep(s, 'esim:"https://myrealt.rip/1BydV12"', 'esim:' + td("Vietnam%20eSIM"))
        s = rep(s, 'insure:"https://myrealt.rip/1LCGYe9"', 'insure:""')
        s = rep(s, '\n ["여행자 보험","오토바이 사고·식중독 대비 해외 의료비 보장 확인.","insure","보험 보기"]', '')
        s = re.sub(r'const MRT=\{[^}]*\};', 'const MRT={' + ",".join(f'{k}:' + td(v.replace(" ", "%20")) for k, v in CITYKW.items()) + '};', s, count=1)
        s = re.sub(r'const PROD=\{[^}]*\};', 'const PROD={};', s, count=1)
        s = re.sub(r'const P=\{.*?\]\};', 'const P={};', s, count=1, flags=re.S)
        s = rep(s, 'trip_sub1=goviet_box"', f'trip_sub1={c["sub"]}_box{c["loc"]}"')
        s = rep(s, 'const MRTB=926;', 'const MRTB=0;')
        s = rep(s, 'const POPKO=1;', 'const POPKO=0;')
        s = rep(s, 'const KLL="ko"', 'const KLL="' + {"en":"en-US","ja":"ja","zh":"zh-CN","zh-tw":"zh-TW"}[L] + '"')
        s = re.sub(r'\[(\d+),"[^"]*","([^"]*)",', r'[\1,"\2","\2",', s)
        s = re.sub(r'const DEALS=\[.*?\n\];', 'const DEALS=[];', s, count=1, flags=re.S)
        s = rep(s, "/* state */", "/* state */\nconst MONTHS=" + c["months"] + ";")
        s = rep(s, 'store.get("goviet-rate",5142)', f'store.get("goviet-rate-{L}",{c["rate"]})')
        s = rep(s, 'store.set("goviet-rate",rate)', f'store.set("goviet-rate-{L}",rate)')
        s = rep(s, 'Math.round(v/100000*r).toLocaleString()+"원"', c["fx"])
        s = re.sub(r'<p class="note fxnote">기본값 5,142원[^<]*</p>', f'<p class="note fxnote">{c["fxnote"]}</p>', s, count=1)
    if name == "gen.js":
        if L in ("ja", "zh", "zh-tw"):
            s = rep(s, '.join(", ") : "없음"', '.join("、") : "없음"')
        if L == "en":
            s = rep(s, 'const MON = Array.from({length:12}, (_, i) => i + 1 + "월");', 'const MON = ' + c["months"] + ';')
            s = rep(s, 'a.map(m => m + "월").join(", ")', 'a.map(m => MON[m - 1]).join(", ")')
    if name == "topics.js":
        s = rep(s, '<a href="${AFF.insure}" ${SPONS}>여행자 보험 ↗</a>', '')
        b = c["budget"]
        for k, v in zip(["n","nights","air","hotel","food","tour","spa","move","etc"], b):
            s = re.sub(r'(\["' + k + r'","[^"]*",)\d+\]', lambda m: m.group(1) + str(v) + "]", s, count=1)
        s = rep(s, 'const won=x=>Math.round(x).toLocaleString()+"원";', 'const won=' + c["money"] + ';')
        s = rep(s, 'const K="goviet-budget";', f'const K="goviet-budget-{L}";')
        s = rep(s, 'id="rate" value="5142"', f'id="rate" value="{c["rate"]}"')
        s = re.sub(r'<p class="note fxnote">기본값 5,142원[^<]*</p>', f'<p class="note fxnote">{c["fxnote"]}</p>', s, count=1)
        s = rep(s, '100,000동 = (원)<input', c["fxlabel"] + '<input')
    return s

def load_dict(L):
    if L == "zh-tw":
        from opencc import OpenCC
        cc = OpenCC("s2twp"); zh = json.load(open(os.path.join(G, "i18n", "zh.json"), encoding="utf8"))
        ov = json.load(open(os.path.join(G, "i18n", "tw_override.json"), encoding="utf8"))
        d = {k: ov.get(k) or (cc.convert(v) if re.search(r"[\u4e00-\u9fff]", v) else v) for k, v in zh.items()}
    else:
        d = json.load(open(os.path.join(G, "i18n", L + ".json"), encoding="utf8"))
    return {k: v.replace("'", "\u2019") for k, v in d.items()}

def meta_file(L):
    p = os.path.join(G, "i18n", f"meta_{L}.json")
    if L == "zh-tw":
        from opencc import OpenCC
        cc = OpenCC("s2twp"); m = json.load(open(os.path.join(G, "i18n", "meta_zh.json"), encoding="utf8"))
        m = {k: [cc.convert(x) if x else x for x in v] for k, v in m.items()}
        json.dump(m, open(p, "w", encoding="utf8"), ensure_ascii=False)
    return p

def build(L, c):
    tr = load_dict(L)
    wd = os.path.join(G, "build", L); os.makedirs(wd, exist_ok=True)
    for name in ["app.html", "gen.js", "topics.js", "split.js"]:
        s = open(os.path.join(G, name), encoding="utf8").read()
        s = overrides(name, s, L, c)
        if name != "split.js":
            s, miss = apply(s, tr)
            miss = [m for m in miss if not m.startswith(("//", "/*"))]
            if miss: print(L, name, "untranslated:", miss[:200])
        open(os.path.join(wd, name), "w", encoding="utf8").write(s)
    od = os.path.join(OUT, L); os.makedirs(od, exist_ok=True)
    run = lambda *a: subprocess.run(["node", *a], check=True, capture_output=True, text=True)
    run(os.path.join(wd, "gen.js"), os.path.join(wd, "app.html"), od)
    run(os.path.join(wd, "topics.js"), os.path.join(wd, "app.html"), od)
    run(os.path.join(wd, "split.js"), os.path.join(wd, "app.html"), od, meta_file(L))
    for f in ["sitemap.xml", "robots.txt"]:
        p = os.path.join(od, f)
        if os.path.exists(p): os.remove(p)

ALL = ["ko", "en", "ja", "zh", "zh-tw"]
HL = {"ko": "ko", "en": "en", "ja": "ja", "zh": "zh-Hans", "zh-tw": "zh-Hant"}
LBL = {"ko": "한국어", "en": "English", "ja": "日本語", "zh": "简体中文", "zh-tw": "繁體中文"}
SWCSS = '<style>.langsw{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:4px 14px;padding:5px 16px;font:600 12.5px/1.4 system-ui,sans-serif;background:#0b3843}.langsw a{color:#cfe9e6;text-decoration:none}.langsw a[aria-current]{color:#fff;text-decoration:underline;text-underline-offset:3px}</style>'
def post(L, f, path):
    s = open(path, encoding="utf8").read()
    pre = "" if L == "ko" else L + "/"
    if L != "ko":
        s = s.replace("photos/", "../photos/").replace(BASE + "/", BASE + "/" + pre)
    page = "" if f == "index.html" else f
    alts = "".join(f'<link rel="alternate" hreflang="{HL[h]}" href="{BASE}/{"" if h=="ko" else h+"/"}{page}">' for h in ALL)
    alts += f'<link rel="alternate" hreflang="x-default" href="{BASE}/{page}">'
    extra = "<style>*{word-break:normal!important;overflow-wrap:anywhere;line-break:strict}</style>" if L in ("ja", "zh", "zh-tw") else ""
    s = s.replace("</head>", alts + SWCSS + extra + "</head>", 1)
    up = "" if L == "ko" else "../"
    links = [(k, LBL[k], up + ("" if k == "ko" else k + "/") + f) for k in ALL]
    nav = '<nav class="langsw" aria-label="Language">' + "".join(f'<a href="{h}" hreflang="{HL[k]}" lang="{HL[k]}"{" aria-current=\"true\"" if k == L else ""}>{t}</a>' for k, t, h in links) + "</nav>"
    s = re.sub(r"(<body[^>]*>)", r"\1" + nav, s, count=1)
    open(path, "w", encoding="utf8").write(s)

if __name__ == "__main__":
    for L, c in LANGS.items(): build(L, c)
    files = sorted(os.path.basename(p) for p in glob.glob(os.path.join(OUT, "*.html")))
    for L in ALL:
        d = OUT if L == "ko" else os.path.join(OUT, L)
        for f in files: post(L, f, os.path.join(d, f))
    urls = [f'{BASE}/{"" if L=="ko" else L+"/"}{"" if f=="index.html" else f}' for L in ALL for f in files]
    open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "\n".join(f"<url><loc>{u}</loc></url>" for u in urls) + "\n</urlset>\n")
    print("pages per lang", len(files), "urls", len(urls))
