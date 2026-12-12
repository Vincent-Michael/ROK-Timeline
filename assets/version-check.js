/* RoK Timeline release check and functional preference cookies. */
(()=>{
"use strict";
const script=document.currentScript;
const current=script?.dataset.releaseSha||"";
const version=script?.dataset.releaseVersion||"";
if(!/^[a-f0-9]{40}$/.test(current)||!/^\d+\.\d+\.\d+$/.test(version))return;
const base=new URL("../",script.src);
const marker="__rok_rev",navMarker="__rok_nav",retryMarker="__rok_retry";
let latest=current,navSequence=0;
const themeKey="s22-calendar-theme",timeKey="rok-timeline-display-timezone";
const cookiePath=base.pathname;
const secure=location.protocol==="https:"?"; Secure":"";
function readCookie(name){
 try{const item=document.cookie.split(";").map(s=>s.trim()).find(s=>s.startsWith(name+"="));return item?decodeURIComponent(item.slice(name.length+1)):null}catch{return null}
}
function setCookie(name,value){
 try{if(readCookie(name)!==value)document.cookie=name+"="+encodeURIComponent(value)+"; Max-Age=31536000; Path="+cookiePath+"; SameSite=Lax"+secure}catch{}
}
function getLocal(key){try{return localStorage.getItem(key)}catch{return null}}
function restore(key,name,allowed){
 const value=readCookie(name);
 if(allowed.includes(value)&&!allowed.includes(getLocal(key)))try{localStorage.setItem(key,value)}catch{}
}
restore(themeKey,"rok_theme",["dark","light"]);
restore(timeKey,"rok_timezone",["utc","local"]);
setCookie("rok_version",version);
function syncPrefs(){
 const theme=getLocal(themeKey)||document.documentElement.dataset.theme;
 const button=document.getElementById("utcLocalToggle");
 const mode=getLocal(timeKey)||(button?button.getAttribute("aria-pressed")==="true"?"local":"utc":readCookie("rok_timezone")||"utc");
 if(["dark","light"].includes(theme))setCookie("rok_theme",theme);
 if(["utc","local"].includes(mode))setCookie("rok_timezone",mode);
}
function initPrefs(){
 syncPrefs();
 document.addEventListener("click",event=>{
  if(event.target.closest?.("#theme,#themeToggle,#utcLocalToggle"))queueMicrotask(syncPrefs);
 });
 new MutationObserver(syncPrefs).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
 window.addEventListener("storage",event=>{if([themeKey,timeKey].includes(event.key))syncPrefs()});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initPrefs,{once:true});else initPrefs();
const clean=new URL(location.href);
if(clean.searchParams.get(marker)===current){
 clean.searchParams.delete(marker);
 clean.searchParams.delete(navMarker);
 clean.searchParams.delete(retryMarker);
 try{history.replaceState(history.state,"",clean.href)}catch{}
}
// Give every actual internal HTML navigation a fresh cache key. This also covers
// links generated after page load, modified clicks and opening links in new tabs.
function decorateNavigation(event){
 const anchor=event.target?.closest?.("a[href]");
 if(!anchor||anchor.hasAttribute("download"))return;
 const href=anchor.getAttribute("href");
 if(!href||href.startsWith("#"))return;
 try{
  const next=new URL(href,location.href);
  if(next.origin!==base.origin||!next.pathname.startsWith(base.pathname))return;
  const relative=next.pathname.slice(base.pathname.length);
  if(relative!==""&&!/^[a-z0-9-]+\.html$/i.test(relative))return;
  next.searchParams.set(marker,latest);
  next.searchParams.set(navMarker,Date.now().toString(36)+"-"+(++navSequence).toString(36));
  next.searchParams.delete(retryMarker);
  anchor.href=next.href;
 }catch{}
}
for(const type of ["click","auxclick","contextmenu"])document.addEventListener(type,decorateNavigation,true);
let checking=false,reloading=false,lastCheck=0;
const attempted=new Set();
function busy(){
 const active=document.activeElement;
 return document.hidden||document.querySelector("dialog[open]")||active?.matches("input:not([type=button]):not([type=checkbox]):not([type=radio]),textarea,select,[contenteditable=true]");
}
async function check(force=false){
 if(checking||reloading||document.hidden||(!force&&Date.now()-lastCheck<5000))return;
 checking=true;lastCheck=Date.now();
 try{
  const url=new URL("release.json",base);
  url.searchParams.set("_",String(Date.now()));
  const response=await fetch(url.href,{cache:"no-store",credentials:"same-origin",redirect:"error"});
  if(!response.ok)return;
  const remote=await response.json();
  if(!/^[a-f0-9]{40}$/.test(remote?.sha)||!/^\d+\.\d+\.\d+$/.test(remote?.version))return;
  latest=remote.sha;
  if(remote.sha===current)return;
  if(busy())return;
  const next=new URL(location.href);
  const navigation=next.searchParams.get(navMarker);
  if((next.searchParams.get(marker)===remote.sha&&(!navigation||next.searchParams.has(retryMarker)))||attempted.has(remote.sha))return;
  const key="rok-update-attempt:"+current+":"+remote.sha+":"+next.pathname+":"+(navigation||"direct");
  try{if(sessionStorage.getItem(key)==="1")return;sessionStorage.setItem(key,"1")}catch{}
  attempted.add(remote.sha);
  next.searchParams.set(marker,remote.sha);
  next.searchParams.set(retryMarker,String(Date.now()));
  syncPrefs();
  reloading=true;
  location.replace(next.href);
 }catch{ /* Offline or a partially published release: try on the next check. */ }
 finally{checking=false}
}
function start(){check();setInterval(check,60000)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
document.addEventListener("visibilitychange",()=>{if(!document.hidden){syncPrefs();check()}});
window.addEventListener("pageshow",event=>{if(event.persisted)syncPrefs();check(event.persisted===true)});
window.addEventListener("focus",()=>check());
})();
