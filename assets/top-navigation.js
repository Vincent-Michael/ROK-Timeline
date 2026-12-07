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
