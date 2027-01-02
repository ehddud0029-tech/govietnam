/* 클룩 숙소 특가 팝업 (다른 사이트용 한 파일)
   붙이는 법: </body> 바로 위에 한 줄
   <script src="klook-popup.js" data-aid="제휴ID" data-dest="국가ID" data-site="사이트 이름" data-title="베트남 숙소 특가" defer></script>
   data-aid   클룩 제휴 ID. 사이트마다 다름 (필수)
   data-dest  클룩 국가 ID. 일본 1012, 베트남 1013, 태국 1004, 대한민국 1010, 대만 1014 (2027-01-02 확인). 다른 나라는 클룩 제휴 포털 > 기타 툴 > 숙소 프로모션 > 위젯 생성 코드의 data-dest_id (필수)
   data-site  수수료 안내 문장에 들어갈 사이트 이름
   data-title 팝업 제목 (없으면 언어별 기본 제목)
   data-lang  문구 언어 ko·en·ja·zh·tw·es·fr·th (없으면 <html lang>)
   data-path  팝업을 띄울 주소, 쉼표로 여러 개 (기본 "/" = 첫 화면만, "*" = 모든 페이지)
   data-delay 들어온 뒤 뜨기까지 시간, 밀리초 (기본 2500)
   방문(탭)마다 주소별로 한 번씩, '오늘 하루 보지 않기' 있음. 숙소 이름의 언어는 방문자 브라우저 언어를 따름. */
(function(){
"use strict";
var me=document.currentScript, D=me?me.dataset:{}, AID=D.aid, DEST=D.dest;
if(!/^\d+$/.test(AID||"")||!/^\d+$/.test(DEST||"")){ console.warn("klook-popup: data-aid, data-dest 를 숫자로 적어 주세요."); return; }
if(window.__klookPopup) return; window.__klookPopup=1;
var T={
  ko:["숙소 특가","광고","닫기","오늘 하루 보지 않기","숙소를 불러오고 있어요.","클룩 제휴 링크예요. 이 링크로 예약하면 {site}에서 수수료를 받아요.","KRW","ko"],
  en:["Hotel deals","Ad","Close","Don't show again today","Loading hotels…","Klook affiliate links. {site} earns a commission when you book through them.","USD","en-US"],
  ja:["ホテル特集","広告","閉じる","今日は表示しない","ホテルを読み込んでいます…","Klookのアフィリエイトリンクです。予約されると{site}が手数料を受け取ります。","JPY","ja"],
  zh:["酒店特惠","广告","关闭","今天不再显示","正在加载酒店…","此为Klook联盟链接。通过链接预订后，{site}会获得佣金。","CNY","zh-CN"],
  tw:["飯店特惠","廣告","關閉","今天不再顯示","正在載入飯店…","此為Klook聯盟連結。透過連結預訂後，{site}會獲得佣金。","TWD","zh-TW"],
  es:["Ofertas de hoteles","Publicidad","Cerrar","No mostrar más hoy","Cargando hoteles…","Enlaces de afiliado de Klook. {site} recibe una comisión si reservas a través de ellos.","EUR","es"],
  fr:["Offres d'hôtels","Publicité","Fermer","Ne plus afficher aujourd'hui","Chargement des hôtels…","Liens affiliés Klook. {site} perçoit une commission si vous réservez via ces liens.","EUR","fr"],
  th:["ดีลโรงแรม","โฆษณา","ปิด","ไม่แสดงอีกในวันนี้","กำลังโหลดโรงแรม…","ลิงก์พันธมิตรของ Klook เมื่อจองผ่านลิงก์นี้ {site} จะได้รับค่าคอมมิชชัน","THB","th"],
};
var hl=(D.lang||document.documentElement.lang||"ko").toLowerCase(), L=/^zh-?(tw|hk|hant)/.test(hl)?"tw":hl.slice(0,2); if(!T[L]) L="en";
var t=T[L], paths=(D.path||"/").split(",").map(function(x){return x.trim();}), here=location.pathname.replace(/index\.html$|\.html$/,"");
if(paths.indexOf("*")<0&&paths.indexOf(here)<0) return;
if(navigator.webdriver&&!window.KLOOK_POPUP_TEST) return;
var S={on:false,h:0,mob:false,n:6}, el=null, KEY="klook_popup", SKEY=KEY+"@"+here, WAIT=D.delay===undefined?2500:+D.delay||0;
function get(s,k){ try{ return window[s].getItem(k); }catch(e){ return null; } }
function set(s,k,v){ try{ window[s].setItem(k,v); }catch(e){} }
function day(){ var d=new Date(); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); }
function esc(x){ return String(x).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
if(get("sessionStorage",SKEY)||get("localStorage",KEY)===day()) return;
function fit(){
  if(!el||!S.h) return; var box=el.querySelector(".kpops"), ins=el.querySelector("ins"), f=ins.querySelector("iframe"); if(!f) return;
  var w=S.mob?Math.max(innerWidth/.8,S.n*294+26):900, h=S.mob?384:S.h, s=S.mob?.8:Math.min(1,(innerWidth-24)/900,Math.max(.66,(innerHeight-156)/h));
  ins.style.width=w+"px"; ins.style.height=h+"px"; f.style.height=h+"px"; ins.style.transform="scale("+s+")"; box.style.width=Math.floor(w*s)+"px"; box.style.height=Math.floor(h*s)+"px";
}
function close(today){ if(!el) return; if(today) set("localStorage",KEY,day()); var b=S.back; el.remove(); el=null; S.on=false; clearTimeout(S.t); if(b&&b.isConnected&&b!==document.body) b.focus({preventScroll:true}); }
function show(){ if(!el||S.on) return; S.on=true; S.back=document.activeElement; fit(); el.classList.add("on"); el.removeAttribute("aria-hidden"); set("sessionStorage",SKEY,"1"); if(!S.mob) el.querySelector(".kpopx").focus({preventScroll:true}); }
addEventListener("message",function(e){
  if(!el||e.origin!=="https://affiliate.klook.com"||!e.data||e.data.event!=="sync-height") return;
  var f=el.querySelector("iframe"); if(!f||f.contentWindow!==e.source) return;
  var h=+e.data.data||0; if(h<200){ if(S.h) return; h=S.mob?2118:740; }
  clearTimeout(S.t); if(S.mob) S.n=Math.max(1,Math.min(6,Math.round(h/353))); S.h=h; clearTimeout(S.s); S.s=setTimeout(function(){ fit(); show(); },Math.max(300,WAIT-performance.now()));
});
addEventListener("keydown",function(e){ if(S.on&&e.key==="Escape") close(); });
addEventListener("resize",function(){ if(!S.on) return; if((innerWidth<=700)!==S.mob) close(); else fit(); });
function start(){
  var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  S.mob=innerWidth<=700; el=document.createElement("div"); el.className="kpop"; el.setAttribute("aria-hidden","true");
  el.innerHTML='<div class="kpopb" role="dialog" aria-labelledby="kpopt"><div class="kpoph"><h2 id="kpopt">'+esc(D.title||t[0])+'</h2><small>'+t[1]+'</small><button type="button" class="kpopx" data-k="1" aria-label="'+esc(t[2])+'">×</button></div><div class="kpopw"><div class="kpops"><p class="kpopl">'+t[4]+'</p><ins class="klk-aff-widget" style="width:'+(S.mob?300:900)+'px" data-aid="'+AID+'" data-dest_id="'+DEST+'" data-tag_id="0" data-currency="'+t[6]+'" data-lang="'+t[7]+'" data-label1="" data-label2="" data-label3="" data-prod="deals_widget" data-total="6"></ins></div></div><div class="kpopf"><p>'+esc(t[5].replace("{site}",D.site||location.hostname))+'</p><button type="button" data-k="day">'+esc(t[3])+'</button></div></div>';
  el.addEventListener("click",function(e){ var b=e.target.closest("[data-k]"); if(b) close(b.dataset.k==="day"); else if(e.target===el) close(); });
  document.body.appendChild(el);
  var s=document.createElement("script"); s.async=true; s.src="https://affiliate.klook.com/widget/fetch-iframe-init.js"; document.head.appendChild(s);
  S.t=setTimeout(function(){ if(!S.on) close(); },10000);
}
var CSS=".kpop *{box-sizing:border-box}\n.kpop{position:fixed;inset:0;z-index:99990;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,.55);visibility:hidden;opacity:0;pointer-events:none;transition:opacity .2s}\n.kpop.on{visibility:visible;opacity:1;pointer-events:auto}\n.kpopb{box-sizing:border-box;font-family:system-ui,-apple-system,\"Segoe UI\",\"Malgun Gothic\",sans-serif;text-align:left;display:flex;flex-direction:column;max-width:calc(100vw - 24px);max-height:calc(100vh - 24px);border-radius:16px;background:#fff;color:#1b2433;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.3)}\n.kpoph{display:flex;align-items:center;gap:8px;padding:12px 10px 10px 20px}\n.kpoph h2{margin:0;font-size:18px;line-height:1.35;color:#1b2433}\n.kpoph small{flex:none;padding:2px 8px;border-radius:6px;background:#f3ead6;font-size:12px;font-weight:600;color:#1b2433}\n.kpopx{flex:none;width:44px;height:44px;margin-left:auto;border:0;border-radius:10px;background:transparent;color:#1b2433;font-size:26px;line-height:1;cursor:pointer}.kpopx:hover{background:#f1f3f5}\n.kpopw{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}\n.kpops{position:relative;overflow:hidden}.kpops ins{position:absolute;left:0;top:0;display:block;transform-origin:0 0;text-decoration:none}\n.kpopl{position:absolute;left:60px;top:70px;margin:0;font-size:13px;color:#56606e}\n.kpopf{display:flex;align-items:center;gap:12px;padding:8px 12px 8px 20px;border-top:1px solid #e5e8ec}\n.kpopf p{flex:1;margin:0;font-size:12px;line-height:1.5;color:#56606e}\n.kpopf button{flex:none;min-height:44px;padding:0 14px;border:1px solid #d5dae1;border-radius:10px;background:#fff;color:#1b2433;font:inherit;font-size:13.5px;cursor:pointer}.kpopf button:hover{background:#f1f3f5}\n@media (max-width:700px){.kpop{align-items:flex-end;background:none}.kpop.on{pointer-events:none}.kpopb{box-sizing:border-box;font-family:system-ui,-apple-system,\"Segoe UI\",\"Malgun Gothic\",sans-serif;text-align:left;width:100%;max-width:none;border-radius:16px 16px 0 0;box-shadow:0 -8px 30px rgba(0,0,0,.25);pointer-events:none;padding-bottom:env(safe-area-inset-bottom,0px)}.kpop.on .kpopb{box-sizing:border-box;font-family:system-ui,-apple-system,\"Segoe UI\",\"Malgun Gothic\",sans-serif;text-align:left;pointer-events:auto}.kpoph{padding:4px 4px 0 16px}.kpoph h2{font-size:16px}.kpopf{padding:6px 12px 6px 16px}.kpopf p{font-size:11.5px}.kpopf button{padding:0 10px;font-size:13px}}\n@media (prefers-reduced-motion:reduce){.kpop{transition:none}}";
function go(){ setTimeout(start,100); }
if(document.readyState==="complete") go(); else addEventListener("load",go,{once:true});
})();
