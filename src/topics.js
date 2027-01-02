// 주제별 정적 페이지 + sitemap.xml + robots.txt 생성
// 사용법: node topics.js <index.html> <출력 폴더>
const fs = require("fs"), path = require("path");
const [,, src, out] = process.argv;
const BASE = "https://govietnam.org"; // ← 실제 도메인으로 바꾸면 canonical·sitemap에 모두 반영돼요
const html = fs.readFileSync(src, "utf8");
const body = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const D = new Function(body.slice(body.indexOf("{") + 1, body.indexOf("/* state */")) +
  "\nreturn {P,PROD,EN,TRIP,AFF,MRT,PAGE,REG,CITIES,CITY,WX,WXL,SPOTS,FOOD,PLANS,MUST,CHECK,FAQ,PH,FPH,dimg,SEASON,SEAL,imgOf,klA,SNEAR,aptA,interA,cpnBox,pnav,psearch,paside,planKA,SLD,LICU};")();
const {P, PROD, EN, TRIP, AFF, MRT, PAGE, CITIES, CITY, WX, WXL, SPOTS, FOOD, PLANS, MUST, CHECK, FAQ, PH, FPH, dimg, SEASON, SEAL, imgOf, klA, SNEAR, aptA, interA, cpnBox, pnav, psearch, paside, planKA, SLD, LICU} = D;
const SP = Object.fromEntries(SPOTS.map(s => [s.id, s]));
const SPONS = 'target="_blank" rel="sponsored nofollow noopener"';
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tp = u => u + (u.includes("?") ? "&" : "?") + TRIP;
const tripKw = k => tp("https://kr.trip.com/things-to-do/list?keyword=" + encodeURIComponent(k));
const HOTEL = {dad:1356,hoi:1775,hue:1776,cxr:1777,dli:5204,han:286,hlb:1390,sgn:301,pqc:5649};
const hotelUrl = id => tp(`https://kr.trip.com/hotels/list?city=${HOTEL[id]}`);

// 도시 페이지의 스타일을 그대로 가져와 같은 디자인을 쓴다
const cityHtml = fs.readFileSync(path.join(out, "da-nang.html"), "utf8");
let CSS = cityHtml.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/--c:#[0-9A-Fa-f]{6};/, "--c:#0F4C5C;");
CSS += `
.hero.t .wrap{padding-top:26px;padding-bottom:26px}
.grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:12px}
.card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:16px 18px;display:flex;flex-direction:column}
.card .bk2{margin-top:auto;padding-top:10px}
.grid2>.card{height:100%}
.card h3{font-size:18px;margin-bottom:6px}.card p{margin:4px 0;font-size:15px}
.card ul{margin:6px 0 0;padding-left:18px;font-size:15px}.card li{margin:4px 0}
.tag2{display:inline-block;font-size:12.5px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--teal-soft);color:var(--teal);margin:0 4px 4px 0}
ol.steps{list-style:none;counter-reset:s;margin:0;padding:0}
ol.steps li{counter-increment:s;position:relative;padding:0 0 16px 48px}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:0;width:34px;height:34px;border-radius:50%;background:var(--mango);color:#0D2A30;font-weight:800;display:grid;place-items:center}
ol.steps b{display:block;font-size:16.5px}
.calc{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:760px){.calc{grid-template-columns:1fr}}
.calc label{display:grid;grid-template-columns:minmax(0,1fr) 130px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);font-size:15px}
.calc input{font:16px var(--fb);padding:9px 10px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);min-height:44px;width:100%;text-align:right}
.sum{position:sticky;top:120px;background:var(--sea);color:#fff;border-radius:18px;padding:18px 20px}
.sum .big{font:800 clamp(30px,5vw,42px)/1.1 var(--fd);color:var(--mango);white-space:nowrap}
.sum dl{display:grid;grid-template-columns:1fr auto;gap:6px 12px;margin:12px 0 0;font-size:14.5px}.sum dd{margin:0;text-align:right;white-space:nowrap}
.ckl{list-style:none;margin:0;padding:0}.ckl li{display:flex;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
.ckl input{width:20px;height:20px;margin-top:3px;accent-color:var(--teal);flex:none}.ckl b{display:block}.ckl span{font-size:14px;color:var(--ink-2)}
.bk2{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.bk2 a{display:inline-flex;align-items:center;min-height:42px;padding:8px 14px;border-radius:99px;background:var(--straw-soft);color:var(--ink);text-decoration:none;font-size:14.5px;font-weight:600}
.bk2 a.p{background:var(--red);color:#fff}
.note{font-size:13.5px;color:var(--ink-2)}
.tbl{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
.tbl table{border-collapse:collapse;width:100%;font-size:13.5px;min-width:620px}
.tbl th,.tbl td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.tbl th{background:var(--teal-soft);font-weight:700}.tbl td a{word-break:break-all}
`;

const TOPICS = [
  ["stay.html", "숙소 지역"], ["seasons.html", "월별 추천"], ["plans.html", "추천 일정"], ["transport.html", "교통"], ["arrival.html", "공항 도착"],
  ["food.html", "음식"], ["massage.html", "마사지"], ["budget.html", "예산·환전"], ["prep.html", "여행 준비"], ["faq.html", "FAQ"]
];
const DISC = `<p class="disc">이 페이지의 마이리얼트립·트립닷컴 파트너 링크로 예약이 이루어지면 운영자가 소정의 수수료를 받아요. 예약자가 내는 금액은 같아요.</p>`;

function shell({file, title, desc, h1, eyebrow, lead, body, ld, script}) {
  const nav = TOPICS.map(([f, n]) => `<a href="${f}"${f === file ? ' aria-current="page" style="color:var(--mango)"' : ""}>${n}</a>`).join("");
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${BASE}/${file}">
<meta property="og:type" content="article"><meta property="og:site_name" content="go.viet">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${BASE}/${file}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;800&family=Noto+Sans+KR:wght@400;500;700;800&display=swap">
<script type="application/ld+json">${JSON.stringify({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"베트남 여행","item":BASE + "/"},{"@type":"ListItem","position":2,"name":h1,"item":`${BASE}/${file}`}]})}</script>
${ld ? `<script type="application/ld+json">${JSON.stringify(ld)}</script>` : ""}
<style>${CSS}</style>
</head>
<body>
<header class="top">
 <div class="wrap bar"><a class="brand" href="index.html">go<i>.</i>viet</a><a class="btn" href="cities.html">도시 고르기</a></div>
 ${pnav("")}
</header>
<div class="pregrow"><div class="wrap">${psearch()}</div></div>
<section class="hero t">
 <div class="wrap">
  <div class="crumb"><a href="index.html">베트남 여행</a> › ${esc(h1)}</div>
  <h1>${h1}</h1>
  ${eyebrow ? `<span class="vi" style="color:#fff;opacity:.85;font-size:15px">${eyebrow}</span>` : ""}
  <p>${lead}</p>
 </div>
</section>
<div class="wrap pl"><main>
${DISC}
${body}
</main>${paside()}</div>
<footer><div class="wrap">
 <nav class="clinks" aria-label="주제별 가이드">${TOPICS.map(([f, n]) => `<a href="${f}">${n}</a>`).join("")}<a href="credits.html">사진 출처</a></nav>
 <nav class="clinks" aria-label="도시별 가이드">${CITIES.map(x => `<a href="${PAGE[x.id]}">${x.n} 여행 가이드</a>`).join("")}</nav>
 <p><b>go.viet</b> · 정보 기준일 2026년 12월 26일. 입국·환전·벌금 규정은 바뀔 수 있으니 출발 전 외교부 해외안전여행과 evisa.gov.vn에서 다시 확인하세요.</p>
 <p>이 사이트의 마이리얼트립·트립닷컴 파트너 링크로 예약이 이루어지면 운영자가 소정의 수수료를 받습니다.</p>
</div></footer>
${script ? `<script>{${script}}</script>` : ""}
</body>
</html>
`;
}
const sec = (id, h2, lead, inner) => `<section class="s" id="${id}"><h2>${h2}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}${inner}</section>`;
const table = (heads, rows) => `<table class="stack"><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${heads[i]}"${i === 0 ? ' class="nw"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;

const PAGES = {};

/* ---------- 숙소 지역 가이드 (B) ---------- */
const STAY = {
  dad: [["미케비치 해변 도로", "바다 전망 호텔·리조트가 줄지어 있어요. 해변 산책과 해산물 식당이 가까워요.", ["가족", "커플", "첫 방문"]],
        ["한강·한시장 주변 시내", "핑크성당·한시장·용다리를 걸어서 다닐 수 있어요. 가성비 호텔이 많아요.", ["쇼핑", "가성비", "짧은 일정"]],
        ["논느억·오행산 쪽 리조트 단지", "대형 리조트가 모인 남쪽 해변. 조용하고 호이안까지 가까워요.", ["휴양", "풀빌라"]],
        ["선짜반도", "산과 바다에 둘러싸인 고급 리조트 지역. 시내까지는 차로 이동해야 해요.", ["허니문", "고급"]]],
  hoi: [["올드타운 도보권", "저녁 등불 거리를 걸어서 오갈 수 있어요. 부티크 호텔과 홈스테이가 많아요.", ["야경", "산책"]],
        ["안방·끄어다이 해변", "올드타운까지 자전거·택시로 10~15분. 해변 리조트와 비치클럽이 있어요.", ["휴양", "커플"]]],
  hue: [["흐엉강 남쪽 신시가지", "강변 호텔과 식당·여행자 거리가 모여 있어요. 왕궁까지 다리만 건너면 돼요.", ["첫 방문", "가성비"]],
        ["강변·교외 리조트", "온천·정원형 리조트가 있어 하루 쉬어 가기 좋아요.", ["휴양"]]],
  cxr: [["쩐푸 해변도로 시내", "해변·야시장·식당이 걸어서 닿는 중심가. 고층 호텔이 많아요.", ["첫 방문", "편의"]],
        ["북쪽 혼쫑 일대", "시내보다 한적하고 혼쫑곶·포나가르가 가까워요.", ["조용함"]],
        ["깜라인 바이다이 리조트 단지", "공항과 가까운 대형 리조트 지역. 시내까지는 차로 40분 안팎이에요.", ["휴양", "풀빌라", "가족"]]],
  dli: [["쑤언흐엉 호수·야시장 주변", "야시장과 카페 거리를 걸어서 다닐 수 있는 중심가.", ["첫 방문", "편의"]],
        ["교외 숲속 리조트·글램핑", "소나무 숲과 호수 전망. 차량 이동이 필요하지만 달랏 분위기를 제대로 느껴요.", ["감성", "커플"]]],
  han: [["호안끼엠·구시가지", "주요 명소와 맛집이 도보권. 밤까지 활기차요.", ["첫 방문", "맛집"]],
        ["서호(떠이호)", "호수 전망 호텔과 카페가 많은 조용한 지역.", ["조용함", "장기 체류"]],
        ["바딘·롯데센터 쪽", "대형 체인 호텔이 많고 비즈니스 여행에 편해요.", ["비즈니스"]]],
  hlb: [["바이짜이", "선월드·크루즈 항구가 가까운 하롱 관광 중심지.", ["크루즈 출발", "가족"]],
        ["크루즈 1박", "바다 위에서 자는 하롱베이만의 숙박. 일몰·일출과 카약이 포함된 상품이 많아요.", ["특별한 경험", "커플"]]],
  sgn: [["1군 벤탄·응우옌후에", "벤탄시장·통일궁·중앙우체국을 걸어서 다녀요. 루프탑 수영장 호텔이 많아요.", ["첫 방문", "편의"]],
        ["팜응우라오·부이비엔", "여행자 거리. 저렴하고 밤늦게까지 시끄러워요.", ["가성비", "나이트라이프"]],
        ["떤선녓 공항 주변", "새벽 도착·이른 출발 일정에 하룻밤 머물기 좋아요.", ["0.5박", "환승"]]],
  pqc: [["즈엉동 시내·롱비치", "야시장과 식당이 가깝고 해변 리조트가 길게 이어져요.", ["첫 방문", "편의"]],
        ["북부 빈원더스·그랜드월드", "놀이공원·사파리와 붙어 있는 대형 리조트 단지.", ["아이 동반", "가족"]],
        ["남부 선셋타운·켐비치", "케이블카·선셋타운이 가깝고 고급 리조트가 많아요.", ["허니문", "고급"]],
        ["옹랑", "언덕과 조용한 해변의 리조트 지역. 가격대가 넓어요.", ["조용함", "가성비"]]]
};
PAGES["stay.html"] = shell({
  file: "stay.html", h1: "베트남 숙소, 어디에 잡을까",
  title: "베트남 숙소 지역 추천 2026 · 다낭·나트랑·푸꾸옥·하노이·호치민 어디에 묵을까 | go.viet",
  desc: "다낭 미케비치 vs 한시장, 나트랑 시내 vs 깜라인, 푸꾸옥 북부 vs 남부까지 도시 9곳의 숙소 지역을 여행 스타일별로 비교했어요.",
  lead: "같은 도시라도 지역에 따라 이동 시간과 분위기가 크게 달라요. 여행 스타일에 맞는 지역을 먼저 고르고 숙소를 비교하세요.",
  body: sec("pick", "여행 스타일별 한 줄 추천", "", `<div class="grid2">
   <div class="card"><h3>처음 가는 베트남</h3><p>다낭 미케비치나 한강 주변. 공항이 가깝고 호이안·바나힐을 쉽게 다녀와요.</p></div>
   <div class="card"><h3>아이와 함께</h3><p>푸꾸옥 북부(빈원더스·사파리), 나트랑 깜라인 리조트 단지, 다낭 미케비치 가족 리조트.</p></div>
   <div class="card"><h3>커플·허니문</h3><p>다낭 선짜반도, 푸꾸옥 남부, 하롱베이 크루즈 1박.</p></div>
   <div class="card"><h3>먹고 걷는 여행</h3><p>하노이 호안끼엠, 호치민 1군, 호이안 올드타운 도보권.</p></div></div>`) +
   CITIES.map(c => sec(c.id, `${c.n} 숙소 지역`, `${c.d}`, `<div class="grid2">${STAY[c.id].map(a => `<div class="card"><h3>${a[0]}</h3><div>${a[2].map(t => `<span class="tag2">${t}</span>`).join("")}</div><p>${a[1]}</p></div>`).join("")}</div>
   <div class="bk2"><a class="p" href="${hotelUrl(c.id)}" ${SPONS}>트립닷컴 ${c.n} 숙소 가격 보기 ↗</a><a href="${MRT[c.id]}" ${SPONS}>마이리얼트립 ${c.n} 상품 ↗</a><a href="${PAGE[c.id]}">${c.n} 여행 가이드 →</a></div>${cpnBox()}`)).join("")
});

/* ---------- 추천 일정 (A) ---------- */
PAGES["plans.html"] = shell({
  file: "plans.html", h1: "베트남 추천 일정 9가지",
  title: "베트남 여행 코스 추천 · 다낭·호이안 3박4일, 나트랑·달랏, 하노이·하롱베이, 호치민 | go.viet",
  desc: "다낭·호이안 3박 4일, 나트랑·달랏 4박 5일, 하노이·하롱베이·닌빈 4박 5일, 호치민·메콩 3박 4일 일정을 시간대별로 정리했어요.",
  lead: "처음 가는 사람이 많이 고르는 코스 9가지예요. 명소 이름을 누르면 도시 가이드로, 투어 버튼을 누르면 그 명소에 가는 상품으로 연결돼요.",
  body: PLANS.map(p => sec(p.id, p.n, p.sub, p.days.map((d, i) => `<div class="day"><h3><span>${i + 1}일차</span>${d[0]}</h3><ul>${d[1].map(s => {
      const sp = s[1] && SP[s[1]]; const pr = (s[3] && P[s[3]]) || (sp && PROD[sp.id]);
      return `<li><em>${s[0]}</em><div>${sp ? `<b><a href="${PAGE[sp.c]}#spots" style="color:inherit">${sp.n}</a></b> — ` : ""}${s[2]}${pr ? ` <a href="${pr[0]}" ${SPONS} style="font-size:13.5px;font-weight:600">투어 보기 ↗</a>` : sp ? ` <a href="${tripKw(EN[sp.id])}" ${SPONS} style="font-size:13.5px;font-weight:600">상품 보기 ↗</a>` : ""}${klA(s[1], ' style="font-size:13.5px;font-weight:600"')}${planKA(s, ' style="font-size:13.5px;font-weight:600"')}${s[1] && SNEAR[s[1]] ? `<p class="near"><b>주변 추천</b> ${SNEAR[s[1]]}</p>` : ""}</div></li>`;
    }).join("")}</ul></div>`).join(""))).join("")
});

/* ---------- 월별 추천 명소 ---------- */
PAGES["seasons.html"] = shell({
  file: "seasons.html", h1: "월별 베트남 여행 추천 명소",
  title: "베트남 월별 여행 추천 · 달 별로 가장 아름다운 명소와 축제 | go.viet",
  desc: "1월 달랏 벚꽃, 5월 닌빈 황금 들판, 6월 다낭 불꽃축제, 9월 사파 계단식 논까지. 달마다 가면 좋은 명소와 가는 방법, 입장권 예약을 정리했어요.",
  lead: "달마다 날씨가 좋거나 그때만 볼 수 있는 풍경이 있는 곳을 골랐어요. 개화·수확 시기는 해마다 1~2주씩 달라질 수 있고, 축제 날짜는 공식 발표를 다시 확인하세요.",
  body: SEASON.map((L, i) => sec("m" + (i + 1), ["1월","2월","3월","4월","5월","6월","7월","8월","9월","10월","11월","12월"][i], "", `<div class="grid2">${L.map(x => { const sp = x.s && SP[x.s]; const im = sp && imgOf(sp); return `<div class="card">${im ? `<img src="photos/${im}.webp" alt="" loading="lazy" decoding="async" style="width:calc(100% + 36px);margin:-16px -18px 12px;aspect-ratio:16/9;object-fit:cover;border-radius:18px 18px 0 0;background:#e8ece9">` : ""}<span class="tag2">${CITY[x.c].n}</span><h3>${x.t}</h3><p>${x.w}</p><p class="note"><b>가는 방법</b> · ${x.h}</p><div class="bk2"><a class="p" href="${SEAL(x)}" ${SPONS}>입장권·투어 예약 ↗</a><a href="${PAGE[x.c]}${sp ? "#spots" : ""}">${CITY[x.c].n} 가이드 →</a></div></div>`; }).join("")}</div>`)).join("")
});

/* ---------- 교통 (A) ---------- */
const INTER = [["다낭 → 호이안","차·Grab","약 45분","저녁 방문 후 돌아오는 일정이 일반적"],["다낭 → 후에","차·기차","약 2~2.5시간","기차로 가면 하이반 고개 해안 풍경"],["나트랑 → 달랏","차·버스","약 3~4시간","산길 굽이가 많아요. 멀미 주의"],["하노이 → 하롱베이","리무진 버스·투어 차량","약 2.5~3시간","크루즈 상품에 왕복 차량이 포함된 경우가 많아요"],["하노이 → 닌빈","차·투어","약 2시간","당일치기 가능"],["하노이 → 사파","슬리핑버스·리무진","약 5~6시간","야간 기차(라오까이 경유)도 있어요"],["호치민 → 꾸찌","차·투어","약 1.5~2시간","오전 반일 투어"],["하노이 ↔ 호치민","국내선","약 2시간","베트남항공·비엣젯·뱀부항공"]];
PAGES["transport.html"] = shell({
  file: "transport.html", h1: "베트남 교통 총정리",
  title: "베트남 교통 총정리 2026 · 그랩 사용법, 공항에서 시내, 도시 간 이동 | go.viet",
  desc: "Grab·Xanh SM 전기택시 이용법, 다낭·나트랑·하노이·호치민·푸꾸옥 공항에서 시내 가는 법, 도시 간 이동 시간과 국제운전면허 주의점.",
  lead: "베트남 시내 이동은 Grab 하나면 대부분 해결돼요. 공항 이동과 도시 간 이동 시간을 미리 알아 두면 일정이 훨씬 편해요.",
  body: sec("city", "시내 이동 수단", "", `<div class="grid2">
    <div class="card"><h3>Grab (그랩)</h3><p>차량·오토바이 호출 앱. 탑승 전에 요금이 확정돼 택시 바가지를 피할 수 있고 카드 결제도 돼요.</p></div>
    <div class="card"><h3>Xanh SM 전기 택시</h3><p>하늘색 전기 택시. 앱으로 부르거나 길에서 바로 탈 수 있어요.</p></div>
    <div class="card"><h3>일반 택시</h3><p>Vinasun·Mai Linh 같은 큰 회사 차량을 타고, 출발할 때 미터기가 켜졌는지 확인하세요.</p></div>
    <div class="card"><h3>오토바이 렌트는 신중하게</h3><p>한국 국제운전면허증은 베트남에서 인정되지 않아요. 사고 시 보험 보상도 어려워요. 차량은 기사 포함으로 예약하세요.</p></div></div>`) +
   sec("grab", "Grab 처음 쓰는 법", "", `<ol class="steps">
    <li><b>출발 전 앱 설치·가입</b>한국 번호로 가입하고 해외결제 카드를 등록해 두세요.</li>
    <li><b>도착 후 데이터 연결</b>eSIM이나 유심을 켜야 호출할 수 있어요.</li>
    <li><b>목적지 입력</b>호텔 이름을 영어로 검색하고 지도 핀 위치를 꼭 확인하세요.</li>
    <li><b>차종 선택</b>GrabCar(4인승), GrabCar 7(7인승), GrabBike(오토바이) 중 고르세요.</li>
    <li><b>번호판 확인 후 탑승</b>앱에 뜬 번호판과 차량이 같은지 확인하고 타세요.</li></ol>`) +
   sec("airport", "공항에서 시내까지", "인천 출발 직항 기준 대략적인 비행시간과 공항 이동이에요.", table(["도시", "비행", "공항 → 시내", "예약"], CITIES.map(c => [`<a href="${PAGE[c.id]}">${c.n}</a>`, c.fly, c.air, aptA(c.id)])) +
    `<div class="bk2"><a class="p" href="${AFF.pickup}" ${SPONS}>공항 픽업 예약 ↗</a><a href="arrival.html">공항 도착 준비 가이드 →</a></div>`) +
   sec("inter", "도시 간 이동", "소요 시간은 교통 상황에 따라 크게 달라져요.", table(["구간", "수단", "소요", "메모", "예약"], INTER.map((r, i) => [...r, interA(i)]))) +
   sec("book", "교통 예약", "", `<div class="bk2"><a class="p" href="${AFF.flight}" ${SPONS}>국내선·국제선 항공권 ↗</a><a href="${AFF.pickup}" ${SPONS}>공항 픽업 ↗</a><a href="${MRT.hlb}" ${SPONS}>하롱베이 크루즈(왕복 차량 포함 상품) ↗</a></div>`)
});

/* ---------- 공항 도착 준비 (B) ---------- */
PAGES["arrival.html"] = shell({
  file: "arrival.html", h1: "베트남 공항 도착 준비",
  title: "베트남 공항 도착 가이드 · 입국 순서, 패스트트랙, 공항 픽업, eSIM, 새벽 도착 팁 | go.viet",
  desc: "다낭·나트랑·호치민·하노이·푸꾸옥 공항 도착 후 입국심사부터 시내 이동까지 순서대로. 패스트트랙, 공항 픽업, eSIM, 새벽 도착 0.5박 팁.",
  lead: "베트남 노선은 밤늦게나 새벽에 도착하는 항공편이 많아요. 도착하자마자 헤매지 않도록 순서와 준비물을 정리했어요.",
  body: sec("steps", "도착 후 순서", "", `<ol class="steps">
    <li><b>입국 심사</b>한국인은 관광 목적 45일까지 무비자예요. 여권 유효기간이 6개월 이상 남아야 하고, 귀국 항공편을 물어볼 수 있으니 예약 내역을 휴대폰에 저장해 두세요.</li>
    <li><b>짐 찾기·세관</b>전자담배는 반입·사용이 금지돼 적발 시 벌금과 압수 대상이에요. 생과일·육류도 검역 대상이에요.</li>
    <li><b>데이터 연결</b>미리 산 eSIM을 켜거나 공항에서 유심을 사요.</li>
    <li><b>소액 환전</b>공항에서는 택시비·간식비 정도만 바꾸고, 나머지는 시내 은행·공인 환전소나 ATM을 이용하세요. 무허가 환전은 2026년부터 제재 대상이에요.</li>
    <li><b>시내 이동</b>Grab을 부르거나 미리 예약한 픽업 기사를 만나요. 픽업은 보통 출국장에서 이름 피켓을 들고 기다려요.</li></ol>`) +
   sec("fast", "패스트트랙이 필요할 때", "", `<div class="grid2">
    <div class="card"><h3>패스트트랙이란</h3><p>공항 직원이 입국 심사 줄을 빠르게 통과하도록 안내하는 유료 서비스예요. 성수기 저녁·새벽 시간대에 줄이 길 때 효과가 커요.</p></div>
    <div class="card"><h3>이런 분께 추천</h3><ul><li>아이·부모님과 함께하는 여행</li><li>한국발 항공편이 몰리는 밤 시간 도착</li><li>도착 후 바로 일정이 있는 경우</li></ul></div></div>
    <div class="bk2"><a class="p" href="${MRT.dad}" ${SPONS}>다낭 공항 상품 보기 ↗</a><a href="${MRT.cxr}" ${SPONS}>나트랑 ↗</a><a href="${MRT.sgn}" ${SPONS}>호치민 ↗</a><a href="${MRT.pqc}" ${SPONS}>푸꾸옥 ↗</a></div>
    <p class="note">패스트트랙은 공항·시간대별로 운영 여부와 가격이 달라요. 상품 페이지에서 해당 공항을 꼭 확인하세요.</p>`) +
   sec("night", "새벽 도착이라면", "", `<div class="grid2">
    <div class="card"><h3>0.5박 숙소</h3><p>도착일 새벽에 잘 곳을 하루 더 잡아 두면 체크인 시간까지 기다리지 않아도 돼요. 호치민은 공항 근처 호텔이 많아요.</p><div class="bk2"><a href="stay.html">지역별 숙소 고르기 →</a></div></div>
    <div class="card"><h3>공항 픽업</h3><p>새벽에는 가족 단위라면 7인승 픽업 차량이 Grab보다 편해요. 짐이 많으면 차종을 한 단계 크게 잡으세요.</p><div class="bk2"><a class="p" href="${AFF.pickup}" ${SPONS}>공항 픽업 예약 ↗</a></div></div>
    <div class="card"><h3>eSIM 미리 개통</h3><p>도착하자마자 Grab을 부르려면 출발 전에 eSIM을 설치해 두세요.</p><div class="bk2"><a class="p" href="${AFF.esim}" ${SPONS}>베트남 eSIM 보기 ↗</a></div></div></div>`) +
   sec("airports", "공항별 시내 이동", "", table(["도시", "공항 → 시내"], CITIES.map(c => [`<a href="${PAGE[c.id]}">${c.n}</a>`, c.air])))
});

/* ---------- 음식 (A) ---------- */
PAGES["food.html"] = shell({
  file: "food.html", h1: "베트남 음식 16가지",
  title: "베트남 음식 추천 16가지 · 쌀국수·분짜·반미·미꽝·에그커피, 지역별 대표 메뉴 | go.viet",
  desc: "하노이 분짜, 다낭 미꽝, 호이안 까오러우, 호치민 껌땀, 달랏 반짱느엉까지 지역별 대표 음식과 베트남어 주문 표현.",
  lead: "같은 쌀국수도 북부와 남부의 맛이 달라요. 지역별 대표 메뉴와 베트남어 이름을 함께 알아 두면 주문이 쉬워요.",
  body: sec("dishes", "꼭 먹어 볼 음식", "", `<div class="dishes">${FOOD.map((f, i) => `<div class="dish">${dimg(i)}<b>${f[0]}</b><span class="vi">${esc(f[1])}</span><p>${f[2]}</p><p style="color:var(--teal);font-weight:600;font-size:13px">${f[3]}</p></div>`).join("")}</div>`) +
   sec("phrase", "식당에서 쓰는 한마디", "", table(["한국어", "베트남어", "읽기"], [["고수 빼 주세요", "Không cho rau mùi", "콩 쩌 자우 무이"], ["얼음 빼 주세요", "Không đá", "콩 다"], ["계산해 주세요", "Tính tiền", "띤 띠엔"], ["얼마예요?", "Bao nhiêu tiền?", "바오 니에우 띠엔"], ["맛있어요", "Ngon quá", "응온 꽈"], ["감사합니다", "Cảm ơn", "깜 언"]].map(r => [r[0], `<span class="vi" style="font-size:15px">${esc(r[1])}</span>`, r[2]]))) +
   sec("tour", "먹으러 가는 투어", "현지 가이드와 골목 맛집을 도는 푸드투어는 첫날 일정으로 좋아요.", `<div class="bk2"><a class="p" href="${tripKw("Hanoi street food tour")}" ${SPONS}>하노이 푸드투어 ↗</a><a href="${tripKw("Ho Chi Minh street food tour")}" ${SPONS}>호치민 푸드투어 ↗</a><a href="${tripKw("Hoi An cooking class")}" ${SPONS}>호이안 쿠킹클래스 ↗</a></div>`)
});

/* ---------- 마사지 (B) ---------- */
PAGES["massage.html"] = shell({
  file: "massage.html", h1: "베트남 마사지·스파 가이드",
  title: "베트남 마사지 가이드 · 종류, 팁 문화, 체크아웃 날 짐보관·샤워, 베트남어 표현 | go.viet",
  desc: "다낭·나트랑·호치민·하노이·푸꾸옥 마사지 고르는 법. 전신·발·핫스톤·아로마 차이, 팁 관행, 픽업·짐보관·샤워 포함 여부, 강도 조절 베트남어.",
  lead: "베트남 여행에서 마사지는 거의 필수 일정이에요. 가격만 보지 말고 팁·픽업·짐보관 포함 여부를 함께 비교하세요.",
  body: sec("types", "마사지 종류", "", `<div class="grid2">
    <div class="card"><h3>전신 마사지</h3><p>오일 없이 누르고 늘리는 방식부터 오일 마사지까지 다양해요. 첫 이용이라면 60~90분이 무난해요.</p></div>
    <div class="card"><h3>발 마사지</h3><p>오래 걸은 날 저녁에 좋아요. 옷을 갈아입지 않아도 돼서 일정 사이에 넣기 쉬워요.</p></div>
    <div class="card"><h3>핫스톤</h3><p>데운 돌로 근육을 풀어 주는 코스. 추운 달랏·하노이 겨울에 특히 인기예요.</p></div>
    <div class="card"><h3>아로마 오일</h3><p>향 오일로 부드럽게 풀어 주는 코스. 강한 압을 싫어하면 이쪽을 고르세요.</p></div></div>`) +
   sec("check", "예약 전에 확인할 5가지", "", `<ol class="steps">
    <li><b>팁 포함 여부</b>팁을 따로 받는 곳이 많아요. 상품 안내에 매너팁 금액이 적혀 있는지 확인하세요.</li>
    <li><b>픽업·드롭</b>호텔 픽업이 포함되면 이동 비용과 시간이 줄어요.</li>
    <li><b>짐보관·샤워</b>체크아웃 날 마사지라면 짐보관과 샤워실이 있는지 꼭 보세요. 밤 비행기 전 일정으로 좋아요.</li>
    <li><b>아이 동반</b>키즈 마사지나 보호자 동석이 되는지 확인하세요.</li>
    <li><b>최근 후기</b>같은 가게라도 마사지사에 따라 만족도가 달라요. 최근 후기를 기준으로 고르세요.</li></ol>`) +
   sec("phrase", "강도 조절 한마디", "", table(["한국어", "베트남어", "읽기"], [["약하게 해 주세요", "Nhẹ thôi", "녜 토이"], ["세게 해 주세요", "Mạnh hơn", "마잉 헌"], ["아파요", "Đau", "다우"], ["좋아요", "Tốt lắm", "똣 람"]].map(r => [r[0], `<span class="vi" style="font-size:15px">${esc(r[1])}</span>`, r[2]]))) +
   sec("book", "도시별 마사지·스파 예약", "", `<div class="grid2">${["dad", "hoi", "cxr", "han", "sgn", "pqc"].map(id => `<div class="card"><h3>${CITY[id].n}</h3><div class="bk2"><a class="p" href="${tripKw(EN.hanmkt && ({dad:"Da Nang spa",hoi:"Hoi An spa",cxr:"Nha Trang spa",han:"Hanoi spa",sgn:"Ho Chi Minh spa",pqc:"Phu Quoc spa"})[id])}" ${SPONS}>트립닷컴 스파 ↗</a><a href="${MRT[id]}" ${SPONS}>마이리얼트립 ↗</a></div></div>`).join("")}</div>`)
});

/* ---------- 예산·환전 (B) ---------- */
PAGES["budget.html"] = shell({
  file: "budget.html", h1: "베트남 여행 예산 계산기",
  title: "베트남 여행 경비 계산기 · 3박 5일 예산, 환율 계산, 입장료 참고 | go.viet",
  desc: "인원·박수·항공·숙소·식비·투어·마사지를 넣으면 베트남 여행 총경비와 1인 경비를 계산해요. 동→원 환율 계산과 주요 입장료 참고.",
  lead: "칸에 적힌 숫자는 예시 값이에요. 내 일정에 맞게 바꾸면 바로 총액이 계산되고, 이 브라우저에 저장돼요.",
  body: sec("calc", "예산 계산", "", `<div class="calc"><div>
    ${[["n","인원(명)",2],["nights","숙박(박)",3],["air","항공권 1인(원)",350000],["hotel","숙소 1박(원, 객실당)",90000],["food","식비 1인 1일(원)",30000],["tour","투어·입장권 1인(원)",120000],["spa","마사지 1인(원)",40000],["move","교통 하루(원, 일행 전체)",20000],["etc","기타·쇼핑 1인(원)",100000]].map(f => `<label>${f[1]}<input type="number" inputmode="numeric" data-k="${f[0]}" value="${f[2]}"></label>`).join("")}
    <p class="note">예시 값은 계산 방법을 보여 주기 위한 숫자예요. 실제 가격은 시기와 상품마다 달라요.</p></div>
    <div class="sum"><div style="font-size:14px;opacity:.85">총 예상 경비</div><div class="big" id="tot">-</div><div id="per" style="margin-top:4px"></div><dl id="brk"></dl></div></div>`) +
   sec("fx", "동 → 원 환율 계산", "", `<div class="card"><div class="calc" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))"><label style="border:0">100,000동 = (원)<input type="number" id="rate" value="5142"></label><label style="border:0">베트남 동(₫)<input type="number" id="vnd" value="500000"></label></div><p style="font:800 28px var(--fd);color:var(--red);margin:6px 0" id="krw"></p><p class="note fxnote">기본값 5,142원은 2026년 12월 25일 시장 중간 환율이에요. 은행·환전소에서 살 때는 이보다 조금 비싸요. 실제 환율은 은행 앱에서 확인하세요.</p></div>`) +
   sec("ref", "참고 가격", "공식 사이트·상품 안내문에 적힌 금액이에요. 바뀔 수 있어요.", table(["항목", "금액", "메모"], [["e-비자(45일 초과 체류)", "단수 25달러 · 복수 50달러", "evisa.gov.vn"], ["호이안 올드타운 입장권", "120,000동(1인)", "투어 상품 안내 기준"], ["호치민 통일궁", "40,000동", "투어 상품 안내 기준"], ["호치민 전쟁증적박물관", "40,000동", "투어 상품 안내 기준"]])) +
   sec("save", "경비 줄이는 법", "", `<div class="grid2"><div class="card"><h3>항공은 6주 전</h3><p>베트남 노선은 출발 6주 전쯤 예약이 몰려요. 그 전에 가격 알림을 걸어 두세요.</p><div class="bk2"><a class="p" href="${AFF.flight}" ${SPONS}>항공권 비교 ↗</a></div></div>
    <div class="card"><h3>숙소는 지역부터</h3><p>시내 가성비 호텔 + 마지막 날 리조트 1박 조합이 인기예요.</p><div class="bk2"><a href="stay.html">숙소 지역 고르기 →</a></div></div>
    <div class="card"><h3>환전은 합법 경로로</h3><p>트래블카드 ATM 출금과 공인 환전소를 쓰세요. 무허가 환전은 2026년부터 제재 대상이에요.</p></div></div>`),
  script: `const K="goviet-budget";let v={};try{v=JSON.parse(localStorage.getItem(K))||{}}catch(e){}
const ins=[...document.querySelectorAll('[data-k]')];ins.forEach(i=>{if(v[i.dataset.k]!=null)i.value=v[i.dataset.k]});
const won=x=>Math.round(x).toLocaleString()+"원";
function calc(){const g=k=>+(document.querySelector('[data-k='+k+']').value)||0;const n=Math.max(1,g('n')),nt=g('nights'),days=nt+1,rooms=Math.ceil(n/2);
 const r=[["항공",g('air')*n],["숙소("+rooms+"객실)",g('hotel')*nt*rooms],["식비",g('food')*n*days],["투어·입장",g('tour')*n],["마사지",g('spa')*n],["교통",g('move')*days],["기타",g('etc')*n]];
 const t=r.reduce((a,b)=>a+b[1],0);document.getElementById('tot').textContent=won(t);document.getElementById('per').textContent="1인 "+won(t/n)+" · "+nt+"박 "+days+"일";
 document.getElementById('brk').innerHTML=r.map(x=>'<dt>'+x[0]+'</dt><dd>'+won(x[1])+'</dd>').join('');
 const o={};ins.forEach(i=>o[i.dataset.k]=i.value);try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function fx(){const r=+document.getElementById('rate').value||0,d=+document.getElementById('vnd').value||0;document.getElementById('krw').textContent="≈ "+won(d/100000*r)}
document.addEventListener('input',e=>{if(e.target.dataset.k)calc();if(e.target.id==='rate'||e.target.id==='vnd')fx()});calc();fx();`
});

/* ---------- 여행 준비 (A) ---------- */
PAGES["prep.html"] = shell({
  file: "prep.html", h1: "베트남 여행 준비 체크리스트",
  title: "베트남 여행 준비물·입국 규정 2026 · 무비자 45일, 전자담배 금지, 환전 규정, 체크리스트 | go.viet",
  desc: "2026년 기준 베트남 입국(무비자 45일·e-비자), 전자담배 반입 금지와 벌금, 무허가 환전 제재, 결제·안전·긴급 연락처와 준비물 체크리스트.",
  lead: "2026년에 바뀐 규정부터 확인하고, 체크리스트로 짐을 챙기세요. 체크 상태는 이 브라우저에 저장돼요.",
  body: sec("must", "출국 전 필독", "", `<div class="must">${MUST.map(m => `<div class="mc${m.w ? " warn" : ""}"><b>${m.t}</b>${m.d}</div>`).join("")}</div>`) +
   sec("entry", "입국·비자", "", `<div class="card"><ul><li>한국인은 관광 목적 <b>45일 무비자</b>. 여권 유효기간 6개월 이상.</li><li>45일보다 오래 머물면 e-비자: 최대 90일, 정부 수수료 단수 25달러·복수 50달러.</li><li>신청은 <b>evisa.gov.vn</b> 또는 thithucdientu.gov.vn에서만. 비슷한 사칭 사이트가 많아요.</li><li>주요 공항에 디지털 사전 입국정보 시스템이 도입되고 있어요. 항공사 안내를 확인하세요.</li></ul></div>`) +
   sec("safe", "안전·긴급 연락처", "", `<div class="card"><ul><li>오토바이 날치기 주의. 휴대폰은 도로 반대쪽 손으로 드세요.</li><li>경찰 113 · 소방 114 · 구급 115</li><li>영사콜센터 +82-2-3210-0404 (24시간)</li><li>대한민국 대사관(하노이) · 총영사관(호치민 · 다낭)</li><li>전압 220V. 한국 플러그 대부분 그대로 사용 가능.</li></ul></div>`) +
   sec("check", "준비물 체크리스트", "", `<div class="card"><p id="ckn" class="note"></p><ul class="ckl">${CHECK.map((c, i) => `<li><input type="checkbox" id="c${i}" data-i="${i}"><label for="c${i}"><b>${c[0]}</b><span>${c[1]}</span></label></li>`).join("")}</ul></div>
    <div class="bk2"><a class="p" href="${AFF.esim}" ${SPONS}>베트남 eSIM ↗</a><a href="${AFF.insure}" ${SPONS}>여행자 보험 ↗</a><a href="arrival.html">공항 도착 준비 →</a></div>`),
  script: `const K="goviet-check";let c=[];try{c=JSON.parse(localStorage.getItem(K))||[]}catch(e){}
const bx=[...document.querySelectorAll('.ckl input')];const sync=()=>{bx.forEach(b=>b.checked=c.includes(+b.dataset.i));document.getElementById('ckn').textContent=c.length+" / "+bx.length+" 완료";try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}};
document.addEventListener('change',e=>{if(e.target.dataset.i!=null){const i=+e.target.dataset.i;c=e.target.checked?[...c,i]:c.filter(x=>x!==i);sync()}});sync();`
});

/* ---------- FAQ (A) ---------- */
const FAQ2 = FAQ.concat([
  ["우기에 가도 괜찮을까요?", "가능해요. 다만 중부(다낭·호이안·나트랑)는 대략 9~12월, 하노이·호치민·푸꾸옥은 대략 5~10월이 우기라 섬 투어나 크루즈가 취소될 수 있어요. 우기에는 실내 일정(마사지, 워터파크, 쿠킹클래스)을 하나씩 섞어 두세요."],
  ["아이와 가기 좋은 도시는?", "놀이공원·사파리가 있는 푸꾸옥 북부, 가족 리조트가 많은 나트랑과 다낭이 인기예요. 이동 시간이 짧은 다낭이 첫 가족여행으로 무난해요."],
  ["베트남에서 전자담배를 써도 되나요?", "안 돼요. 액상형·궐련형 모두 소지와 사용이 금지돼 적발되면 벌금을 내고 기기를 압수당해요."],
  ["다낭에서 호이안은 어떻게 가요?", "차로 약 45분이에요. Grab이나 투어 차량으로 오후에 가서 등불 켜진 저녁까지 보고 돌아오는 일정이 가장 많아요."]
]);
PAGES["faq.html"] = shell({
  file: "faq.html", h1: "베트남 여행 자주 묻는 질문",
  title: "베트남 여행 FAQ · 다낭 vs 나트랑, 여행 시기, 환전, 입국, 팁, 긴급 연락처 | go.viet",
  desc: "다낭과 나트랑 중 어디가 좋은지, 몇 월이 좋은지, 환전·입국신고·팁·전자담배·긴급 연락처까지 베트남 여행자가 가장 많이 묻는 질문 12가지.",
  lead: "처음 베트남에 가는 사람이 가장 많이 묻는 질문을 모았어요.",
  ld: {"@context":"https://schema.org","@type":"FAQPage","mainEntity":FAQ2.map(f => ({"@type":"Question","name":f[0],"acceptedAnswer":{"@type":"Answer","text":f[1]}}))},
  body: sec("faq", "질문 12가지", "", FAQ2.map(f => `<details><summary>${f[0]}</summary><div>${f[1]}</div></details>`).join("")) +
   sec("more", "더 알아보기", "", `<div class="bk2">${TOPICS.filter(t => t[0] !== "faq.html").map(t => `<a href="${t[0]}">${t[1]} →</a>`).join("")}</div>`)
});


PAGES["credits.html"] = shell({
  file: "credits.html", h1: "사진 출처와 라이선스",
  title: "사진 출처·라이선스 | go.viet 베트남 여행 가이드",
  desc: "go.viet에 쓴 베트남 명소 사진의 작가, 라이선스, 원본 링크 목록. 모두 위키미디어 공용의 자유 라이선스 이미지예요.",
  lead: "명소 사진은 일러스트를 뺀 나머지 모두 위키미디어 공용(Wikimedia Commons)에 자유 라이선스로 공개된 이미지예요. 가로 960px 이하로 줄이고 WebP로 변환한 것 말고는 바꾸지 않았어요.",
  body: sec("list", `사진 ${Object.keys(PH).length}장`, "CC BY·CC BY-SA 사진은 작가와 라이선스를 밝히면 상업적 사이트에서도 쓸 수 있어요. CC BY-SA 사진을 수정해 배포할 때는 같은 라이선스를 따라야 해요.",
    `<div class="tbl"><table><thead><tr><th>명소</th><th>원본 파일</th><th>작가</th><th>라이선스</th></tr></thead><tbody>${SPOTS.filter(s => PH[s.id]).map(s => { const x = PH[s.id]; return `<tr><td>${s.n}<br><small>${CITY[s.c].n}</small></td><td><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[0].replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(x[0])}</a></td><td>${esc(x[1])}</td><td>${x[3] ? `<a href="${x[3]}" target="_blank" rel="noopener">${x[2]}</a>` : x[2]}</td></tr>`; }).join("")}</tbody></table></div>`) +
    sec("slides", `슬라이드 사진 ${Object.values(SLD).flat().length}장`, "홈 화면의 인기 투어·명소 카드에서 넘어가는 사진이에요. 위키미디어 공용 서버의 축소본을 그대로 불러와 보여 줘요.",
    `<div class="tbl"><table><thead><tr><th>명소</th><th>원본 파일</th><th>작가</th><th>라이선스</th></tr></thead><tbody>${SPOTS.filter(s => SLD[s.id]).flatMap(s => SLD[s.id].map(x => `<tr><td>${s.n}<br><small>${CITY[s.c].n}</small></td><td><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[1].replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(x[1])}</a></td><td>${esc(x[2])}</td><td>${LICU(x[3]) ? `<a href="${LICU(x[3])}" target="_blank" rel="noopener">${x[3]}</a>` : x[3]}</td></tr>`)).join("")}</tbody></table></div>`) +
    sec("food", `음식 사진 ${FPH.length}장`, "",
    `<div class="tbl"><table><thead><tr><th>음식</th><th>원본 파일</th><th>작가</th><th>라이선스</th></tr></thead><tbody>${FPH.map((x, i) => `<tr><td>${FOOD[i][0]}</td><td><a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[1].replace(/ /g, "_"))}" target="_blank" rel="noopener">${esc(x[1])}</a></td><td>${esc(x[2])}</td><td>${x[4] ? `<a href="${x[4]}" target="_blank" rel="noopener">${x[3]}</a>` : x[3]}</td></tr>`).join("")}</tbody></table></div>`) +
    sec("note", "사진이 없는 명소", "", `<p>${SPOTS.filter(s => !PH[s.id]).map(s => s.n).join(", ")}는 알맞은 자유 라이선스 사진을 찾지 못해 go.viet이 직접 만든 분류별 일러스트(명소·자연·체험·시장·야경)를 넣었어요. 실제 모습과 다르니 참고용으로만 봐 주세요.</p><p class="note">사진 권리자이신데 표기를 고치거나 내리길 원하시면 알려 주세요. 바로 반영할게요.</p>`)
});

/* ---------- 출력 + sitemap ---------- */
for (const [f, h] of Object.entries(PAGES)) { fs.writeFileSync(path.join(out, f), h); console.log(f); }
const urls = ["", "cities.html", "spots.html", "eat.html", "itinerary.html", "getting-around.html", "checklist.html", "booking.html", "qna.html", ...CITIES.map(c => PAGE[c.id]), ...TOPICS.map(t => t[0]), "credits.html"];
fs.writeFileSync(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${BASE}/${u}</loc><lastmod>2026-12-05</lastmod></url>`).join("\n")}\n</urlset>\n`);
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}/sitemap.xml\n`);
console.log("sitemap.xml robots.txt", urls.length, "urls");
