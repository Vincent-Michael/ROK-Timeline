/* Eve of the Crusade: decoded original localization and XLSC reward tables.
Sources: lc_kingdomwar_update.dat, lc_store(1).dat, exceldata_1114.bin
XLSC MD5 42fa896a844ac797250f0cf7c7d99840. */
(()=>{"use strict";
const bar=document.getElementById("preEventDates");if(!bar)return;
const css=document.createElement("style");css.textContent=`
#preKvkRulesButton{white-space:nowrap;flex:none;font-size:12px;padding:7px 10px}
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
#preKvkRulesDialog .reward-icon::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;box-sizing:border-box;border:3px solid #e6a51a;border-top-color:#ffe77a;border-left-color:#ffd34c;border-right-color:#bd790c;border-bottom-color:#a66a08;border-radius:7px;box-shadow:inset 0 0 0 1px #fff0a1,inset 0 0 3px 2px #70420799,inset 0 1px 1px #fff4bb}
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

#preKvkRulesDialog #preKvkPanel1 .stage2-milestones{display:grid;gap:0;margin-top:12px;border:1px solid var(--line,#526276);border-radius:8px;overflow:hidden}
#preKvkRulesDialog #preKvkPanel1 .stage2-milestone{display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:9px;padding:10px;background:var(--panel,#192533);border-bottom:1px solid var(--line,#526276)}
#preKvkRulesDialog #preKvkPanel1 .stage2-milestone:last-child{border-bottom:0}
#preKvkRulesDialog #preKvkPanel1 .stage2-milestone:nth-child(even){background:var(--bg,#101a27)}
#preKvkRulesDialog #preKvkPanel1 .stage2-points{display:flex;flex-direction:column;line-height:1.25;font-variant-numeric:tabular-nums}
#preKvkRulesDialog #preKvkPanel1 .stage2-points strong{font-size:17px;color:var(--ink,#e8eef8)}
#preKvkRulesDialog #preKvkPanel1 .stage2-points small{font-size:10px;color:var(--muted,#a9b5c6);text-transform:uppercase;letter-spacing:.04em}
#preKvkRulesDialog #preKvkPanel1 .stage2-items{display:grid;grid-template-columns:repeat(auto-fit,minmax(78px,1fr));gap:7px;align-items:start}
#preKvkRulesDialog #preKvkPanel1 .stage2-item{display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;text-align:center;line-height:1.2}
#preKvkRulesDialog #preKvkPanel1 .stage2-item .reward-icon{width:46px;height:46px;flex:0 0 46px}
#preKvkRulesDialog #preKvkPanel1 .stage2-item-icon{position:relative;display:grid;place-items:center;width:46px;height:46px}
#preKvkRulesDialog #preKvkPanel1 .stage2-item-quantity{position:absolute;z-index:3;right:-2px;bottom:-2px;min-width:16px;padding:2px 3px;border-radius:4px;background:#111b26;color:#fff;font-size:10px;font-weight:800;line-height:1;border:1px solid #d5ab59}
#preKvkRulesDialog #preKvkPanel1 .stage2-item-amount{font-size:12px;font-weight:750;color:var(--ink,#e8eef8);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
#preKvkRulesDialog #preKvkPanel1 .stage2-item-name{font-size:11px;color:var(--muted,#a9b5c6);overflow-wrap:anywhere}
#preKvkRulesDialog #preKvkPanel1 .stage2-unknown{display:grid;place-items:center;width:46px;height:46px;border:1px dashed var(--line,#526276);border-radius:7px;background:var(--bg,#101a27);color:var(--muted,#a9b5c6);font-size:22px;font-weight:700}
#preKvkRulesDialog #preKvkPanel1 .stage2-total{margin-top:10px}
#preKvkRulesDialog #preKvkPanel1 .stage2-rallies{display:flex;flex-direction:column;gap:3px;margin-top:5px;font-size:10px;color:var(--muted,#a9b5c6);font-variant-numeric:tabular-nums;line-height:1.35}
@media(max-width:520px){#preKvkRulesDialog #preKvkPanel1 .stage2-points{flex-wrap:wrap}#preKvkRulesDialog #preKvkPanel1 .stage2-rallies{flex-direction:row;gap:10px;flex-basis:100%;margin-top:0}}
@media(max-width:520px){#preKvkRulesDialog #preKvkPanel1 .stage2-milestone{grid-template-columns:1fr;padding:9px;gap:8px}#preKvkRulesDialog #preKvkPanel1 .stage2-points{flex-direction:row;align-items:baseline;gap:6px}#preKvkRulesDialog #preKvkPanel1 .stage2-items{grid-template-columns:repeat(auto-fit,minmax(60px,1fr));gap:5px}#preKvkRulesDialog #preKvkPanel1 .stage2-item-amount{font-size:11px}#preKvkRulesDialog #preKvkPanel1 .stage2-item-name{font-size:10px}}
#preKvkRulesDialog .training-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
#preKvkRulesDialog .training-field{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:12px;color:var(--muted,#a9b5c6)}
#preKvkRulesDialog .training-field select,#preKvkRulesDialog .training-field input{width:100%;min-width:0;box-sizing:border-box;padding:9px;border:1px solid var(--line,#526276);border-radius:7px;background:var(--panel,#192533);color:var(--ink,#e8eef8);font:inherit;font-size:14px}
#preKvkRulesDialog .training-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
#preKvkRulesDialog .training-result{display:flex;flex-direction:column;gap:4px;padding:12px;border:1px solid var(--line,#526276);border-radius:8px;background:var(--panel,#192533);font-size:12px;color:var(--muted,#a9b5c6);overflow-wrap:anywhere}
#preKvkRulesDialog .training-result strong{font-size:20px;font-variant-numeric:tabular-nums;color:var(--ink,#e8eef8)}
#preKvkRulesDialog .training-result small{font-size:11px}
#preKvkRulesDialog .training-reset{margin-top:12px;padding:7px 12px;border:1px solid var(--line,#526276);border-radius:7px;background:var(--panel,#192533);color:var(--ink,#e8eef8);cursor:pointer}
@media(max-width:420px){#preKvkRulesDialog .training-grid,#preKvkRulesDialog .training-results{grid-template-columns:1fr 1fr;gap:6px}#preKvkRulesDialog .training-result{padding:9px}#preKvkRulesDialog .training-result strong{font-size:17px}}
@media print{#preKvkRulesButton,#preKvkRulesDialog{display:none!important}}
`;document.head.append(css);
const button=document.createElement("button");button.id="preKvkRulesButton";button.type="button";button.className="no-print";button.textContent="Rules & Rewards";bar.append(button);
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
function rewardList(parent,rows,id){const icons=rewardIconSets[id];if(!icons||icons.length!==rows.length)throw Error("Reward mapping mismatch "+id);const sum=rows.reduce((n,r)=>n+r[r.length-1],0),list=e("div");list.className="reward-list";list.setAttribute("role","list");rows.forEach((r,i)=>{const row=e("div"),info=e("div"),qty=e("span","Quantity: ×"+(r.length===3?r[1]:1)),pct=e("span",rate(r[r.length-1],sum));row.className="reward-row";row.setAttribute("role","listitem");info.className="reward-info";qty.className="reward-qty";pct.className="reward-rate";pct.setAttribute("aria-label","Drop rate "+pct.textContent);info.append(e("b",r[0]),qty);row.append(rewardIcon(...icons[i]),info,pct);list.append(row)});parent.append(list)}

const a=section("1. Marauders · The Lost Secret",["Defeat Marauders to obtain Worn Leather Satchels. Each satchel awards one random Scrap of Parchment.","Exchange seven different scraps for one Kingdom Supply Chest and 7,000 crusade points. Unused event items expire at the end of the stage.","Parchment trading is 1:1, without cooldown. Identical scraps cannot be exchanged. The localization includes both alliance-only and kingdom-wide trading variants."]);
function rewardCardHeader(tag,title,subtitle,pic,bg,expandable=false){const n=e(tag),label=e("div"),sub=e("span",subtitle);n.className="reward-card-header";label.className="reward-card-title";sub.className="reward-card-subtitle";label.append(e("strong",title),sub);n.append(rewardIcon(pic,bg),label);if(expandable){const arrow=e("span");arrow.className="reward-chevron";arrow.setAttribute("aria-hidden","true");n.append(arrow)}return n}
const rewardCards=e("div");rewardCards.className="reward-cards";a.append(rewardCards);
const scraps=e("details");scraps.className="reward-card";scraps.append(rewardCardHeader("summary","Worn Leather Satchel","1 parchment per satchel · 7 possible items","155","BGPurple",true));rewardList(scraps,[["Pyramid of Khufu",10],["Hanging Gardens of Babylon",10],["Lighthouse of Alexandria",10],["Colossus of Rhodes",10],["Mausoleum at Halicarnassus",10],["Statue of Zeus at Olympia",10],["Temple of Artemis",10]],7031);rewardCards.append(scraps);
const pools=[
["Resources",70271,[["500,000 Food",1,20],["500,000 Wood",1,20],["375,000 Stone",1,20],["200,000 Gold",1,20],["1,500,000 Food",1,5],["1,500,000 Wood",1,5],["1,125,000 Stone",1,5],["600,000 Gold",1,5]]],
["Speedups, XP & materials",70272,[["3-Hour Speedup",1,150],["8-Hour Speedup",1,60],["24-Hour Speedup",1,20],["3-Day Speedup",1,11],["10,000 XP Tome",1,90],["50,000 XP Tome",1,60],["Uncommon Leather",1,42],["Uncommon Iron Ore",1,42],["Uncommon Animal Bone",1,14],["Uncommon Ebony",1,42],["Rare Leather",1,9],["Rare Iron Ore",1,9],["Rare Animal Bone",1,3],["Rare Ebony",1,9],["Epic Leather",1,3],["Epic Iron Ore",1,3],["Epic Animal Bone",1,1],["Epic Ebony",1,3]]],
["Additional items",70273,[["Golden Key",1,8],["Equipment Key",1,8],["50 Gems",1,10],["100 Gems",1,8],["200 Gems",1,8],["500 Gems",1,8],["Brand-new Starlight Sculpture",1,25],["Epic Commander Sculpture",1,8],["Dazzling Starlight Sculpture",1,12],["1,000 Individual Credits",1,10],["5,000 Individual Credits",1,10],["5,000 Individual Credits",2,35],["5,000 Individual Credits",5,35],["Archer equipment box · ID 7080",1,6],["Infantry equipment box · ID 7081",1,6],["Cavalry equipment box · ID 7082",1,6],["Rare Leather",1,10],["Rare Iron Ore",1,10],["Rare Animal Bone",1,5],["Rare Ebony",1,10]]]];
const chest=e("div");chest.className="reward-card";chest.append(rewardCardHeader("div","Kingdom Supply Chest","3 reward pools · 1 draw per pool","47","BGOrange"));rewardCards.append(chest);
const poolList=e("div");poolList.className="reward-pools";chest.append(poolList);
const poolIcons=[["23","BGBlue"],["9","BGPurple"],["46","BGOrange"]];
for(const [i,[name,id,rows]] of pools.entries()){const d=e("details"),summary=e("summary"),title=e("span",name),count=e("span",rows.length+" items"),arrow=e("span");d.className="reward-pool";title.className="reward-pool-title";count.className="reward-pool-count";arrow.className="reward-chevron";arrow.setAttribute("aria-hidden","true");summary.append(rewardIcon(...poolIcons[i]),title,count,arrow);d.append(summary);rewardList(d,rows,id);poolList.append(d)}
const note=e("details");note.className="reward-note";note.append(e("summary","About drop rates"),e("p","Each Kingdom Supply Chest contains one reward from each of the three reward pools. Drop rates are calculated using the original game data. Actual in-game drop rates may vary."));chest.append(note);
const b=section("2. Marauder Encampments · Clash of Civilizations",["Encampments must be defeated by rallies. Every participant earns the same individual crusade points, and each destroyed encampment earns camp or kingdom points.","All rally participants receive rewards. Troops that deal more damage receive greater rewards. Attacks consume Action Points. Encampments must be destroyed in one attempt; otherwise reinforcements restore their losses."]);
table(b,["Variant","Individual","Camp / Kingdom"],[["Standard","10,000","50,000"],["Speedup variant","20,000","100,000"]]);b.append(e("p","Both configurations exist in the game files; story-specific assignment is not confirmed."));

// Stage 2 milestone rewards: November 2026 reference supplied by user.
// Not yet independently matched to live-server event configuration in original files.
const stage2Cards=e("div");stage2Cards.className="reward-cards";b.append(stage2Cards);
const milestoneCard=e("div");milestoneCard.className="reward-card";stage2Cards.append(milestoneCard);
milestoneCard.append(rewardCardHeader("div","Encampment Stage Rewards","Individual crusade points · 7 milestones","47","BGOrange"));
milestoneCard.append(e("p","Earn individual crusade points to unlock these rewards. Rally counts show the successful encampment rallies required from zero points, assuming the same milestone thresholds in both variants."));
// Item icon artwork from the original client sprite atlas already used in Stage 1.
// Teleport confirmed by user; exact teleport type and the four 60-minute speedup categories remain unverified.
const stage2Resource=(name,pic,amount,qty,bg="BGBlue")=>({name,pic,bg,amount,qty});
const stage2Set=(qty)=>[stage2Resource("Food","23","150,000",qty),stage2Resource("Wood","22","150,000",qty),stage2Resource("Stone","21","112,500",qty),stage2Resource("Gold","20","50,000",qty)];
const stage2Speed=(name,amount,qty,bg="BGBlue")=>({name,pic:"9",bg,amount,qty});
const milestoneRows=[
["10,000",[stage2Resource("Food","23","50,000",5,"BGGreen"),stage2Resource("Wood","22","50,000",5,"BGGreen"),stage2Speed("Building Speedup","10m",1,"BGGreen")]],
["20,000",stage2Set(2)],
["50,000",[stage2Speed("Speedups · 4 types","60m each",2)]],
["100,000",stage2Set(4)],
["200,000",[stage2Speed("Speedups · 4 types","60m each",3)]],
["300,000",stage2Set(7)],
["400,000",[{name:"Gems",pic:"19",bg:"BGBlue",amount:"500",qty:1},{name:"Teleport",pic:null,amount:"1",qty:1},stage2Speed("Speedup","3h",1)]]
];
function stage2Tile(item){const tile=e("div"),iconWrap=e("div"),quantity=e("span","×"+item.qty),amount=e("strong",item.amount),name=e("span",item.name);tile.className="stage2-item";iconWrap.className="stage2-item-icon";quantity.className="stage2-item-quantity";amount.className="stage2-item-amount";name.className="stage2-item-name";let artwork;if(item.pic){artwork=rewardIcon(item.pic,item.bg)}else{artwork=e("span","?");artwork.className="stage2-unknown";artwork.setAttribute("aria-hidden","true")}iconWrap.append(artwork,quantity);tile.title=item.amount+" "+item.name+" ×"+item.qty+(item.name.includes("4 types")?" per type":"");tile.append(iconWrap,amount,name);return tile}
const milestoneList=e("div");milestoneList.className="stage2-milestones";milestoneCard.append(milestoneList);
for(const [points,rewards] of milestoneRows){const row=e("div"),head=e("div"),items=e("div");row.className="stage2-milestone";head.className="stage2-points";head.append(e("strong",points),e("small","Points"));const target=Number(points.replace(/,/g,"")),rallies=e("div");rallies.className="stage2-rallies";rallies.append(e("span","Standard: "+Math.ceil(target/10000)),e("span","Speedup: "+Math.ceil(target/20000)));rallies.setAttribute("aria-label","Successful rallies required");head.append(rallies);items.className="stage2-items";rewards.forEach(item=>items.append(stage2Tile(item)));row.append(head,items);milestoneList.append(row)}
const totals=e("details");totals.className="reward-pool stage2-total";const totalHead=e("summary"),totalTitle=e("span","Total Stage Rewards"),totalArrow=e("span");totalTitle.className="reward-pool-title";totalArrow.className="reward-chevron";totalArrow.setAttribute("aria-hidden","true");totalHead.append(totalTitle,totalArrow);totals.append(totalHead);const totalItems=e("div");totalItems.className="stage2-items";totalItems.style.padding="12px 8px";[stage2Resource("Food","23","2,200,000",1),stage2Resource("Wood","22","2,200,000",1),stage2Resource("Stone","21","1,462,500",1),stage2Resource("Gold","20","650,000",1),stage2Speed("All Speedups","23h 10m",1),{name:"Gems",pic:"19",bg:"BGBlue",amount:"500",qty:1},{name:"Teleport",pic:null,amount:"1",qty:1}].forEach(item=>totalItems.append(stage2Tile(item)));totals.append(totalItems);milestoneCard.append(totals);
const stage2Note=e("details");stage2Note.className="reward-note";stage2Note.append(e("summary","About these rewards"),e("p","Milestones and quantities are based on the November 2026 reference guide. Both point rates and the resource, gem and speedup item identities are present in the decoded client files. The milestone-to-reward mapping, the exact teleport type and the four 60-minute speedup categories remain unverified. Rewards may differ by story."));milestoneCard.append(stage2Note);
const c=section("3. Troop Training · Prepare For Battle",["Train troops to earn individual and camp/kingdom crusade points. Upgrades award the difference between the two tier values."]);table(c,["Troop tier","Points per unit"],[["T1",1],["T2",2],["T3",4],["T4",8],["T5",20]]);

// Stage 3 calculator: use the same point schedule as the rules table.
const trainingPoints=[0,1,2,4,8,20];
const trainingCards=e("div");trainingCards.className="reward-cards";c.append(trainingCards);
const trainingCard=e("div");trainingCard.className="reward-card";trainingCards.append(trainingCard);
const trainingTitle=e("h3","Troop Training Calculator");trainingCard.append(trainingTitle,e("p","Calculate points from newly trained or upgraded troops, or plan the number of troops needed to reach your personal target."));
const trainingGrid=e("div");trainingGrid.className="training-grid";trainingCard.append(trainingGrid);
function trainingField(label,control){const field=e("label",label);field.className="training-field";field.append(control);trainingGrid.append(field);return control}
function tierOption(value,label){const option=e("option",label);option.value=String(value);return option}
const fromTier=e("select"),toTier=e("select");fromTier.append(tierOption(0,"New troops"));for(let tier=1;tier<5;tier++)fromTier.append(tierOption(tier,"T"+tier));
function setTargetTiers(preferred){const from=Number(fromTier.value);toTier.replaceChildren();for(let tier=from+1;tier<=5;tier++)toTier.append(tierOption(tier,"T"+tier));toTier.value=String(preferred>from&&preferred<=5?preferred:from+1)}
setTargetTiers(5);trainingField("Starting tier",fromTier);trainingField("Target tier",toTier);
function numberField(label,value){const control=e("input");control.type="number";control.min="0";control.max="1000000000";control.step="1";control.inputMode="numeric";control.value=String(value);return trainingField(label,control)}
const trainingQty=numberField("Troops",100000),trainingCurrent=numberField("Current stage points",0),trainingGoal=numberField("Target stage points",0);
const trainingResults=e("div");trainingResults.className="training-results";trainingResults.setAttribute("aria-live","polite");trainingResults.setAttribute("aria-atomic","true");trainingCard.append(trainingResults);
function trainingResult(label){const box=e("div"),value=e("strong","0"),note=e("small");box.className="training-result";box.append(e("span",label),value,note);trainingResults.append(box);return {value,note}}
const pointsPerTroop=trainingResult("Points per troop"),earnedPoints=trainingResult("Points earned"),projectedPoints=trainingResult("Projected stage points"),requiredTroops=trainingResult("Troops to reach target");
const formatTraining=n=>n.toLocaleString("en-US");
function trainingInt(control){const n=Number(control.value);return Number.isFinite(n)?Math.min(1000000000,Math.max(0,Math.floor(n))):0}
function updateTraining(){const per=trainingPoints[Number(toTier.value)]-trainingPoints[Number(fromTier.value)],qty=trainingInt(trainingQty),current=trainingInt(trainingCurrent),goal=trainingInt(trainingGoal),earned=per*qty,projected=current+earned;
pointsPerTroop.value.textContent=formatTraining(per);pointsPerTroop.note.textContent=Number(fromTier.value)===0?"New troops":"Upgrade point difference";
earnedPoints.value.textContent=formatTraining(earned);earnedPoints.note.textContent=formatTraining(qty)+" troops";
projectedPoints.value.textContent=formatTraining(projected);projectedPoints.note.textContent="Current + earned";
requiredTroops.value.textContent=goal?formatTraining(Math.ceil(Math.max(0,goal-current)/per)):"—";requiredTroops.note.textContent=goal?(projected>=goal?"Target reached with this plan":formatTraining(goal-projected)+" points still needed after this plan"):"Enter a target to calculate";}
fromTier.addEventListener("change",()=>{setTargetTiers(Number(toTier.value));updateTraining()});toTier.addEventListener("change",updateTraining);
for(const control of [trainingQty,trainingCurrent,trainingGoal]){control.addEventListener("input",updateTraining);control.addEventListener("change",()=>{control.value=String(trainingInt(control));updateTraining()})}
const resetTraining=e("button","Reset calculator");resetTraining.type="button";resetTraining.className="training-reset";resetTraining.addEventListener("click",()=>{fromTier.value="0";setTargetTiers(5);trainingQty.value="100000";trainingCurrent.value="0";trainingGoal.value="0";updateTraining()});trainingCard.append(resetTraining);updateTraining();

const d=section("Rankings & rewards",["Rankings are cross-kingdom. The game files contain multiple individual, alliance, coalition and kingdom/camp reward variants. Rewards may be sent by in-game mail; exact rank-to-item quantities are not verified for these timeline modes."]);
d.append(e("p","Legacy kingdom buff texts: All Damage +3% / +2% / +1%; Gathering Speed +5%; Training Speed +3%; Action Point Recovery +5%; Research Speed +2%; Building Speed +2%. These are stored variants, not a confirmed reward assignment for every story."));

const panels=[a,b,c,d],tabNames=[["Stage 1","The Lost Secret"],["Stage 2","Clash of Civilizations"],["Stage 3","Prepare For Battle"],["","Rankings & Rewards"]];
const tabs=e("div");tabs.className="pre-rules-tabs";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Eve of the Crusade stages");dialog.querySelector(".pre-rules-head").append(tabs);
const tabButtons=tabNames.map(([label,name],i)=>{const t=e("button");t.type="button";t.className="pre-rules-tab";t.id="preKvkTab"+i;t.setAttribute("role","tab");t.setAttribute("aria-controls","preKvkPanel"+i);if(label){const l=e("span",label);l.className="stage-label";t.append(l)}const n=e("span",name);n.className="stage-name";t.append(n);panels[i].id="preKvkPanel"+i;panels[i].setAttribute("role","tabpanel");panels[i].setAttribute("aria-labelledby",t.id);tabs.append(t);t.addEventListener("click",()=>selectTab(i));t.addEventListener("keydown",ev=>{let next;if(ev.key==="ArrowRight")next=(i+1)%panels.length;else if(ev.key==="ArrowLeft")next=(i+panels.length-1)%panels.length;else if(ev.key==="Home")next=0;else if(ev.key==="End")next=panels.length-1;else return;ev.preventDefault();selectTab(next);tabButtons[next].focus()});return t});
function selectTab(index){panels.forEach((p,i)=>{const active=i===index;p.hidden=!active;tabButtons[i].setAttribute("aria-selected",String(active));tabButtons[i].tabIndex=active?0:-1});dialog.scrollTop=0}
selectTab(0);
button.onclick=()=>{if(!dialog.open){selectTab(0);dialog.showModal()}};dialog.querySelector(".pre-rules-close").onclick=()=>dialog.close();
dialog.addEventListener("click",ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}});
})();
