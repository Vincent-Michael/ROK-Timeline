'use strict';
const fs=require('node:fs');
const generateEngines=function generateEngines(read){
 const main=name=>[...read(name).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].at(-1)[1];
 const m=main("march-of-the-legions.html"),mp=m.slice(0,m.indexOf("function el("));
 if(!mp.includes("function build()"))throw Error("March engine missing");
 const extract=(name,tow)=>{const s=main(name),lines=s.split("\n"),keys=["const CHAPTERS_BY_SCHEMA=","const FIXED_SCHEMA=","const KVK_DURATION_SECONDS=","function kvkEnd(","const CYCLES=","const H=","const fmt=","function category(","const nameMap="];if(tow)keys.push("const NORMAL_CHAPTERS=","const FIXED_DURATION_OVERRIDES=","const FIXED_CHAPTERS=","const FIXED_TIDES=","const TIDE_REFERENCE=","const TIDE_DESCRIPTIONS=");const prefix=lines.filter(l=>keys.some(k=>l.startsWith(k)));if(prefix.length!==keys.length)throw Error("Missing engine constants: "+name);const start=s.indexOf("function calculate("),end=s.indexOf("const keys=",start);if(start<0||end<0)throw Error("Missing engine body: "+name);return prefix.join("\n")+"\n"+s.slice(start,end)+"\nreturn {calculate,kvkEnd};";};
 const normalEngine=(name)=>{const s=main(name),lines=s.split("\n"),keys=["const NORMAL_CHAPTERS=","const KVK_DURATION_SECONDS=","function kvkEnd(","const CYCLES=","const H=","const fmt=","function category(","const nameMap="];const prefix=lines.filter(l=>keys.some(k=>l.startsWith(k)));if(prefix.length!==keys.length)throw Error("Missing normal engine constants: "+name+"");const start=s.indexOf("function calculate("),end=s.indexOf("const keys=",start);if(start<0||end<0)throw Error("Missing normal engine body: "+name+"");return prefix.join("\n")+"\n"+s.slice(start,end)+"\nreturn {calculate,kvkEnd};";};
 return "const ENGINES={march:(()=>{return function(baseMs,regMs,firstSeconds,mode){const fields={start:{value:new Date(baseMs).toISOString().slice(0,19)},registration:{value:new Date(regMs).toISOString().slice(0,10)},firstHours:{value:String(firstSeconds/3600)},mode:{value:mode},reference:{checked:true},chapterMarks:{checked:true}};const document={getElementById:id=>fields[id]};\n"+mp+"\nbuild();return {events:state.events,chapters:state.chapters.map(c=>({...c,name:c.EnglishTitle})),seasonEnd:kvkEnd(baseMs)};};})(),ha:(()=>{\n"+extract("heroic-anthem.html",false)+"\n})(),tow:(()=>{\n"+extract("tides-of-war.html",true)+"\n})(),mighty:(()=>{\n"+normalEngine("mighty-assembly.html")+"\n})(),troy:(()=>{\n"+normalEngine("song-of-troy.html")+"\n})()};";
};
const file='compare.html',html=fs.readFileSync(file,'utf8'),start='/* ENGINES:START */',end='/* ENGINES:END */';
if(html.split(start).length!==2||html.split(end).length!==2)throw Error('Missing compare engine markers');
const output=html.slice(0,html.indexOf(start)+start.length)+'\n'+generateEngines(name=>fs.readFileSync(name,'utf8'))+'\n'+html.slice(html.indexOf(end));
for(const m of output.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new Function(m[1]);
fs.writeFileSync(file,output);
