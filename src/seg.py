import re,json,sys
UNIT=re.compile(r'(?:\$\{[^{}"\'`]*\}|[^"\'`<>\n{}$])+')
HAN=re.compile(r'[가-힣]')
SRC=['app.html','gen.js','topics.js']
def units(s):
    for m in UNIT.finditer(s):
        t=m.group(0)
        if HAN.search(t):
            st=t.strip()
            a=m.start()+t.index(st)
            yield a,a+len(st),st
def collect():
    seen={};order=[]
    for f in SRC:
        for a,b,t in units(open(f).read()):
            if t not in seen: seen[t]=len(order);order.append(t)
    return order
def apply(s,tr):
    out=[];last=0;miss=[]
    for a,b,t in units(s):
        out.append(s[last:a]);v=tr.get(t)
        if v is None: miss.append(t);v=t
        out.append(v);last=b
    out.append(s[last:]);return ''.join(out),miss
if __name__=='__main__':
    o=collect();json.dump(o,open('i18n/segs.json','w'),ensure_ascii=False,indent=0)
    print(len(o),sum(len(x) for x in o))
