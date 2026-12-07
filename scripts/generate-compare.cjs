'use strict';
const fs=require('node:fs');
const generateEngines=function generateEngines(read){
 const main=name=>[...read(name).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].at(-1)[1];
 const m=main("march-of-the-legions.html"),mp=m.slice(0,m.indexOf("function el("));
 if(!mp.includes("function build()"))throw Error("March engine missing");
 const extract=(name,tow)=>{const s=main(name),lines=s.split("\n"),keys=["const CHAPTERS_BY_SCHEMA=","const FIXED_SCHEMA=","const KVK_DURATION_SECONDS=","function kvkEnd(","const CYCLES=","const H=","const fmt=","function category(","const nameMap="];if(tow)keys.push("const NORMAL_CHAPTERS=","const FIXED_DURATION_OVERRIDES=","const FIXED_CHAPTERS=","const FIXED_TIDES=","const TIDE_REFERENCE=","const TIDE_DESCRIPTIONS=");const prefix=lines.filter(l=>keys.some(k=>l.startsWith(k)));if(prefix.length!==keys.length)throw Error("Missing engine constants: "+name);const start=s.indexOf("function calculate("),end=s.indexOf("const keys=",start);if(start<0||end<0)throw Error("Missing engine body: "+name);return prefix.join("\n")+"\n"+s.slice(start,end)+"\nreturn {calculate,kvkEnd};";};
 const normalEngine=(name)=>{const s=main(name),lines=s.split("\n"),keys=["const NORMAL_CHAPTERS=","const KVK_DURATION_SECONDS=","function kvkEnd(","const CYCLES=","const H=","const fmt=","function category(","const nameMap="];const prefix=lines.filter(l=>keys.some(k=>l.startsWith(k)));if(prefix.length!==keys.length)throw Error("Missing normal engine constants: "+name+"");if(name==="king-of-the-nile.html"){for(const k of ["const MERGE_TARGETS=","const MERGE_CHAPTERS=","const CHAPTERS_BY_SCHEMA="]){const l=lines.find(x=>x.startsWith(k));if(!l)throw Error("Missing Nile merge constant: "+k);prefix.push(l)}}const start=s.indexOf("function calculate("),end=s.indexOf("const keys=",start);if(start<0||end<0)throw Error("Missing normal engine body: "+name+"");return prefix.join("\n")+"\n"+s.slice(start,end)+"\nreturn {calculate,kvkEnd};";};
 return "const ENGINES={march:(()=>{return function(baseMs,regMs,firstSeconds,mode){const fields={start:{value:new Date(baseMs).toISOString().slice(0,19)},registration:{value:new Date(regMs).toISOString().slice(0,10)},firstHours:{value:String(firstSeconds/3600)},mode:{value:mode},reference:{checked:true},chapterMarks:{checked:true}};const document={getElementById:id=>fields[id]};\n"+mp+"\nbuild();return {events:state.events,chapters:state.chapters.map(c=>({...c,name:c.EnglishTitle})),seasonEnd:kvkEnd(baseMs)};};})(),ha:(()=>{\n"+extract("heroic-anthem.html",false)+"\n})(),tow:(()=>{\n"+extract("tides-of-war.html",true)+"\n})(),mighty:(()=>{\n"+normalEngine("mighty-assembly.html")+"\n})(),troy:(()=>{\n"+normalEngine("song-of-troy.html")+"\n})(),britain:(()=>{\n"+normalEngine("king-of-all-britain.html")+"\n})(),orleans:(()=>{\n"+normalEngine("siege-of-orleans.html")+"\n})(),warriors:(()=>{\n"+normalEngine("warriors-unbound.html")+"\n})(),storm:(()=>{\n"+normalEngine("storm-of-stratagems.html")+"\n})(),keener:(()=>{\n"+normalEngine("keener-blades.html")+"\n})(),nile:(()=>{\n"+normalEngine("king-of-the-nile.html")+"\n})(),strife:(()=>{\n"+normalEngine("strife-of-the-eight.html")+"\n})()};";
};
const file='compare.html',html=fs.readFileSync(file,'utf8'),start='/* ENGINES:START */',end='/* ENGINES:END */';
if(html.split(start).length!==2||html.split(end).length!==2)throw Error('Missing compare engine markers');
const output=html.slice(0,html.indexOf(start)+start.length)+'\n'+generateEngines(name=>fs.readFileSync(name,'utf8'))+'\n'+html.slice(html.indexOf(end));
for(const m of output.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new Function(m[1]);
fs.writeFileSync(file,output);

/* Rebuild the homepage milestone preview from the freshly generated Compare engines. */
const buildStoryPreviews=function buildStoryPreviews(compare,home){
 const engineStart=compare.indexOf("/* ENGINES:START */"),engineEnd=compare.indexOf("function titleLines",engineStart);
 const storyStart=home.indexOf("const stories=["),storyEnd=home.indexOf("\nconst $=",storyStart);
 if(engineStart<0||engineEnd<0||storyStart<0||storyEnd<0)throw Error("Missing story preview data source");
 const stories=new Function(home.slice(storyStart,storyEnd)+"\nreturn stories;")();
 return new Function("stories",compare.slice(engineStart,engineEnd)+`
 const out={};
 for(const story of stories){
  const variants=VARIANTS.filter(v=>v.story===story.title);if(!variants.length){if(story.route)throw Error("Missing preview variant: "+story.title);continue}
  const announced=(story.registrations||[]).filter(e=>e.date&&e.kvkStart);
  let columns;
  if(announced.length){
   columns=announced.map(e=>{
    const v=variants.find(v=>v.key===e.params?.schema||v.key===e.params?.mode)||variants.find(v=>v.label===e.params?.mode||v.label===e.label)||variants.find(v=>v.label==="Normal");
    if(!v)throw Error("Missing announced variant: "+story.title+" "+e.label);
    const slot={...defaultSlot(v.id),reg:e.date};
    if(e.params?.first)slot.first=e.params.first;
    if(e.params?.siege)slot.siege=e.params.siege;
    const x=calculateSlot(slot);
    if(x.base!==dateUTC(e.kvkStart))throw Error("Preview LK opening mismatch: "+story.title+" "+e.label);
    return {x,label:e.label,reg:e.date,base:e.kvkStart,estimated:!e.kvkConfirmed,relative:false};
   });
  }else columns=variants.map(v=>({x:calculateSlot(defaultSlot(v.id)),label:v.label,relative:true}));
  const results=columns.map(c=>c.x);
  const rows=rowsFor(results).map(r=>({label:r.label,values:r.values.map((value,i)=>{
   if(!value||!Number.isFinite(value.ms))return null;
   const c=columns[i];return {value:c.relative?value.ms-c.x.base:pretty(value.ms),detail:value.detail||""};
  })}));
  out[story.id]={title:story.title,columns:columns.map(({x,...c})=>c),rows};
 }
 return out;
 `)(stories);
};
const homeFile='index.html',home=fs.readFileSync(homeFile,'utf8'),ps='/* STORY-PASS-DATA:START */',pe='/* STORY-PASS-DATA:END */';
if(home.split(ps).length!==2||home.split(pe).length!==2)throw Error('Missing story preview markers');
const previewData=buildStoryPreviews(output,home);
const homeOutput=home.slice(0,home.indexOf(ps)+ps.length)+'\nwindow.ROK_STORY_PASS_PREVIEWS='+JSON.stringify(previewData).replace(/</g,'\\u003c')+';\n'+home.slice(home.indexOf(pe));
for(const m of homeOutput.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi))new Function(m[1]);
fs.writeFileSync(homeFile,homeOutput);
