import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { appendFileSync } from 'node:fs';

const BASE = 'https://vincent-michael.github.io/ROK-Timeline/';
const LOCAL = 'http://127.0.0.1:8765/';
const MAPS = ['march-of-the-legions','heroic-anthem','tides-of-war','mighty-assembly','song-of-troy','king-of-all-britain','siege-of-orleans','warriors-unbound','storm-of-stratagems','keener-blades','king-of-the-nile','strife-of-the-eight'];
const DAY = 86400000;
function validateURL(value) {
  const u = new URL(value);
  assert(u.origin === new URL(BASE).origin && !u.username && !u.password, 'Use a Timeline Planer share URL.');
  assert(MAPS.some(m => u.pathname === '/ROK-Timeline/'+m+'.html'), 'Select exactly one supported timeline.');
  assert(u.searchParams.has('start') && (u.searchParams.has('reg') || u.searchParams.has('registration')), 'Copy the configured share URL, not a bare page URL.');
  assert(u.searchParams.has('schema') || u.searchParams.has('mode'), 'Missing story variant.');
  return u;
}
async function load(page, url) {
  const u = new URL(url);
  const local = new URL(u.pathname.split('/').at(-1)+u.search, LOCAL);
  await page.goto(local.href, {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => typeof state !== 'undefined' && state?.chapters?.length && state?.events?.length, {timeout:30000});
  const data = await page.evaluate(() => {
    const march = !!document.querySelector('#registration');
    const start = Date.parse(document.querySelector('#start').value+'Z');
    const reg = Date.parse(document.querySelector('#reg, #registration').value+'T00:00:00Z');
    const variant = document.querySelector('#schema, #mode');
    const end = march ? kvkEnd(start) : kvkEnd(start,variant.value);
    const errors = document.querySelector('#error')?.textContent?.trim();
    if (errors) throw Error(errors);
    return {
      title:document.querySelector('#pageTitle').textContent.trim(),
      variant:variant.selectedOptions[0].textContent.trim(),
      variantId:variant.value,
      start,reg,end,
      chapters:state.chapters.map(c=>({name:c.name||c.EnglishTitle,start:c.start,end:c.end})),
      events:state.events.map(e=>({name:e.name,ms:e.ms,cat:e.cat,status:e.status||'',note:e.note||''})),
      stages:preEventRanges(start),
      variants:Array.from(variant.options).map(o=>o.value),
      params:typeof timelineURL==='function'?new URL(timelineURL(true)).search:''
    };
  });
  assert(Number.isFinite(data.start) && Number.isFinite(data.reg) && Number.isFinite(data.end) && data.end>data.start && data.start>=data.reg,'Invalid timeline dates');
  assert(data.chapters.every(c=>c.name && Number.isFinite(c.start) && Number.isFinite(c.end)), 'Invalid chapter data');
  assert(data.events.some(e=>e.cat==='pass' && Number.isFinite(e.ms)),'Missing pass data');
  const requested=u.searchParams.get('schema')??u.searchParams.get('mode');
  if(requested!==null) assert.equal(data.variantId,requested,'Requested variant was not loaded');
  if(u.searchParams.has('start')) assert.equal(data.start,Date.parse(u.searchParams.get('start')+'Z'),'Requested start time was not loaded');
  if(u.searchParams.has('reg')||u.searchParams.has('registration')) assert.equal(data.reg,Date.parse((u.searchParams.get('reg')??u.searchParams.get('registration'))+'T00:00:00Z'),'Requested registration was not loaded');
  return data;
}
const ts=(ms,style='f')=>'<t:'+Math.floor(ms/1000)+':'+style+'>';
const clean=s=>String(s??'').replace(/[\\`*_~|<>]/g,'').slice(0,200);
function line(e){return e?clean(e.name)+' — '+ts(e.ms)+' ('+ts(e.ms,'R')+')':'No upcoming opening in the selected timeline.'}
function payload(data,url,now=Date.now()){
  const pct=Math.max(0,Math.min(100,Math.floor((now-data.start)/(data.end-data.start)*100)));
  const day=now<data.start?0:Math.min(Math.ceil((data.end-data.start)/DAY),Math.floor((now-data.start)/DAY)+1);
  const total=Math.ceil((data.end-data.start)/DAY);
  const status=now<data.reg?'Before registration':now<data.start?'Registration / preparation':now>=data.end?'Completed':'In progress';
  const upcoming=data.events.filter(e=>Number.isFinite(e.ms)&&e.ms>now&&e.ms<=data.end&&e.status!=='faq').sort((a,b)=>a.ms-b.ms);
  const pass=e=>e.cat==='pass';
  const ruins=e=>e.cat==='ruins'||/^Ancient Ruins|^Spring of Ra/i.test(e.name);
  const altar=e=>e.cat==='altar'||e.cat==='altars'||/^Altar of Darkness|^Font of Ra/i.test(e.name);
  const chapter=data.chapters.find(c=>c.start<=now&&now<c.end);
  const nextChapter=data.chapters.find(c=>c.start>now);
  const fields=[
    {name:'Registration',value:ts(data.reg),inline:true},
    {name:'KvK Start',value:ts(data.start),inline:true},
    {name:'KvK End',value:ts(data.end),inline:true},
    {name:'KvK Progress',value:'Day '+day+' / '+total+' · '+pct+'%\n'+'█'.repeat(Math.floor(pct/10))+'░'.repeat(10-Math.floor(pct/10))},
    {name:'📜 Current Chronicle',value:chapter?clean(chapter.name)+' — ends '+ts(chapter.end,'R'):nextChapter?'Next: '+clean(nextChapter.name)+' — '+ts(nextChapter.start,'R'):'No active chapter'},
    {name:'⚔️ Next Pass Opening',value:line(upcoming.find(pass))},
    {name:'🏛️ Next Ancient Ruins / Spring of Ra',value:line(upcoming.find(ruins))},
    {name:'🔥 Next Altar / Font of Ra',value:line(upcoming.find(altar))},
  ];
  const stages=data.stages.filter(s=>s.end>now&&now<data.start+6*DAY);
  if(stages.length)fields.push({name:'Pre-KvK Events',value:stages.map(s=>clean(s.name)+' — '+ts(s.start)+' → '+ts(s.end,'f')).join('\n')});
  const milestones=upcoming.filter(e=>pass(e)||['holy','civitas','strategy'].includes(e.cat)).slice(0,6);
  if(milestones.length)fields.push({name:'Upcoming Milestones',value:milestones.map(line).join('\n')});
  const embed={title:'⚔️ Live KvK Dashboard',url,color:0xd4aa52,description:'**'+clean(data.title)+'**\n'+clean(data.variant)+' · '+status,fields,footer:{text:'Timeline estimates • Not live game telemetry • Made by Vinc69cmAløT#1689'},timestamp:new Date(now).toISOString()};
  assert(fields.every(f=>f.value.length<=1024),'Discord field limit exceeded');
  assert(JSON.stringify(embed).length<6000,'Dashboard too large');
  return {username:'RoK Live KvK',embeds:[embed],allowed_mentions:{parse:[]}};
}
async function publish(body,action){
  const u=new URL(process.env.DISCORD_WEBHOOK_URL||'');
  assert(u.protocol==='https:'&&u.hostname==='discord.com'&&/^\/api\/webhooks\/\d+\/[\w.-]+\/?$/.test(u.pathname)&&!u.username&&!u.password&&!u.search&&!u.hash,'Invalid Discord webhook URL');
  const id=process.env.DISCORD_MESSAGE_ID||'';
  if(action==='create')assert(!id,'Message ID already configured; use update instead.');
  else assert(/^\d{17,22}$/.test(id),'Configure DISCORD_MESSAGE_ID before updating.');
  const endpoint=u.href.replace(/\/$/,'')+(action==='create'?'?wait=true':'/messages/'+id);
  let response;
  try { response=await fetch(endpoint,{method:action==='create'?'POST':'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify(action==='create'?body:{embeds:body.embeds,allowed_mentions:body.allowed_mentions}),signal:AbortSignal.timeout(20000)}); }
  catch { throw Error('Discord request failed; check connectivity and webhook configuration.'); }
  if(!response.ok)throw Error('Discord returned HTTP '+response.status+'. Check the webhook and message ID; no replacement message was created.');
  const result=await response.json();
  assert(/^\d{17,22}$/.test(result.id),'Discord did not return a message ID');
  console.log('Discord message '+(action==='create'?'created':'updated')+'. Message ID: '+result.id);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,'## Discord Dashboard\nMessage ID: `'+result.id+'`\n'+(action==='create'?'Save this as repository variable DISCORD_MESSAGE_ID before enabling scheduled updates.\n':'Updated existing message.\n'));
}
async function main(){
  const action=process.env.DASHBOARD_ACTION||'preview';
  assert(['preview','create','update','test'].includes(action),'Invalid action');
  const browser=await chromium.launch({headless:true});
  try {
    const context=await browser.newContext({timezoneId:'UTC'});
    const page=await context.newPage();
    if(action==='test'){
      for(const map of MAPS){
        const u=new URL(map+'.html',BASE);
        const first=await load(page,u);
        for(const v of first.variants){
          const q=new URL(u);
          q.searchParams.set(map==='march-of-the-legions'?'mode':'schema',v);
          const data=await load(page,q);
          for(const now of [data.reg-DAY,data.start+DAY,data.start+20*DAY,data.end+DAY])payload(data,q.href,now);
          console.log('PASS '+map+' / '+v);
        }
      }
      return;
    }
    const u=validateURL(process.env.KVK_TIMELINE_URL||'');
    const data=await load(page,u);
    const body=payload(data,u.href);
    if(action==='preview'){console.log(JSON.stringify(body,null,2));return;}
    await publish(body,action);
  } finally {await browser.close();}
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
