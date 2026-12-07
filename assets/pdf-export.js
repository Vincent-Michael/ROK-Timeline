/* RoK calendar PDF: direct A4 portrait download with selected theme, no system print driver. */
(() => {
"use strict";
const W=1200,H=1697,M=32,CW=(W-2*M-6*8)/7,SCALE=3;
const lightPalette={reg:["#26788f","#e8f4f7","Registration"],pre:["#436ba0","#edf3fb","Pre-KvK"],chapter:["#5e677c","#eef1f5","Chapter"],pass:["#b64747","#fbecec","Pass"],ruin:["#287950","#e7f4ec","Ancient Ruins"],ruins:["#287950","#e7f4ec","Ancient Ruins"],altar:["#7756ad","#f0eafa","Altar"],altars:["#7756ad","#f0eafa","Altar"],holy:["#9d4c83","#f8eaf3","Holy site"],site:["#9d4c83","#f8eaf3","Holy site"],bundle:["#8b51a0","#f4eaf8","Bundle"],karuak:["#a57926","#fcf3dd","Karuak Trial"],other:["#477381","#eaf3f5","Other"],runtime:["#477381","#eaf3f5","Other"]};
const aliases={registration:"reg",prekvk:"pre","holy-site":"holy",holysite:"holy",holy_site:"holy",gve:"karuak",trial:"karuak",civitas:"holy",tide:"other"};
const darkColors={reg:["#94d4e5","#203b4b"],pre:["#a8c9f3","#24384f"],chapter:["#c2d0e4","#293344"],pass:["#ffaaaa","#482b32"],ruin:["#9fe0b8","#203d30"],ruins:["#9fe0b8","#203d30"],altar:["#d0baff","#352a4c"],altars:["#d0baff","#352a4c"],holy:["#efb7d9","#452c42"],site:["#efb7d9","#452c42"],bundle:["#dfbbef","#3c2c48"],karuak:["#f5d384","#46391e"],other:["#b5d7e3","#253c47"],runtime:["#b5d7e3","#253c47"]};
let palette=lightPalette,ink,muted,line,navy,gold,pageBg,metricBg,dateBg,weekdayInk,emptyBg,emptyInk;
function setTheme(dark){
 palette=Object.fromEntries(Object.entries(lightPalette).map(([k,v])=>[k,dark?[...darkColors[k],v[2]]:v]));
 ink=dark?"#eef3fb":"#172842"; muted=dark?"#b7c8dc":"#53657b"; line=dark?"#3b4c63":"#dce4ef";
 navy=dark?"#172a43":"#172c48"; gold=dark?"#f3d398":"#e2bb70";
 pageBg=dark?"#0e1623":"#ffffff"; metricBg=dark?"#1b2a3d":"#f1f5fa";
 dateBg=dark?"#453a6e":"#e8eef7"; weekdayInk=dark?"#dfd5fa":"#526989";
 emptyBg=dark?"#182331":"#f7f9fc"; emptyInk=dark?"#7d90aa":"#a3afbf";
}
setTheme(false);
const clean=s=>String(s??"").replace(/\s+/g," ").trim();
function ownText(n){return clean([...n.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join(" "));}
function category(n){for(const k of n.classList){if(palette[k])return k;if(aliases[k])return aliases[k];}return "other";}
function readCalendar(){
 const output=document.getElementById("output"), root=output?.querySelector(".calendar-scroll");
 if(!root)return null;
 const weeks=[...root.querySelectorAll(".week")].map(w=>[...w.querySelectorAll(":scope > .day")].map(d=>{
  const date=d.querySelector(".date"),parts=[...date.children].filter(x=>!x.classList.contains("chapter-ended-label")).map(x=>clean(x.textContent));
  return {date:parts[0]||ownText(date),day:parts[1]||"",events:[...d.querySelectorAll(".event")].map(n=>({name:ownText(n)||clean(n.querySelector("strong")?.textContent)||clean(n.textContent),time:clean(n.querySelector("small")?.textContent),cat:category(n)}))};
 })).filter(w=>w.length===7);
 if(!weeks.length)return null;
 const title=clean(document.querySelector("#pageTitle,h1")?.textContent)||"RoK Timeline";
 const header=document.querySelector("body > header"),sub=clean(header?.querySelector("#variantLabel,#schemaSubtitle,#storySubtitle,#modeLabel,.white-muted")?.textContent);
 const mode=sub&&!/Made by|All dates|RoK Timeline Planer/i.test(sub)?sub:clean(document.querySelector("#schema option:checked,#mode option:checked")?.textContent);
 const metrics=[...document.querySelectorAll("#metrics .metric:not(.live-next-timer)")].filter(n=>!n.hidden&&n.getClientRects().length).map(n=>({label:clean(n.querySelector(".muted")?.textContent),value:clean(n.querySelector("b")?.textContent)})).filter(x=>x.label&&x.value);
 const banner=header?.querySelector(".kvk-server-banner img")||null;
 return {title,mode,weeks,metrics,banner,dark:document.documentElement.dataset.theme!=="light",beta:!!document.querySelector(".timeline-beta")};
}
function font(ctx,size,weight=500){ctx.font=weight+" "+size+"px Arial, sans-serif";}
function wrap(ctx,s,max){const lines=[];let current="";for(const word of clean(s).split(" ")){let chunk=word;while(ctx.measureText(chunk).width>max&&chunk.length>1){let i=1;while(i<chunk.length&&ctx.measureText(chunk.slice(0,i+1)).width<=max)i++;if(current){lines.push(current);current="";}lines.push(chunk.slice(0,i));chunk=chunk.slice(i);}const next=current?current+" "+chunk:chunk;if(current&&ctx.measureText(next).width>max){lines.push(current);current=chunk;}else current=next;}if(current)lines.push(current);return lines.length?lines:[""];}
function box(ctx,x,y,w,h,fill,stroke=null,r=7){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function txt(ctx,s,x,y,size,weight,color=ink,align="left"){font(ctx,size,weight);ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="top";ctx.fillText(String(s),x,y);}
function eventLayout(ctx,e){font(ctx,15,700);const rows=wrap(ctx,e.name,CW-18);font(ctx,12,600);const times=e.time?wrap(ctx,e.time,CW-18):[];return {...e,rows,times,h:Math.max(42,rows.length*17+times.length*14+12)};}
function weekLayout(ctx,w){const days=w.map(d=>({...d,events:d.events.map(e=>eventLayout(ctx,e))}));const heights=days.map(d=>Math.max(29,d.events.reduce((sum,e)=>sum+e.h+5,0)));return {days,heights,h:50+Math.max(...heights)+8};}
function pagination(weeks,firstTop,otherTop){const bottom=H-62,pages=[];let i=0;while(i<weeks.length){let used=pages.length?otherTop:firstTop,start=i;while(i<weeks.length&&used+weeks[i].h<=bottom){used+=weeks[i].h+12;i++;}if(i===start){/* An exceptionally busy week gets its own page, scaled as a unit. */i++;}pages.push(weeks.slice(start,i));}if(pages.length>1&&pages.at(-1).length===1&&pages.at(-2).length>=3){const last=pages.at(-1),prev=pages.at(-2),candidate=prev.at(-1);if(otherTop+candidate.h+12+last[0].h<=bottom){last.unshift(prev.pop());}}return pages;}
// Preserve the original 1024 x 148 artwork, without stretching or cropping.
const bannerHeight=data=>data.banner?Math.round((W-2*M)*148/1024):0;
const headerShift=(data,p)=>p===1&&data.banner?bannerHeight(data)+10:0;
function paintBanner(ctx,data){
 const img=data.banner,x=M,y=30,w=W-2*M,h=bannerHeight(data);
 if(!img||!h)return;
 box(ctx,x,y,w,h,navy,line,10);
 ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.clip();
 const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
 const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
 ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
 ctx.restore();
}
function heading(ctx,data,p,total){const shift=headerShift(data,p);
 if(shift)paintBanner(ctx,data);
 ctx.save();ctx.translate(0,shift);box(ctx,M,30,W-2*M,74,navy,null,10);txt(ctx,"RISE OF KINGDOMS  /  KVK TIMELINE",M+20,42,12,700,gold);font(ctx,26,700);const titleSize=ctx.measureText(data.title).width>W-2*M-350?22:26;txt(ctx,data.title,M+20,62,titleSize,700,"#fff");const right=W-M-20;txt(ctx,data.mode||"Weekly calendar",right,43,15,700,"#fff","right");txt(ctx,"All dates & times in UTC",right,65,13,500,"#c6d6e8","right");if(data.beta)txt(ctx,"BETA · In-game verification required",right,84,11,700,gold,"right");ctx.restore();txt(ctx,"Made by Vinc69cmAløT#1689",M,H-34,12,500,muted);txt(ctx,"PAGE "+p+" / "+total,W-M,H-34,12,700,muted,"right");}
function legendLayout(ctx,data,y,paint){const seen=new Set(data.weeks.flatMap(w=>w.flatMap(d=>d.events.map(e=>palette[e.cat]?.[2]||"Other"))));let x=M;const used=new Set;for(const [color,bg,label] of Object.values(palette)){if(!seen.has(label)||used.has(label))continue;used.add(label);font(ctx,13,600);const width=ctx.measureText(label).width+29;if(x+width>W-M){x=M;y+=29;}if(paint){box(ctx,x,y,width,23,bg,null,5);box(ctx,x+6,y+6,10,10,color,null,2);txt(ctx,label,x+20,y+4,13,600,ink);}x+=width+7;}return y+31;}
function metricsTop(ctx,data){return legendLayout(ctx,data,116+headerShift(data,1)+Math.ceil(data.metrics.length/3)*51+(data.metrics.length?7:0),false)+8;}
function summary(ctx,data){const cols=3,gap=8,w=(W-2*M-(cols-1)*gap)/cols;let y=116+headerShift(data,1);data.metrics.forEach((v,i)=>{const x=M+(i%cols)*(w+gap),yy=y+Math.floor(i/cols)*51;box(ctx,x,yy,w,45,metricBg,line,6);txt(ctx,v.label,x+10,yy+6,12,600,muted);font(ctx,16,700);const size=ctx.measureText(v.value).width>w-20?13:16;txt(ctx,v.value,x+10,yy+21,size,700,ink);});y+=Math.ceil(data.metrics.length/cols)*51+(data.metrics.length?7:0);legendLayout(ctx,data,y,true);}
function paintWeek(ctx,week,y,maxHeight){const ratio=Math.min(1,maxHeight/week.h);ctx.save();ctx.translate(M,y);ctx.scale(1,ratio);const weekdays=["MON","TUE","WED","THU","FRI","SAT","SUN"];week.days.forEach((d,i)=>{const x=i*(CW+8);box(ctx,x,0,CW,44,dateBg,null,6);txt(ctx,weekdays[i],x+7,5,11,700,weekdayInk);txt(ctx,d.day,x+CW-7,5,11,600,weekdayInk,"right");txt(ctx,d.date,x+7,21,15,700,ink);let yy=50;for(const e of d.events){const [color,bg]=palette[e.cat]||palette.other;box(ctx,x,yy,CW,e.h,bg,null,6);box(ctx,x,yy,4,e.h,color,null,2);e.rows.forEach((s,j)=>txt(ctx,s,x+9,yy+6+j*17,15,700,ink));e.times.forEach((s,j)=>txt(ctx,s,x+9,yy+7+e.rows.length*17+j*14,12,600,color));yy+=e.h+5;}if(!d.events.length){box(ctx,x,yy,CW,26,emptyBg,null,5);txt(ctx,"—",x+CW/2,yy+5,13,500,emptyInk,"center");}});ctx.restore();return week.h*ratio;}
function renderPages(data){setTheme(data.dark);const canvas=document.createElement("canvas");canvas.width=W*SCALE;canvas.height=H*SCALE;const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");ctx.setTransform(SCALE,0,0,SCALE,0,0);const weeks=data.weeks.map(w=>weekLayout(ctx,w)),firstTop=metricsTop(ctx,data),otherTop=121,pages=pagination(weeks,firstTop,otherTop),images=[];for(let i=0;i<pages.length;i++){ctx.fillStyle=pageBg;ctx.fillRect(0,0,W,H);heading(ctx,data,i+1,pages.length);if(i===0)summary(ctx,data);let y=i===0?firstTop:otherTop;for(const week of pages[i]){y+=paintWeek(ctx,week,y,H-62-y)+12;}const raw=atob(canvas.toDataURL("image/jpeg",.96).split(",")[1]);const bytes=new Uint8Array(raw.length);for(let n=0;n<raw.length;n++)bytes[n]=raw.charCodeAt(n);images.push({bytes,width:canvas.width,height:canvas.height});}return images;}
/* PDF 1.4 with one high-resolution JPEG per correctly oriented A4 MediaBox. */
function makePdf(images){const pageWidth=595.28,pageHeight=841.89;const enc=new TextEncoder(),chunks=[],offset=[0];let length=0;const push=v=>{const a=typeof v==="string"?enc.encode(v):v;chunks.push(a);length+=a.length;};const object=(id,body)=>{offset[id]=length;push(id+" 0 obj\n");push(body);push("\nendobj\n");};const stream=(id,dict,bytes)=>{offset[id]=length;push(id+" 0 obj\n<< "+dict+" /Length "+bytes.length+" >>\nstream\n");push(bytes);push("\nendstream\nendobj\n");};push("%PDF-1.4\n");object(1,"<< /Type /Catalog /Pages 2 0 R >>");object(2,"<< /Type /Pages /Count "+images.length+" /Kids ["+images.map((_,i)=>(3+3*i)+" 0 R").join(" ")+"] >>");images.forEach((im,i)=>{const p=3+3*i,img=p+1,content=p+2;object(p,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+pageWidth+" "+pageHeight+"] /Resources << /XObject << /Im0 "+img+" 0 R >> >> /Contents "+content+" 0 R >>");stream(img,"/Type /XObject /Subtype /Image /Width "+im.width+" /Height "+im.height+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode",im.bytes);stream(content,"",enc.encode("q\n"+pageWidth+" 0 0 "+pageHeight+" 0 0 cm\n/Im0 Do\nQ\n"));});const xref=length;push("xref\n0 "+offset.length+"\n0000000000 65535 f \n");for(let i=1;i<offset.length;i++)push(String(offset[i]).padStart(10,"0")+" 00000 n \n");push("trailer\n<< /Size "+offset.length+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF\n");return new Blob(chunks,{type:"application/pdf"});}
async function download(data,full=false){
 if(data.banner){try{await data.banner.decode();if(!data.banner.naturalWidth)throw Error("Invalid banner");}
 catch(error){console.warn("RoK PDF banner unavailable",error);data.banner=null;}}
 const blob=makePdf(renderPages(data)),url=URL.createObjectURL(blob),a=document.createElement("a");const slug=v=>v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"_");a.href=url;a.download=slug(data.title)+"_"+slug(data.mode||"Calendar")+(full?"_Full":"")+".pdf";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);}
const button=document.querySelector("#print,#pdf");if(!button)return;
const output=document.getElementById("output");if(!output)return;
// Every story uses one of two existing calendar state implementations.
// Keep the original table/filtered-week export; a full export temporarily renders
// all weeks in the same page, retaining custom settings and imported runtime data.
const weekControl=document.getElementById("allWeeks");
const fullButton=weekControl?document.createElement("button"):null;
if(fullButton){fullButton.id="fullCalendarPdf";fullButton.type="button";fullButton.textContent="Full PDF";fullButton.title="Download all calendar weeks with the current filters";button.after(fullButton);}
function calendarState(){
 if(typeof view==="string"&&typeof allWeeks==="boolean"&&typeof week==="number")return {
  get:()=>({view,allWeeks,week}),set:v=>{view=v.view;allWeeks=v.allWeeks;week=v.week;}
 };
 if(typeof state==="object"&&state&&typeof state.view==="string"&&typeof state.allWeeks==="boolean")return {
  get:()=>({view:state.view,allWeeks:state.allWeeks,week:state.week}),set:v=>{state.view=v.view;state.allWeeks=v.allWeeks;state.week=v.week;}
 };
 return null;
}
function label(){
 const calendar=!!output.querySelector(".calendar-scroll .week"),all=calendar&&weekControl?.classList.contains("active");
 button.textContent=calendar?"PDF":"PDF / Print";
 button.title=calendar?"Download displayed calendar PDF (A4 portrait)":"Print or save table as PDF";
 if(fullButton)fullButton.hidden=!!all;
}
async function fullCalendar(){
 const controller=calendarState();
 if(!controller||typeof render!=="function")throw Error("Calendar state unavailable");
 const previous=controller.get(),scrollX=window.scrollX,scrollY=window.scrollY;
 let data;
 try{
  controller.set({...previous,view:"calendar",allWeeks:true,week:0});render();
  data=readCalendar();
  if(!data)throw Error("Full calendar unavailable");
 }finally{
  controller.set(previous);render();window.scrollTo(scrollX,scrollY);
 }
 await download(data,true);
}
function report(error){console.error("RoK calendar PDF",error);alert("The calendar PDF could not be generated. Try a smaller calendar selection or use your browser's print function.");}
new MutationObserver(label).observe(output,{childList:true,subtree:true});label();
button.addEventListener("click",async event=>{const data=readCalendar();if(!data)return;event.preventDefault();event.stopImmediatePropagation();try{await download(data);}catch(error){report(error);}},true);
fullButton?.addEventListener("click",async()=>{try{await fullCalendar();}catch(error){report(error);}});
})();
