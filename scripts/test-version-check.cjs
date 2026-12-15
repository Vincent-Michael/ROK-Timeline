"use strict";
const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm"),fs=require("node:fs"),os=require("node:os"),path=require("node:path"),{execFileSync}=require("node:child_process");
const code=fs.readFileSync(path.join(__dirname,"../assets/version-check.js"),"utf8");
const old="a".repeat(40),next="b".repeat(40);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
async function boot({remote={sha:next,version:"1.3.233"},href="https://example.com/ROK-Timeline/heroic-anthem.html?reg=2026-12-14&locked=true#calendar",stored={},cookies={},session=new Map(),busy=false,offline=false}={}){
 const saved=new Map(Object.entries(stored)),jar=new Map(Object.entries(cookies)),replaced=[],requests=[],historyCalls=[],intervals=[];
 const handlers=new Map();
 const listen=(name,fn)=>{const list=handlers.get(name)||[];list.push(fn);handlers.set(name,list)};
 const doc={currentScript:{dataset:{releaseSha:old,releaseVersion:"1.3.232"},src:"https://example.com/ROK-Timeline/assets/version-check.js"},readyState:"complete",documentElement:{dataset:{theme:"dark"}},hidden:false,activeElement:null,querySelector:()=>busy?{}:null,getElementById:()=>null,addEventListener:listen};
 Object.defineProperty(doc,"cookie",{get:()=>[...jar].map(([k,v])=>k+"="+v).join("; "),set:value=>{const [key,val]=value.split(";")[0].split("=");jar.set(key,val);assert.match(value,/Path=\/ROK-Timeline\//);assert.match(value,/SameSite=Lax; Secure/)}});
 const storage=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)});
 const context={document:doc,window:{addEventListener:listen},location:{href,protocol:"https:",replace:u=>replaced.push(u)},history:{state:null,replaceState:(_,__,u)=>historyCalls.push(u)},localStorage:storage(saved),sessionStorage:storage(session),URL,Date,queueMicrotask,MutationObserver:class{observe(){}},setInterval:(fn,delay)=>intervals.push(delay),fetch:async(url,options)=>{requests.push({url,options});if(offline)throw Error("offline");return {ok:true,json:async()=>remote}}};
 vm.runInNewContext(code,context);
 await flush();
 return {saved,jar,replaced,requests,historyCalls,intervals,dispatch:(name,event)=>{for(const fn of handlers.get(name)||[])fn(event)}};
}
test("checks every minute, uses uncached manifest, preserves shared URL",async()=>{
 const x=await boot();assert.deepEqual(x.intervals,[60000]);assert.equal(x.requests[0].options.cache,"no-store");const url=new URL(x.replaced[0]);assert.equal(url.searchParams.get("reg"),"2026-12-14");assert.equal(url.searchParams.get("locked"),"true");assert.equal(url.searchParams.get("__rok_rev"),next);assert.equal(url.hash,"#calendar");assert.equal(x.jar.get("rok_version"),"1.3.232");
});
test("same release does not reload and removes matching cache marker",async()=>{
 const x=await boot({remote:{sha:old,version:"1.3.232"},href:"https://example.com/ROK-Timeline/?__rok_rev="+old+"&q=test"});assert.equal(x.replaced.length,0);assert.equal(new URL(x.historyCalls[0]).searchParams.get("q"),"test");assert.equal(new URL(x.historyCalls[0]).searchParams.has("__rok_rev"),false);
});
test("stale HTML does not cause a reload loop, even with separate sessions",async()=>{
 const x=await boot({href:"https://example.com/ROK-Timeline/?__rok_rev="+next});assert.equal(x.replaced.length,0);const session=new Map();assert.equal((await boot({session})).replaced.length,1);assert.equal((await boot({session})).replaced.length,0);
});
test("offline, invalid metadata or active dialog do not trigger reload",async()=>{
 for(const args of [{offline:true},{remote:{sha:"bad",version:"1.3.233"}},{busy:true}])assert.equal((await boot(args)).replaced.length,0);
});
test("cookies restore missing preferences without overwriting existing storage",async()=>{
 const x=await boot({stored:{"s22-calendar-theme":"dark","timeline-settings":"keep"},cookies:{rok_theme:"light",rok_timezone:"local"}});assert.equal(x.saved.get("s22-calendar-theme"),"dark");assert.equal(x.saved.get("rok-timeline-display-timezone"),"local");assert.equal(x.saved.get("timeline-settings"),"keep");assert.equal(x.jar.get("rok_theme"),"dark");
});
test("stamps all 18 required pages and any additional pages, preserves existing asset revision",()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rok-release-"));
 try{const pages=["index.html","compare.html","war-of-conquest.html","crystal-bundles.html","kvk-shop.html","kvk-rewards.html","march-of-the-legions.html","heroic-anthem.html","tides-of-war.html","mighty-assembly.html","song-of-troy.html","king-of-all-britain.html","siege-of-orleans.html","warriors-unbound.html","storm-of-stratagems.html","keener-blades.html","king-of-the-nile.html","strife-of-the-eight.html","future-event.html"];for(const page of pages)fs.writeFileSync(path.join(dir,page),'<html><head><link href="./assets/mobile.css?v=abc" rel="stylesheet"><script defer src="./assets/top-navigation.js"></script></head></html>');
 execFileSync(process.execPath,[path.join(__dirname,"stamp-release.cjs"),dir,old,"1.3.232"]);for(const page of pages)assert.ok(fs.readFileSync(path.join(dir,page),"utf8").includes('data-release-sha="'+old+'"'));const html=fs.readFileSync(path.join(dir,"war-of-conquest.html"),"utf8");assert.ok(html.includes('data-release-sha="'+old+'"'));assert.ok(html.includes('mobile.css?v=abc&rev='+old));assert.ok(html.includes('top-navigation.js?rev='+old));assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,"release.json"),"utf8")),{sha:old,version:"1.3.232"});}finally{fs.rmSync(dir,{recursive:true,force:true})}
});

test("release fails if a required page is missing",()=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),"rok-release-missing-"));try{for(const page of ["index.html","compare.html","crystal-bundles.html","kvk-shop.html","kvk-rewards.html","march-of-the-legions.html","heroic-anthem.html","tides-of-war.html","mighty-assembly.html","song-of-troy.html","king-of-all-britain.html","siege-of-orleans.html","warriors-unbound.html","storm-of-stratagems.html","keener-blades.html","king-of-the-nile.html","strife-of-the-eight.html"])fs.writeFileSync(path.join(dir,page),"<html><head></head></html>");assert.throws(()=>execFileSync(process.execPath,[path.join(__dirname,"stamp-release.cjs"),dir,old,"1.3.232"],{stdio:"pipe"}),/Missing required planner pages: war-of-conquest.html/);}finally{fs.rmSync(dir,{recursive:true,force:true})}});

test("internal navigation uses fresh HTML keys and preserves query and hash",async()=>{
 const x=await boot({remote:{sha:old,version:"1.3.232"}});
 function anchor(href,download=false){return {href,hasAttribute:k=>k==="download"&&download,getAttribute:()=>href}}
 const a=anchor("./war-of-conquest.html?reg=2026-12-14#kau-karuak");
 x.dispatch("click",{target:{closest:selector=>selector==="a[href]"?a:null}});
 const first=new URL(a.href);assert.equal(first.searchParams.get("__rok_rev"),old);assert.ok(first.searchParams.get("__rok_nav"));assert.equal(first.searchParams.get("reg"),"2026-12-14");assert.equal(first.hash,"#kau-karuak");
 x.dispatch("auxclick",{target:{closest:()=>a}});assert.notEqual(new URL(a.href).searchParams.get("__rok_nav"),first.searchParams.get("__rok_nav"));
 for(const href of ["#calendar","https://example.org/a.html","../other.html","./assets/logo.webp"]){const b=anchor(href);x.dispatch("click",{target:{closest:()=>b}});assert.equal(b.href,href)}
});
test("stale navigation gets a bounded retry and restored pages recheck immediately",async()=>{
 const href="https://example.com/ROK-Timeline/compare.html?__rok_rev="+next+"&__rok_nav=one";
 const x=await boot({href});assert.equal(x.replaced.length,1);assert.ok(new URL(x.replaced[0]).searchParams.has("__rok_retry"));
 assert.equal((await boot({href:x.replaced[0]})).replaced.length,0);
 const fresh=await boot({remote:{sha:old,version:"1.3.232"}});fresh.dispatch("pageshow",{persisted:true});await flush();assert.equal(fresh.requests.length,2);
});
