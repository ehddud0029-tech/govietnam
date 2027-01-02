(function(){
var d=document;
// 이달의 여행 적기
var m=new Date().getMonth();[].forEach.call(d.querySelectorAll(".pbest,.wxnow"),function(e){e.hidden=+e.getAttribute("data-pm")!==m});
// 홈 탭
d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest(".ptab button");if(!b)return;var box=b.closest(".pnews");window.__ptab=b.getAttribute("data-pt");[].forEach.call(box.querySelectorAll(".ptab button"),function(x){x.setAttribute("aria-selected",x===b)});[].forEach.call(box.querySelectorAll("[data-pp]"),function(p){p.hidden=p.getAttribute("data-pp")!==b.getAttribute("data-pt")})});
// 검색 제안
function init(f){if(f._p)return;f._p=1;var inp=f.querySelector("input"),sug=f.querySelector(".psug"),idx=[];try{idx=JSON.parse(f.querySelector(".pidx").textContent)}catch(x){}
var cur=[],sel=-1;function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/\s+/g,"")}
function draw(){var q=norm(inp.value);if(!q){sug.hidden=true;return}cur=idx.filter(function(r){return norm(r[0]).indexOf(q)>=0||norm(r[1]).indexOf(q)>=0}).slice(0,8);sel=-1;
sug.innerHTML=cur.length?cur.map(function(r,i){return '<a href="'+r[2]+'" data-i="'+i+'"><span>'+r[0]+'</span><small>'+r[3]+'</small></a>'}).join(""):'<p>'+(f.getAttribute("data-none")||"")+'</p>';sug.hidden=false}
inp.addEventListener("input",draw);inp.addEventListener("focus",draw);
inp.addEventListener("keydown",function(e){var a=sug.querySelectorAll("a");if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();if(!a.length)return;sel=(sel+(e.key==="ArrowDown"?1:-1)+a.length)%a.length;[].forEach.call(a,function(x,i){x.classList.toggle("on",i===sel)})}else if(e.key==="Escape"){sug.hidden=true}});
f.addEventListener("submit",function(e){e.preventDefault();var r=cur[sel>=0?sel:0];if(r)location.href=r[2]});
d.addEventListener("click",function(e){if(!f.contains(e.target))sug.hidden=true})}
function all(){[].forEach.call(d.querySelectorAll("form.psrch"),init)}
all();setTimeout(all,300);d.addEventListener("DOMContentLoaded",all);

// 메뉴 줄: 현재 메뉴가 보이도록 가로 스크롤
function pnavScroll(){[].forEach.call(document.querySelectorAll("nav.tabs .wrap"),function(w){var a=w.querySelector('[aria-current="page"]');if(a&&w.scrollWidth>w.clientWidth){var l=w.scrollLeft+a.getBoundingClientRect().left-w.getBoundingClientRect().left-(w.clientWidth-a.offsetWidth)/2;w.scrollLeft=Math.max(0,l)}})}
addEventListener("load",pnavScroll);setTimeout(pnavScroll,400);

// 사이드 클룩 인기 상품: 고른 지역에 맞춰 5개
function pkFilter(r){[].forEach.call(document.querySelectorAll("ol[data-pk]"),function(ol){var n=0;[].forEach.call(ol.children,function(li){var ok=(r==="all"||li.getAttribute("data-r")===r)&&n<5;li.hidden=!ok;if(ok){n++;var b=li.querySelector(".pn");if(b)b.textContent=n;li.classList.toggle("plow",n>3)}})})}
function pkReg(){var a=document.querySelector(".pside[data-preg]");if(a)return a.getAttribute("data-preg");try{var v=JSON.parse(localStorage.getItem("goviet-reg"));if(v)return v}catch(e){}return "all"}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-reg]");if(b)setTimeout(function(){pkFilter(b.getAttribute("data-reg"))},0)});
addEventListener("load",function(){pkFilter(pkReg())});setTimeout(function(){pkFilter(pkReg())},350);
})();
// 클룩 베트남 숙소 프로모션 팝업 (하루 한 번)
(function(){var K="goviet-dealpop",t=new Date(),day=t.getFullYear()+"-"+(t.getMonth()+1)+"-"+t.getDate();
try{if(localStorage.getItem(K)===day)return}catch(e){}
var L=(document.documentElement.lang||"ko").toLowerCase(),T={ko:["클룩 베트남 숙소 프로모션","지금 할인 중인 베트남 숙소예요.","광고 · 클룩 제휴 링크예요. 예약 시 운영자가 수수료를 받을 수 있어요.","오늘 하루 보지 않기","닫기"],en:["Klook Vietnam hotel deals","Vietnam hotels on sale right now.","Ad · Klook affiliate links. We may earn a commission.","Don't show again today","Close"],ja:["Klook ベトナムホテル特集","いまセール中のベトナムの宿です。","広告 · Klookのアフィリエイトリンクです。","今日はもう表示しない","閉じる"],zh:["Klook 越南酒店优惠","目前正在优惠的越南住宿。","广告 · Klook联盟链接。","今天不再显示","关闭"],"zh-tw":["Klook 越南飯店優惠","目前正在優惠的越南住宿。","廣告 · Klook聯盟連結。","今天不再顯示","關閉"]};
var s=T[L]||T[L.slice(0,2)]||T.ko;
function hide(keep){var m=document.getElementById("dealpop");if(m)m.remove();document.documentElement.classList.remove("dpopen");if(keep){try{localStorage.setItem(K,day)}catch(e){}}}
function show(){if(document.getElementById("dealpop"))return;var m=document.createElement("div");m.id="dealpop";m.className="dpop";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-labelledby","dpopt");
m.innerHTML='<div class="dpbox"><button type="button" class="dpx" aria-label="'+s[4]+'">×</button><p class="dpk">'+(L==="ko"?"광고":"Ad")+'</p><h2 id="dpopt">'+s[0]+'</h2><p class="dps">'+s[1]+'</p><div class="dpw"><ins class="klk-aff-widget" data-aid="150227" data-dest_id="1013" data-tag_id="0" data-currency="" data-lang="" data-label1="" data-label2="" data-label3="" data-prod="deals_widget" data-total="6"><a href="https://www.klook.com/?aid=150227" target="_blank" rel="sponsored nofollow noopener">Klook.com</a></ins></div><p class="dpn">'+s[2]+'</p><div class="dpf"><button type="button" class="dpday">'+s[3]+'</button><button type="button" class="dpc">'+s[4]+'</button></div></div>';
document.body.appendChild(m);document.documentElement.classList.add("dpopen");
m.addEventListener("click",function(e){if(e.target===m||e.target.closest(".dpx,.dpc"))hide(false);else if(e.target.closest(".dpday"))hide(true)});
document.addEventListener("keydown",function k(e){if(e.key==="Escape"){hide(false);document.removeEventListener("keydown",k)}});
var sc=document.createElement("script");sc.async=true;sc.src="https://affiliate.klook.com/widget/fetch-iframe-init.js?dp="+day;document.body.appendChild(sc);
setTimeout(function(){var b=m.querySelector(".dpx");b&&b.focus()},50);
try{sessionStorage.setItem(K,"1")}catch(e){}}
var seen=0;try{seen=sessionStorage.getItem(K)}catch(e){}
if(!seen)setTimeout(show,2500);})();

// 카드 사진 슬라이드 (2.5초)
(function(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
setInterval(function(){if(document.hidden)return;[].forEach.call(document.querySelectorAll(".pss"),function(b){if(!b.offsetParent||b.matches(":hover"))return;var r=b.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;var im=b.querySelectorAll("img"),d=b.querySelectorAll(".pdots i"),n=im.length,c=0;for(var i=0;i<n;i++)if(im[i].classList.contains("on"))c=i;var x=(c+1)%n;im[c].classList.remove("on");im[x].classList.add("on");if(d.length){d[c]&&d[c].classList.remove("on");d[x]&&d[x].classList.add("on")}})},2500);
document.addEventListener("DOMContentLoaded",function(){[].forEach.call(document.querySelectorAll(".pss .pdots i:first-child"),function(i){i.classList.add("on")})})})();
