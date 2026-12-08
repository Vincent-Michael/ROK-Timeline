(()=>{"use strict";
const target=document.querySelector(".toolbar .tabs")?.closest(".toolbar")||document.querySelector("#comparisonPanel .toolbar")||document.querySelector(".tools");
if(!target)return;
target.classList.add("timeline-jump-target");
const b=document.createElement("button");b.id="jumpToTimelineControls";b.type="button";b.className="no-print";b.hidden=true;b.textContent="↑ Top";b.setAttribute("aria-label","Back to timeline buttons");b.title="Back to timeline buttons";
document.body.append(b);
function update(){b.hidden=target.getBoundingClientRect().bottom>=0;}
b.addEventListener("click",()=>{const control=target.querySelector('[data-view].active, [aria-selected="true"], button, a, input');if(control)control.focus({preventScroll:true});target.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});});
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
