/* Live countdowns below the timeline milestones. */
(()=>{"use strict";
function parseUtc(value){const m=String(value).trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*UTC$/i);return m?Date.parse(m[1]+"T"+m[2]+"Z"):NaN;}
function nextItem(items,now){return items.filter(x=>Number.isFinite(x.ms)&&x.ms>now).sort((a,b)=>a.ms-b.ms)[0]||null;}
function chapterWindows(chapters){return (Array.isArray(chapters)?chapters:[]).map(c=>({name:String(c.name||c.EnglishTitle||"").trim(),start:c.start,ms:c.end,chapter:c})).filter(c=>c.name&&Number.isFinite(c.start)&&Number.isFinite(c.ms)&&c.ms>c.start).sort((a,b)=>a.start-b.start);}
function currentChapter(items,now){return items.find(c=>c.start<=now&&now<c.ms)||null;}
function countdown(ms){const s=Math.max(0,Math.ceil(ms/1000)),pad=n=>String(n).padStart(2,"0");return `${Math.floor(s/86400)}d ${pad(Math.floor(s/3600)%24)}h ${pad(Math.floor(s/60)%60)}m ${pad(s%60)}s`;}
const grid=document.getElementById("metrics"),pre=document.getElementById("preEventStages");
if(!grid||!pre)return;
const timers=document.createElement("section");
timers.id="timelineCountdowns";
timers.className="metrics no-print";
timers.setAttribute("aria-label","Live KvK countdowns");
grid.after(timers);
const style=document.createElement("style");
style.textContent=`
#timelineCountdowns{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:10px 0 14px}
#timelineCountdowns[hidden]{display:none!important}
@media(min-width:761px){
 #timelineCountdowns>.ruins-countdown{grid-area:1/3}
 #timelineCountdowns>.altars-countdown{grid-area:1/4}
}
@media(max-width:760px){#timelineCountdowns{grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}}
#timelineCountdowns>.live-next-timer[hidden]{display:none!important}
#timelineCountdowns>.live-next-timer{min-width:0;border-color:#ac8b4e;box-sizing:border-box}
#timelineCountdowns>button.live-next-timer{display:block;width:100%;margin:0;text-align:left;white-space:normal;cursor:pointer}
#timelineCountdowns>button.live-next-timer:focus-visible{outline:2px solid currentColor;outline-offset:2px}
@media(hover:hover){#timelineCountdowns>button.live-next-timer:hover{background:var(--soft)}}
#timelineCountdowns>.live-next-timer .muted{color:#ffda91;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#timelineCountdowns>.live-next-timer b{color:#ffda91;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:clamp(12px,1.5vw,20px)}
[data-theme="light"] #timelineCountdowns>.live-next-timer .muted,[data-theme="light"] #timelineCountdowns>.live-next-timer b{color:#89631f}
@media(max-width:700px){#timelineCountdowns>.live-next-timer b{font-size:clamp(11px,3vw,16px)}}
@media print{#timelineCountdowns>.live-next-timer{display:none!important}}
`;
document.head.append(style);
function card(prefix,open){
 const node=document.createElement(open?"button":"div"),label=document.createElement("div"),value=document.createElement("b");
 node.className="metric live-next-timer no-print";label.className="muted";node.append(label,value);
 const timer={node,label,value,prefix,item:null};
 if(open){
  node.type="button";
  node.setAttribute("aria-haspopup","dialog");
  node.addEventListener("click",()=>{if(timer.item)open(timer.item);});
 }
 return timer;
}
function openEvent(event){
 if(typeof showDetail==="function")showDetail(event);
 else if(typeof detail==="function")detail(event);
}
function openChapter(item){
 if(typeof chapterDetails==="function")chapterDetails(item.chapter);
 else if(typeof chapterEvent==="function")openEvent(chapterEvent(item.chapter));
}
const preCard=card("Next Pre-KvK"),mainCard=card("Next Event");
const chapterCard=card("Current Chapter",openChapter);
const ruinsCard=card("Next",openEvent),altarCard=card("Next",openEvent);
ruinsCard.node.classList.add("ruins-countdown");
altarCard.node.classList.add("altars-countdown");
const cards=[preCard,mainCard,ruinsCard,altarCard,chapterCard];
timers.append(...cards.map(c=>c.node));
let preItems=[],mainItems=[],chapterItems=[],ruinItems=[],altarItems=[];
let ruinsUnlock=Infinity,altarsUnlock=Infinity;
function setText(node,value){if(node.textContent!==value)node.textContent=value;}
function paint(c,items,now){
 const next=nextItem(items,now);
 c.item=next;
 c.node.hidden=!next;
 if(!next)return;
 const label=c.prefix+" · "+next.name;
 setText(c.label,label);c.label.title=label;
 if(c.node.tagName==="BUTTON")c.node.setAttribute("aria-label",label);
 setText(c.value,countdown(next.ms-now));
 c.node.title=label+" — "+new Date(next.ms).toISOString().replace("T"," ").replace(".000Z"," UTC");
}
function tick(){
 const now=Date.now();
 paint(preCard,preItems,now);
 paint(mainCard,mainItems,now);
 paint(ruinsCard,now>=ruinsUnlock?ruinItems:[],now);
 paint(altarCard,now>=altarsUnlock?altarItems:[],now);
 const seasonEnd=mainItems.find(x=>x.name==="KvK End")?.ms;
 const active=Number.isFinite(seasonEnd)&&now>=seasonEnd?null:currentChapter(chapterItems,now);
 paint(chapterCard,active?[active]:[],now);
 timers.hidden=cards.every(c=>c.node.hidden);
}
const observer=new MutationObserver(refresh);
function refresh(){
 observer.disconnect();
 try{
  preItems=[...pre.querySelectorAll(".pre-event-stage")].map(node=>({name:(node.querySelector("b")?.textContent||"").replace(/^\d+\.\s*/,""),ms:Date.parse((node.querySelector("span")?.title||"").split(" – ")[0])})).filter(x=>x.name&&Number.isFinite(x.ms));
  mainItems=preItems.length?[...grid.querySelectorAll(".metric:not(.live-next-timer)")].map(node=>({name:node.querySelector(".muted")?.textContent.trim()||"",ms:parseUtc(node.querySelector("b")?.textContent||"")})).filter(x=>x.name&&Number.isFinite(x.ms)):[];
  chapterItems=preItems.length&&typeof state!=="undefined"?chapterWindows(state?.chapters):[];
  const firstSteps=chapterItems.find(chapter=>chapter.name.toLowerCase()==="first steps");
  const siege=chapterItems.find(chapter=>chapter.name.toLowerCase()==="siege the land");
  ruinsUnlock=firstSteps?.ms??Infinity;
  altarsUnlock=siege?.ms??ruinsUnlock;
  const events=typeof state!=="undefined"&&Array.isArray(state?.events)?state.events:[];
  ruinItems=events.filter(e=>e.cat==="ruins"&&!e.dateOnly);
  altarItems=events.filter(e=>(e.cat==="altar"||e.cat==="altars")&&!e.dateOnly);
  tick();
 }finally{observer.observe(grid,{childList:true});observer.observe(pre,{childList:true});}
}
refresh();window.setInterval(tick,1000);window.addEventListener("pageshow",refresh);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
})();
