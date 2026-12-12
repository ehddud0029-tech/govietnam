# Cloudflare 배포용: 내부 주소에서 .html 제거 (index.html → 폴더 주소)
import re, sys, pathlib
OUT = pathlib.Path(sys.argv[1])
PAT = re.compile(r'(?<![\w/.:-])((?:https://govietnam\.org/)?(?:\.\./)?(?:(?:en|ja|zh|zh-tw)/)?)([a-z0-9-]+)\.html(?=[?#"\'`<\s)])')
def fix(m):
    pre, name = m.group(1), m.group(2)
    return (pre or "./") if name == "index" else pre + name
n = 0
for f in list(OUT.rglob("*.html")) + [OUT / "sitemap.xml"]:
    s = f.read_text(encoding="utf-8")
    t, k = PAT.subn(fix, s)
    if k:
        f.write_text(t, encoding="utf-8"); n += k
print("clean urls", n)
