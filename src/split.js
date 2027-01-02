// 사용법: node split.js <app.html(원본)> <출력 폴더>
// 하나의 앱(app.html)을 메뉴별 HTML 파일로 나눈다. 데이터·디자인은 그대로, 각 파일은 자기 메뉴 화면만 연다.
const fs = require("fs"), path = require("path");
const [,, src, out, metaFile] = process.argv;
const BASE = "https://govietnam.org";
const html = fs.readFileSync(src, "utf8");
const FILES = {home:"index.html", cities:"cities.html", spots:"spots.html", food:"eat.html", plan:"itinerary.html",
  move:"getting-around.html", prep:"checklist.html", book:"booking.html", faq:"qna.html"};
const META = {
  home:["go.viet · 베트남 여행 가이드 2026 (다낭·나트랑·하노이·호치민·푸꾸옥)", null],
  cities:["베트남 도시별 여행 가이드 9곳 · 다낭·호이안·후에·나트랑·달랏·하노이·하롱·호치민·푸꾸옥 | go.viet","베트남 9개 도시의 비행시간, 공항에서 시내 가는 법, 추천 시기, 월별 날씨를 한눈에 비교해요."],
  spots:["베트남 명소·체험 68곳 · 도시별·분류별로 골라 보기 | go.viet","다낭 바나힐부터 하롱베이 크루즈, 푸꾸옥 케이블카까지 베트남 명소·체험 68곳을 도시와 분류로 골라 보고 소요 시간과 팁을 확인하세요."],
  food:["베트남 음식 16가지 · 쌀국수·반미·분짜 주문 팁 | go.viet","쌀국수, 반미, 분짜, 까오러우 등 베트남 대표 음식 16가지와 지역별 추천, 주문할 때 알아 두면 좋은 표현."],
  plan:["베트남 추천 일정 · 중부·남부·북부 코스 | go.viet","다낭·호이안·후에, 나트랑·달랏, 하노이·하롱베이, 호치민·푸꾸옥 지역별 추천 일정을 날짜별로 정리했어요."],
  move:["베트남 교통 정리 · 그랩, 공항 이동, 도시 간 이동 | go.viet","공항에서 시내 가기, 그랩·택시 이용법, 도시 간 기차·버스·국내선까지 베트남 교통을 정리했어요."],
  prep:["베트남 여행 준비물 체크리스트 · 입국, 환전, 전자담배 벌금 | go.viet","무비자 45일, 전자비자, 환전 규정, 전자담배 반입 금지 등 2026년 베트남 출국 전 꼭 확인할 것과 준비물 체크리스트."],
  book:["베트남 여행 예약 모음 · 숙소, 투어, 항공, eSIM | go.viet","베트남 숙소·투어·항공권·eSIM·공항 픽업 예약처를 한곳에 모았어요."],
  faq:["베트남 여행 자주 묻는 질문 | go.viet","베트남 여행자가 자주 묻는 질문과 답을 모았어요."],
};
if (metaFile) Object.assign(META, JSON.parse(fs.readFileSync(metaFile, "utf8")));
const rep = (s, a, b, all) => { if (!s.includes(a)) throw new Error("not found: " + a.slice(0, 60)); return all ? s.split(a).join(b) : s.replace(a, b); };
let base = html;
base = rep(base, "/* state */", `/* state */\nconst FILES=${JSON.stringify(FILES)};`);
base = rep(base, '(location.hash||"#home").slice(1)', "VIEW", true);
base = rep(base, '<a href="#${k}" ${k===cur', '<a href="${FILES[k]}" ${k===cur');
base = rep(base, 'href="#home"', 'href="index.html"');
base = rep(base, 'href="#prep"', 'href="checklist.html"');
base = base.split('href="#spots"').join('href="spots.html"');
base = rep(base, 'close();if(location.hash!=="#spots")location.hash="spots";else render();return}', 'close();if(VIEW!=="spots")location.href="spots.html?city="+cityF;else render();return}');
base = rep(base, 'showSaved=true;if(location.hash!=="#spots")location.hash="spots";else render();return}', 'showSaved=true;if(VIEW!=="spots")location.href="spots.html?saved=1";else render();return}');
base = rep(base, 'planId="cen",showSaved=false;',
  'planId="cen",showSaved=false;\n{const QP=new URLSearchParams(location.search);if(QP.get("city")&&CITY[QP.get("city")])cityF=QP.get("city");if(QP.get("saved"))showSaved=true;if(QP.get("plan"))planId=QP.get("plan");}');
// 예전 주소(index.html#spots 등)로 들어오면 새 페이지로 보낸다
base = rep(base, 'window.addEventListener("hashchange",()=>{if(location.hash!=="#spots")showSaved=false;close();render();window.scrollTo(0,0)});',
  '{const h=location.hash.slice(1);if(FILES[h]&&FILES[h]!==FILES[VIEW]){location.replace(FILES[h]);}}');
const titleOld = html.match(/<title>[^<]*<\/title>/)[0];
const descOld = html.match(/<meta name="description" content="[^"]*">/)[0];
for (const [k, f] of Object.entries(FILES)) {
  let s = rep(base, "/* state */\n", `/* state */\nconst VIEW=${JSON.stringify(k)};\n`);
  const [t, d] = META[k];
  s = rep(s, titleOld, `<title>${t}</title>`);
  if (d) s = rep(s, descOld, `<meta name="description" content="${d}">`);
  s = rep(s, '<link rel="canonical" href="https://govietnam.org/">', `<link rel="canonical" href="${BASE}/${k === "home" ? "" : f}">`);
  if (k !== "home") s = rep(s, '<section class="hero" id="hero">', '<section class="hero" id="hero" style="display:none">');
  fs.writeFileSync(path.join(out, f), s);
  console.log(f, s.length);
}
