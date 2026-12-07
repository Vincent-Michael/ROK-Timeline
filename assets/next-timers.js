/* Live-only next milestone, current chapter and Pre-KvK countdowns. */
(()=>{"use strict";
function parseUtc(value){const m=String(value).trim().match(/^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}(?::\d{2})?)\s*UTC$/i);return m?Date.parse(m[1]+"T"+m[2]+"Z"):NaN;}
function nextItem(items,now){return items.filter(x=>Number.isFinite(x.ms)&&x.ms>now).sort((a,b)=>a.ms-b.ms)[0]||null;}
function chapterWindows(chapters){return (Array.isArray(chapters)?chapters:[]).map(c=>({name:String(c.name||c.EnglishTitle||"").trim(),start:c.start,ms:c.end})).filter(c=>c.name&&Number.isFinite(c.start)&&Number.isFinite(c.ms)&&c.ms>c.start).sort((a,b)=>a.start-b.start);}
function currentChapter(items,now){return items.find(c=>c.start<=now&&now<c.ms)||null;}
function countdown(ms){const s=Math.max(0,Math.ceil(ms/1000)),pad=n=>String(n).padStart(2,"0");return `${Math.floor(s/86400)}d ${pad(Math.floor(s/3600)%24)}h ${pad(Math.floor(s/60)%60)}m ${pad(s%60)}s`;}
const grid=document.getElementById("metrics"),pre=document.getElementById("preEventStages");
if(!grid||!pre)return;
const style=document.createElement("style");
style.textContent=`
#metrics>.live-next-timer[hidden]{display:none!important}
#metrics>.live-next-timer{min-width:0;border-color:#ac8b4e;box-sizing:border-box}
#metrics>.live-next-timer .muted{color:#ffda91;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#metrics>.live-next-timer b{color:#ffda91;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:clamp(12px,1.5vw,20px)}
[data-theme="light"] #metrics>.live-next-timer .muted,[data-theme="light"] #metrics>.live-next-timer b{color:#89631f}
@media(max-width:700px){#metrics>.live-next-timer b{font-size:clamp(11px,3vw,16px)}}
@media print{#metrics>.live-next-timer{display:none!important}}
`;
document.head.append(style);
function card(prefix){
 const node=document.createElement("div"),label=document.createElement("div"),value=document.createElement("b");
 node.className="metric live-next-timer no-print";label.className="muted";node.append(label,value);
 return {node,label,value,prefix};
}
const preCard=card("Next Pre-KvK"),mainCard=card("Next Event"),chapterCard=card("Current Chapter");
let preItems=[],mainItems=[],chapterItems=[];
function setText(node,value){if(node.textContent!==value)node.textContent=value;}
function paint(c,items,now){
 const next=nextItem(items,now);
 c.node.hidden=!next;
 if(!next)return;
 const label=c.prefix+" · "+next.name;
 setText(c.label,label);c.label.title=label;
 setText(c.value,countdown(next.ms-now));
 c.node.title=label+" — "+new Date(next.ms).toISOString().replace("T"," ").replace(".000Z"," UTC");
}
function tick(){const now=Date.now();paint(preCard,preItems,now);paint(mainCard,mainItems,now);const seasonEnd=mainItems.find(x=>x.name==="KvK End")?.ms;const active=Number.isFinite(seasonEnd)&&now>=seasonEnd?null:currentChapter(chapterItems,now);paint(chapterCard,active?[active]:[],now);}
const observer=new MutationObserver(refresh);
function refresh(){
 observer.disconnect();
 try{
  preItems=[...pre.querySelectorAll(".pre-event-stage")].map(node=>({name:(node.querySelector("b")?.textContent||"").replace(/^\d+\.\s*/,""),ms:Date.parse((node.querySelector("span")?.title||"").split(" – ")[0])})).filter(x=>x.name&&Number.isFinite(x.ms));
  mainItems=preItems.length?[...grid.querySelectorAll(".metric:not(.live-next-timer)")].map(node=>({name:node.querySelector(".muted")?.textContent.trim()||"",ms:parseUtc(node.querySelector("b")?.textContent||"")})).filter(x=>x.name&&Number.isFinite(x.ms)):[];
  chapterItems=preItems.length&&typeof state!=="undefined"?chapterWindows(state?.chapters):[];
  if(preCard.node.parentNode!==grid||mainCard.node.parentNode!==grid||chapterCard.node.parentNode!==grid)grid.prepend(preCard.node,mainCard.node,chapterCard.node);
  tick();
 }finally{observer.observe(grid,{childList:true});observer.observe(pre,{childList:true});}
}
refresh();window.setInterval(tick,1000);window.addEventListener("pageshow",refresh);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
})();
