// 사용법: node gen.js <index.html 경로> <출력 폴더>
// index.html 안의 데이터(CITIES, SPOTS, FOOD, PLANS, WX ...)를 그대로 읽어 도시별 정적 페이지를 만든다.
const fs = require("fs"), path = require("path");
const [,, src, out] = process.argv;
const html = fs.readFileSync(src, "utf8");
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const body = scripts[scripts.length - 1][1];
const dataPart = body.slice(body.indexOf("{") + 1, body.indexOf("/* state */"));
const D = new Function(dataPart + "\nreturn {P,PROD,EN,TRIP,AFF,MRT,PAGE,REG,CITIES,CITY,WX,WXL,EVT,SPOTS,FOOD,PLANS,MUST,PH,CPH,CATIMG,ALTIMG,TPROD,TCITY,TSPOT,FPH,dimg,eatBox,DEALS,dealBox,sbox,mbox,popBox,klA,KL,KLS,POPT,POPKO,SEASON,SEAL,KLL,KLX,SNEAR,cpnBox,pnav,psearch,paside,wxBox,aptA,interA,planKA};")();
const {P, PROD, EN, TRIP, AFF, MRT, PAGE, REG, CITIES, CITY, WX, WXL, SPOTS, FOOD, PLANS, MUST, PH, CPH, CATIMG, ALTIMG, TPROD, TCITY, TSPOT, FPH, dimg, eatBox, DEALS, dealBox, sbox, mbox, popBox, klA, KL, KLS, POPT, POPKO, SEASON, SEAL, KLL, KLX, SNEAR, cpnBox, pnav, psearch, paside, wxBox, aptA, interA, planKA} = D;
const HSLUG={dad:"da-nang-1356",hoi:"hoi-an-1775",hue:"hue-1776",cxr:"nha-trang-1777",dli:"dalat-5204",han:"hanoi-286",hlb:"halong-bay-1390",sgn:"ho-chi-minh-city-301",pqc:"phu-quoc-island-5649"};
const hotelList=id=>{const [sl,n]=HSLUG[id].split(/-(?=\d+$)/);return `https://kr.trip.com/hotels/${sl}-hotels-list-${n}/?${TRIP}`};
const fileUrl = f => "https://commons.wikimedia.org/wiki/File:" + encodeURIComponent(f.replace(/ /g, "_"));
const cred = id => { const x = PH[id]; return `사진: <a href="${fileUrl(x[0])}" target="_blank" rel="noopener">${esc(x[1])}</a> · ${x[3] ? `<a href="${x[3]}" target="_blank" rel="noopener">${x[2]}</a>` : x[2]} · Wikimedia Commons`; };
const SP = Object.fromEntries(SPOTS.map(s => [s.id, s]));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SPONS = 'target="_blank" rel="sponsored nofollow noopener"';

const PLAN_OF = {dad:"cen", hoi:"cen", hue:"cth", cxr:"ntd", dli:"dlt", han:"nor", hlb:"nor", sgn:"sou", pqc:"pqd"};
const NEAR = {dad:["hoi","hue"], hoi:["dad","hue"], hue:["dad","hoi"], cxr:["dli","sgn"], dli:["cxr","sgn"], han:["hlb"], hlb:["han"], sgn:["pqc","cxr"], pqc:["sgn"]};
const FOOD_KEY = {dad:["다낭","중부","전국"], hoi:["호이안","중부","전국"], hue:["후에","중부","전국"], cxr:["나트랑","남부","전국"], dli:["달랏","남부","전국"], han:["하노이","전국"], hlb:["하노이","전국"], sgn:["호치민","남부","전국"], pqc:["남부","전국"]};
const INTER = [["다낭 → 호이안","차·Grab","약 45분","저녁 방문 후 돌아오는 일정이 일반적",["dad","hoi"]],["다낭 → 후에","차·기차","약 2~2.5시간","기차로 가면 하이반 고개 해안 풍경",["dad","hue"]],["나트랑 → 달랏","차·버스","약 3~4시간","산길 굽이가 많아요. 멀미 주의",["cxr","dli"]],["하노이 → 하롱베이","리무진 버스·투어 차량","약 2.5~3시간","크루즈 상품에 왕복 차량이 포함된 경우가 많아요",["han","hlb"]],["하노이 → 닌빈","차·투어","약 2시간","당일치기 가능",["han"]],["하노이 → 사파","슬리핑버스·리무진","약 5~6시간","야간 기차(라오까이 경유)도 있어요",["han"]],["호치민 → 꾸찌","차·투어","약 1.5~2시간","오전 반일 투어",["sgn"]],["하노이 ↔ 호치민","국내선","약 2시간","베트남항공·비엣젯·뱀부항공",["han","sgn"]]];
const BANLBL = {"명소":"입장권 · 시내 투어","자연":"투어 · 크루즈","체험":"티켓 · 체험 예약","시장·쇼핑":"시티 투어","야경":"야경 투어"};
const tpOf = s => TPROD[TSPOT[s.id] || TCITY[s.c]];
const tripUrl = s => `https://kr.trip.com/things-to-do/detail/${tpOf(s)[0]}/?${TRIP}`;
const tlab = t => t[2] ? `트립닷컴 · ★${t[2].toFixed(1)} · 후기 ${t[3].toLocaleString()}개` : "트립닷컴 · 추천 상품";
const KLID = Object.fromEntries([...Object.values(KL).flat(), ...KLX].map(k => [k[0], k]));
const KLURL = k => `https://www.klook.com/${KLL}/activity/${k[0]}/?aid=150227`;
// 같은 도시 페이지에서 같은 상품이 반복되지 않도록 카드마다 다른 후보를 고른다
// 맞는 상품이 없는 카드는 다른 상품으로 채우지 않고 광고를 비워 둔다 (도시 투어와 상관없는 곳)
const NOFILL = new Set(["dnmkt"]);
// 그 밖의 카드도 이미 쓴 상품은 다시 붙이지 않는다
const bannersFor = (spots, c) => {
  const used = new Set();
  const kItem = k => ({t:"kl", u:KLURL(k), ti:POPKO ? k[1] : k[2], r:k[3], n:k[4]});
  const tItem = t => ({t:"trip", u:`https://kr.trip.com/things-to-do/detail/${t[0]}/?${TRIP}`, ti:t[1], r:t[2], n:t[3]});
  // 1) 그 명소에 딱 맞는 상품 (마이리얼트립 지정 상품 → 클룩 지정 상품 → 트립닷컴 지정 상품)
  const own = s => {
    const C = [];
    if (PROD[s.id]) C.push({t:"mrt", u:PROD[s.id][0], ti:PROD[s.id][1], r:PROD[s.id][2], n:PROD[s.id][3]});
    if (KLS[s.id] && KLID[KLS[s.id]]) C.push(kItem(KLID[KLS[s.id]]));
    if (TSPOT[s.id] && TPROD[TSPOT[s.id]]) C.push(tItem(TPROD[TSPOT[s.id]]));
    return C;
  };
  // 2) 남는 카드에는 같은 도시의 다른 인기 상품
  // 다른 명소의 입장권(클룩 도시 상품)은 엉뚱해 보여서 빼고, 투어 상품만 후보로 둔다
  const pool = [...(POPT[c.id] || []).map(k => P[k]).filter(Boolean).map(q => ({t:"mrt", u:q[0], ti:q[1], r:q[2], n:q[3]})),
    ...Object.values(TPROD).filter(t => t[4] === c.id).sort((x, y) => (y[3] || 0) - (x[3] || 0)).map(tItem)];
  const picks = spots.map(s => { const p = own(s).find(x => !used.has(x.u)); if (p) used.add(p.u); return p; });
  spots.forEach((s, i) => { if (picks[i] || NOFILL.has(s.id)) return; const p = pool.find(x => !used.has(x.u)); if (p) { used.add(p.u); picks[i] = p; } });
  return spots.map((s, i) => {
    const pick = picks[i];
    if (!pick) return "";
    const lab = pick.t === "mrt" ? (pick.r ? `마이리얼트립 · ★${pick.r.toFixed(1)} · 후기 ${pick.n.toLocaleString()}개` : "마이리얼트립 · 추천 투어")
      : pick.t === "kl" ? (pick.r ? `클룩 · ★${pick.r.toFixed(1)} · 후기 ${pick.n.toLocaleString()}+개` : "클룩 · 추천 투어") : tlab([0, pick.ti, pick.r, pick.n]);
    const b2 = pick.t === "trip" ? `<a class="b2" href="${MRT[c.id]}" ${SPONS}>마이리얼트립 ${c.n} 상품 ↗</a>` : `<a class="b2" href="${tripUrl(s)}" ${SPONS}>트립닷컴 인기 상품 비교 ↗</a>`;
    return `<div class="ban"><span class="adl">광고</span><a class="b1" href="${pick.u}" ${SPONS}><small>${lab}</small><b>${pick.ti} ↗</b></a>${b2}</div>`;
  });
};

const MON = Array.from({length:12}, (_, i) => i + 1 + "월");

function page(c) {
  const spots = SPOTS.filter(s => s.c === c.id);
  const reg = REG.find(r => r[0] === c.r)[1];
  const wx = WX[c.id];
  const goodM = [...wx].map((k, i) => k === "d" ? i + 1 : 0).filter(Boolean);
  const rainM = [...wx].map((k, i) => k === "r" ? i + 1 : 0).filter(Boolean);
  const ga = w => { const ch = w.trim().slice(-1).charCodeAt(0); const bat = ch >= 0xAC00 && ch <= 0xD7A3 ? (ch - 0xAC00) % 28 > 0 : /[013678]$/.test(w.trim()); return String.fromCharCode(bat ? 0xC774 : 0xAC00); };
  const range = a => a.length ? a.map(m => m + "월").join(", ") : "없음";
  const foods = FOOD.filter(f => FOOD_KEY[c.id].some(k => f[3].includes(k)));
  const plan = PLANS.find(p => p.id === PLAN_OF[c.id]);
  const inter = INTER.filter(r => r[4].includes(c.id));
  const faq = [
    [`${c.n} 여행은 몇 월이 가장 좋아요?`, `${c.best}${ga(c.best)} 가장 무난해요. 건기(여행 적기)는 ${range(goodM)}, 우기는 ${range(rainM)}이에요.`],
    [`인천에서 ${c.n}까지 비행시간은?`, `${c.fly}. 직항 편수와 시간은 항공사·시즌마다 달라요.`],
    [`${c.n} 공항에서 시내까지 어떻게 가요?`, `${c.air}. Grab이나 미리 예약한 픽업 차량이 편해요.`],
    [`${c.n}에서 꼭 가 볼 곳은?`, spots.length ? spots.slice(0, 4).map(s => s.n).join(", ") + "부터 시작하세요." : `${c.n} 일대 명소를 둘러보세요.`],
    ["베트남 입국에 비자가 필요해요?", "한국인은 관광 목적 45일까지 무비자예요. 여권 유효기간이 6개월 이상 남아 있어야 해요."]
  ];
  const title = `${c.n} 여행 가이드 2026 · 날씨, 명소 ${spots.length}곳, 코스, 교통 | go.viet`;
  const desc = `${c.n}(${c.vi}) 여행 준비: 월별 날씨와 여행 적기(${c.best}), 명소 ${spots.length}곳, 현지 음식, 추천 일정, 공항 이동, 2026년 바뀐 입국·환전 규정.`;
  const ld = {"@context":"https://schema.org","@type":"FAQPage","mainEntity":faq.map(f => ({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))};
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="https://govietnam.org/${PAGE[c.id]}">
<meta property="og:title" content="${esc(c.n)} 여행 가이드 · go.viet">
<meta property="og:description" content="${esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;800&family=Noto+Sans+KR:wght@400;500;700;800&display=swap">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>
/* go.viet 도시 페이지: 라군 청록 헤더, 망고 포인트, Be Vietnam Pro 800 제목, 둥근 카드 */
:root{color-scheme:light dark;--paper:light-dark(#FFFFFF,#08171B);--surface:light-dark(#FFFFFF,#0F2328);--ink:light-dark(#0D2A30,#E6F2F1);--ink-2:light-dark(#4A6267,#9DB7B9);--line:light-dark(#D5E5E3,#1F3A40);--sea:light-dark(#0F4C5C,#0B3A44);--mango:#F2B705;--red:light-dark(#D9481F,#FF8A65);--teal:light-dark(#0F6170,#7FD1D9);--straw:light-dark(#8F6400,#F2C94C);--teal-soft:light-dark(#E3F2F1,#13343A);--straw-soft:light-dark(#FFF4D1,#3A3015);--red-soft:light-dark(#FDE6DE,#3E2219);--c:${c.c};--fd:"Be Vietnam Pro","Noto Sans KR",sans-serif;--fb:"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif;--fv:"Be Vietnam Pro",system-ui,sans-serif}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}html{scroll-padding-top:80px}h1,h2,h3{word-break:keep-all}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 var(--fb);overflow-x:clip}
a{color:var(--teal)}h1,h2,h3{margin:0}
.wrap{max-width:1080px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
.vi{font-family:var(--fv);color:var(--ink-2);font-size:13px;font-weight:500}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
header.top{position:sticky;top:0;z-index:10;background:var(--sea);color:#fff;padding-top:env(safe-area-inset-top,0px)}
.bar{display:flex;align-items:center;gap:10px;padding-block:10px}
.brand{text-decoration:none;color:#fff;margin-right:auto;font:800 22px/1 var(--fv);letter-spacing:-.04em}.brand i{font-style:normal;color:var(--mango)}
.bar .btn{background:#fff;color:#0D2A30;border:0}
.toc{display:flex;gap:4px;overflow-x:auto;min-width:0;max-width:100%;scrollbar-width:none;border-top:1px solid rgba(255,255,255,.14)}
.toc a{flex:none;padding:10px 12px;font-size:14px;color:rgba(255,255,255,.78);text-decoration:none;min-height:44px;display:flex;align-items:center}
.toc a:hover{color:var(--mango)}
.hero{background:linear-gradient(135deg,color-mix(in srgb,var(--c) 78%,#000),var(--c));color:#fff;position:relative;overflow:hidden}
.hero .wrap{padding-top:30px;padding-bottom:30px;position:relative}
.hero{border-bottom:6px solid var(--mango)}
.hero .big{position:absolute;right:-10px;bottom:-24px;font:700 clamp(70px,13vw,150px)/1 var(--fv);opacity:.12;white-space:nowrap;pointer-events:none}
.crumb{font-size:13px;opacity:.85}.crumb a{color:#fff}
.hero h1{font:800 clamp(30px,5vw,50px)/1.08 var(--fd);letter-spacing:-.02em;margin-top:8px;text-wrap:balance}
.hero p{max-width:40em;margin:10px 0 0;opacity:.92}
.qf{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:18px}
.qf div{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.28);border-radius:10px;padding:10px 12px}
.qf small{display:block;font-size:12.5px;opacity:.8}.qf b{font-size:15px}
@media(max-width:600px){.qf{grid-template-columns:repeat(2,minmax(0,1fr))}.qf b{font-size:13.5px}}
.cta{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--line);background:var(--surface);border-radius:99px;padding:10px 16px;font-size:15px;text-decoration:none;color:var(--ink);min-height:44px}
.btn.primary{background:var(--red);border-color:var(--red);color:#fff}
.hero .btn:not(.primary){background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.4)}
section.s{padding:30px 0 6px}
section.s h2{font:800 clamp(23px,3vw,30px)/1.2 var(--fd);letter-spacing:-.02em;margin-bottom:6px}
.lead{color:var(--ink-2);margin:0 0 14px}
.disc{background:var(--straw-soft);border-radius:8px;padding:10px 14px;font-size:13.5px;margin:16px 0 0}
.wx{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px}
@media(max-width:700px){.wx{grid-template-columns:repeat(6,minmax(0,1fr))}}
.wx div{border-radius:8px;padding:8px 4px;text-align:center;font-size:12.5px;border:1px solid var(--line);background:var(--surface)}
.wx b{display:block;font-size:14px}
.k-d{background:var(--teal-soft)!important;color:var(--teal)}.k-h{background:var(--straw-soft)!important;color:var(--straw)}.k-r{background:var(--red-soft)!important;color:var(--red)}.k-c{background:light-dark(#E6E9F2,#252A36)!important;color:light-dark(#3A4B78,#A9B8E4)}.k-m{background:light-dark(#EEF0E6,#262A20)!important;color:light-dark(#566129,#C2CD8F)}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--ink-2);margin-top:10px}
.spots{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px}
article.sp{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px;display:flex;flex-direction:column;gap:4px}
article.sp h3{font-size:18px}
.hero.hasph .hbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}.hero.hasph .wrap{z-index:2}.hero.hasph .big{display:none}
.hero.hasph::before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#000) 0%,color-mix(in srgb,var(--c) 45%,transparent) 65%,rgba(0,0,0,.15) 100%);z-index:1}
.hero .hcred{position:absolute;right:10px;bottom:4px;margin:0;font-size:11px;opacity:.85;z-index:2;max-width:calc(100% - 20px);text-align:right}.hero .hcred a{color:#fff}
figure.spf{margin:-16px -18px 10px;position:relative}
figure.spf img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:18px 18px 0 0}
figure.spf figcaption{font-size:11px;color:var(--ink-2);padding:5px 18px 0;line-height:1.45}figure.spf a{color:inherit}

article.sp .m{font-size:12.5px;color:var(--teal);font-weight:600}
article.sp p{margin:4px 0 0;font-size:15px}
article.sp .tip{border-left:3px solid var(--straw);background:var(--straw-soft);padding:6px 10px;border-radius:0 6px 6px 0;font-size:14px;color:var(--ink);margin-top:8px}
.ban{position:relative;display:flex;flex-direction:column;gap:2px;background:var(--straw-soft);border-radius:12px;padding:10px 14px 12px;margin-top:auto}
article.sp>a[href*="google.com/maps"]{margin-bottom:10px}
.ban .adl{position:absolute;top:10px;right:12px;font-size:11px;font-weight:700;color:var(--straw);border:1px solid currentColor;border-radius:4px;padding:0 5px}
.ban .b1{display:flex;flex-direction:column;justify-content:flex-start;text-decoration:none;color:var(--ink);height:62px;padding-right:44px}
.ban .b1 small{display:block;font-size:12px;line-height:18px;height:18px;color:var(--straw);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ban .b1 b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;font-size:15px;line-height:21px;height:42px;margin-top:2px}
.ban .b1:hover b{color:var(--red)}
.ban .b2{display:block;font-size:13px;line-height:28px;height:28px;color:var(--teal);text-decoration:none;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dishes{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.dish{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:13px 15px}
.dish b{font-size:16px}.dish .vi{display:block}.dish p{margin:6px 0 0;font-size:14px;color:var(--ink-2)}
.day{background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px}
.day h3{font-size:17px}.day h3 span{background:var(--mango);color:#0D2A30;border-radius:6px;font-size:13px;padding:2px 8px;margin-right:8px}
.day ul{list-style:none;margin:10px 0 0;padding:0}
.day li{display:grid;grid-template-columns:56px 1fr;gap:10px;padding:7px 0;border-top:1px dashed var(--line);font-size:15px}
.day li em{font-style:normal;color:var(--red);font-weight:600;font-size:13px;padding-top:2px}
table{width:100%;border-collapse:collapse;font-size:15px;background:var(--surface);border:1px solid var(--line);border-radius:10px;overflow:hidden}
th,td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}
th{color:var(--ink-2);font-weight:500;font-size:13px}
.nw{white-space:nowrap}
@media(max-width:600px){.stack thead{display:none}.stack tr{display:grid;padding-block:8px;border-bottom:1px solid var(--line)}.stack td{display:flow-root;border:0;padding:3px 12px 3px 7.5em}.stack td::before{content:attr(data-l);float:inline-start;width:6.5em;margin-inline-start:-6.8em;color:var(--ink-2);font-size:12.5px}}
.must{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}
.mc{background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:12px 14px;font-size:14px}
.mc.warn{border-color:var(--red);background:var(--red-soft)}.mc b{display:block;font-size:15.5px}
.bk{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px}
.bk a{display:flex;flex-direction:column;gap:2px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:14px 16px;text-decoration:none;color:var(--ink);min-height:44px}
.bk a b{font-size:16px}.bk a span{font-size:13.5px;color:var(--ink-2)}
details{background:var(--surface);border:1px solid var(--line);border-radius:10px;margin-bottom:8px}
summary{padding:14px 16px;font-weight:600;cursor:pointer}
details div{padding:0 16px 14px;color:var(--ink-2)}
.near{display:flex;flex-wrap:wrap;gap:8px}
footer{background:var(--sea);margin-top:36px;padding:24px 0 30px;font-size:13px;color:rgba(255,255,255,.75)}footer b{color:#fff}
footer p{margin:4px 0}.clinks{display:flex;flex-wrap:wrap;gap:6px 14px;margin-bottom:10px}.clinks a{color:#fff;font-size:14px}
</style>
</head>
<body>
<header class="top cityh">
 <div class="wrap bar"><a class="brand" href="index.html">go<i>.</i>viet</a><a class="btn" href="cities.html">다른 도시</a></div>
 ${pnav("cities")}
</header>
<div class="pregrow"><div class="wrap">${psearch()}</div></div>

<section class="hero hasph">
 <img class="hbg" src="photos/${CPH[c.id]}.webp" alt="" fetchpriority="high">
 <span class="big" aria-hidden="true">${esc(c.vi)}</span>
 <div class="wrap">
  <div class="crumb"><a href="index.html">베트남 여행</a> › ${reg} › ${c.n}</div>
  <h1>${c.n} 여행 가이드</h1>
  <span class="vi" style="color:#fff;opacity:.85;font-size:15px">${esc(c.vi)}</span>
  <p>${c.d}</p>
  <div class="qf"><div><small>인천 출발 비행</small><b>${c.fly}</b></div><div><small>공항 → 시내</small><b>${c.air}</b></div><div><small>추천 시기</small><b>${c.best}</b></div><div><small>명소</small><b>${spots.length}곳 정리</b></div></div>
  <div class="cta"><a class="btn primary" href="${MRT[c.id]}" ${SPONS}>${c.n} 투어·입장권 보기 ↗</a><a class="btn" href="${hotelList(c.id)}" ${SPONS}>숙소 ↗</a><a class="btn" href="${AFF.flight}" ${SPONS}>항공권 ↗</a></div>
 </div>
 <p class="hcred">${cred(CPH[c.id])}</p>
</section>
<div class="ctabs"><nav class="toc wrap" aria-label="목차"><a href="#weather">날씨</a><a href="#spots">명소</a><a href="#food">음식</a>${plan ? '<a href="#plan">추천 일정</a>' : ""}<a href="#move">교통</a><a href="#prep">입국·환전</a><a href="#book">할인받아 예약</a><a href="#faq">FAQ</a></nav></div>

<div class="wrap pl"><main>
<section class="s" id="weather"><h2>${c.n} 날씨와 옷차림</h2>
<p class="lead">건기(여행 적기)는 ${range(goodM)}, 우기는 ${range(rainM)}이에요. 같은 달이라도 해마다 차이가 있어요.</p>
${wxBox(c.id, MON)}
${((mp) => mp.length ? `<h3 class="smh">${c.n} 월별 추천 명소</h3><div class="smo">${mp.map(([m, x]) => `<a href="seasons.html#m${m}"><b>${MON[m - 1]}</b><span>${x.t}</span></a>`).join("")}</div>` : "")(SEASON.flatMap((m, i) => m.filter(x => x.c === c.id).map(x => [i + 1, x])))}
</section>



<section class="s" id="spots"><h2>${c.n} 가볼 만한 곳 ${spots.length}곳</h2>
<p class="lead">소요 시간과 현지에서 알아 두면 좋은 팁을 함께 정리했어요.</p>
<div class="spots">${((B) => spots.map((s, si) => `<article class="sp"><figure class="spf"><img src="photos/${PH[s.id] ? s.id : (ALTIMG[s.id] || CATIMG[s.cat])}.webp" alt="${PH[s.id] ? esc(s.n) : ""}" loading="lazy" decoding="async"><figcaption>${PH[s.id] ? cred(s.id) : "분류별 일러스트 이미지예요. 실제 모습과 달라요."}</figcaption></figure><span class="m">${s.cat} · 소요 ${s.t}</span><h3>${s.n}</h3><span class="vi">${esc(s.vi)}</span><p>${s.d}</p><div class="tip">${s.tip}</div><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.vi + " " + c.vi)}" target="_blank" rel="noopener" style="font-size:14px;margin-top:6px">구글 지도에서 보기 ↗</a>${B[si]}</article>`).join(""))(bannersFor(spots, c))}</div>
${c.id === "han" ? "" : ""}
</section>

<section class="s" id="food"><h2>${c.n}에서 먹어 볼 음식</h2>
<p class="lead">베트남어 이름을 보여 주면 주문이 쉬워요.</p>
<div class="dishes">${foods.map(f => `<div class="dish">${dimg(FOOD.indexOf(f))}<b>${f[0]}</b><span class="vi">${esc(f[1])}</span><p>${f[2]}</p></div>`).join("")}</div>
${eatBox(c.id, c.n)}
</section>

${plan ? `<section class="s" id="plan"><h2>추천 일정: ${plan.n}</h2><p class="lead">${plan.sub}</p>
${plan.days.map((d, i) => `<div class="day"><h3><span>${i + 1}일차</span>${d[0]}</h3><ul>${d[1].map(s => { const pr = (s[3] && P[s[3]]) || (s[1] && PROD[s[1]]); return `<li><em>${s[0]}</em><div>${s[1] ? `<b>${SP[s[1]].n}</b> — ` : ""}${s[2]}${pr ? ` <a href="${pr[0]}" ${SPONS} style="font-size:13.5px;font-weight:600">투어 보기 ↗</a>` : ""}${klA(s[1], ' style="font-size:13.5px;font-weight:600"')}${planKA(s, ' style="font-size:13.5px;font-weight:600"')}${s[1] && SNEAR[s[1]] ? `<p class="near"><b>주변 추천</b> ${SNEAR[s[1]]}</p>` : ""}</div></li>`; }).join("")}</ul></div>`).join("")}
</section>` : ""}

<section class="s" id="move"><h2>${c.n} 교통</h2>
<p class="lead">${c.air}. 시내에서는 Grab(차량·오토바이 호출)이나 Xanh SM 전기 택시가 편해요.</p>
${inter.length ? `<table class="stack"><thead><tr><th>구간</th><th>수단</th><th>소요</th><th>메모</th><th>예약</th></tr></thead><tbody>${inter.map(r => `<tr><td data-l="구간" class="nw">${r[0]}</td><td data-l="수단">${r[1]}</td><td data-l="소요" class="nw">${r[2]}</td><td data-l="메모">${r[3]}</td><td data-l="예약">${interA(INTER.indexOf(r))}</td></tr>`).join("")}</tbody></table>` : ""}
<div class="apk"><div class="apk-t"><h3>공항 픽업</h3><p>${c.air}. 짐이 많거나 밤늦게 도착하면 미리 예약한 픽업 차량이 편하고, 그렇지 않으면 공항에서 Grab을 불러도 돼요.</p></div><div class="apk-b">${aptA(c.id)}<a href="${AFF.pickup}" ${SPONS}>트립닷컴 공항 픽업 ↗</a></div></div>
<p class="lead" style="margin-top:12px">한국 국제운전면허증은 베트남에서 인정되지 않아요. 차량은 기사 포함으로 예약하세요.</p>
</section>

<section class="s" id="prep"><h2>출발 전 확인: 2026년 입국·환전 규정</h2>
<div class="must">${MUST.slice(0, 4).map(m => `<div class="mc${m.w ? " warn" : ""}"><b>${m.t}</b>${m.d}</div>`).join("")}</div>
<p class="lead" style="margin-top:12px">전체 준비물 체크리스트는 <a href="checklist.html">여행 준비 페이지</a>에 있어요.</p>
</section>

<section class="s" id="book"><h2>${c.n} 예약 바로가기</h2>
${sbox(c.id)}
${popBox(c.id, c.n)}
<div class="bk">
 <a href="${MRT[c.id]}" ${SPONS}><b>${c.n} 투어 · 입장권 ↗</b><span>마이리얼트립 ${c.n} 상품 모아보기</span></a>
 <a href="${hotelList(c.id)}" ${SPONS}><b>${c.n} 숙소 ↗</b><span>트립닷컴 ${c.n} 호텔·리조트 목록</span></a>
 <a href="stay.html#${c.id}"><b>숙소 지역 고르기 →</b><span>${c.n} 어디에 묵을까</span></a>
 <a href="${AFF.flight}" ${SPONS}><b>항공권 ↗</b><span>트립닷컴 직항 비교</span></a>
 <a href="${AFF.pickup}" ${SPONS}><b>공항 픽업 ↗</b><span>트립닷컴 공항 이동</span></a>
 <a href="${AFF.esim}" ${SPONS}><b>베트남 eSIM ↗</b><span>마이리얼트립 이심 모아보기</span></a>
</div>
${cpnBox()}
</section>

<section class="s" id="faq"><h2>${c.n} 여행 자주 묻는 질문</h2>
${faq.map(f => `<details><summary>${f[0]}</summary><div>${f[1]}</div></details>`).join("")}
</section>

<div class="pads">
${sbox(c.id)}
<p class="disc">이 페이지의 마이리얼트립·트립닷컴·클룩 파트너 링크로 예약이 이루어지면 운영자가 소정의 수수료를 받아요. 예약자가 내는 금액은 같아요.</p>
${dealBox(DEALS.filter(x => x.c === c.id))}
${mbox(c.id)}
</div>
<section class="s"><h2>함께 가기 좋은 도시</h2>
<div class="near">${NEAR[c.id].map(k => `<a class="btn" href="${PAGE[k]}">${CITY[k].n} 여행 가이드 →</a>`).join("")}<a class="btn" href="index.html">베트남 전체 보기</a></div>
</section>
</main>${paside(c.r)}</div>

<footer><div class="wrap">
 <nav class="clinks" aria-label="주제별 가이드"><a href="stay.html">숙소 지역</a><a href="plans.html">추천 일정</a><a href="transport.html">교통</a><a href="arrival.html">공항 도착</a><a href="food.html">음식</a><a href="massage.html">마사지</a><a href="budget.html">예산·환전</a><a href="prep.html">여행 준비</a><a href="faq.html">FAQ</a><a href="credits.html">사진 출처</a></nav>
 <nav class="clinks" aria-label="도시별 가이드">${CITIES.map(x => `<a href="${PAGE[x.id]}">${x.n} 여행 가이드</a>`).join("")}</nav>
 <p><b>go.viet</b> · 정보 기준일 2026년 12월 26일. 입국·환전·벌금 규정은 바뀔 수 있으니 출발 전 외교부 해외안전여행과 evisa.gov.vn에서 다시 확인하세요.</p>
 <p>이 사이트의 마이리얼트립·트립닷컴·클룩 파트너 링크로 예약이 이루어지면 운영자가 소정의 수수료를 받습니다.</p>
</div></footer>
</body>
</html>
`;
}

fs.mkdirSync(out, {recursive: true});
for (const c of CITIES) {
  fs.writeFileSync(path.join(out, PAGE[c.id]), page(c));
  console.log(PAGE[c.id], SPOTS.filter(s => s.c === c.id).length + " spots");
}
