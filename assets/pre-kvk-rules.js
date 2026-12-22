/* Eve of the Crusade: decoded original localization and XLSC reward tables.
Sources: lc_kingdomwar_update.dat, lc_store(1).dat, exceldata_1114.bin
XLSC MD5 42fa896a844ac797250f0cf7c7d99840. */
(()=>{"use strict";
const compareProvider=typeof window.rokCompareTrainingTimelines==="function"?window.rokCompareTrainingTimelines:null;
const bar=compareProvider?document.querySelector("#preKvkPanel .heading"):document.getElementById("preEventDates");if(!bar)return;
const css=document.createElement("style");css.textContent=`
#preKvkRulesButton{white-space:nowrap;flex:none;font-size:12px;padding:7px 10px}
/* Match the Pre-KvK stage dividers between the two action buttons. */
#preEventDates > #preKvkPrepButton + #preKvkRulesButton,
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton + #preKvkRulesButton{position:relative}
#preEventDates > #preKvkPrepButton + #preKvkRulesButton::before,
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton + #preKvkRulesButton::before{content:"";position:absolute;top:0;bottom:0;left:-7px;width:0;border-left:1px solid var(--line,#526276);pointer-events:none}
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton + #preKvkRulesButton::before{left:-6px}
@media screen and (max-width:850px){
  #settingsPanel #preEventDates{
    display:grid;
    grid-template-columns:repeat(2,minmax(0,1fr));
    gap:10px;
  }
  #preEventDates > .pre-event-title,
  #preEventDates > .pre-event-stages{grid-column:1/-1}
  #preEventDates > #preKvkPrepButton,
  #preEventDates > #preKvkRulesButton{
    align-self:stretch;
    width:100%;
    min-width:0;
    min-height:44px;
    padding:8px 4px;
    font-size:12px;
    line-height:1.3;
    white-space:normal;
    overflow-wrap:anywhere;
  }
  #preEventDates > #preKvkPrepButton + #preKvkRulesButton::before{content:none}
}
@media(max-width:650px){#preKvkPanel > .heading.prep-heading > #preKvkPrepButton + #preKvkRulesButton::before{left:-4px}}

#preKvkRulesDialog{width:min(760px,calc(100% - 24px));max-height:85dvh;overflow:auto;background:var(--panel,#192533);color:var(--ink,#e8eef8);border:1px solid var(--line,#526276);border-radius:12px;padding:0;box-sizing:border-box}
#preKvkRulesDialog::backdrop{background:#0009}
#preKvkRulesDialog .pre-rules-head{position:sticky;top:0;background:var(--panel,#192533);z-index:1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid var(--line,#526276)}
#preKvkRulesDialog h2{margin:0;font-size:19px;color:inherit}
#preKvkRulesDialog h3{margin:14px 0 7px;font-size:16px;color:inherit}
#preKvkRulesDialog .pre-rules-body{padding:0 18px 18px;line-height:1.55;font-size:14px}
#preKvkRulesDialog .pre-rules-section{margin-top:12px;padding:12px;border:1px solid var(--line,#526276);border-radius:8px}
#preKvkRulesDialog table{width:100%;border-collapse:collapse;font-size:13px}
#preKvkRulesDialog th,#preKvkRulesDialog td{padding:6px;border-bottom:1px solid var(--line,#526276);text-align:left;white-space:normal}
#preKvkRulesDialog td:last-child,#preKvkRulesDialog th:last-child{text-align:right;font-variant-numeric:tabular-nums}
#preKvkRulesDialog summary{cursor:pointer;font-weight:700;padding:8px 0}
#preKvkRulesDialog p{margin:8px 0}
@media(max-width:700px){#preKvkRulesButton{align-self:flex-end}#preKvkRulesDialog .pre-rules-body{padding:0 10px 12px}}

#preKvkRulesDialog .reward-list{display:grid;gap:6px;margin:6px 0 12px}
#preKvkRulesDialog .reward-row{display:flex;align-items:center;gap:11px;padding:7px 10px;border:1px solid var(--line,#526276);border-radius:8px;min-width:0;background:var(--bg,#101a27)}
#preKvkRulesDialog .reward-icon{position:relative;width:48px;height:48px;flex:0 0 48px;overflow:hidden;border-radius:7px;isolation:isolate;box-shadow:0 1px 3px #0009}
#preKvkRulesDialog .reward-icon::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;border:4px solid #e6a51a;border-top-color:#ffe77a;border-left-color:#ffd34c;border-right-color:#bd790c;border-bottom-color:#a66a08;border-radius:7px;box-shadow:inset 0 0 0 1px #fff0a1,inset 0 0 3px 2px #70420799,inset 0 1px 1px #fff4bb}
#preKvkRulesDialog .reward-sprite{position:absolute;inset:0;background-image:url("./assets/pre-kvk-reward-icons.webp?v=1.3.110");background-size:800% 500%;background-repeat:no-repeat}
#preKvkRulesDialog .reward-sprite.item{inset:4px}
#preKvkRulesDialog .reward-info{flex:1;min-width:0;line-height:1.3}
#preKvkRulesDialog .reward-info b{display:block;color:var(--ink,#e8eef8);overflow-wrap:anywhere;font-size:13px}
#preKvkRulesDialog .reward-qty{font-size:12px;color:var(--muted,#a9b5c6)}
#preKvkRulesDialog .reward-rate{white-space:nowrap;font-weight:750;color:#dfb767;font-variant-numeric:tabular-nums;font-size:14px}
[data-theme="light"] #preKvkRulesDialog .reward-rate{color:#805b1a}
#preKvkRulesDialog .reward-heading{display:flex;align-items:center;gap:10px}
@media(max-width:420px){#preKvkRulesDialog .reward-row{gap:7px;padding:6px}#preKvkRulesDialog .reward-icon{width:42px;height:42px;flex-basis:42px}#preKvkRulesDialog .reward-rate{font-size:12px}}

#preKvkRulesDialog .pre-rules-head{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;z-index:5}
#preKvkRulesDialog .pre-rules-tabs{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
#preKvkRulesDialog .pre-rules-tab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;min-height:62px;padding:7px 4px;box-sizing:border-box;border:1px solid var(--line,#526276);border-radius:8px;background:var(--bg,#101a27);color:var(--ink,#e8eef8);text-align:center;white-space:normal;line-height:1.2;font-size:12px;cursor:pointer}
#preKvkRulesDialog .pre-rules-tab .stage-label{font-size:10px;font-weight:600;opacity:.85}
#preKvkRulesDialog .pre-rules-tab .stage-name{font-weight:750;overflow-wrap:anywhere}
#preKvkRulesDialog .pre-rules-tab[aria-selected="true"]{border-color:#dfb767;box-shadow:inset 0 0 0 1px #dfb767;background:#344052;color:#ffe1a0}
[data-theme="light"] #preKvkRulesDialog .pre-rules-tab[aria-selected="true"]{background:#fff0ce;color:#67470e;border-color:#a97928;box-shadow:inset 0 0 0 1px #a97928}
#preKvkRulesDialog .pre-rules-tab:focus-visible{outline:2px solid #dfb767;outline-offset:2px}
#preKvkRulesDialog .pre-rules-section[hidden]{display:none!important}
#preKvkRulesDialog .pre-rules-section h3:first-child{margin-top:0}
@media(max-width:560px){#preKvkRulesDialog .pre-rules-head{padding:10px;gap:8px}#preKvkRulesDialog h2{font-size:16px}#preKvkRulesDialog .pre-rules-tabs{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}#preKvkRulesDialog .pre-rules-tab{min-height:50px}}

#preKvkRulesDialog .reward-cards{display:grid;gap:12px;margin-top:16px}
#preKvkRulesDialog .reward-card{min-width:0;padding:12px;border:1px solid var(--line,#526276);border-radius:10px;background:var(--bg,#101a27)}
#preKvkRulesDialog .reward-card-header{display:flex;align-items:center;gap:11px;min-width:0}
#preKvkRulesDialog .reward-card-title{flex:1;min-width:0;line-height:1.35}
#preKvkRulesDialog .reward-card-title strong{display:block;font-size:15px;color:var(--ink,#e8eef8);overflow-wrap:anywhere}
#preKvkRulesDialog .reward-card-subtitle{display:block;font-size:12px;font-weight:400;color:var(--muted,#a9b5c6);margin-top:3px}
#preKvkRulesDialog .reward-card summary.reward-card-header{list-style:none;padding:0;cursor:pointer}
#preKvkRulesDialog .reward-card summary::-webkit-details-marker{display:none}
#preKvkRulesDialog .reward-chevron{flex:0 0 9px;width:9px;height:9px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin:0 4px 4px 2px;color:var(--muted,#a9b5c6)}
#preKvkRulesDialog details[open]>summary .reward-chevron{transform:rotate(225deg);margin-top:5px;margin-bottom:0}
#preKvkRulesDialog .reward-card> .reward-list{margin-top:12px;margin-bottom:0}
#preKvkRulesDialog .reward-pools{display:grid;gap:7px;margin-top:12px}
#preKvkRulesDialog .reward-pool{min-width:0;border:1px solid var(--line,#526276);border-radius:8px;overflow:hidden;background:var(--panel,#192533)}
#preKvkRulesDialog .reward-pool>summary{list-style:none;display:flex;align-items:center;gap:9px;padding:10px;line-height:1.35;color:var(--ink,#e8eef8)}
#preKvkRulesDialog .reward-pool>summary .reward-icon{width:34px;height:34px;flex-basis:34px}
#preKvkRulesDialog .reward-pool-title{flex:1;min-width:0;font-size:13px;overflow-wrap:anywhere}
#preKvkRulesDialog .reward-pool-count{font-size:11px;color:var(--muted,#a9b5c6);font-weight:500;white-space:nowrap;font-variant-numeric:tabular-nums}
#preKvkRulesDialog .reward-pool[open]>summary{border-bottom:1px solid var(--line,#526276)}
#preKvkRulesDialog .reward-pool>.reward-list{padding:8px;margin:0}
#preKvkRulesDialog .reward-note{margin-top:10px;font-size:12px;color:var(--muted,#a9b5c6)}
#preKvkRulesDialog .reward-note>summary{padding:3px 0;font-size:12px}
#preKvkRulesDialog .reward-note p{font-size:12px;line-height:1.45;margin:5px 0 0}
#preKvkRulesDialog .reward-card summary:focus-visible{outline:2px solid #dfb767;outline-offset:-2px;border-radius:6px}
@media(max-width:420px){#preKvkRulesDialog .reward-card{padding:9px}#preKvkRulesDialog .reward-pool>summary{gap:7px;padding:8px}#preKvkRulesDialog .reward-pool-count{font-size:10px}#preKvkRulesDialog .reward-pool-title{font-size:12px}#preKvkRulesDialog .reward-pool>summary .reward-icon{width:30px;height:30px;flex-basis:30px}}

@media print{#preKvkRulesButton,#preKvkRulesDialog{display:none!important}}
`;document.head.append(css);
const button=document.createElement("button");button.id="preKvkRulesButton";button.type="button";button.className="no-print";button.textContent="Rules & Rewards";bar.append(button);

const prepCss=document.createElement("style");prepCss.textContent=`
#preKvkPrepButton{white-space:nowrap;flex:none;font-size:12px;padding:7px 10px}
#preKvkPanel > .heading.prep-heading{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;align-items:center}
#preKvkPanel > .heading.prep-heading > h2{grid-column:1/3;min-width:0}
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton{grid-column:3;justify-self:center;width:min(100%,236px);min-height:40px;padding:8px 14px;font-size:14px;font-weight:750;background:#a77b32;color:#fff;border:1px solid #d6b36c;box-shadow:0 1px 5px #0002}
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton:hover:not(:disabled){background:#916526;color:#fff}
@media(max-width:650px){#preKvkPanel > .heading.prep-heading{gap:6px}#preKvkPanel > .heading.prep-heading > #preKvkPrepButton{font-size:11px;padding:7px 4px;white-space:normal;line-height:1.2;min-height:34px}}

#preKvkPrepDialog{width:min(920px,calc(100% - 24px));max-height:88dvh;overflow:auto;background:var(--panel,#192533);color:var(--ink,#e8eef8);border:1px solid var(--line,#526276);border-radius:14px;padding:18px;box-sizing:border-box}
#preKvkPrepDialog::backdrop{background:#0009}
#preKvkPrepDialog .prep-head,#preKvkPrepDialog .prep-controls{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
#preKvkPrepDialog h2{margin:0;font-size:23px;line-height:1.25;color:inherit}
#preKvkPrepDialog .prep-head{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:12px}
#preKvkPrepDialog .prep-head>.prep-close{grid-column:2;grid-row:1;justify-self:end;align-self:start;white-space:nowrap}
#preKvkPrepDialog .prep-head>.prep-actions{grid-column:1/-1;grid-row:2;justify-content:flex-start}
#preKvkPrepDialog .prep-head>h2{grid-column:1;grid-row:1;min-width:0}
#preKvkPrepDialog .prep-controls{margin:14px 0}
#preKvkPrepDialog .prep-controls label{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:650}
#preKvkPrepDialog input{width:96px;padding:9px 10px;border:1px solid var(--line,#526276);border-radius:8px;color:var(--ink,#e8eef8);background:var(--bg,#101a27);font-size:15px;font-weight:700;box-sizing:border-box}
#preKvkPrepDialog .prep-stage{padding:14px;border:1px solid var(--line,#526276);border-radius:10px;background:var(--bg,#101a27);font-size:13px;color:var(--muted,#a9b5c6);line-height:1.35;min-width:0}
#preKvkPrepDialog .prep-stage strong{display:block;font-size:19px;color:var(--ink,#e8eef8);margin-top:7px;line-height:1.3;font-variant-numeric:tabular-nums}
#preKvkPrepDialog .prep-stage strong span{display:block;font-size:14px;font-weight:650;margin-top:3px;color:var(--muted,#a9b5c6)}
#preKvkPrepDialog .prep-dates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:16px 0}
#preKvkPrepDialog .prep-dates .prep-stage:last-child{border-color:#b08b49}
#preKvkPrepDialog .prep-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}

#preKvkPrepDialog #prepExportPng{font-weight:750;border-color:#ad8749}
#preKvkPrepDialog table{width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;border:1px solid var(--line,#526276);border-radius:10px;overflow:hidden;font-size:14px}
#preKvkPrepDialog th,#preKvkPrepDialog td{padding:12px 8px;text-align:center;vertical-align:middle;border-bottom:1px solid var(--line,#526276);border-right:1px solid var(--line,#526276);overflow-wrap:normal;font-variant-numeric:tabular-nums}
#preKvkPrepDialog thead th{background:#334a66;color:#f5f8fc;font-size:16px;font-weight:750}
#preKvkPrepDialog th:first-child{width:13%}
#preKvkPrepDialog tr:last-child td{border-bottom:0}
#preKvkPrepDialog th:last-child,#preKvkPrepDialog td:last-child{border-right:0}
#preKvkPrepDialog tbody td{background:var(--bg,#101a27);padding:14px 7px}
#preKvkPrepDialog tbody td:nth-child(2){background:color-mix(in srgb,var(--bg,#101a27) 90%,#527eae)}
#preKvkPrepDialog tbody td:nth-child(3){background:color-mix(in srgb,var(--bg,#101a27) 93%,#508a77)}
#preKvkPrepDialog tbody td:nth-child(4){background:color-mix(in srgb,var(--bg,#101a27) 90%,#ae884b)}
#preKvkPrepDialog .prep-count{display:inline-block;padding:6px 12px;border-radius:8px;font-size:20px;font-weight:800;line-height:1.2;color:#fff;background:#355778;white-space:nowrap}
#preKvkPrepDialog tr:nth-child(2) .prep-count{background:#466b5e}
#preKvkPrepDialog tr:nth-child(3) .prep-count{background:#87642e}
#preKvkPrepDialog .prep-date{display:block;font-size:18px;line-height:1.3;font-weight:750;color:var(--ink,#e8eef8)}
#preKvkPrepDialog .prep-time{display:block;font-size:19px;line-height:1.35;font-weight:800;color:#dfb767;margin-top:3px;white-space:nowrap}
#preKvkPrepDialog .prep-duration{display:inline-block;margin-top:7px;padding:4px 8px;border-radius:999px;border:1px solid var(--line,#526276);font-size:12px;line-height:1.3;font-weight:600;background:var(--panel,#192533);color:var(--ink,#e8eef8);white-space:nowrap}
[data-theme="light"] #preKvkPrepDialog .prep-time{color:#805710}
@media(max-width:650px){#preKvkPrepDialog{width:calc(100% - 12px);padding:10px}#preKvkPrepDialog h2{font-size:18px}#preKvkPrepDialog .prep-dates{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:12px 0}#preKvkPrepDialog .prep-stage{padding:9px;font-size:11px}#preKvkPrepDialog .prep-stage strong{font-size:15px}#preKvkPrepDialog .prep-stage strong span{font-size:12px}#preKvkPrepDialog .prep-dates .prep-stage:last-child{grid-column:1/-1}#preKvkPrepDialog th,#preKvkPrepDialog tbody td{padding:10px 3px}#preKvkPrepDialog thead th{font-size:12px}#preKvkPrepDialog .prep-count{font-size:13px;padding:5px 4px}#preKvkPrepDialog .prep-date{font-size:12px}#preKvkPrepDialog .prep-time{font-size:12px;white-space:normal}#preKvkPrepDialog .prep-duration{font-size:10px;padding:3px 4px;white-space:normal}#preKvkPrepButton{font-size:11px}}
@media print{#preKvkPrepButton,#preKvkPrepDialog{display:none!important}}

/* Comparison uses the same Rules & Rewards dialog without hiding Training Prep. */
#preKvkPanel > .heading.prep-heading{grid-template-columns:minmax(0,1fr) minmax(0,236px) minmax(0,236px)}
#preKvkPanel > .heading.prep-heading > h2{grid-column:1}
#preKvkPanel > .heading.prep-heading > #preKvkPrepButton{grid-column:2;width:100%}
#preKvkPanel > .heading.prep-heading > #preKvkRulesButton{grid-column:3;width:100%;min-height:40px;white-space:normal}
#registrationPanel .heading:has(> #preKvkRulesButton){flex-wrap:wrap}
@media(max-width:650px){#preKvkPanel > .heading.prep-heading{grid-template-columns:repeat(2,minmax(0,1fr))}#preKvkPanel > .heading.prep-heading > h2{grid-column:1/-1}#preKvkPanel > .heading.prep-heading > #preKvkPrepButton{grid-column:1}#preKvkPanel > .heading.prep-heading > #preKvkRulesButton{grid-column:2;min-height:34px;font-size:11px}}
`;document.head.append(prepCss);
const prepBtn=document.createElement("button");prepBtn.type="button";prepBtn.id="preKvkPrepButton";prepBtn.className="no-print";prepBtn.textContent="Training Prep";bar.insertBefore(prepBtn,button);
const prepDialog=document.createElement("dialog");prepDialog.id="preKvkPrepDialog";prepDialog.className="no-print";prepDialog.setAttribute("aria-labelledby","preKvkPrepTitle");
prepDialog.innerHTML='<div class="prep-head"><h2 id="preKvkPrepTitle">Pre-KvK Training Preparation</h2><button type="button" class="prep-close">Close</button><div class="prep-actions"><button type="button" id="prepExportPng">Export PNG</button></div></div><div class="prep-dates"><div class="prep-stage">KvK Registration (UTC)<strong id="prepRegistration">—</strong></div><div class="prep-stage">KvK Start (UTC)<strong id="prepKvkStart">—</strong></div><div class="prep-stage">Stage 3 · Troop Training (UTC)<strong id="prepStageStart">—</strong></div></div><div class="prep-controls"><label>Training Speed (%) <input id="prepTrainingSpeed" type="number" min="0" max="10000" step="1" value="100" inputmode="decimal"></label><button type="button" id="prepResetSpeed">Reset</button></div><table aria-label="Training start dates in UTC"><thead><tr><th>Troops</th><th>T5</th><th>T4</th><th>T4 → T5</th></tr></thead><tbody id="prepTrainingRows"></tbody></table>';
document.body.append(prepDialog);
function prepSelected(){return compareProvider?compareProvider():null}
function syncPrepCompare(){if(!compareProvider)return;const item=prepSelected();prepBtn.disabled=!item||![item.reg,item.base,item.start].every(Number.isFinite);const panel=document.getElementById("preKvkPanel"),target=panel?.hidden?document.querySelector("#registrationPanel .heading"):bar;if(target){if(prepBtn.parentElement!==target)target.append(prepBtn);if(button.parentElement!==target)target.append(button);}bar.classList.toggle("prep-heading",prepBtn.parentElement===bar)}
if(compareProvider){const card=prepDialog.querySelector("#prepKvkStart").parentElement;card.firstChild.textContent="KvK Start · Normal (UTC)";}
const prepSpeed=prepDialog.querySelector("#prepTrainingSpeed"),prepRows=prepDialog.querySelector("#prepTrainingRows"),prepStage=prepDialog.querySelector("#prepStageStart");
const prepStages=document.getElementById("preEventStages");
function prepRangeStart(index){const range=prepStages?.querySelectorAll(".pre-event-stage")[index]?.querySelector("span")?.title;return Date.parse((range||"").split(" – ")[0])}
function prepStart(){return compareProvider?(prepSelected()?.start??NaN):prepRangeStart(2)}
function prepReg(){if(compareProvider)return prepSelected()?.reg??NaN;const val=(document.getElementById("registration")||document.getElementById("reg"))?.value;return val?Date.parse(val+"T00:00:00Z"):NaN}
function prepKvkStart(){if(compareProvider)return prepSelected()?.base??NaN;const val=document.getElementById("start")?.value;return val?Date.parse(val+"Z"):NaN}
function prepStoryTitle(){if(compareProvider)return "Normal KvK Schedule";const field=document.getElementById("timelineTitle")||document.getElementById("title");return field?.value?.trim()||field?.placeholder||document.title.split(" · ")[0]}
function prepCurrentSpeed(){return Math.max(0,Math.min(10000,Number(prepSpeed.value)||0))}
function prepSeconds(n,base,speed){return Math.ceil(n*base/(1+speed/100))}
function prepDateLabel(ms,withTime=true){return Number.isFinite(ms)?(withTime?prepDateParts(ms).join(" · "):prepDateParts(ms)[0]):"—"}
const prepDateFmt=new Intl.DateTimeFormat("en-GB",{day:"2-digit",month:"short",year:"numeric",timeZone:"UTC"});
function prepDateParts(ms){const d=new Date(ms);return [prepDateFmt.format(d),d.toISOString().slice(11,19)+" UTC"]}
function prepDuration(seconds){const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60),s=seconds%60;return (d?d+"d ":"")+[h,m,s].map(x=>String(x).padStart(2,"0")).join(":")}
function prepDateCard(el,ms,withTime=true){el.replaceChildren();if(!Number.isFinite(ms)){el.textContent="—";return}const [date,time]=prepDateParts(ms);el.textContent=date;if(withTime){const line=document.createElement("span");line.textContent=time;el.append(line)}}
function renderPrep(){const start=prepStart(),speed=prepCurrentSpeed();prepDateCard(prepDialog.querySelector("#prepRegistration"),prepReg(),false);prepDateCard(prepDialog.querySelector("#prepKvkStart"),prepKvkStart());prepDialog.querySelector("#prepExportPng").disabled=![prepReg(),prepKvkStart(),start].every(Number.isFinite);prepDialog.querySelector("#prepBuffPlanButton").disabled=!Number.isFinite(start);if(buffPlanDialog.open)renderBuffPlan();prepDateCard(prepStage,start);prepRows.replaceChildren();for(const n of [12000,22000,52000]){const tr=document.createElement("tr"),th=document.createElement("td");const count=document.createElement("span");count.className="prep-count";count.textContent=n/1000+"K";th.append(count);tr.append(th);for(const base of [120,80,40]){const td=document.createElement("td"),seconds=prepSeconds(n,base,speed);if(Number.isFinite(start)){for(const [i,part] of prepDateParts(start-seconds*1000).entries()){const line=document.createElement("strong");line.className=i===0?"prep-date":"prep-time";line.textContent=part;td.append(line)}}else{td.textContent="—"}const duration=document.createElement("small");duration.className="prep-duration";duration.textContent=prepDuration(seconds);td.append(duration);tr.append(td)}prepRows.append(tr)}}

function prepExport(){
  const start=prepStart(),reg=prepReg(),kvk=prepKvkStart(),speed=prepCurrentSpeed();
  if(![start,reg,kvk].every(Number.isFinite))return;
  const btn=prepDialog.querySelector("#prepExportPng");btn.disabled=true;
  const canvas=document.createElement("canvas"),W=1500,H=750,SCALE=2;canvas.width=W*SCALE;canvas.height=H*SCALE;
  try{
    const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");ctx.scale(SCALE,SCALE);
    const C={bg:"#101923",panel:"#1b2939",cell:"#152231",line:"#43556a",gold:"#dfb767",ink:"#eef3fa",muted:"#aebed0"};
    function rect(x,y,w,h,fill,stroke){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}}
    function txt(value,x,y,size=22,weight=500,color=C.ink,align="left",maxWidth){ctx.font=weight+" "+size+"px system-ui, sans-serif";ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=color;if(maxWidth)ctx.fillText(String(value),x,y,maxWidth);else ctx.fillText(String(value),x,y)}
    rect(0,0,W,H,C.bg);rect(0,0,W,7,C.gold);
    txt("Pre-KvK Training Preparation",36,49,36,750,C.ink,"left",W-72);
    txt(prepStoryTitle(),36,91,23,600,C.gold,"left",W-72);
    const dateCards=[["KvK Registration (UTC)",[prepDateParts(reg)[0]]],[compareProvider?"KvK Start · Normal (UTC)":"KvK Start (UTC)",prepDateParts(kvk)],["Stage 3 · Troop Training (UTC)",prepDateParts(start)]];
    const cardW=(W-72-24)/3;
    dateCards.forEach(([label,value],i)=>{const x=36+i*(cardW+12);rect(x,115,cardW,99,C.panel,i===2?C.gold:C.line);txt(label,x+15,137,17,600,C.muted,"left",cardW-30);txt(value[0],x+15,165,24,750,C.ink,"left",cardW-30);if(value[1])txt(value[1],x+15,192,19,650,C.muted,"left",cardW-30)});
    txt("Training Speed: "+speed+"%",36,244,23,700,C.gold);
    txt("All start dates and times in UTC",W-36,244,19,500,C.muted,"right");
    const x0=36,y0=273,width=W-72,first=170,other=(width-first)/3,head=54,rowH=121;
    const columns=[first,other,other,other],labels=["Troops","T5","T4","T4 → T5"];
    let x=x0;columns.forEach((w,i)=>{rect(x,y0,w,head,C.panel,C.line);txt(labels[i],x+w/2,y0+head/2,24,750,C.gold,"center");x+=w});
    [12000,22000,52000].forEach((n,i)=>{const y=y0+head+i*rowH;let xx=x0;rect(xx,y,first,rowH,C.panel,C.line);rect(xx+24,y+rowH/2-23,first-48,46,["#355778","#466b5e","#87642e"][i]);txt(n/1000+"K",xx+first/2,y+rowH/2,28,800,"#ffffff","center");xx+=first;
      [120,80,40].forEach(base=>{const sec=prepSeconds(n,base,speed),parts=prepDateParts(start-sec*1000);rect(xx,y,other,rowH,base===120?"#19293d":base===80?"#192c2c":"#2c2926",C.line);txt(parts[0],xx+other/2,y+27,26,750,C.ink,"center");txt(parts[1],xx+other/2,y+58,27,800,C.gold,"center");rect(xx+other/2-102,y+83,204,29,C.panel,C.line);txt(prepDuration(sec),xx+other/2,y+97,18,650,C.ink,"center");xx+=other})});
    rect(36,710,W-72,1,C.line);
    txt("RoK Timeline Planer · Made by Vinc69cmAløT#1689",36,731,18,650,C.gold,"left",W-72);
    const safeTitle=prepStoryTitle().replace(/[^a-zA-Z0-9_-]+/g,"_").replace(/^_+|_+$/g,"").slice(0,75)||"RoK";
    canvas.toBlob(blob=>{try{if(!blob)throw Error("PNG encoding failed");const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=safeTitle+"_Training_Prep_"+new Date(reg).toISOString().slice(0,10)+".png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(err){alert("PNG export failed: "+err.message)}finally{canvas.width=canvas.height=1;renderPrep()}},"image/png");
  }catch(err){canvas.width=canvas.height=1;renderPrep();alert("PNG export failed: "+err.message)}
}
prepDialog.querySelector("#prepExportPng").addEventListener("click",prepExport);

/* Training Buff Plan: exact UTC start windows, using the existing training calculation. */
const buffPlanCss=document.createElement("style");
buffPlanCss.textContent=`
#prepBuffPlanButton{border-color:#ad8749;font-weight:750}
#preKvkBuffPlanDialog{width:min(1440px,calc(100% - 20px));max-height:91dvh;overflow:auto;background:var(--panel,#192533);color:var(--ink,#e8eef8);border:1px solid var(--line,#526276);border-radius:12px;padding:0;box-sizing:border-box}
#preKvkBuffPlanDialog::backdrop{background:#0009}
#preKvkBuffPlanDialog .buff-head{position:sticky;top:0;z-index:2;background:var(--panel,#192533);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:14px 18px;border-bottom:1px solid var(--line,#526276)}
#preKvkBuffPlanDialog h2{font-size:20px;margin:0;color:inherit}
#preKvkBuffPlanDialog .buff-actions{display:flex;gap:8px;flex-wrap:wrap}
#preKvkBuffPlanDialog .buff-body{padding:14px 18px 18px}
#preKvkBuffPlanDialog .buff-meta{font-size:13px;font-weight:650;color:var(--muted,#a9b5c6);margin:0 0 8px;line-height:1.5}
#preKvkBuffPlanDialog .buff-help{font-size:12px;color:var(--muted,#a9b5c6);margin:8px 0 12px;line-height:1.5}
#preKvkBuffPlanDialog .buff-filters{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;align-items:center}
#preKvkBuffPlanDialog .buff-filter{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line,#526276);background:var(--bg,#101a27);border-radius:6px;padding:6px 9px;font-size:12px;cursor:pointer}
#preKvkBuffPlanDialog .buff-filter input{width:15px;height:15px;margin:0;accent-color:#33824a}
#preKvkBuffPlanDialog .buff-calendar{display:grid;grid-template-columns:repeat(var(--buff-months,1),minmax(300px,1fr));gap:12px;overflow-x:auto;align-items:stretch;width:100%;min-width:0;box-sizing:border-box;padding-bottom:6px}
#preKvkBuffPlanDialog .buff-month{border:1px solid var(--line,#526276);border-radius:7px;overflow:hidden;background:var(--bg,#101a27);min-width:0;width:100%;margin:0;padding:0;box-sizing:border-box;display:flex;flex-direction:column}
#preKvkBuffPlanDialog .buff-month-title{background:#593b1b;color:#fff4dc;text-align:center;margin:0;padding:8px;font-size:17px;font-weight:800;letter-spacing:.3px}
#preKvkBuffPlanDialog .buff-day{display:grid;grid-template-columns:62px minmax(0,1fr);height:var(--buff-row-height,31px);min-height:var(--buff-row-height,31px);box-sizing:border-box;flex:none;border-top:1px solid var(--line,#526276)}
#preKvkBuffPlanDialog .buff-date{display:grid;grid-template-columns:24px 1fr;align-items:center;padding:5px 6px;font-size:13px;font-weight:650;border-right:1px solid var(--line,#526276);font-variant-numeric:tabular-nums}
#preKvkBuffPlanDialog .buff-date span:last-child{color:var(--muted,#a9b5c6)}
#preKvkBuffPlanDialog .buff-content{display:grid;align-content:center;gap:2px;min-width:0;padding:2px}
#preKvkBuffPlanDialog .buff-block{display:flex;justify-content:center;align-items:center;text-align:center;padding:5px 6px;min-height:24px;box-sizing:border-box;color:#fff;font-size:12px;font-weight:700;line-height:1.2;border-radius:3px}
#preKvkBuffPlanDialog .buff-block.training{background:#26733c}
#preKvkBuffPlanDialog .buff-block.event{background:#a62d2d}
#preKvkBuffPlanDialog .buff-block{height:26px;min-height:26px;max-height:26px;white-space:nowrap;overflow:hidden}
#preKvkBuffPlanDialog .buff-day.empty{visibility:hidden}
#preKvkBuffPlanDialog .buff-dates{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-bottom:12px}
#preKvkBuffPlanDialog .buff-date-card{padding:10px 12px;border:1px solid var(--line,#526276);border-radius:7px;background:var(--bg,#101a27);min-width:0;box-sizing:border-box;font-size:12px;color:var(--muted,#a9b5c6)}
#preKvkBuffPlanDialog .buff-date-card strong{display:block;color:var(--ink,#e8eef8);font-size:16px;margin-top:4px;line-height:1.35;overflow-wrap:anywhere}
#preKvkBuffPlanDialog .buff-date-card:last-child{border-color:#ad8749}
@media(max-width:550px){#preKvkBuffPlanDialog .buff-dates{gap:5px}#preKvkBuffPlanDialog .buff-date-card{padding:7px;font-size:11px}#preKvkBuffPlanDialog .buff-date-card strong{font-size:12px}}
#preKvkBuffPlanDialog .buff-footer{margin:14px 0 0;color:var(--muted,#a9b5c6);font-size:11px;text-align:right}
@media(max-width:550px){#preKvkBuffPlanDialog .buff-body{padding:10px}#preKvkBuffPlanDialog .buff-head{padding:10px}#preKvkBuffPlanDialog .buff-day{grid-template-columns:65px minmax(0,1fr)}#preKvkBuffPlanDialog .buff-date{grid-template-columns:25px 1fr;padding:4px;font-size:12px}#preKvkBuffPlanDialog .buff-block{flex-wrap:wrap;gap:2px;padding:5px 6px;font-size:12px}#preKvkBuffPlanDialog .buff-calendar{grid-template-columns:repeat(var(--buff-months,1),minmax(300px,1fr))}}
#preKvkBuffPlanDialog .buff-mobile-nav{display:none}
@media screen and (max-width:760px){
 #preKvkBuffPlanDialog{width:calc(100% - 12px);max-width:calc(100% - 12px);max-height:calc(100dvh - 16px);border-radius:11px;overflow-x:hidden;overscroll-behavior:contain}
 #preKvkBuffPlanDialog .buff-head{padding:9px 10px;gap:6px;flex-wrap:nowrap}
 #preKvkBuffPlanDialog h2{font-size:clamp(14px,4.2vw,19px);line-height:1.2}
 #preKvkBuffPlanDialog .buff-actions{gap:5px;flex-wrap:nowrap;flex:none}
 #preKvkBuffPlanDialog .buff-actions button{font-size:12px;padding:7px 9px;min-height:36px;margin:0;white-space:nowrap;min-width:0}
 #preKvkBuffPlanDialog .buff-body{padding:9px;min-width:0;box-sizing:border-box}
 #preKvkBuffPlanDialog .buff-dates{grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-bottom:8px}
 #preKvkBuffPlanDialog .buff-date-card{padding:6px 8px;font-size:11px;line-height:1.3}
 #preKvkBuffPlanDialog .buff-date-card strong{font-size:13px;margin-top:3px}
 #preKvkBuffPlanDialog .buff-date-card:last-child{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;gap:5px;flex-wrap:wrap}
 #preKvkBuffPlanDialog .buff-date-card:last-child strong{margin:0}
 #preKvkBuffPlanDialog .buff-meta{font-size:12px;margin:0 0 5px}
 #preKvkBuffPlanDialog .buff-filters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:5px 0 9px}
 #preKvkBuffPlanDialog .buff-filter{display:flex;justify-content:center;gap:4px;min-width:0;min-height:34px;padding:4px 3px;font-size:11px;font-weight:650;line-height:1.2;white-space:nowrap;box-sizing:border-box}
 #preKvkBuffPlanDialog .buff-filter input{appearance:auto;-webkit-appearance:checkbox;width:14px!important;height:14px!important;min-width:14px!important;min-height:14px!important;max-width:14px;padding:0!important;margin:0!important;flex:0 0 14px;accent-color:#33824a}
 #preKvkBuffPlanDialog .buff-mobile-nav{display:grid;grid-template-columns:38px minmax(0,1fr) 38px;gap:6px;align-items:center;margin:0 0 6px}
 #preKvkBuffPlanDialog .buff-mobile-nav[hidden]{display:none}
 #preKvkBuffPlanDialog .buff-mobile-nav button{padding:4px;margin:0;min-width:0;min-height:38px;font-size:20px;line-height:1}
 #preKvkBuffPlanDialog .buff-mobile-nav button:disabled{opacity:.35}
 #preKvkBuffPlanDialog .buff-month-select{width:100%;min-width:0;max-width:100%;height:38px;box-sizing:border-box;font-size:16px;padding:4px 6px;background:var(--bg,#101a27);color:var(--ink,#e8eef8);border:1px solid var(--line,#526276);border-radius:6px}
 #preKvkBuffPlanDialog .buff-mobile-nav .buff-all-days{grid-column:1/-1;display:flex;align-items:center;justify-content:flex-end;gap:6px;font-size:11px;color:var(--muted,#a9b5c6)}
 #preKvkBuffPlanDialog .buff-all-days input{appearance:auto;-webkit-appearance:checkbox;width:14px!important;height:14px!important;min-width:14px!important;min-height:14px!important;padding:0!important;margin:0!important;accent-color:#33824a}
 #preKvkBuffPlanDialog .buff-calendar{display:block;overflow:visible;padding:0}
 #preKvkBuffPlanDialog .buff-month:not(.buff-mobile-active){display:none}
 #preKvkBuffPlanDialog .buff-month-title{font-size:15px;padding:7px}
 #preKvkBuffPlanDialog .buff-day{grid-template-columns:48px minmax(0,1fr);height:auto;min-height:25px}
 #preKvkBuffPlanDialog .buff-day.empty{display:none}
 #preKvkBuffPlanDialog .buff-calendar.buff-compact-days .buff-day.buff-outside-active{display:none}
 #preKvkBuffPlanDialog .buff-date{grid-template-columns:18px 1fr;padding:3px 4px;font-size:12px}
 #preKvkBuffPlanDialog .buff-content{gap:2px;padding:2px}
 #preKvkBuffPlanDialog .buff-block{height:auto;min-height:24px;max-height:none;white-space:normal;overflow-wrap:anywhere;line-height:1.25;font-size:12px;padding:4px 5px}
 #preKvkBuffPlanDialog .buff-footer{margin:8px 0 0;font-size:10px}
}
@media screen and (max-width:350px){
 #preKvkBuffPlanDialog .buff-head{flex-wrap:wrap}
 #preKvkBuffPlanDialog .buff-actions{margin-left:auto}
 #preKvkBuffPlanDialog .buff-filter{font-size:10px;gap:3px}
}
@media print{#preKvkBuffPlanDialog{display:none!important}}
`;document.head.append(buffPlanCss);
const buffPlanButton=document.createElement("button");buffPlanButton.type="button";buffPlanButton.id="prepBuffPlanButton";buffPlanButton.textContent="Create Training Buff Plan";
prepDialog.querySelector("#prepExportPng").before(buffPlanButton);
const buffPlanDialog=document.createElement("dialog");buffPlanDialog.id="preKvkBuffPlanDialog";buffPlanDialog.className="no-print";buffPlanDialog.setAttribute("aria-labelledby","buffPlanTitle");
buffPlanDialog.innerHTML='<div class="buff-head"><h2 id="buffPlanTitle">Training Buff Plan</h2><div class="buff-actions"><button type="button" id="buffPlanExport">Export PNG</button><button type="button" id="buffPlanClose">Close</button></div></div><div class="buff-body"><div class="buff-dates" aria-label="KvK dates (UTC)"></div><p class="buff-meta"></p><div class="buff-filters" aria-label="Training filters"></div><div class="buff-mobile-nav" hidden><button type="button" class="buff-prev-month" aria-label="Previous month">‹</button><select class="buff-month-select" aria-label="Select month"></select><button type="button" class="buff-next-month" aria-label="Next month">›</button><label class="buff-all-days"><input type="checkbox"> Show all days</label></div><div class="buff-calendar"></div><p class="buff-footer">Made by Vinc69cmAløT#1689</p></div>';
document.body.append(buffPlanDialog);
const BUFF_DAY=86400000,BUFF_AMOUNTS=[12000,22000,52000],BUFF_TYPES=[[120,"T5"],[80,"T4"],[40,"T4 → T5"]],BUFF_LABELS=["Pre-KvK · Marauders","Pre-KvK · Forts","Pre-KvK · Training"];
const buffSelected=new Set(BUFF_AMOUNTS.flatMap(n=>BUFF_TYPES.map(([base])=>n+":"+base)));
const buffFilters=buffPlanDialog.querySelector(".buff-filters");
function buffNode(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n}
for(const n of BUFF_AMOUNTS)for(const [base,label] of BUFF_TYPES){const key=n+":"+base,wrap=buffNode("label","buff-filter"),check=document.createElement("input");check.type="checkbox";check.checked=true;check.value=key;check.addEventListener("change",()=>{if(check.checked)buffSelected.add(key);else buffSelected.delete(key);renderBuffPlan()});wrap.append(check,document.createTextNode(n/1000+"K "+label));buffFilters.append(wrap)}
function buffStageRanges(){
 if(compareProvider){const base=prepKvkStart();return BUFF_LABELS.map((label,i)=>({label,start:base+i*2*BUFF_DAY,end:base+(i+1)*2*BUFF_DAY,type:"event"}))}
 return BUFF_LABELS.map((label,i)=>{const title=prepStages?.querySelectorAll(".pre-event-stage")[i]?.querySelector("span")?.title||"";const [start,end]=title.split(" – ").map(Date.parse);return {label,start,end,type:"event"}});
}
function buffPlanData(){
 const stages=buffStageRanges(),stage=stages[2],speed=prepCurrentSpeed(),reg=prepReg(),kvk=prepKvkStart();if(!stages.every(x=>Number.isFinite(x.start)&&Number.isFinite(x.end)&&x.end>x.start))return null;
 const items=[...stages];for(const n of BUFF_AMOUNTS)for(const [base,label] of BUFF_TYPES){if(!buffSelected.has(n+":"+base))continue;const ms=prepSeconds(n,base,speed)*1000;items.push({label:n/1000+"K Training "+label,start:stage.start-ms,end:stage.end-ms,type:"training"})}
 items.sort((a,b)=>a.start-b.start||a.label.localeCompare(b.label));const first=new Date(Math.min(...items.map(x=>x.start))),last=new Date(Math.max(...items.map(x=>x.end))-1),months=[];
 const cursor=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),1));const monthFmt=new Intl.DateTimeFormat("en-GB",{month:"long",year:"numeric",timeZone:"UTC"});
 while(cursor<=last){const y=cursor.getUTCFullYear(),m=cursor.getUTCMonth(),days=[];const count=new Date(Date.UTC(y,m+1,0)).getUTCDate();
 for(let d=1;d<=count;d++){const t=Date.UTC(y,m,d),entries=items.filter(x=>x.start<t+BUFF_DAY&&x.end>t);days.push({number:d,weekday:["Su","Mo","Tu","We","Th","Fr","Sa"][new Date(t).getUTCDay()],entries})}
 while(days.length<31)days.push({number:days.length+1,weekday:"",entries:[],empty:true});months.push({key:cursor.toISOString().slice(0,7),title:monthFmt.format(cursor),days});cursor.setUTCMonth(m+1);
 }
 const rowCounts=Array.from({length:31},(_,i)=>Math.max(1,...months.map(m=>m.days[i]?.entries.length||0)));return {months,rowCounts,speed,reg,kvk,start:stage.start,end:stage.end};
}
function buffDateCards(data){return [["KvK Registration",prepDateLabel(data.reg,false)],["KvK Start",prepDateLabel(data.kvk,false)],["Stage 3 · Troop Training",prepDateLabel(data.start,false)+" – "+prepDateLabel(data.end-1,false)]]}
const buffMonthNav=buffPlanDialog.querySelector(".buff-mobile-nav"),buffMonthSelect=buffMonthNav.querySelector(".buff-month-select"),buffPrevMonth=buffMonthNav.querySelector(".buff-prev-month"),buffNextMonth=buffMonthNav.querySelector(".buff-next-month"),buffAllDays=buffMonthNav.querySelector(".buff-all-days input");
let buffActiveMonth="";
function buffMonthIndex(months,key){const i=months.findIndex(m=>m.key===key);return i>=0?i:0}
function buffActiveBounds(days){const active=days.filter(d=>!d.empty&&d.entries.length).map(d=>d.number);return active.length?[active[0],active[active.length-1]]:[1,31]}
function syncBuffMobileMonth(){
 const calendar=buffPlanDialog.querySelector(".buff-calendar"),months=[...calendar.querySelectorAll(".buff-month")],i=buffMonthSelect.selectedIndex;
 buffActiveMonth=buffMonthSelect.value;
 months.forEach((m,j)=>m.classList.toggle("buff-mobile-active",j===i));
 buffPrevMonth.disabled=i<=0;buffNextMonth.disabled=i<0||i>=months.length-1;
 calendar.classList.toggle("buff-compact-days",!buffAllDays.checked);
}
buffMonthSelect.addEventListener("change",syncBuffMobileMonth);
buffPrevMonth.addEventListener("click",()=>{if(buffMonthSelect.selectedIndex>0){buffMonthSelect.selectedIndex--;syncBuffMobileMonth()}});
buffNextMonth.addEventListener("click",()=>{if(buffMonthSelect.selectedIndex<buffMonthSelect.options.length-1){buffMonthSelect.selectedIndex++;syncBuffMobileMonth()}});
buffAllDays.addEventListener("change",syncBuffMobileMonth);
function renderBuffPlan(){
 const data=buffPlanData(),calendar=buffPlanDialog.querySelector(".buff-calendar"),meta=buffPlanDialog.querySelector(".buff-meta");calendar.replaceChildren();const dates=buffPlanDialog.querySelector(".buff-dates");dates.replaceChildren();buffPlanDialog.querySelector("#buffPlanExport").disabled=!data;
 if(!data){buffMonthNav.hidden=true;meta.textContent="Select valid KvK dates first.";return}
 calendar.style.setProperty("--buff-months",String(data.months.length));meta.textContent="Training Speed: "+data.speed+"% · UTC";for(const [label,value] of buffDateCards(data)){const card=buffNode("div","buff-date-card",label);card.append(buffNode("strong","",value));dates.append(card)}
 buffMonthSelect.replaceChildren();for(const month of data.months){const opt=buffNode("option","",month.title);opt.value=month.key;buffMonthSelect.append(opt);const [firstActive,lastActive]=buffActiveBounds(month.days);const section=buffNode("section","buff-month");section.append(buffNode("h3","buff-month-title",month.title));for(const day of month.days){const row=buffNode("div","buff-day"),date=buffNode("div","buff-date"),content=buffNode("div","buff-content");row.style.setProperty("--buff-row-height",Math.max(31,data.rowCounts[day.number-1]*28+5)+"px");if(day.empty){row.classList.add("empty");row.setAttribute("aria-hidden","true")}else if(day.number<firstActive||day.number>lastActive)row.classList.add("buff-outside-active");date.append(buffNode("span","",day.number),buffNode("span","",day.weekday));for(const item of day.entries){const block=buffNode("div","buff-block "+item.type);block.append(buffNode("span","",item.label));content.append(block)}row.append(date,content);section.append(row)}calendar.append(section)}
 buffMonthNav.hidden=false;buffMonthSelect.selectedIndex=buffMonthIndex(data.months,buffActiveMonth);syncBuffMobileMonth();
}
function exportBuffPlan(){
 const data=buffPlanData();if(!data)return;
 const dark=document.documentElement.getAttribute("data-theme")!=="light",C=dark?{bg:"#101923",ink:"#eef3fa",muted:"#aebed0",line:"#43556a",cell:"#152231"}:{bg:"#ffffff",ink:"#142136",muted:"#485a70",line:"#b4bfce",cell:"#f3f6fa"};
 const M=24,COL=420,COLGAP=12,DATE=68,ROW=29,GAP=3,MONTH=38,HEADER=150,FOOT=46,W=2*M+data.months.length*COL+(data.months.length-1)*COLGAP;
 const dayH=d=>Math.max(ROW,data.rowCounts[d.number-1]*(ROW+GAP)+4);const height=HEADER+FOOT+MONTH+Math.max(...data.months.map(m=>m.days.reduce((a,d)=>a+dayH(d),0)));
 const scale=Math.min(2,Math.floor(16000/Math.max(W,height)*100)/100);if(scale<=0)return;const canvas=document.createElement("canvas");canvas.width=Math.ceil(W*scale);canvas.height=Math.ceil(height*scale);
 try{const ctx=canvas.getContext("2d");if(!ctx)throw Error("Canvas unavailable");ctx.scale(scale,scale);
 function rect(x,y,w,h,fill,stroke){ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1)}}
 function txt(str,x,y,size,color,weight=600,align="left",max){ctx.font=weight+" "+size+"px system-ui,sans-serif";ctx.textAlign=align;ctx.textBaseline="middle";ctx.fillStyle=color;ctx.fillText(String(str),x,y,max||W-2*M)}
 rect(0,0,W,height,C.bg);txt("Training Buff Plan",M,26,27,C.ink,800);txt("Training Speed: "+data.speed+"% · UTC",M,55,17,C.ink);const cardW=(W-2*M-16)/3;for(const [i,[label,value]] of buffDateCards(data).entries()){const cx=M+i*(cardW+8);rect(cx,75,cardW,59,C.cell,C.line);txt(label,cx+8,92,12,C.muted,600,"left",cardW-16);txt(value,cx+8,115,15,C.ink,750,"left",cardW-16)}
 for(const [index,month] of data.months.entries()){const mx=M+index*(COL+COLGAP);let y=HEADER;rect(mx,y,COL,MONTH,"#593b1b");txt(month.title,mx+COL/2,y+MONTH/2,20,"#fff4dc",800,"center");y+=MONTH;for(const day of month.days){const h=dayH(day),x=mx+DATE;if(day.empty){y+=h;continue}rect(mx,y,DATE,h,C.cell,C.line);rect(x,y,COL-DATE,h,C.cell,C.line);txt(day.number,mx+9,y+h/2,15,C.ink,700);txt(day.weekday,mx+35,y+h/2,14,C.muted);
 day.entries.forEach((item,i)=>{const yy=y+2+i*(ROW+GAP);rect(x+3,yy,COL-DATE-6,ROW,item.type==="training"?"#26733c":"#a62d2d");txt(item.label,x+(COL-DATE)/2,yy+ROW/2,15,"#ffffff",700,"center",COL-DATE-20)});y+=h}}
 txt("RoK Timeline Planer · Made by Vinc69cmAløT#1689",M,height-20,14,C.muted);
 canvas.toBlob(blob=>{if(!blob){alert("PNG export failed");return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="Training_Buff_Plan_"+new Date(data.start).toISOString().slice(0,10)+".png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);canvas.width=canvas.height=1},"image/png");
 }catch(err){alert("PNG export failed: "+err.message)}
}
buffPlanButton.addEventListener("click",()=>{renderBuffPlan();if(!buffPlanDialog.open)buffPlanDialog.showModal()});
buffPlanDialog.querySelector("#buffPlanClose").addEventListener("click",()=>buffPlanDialog.close());
buffPlanDialog.querySelector("#buffPlanExport").addEventListener("click",exportBuffPlan);
buffPlanDialog.addEventListener("click",ev=>{if(ev.target===buffPlanDialog){const r=buffPlanDialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)buffPlanDialog.close()}});


prepBtn.addEventListener("click",()=>{syncPrepCompare();if(prepBtn.disabled)return;renderPrep();if(!prepDialog.open)prepDialog.showModal()});
if(compareProvider){window.addEventListener("rok:compare-training-change",()=>{syncPrepCompare();if(prepDialog.open)renderPrep()});syncPrepCompare()}
prepDialog.querySelector(".prep-close").onclick=()=>prepDialog.close();
prepDialog.querySelector("#prepResetSpeed").onclick=()=>{prepSpeed.value="100";renderPrep()};
prepSpeed.addEventListener("input",renderPrep);prepSpeed.addEventListener("change",()=>{prepSpeed.value=String(Math.max(0,Math.min(10000,Number(prepSpeed.value)||0)));renderPrep()});
if(prepStages)new MutationObserver(()=>{if(prepDialog.open)renderPrep()}).observe(prepStages,{childList:true,subtree:true,attributes:true,attributeFilter:["title"]});
prepDialog.addEventListener("click",ev=>{if(ev.target===prepDialog){const rect=prepDialog.getBoundingClientRect();if(ev.clientX<rect.left||ev.clientX>rect.right||ev.clientY<rect.top||ev.clientY>rect.bottom)prepDialog.close()}});

const dialog=document.createElement("dialog");dialog.id="preKvkRulesDialog";dialog.className="no-print";dialog.setAttribute("aria-labelledby","preKvkRulesTitle");
dialog.innerHTML='<div class="pre-rules-head"><h2 id="preKvkRulesTitle">Eve of the Crusade · Rules & Rewards</h2><button type="button" class="pre-rules-close">Close</button></div><div class="pre-rules-body"></div>';
document.body.append(dialog);const body=dialog.querySelector(".pre-rules-body");
const e=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;return n};
function section(title,paragraphs){const n=e("section");n.className="pre-rules-section";n.append(e("h3",title));paragraphs.forEach(t=>n.append(e("p",t)));body.append(n);return n}
function rate(weight,total){return (100*weight/total).toFixed(4).replace(/\.?0+$/,"")+"%"}
function withRates(rows){const sum=rows.reduce((n,r)=>n+r[r.length-1],0);return rows.map(r=>[...r.slice(0,-1),rate(r[r.length-1],sum)])}
function table(parent,headers,rows){const t=e("table"),head=e("thead"),h=e("tr"),b=e("tbody");headers.forEach(x=>h.append(e("th",x)));head.append(h);rows.forEach(r=>{const tr=e("tr");r.forEach(x=>tr.append(e("td",String(x))));b.append(tr)});t.append(head,b);parent.append(t)}

const rewardSprites=["147","148","149","150","151","152","153","155","19","20","2038","2040","21","22","23","4","46","47","89","9","BGBlue","BGGreen","BGOrange","BGPurple","HeroCarving_Star4","HeroCarving_Star5","HeroCarving_Universal4","mat_12","mat_13","mat_14","mat_22","mat_23","mat_24","mat_27","mat_28","mat_29","mat_32","mat_33","mat_34"];
const rewardIconSets={"7031":[["149","BGPurple"],["147","BGPurple"],["151","BGPurple"],["153","BGPurple"],["152","BGPurple"],["148","BGPurple"],["150","BGPurple"]],"70271":[["23","BGBlue"],["22","BGBlue"],["21","BGBlue"],["20","BGBlue"],["23","BGPurple"],["22","BGPurple"],["21","BGPurple"],["20","BGPurple"]],"70272":[["9","BGBlue"],["9","BGPurple"],["9","BGOrange"],["9","BGOrange"],["4","BGPurple"],["4","BGOrange"],["mat_29","BGGreen"],["mat_24","BGGreen"],["mat_34","BGGreen"],["mat_14","BGGreen"],["mat_28","BGBlue"],["mat_23","BGBlue"],["mat_33","BGBlue"],["mat_13","BGBlue"],["mat_27","BGPurple"],["mat_22","BGPurple"],["mat_32","BGPurple"],["mat_12","BGPurple"]],"70273":[["46","BGOrange"],["2040","BGOrange"],["19","BGGreen"],["19","BGBlue"],["19","BGBlue"],["19","BGBlue"],["HeroCarving_Star4","BGPurple"],["HeroCarving_Universal4","BGPurple"],["HeroCarving_Star5","BGOrange"],["89","BGBlue"],["89","BGBlue"],["89","BGBlue"],["89","BGBlue"],["2038","BGPurple"],["2038","BGPurple"],["2038","BGPurple"],["mat_28","BGBlue"],["mat_23","BGBlue"],["mat_33","BGBlue"],["mat_13","BGBlue"]]};
function sprite(key,role){const i=rewardSprites.indexOf(key);if(i<0)throw Error("Unknown reward sprite "+key);const n=e("span");n.className="reward-sprite "+role;n.style.backgroundPosition=((i%8)*100/7)+"% "+(Math.floor(i/8)*25)+"%";return n}
function rewardIcon(pic,bg){const n=e("span");n.className="reward-icon";n.setAttribute("aria-hidden","true");n.append(sprite(bg,"rarity"),sprite(pic,"item"));return n}
function rewardHeading(tag,title,pic,bg){const n=e(tag);n.className="reward-heading";n.append(rewardIcon(pic,bg),e("span",title));return n}
function rewardList(parent,rows,id){const icons=rewardIconSets[id];if(!icons||icons.length!==rows.length)throw Error("Reward mapping mismatch "+id);const sum=rows.reduce((n,r)=>n+r[r.length-1],0),list=e("div");list.className="reward-list";list.setAttribute("role","list");rows.forEach((r,i)=>{const row=e("div"),info=e("div"),qty=e("span","Quantity: ×"+(r.length===3?r[1]:1)),pct=e("span",rate(r[r.length-1],sum));row.className="reward-row";row.setAttribute("role","listitem");info.className="reward-info";qty.className="reward-qty";pct.className="reward-rate";pct.setAttribute("aria-label","Drop rate "+pct.textContent);info.append(e("b",r[0]));row.setAttribute("aria-label",r[0]+" · "+qty.textContent+" · Drop rate "+pct.textContent);row.append(addIngameRewardLabels(rewardIcon(...icons[i]),"",r.length===3?r[1]:1),info,pct);list.append(row)});parent.append(list)}

const a=section("1. Marauders · The Lost Secret",["Defeat Marauders to obtain Worn Leather Satchels. Satchels have a chance to contain Scraps of Parchment.","Exchange seven different scraps for one Kingdom Supply Chest and 7,000 individual crusade points. This also earns "+(/(?:^|\/)march-of-the-legions\.html$/.test(location.pathname)?"kingdom":"kingdom/camp")+" crusade points. Unused event items expire at the end of the stage.","Parchment trading is 1:1, without cooldown. Identical scraps cannot be exchanged. The localization includes both alliance-only and kingdom-wide trading variants."]);
function rewardCardHeader(tag,title,subtitle,pic,bg,expandable=false){const n=e(tag),label=e("div"),sub=e("span",subtitle);n.className="reward-card-header";label.className="reward-card-title";sub.className="reward-card-subtitle";label.append(e("strong",title),sub);n.append(rewardIcon(pic,bg),label);if(expandable){const arrow=e("span");arrow.className="reward-chevron";arrow.setAttribute("aria-hidden","true");n.append(arrow)}return n}
const rewardCards=e("div");rewardCards.className="reward-cards";a.append(rewardCards);
const scraps=e("details");scraps.className="reward-card";scraps.append(rewardCardHeader("summary","Worn Leather Satchel","7 possible parchment items","155","BGPurple",true));rewardList(scraps,[["Pyramid of Khufu",10],["Hanging Gardens of Babylon",10],["Lighthouse of Alexandria",10],["Colossus of Rhodes",10],["Mausoleum at Halicarnassus",10],["Statue of Zeus at Olympia",10],["Temple of Artemis",10]],7031);rewardCards.append(scraps);
const pools=[
["Resources",70271,[["500,000 Food",1,20],["500,000 Wood",1,20],["375,000 Stone",1,20],["200,000 Gold",1,20],["1,500,000 Food",1,5],["1,500,000 Wood",1,5],["1,125,000 Stone",1,5],["600,000 Gold",1,5]]],
["Speedups, XP & materials",70272,[["3-Hour Speedup",1,150],["8-Hour Speedup",1,60],["24-Hour Speedup",1,20],["3-Day Speedup",1,11],["10,000 XP Tome",1,90],["50,000 XP Tome",1,60],["Uncommon Leather",1,42],["Uncommon Iron Ore",1,42],["Uncommon Animal Bone",1,14],["Uncommon Ebony",1,42],["Rare Leather",1,9],["Rare Iron Ore",1,9],["Rare Animal Bone",1,3],["Rare Ebony",1,9],["Epic Leather",1,3],["Epic Iron Ore",1,3],["Epic Animal Bone",1,1],["Epic Ebony",1,3]]],
["Additional items",70273,[["Golden Key",1,8],["Equipment Key",1,8],["50 Gems",1,10],["100 Gems",1,8],["200 Gems",1,8],["500 Gems",1,8],["Brand-new Starlight Sculpture",1,25],["Epic Commander Sculpture",1,8],["Dazzling Starlight Sculpture",1,12],["1,000 Individual Credits",1,10],["5,000 Individual Credits",1,10],["5,000 Individual Credits",2,35],["5,000 Individual Credits",5,35],["Archer equipment box · ID 7080",1,6],["Infantry equipment box · ID 7081",1,6],["Cavalry equipment box · ID 7082",1,6],["Rare Leather",1,10],["Rare Iron Ore",1,10],["Rare Animal Bone",1,5],["Rare Ebony",1,10]]]];
const chest=e("div");chest.className="reward-card";chest.append(rewardCardHeader("div","Kingdom Supply Chest","3 reward pools · 1 draw per pool","47","BGOrange"));rewardCards.append(chest);
const poolList=e("div");poolList.className="reward-pools";chest.append(poolList);
const poolIcons=[["23","BGBlue"],["9","BGPurple"],["46","BGOrange"]];
for(const [i,[name,id,rows]] of pools.entries()){const d=e("details"),summary=e("summary"),title=e("span",name),count=e("span",rows.length+" items"),arrow=e("span");d.className="reward-pool";title.className="reward-pool-title";count.className="reward-pool-count";arrow.className="reward-chevron";arrow.setAttribute("aria-hidden","true");summary.append(rewardIcon(...poolIcons[i]),title,count,arrow);d.append(summary);rewardList(d,rows,id);poolList.append(d)}
const note=e("details");note.className="reward-note";note.append(e("summary","About drop rates"),e("p","Each Kingdom Supply Chest contains one reward from each of the three reward pools. Drop rates are calculated using the original game data. Actual in-game drop rates may vary."));chest.append(note);
const marchStory=/(?:^|\/)march-of-the-legions\.html$/.test(location.pathname);
const marchEarly=marchStory&&document.getElementById("mode")?.value==="Early Access · 220002";
const b=section(marchEarly?"2. Marauder Encampments · Prepare For Battle":"2. Marauder Encampments · Clash of Civilizations",["Encampments must be defeated by rallies. Every participant earns the same individual crusade points, and each destroyed encampment earns camp or kingdom points.","All rally participants receive rewards. Troops that deal more damage receive greater rewards. Attacks consume Action Points. Encampments must be destroyed in one attempt; otherwise reinforcements restore their losses."]);
table(b,["Action","Individual","Camp / Kingdom"],[["Destroy 1 Marauder Encampment","20,000","100,000"]]);
b.append(e("p","At 20,000 individual points per encampment, all seven individual milestones are unlocked after 20 destroyed encampments (400,000 individual points). Camp points generated by those victories: 2,000,000."));

const c=section(marchEarly?"3. Troop Training":"3. Troop Training · Prepare For Battle",["Train troops to earn individual and camp/kingdom crusade points. Upgrades award the difference between the two tier values."]);table(c,["Troop tier","Points per unit"],[["T1",1],["T2",2],["T3",4],["T4",8],["T5",20]]);
/* Screenshot reference only: IMG_6758.webp, IMG_6759.webp, June 5–10 2026.
   The native reward-group and story assignment are not verified.
   Original user-supplied game icon artwork, resized for reward-card display. */
const trainingStyle=e("style");trainingStyle.textContent="\n#preKvkRulesDialog .training-milestones{display:flex;flex-direction:column;gap:8px;margin:12px 0}\n#preKvkRulesDialog .training-milestone{padding:10px 12px;border:1px solid var(--line,#526276);border-radius:8px;background:var(--bg,#101a27);min-width:0}\n#preKvkRulesDialog .training-milestone h4{display:flex;align-items:center;gap:10px;margin:0 0 10px;padding-bottom:7px;border-bottom:1px solid var(--line,#526276);color:#dfb767;font-size:15px;font-variant-numeric:tabular-nums;line-height:1.2}\n[data-theme=\"light\"] #preKvkRulesDialog .training-milestone h4{color:#805b1a}\n#preKvkRulesDialog .training-items{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:7px 4px;align-items:start}\n#preKvkRulesDialog .training-item{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;gap:3px;line-height:1.2}\n#preKvkRulesDialog .training-item .reward-icon{width:48px;height:48px;flex:none}\n#preKvkRulesDialog .training-item-name{font-size:11px;overflow-wrap:anywhere;color:var(--muted,#a9b5c6)}\n#preKvkRulesDialog .training-item-qty{font-size:12px;font-weight:700;font-variant-numeric:tabular-nums;white-space:nowrap}\n#preKvkRulesDialog .training-source{font-size:12px;color:var(--muted,#a9b5c6)}\n@media(max-width:620px){\n#preKvkRulesDialog .training-items{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 4px}\n#preKvkRulesDialog .training-milestone{padding:9px}\n}\n\n#preKvkRulesDialog .training-item .training-original{position:absolute;inset:4px;width:calc(100% - 8px);height:calc(100% - 8px);object-fit:contain;display:block;}\n";document.head.append(trainingStyle);
const trainingItems={
  crystal10:["Crystals","10,000","2043","BGBlue"],crystal50:["Crystals","50,000","2043","BGBlue"],
  food50:["Food","50,000","23","BGGreen"],food150:["Food","150,000","23","BGBlue"],
  wood50:["Wood","50,000","22","BGGreen"],wood150:["Wood","150,000","22","BGBlue"],
  stone:["Stone","112,500","21","BGBlue"],gold:["Gold","50,000","20","BGBlue"],
  build10:["Building","10m","10","BGGreen"],build60:["Building","60m","10","BGBlue"],
  universal60:["Universal","60m","9","BGBlue"],universal3h:["Universal","3h","9","BGBlue"],
  research60:["Research","60m","13","BGBlue"],training60:["Training","60m","12","BGBlue"],
  token:["Exhibit Coins","","2252","BGPurple"],gems:["Gems","500","19","BGBlue"],key:["Golden Key","","46","BGOrange"]
};
const trainingMilestones=[
 [6000,[["crystal10",3],["food50",5],["wood50",5],["build10",1],["token",10]]],
 [16000,[["crystal10",5],["food150",2],["wood150",2],["stone",2],["gold",2],["token",50]]],
 [30000,[["crystal10",8],["universal60",2],["build60",2],["research60",2],["training60",2]]],
 [80000,[["crystal10",12],["universal60",3],["build60",3],["research60",3],["training60",3]]],
 [130000,[["crystal50",3],["food150",7],["wood150",7],["stone",7],["gold",7],["token",240]]],
 [200000,[["crystal50",6],["gems",1],["key",3],["universal3h",1]]]
];
const trainingOriginalIcons=new Set(["10","12","13","2043","2252","HeroCarving_Universal5"]);
function trainingRewardIcon(pic,bg){if(!trainingOriginalIcons.has(pic))return rewardIcon(pic,bg);const n=e("span");n.className="reward-icon";n.setAttribute("aria-hidden","true");const img=e("img");img.className="training-original";img.alt="";img.width=48;img.height=48;img.src=pic==="HeroCarving_Universal5"?"./assets/img_icon_item_HeroCarving_Universal5.webp?v=1.3.254":"./assets/img_icon_item_"+pic+".webp?v=1.3.142";n.append(sprite(bg,"rarity"),img);return n}
function addIngameRewardLabels(icon,value,qty){
 if(icon.classList.contains("missing-original"))return icon;
 if(value){const denomination=e("span",value);denomination.className="rok-item-value";icon.append(denomination);}
 if(qty!==undefined&&qty!==null){const count=e("span",String(qty));count.className="rok-item-qty";icon.append(count);}
 return icon;
}
const milestoneTitle=e("h3","Stage 3 Rewards");
const milestoneGrid=e("div");milestoneGrid.className="training-milestones";
for(const [points,rewards] of trainingMilestones){
 const card=e("article");card.className="training-milestone";card.dataset.points=String(points);card.append(e("h4",points.toLocaleString("en-US")+" Points"));
 const items=e("div");items.className="training-items";items.setAttribute("role","list");
 for(const [key,qty] of rewards){
  const [name,value,pic,bg]=trainingItems[key],item=e("div");item.className="training-item";item.setAttribute("role","listitem");item.dataset.item=key;item.dataset.quantity=String(qty);
  item.title=(value?value+" ":"")+name+" ×"+qty;
  const label=e("span",name),quantity=e("span",value||"");quantity.hidden=!value;label.className="training-item-name";quantity.className="training-item-qty";
  item.append(addIngameRewardLabels(trainingRewardIcon(pic,bg),value,qty),quantity,label);items.append(item);
 }
 card.append(items);milestoneGrid.append(card);
}
c.append(milestoneTitle,milestoneGrid);

/* Stage 2 individual milestones transcribed from the seven user-supplied
   in-game reward thresholds. The original server reward-group is not matched.
   Reuse verified item artwork from the Stage 3 renderer. */
/* img_icon_item_29.webp, supplied original in-game artwork, resized to 64 × 64 for UI. */
const teleportArtwork="data:image/webp;base64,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";
const encampmentItems={...trainingItems,teleport:["Teleport","","29","BGPurple"]};
const encampmentMilestones=[
 [10000,[["food50",5],["wood50",5],["build10",1]]],
 [20000,[["food150",2],["wood150",2],["stone",2],["gold",2]]],
 [50000,[["universal60",2],["build60",2],["research60",2],["training60",2]]],
 [100000,[["food150",4],["wood150",4],["stone",4],["gold",4]]],
 [200000,[["universal60",3],["build60",3],["research60",3],["training60",3]]],
 [300000,[["food150",7],["wood150",7],["stone",7],["gold",7]]],
 [400000,[["gems",1],["teleport",1],["universal3h",1]]]
];
const encampmentStyle=e("style");
encampmentStyle.textContent="#preKvkRulesDialog .encampment-items{grid-template-columns:repeat(4,minmax(0,1fr))}#preKvkRulesDialog .encampment-item .reward-icon.missing-original{display:grid;place-items:center;box-shadow:none;background:var(--panel,#192533);border:1px dashed var(--line,#526276);box-sizing:border-box;font-size:10px;font-weight:650;color:var(--muted,#a9b5c6);line-height:1.15;text-align:center;padding:3px}#preKvkRulesDialog .encampment-item .missing-original::after{display:none}@media(max-width:420px){#preKvkRulesDialog .encampment-items{grid-template-columns:repeat(2,minmax(0,1fr))}}";
document.head.append(encampmentStyle);
const encampmentGrid=e("div");encampmentGrid.className="training-milestones encampment-milestones";
for(const [points,rewards] of encampmentMilestones){
  const card=e("article");card.className="training-milestone";card.dataset.points=String(points);card.append(e("h4",points.toLocaleString("en-US")+" Points"));
  const items=e("div");items.className="training-items encampment-items";items.setAttribute("role","list");
  for(const [key,qty] of rewards){
    const [name,value,pic,bg]=encampmentItems[key],item=e("div");item.className="training-item encampment-item";item.setAttribute("role","listitem");item.dataset.item=key;item.dataset.quantity=String(qty);
    item.title=(value?value+" ":"")+name+" ×"+qty;
    let icon;
    if(pic==="29"){icon=e("span");icon.className="reward-icon";icon.setAttribute("aria-hidden","true");const img=e("img");img.className="training-original";img.alt="";img.width=48;img.height=48;img.src=teleportArtwork;icon.append(sprite(bg,"rarity"),img);}
    else icon=trainingRewardIcon(pic,bg);
    const label=e("span",name),quantity=e("span",value||"");quantity.hidden=!value;label.className="training-item-name";quantity.className="training-item-qty";
    item.append(addIngameRewardLabels(icon,value,qty),quantity,label);items.append(item);
  }
  card.append(items);encampmentGrid.append(card);
}
b.append(e("h3","Stage 2 Rewards"),encampmentGrid);



/* Individual rank rewards verified from March of the Legions in-game screenshots. */
const marchRankRewards=[
 ["1",60,40,40,24,0,5,10,0,0],
 ["2",40,30,30,20,0,3,8,0,0],
 ["3",30,25,20,15,0,2,5,0,0],
 ["4–10",15,20,10,10,0,1,3,0,0],
 ["11–20",10,15,5,8,0,0,2,0,0],
 ["21–50",5,10,3,5,0,0,1,0,0],
 ["51–100",3,8,1,3,0,0,0,1,0],
 ["101–300",2,5,0,0,3,0,0,0,1],
 ["301–1000",1,3,0,0,1,0,0,0,1]
];
const rankDefs=[
 ["Legendary Commander Sculpture","","HeroCarving_Universal5","BGOrange"],
 ["Epic Commander Sculpture","","HeroCarving_Universal4","BGPurple"],
 ["Gems","100","19","BGBlue"],
 ["Crystals","50,000","2043","BGBlue"],
 ["Crystals","10,000","2043","BGBlue"],
 ["Universal Speedup","24h","9","BGOrange"],
 ["Universal Speedup","8h","9","BGPurple"],
 ["Universal Speedup","3h","9","BGBlue"],
 ["Universal Speedup","60m","9","BGBlue"]
];
let d;
{
 d=section("Rankings & Rewards",["Individual · The top 1,000 governors in the rankings earn rewards."]);
 if(!marchStory){const source=e("p","Reference: March of the Legions. Ranking rewards and camp buffs may vary by KvK story.");source.className="training-source";d.append(source);}
 const grid=e("div");grid.className="training-milestones rank-milestones";
 for(const [rank,...quantities] of marchRankRewards){
  const card=e("article");card.className="training-milestone rank-milestone";card.dataset.rank=rank;
  card.append(e("h4","Rank "+rank));
  const items=e("div");items.className="training-items";items.setAttribute("role","list");
  quantities.forEach((qty,i)=>{
   if(!qty)return;
   const [name,value,pic,bg]=rankDefs[i],item=e("div");item.className="training-item";item.setAttribute("role","listitem");
   item.title=(value?value+" ":"")+name+" ×"+qty;
   const icon=trainingRewardIcon(pic,bg);
   const denomination=e("span",value),label=e("span",name);denomination.className="training-item-qty";denomination.hidden=!value;label.className="training-item-name";
   item.append(addIngameRewardLabels(icon,value,qty),denomination,label);items.append(item);
  });
  card.append(items);grid.append(card);
 }
 d.append(grid,e("h3","Camp Rewards"),e("p","Buffs received from camp rankings during the Eve of the Crusade event will remain in effect throughout the Lost Kingdom."));
 const marchCampRewards=[
  ["1","All Damage","+3%","damage"],
  ["2","All Damage","+2%","damage"],
  ["3","All Damage","+1%","damage"],
  ["4","Training Speed","+3%","training"],
  ["5","March Speed","+3%","march"],
  ["6","Research Speed","+3%","research"],
  ["7","Research Speed","+2%","research"],
  ["8","Building Speed","+2%","building"]
 ];
 const campBuffIcons={damage:41,training:9,march:11,research:45,building:31};
 const campGrid=e("div");campGrid.className="training-milestones rank-milestones camp-rank-milestones";
 for(const [rank,name,bonus,key] of marchCampRewards){
  const card=e("article");card.className="training-milestone rank-milestone";card.dataset.rank=rank;
  card.append(e("h4","Rank "+rank));
  const row=e("div");row.className="camp-rank-reward";
  const icon=e("img");icon.className="camp-buff-icon";icon.src="./assets/img_icon_HeroTalent"+campBuffIcons[key]+".webp?v=1.3.248";icon.alt="";icon.width=46;icon.height=52;
  const label=e("span",name+" "+bonus);label.className="camp-buff-label";
  row.append(icon,label);card.append(row);campGrid.append(card);
 }
 d.append(campGrid);
 const campCss=e("style");campCss.textContent="#preKvkRulesDialog .camp-rank-reward{display:flex;align-items:center;justify-content:center;gap:12px;padding:8px 0;min-height:56px} #preKvkRulesDialog .camp-buff-icon{display:block;flex:0 0 46px;width:46px;height:52px;object-fit:contain} #preKvkRulesDialog .camp-buff-label{font-size:15px;font-weight:700}";document.head.append(campCss);
 const rankCss=e("style");rankCss.textContent="#preKvkRulesDialog .rank-milestone[data-rank='1'] h4{color:#d9a13d} #preKvkRulesDialog .rank-milestone[data-rank='2'] h4{color:var(--ink)} #preKvkRulesDialog .rank-milestone[data-rank='3'] h4{color:#bd795d}";document.head.append(rankCss);
}

const rewardTypography=e("style");rewardTypography.textContent="/* Reward typography only; preserve the original dialog and item layout. */\n#preKvkRulesDialog .reward-info b{font-size:15px;font-weight:700;line-height:1.35}\n#preKvkRulesDialog .reward-qty{font-size:13px;color:var(--ink,#e8eef8);opacity:.9}\n#preKvkRulesDialog .reward-rate{font-size:15px}\n#preKvkRulesDialog .reward-card-title strong{font-size:16px}\n#preKvkRulesDialog .reward-card-subtitle{font-size:13px}\n#preKvkRulesDialog .reward-pool-title{font-size:14px}\n#preKvkRulesDialog .reward-pool-count{font-size:12px}\n#preKvkRulesDialog .training-item-name{font-size:13px;font-weight:650;color:var(--ink,#e8eef8);line-height:1.3}\n#preKvkRulesDialog .training-item-qty{font-size:14px;font-weight:750;white-space:normal;overflow-wrap:anywhere;line-height:1.25}\n@media(max-width:420px){#preKvkRulesDialog .training-item-qty{font-size:13px}#preKvkRulesDialog .training-item-name{font-size:12px}#preKvkRulesDialog .reward-info b{font-size:14px}#preKvkRulesDialog .reward-rate{font-size:13px}}\n";document.head.append(rewardTypography);
const panels=[a,b,c,d],tabNames=[["Stage 1","The Lost Secret"],["Stage 2",marchEarly?"Prepare For Battle":"Clash of Civilizations"],["Stage 3",marchEarly?"Troop Training":"Prepare For Battle"],["","Rankings & Rewards"]];
const tabs=e("div");tabs.className="pre-rules-tabs";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Eve of the Crusade stages");dialog.querySelector(".pre-rules-head").append(tabs);
const tabButtons=tabNames.map(([label,name],i)=>{const t=e("button");t.type="button";t.className="pre-rules-tab";t.id="preKvkTab"+i;t.setAttribute("role","tab");t.setAttribute("aria-controls","preKvkPanel"+i);if(label){const l=e("span",label);l.className="stage-label";t.append(l)}const n=e("span",name);n.className="stage-name";t.append(n);panels[i].id="preKvkPanel"+i;panels[i].setAttribute("role","tabpanel");panels[i].setAttribute("aria-labelledby",t.id);tabs.append(t);t.addEventListener("click",()=>selectTab(i));t.addEventListener("keydown",ev=>{let next;if(ev.key==="ArrowRight")next=(i+1)%panels.length;else if(ev.key==="ArrowLeft")next=(i+panels.length-1)%panels.length;else if(ev.key==="Home")next=0;else if(ev.key==="End")next=panels.length-1;else return;ev.preventDefault();selectTab(next);tabButtons[next].focus()});return t});
function selectTab(index){panels.forEach((p,i)=>{const active=i===index;p.hidden=!active;tabButtons[i].setAttribute("aria-selected",String(active));tabButtons[i].tabIndex=active?0:-1});dialog.scrollTop=0}
selectTab(0);
button.onclick=()=>{if(!dialog.open){selectTab(0);dialog.showModal()}};dialog.querySelector(".pre-rules-close").onclick=()=>dialog.close();
dialog.addEventListener("click",ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}});
})();
