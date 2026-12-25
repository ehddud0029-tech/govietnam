# 모바일 가독성 보정 CSS를 모든 페이지에 주입 (한글 단어 단위 줄바꿈, 빈 칸 제거, 월별 날씨 4열, 출처 표 카드형)
import sys, pathlib
OUT = pathlib.Path(sys.argv[1]); css = (pathlib.Path(__file__).parent / "mobile.css").read_text(encoding="utf-8")
tag = "<style id=\"mfix\">" + css.replace("\n", "") + "</style><script>addEventListener('DOMContentLoaded',function(){document.querySelectorAll('[data-end]').forEach(function(e){if(Date.now()>Date.parse(e.dataset.end))e.remove()});document.querySelectorAll('.deals').forEach(function(d){if(!d.querySelector('.deal'))d.remove()});sboxInit();mrtInit()});function mrtInit(){document.querySelectorAll('iframe.mrtf[data-src]').forEach(function(f){var w=Math.round(f.parentNode.clientWidth)||680;w=Math.max(300,Math.min(1400,w));f.width=w;f.src=f.dataset.src.replace('width=W','width='+w);f.removeAttribute('data-src')})}function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}function sboxInit(){var t=new Date(),a=new Date(+t+14*864e5),b=new Date(+t+17*864e5);document.querySelectorAll('form.sbox').forEach(function(f){var i=f.elements['in'],o=f.elements['out'];i.min=o.min=ymd(t);if(!i.value||i.value<ymd(t))i.value=ymd(a);if(!o.value||o.value<=i.value)o.value=ymd(b)})}document.addEventListener('change',function(e){var f=e.target.form;if(f&&f.classList.contains('sbox')&&e.target.name==='in'){var o=f.elements['out'];if(o.value<=e.target.value){var d=new Date(e.target.value);d.setDate(d.getDate()+3);o.value=ymd(d)}}});window.addEventListener('message',function(e){if(e.origin!=='https://ads-partners.myrealtrip.com')return;var d=e.data||{};if(d.type!=='mrt-widget-resize')return;document.querySelectorAll('iframe.mrtf').forEach(function(f){if(f.contentWindow!==e.source)return;if(!d.height){var w=f.closest('.mrtb');if(w)w.style.display='none';return}f.style.height=d.height+'px'})});document.addEventListener('submit',function(e){var f=e.target;if(!f.classList||!f.classList.contains('sbox'))return;e.preventDefault();var u=f.dataset.base+'city='+f.elements.city.value+'&checkin='+f.elements['in'].value+'&checkout='+f.elements.out.value+'&adult='+f.elements.ad.value+'&crn=1&children=0&'+f.dataset.q;window.open(u,'_blank','noopener')})</script>"
js = "<script id=\"ptabs\">" + (pathlib.Path(__file__).parent / "tabs.js").read_text(encoding="utf-8") + "</script>"
n = 0
for f in OUT.rglob("*.html"):
    s = f.read_text(encoding="utf-8")
    if 'id="mfix"' in s: continue
    if f.name == "credits.html": s = s.replace("<table>", '<table class="cred">')
    s = s.replace("</head>", tag + "\n</head>", 1)
    if "<main" in s: s = s.replace("</body>", js + "\n</body>", 1)
    f.write_text(s, encoding="utf-8"); n += 1
print("mobile css", n)
