(function(){
var main=document.querySelector("main");if(!main)return;
var head=document.querySelector(".ctabs")||document.querySelector("header.top");
var toc=document.querySelector("nav.toc");
var links=toc?[].slice.call(toc.querySelectorAll('a[href^="#"]')):[];
var bar=toc,panels=[];
links=links.filter(function(a){var p=document.getElementById(a.getAttribute("href").slice(1));if(p&&p.tagName==="SECTION"){panels.push(p);return true}return false});
if(links.length<2){
 panels=[].slice.call(main.querySelectorAll("section[id]")).filter(function(s){return s.querySelector("h2")});
 if(panels.length<3)return;
 bar=document.createElement("nav");bar.className="ptabs";bar.setAttribute("aria-label","Sections");
 links=panels.map(function(p){var a=document.createElement("a");a.href="#"+p.id;a.textContent=p.querySelector("h2").textContent.trim();bar.appendChild(a);return a});
 panels[0].parentNode.insertBefore(bar,panels[0]);
}
var ids=panels.map(function(p){return p.id});
function top(){var h=head?head.getBoundingClientRect().height:0;return h}
function show(id,scroll){
 if(ids.indexOf(id)<0)id=ids[0];
 panels.forEach(function(p){p.style.display=p.id===id?"":"none"});
 links.forEach(function(a){if(a.getAttribute("href")==="#"+id){a.setAttribute("aria-current","true");var bl=a.parentNode;if(a.offsetLeft<bl.scrollLeft||a.offsetLeft+a.offsetWidth>bl.scrollLeft+bl.clientWidth)bl.scrollLeft=a.offsetLeft-12}else a.removeAttribute("aria-current")});
 if(scroll){var t=(bar===toc?panels[ids.indexOf(id)]:bar).getBoundingClientRect().top+scrollY-top()-8;if(scrollY>t||scroll===2)scrollTo({top:Math.max(t,0),behavior:"smooth"})}
}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href^="#"]');if(!a)return;var id=a.getAttribute("href").slice(1);if(ids.indexOf(id)<0)return;e.preventDefault();history.replaceState(null,"","#"+id);show(id,2)});
addEventListener("hashchange",function(){show(location.hash.slice(1),2)});
var h=location.hash.slice(1);show(h,ids.indexOf(h)>=0?2:0);
})();
