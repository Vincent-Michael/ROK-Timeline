'use strict';
const fs = require('node:fs');
const path = require('node:path');
(function regression(read,log){
  let passed=0; const ok=(v,label)=>{if(!v)throw Error("FAIL: "+label);passed++};const eq=(a,b,label)=>ok(Object.is(a,b),label+" (got "+a+", expected "+b+")");const throws=(f,label)=>{let hit=false;try{f()}catch{hit=true}ok(hit,label)};
  const H=3600000,D=24*H,base=Date.UTC(2026,11,25),reg=base-11*D,version=read("VERSION").trim();
  const names=["index.html","march-of-the-legions.html","heroic-anthem.html","tides-of-war.html"],source={};
  for(const name of names){const html=read(name);source[name]=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);ok(source[name].length>0,name+" scripts present");for(const [i,js] of source[name].entries()){new Function(js);ok(true,name+" script "+(i+1)+" syntax")};ok(html.includes('data-site-version="'+version+'"'),name+" version data");ok(html.includes("RoK Timeline v"+version+" · Build: development"),name+" version label");ok(html.includes("Made by Vinc69cmAløT#1689"),name+" credit");if(name!=="index.html")ok(read("index.html").includes("./"+name),name+" hub route")}
  const march=source["march-of-the-legions.html"].at(-1);const marchPart=march.slice(0,march.indexOf("function el("));ok(marchPart.length>0,"March calculation extraction");
  for(const mode of ["Normal · hypothetical","Early Access · 220002"]){for(const hours of [0,3,24]){
    const fields={start:{value:"2026-12-25T00:00"},registration:{value:mode.startsWith("Early")?"2026-12-21":"2026-12-14"},firstHours:{value:String(hours)},mode:{value:mode},reference:{checked:true},chapterMarks:{checked:true}};
    const x=new Function("document",marchPart+"\nbuild();return {state,seasonEnd:kvkEnd(base())};")({getElementById:id=>fields[id]});const label=mode+" "+hours+"h";eq(x.state.chapters.length,24,label+" chapters");eq(x.state.chapters[0].end,base+hours*H,label+" first end");eq(x.seasonEnd,base+50*D,label+" season end");eq(x.state.chapters.at(-1).end,base+49*D+hours*H,label+" last chapter");eq(x.state.events.filter(e=>!Number.isFinite(e.ms)).map(e=>e.id).sort().join(","),"aquila,close",label+" unresolved events");eq(x.state.events.filter(e=>e.cat==="pass").length,6,label+" pass count");for(let j=1;j<x.state.chapters.length;j++)eq(x.state.chapters[j].start,x.state.chapters[j-1].end,label+" contiguous chapter "+j);for(const c of x.state.chapters)ok(c.start<=c.end,label+" chapter nonnegative");
  }}
  class QueryStub{get(){return null}}
  function load(name,fields){const js=source[name].at(-1),cut=js.indexOf("const keys=");ok(cut>0,name+" calculation extraction");const readSettings=js.split("\n").find(s=>s.startsWith("function readSettings()"));ok(Boolean(readSettings),name+" settings extraction");return new Function("document","location","URLSearchParams",js.slice(0,cut)+"\n"+readSettings+"\nreturn {calculate,CHAPTERS_BY_SCHEMA,parseDuration,kvkEnd,readSettings};")({getElementById:id=>fields[id]||{dataset:{siteVersion:version}},documentElement:{dataset:{}}},{search:""},QueryStub)}
  const fields={start:{value:"2026-12-25T00:00"},reg:{value:"2026-12-14"},first:{value:"3:00:00"},siege:{value:"0:30:00"},schema:{value:"304"}};
  const ha=load("heroic-anthem.html",fields),tow=load("tides-of-war.html",fields);
  for(const [name,engine,variants] of [["Heroic Anthem",ha,["224","304","304-fixed"]],["Tides of War",tow,["normal","fixed"]]]){
    const heroic=engine===ha;eq(Object.keys(engine.CHAPTERS_BY_SCHEMA).sort().join(","),variants.slice().sort().join(","),name+" variant keys");
    for(const k of variants){const fixed=k.includes("fixed"),first=fixed?86400:10800,siege=fixed?172800:1800;const x=heroic?engine.calculate(base,reg,first,siege,k):engine.calculate(base,reg,first,k);const label=name+" "+k;
      eq(x.chapters.length,heroic?27:26,label+" chapter count");eq(x.chapters[0].end,base+first*1000,label+" first end");eq(x.events.filter(e=>e.cat==="pass").length,heroic?7:6,label+" pass count");
      for(const [j,c] of x.chapters.entries()){ok(c.end>=c.start,label+" chapter interval "+j);if(j)eq(c.start,x.chapters[j-1].end,label+" chapter continuity "+j)}
      for(const [j,e] of x.events.entries()){ok(Number.isFinite(e.ms)&&Number.isFinite(e.end)&&e.end>=e.ms,label+" event interval "+j);if(j)ok(e.ms>=x.events[j-1].ms,label+" chronological order "+j);if(fixed&&e.cat==="pass")eq(new Date(e.ms).getUTCHours(),13,label+" fixed pass hour "+e.name)}
      if(!heroic){
        const durations=fixed?[24,48,48,24,48,24,48,48,48,48,48,48,24,48,48,24,48,48,24,48,72,24,48,72,72,96]:[3,48,24,24,48,24,48,48,48,48,24,48,24,48,48,24,48,24,24,48,72,48,48,96,96,96];
        const expectedPassDays=fixed?[9,17,19,29,32,37]:[7,15,16,26,28,33];let t=base;
        for(const [j,c] of x.chapters.entries()){eq(c.start,t,label+" reference start "+j);t+=durations[j]*H;eq(c.end,t,label+" reference end "+j)}
        const passes=x.events.filter(e=>e.cat==="pass");for(let j=0;j<passes.length;j++)eq(passes[j].ms,base+expectedPassDays[j]*D+(fixed?13:15)*H,label+" reference pass "+j)
      }
    }
    eq(engine.parseDuration("3:00:00",2,24),10800,name+" valid duration");ok(Number.isNaN(engine.parseDuration("3:60:00",2,24)),name+" invalid minutes");ok(Number.isNaN(engine.parseDuration("25:00:00",2,24)),name+" invalid upper bound");
    fields.schema.value=heroic?"304":"normal";fields.reg.value="2026-12-26";throws(()=>engine.readSettings(),name+" rejects registration after opening");fields.reg.value="2026-12-14";eq(engine.readSettings().base,base,name+" valid dates");
    fields.schema.value=heroic?"304-fixed":"fixed";fields.first.value="24:00:00";fields.siege.value="48:00:00";fields.start.value="2026-12-25T05:00";throws(()=>engine.readSettings(),name+" rejects non-midnight fixed start");fields.start.value="2026-12-25T00:00";eq(engine.readSettings().base,base,name+" accepts midnight fixed start");
    fields.schema.value=heroic?"304":"normal";fields.first.value="3:00:00";fields.siege.value="0:30:00";fields.start.value="2026-12-25T05:00";eq(engine.readSettings().base,base+5*H,name+" normal mode permits UTC time");fields.start.value="2026-12-25T00:00";
  }
  log("PASS: "+passed+" regression assertions");return passed;
})(name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8'), console.log);
