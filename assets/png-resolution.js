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
 const story=data.title.replace(/\s*�\s*(Ancient Ruins|Altars)$/i,"");
 const intro=lines(story,"bold 17px Arial",inner);
 const settings=lines(data.subtitle,"15px Arial",inner);
 const endColumn=data.headers.indexOf("End UTC");
 const monthName=new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"UTC"});
 const weekday=new Intl.DateTimeFormat("en-GB",{weekday:"long",timeZone:"UTC"});
 const dateLabel=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"});
 const entries=data.rows.map(row=>{
   const name=String(row[0]), number=name.match(/#\d+$/);
   const start=String(row[1]), stamp=start.match(/^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})(?::(\d{2}))? UTC$/);
   const date=stamp?new Date(stamp[1]+"T00:00:00Z"):null;
   const clock=stamp?stamp[2]+(stamp[3]&&stamp[3]!=="00"?":"+stamp[3]:""):"";
   const notes=[];
   if(!/^(?:Ancient Ruins|Altars? of Darkness|Altars?)\s*#\d+$/i.test(name))notes.push(name);
   if(!date)notes.push(start);
   if(endColumn>=0&&row[endColumn]&&row[endColumn]!=="-")notes.push("End: "+row[endColumn]);
   const extra=notes.flatMap(note=>lines(note,"15px Arial",panelWidth-20));
   return {id:number?.[0]||"",month:date?monthName.format(date):"Opening details",
     day:date?dateLabel.format(date).replace("Sept","Sep"):"",weekday:date?weekday.format(date):"",clock,extra,height:(date?57:43)+extra.length*20};
 });
 const perColumn=Math.max(1,Math.ceil(entries.length/columns));
 const groups=Array.from({length:columns},(_,i)=>entries.slice(i*perColumn,(i+1)*perColumn));
 const startY=70+intro.length*22;
 const groupHeight=group=>group.reduce((sum,e,i)=>sum+e.height+(e.month!==group[i-1]?.month?43:0),0);
 const footerY=startY+Math.max(44,...groups.map(groupHeight))+22;
 const height=footerY+settings.length*19+34;
 const ctx=setup(canvas,width,height);
 function write(value,x,y,font,color,align="left"){ctx.font=font;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(value,x,y);}
 ctx.fillStyle=dark?"#111d28":"#fcfbf7";ctx.fillRect(0,0,width,height);
 write(heading,margin,42,"bold 34px Georgia",ink);
 intro.forEach((line,i)=>write(line,margin,68+i*22,"17px Arial",muted));
 groups.forEach((group,col)=>{
   const x=margin+col*(panelWidth+gap);let top=startY;
   group.forEach((e,i)=>{
     if(e.month!==group[i-1]?.month){
       ctx.fillStyle=dark?(ruins?"#233d39":"#39324c"):(ruins?"#e1eee6":"#ece6f3");
       ctx.fillRect(x,top+5,panelWidth,34);
       write(e.month,x+10,top+28,"bold 19px Arial",accent);
       write("Time (UTC)",x+panelWidth-10,top+27,"bold 14px Arial",accent,"right");
       top+=43;
     }
     write(e.id,x+9,top+27,"15px Arial",muted);
     write(e.day,x+56,top+29,"bold 23px Arial",ink);
     if(e.weekday)write(e.weekday,x+56,top+47,"15px Arial",muted);
     write(e.clock,x+panelWidth-10,top+29,"bold 23px Arial",ink,"right");
     e.extra.forEach((line,j)=>write(line,x+9,top+e.height-(e.extra.length-j-1)*20-13,"15px Arial",muted));
     top+=e.height;
     ctx.fillStyle=dark?"#31404b":"#d6ddd9";ctx.fillRect(x,top-1,panelWidth,1);
   });
 });
 if(!entries.length)write("No matching openings",margin,startY+26,"17px Arial",ink);
 settings.forEach((line,i)=>write(line,margin,footerY+i*19,"15px Arial",muted));
 write(data.footer,margin,height-15,"13px Arial",muted);
 return canvas;
}
window.RokPng={dimensions,setup,openingSchedule};
})();
