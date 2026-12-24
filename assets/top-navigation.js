(()=>{"use strict";
if(document.getElementById("jumpToTimelineControls"))return;
const b=document.createElement("button");b.id="jumpToTimelineControls";b.type="button";b.className="no-print";b.hidden=true;b.textContent="↑ Top";b.setAttribute("aria-label","Back to page top");b.title="Back to page top";
const style=document.createElement("style");style.id="rokBackToTopStyle";style.textContent=`
#jumpToTimelineControls{position:fixed;right:18px;bottom:18px;z-index:105;min-height:44px;padding:10px 15px;border:1px solid #bca26b;border-radius:9px;background:var(--panel,#172231);color:var(--gold,#e4c487);box-shadow:0 4px 16px #0005;font:750 13px/1.2 system-ui,sans-serif;cursor:pointer}
#jumpToTimelineControls[hidden]{display:none!important}
#jumpToTimelineControls:focus-visible{outline:2px solid #91b5fb;outline-offset:3px}
@media(max-width:850px){#jumpToTimelineControls{right:12px;bottom:calc(18px + env(safe-area-inset-bottom,0px))}body:has(#rokSiteNav) #jumpToTimelineControls{bottom:calc(82px + env(safe-area-inset-bottom,0px))}}
@media print{#jumpToTimelineControls{display:none!important}}
`;
document.head.append(style);document.body.append(b);
function update(){b.hidden=window.scrollY<Math.min(300,window.innerHeight/2);}
b.addEventListener("click",()=>window.scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"}));
window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update,{passive:true});window.addEventListener("pageshow",update);update();
})();

/* Shared custom registration-to-LK offset for every individual story timeline.
   The existing LK datetime remains the single persisted/shareable source of truth. */
(()=>{
"use strict";
const panel=document.getElementById("settingsPanel");
const reg=document.getElementById("registration")||document.getElementById("reg");
const start=document.getElementById("start");
const mode=document.getElementById("mode")||document.getElementById("schema");
if(!panel||!reg||!start||!reg.closest(".control")||document.getElementById("kvkStartDays"))return;
const DAY=86400000;
const wrap=document.createElement("div");
wrap.className="control kvk-start-days-control";
wrap.style.width="135px";
wrap.style.maxWidth="100%";
const label=document.createElement("label");
label.htmlFor="kvkStartDays";
label.textContent="KvK start (days)";
const field=document.createElement("input");
field.id="kvkStartDays";
field.type="number";
field.min="0";
field.max="90";
field.step="1";
field.inputMode="numeric";
field.title="Days from registration to Lost Kingdom opening (UTC)";
field.setAttribute("aria-label","Days from registration to Lost Kingdom opening (UTC)");
wrap.append(label,field);
reg.closest(".control").after(wrap);

function registrationMs(){return Date.parse(reg.value+"T00:00:00Z")}
function startMs(){return Date.parse(start.value+"Z")}
function readOffset(){
  const r=registrationMs(),s=startMs();
  if(!Number.isFinite(r)||!Number.isFinite(s))return null;
  const days=Math.floor((s-r)/DAY);
  return days>=0&&days<=90?days:null;
}
function sync(){
  const days=readOffset();
  field.value=days===null?"":String(days);
  field.disabled=start.disabled||reg.disabled;
  field.setCustomValidity("");
}
function updateStart(days,utcTime){
  const r=registrationMs();
  if(!Number.isFinite(r)||!Number.isInteger(days)||days<0||days>90)return false;
  const date=new Date(r+days*DAY).toISOString().slice(0,10);
  const time=utcTime||"00:00";
  const next=date+"T"+time;
  if(Date.parse(next+"Z")===startMs())return true;
  start.value=next;
  // Use native story calculation, validation, storage and pre-KvK updates.
  start.dispatchEvent(new Event("change",{bubbles:true}));
  return true;
}
let lastTime=start.value.split("T")[1]||"00:00";
function syncTime(){lastTime=start.value.split("T")[1]||"00:00";sync()}
field.addEventListener("change",()=>{
  const days=field.valueAsNumber;
  if(!field.checkValidity()||!Number.isInteger(days)||!updateStart(days,start.value.split("T")[1])){
    field.setCustomValidity("Enter a whole number from 0 to 90 days.");
    field.reportValidity();return;
  }
  syncTime();
});
field.addEventListener("input",()=>field.setCustomValidity(""));
field.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();field.blur()}});
start.addEventListener("change",syncTime);
// Registration handlers first apply the story default; restore the chosen
// offset afterwards, without changing the existing story-variant behavior.
reg.addEventListener("change",()=>{
  const chosen=field.valueAsNumber;
  if(Number.isInteger(chosen)&&chosen>=0&&chosen<=90)updateStart(chosen,lastTime);
  syncTime();
});
mode?.addEventListener("change",syncTime);
// Existing lock functions may only enumerate their original input fields.
new MutationObserver(()=>{field.disabled=start.disabled||reg.disabled})
  .observe(start,{attributes:true,attributeFilter:["disabled"]});
new MutationObserver(()=>{field.disabled=start.disabled||reg.disabled})
  .observe(reg,{attributes:true,attributeFilter:["disabled"]});
syncTime();
})();

/* Match the homepage subtitle and release typography on every planner page. */
(()=>{
"use strict";
const style=document.createElement("style");style.id="rokSharedHeaderTextStyle";
style.textContent=`
@media screen{
 header .inside>div:first-child>.white-muted,header .inside #siteVersion{color:#f1f5ff!important;text-shadow:0 1px 4px #050b16;font-size:13px}
 header .inside>div:first-child>.white-muted{display:block;line-height:1.5;margin:0}
 header .inside #siteVersion{display:inline-block;margin-top:6px;font-weight:650;font-variant-numeric:tabular-nums;letter-spacing:.02em;white-space:normal;line-height:1.5;overflow-wrap:anywhere}
}
@media print{header #siteVersion{display:none!important}}
`;
document.head.append(style);
})();
 
/* Use the planner brand as the home link on every page header. */
(()=>{
"use strict";
const header=document.querySelector("body > header")||document.querySelector("header");
if(!header)return;
const style=document.createElement("style");style.id="rokHeaderHomeLinkStyle";
style.textContent=`
header .rok-header-home{display:block;width:fit-content;max-width:100%;margin:0 0 8px;padding:0;border:0;border-radius:6px;color:#fff;text-decoration:none;line-height:1.2;cursor:pointer}
header .rok-header-home img.rok-header-logo{display:block;width:min(340px,100%);height:auto;object-fit:contain;filter:drop-shadow(0 3px 8px #0006);margin:0}
header .rok-header-home img[hidden]{display:none!important}
header .rok-header-home:hover img{filter:drop-shadow(0 3px 8px #0006) brightness(1.09)}
header .rok-header-home:focus-visible{outline:2px solid #e4c487;outline-offset:3px}
header .rok-header-home.rok-header-home-main{width:100%;margin:0}
header .rok-header-home .rok-brand-heading{margin-top:0}
@media(max-width:700px){header .rok-header-home img.rok-header-logo{max-width:240px}}
@media print{header .rok-header-home:not(.rok-header-home-main){display:none!important}}
`;
document.head.append(style);
const link=()=>{const a=document.createElement("a");a.href="./index.html";a.className="rok-header-home";a.setAttribute("aria-label","RoK Timeline Planer – Home");a.title="Back to homepage";return a};
const homeHeading=header.querySelector(".rok-brand-heading");
if(homeHeading){
 const a=link();a.classList.add("rok-header-home-main");homeHeading.before(a);a.append(homeHeading);
 header.querySelector('.kvk-back[aria-hidden="true"]')?.remove();return;
}
const old=[...header.querySelectorAll("a")].find(a=>/Select KvK/i.test(a.textContent)&&a.getAttribute("href")==="./index.html");
const existing=header.querySelector("img.reference-brand");
const a=link();
if(old)old.replaceWith(a);else if(existing)existing.before(a);else return;
const img=existing||document.createElement("img");
img.classList.add("rok-header-logo");img.alt="RoK Timeline Planer";img.width=1440;img.height=480;img.decoding="async";
const fallback=()=>{a.textContent="RoK Timeline Planer";};
img.addEventListener("error",fallback,{once:true});a.append(img);
if(!existing)img.src="./assets/rok-timeline-brand.webp";
else if(img.complete&&!img.naturalWidth)fallback();
})();
 
/* Shared responsive site navigation. Existing controls remain authoritative. */
(()=>{
"use strict";
if(document.getElementById("rokSiteNav"))return;
const stories=[
 ["march-of-the-legions.html","March of the Legions",4],
 ["heroic-anthem.html","Heroic Anthem",4],
 ["tides-of-war.html","Tides of War",4],
 ["mighty-assembly.html","Mighty Assembly",4],
 ["song-of-troy.html","Song of Troy",4],
 ["king-of-all-britain.html","King of All Britain",4],
 ["siege-of-orleans.html","Siege of Orléans",6],
 ["warriors-unbound.html","Warriors Unbound",6],
 ["storm-of-stratagems.html","Storm of Stratagems",6],
 ["keener-blades.html","Keener Blades",6],
 ["king-of-the-nile.html","King of the Nile",2],
 ["strife-of-the-eight.html","Strife of the Eight",8]
];
const CAMP_ORDER=[4,6,2,8];
const file=location.pathname.split("/").pop()||"index.html";
const story=stories.find(s=>s[0]===file),home=file==="index.html",compare=file==="compare.html";
const bundles=file==="crystal-bundles.html",war=file==="war-of-conquest.html",shop=file==="kvk-shop.html",rewards=file==="kvk-rewards.html",info=file==="kvk-info.html";
if(!home&&!compare&&!story&&!bundles&&!war&&!shop&&!rewards&&!info)return;
const get=id=>document.getElementById(id);
const make=(tag,cls,label)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(label)n.textContent=label;return n};
const iconPaths={
 home:'<path d="M3 10 12 3l9 7v10H3zM9 20v-7h6v7"/>',
 timelines:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18m4 5h3m4 0h3m-10 3h3"/>',
 compare:'<path d="M4 20V4m0 16h17M8 16v-5m5 5V7m5 9v-8"/>',
 pre:'<path d="m3 3 6 2 9 9-4 4-9-9zM15 5l6-2-2 6-4 4M3 21l5-5m8 0 5 5M3 17l4 4m10 0 4-4"/>',
 crystal:'<path d="m12 2 8 6-2 10-6 4-6-4L4 8zM4 8l8 3 8-3m-8 3v11m-6-4 6-7 6 7"/>',
 more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
function icon(kind){
 const box=make("span","rok-nav-icon");box.setAttribute("aria-hidden","true");
 box.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[kind]+'</svg>';return box
}
const style=make("style");style.id="rokSiteNavStyle";
style.textContent=`
#rokSiteNav[hidden],#rokSiteNav [hidden]{display:none!important}
@media screen{
 #rokSiteNav{position:sticky;top:0;z-index:110;box-sizing:border-box;width:100%;margin:0;padding:0 12px;color:var(--ink,#e8eef8);background:var(--panel,#172231);border-bottom:1px solid var(--line,#405168);box-shadow:0 3px 14px #0002;font:650 13px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;isolation:isolate}
 #rokSiteNav *{box-sizing:border-box}
 #rokSiteNav .rok-nav-inner{max-width:1600px;margin:auto;display:flex;align-items:center;gap:6px;min-height:54px}
 #rokSiteNav .rok-nav-brand{display:flex;align-items:center;flex:0 1 144px;min-width:0;font-size:14px;font-weight:800;letter-spacing:.1px;color:var(--gold,#f3d398);text-decoration:none;margin-right:auto;padding:4px 8px;white-space:nowrap}
 #rokSiteNav .rok-nav-brand-logo{display:block;width:100%;max-width:128px;height:auto;max-height:43px;object-fit:contain}
 #rokSiteNav .rok-nav-brand-logo[hidden]{display:none!important}
 #rokSiteNav .rok-nav-items{display:flex;align-items:center;justify-content:center;gap:5px;margin-inline:auto}
 #rokSiteNav .rok-nav-item{display:flex;align-items:center;justify-content:center;gap:7px;min-width:0;min-height:42px;padding:8px 11px;margin:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--ink,#e8eef8);font:inherit;text-decoration:none;cursor:pointer;white-space:nowrap;line-height:1.2}
 #rokSiteNav .rok-nav-item[aria-expanded=true]{background:var(--soft,#24364b);border-color:var(--line,#405168)}
 #rokSiteNav .rok-nav-item.rok-nav-active{color:var(--gold,#f3d398);border-color:var(--line,#405168);background:var(--soft,#24364b)}
 #rokSiteNav .rok-nav-icon{display:inline-flex;flex:none;width:19px;height:19px}
 #rokSiteNav .rok-nav-icon svg{display:block;width:100%;height:100%}
 #rokSiteNav .rok-nav-caret{font-size:10px;opacity:.8}
 #rokSiteNav .rok-nav-popup{position:absolute;top:calc(100% + 6px);right:12px;width:min(350px,calc(100vw - 24px));max-height:min(70vh,580px);max-height:min(70dvh,580px);overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;background:var(--panel,#172231);color:var(--ink,#e8eef8);border:1px solid var(--line,#405168);border-radius:11px;padding:8px;box-shadow:0 14px 40px #0005}
 #rokSiteNav .rok-nav-popup-title{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted,#a8b7cc);padding:8px 9px 5px}
 #rokSiteNav .rok-nav-camp-heading{color:var(--gold,#f3d398);font-weight:800;font-size:12px;letter-spacing:.04em;border-top:1px solid var(--line,#405168);margin-top:5px;padding-top:10px}
 #rokSiteNav .rok-nav-camp-heading:first-child{border-top:0;margin-top:0;padding-top:5px}
 :root[data-theme=light] #rokSiteNav .rok-nav-camp-heading{color:#805b1a}
 #rokSiteNav .rok-nav-popup-item{display:flex;align-items:center;gap:8px;justify-content:space-between;width:100%;min-height:43px;min-width:0;text-align:left;white-space:normal;overflow-wrap:anywhere;border:1px solid transparent;border-radius:7px;padding:10px;margin:1px 0;background:transparent;color:var(--ink,#e8eef8);font:inherit;text-decoration:none;cursor:pointer;line-height:1.3}
 #rokSiteNav .rok-nav-popup-item[aria-current=page]{background:var(--soft,#24364b);border-color:var(--line,#405168)}
 #rokSiteNav .rok-nav-popup-item[aria-current=page]{color:var(--gold,#f3d398)}
 #rokSiteNav .rok-nav-popup-item:disabled{opacity:.5;cursor:not-allowed}
 #rokSiteNav :is(button,a):focus-visible{outline:2px solid var(--gold,#f3d398);outline-offset:1px}
 #rokSiteNav .rok-nav-mobile-only{display:none}
 html:has(#rokSiteNav){scroll-padding-top:68px}
 html:has(dialog[open]) #rokSiteNav{pointer-events:none}
 :root[data-theme=light] #rokSiteNav{--rok-nav-light:#fff;background:var(--panel,#fff)}
 :root[data-theme=light] #rokSiteNav .rok-nav-brand,:root[data-theme=light] #rokSiteNav .rok-nav-item.rok-nav-active,:root[data-theme=light] #rokSiteNav .rok-nav-popup-item[aria-current=page]{color:#805b1a}
}
@media screen and (hover:hover) and (pointer:fine){
 #rokSiteNav .rok-nav-item:hover,#rokSiteNav .rok-nav-popup-item:hover{background:var(--soft,#24364b);border-color:var(--line,#405168)}
}
@media screen and (any-pointer:coarse){
 #rokSiteNav .rok-nav-popup{touch-action:pan-y pinch-zoom;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
}
@media screen and (max-width:850px){
 #rokSiteNav{position:fixed;top:auto;bottom:0;left:0;right:0;padding:5px 5px calc(5px + env(safe-area-inset-bottom,0px));border-bottom:0;border-top:1px solid var(--line,#405168);box-shadow:0 -4px 20px #0003}
 #rokSiteNav .rok-nav-inner{display:block;min-height:0}
 #rokSiteNav .rok-nav-brand,#rokSiteNav .rok-nav-caret,#rokSiteNav .rok-nav-desktop-only{display:none}
 #rokSiteNav .rok-nav-mobile-only{display:block}
 #rokSiteNav .rok-nav-items{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;width:100%}
 #rokSiteNav .rok-nav-item{flex-direction:column;gap:4px;padding:5px 2px;min-height:51px;font-size:10px;white-space:normal;text-align:center;overflow-wrap:anywhere}
 #rokSiteNav .rok-nav-icon{width:21px;height:21px}
 #rokSiteNav .rok-nav-popup{top:auto;bottom:calc(100% + 6px);left:8px;right:8px;width:auto;max-height:calc(100vh - 100px);max-height:min(70dvh,calc(100dvh - 88px - env(safe-area-inset-bottom,0px)));padding:8px}
 #rokSiteNav .rok-nav-popup-item{min-height:46px;font-size:14px}
 body:has(#rokSiteNav){padding-bottom:calc(74px + env(safe-area-inset-bottom,0px))}
 html:has(#rokSiteNav){scroll-padding-top:12px;scroll-padding-bottom:calc(74px + env(safe-area-inset-bottom,0px))}
 body:has(#rokSiteNav) #jumpToTimelineControls{bottom:calc(82px + env(safe-area-inset-bottom,0px))}
}
@media print{#rokSiteNav{display:none!important}body:has(#rokSiteNav){padding-bottom:0!important}}
`;
document.head.append(style);
const nav=make("nav","no-print");nav.id="rokSiteNav";nav.setAttribute("aria-label","Main navigation");
const inner=make("div","rok-nav-inner"),brand=make("a","rok-nav-brand");brand.href="./index.html";
brand.setAttribute("aria-label","RoK Timeline Planer – Home");
brand.title="RoK Timeline Planer – Home";
const brandLogo=make("img","rok-nav-brand-logo");
brandLogo.alt="RoK Timeline Planer";
brandLogo.width=1440;brandLogo.height=480;brandLogo.decoding="async";
brandLogo.addEventListener("error",()=>{brand.replaceChildren(document.createTextNode("RoK Timeline Planer"))},{once:true});
brandLogo.src="./assets/rok-timeline-brand.webp";
brand.append(brandLogo);
const toolStyle=document.createElement("style");
toolStyle.textContent=`
#rokSiteNav .rok-tool-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#rokSiteNav .rok-tool-grid .rok-nav-popup-item{display:flex;justify-content:center;align-items:center;text-align:center;gap:5px;margin:0;padding:6px;min-height:60px;font-size:13px;font-weight:750;line-height:1.25;color:white;background:#3566b9;border-radius:8px;overflow-wrap:normal}
#rokSiteNav .rok-tool-grid .rok-nav-popup-item:first-child{background:#86632c;border-color:#c4a060}
#rokSiteNav .rok-tool-grid .rok-nav-popup-item[aria-current=page]{box-shadow:inset 0 0 0 2px #f3d398}
#rokSiteNav .rok-tool-grid .rok-nav-popup-item:hover{filter:brightness(1.13)}
#rokSiteNav .rok-tool-art{display:flex;flex:none}
#rokSiteNav .rok-tool-art svg{width:17px;height:17px}
#rokSiteNav .rok-tool-art img{width:24px;height:24px;object-fit:contain}
#rokSiteNav .rok-tool-grid a:nth-child(2) svg{color:#f3d398}
@media(min-width:851px){#rokSiteNav .rok-nav-popup:has(.rok-tool-grid){width:min(410px,calc(100vw - 24px))}}
@media(max-width:350px){#rokSiteNav .rok-tool-grid{grid-template-columns:1fr}#rokSiteNav .rok-tool-grid .rok-nav-popup-item{min-height:44px}}
`;
document.head.append(toolStyle);
const items=make("div","rok-nav-items"),popup=make("div","rok-nav-popup");popup.id="rokNavPopup";popup.hidden=true;
inner.append(items);nav.append(inner,popup);document.body.prepend(nav);
let active=null,openKind=null;
function close(restore=false){const prev=active;popup.hidden=true;popup.replaceChildren();if(prev)prev.setAttribute("aria-expanded","false");active=null;openKind=null;if(restore&&prev)prev.focus({preventScroll:true})}
function heading(t,cls=""){popup.append(make("div","rok-nav-popup-title "+cls,t))}
function link(t,url,selected=false,external=false){const a=make("a","rok-nav-popup-item",t);a.href=url;if(selected)a.setAttribute("aria-current","page");if(external){a.target="_blank";a.rel="noopener noreferrer";a.append(make("span","","↗"))}else if(selected)a.append(make("span","","✓"));popup.append(a);return a}
function action(t,fn,disabled=false){const b=make("button","rok-nav-popup-item",t);b.type="button";b.disabled=disabled;b.addEventListener("click",()=>{close();fn()});popup.append(b);return b}
function control(ids){return ids.map(get).find(Boolean)}
function clickControl(ids){const b=control(ids);if(b&&!b.disabled){b.click();return true}return false}
function bound(t,ids){const b=control(ids);if(b)action(t,()=>clickControl(ids),b.disabled)}
function homeAction(t,id){if(home)bound(t,[id]);else link(t,"./index.html?navAction="+encodeURIComponent(id))}
function preItems(){
 const prep=get("preKvkPrepButton"),rules=get("preKvkRulesButton");
 if(prep){
   bound("Training Preparation",["preKvkPrepButton"]);
   action("Training Buff Plan",()=>{if(clickControl(["preKvkPrepButton"])){const b=get("prepBuffPlanButton");if(b&&!b.disabled)b.click()}},prep.disabled);
   if(rules)bound("Rules & Rewards",["preKvkRulesButton"]);
   else link("Rules & Rewards · select a story","./index.html");
 }else{
   link("Select a KvK story","./index.html");
   link("Compare & Training Preparation","./compare.html");
 }
}
// Match the eight homepage shortcuts, including their original artwork.
const shortcutArt=[
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"m12 2 8 6-2 10-6 4-6-4L4 8zM4 8l8 3 8-3m-8 3v11m-6-4 6-7 6 7\"/></svg>",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M12 5.5v13m3.3-9.5c0-1.2-1.4-2-3.3-2-1.8 0-3.2.9-3.2 2.4 0 3.2 6.4 1.8 6.4 5 0 1.5-1.4 2.6-3.2 2.6s-3.5-.9-3.5-2.2\"/></svg>",
"<img class=\"war-nav-art\" src=\"./assets/img_iconKVKHUD3.webp?v=1.3.259\" alt=\"\" width=\"56\" height=\"56\">",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 3h2l2.5 12h12l2-8H6\"/><circle cx=\"9\" cy=\"20\" r=\"1.4\"/><circle cx=\"18\" cy=\"20\" r=\"1.4\"/></svg>",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M8 3h8v6a4 4 0 0 1-8 0zM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 2v5m-4 3h8m-6-3h4\"/></svg>",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10v1\"/></svg>",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M3 3v18h18M7 17v-6m5 6V7m5 10V4\"/><path d=\"M6 7h3m2-4h3\"/></svg>",
"<svg class=\"home-tool-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 7h8M8 11h8M8 15h5\"/></svg>"
];
function plannerTools(){
 const grid=make("div","rok-tool-grid");
 popup.append(grid);
 function shortcut(node,label,marker="→"){
  const artwork=make("span","rok-tool-art");
  artwork.setAttribute("aria-hidden","true");
  artwork.innerHTML=shortcutArt[grid.childElementCount];
  const mark=make("span","",marker);
  mark.setAttribute("aria-hidden","true");
  node.replaceChildren(artwork,make("span","",label),mark);
  grid.append(node);
 }
 const simulator=make("button","rok-nav-popup-item");
 simulator.type="button";
 shortcut(simulator,"Crystal Tech Simulator","▾");
 simulator.onclick=()=>{
  grid.hidden=true;
  const back=make("button","rok-nav-popup-item","← Crystal Tech Simulator");
  back.type="button";popup.append(back);
  link("Crystal Technology - Current","https://vincent-michael.github.io/rok_crystal/",false,true);
  link("Crystal Technology 3.0 – Awaken","https://vincent-michael.github.io/rok_crystal3/",false,true);
  back.onclick=()=>{popup.replaceChildren(grid);grid.hidden=false;simulator.focus()};
  back.focus();
 };
 for(const [label,path,selected] of [
  ["Crystal Bundles","crystal-bundles",bundles],
  ["War of Conquest","war-of-conquest",war],
  ["KvK Shop","kvk-shop",shop],
  ["KvK Rewards","kvk-rewards",rewards],
  ["KvK Info","kvk-info",info],
  ["Compare Timelines","compare",compare]
 ])shortcut(link(label,"./"+path+".html",selected),label,selected?"✓":"→");
 const rules=home?action("",()=>clickControl(["registrationRulesButton"])):link("","./index.html?navAction=registrationRulesButton");
 shortcut(rules,"Registration Rules","▾");
}
function menu(kind){
 if(kind==="timelines"){for(const camps of CAMP_ORDER){heading(camps+" Camp","rok-nav-camp-heading");for(const [url,t,count] of stories)if(count===camps)link(t,"./"+url,file===url)}}
 if(kind==="pre"){heading("Pre-KvK");preItems()}
 if(kind==="crystal")plannerTools();
}
function toggle(b,kind){
 if(active===b){close(true);return}close();active=b;openKind=kind;b.setAttribute("aria-expanded","true");menu(kind);popup.hidden=false;
 if(!matchMedia("(max-width:850px)").matches){
   const r=b.getBoundingClientRect(),n=nav.getBoundingClientRect(),w=popup.offsetWidth;
   popup.style.right="auto";popup.style.left=Math.max(8,Math.min(r.left-n.left,n.width-w-8))+"px";
 }else{popup.style.left="";popup.style.right=""}
}
function item(kind,t,url,selected=false,desktopOnly=false){
 const b=make(url?"a":"button","rok-nav-item"+(selected?" rok-nav-active":"")+(desktopOnly?" rok-nav-desktop-only":""));
 b.append(icon(kind),make("span","",t));
 if(url){b.href=url;if(selected)b.setAttribute("aria-current","page")}
 else{b.type="button";b.setAttribute("aria-expanded","false");b.setAttribute("aria-controls",popup.id);b.append(make("span","rok-nav-caret","▾"));b.addEventListener("click",()=>toggle(b,kind))}
 items.append(b);return b;
}
item("home","Home","./index.html",home);
item("timelines","Timelines",null,!!story);
item("compare","Compare","./compare.html",compare);

item("crystal","KvK Info",null,bundles||war||shop||rewards||info);

document.addEventListener("pointerdown",e=>{if(active&&!nav.contains(e.target))close()});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&active){e.preventDefault();close(true)}
 if(active&&e.key==="Tab"&&!nav.contains(document.activeElement))close();
});
document.addEventListener("focusin",e=>{if(active&&!nav.contains(e.target))close()});
const navBreakpoint=matchMedia("(max-width:850px)");navBreakpoint.addEventListener("change",()=>{if(active)close()});
window.addEventListener("pageshow",()=>close());
document.addEventListener("click",e=>{if(active&&e.target.closest?.("dialog"))close()});
new MutationObserver(()=>{if(active&&document.querySelector("dialog[open]"))close()}).observe(document.body,{subtree:true,attributes:true,attributeFilter:["open"]});
if(home){
 const url=new URL(location.href),id=url.searchParams.get("navAction");
 if(id==="registrationRulesButton"){
  url.searchParams.delete("navAction");
  history.replaceState(history.state,"",url);
  clickControl([id]);
 }
 if(id==="crystalKaruakButton"){location.replace("./war-of-conquest.html#kau-karuak");return}
 if(id==="crystalBundlesButton"){location.replace("./crystal-bundles.html");return}
}
})();

/* Mobile table cards use the existing calendar detail actions. */
(()=>{
  const output=document.getElementById('output');
  if(!output || !document.getElementById('weeknav'))return;
  const mobile=matchMedia('(max-width:760px), (max-height:500px) and (hover:none)');
  output.addEventListener('click',event=>{
    if(!mobile.matches || event.defaultPrevented || event.target.closest('button,a,input,select,textarea,summary,[role="button"]'))return;
    const row=event.target.closest('.tablewrap tbody tr');
    if(!row || !window.getSelection()?.isCollapsed)return;
    row.querySelector('button.event')?.click();
  });
})();

/* Keep the opening time and copy action together in mobile event details. */
(() => {
  const dialog = document.querySelector('#modal');
  const body = dialog?.querySelector('#modalBody');
  const title = dialog?.querySelector('#modalTitle');
  if (!body || !title) return;
  const mobile = matchMedia('(max-width:760px), (max-height:500px) and (hover:none)');

  function update() {
    if (!dialog.open) return;
    const select=body.querySelector('.ingame-marker-box select');
    if(select && !select.closest('.marker-picker')){
      const picker=document.createElement('div');
      picker.className='marker-picker';
      const label=document.createElement('span');
      label.setAttribute('aria-hidden','true');
      function syncLabel(){label.textContent=select.selectedOptions[0]?.textContent || '';}
      select.before(picker);
      picker.append(select,label);
      select.addEventListener('change',syncLabel);
      syncLabel();
    }
    const marker = body.querySelector('.detail-card > .ingame-marker-box');
    if (!marker || !marker.parentElement.querySelector('.detail-meta')) return;
    const card = marker.parentElement;
    const existing = card.querySelector('.mobile-event-rules');
    if (!mobile.matches) {
      if (existing) {
        const description = existing.querySelector('.detail-box');
        description.firstElementChild.hidden = false;
        marker.before(description);
        existing.remove();
      }
      return;
    }
    if (!existing) {
      const description = marker.previousElementSibling;
      if (description?.matches('.detail-box') && description.querySelector('.detailbody')) {
        const details = document.createElement('details');
        details.className = 'mobile-event-rules';
        const summary = document.createElement('summary');
        const label = description.firstElementChild;
        summary.textContent = label.textContent;
        label.hidden = true;
        details.append(summary, description);
        marker.after(details);
      }
    }
    title.tabIndex = -1;
    title.focus({preventScroll:true});
    body.scrollTop = 0;
  }
  dialog.addEventListener('close', () => {
    if (!dialog.open && title.getAttribute('tabindex') === '-1') title.removeAttribute('tabindex');
  });
  new MutationObserver(update).observe(dialog, {attributes:true, attributeFilter:['open']});
  new MutationObserver(update).observe(body, {childList:true});
  mobile.addEventListener('change', update);
})();

/* Preserve published table text while structuring chapter unlocks on all screen sizes. */
(() => {
  const output = document.getElementById('output');
  if (!output) return;
  const mobile = matchMedia('(max-width:760px)');
  const stamp = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}(?::\d{2})? UTC)$/;
  const style = document.createElement('style');
  style.id = 'chapterUnlockReadability';
  style.textContent = `
#output th.chapter-unlock-column{min-width:210px}
#output td.chapter-unlock-column{white-space:normal!important;line-height:1.35}
#output .chapter-unlock-entry{display:block;min-width:0}
#output .chapter-unlock-entry+.chapter-unlock-entry{border-top:1px solid var(--line,#465a76);margin-top:7px;padding-top:7px}
#output .chapter-unlock-name{display:block;font-size:13px;font-weight:750;color:var(--ink,#e8eef8);overflow-wrap:anywhere}
#output .chapter-unlock-time{display:block;font-size:12px;font-weight:550;color:var(--muted,#a9b5c6);font-variant-numeric:tabular-nums;line-height:1.4;margin-top:3px}
#output .chapter-unlock-note{display:block;font-size:11px;color:var(--muted,#a9b5c6);line-height:1.35;margin-top:2px}
#output .chapter-unlock-separator{display:none}
@media(max-width:760px){#output th.chapter-unlock-column{min-width:0}#output .chapter-unlock-name{font-size:14px}#output .chapter-unlock-time{font-size:13px}#output .chapter-unlock-note{font-size:12px}}
`;
  document.head.append(style);
  function span(className, value) {
    const node = document.createElement('span');
    node.className = className;
    node.textContent = value;
    return node;
  }
  function splitUnlock(line){
    const fields=line.split(' · ');
    const when=fields.findIndex(field=>stamp.test(field)||/^\d{4}-\d{2}-\d{2}$/.test(field)||/^(?:Ownership-dependent|Time unknown|After final chapter)$/.test(field));
    if(when<1)return null;
    return {name:fields.slice(0,when).join(' · '),time:fields[when],note:fields.slice(when+1).join(' · ')};
  }
  function formatCards() {
    if (!output.closest('.panel')?.querySelector('[data-view="chapters"].active')) return;
    for(const table of output.querySelectorAll('.tablewrap table')){
      const headers=Array.from(table.tHead?.rows[0]?.cells||[]);
      const column=headers.findIndex(cell=>cell.textContent.trim()==='Event unlocked');
      if(column<0)continue;
      headers[column].classList.add('chapter-unlock-column');
      for (const row of table.tBodies[0]?.rows||[]) {
        const cells = Array.from(row.cells);
        const unlocks = cells[column];
        if (!unlocks) continue;
        // Retain existing mobile date formatting only on the initial table render.
        if (unlocks.classList.contains('chapter-unlock-column')) continue;
        if(mobile.matches)for (const cell of cells.slice(-4,-2)) {
          const parts = stamp.exec(cell.textContent);
          if (parts) cell.replaceChildren(span('chapter-date', parts[1]), ' ', span('chapter-clock', parts[2]));
        }
        unlocks.classList.add('chapter-unlock-column');
        if(unlocks.childElementCount || !unlocks.textContent.trim() || unlocks.textContent.trim()==='—')continue;
        const lines=unlocks.textContent.split('\n');
        const fragment=document.createDocumentFragment();
        lines.forEach((line,index)=>{
          if(index)fragment.append('\n');
          const entry=span('chapter-unlock-entry','');
          const parts=splitUnlock(line);
          if(!parts)entry.append(span('chapter-unlock-name',line));
          else {
            entry.append(span('chapter-unlock-name',parts.name),
              span('chapter-unlock-separator',' · '),span('chapter-unlock-time',parts.time));
            if(parts.note)entry.append(span('chapter-unlock-separator',' · '),
              span('chapter-unlock-note',parts.note));
          }
          fragment.append(entry);
        });
        unlocks.replaceChildren(fragment);
      }
    }
  }
  new MutationObserver(formatCards).observe(output,{childList:true});
  formatCards();
})();


/* Shared header layout, based on Heroic Anthem. Preserve each page's artwork. */
(()=>{
"use strict";
const header=document.querySelector("body > header");
const version=header?.querySelector("#siteVersion");
const inside=header?.querySelector(".inside");
const theme=header?.querySelector("#theme,#themeToggle");
const host=theme?.parentElement;
if(!version||!inside||!host)return;
header.classList.add("rok-unified-banner");
host.classList.add("theme-control","rok-banner-controls");
let credit=host.querySelector(":scope > .white-muted");
if(!credit){credit=document.createElement("div");credit.className="white-muted";host.prepend(credit)}
// Keep one information box, using the original version node (including release metadata).
for(const el of host.querySelectorAll(":scope > small"))if(/^Made by /i.test(el.textContent.trim()))el.remove();
const label=document.createElement("div");label.className="rok-banner-time-label";label.textContent="All dates & times in UTC";
credit.replaceChildren(label,version);
credit.classList.add("rok-banner-meta");
const style=document.createElement("style");style.id="rokHeaderBuildInfoStyle";
style.textContent=`
@media screen{
 body>header.rok-unified-banner{position:relative;box-sizing:border-box;min-height:clamp(170px,14.453125vw,240px);display:flex;align-items:center;padding:22px 28px;color:#fff;border-bottom:4px solid #bca26b}
 body>header.rok-unified-banner>.inside{position:relative;width:100%;max-width:1428px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
 body>header.rok-unified-banner>.inside>div:first-child{min-width:0;flex:1 1 420px}
 body>header.rok-unified-banner .rok-header-home{display:block;width:fit-content;max-width:100%;margin:0 0 8px;padding:0}
 body>header.rok-unified-banner .rok-header-home :is(.rok-header-logo,.rok-brand-logo){display:block;width:min(340px,100%);height:auto;object-fit:contain}
 body>header.rok-unified-banner .rok-header-home .rok-brand-heading{margin:0}
 body>header.rok-unified-banner .inside>div:first-child>h1{font-size:clamp(24px,2.1vw,32px);font-weight:750;line-height:1.2;letter-spacing:-.7px;color:#fff;margin:5px 0 7px;text-shadow:0 2px 6px #050b16}
 body>header.rok-unified-banner .inside>div:first-child>.white-muted{font-size:13px;line-height:1.5;margin:0}
 body>header.rok-unified-banner .rok-banner-controls{flex:0 1 auto;min-width:0;display:grid!important;grid-template-columns:minmax(0,1fr) max-content;align-items:center;gap:6px 12px;width:auto;margin-left:auto}
 body>header.rok-unified-banner .rok-banner-meta{grid-column:1;grid-row:1/3;display:block;max-width:300px;min-width:0;padding:8px 11px;margin:0;border:1px solid rgba(255,255,255,.42);border-radius:8px;background:rgba(7,14,26,.86);color:#fff!important;font-size:13px;font-weight:650;line-height:1.55;text-shadow:none!important;box-shadow:0 3px 12px rgba(0,0,0,.38);backdrop-filter:blur(4px)}
 body>header.rok-unified-banner .rok-banner-meta>#siteVersion{display:block;margin:5px 0 0;padding-top:5px;border-top:1px solid rgba(255,255,255,.24);font-size:12px;line-height:1.4;font-weight:650;letter-spacing:0;white-space:normal;overflow-wrap:anywhere;color:#f1f5ff!important;text-shadow:none!important}
 body>header.rok-unified-banner .rok-banner-controls>:is(#theme,#themeToggle,#utcLocalToggle){grid-column:2;min-width:110px;min-height:36px;font-size:12px;white-space:nowrap;justify-content:center;margin:0;background:#263b57;color:#fff;border:1px solid #7893b3}
 body>header.rok-unified-banner .rok-banner-controls>:is(#theme,#themeToggle){grid-row:1}
 body>header.rok-unified-banner .rok-banner-controls>#utcLocalToggle{grid-row:2}
}
@media screen and (max-width:760px){
 body>header.rok-unified-banner{min-height:0;padding:15px 14px}
 body>header.rok-unified-banner>.inside{gap:12px;align-items:flex-start}
 body>header.rok-unified-banner>.inside>div:first-child{flex-basis:100%}
 body>header.rok-unified-banner .rok-header-home :is(.rok-header-logo,.rok-brand-logo){max-width:240px}
 body>header.rok-unified-banner .inside>div:first-child>h1{font-size:clamp(21px,5.5vw,27px);overflow-wrap:anywhere}
 body>header.rok-unified-banner .rok-banner-controls{flex:1 1 100%;width:100%;margin:0}
 body>header.rok-unified-banner .rok-banner-meta{max-width:100%;padding:7px 9px;font-size:12px}
}
@media print{body>header.rok-unified-banner #siteVersion{display:none!important}}
`;
document.head.append(style);
})();

/* UTC/local display toggle for visible date and time text. Source times remain UTC. */
(()=>{
"use strict";
const themeButton=document.getElementById("theme")||document.getElementById("themeToggle");
if(!themeButton||document.getElementById("utcLocalToggle"))return;
const host=themeButton.parentElement;
host.classList.add("time-control-host");
const button=document.createElement("button");
button.id="utcLocalToggle";
button.type="button";
button.className="no-print";
button.setAttribute("aria-label","Switch displayed times between UTC and local time");
themeButton.insertAdjacentElement("afterend",button);
const storageKey="rok-timeline-display-timezone";
let mode="utc";
try{mode=localStorage.getItem(storageKey)==="local"?"local":"utc"}catch{}
const original=new WeakMap(),rendered=new WeakMap();
const months={jan:0,feb:1,mar:2,apr:3,may:4,jun:5,jul:6,aug:7,sep:8,oct:9,nov:10,dec:11};
const pad=n=>String(n).padStart(2,"0");
function localParts(ms){const d=new Date(ms);return {y:d.getFullYear(),m:d.getMonth()+1,d:d.getDate(),h:d.getHours(),min:d.getMinutes(),s:d.getSeconds()}}
function localIso(ms,seconds=true){const p=localParts(ms);return p.y+"-"+pad(p.m)+"-"+pad(p.d)+" "+pad(p.h)+":"+pad(p.min)+(seconds?":"+pad(p.s):"")+" Local"}
function localShort(ms,seconds=true){const d=new Date(ms),date=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric"}).format(d);return date+" "+pad(d.getHours())+":"+pad(d.getMinutes())+(seconds?":"+pad(d.getSeconds()):"")+" Local"}
function parseShort(day,month,year,hour,minute,second){const m=months[String(month).slice(0,3).toLowerCase()];return m===undefined?NaN:Date.UTC(+year,m,+day,+hour,+minute,+(second||0))}
function associatedDate(node){
 const day=node.parentElement?.closest(".day");
 const calendarDay=Number(day?.dataset.calendarDay);
 if(Number.isFinite(calendarDay))return calendarDay;
 const row=node.parentElement?.closest("tr");
 const stage=node.parentElement?.closest(".pre-event-stage");
 const text=day?.querySelector(".date")?.textContent||row?.textContent||stage?.textContent||"";
 let m=text.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
 if(m)return Date.UTC(+m[1],+m[2]-1,+m[3]);
 m=text.match(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\b/i);
 return m?Date.UTC(+m[3],months[m[2].toLowerCase()],+m[1]):NaN;
}
function convert(text,node){
 let out=text;
 out=out.replace(/\b(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d{1,3})?\s*(UTC|Z)\b/gi,(_,y,mo,d,h,mi,s)=>localIso(Date.UTC(+y,+mo-1,+d,+h,+mi,+(s||0)),Boolean(s)));
 out=out.replace(/\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})\s+(\d{2}):(\d{2})(?::(\d{2}))?(?:\s+UTC)?\b/gi,(_,d,mo,y,h,mi,s)=>localShort(parseShort(d,mo,y,h,mi,s),Boolean(s)));
 out=out.replace(/\b(\d{2}):(\d{2})(?::(\d{2}))?\s*UTC\b/g,(_,h,mi,s)=>{
   const base=associatedDate(node);if(!Number.isFinite(base))return _;
   const p=localParts(base+((+h*60+ +mi)*60000)+ +(s||0)*1000);
   return pad(p.h)+":"+pad(p.min)+(s?":"+pad(p.s):"")+" Local";
 });
 if(mode==="local"&&node.parentElement?.closest(".date")){
   const dateNode=node.parentElement.closest(".date");
   const day=Number(dateNode.closest(".day")?.dataset.calendarDay);
   out=out.replace(/\b(\d{4})-(\d{2})-(\d{2})\b/g,(_,y,mo,d)=>{
     const p=localParts(Date.UTC(+y,+mo-1,+d));return p.y+"-"+pad(p.m)+"-"+pad(p.d);
   });
   if(Number.isFinite(day)&&/^\s*\d{1,2}\s+[A-Za-z]{3}(?:\s+\d{4})?\s*$/.test(out)){
     const hasYear=/\b\d{4}\b/.test(out);
     out=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",...(hasYear?{year:"numeric"}:{})}).format(new Date(day));
   }
 }
 out=out.replace(/\b(Start|End) UTC\b/g,"$1 Local").replace(/\bUTC date & time\b/g,"Local date & time");
 out=out.replace(/All dates & times in UTC/g,"All dates & times in Local Time").replace(/All dates and times use UTC/g,"All dates and times use Local Time");
 return out;
}
function updateLabel(){
 const local=mode==="local";
 button.textContent=local?"Local Time":"UTC Time";
 button.setAttribute("aria-pressed",String(local));
 button.title=local?"Switch displayed times to UTC":"Switch displayed times to your device's local time";
}
function visit(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
   if(node.parentElement?.closest("script,style,textarea,input,select,#utcLocalToggle,#theme,#themeToggle,#ingameMarker,.ingame-marker"))continue;
   if(!original.has(node))original.set(node,node.nodeValue);
   const base=original.get(node);
   const next=mode==="local"?convert(base,node):base;
   if(node.nodeValue!==next){rendered.set(node,next);node.nodeValue=next}
   else rendered.set(node,next);
 }
}
button.addEventListener("click",()=>{
 mode=mode==="utc"?"local":"utc";
 try{localStorage.setItem(storageKey,mode)}catch{}
 updateLabel();visit(document.body);
});
updateLabel();
visit(document.body);
const observer=new MutationObserver(records=>{
 for(const record of records){
   if(record.type==="characterData"){
     if(rendered.get(record.target)===record.target.nodeValue)continue;
     original.set(record.target,record.target.nodeValue);
     const node=record.target,parent=node.parentElement;
     if(parent?.closest("script,style,textarea,input,select,#utcLocalToggle,#theme,#themeToggle,#ingameMarker,.ingame-marker"))continue;
     const next=mode==="local"?convert(record.target.nodeValue,node):record.target.nodeValue;
     if(next!==record.target.nodeValue){rendered.set(record.target,next);record.target.nodeValue=next}else rendered.set(record.target,next);
   }else for(const added of record.addedNodes)if(added.nodeType===Node.ELEMENT_NODE)visit(added);else if(added.nodeType===Node.TEXT_NODE){
     const node=added;if(node.parentElement?.closest("script,style,textarea,input,select,#utcLocalToggle,#theme,#themeToggle,#ingameMarker,.ingame-marker"))continue;
     original.set(node,node.nodeValue);const next=mode==="local"?convert(node.nodeValue,node):node.nodeValue;
     if(next!==node.nodeValue){rendered.set(node,next);node.nodeValue=next}else rendered.set(node,next);
   }
 }
});
observer.observe(document.body,{subtree:true,childList:true,characterData:true});
})();


/* Optional calendar-only filter: hide completed UTC day cells without changing event data. */
(()=>{
"use strict";
const allWeeks=document.getElementById("allWeeks");
const output=document.getElementById("output");
const weeknav=document.getElementById("weeknav");
if(!allWeeks||!output||!weeknav||document.getElementById("hidePastDays"))return;
const button=document.createElement("button");
button.id="hidePastDays";
button.type="button";
button.className="no-print";
button.setAttribute("aria-controls","output");
button.setAttribute("aria-pressed","false");
button.textContent="Hide Past Days";
button.title="Hide calendar days that have fully elapsed (UTC)";
allWeeks.insertAdjacentElement("afterend",button);
const notice=document.createElement("p");
notice.className="muted no-print";
notice.id="pastDaysNotice";
notice.hidden=true;
notice.setAttribute("role","status");
output.before(notice);
const style=document.createElement("style");
style.id="hidePastDaysStyle";
style.textContent=String.raw`
#hidePastDays{white-space:nowrap}
#hidePastDays[aria-pressed=true]{background:var(--blue,#3569b3);border-color:#477fcb;color:#fff}
#pastDaysNotice{padding:10px 0;margin:0}
#pastDaysNotice[hidden]{display:none!important}
@media screen{
 #output .calendar-scroll[data-hide-past-days=true] .week[data-past-week=true],
 #output .calendar-scroll[data-hide-past-days=true] .day[data-past-day=true],
 #output .calendar-scroll[data-hide-past-days=true][data-no-remaining-days=true]{display:none!important}
}
@media screen and (min-width:761px){
 /* Only the desktop grid has fixed weekday columns. */
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(1){grid-column:1}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(2){grid-column:2}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(3){grid-column:3}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(4){grid-column:4}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(5){grid-column:5}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(6){grid-column:6}
 #output .calendar-scroll[data-hide-past-days=true] .week>.day:nth-child(7){grid-column:7}
}
@media print{#hidePastDays,#pastDaysNotice{display:none!important}}
`;
document.head.append(style);
const DAY=86400000;
let enabled=false;
function refresh(now=Date.now()){
 const calendar=output.querySelector(".calendar-scroll");
 if(!calendar){notice.hidden=true;return;}
 const today=Math.floor(now/DAY)*DAY;
 calendar.dataset.hidePastDays=String(enabled);
 let remaining=0;
 for(const week of calendar.querySelectorAll(".week")){
   const cells=[...week.querySelectorAll(".day[data-calendar-day]")];
   let visible=0;
   for(const cell of cells){
     const ms=Number(cell.dataset.calendarDay);
     const past=Number.isFinite(ms)&&ms<today;
     cell.dataset.pastDay=String(past);
     if(!past)visible++;
   }
   week.dataset.pastWeek=String(cells.length>0&&visible===0);
   remaining+=visible;
 }
 calendar.dataset.noRemainingDays=String(remaining===0);
 notice.hidden=!enabled||remaining!==0;
 if(!notice.hidden)notice.textContent="No remaining days in this calendar view. Select Current Week, All Weeks, or Show Past Days.";
}
button.addEventListener("click",()=>{
 enabled=!enabled;
 button.textContent=enabled?"Show Past Days":"Hide Past Days";
 button.setAttribute("aria-pressed",String(enabled));
 button.classList.toggle("active",enabled);
 button.title=enabled?"Show all calendar days again":"Hide calendar days that have fully elapsed (UTC)";
 refresh();
});
// Reapply after native renders, including tab/week/filter changes, without
// touching timeline calculations, share URLs, ICS, or Discord data.
new MutationObserver(()=>refresh()).observe(output,{childList:true});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
window.addEventListener("pageshow",()=>refresh());
setInterval(()=>{if(enabled)refresh()},30000);
refresh();
})();


/* Shared modal scroll lock */
(()=>{
"use strict";
const root=document.documentElement;
if(document.getElementById("rokModalScrollLockStyle"))return;
const style=document.createElement("style");
style.id="rokModalScrollLockStyle";
style.textContent=String.raw`
/* Keep the scrollbar space reserved so opening a dialog does not shift the page. */
@media screen{
 html{scrollbar-gutter:stable}
 html.rok-modal-scroll-locked{overflow:hidden!important;overscroll-behavior:none}
 html.rok-modal-scroll-locked body{overscroll-behavior:none}
 dialog[open]{overscroll-behavior:contain}
 /* Apply immediately, with the class above also covering older browsers. */
 @supports selector(html:has(dialog[open])){
   html:has(dialog[open]){overflow:hidden!important;overscroll-behavior:none}
   html:has(dialog[open]) body{overscroll-behavior:none}
 }
}
`;
document.head.append(style);
function sync(){
 const open=!!document.querySelector("dialog[open]");
 root.classList.toggle("rok-modal-scroll-locked",open);
}
// Observe dynamically created dialogs as well as native showModal(), close(),
// Escape and nested dialogs. Keep the lock until the last dialog is closed.
const observer=new MutationObserver(records=>{
 if(records.some(record=>record.type==="attributes"?record.target.tagName==="DIALOG":
   [...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&(node.matches("dialog")||node.querySelector("dialog")))))sync();
});
observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["open"]});
document.addEventListener("close",sync,true);
window.addEventListener("pageshow",sync);
sync();
})();


/* Stable timeline toolbar positions */
(()=>{
"use strict";
const output=document.getElementById("output"),panel=output?.closest(".panel");
const toolbar=panel?.querySelector(":scope > .toolbar"),filters=panel?.querySelector(":scope > .filters"),exports=toolbar?.querySelector(".exports");
if(!panel||!filters||!exports||!toolbar.querySelector(".tabs")||!filters.querySelector("#category"))return;
if(panel.classList.contains("rok-stable-toolbar"))return;
panel.classList.add("rok-stable-toolbar");
// The conditional marker must not reflow the persistent export buttons.
// Preserve the original element, ID, visibility and click handlers.
const marker=exports.querySelector("#ingameMarker");
if(marker)filters.append(marker);
const style=document.createElement("style");
style.id="rokStableToolbarStyle";
style.textContent="@media screen{\n /* Always use two independent rows; optional Full PDF cannot cause the\n    entire export group to jump down when a different tab is selected. */\n .panel.rok-stable-toolbar>.toolbar{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;align-items:start;justify-items:stretch}\n .panel.rok-stable-toolbar>.toolbar>.tabs{grid-row:1;min-width:0;max-width:100%;justify-content:flex-start}\n .panel.rok-stable-toolbar>.toolbar>.exports{grid-row:2;display:grid;grid-template-columns:78px 50px 94px 48px 112px 128px 146px;grid-template-rows:minmax(38px,auto);gap:6px;justify-content:end;align-items:stretch;justify-self:end;width:auto;max-width:100%;min-width:0;margin:0}\n .panel.rok-stable-toolbar>.toolbar>.exports>button{grid-row:1;box-sizing:border-box;min-width:0;width:100%;min-height:38px;white-space:nowrap;padding-inline:8px}\n .panel.rok-stable-toolbar>.toolbar>.exports>#png{grid-column:2}\n .panel.rok-stable-toolbar>.toolbar>.exports>:is(#pdf,#print){grid-column:3}\n .panel.rok-stable-toolbar>.toolbar>.exports>#csv{grid-column:4}\n .panel.rok-stable-toolbar>.toolbar>.exports>:is(#share,#shareTimeline){grid-column:5}\n .panel.rok-stable-toolbar>.toolbar>.exports>#discordOverview{grid-column:6}\n .panel.rok-stable-toolbar>.toolbar>.exports>#calendarIcsExport{grid-column:7}\n .panel.rok-stable-toolbar>.toolbar>.exports>.rok-full-pdf{grid-column:1}\n .panel.rok-stable-toolbar>.toolbar>.exports>button[hidden]{display:none!important}\n .panel.rok-stable-toolbar>.filters{display:grid;grid-template-columns:144px minmax(0,180px) 96px minmax(0,1fr) max-content max-content;gap:8px;align-items:center}\n .panel.rok-stable-toolbar>.filters>#category{grid-column:1;grid-row:1;width:100%;min-width:0;box-sizing:border-box}\n .panel.rok-stable-toolbar>.filters>#search{grid-column:2;grid-row:1;width:100%;min-width:0;box-sizing:border-box;order:0}\n .panel.rok-stable-toolbar>.filters>#count{grid-column:3;grid-row:1;margin:0;white-space:nowrap;font-variant-numeric:tabular-nums}\n .panel.rok-stable-toolbar>.filters>#ingameMarker{grid-column:5;grid-row:1;justify-self:end;white-space:nowrap}\n .panel.rok-stable-toolbar>.filters>#marchTools{grid-column:6;grid-row:1;justify-self:end;margin:0}\n .panel.rok-stable-toolbar>#weeknav:not([hidden]){justify-content:flex-start}\n .panel.rok-stable-toolbar>#weeknav>#weekLabel{width:180px;min-width:180px;flex:none;box-sizing:border-box}\n .panel.rok-stable-toolbar>#weeknav>#hidePastDays{min-width:124px}\n @media(max-width:760px){\n  .panel.rok-stable-toolbar>.toolbar>.tabs{width:100%;margin:0}\n  .panel.rok-stable-toolbar>.toolbar>.exports{width:100%;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:repeat(2,minmax(44px,auto));justify-self:stretch}\n  .panel.rok-stable-toolbar>.toolbar>.exports>button{min-height:44px;white-space:normal;overflow-wrap:anywhere}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#png{grid-column:1;grid-row:1}\n  .panel.rok-stable-toolbar>.toolbar>.exports>:is(#pdf,#print){grid-column:2;grid-row:1}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#csv{grid-column:3;grid-row:1}\n  .panel.rok-stable-toolbar>.toolbar>.exports>:is(#share,#shareTimeline){grid-column:1;grid-row:2}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#discordOverview{grid-column:2;grid-row:2}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#calendarIcsExport{grid-column:3;grid-row:2}\n  .panel.rok-stable-toolbar>.toolbar>.exports>.rok-full-pdf{grid-column:1;grid-row:3}\n  .panel.rok-stable-toolbar>.toolbar>.exports:has(.rok-full-pdf){grid-template-rows:repeat(3,minmax(44px,auto))}\n  .panel.rok-stable-toolbar>.filters{grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px 8px;align-items:center}\n  .panel.rok-stable-toolbar>.filters>#category{grid-column:1/3;grid-row:1;min-height:44px}\n  .panel.rok-stable-toolbar>.filters>#count{grid-column:3;grid-row:1;justify-self:end}\n  .panel.rok-stable-toolbar>.filters>#search{grid-column:1/-1;grid-row:2;min-height:44px}\n  .panel.rok-stable-toolbar>.filters>#ingameMarker{grid-column:1/3;grid-row:3;justify-self:start;max-width:100%;white-space:normal}\n  .panel.rok-stable-toolbar>.filters>#marchTools{grid-column:3;grid-row:3;justify-self:end}\n  .panel.rok-stable-toolbar>#weeknav>#weekLabel{width:auto;min-width:125px!important;flex:1 1 125px}\n }\n @media(max-width:480px){\n  .panel.rok-stable-toolbar>.toolbar>.exports{grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(3,minmax(44px,auto))}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#csv{grid-column:1;grid-row:2}\n  .panel.rok-stable-toolbar>.toolbar>.exports>:is(#share,#shareTimeline){grid-column:2;grid-row:2}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#discordOverview{grid-column:1;grid-row:3}\n  .panel.rok-stable-toolbar>.toolbar>.exports>#calendarIcsExport{grid-column:2;grid-row:3}\n  .panel.rok-stable-toolbar>.toolbar>.exports>.rok-full-pdf{grid-column:1;grid-row:4}\n  .panel.rok-stable-toolbar>.toolbar>.exports:has(.rok-full-pdf){grid-template-rows:repeat(4,minmax(44px,auto))}\n }\n}";
document.head.append(style);
// The deployment can add Full PDF after this shared script has initialized.
// Classify only that optional control; keep all existing button IDs and handlers.
function identifyFullPdf(){
 for(const button of exports.querySelectorAll("button")){
  const full=/^full\s+pdf$/i.test(button.textContent.trim());
  button.classList.toggle("rok-full-pdf",full);
 }
}
new MutationObserver(identifyFullPdf).observe(exports,{childList:true,subtree:true,characterData:true});
identifyFullPdf();
})();

/* Shared browser icon on every calculator and comparison page. */
(()=>{
 if(document.querySelector('link[rel="icon"]'))return;
 const icon=document.createElement("link");icon.rel="icon";icon.type="image/png";icon.sizes="128x128";icon.href="./assets/rok-timeline-icon.png";document.head.append(icon);
})();

/* Shared reward icon style on every Planner page. */
(()=>{
 if(document.getElementById("rokSharedIngameItemStyle"))return;
 const style=document.createElement("style");style.id="rokSharedIngameItemStyle";style.textContent="\n/* Compare uses section.slot for timeline and export cards. Exclude these from reward framing. \n   The original rarity art, currency glyphs, buffs and event artwork retain their identities. */\n:root{--rok-item-frame-top:#ffe77a;--rok-item-frame-left:#ffd34c;--rok-item-frame-right:#bd790c;--rok-item-frame-bottom:#a66a08;--rok-item-frame-base:#e6a51a;--rok-item-radius:8px;--rok-item-shadow:0 1px 5px #0004}\n.slot:not(section),.pg-chest-slot[data-item-bg],#preKvkRulesDialog .reward-icon:not(.missing-original){box-sizing:border-box;border-radius:var(--rok-item-radius);box-shadow:var(--rok-item-shadow);isolation:isolate;overflow:hidden}\n.slot:not(section)::after,.pg-chest-slot[data-item-bg]::after,#preKvkRulesDialog .reward-icon:not(.missing-original)::after{content:\"\";position:absolute;inset:0;box-sizing:border-box;border:2px solid var(--rok-item-frame-base);border-top-color:var(--rok-item-frame-top);border-left-color:var(--rok-item-frame-left);border-right-color:var(--rok-item-frame-right);border-bottom-color:var(--rok-item-frame-bottom);border-radius:var(--rok-item-radius);box-shadow:none;pointer-events:none;z-index:5}\n.pg-chest-slot[data-item-bg]{border:0;background:var(--soft,#202d40);border-radius:var(--rok-item-radius)}\n.pg-chest-slot[data-item-bg] .pg-chest-value,.slot:not(section) .value,#preKvkRulesDialog .rok-item-value{position:absolute;z-index:3;top:3px;left:0;right:0;width:100%;padding:2px 0;background:#0005;color:#fff;text-align:center;font-size:10px;font-weight:800;line-height:1;text-shadow:0 1px 2px #000,1px 0 #000,-1px 0 #000;white-space:nowrap;box-sizing:border-box;border-radius:0;-webkit-backdrop-filter:none;backdrop-filter:none;font-variant-numeric:tabular-nums}\n.pg-chest-slot[data-item-bg] .pg-chest-qty,.slot:not(section) .qty,#preKvkRulesDialog .rok-item-qty{position:absolute;z-index:3;right:4px;bottom:4px;color:#fff;font-size:13px;font-weight:800;line-height:1;text-shadow:0 1px 2px #000,1px 0 #000,-1px 0 #000;white-space:nowrap;font-variant-numeric:tabular-nums}\n#preKvkRulesDialog .reward-icon:not(.missing-original){width:56px;height:56px;flex:0 0 56px}\n#preKvkRulesDialog .training-item .reward-icon:not(.missing-original){flex:none}\n#preKvkRulesDialog .reward-sprite.item,#preKvkRulesDialog .training-item .training-original{inset:4px}\n#preKvkRulesDialog .training-item .training-original{width:calc(100% - 8px);height:calc(100% - 8px)}\n#preKvkRulesDialog .reward-pool>summary .reward-icon:not(.missing-original){width:34px;height:34px;flex:0 0 34px;border-radius:6px}\n#preKvkRulesDialog .reward-pool>summary .reward-icon:not(.missing-original)::after,.pg-chest-slot.pg-chest-mini[data-item-bg]::after{border-radius:6px}\n#preKvkRulesDialog .training-items{grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}\n#preKvkRulesDialog .encampment-items{grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}\n#preKvkRulesDialog .training-item-name{color:var(--ink,#e8eef8);font-size:11px;line-height:1.25;font-weight:650}\n.item-art[data-item-bg],.shop-detail-art[data-item-bg],.cart-line .cart-art[data-item-bg]{box-sizing:border-box;border:2px solid var(--rok-item-frame-base);border-top-color:var(--rok-item-frame-top);border-left-color:var(--rok-item-frame-left);border-right-color:var(--rok-item-frame-right);border-bottom-color:var(--rok-item-frame-bottom);border-radius:var(--rok-item-radius);box-shadow:var(--rok-item-shadow);padding:2px;background-image:url(\"./assets/past-glory-chest-sprites.png\");background-size:500% 400%;background-position:var(--item-bg-position);background-origin:padding-box;background-clip:padding-box;background-repeat:no-repeat;object-fit:contain}\n.shop-detail-art[data-item-bg]{padding:4px}\n.cart-line .cart-art[data-item-bg]{border-radius:6px;padding:1px}\n#combat .offer .item-art[data-item-bg],.offer .item-art[data-item-bg]{width:56px;height:56px;flex-basis:56px}\n.bundle-crystal-label .crystal-icon,.bundle-panel .crystal-icon,.overview .amount .crystal-icon,.tier-crystals .crystal-icon{background-image:url(\"./assets/img_icon_item_2043.webp\");background-position:center;background-size:contain;background-repeat:no-repeat}\n@media(max-width:760px){\n#preKvkRulesDialog .reward-icon:not(.missing-original){width:50px;height:50px;flex-basis:50px}\n#preKvkRulesDialog .training-item .reward-icon:not(.missing-original){flex:none}\n#preKvkRulesDialog .training-items,#preKvkRulesDialog .encampment-items{grid-template-columns:repeat(auto-fit,minmax(56px,1fr))}\n#combat .offer .item-art[data-item-bg],.offer .item-art[data-item-bg]{width:50px;height:50px;flex-basis:50px}\n.pg-chest-slot[data-item-bg] .pg-chest-value,.slot:not(section) .value,#preKvkRulesDialog .rok-item-value{font-size:9px}\n.pg-chest-slot[data-item-bg] .pg-chest-qty,.slot:not(section) .qty,#preKvkRulesDialog .rok-item-qty{font-size:12px}\n}\n@media(max-width:420px){#preKvkRulesDialog .reward-pool>summary .reward-icon:not(.missing-original){width:30px;height:30px;flex-basis:30px}}\n";document.head.append(style);
})();

 // Keep the home page credit consistent when a timeline changes its variant.
(()=>{
 const main=document.querySelector("main");
 if(!main||main.querySelector(".rok-site-credit"))return;
 const footer=main.querySelector(":scope > footer")||document.createElement("footer");
 const credit=document.createElement("div");
 credit.className="rok-site-credit";
 credit.innerHTML="<strong>RoK Timeline Planer</strong> · Made by <strong>Vinc69cmAløT#1689</strong>";
 const style=document.createElement("style");
 style.textContent=`
 main>footer.rok-site-footer{margin:35px 0;padding:0;text-align:center;overflow-wrap:anywhere}
 .rok-site-credit{color:#f3d398;font-size:16px;line-height:1.6;font-weight:600}
 .rok-site-credit strong{font-weight:750}
 :root[data-theme=light] .rok-site-credit{color:#79521b}
 .rok-footer-note{font-size:12px;line-height:1.5;color:var(--muted);font-weight:400;margin-bottom:8px}
 `;
 document.head.append(style);
 footer.classList.add("rok-site-footer");
 function render(){
  if(footer.contains(credit))return;
  const details=footer.textContent.split("·").map(part=>part.trim())
    .filter(part=>part&&part!=="RoK Timeline Planer"&&part!=="Made by Vinc69cmAløT#1689");
  footer.replaceChildren();
  if(details.length){
   const note=document.createElement("div");
   note.className="rok-footer-note";
   note.textContent=details.join(" · ");
   footer.append(note);
  }
  footer.append(credit);
 }
 render();
 main.append(footer);
 if(footer.id==="schemaFooter")new MutationObserver(render).observe(footer,{childList:true});
})();
