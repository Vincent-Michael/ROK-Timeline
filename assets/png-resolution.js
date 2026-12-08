/* Native high-resolution Canvas rendering; logical layout stays unchanged. */
(function(){
"use strict";
function dimensions(width,height,mobile){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)throw Error("Invalid PNG dimensions.");
 const maxSide=mobile?8192:16000,maxPixels=mobile?15000000:64000000;
 const cap=Math.min(3,maxSide/width,maxSide/height,Math.sqrt(maxPixels/(width*height)));
 const scale=cap>=1?Math.floor(cap*4)/4:cap;
 return {width:Math.max(1,Math.floor(width*scale)),height:Math.max(1,Math.floor(height*scale)),scale};
}
function setup(canvas,width,height){
 const mobile=matchMedia("(pointer: coarse)").matches||/iPad|iPhone|iPod|Android/i.test(navigator.userAgent);
 const d=dimensions(width,height,mobile);
 canvas.width=d.width;canvas.height=d.height;
 const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas is unavailable.");
 ctx.setTransform(d.width/width,0,0,d.height/height,0,0);
 return ctx;
}

function openingSchedule(data,orientation){
 const canvas=document.createElement("canvas");
 const probe=canvas.getContext("2d");
 if(!probe)throw Error("Canvas is unavailable.");
 const landscape=orientation==="landscape";
 const columns=landscape?Math.max(1,Math.ceil(Math.sqrt(data.rows.length/5))):1;
 const columnWidth=landscape?400:380, gap=18, margin=20;
 const width=landscape?Math.max(640,2*margin+columns*columnWidth+(columns-1)*gap):420;
 const inner=width-2*margin, panelWidth=(inner-(columns-1)*gap)/columns;
 const dark=document.documentElement.dataset.theme!=="light";
 const ruins=data.filename.endsWith("_ruins");
 const ink=dark?"#f2f6fc":"#172437", muted=dark?"#bdcada":"#45586f";
 const accent=ruins?(dark?"#ace8bf":"#21623b"):(dark?"#ddcaff":"#694193");
 function lines(value,font,limit){
   probe.font=font;
   const result=[];let line="";
   for(const word of String(value).split(/\s+/)){
     const next=line?line+" "+word:word;
     if(line&&probe.measureText(next).width>limit){result.push(line);line=word}else line=next;
   }
   if(line)result.push(line);
   return result;
 }
 const heading=ruins?"Ancient Ruins":"Altars";
 const story=data.title.replace(/\s*·\s*(Ancient Ruins|Altars)$/i,"");
 const intro=lines(story,"bold 17px Arial",inner);
 const settings=lines(data.subtitle,"15px Arial",inner);
 const endColumn=data.headers.indexOf("End UTC");
 const dayMonth=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"long",timeZone:"UTC"});
 const weekday=new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:"UTC"});
 const dateFont="bold 24px Arial";
 const entries=data.rows.map(row=>{
   const name=String(row[0]), number=name.match(/#\d+$/);
   const start=String(row[1]), stamp=start.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(?::(\d{2}))? UTC$/);
   const date=stamp?new Date(stamp[1]+"T00:00:00Z"):null;
   const day=date?dayMonth.format(date):start;
   const context=date?weekday.format(date)+" · "+date.getUTCFullYear():"";
   const clock=stamp?stamp[2]+(stamp[3]&&stamp[3]!=="00"?":"+stamp[3]:""):"";
   const standard=/^(?:Ancient Ruins|Altars? of Darkness|Altars?)\s*#\d+$/i.test(name);
   const extra=standard?[]:lines(name,"bold 16px Arial",panelWidth-20);
   if(endColumn>=0&&row[endColumn]&&row[endColumn]!=="—")extra.push(...lines("End: "+row[endColumn],"15px Arial",panelWidth-20));
   const dateLines=lines(day,dateFont,panelWidth-90-(clock?100:0));
   return {id:number?.[0]||"",clock,dateLines,context,extra,height:14+dateLines.length*29+(context?21:0)+extra.length*21};
 });
 const perColumn=Math.max(1,Math.ceil(entries.length/columns));
 const groups=Array.from({length:columns},(_,i)=>entries.slice(i*perColumn,(i+1)*perColumn));
 const startY=87+intro.length*22+settings.length*19;
 const height=startY+Math.max(44,...groups.map(group=>group.reduce((sum,e)=>sum+e.height,0)))+55;
 const ctx=setup(canvas,width,height);
 function write(value,x,y,font,color,align="left"){ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y);}
 ctx.fillStyle=dark?"#101a29":"#f3f6fa";ctx.fillRect(0,0,width,height);
 write(heading,margin,38,"bold 30px Arial",ink);
 let y=64;
 for(const line of intro){write(line,margin,y,"bold 17px Arial",ink);y+=22}
 for(const line of settings){write(line,margin,y,"15px Arial",muted);y+=19}
 groups.forEach((group,col)=>{
   const x=margin+col*(panelWidth+gap);let top=startY;
   write("Opening",x+8,top-10,"bold 14px Arial",muted);
   write("Date",x+70,top-10,"bold 14px Arial",muted);
   write("Time (UTC)",x+panelWidth-9,top-10,"bold 14px Arial",muted,"right");
   group.forEach((e,i)=>{
     ctx.fillStyle=i%2?(dark?"#202f43":"#e7edf4"):(dark?"#192639":"#fff");
     ctx.fillRect(x,top,panelWidth,e.height-1);
     write(e.id,x+8,top+28,"bold 20px Arial",accent);
     e.dateLines.forEach((line,j)=>write(line,x+70,top+30+j*29,dateFont,ink));
     if(e.context)write(e.context,x+70,top+23+e.dateLines.length*29,"16px Arial",muted);
     write(e.clock,x+panelWidth-9,top+28,"bold 22px Arial",ink,"right");
     e.extra.forEach((line,j)=>write(line,x+9,top+e.height-(e.extra.length-j-1)*21-6,"15px Arial",muted));
     top+=e.height;
   });
 });
 if(!entries.length)write("No matching openings",margin,startY+26,"17px Arial",ink);
 write(data.footer,margin,height-18,"13px Arial",muted);
 return canvas;
}
window.RokPng={dimensions,setup,openingSchedule};
})();
