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
#preKvkRulesDialog .source-note{font-size:12px;color:var(--muted,#a9b5c6)}
@media(max-width:700px){#preKvkRulesButton{align-self:flex-end}#preKvkRulesDialog .pre-rules-body{padding:0 10px 12px}}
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
const a=section("1. Marauders · The Lost Secret",["Defeat Marauders to obtain Worn Leather Satchels. Each satchel awards one random Scrap of Parchment.","Exchange seven different scraps for one Kingdom Supply Chest and 7,000 crusade points. Unused event items expire at the end of the stage.","Parchment trading is 1:1, without cooldown. Identical scraps cannot be exchanged. The localization includes both alliance-only and kingdom-wide trading variants."]);
const scraps=e("details");scraps.append(e("summary","Worn Leather Satchel · 7 equally likely items"));table(scraps,["Parchment","Drop Rate"],withRates([["Pyramid of Khufu",10],["Hanging Gardens of Babylon",10],["Lighthouse of Alexandria",10],["Colossus of Rhodes",10],["Mausoleum at Halicarnassus",10],["Statue of Zeus at Olympia",10],["Temple of Artemis",10]]));a.append(scraps);
const pools=[
["Resources",70271,[["500,000 Food",1,20],["500,000 Wood",1,20],["375,000 Stone",1,20],["200,000 Gold",1,20],["1,500,000 Food",1,5],["1,500,000 Wood",1,5],["1,125,000 Stone",1,5],["600,000 Gold",1,5]]],
["Speedups, XP & materials",70272,[["3-Hour Speedup",1,150],["8-Hour Speedup",1,60],["24-Hour Speedup",1,20],["3-Day Speedup",1,11],["10,000 XP Tome",1,90],["50,000 XP Tome",1,60],["Uncommon material · ID 419",1,42],["Uncommon material · ID 420",1,42],["Uncommon material · ID 421",1,14],["Uncommon material · ID 424",1,42],["Rare material · ID 426",1,9],["Rare material · ID 427",1,9],["Rare material · ID 428",1,3],["Rare material · ID 431",1,9],["Epic material · ID 433",1,3],["Epic material · ID 434",1,3],["Epic material · ID 435",1,1],["Epic material · ID 438",1,3]]],
["Additional items",70273,[["Golden Key",1,8],["Equipment Key",1,8],["50 Gems",1,10],["100 Gems",1,8],["200 Gems",1,8],["500 Gems",1,8],["Brand-new Starlight Sculpture",1,25],["Epic Commander Sculpture",1,8],["Dazzling Starlight Sculpture",1,12],["1,000 Individual Credits",1,10],["5,000 Individual Credits",1,10],["5,000 Individual Credits",2,35],["5,000 Individual Credits",5,35],["Archer equipment box · ID 7080",1,6],["Infantry equipment box · ID 7081",1,6],["Cavalry equipment box · ID 7082",1,6],["Rare material · ID 426",1,10],["Rare material · ID 427",1,10],["Rare material · ID 428",1,5],["Rare material · ID 431",1,10]]]];
a.append(e("h3","Kingdom Supply Chest"));a.append(e("p","Original box ID 7027: three pools, one draw configured per pool. Drop rates are calculated per pool from the original client Odds values. One draw per pool is configured. Live-server modifiers have not been independently verified."));
for(const [name,id,rows] of pools){const d=e("details");d.append(e("summary",name+" · "+rows.length+" possible outcomes"));table(d,["Reward","Qty","Drop Rate"],withRates(rows));a.append(d)}
const b=section("2. Marauder Encampments · Clash of Civilizations",["Encampments must be defeated by rallies. Each participant receives the same individual crusade points. Each destroyed encampment also earns camp or kingdom points.","Participants receive rewards; the localization states that troops dealing more damage receive greater rewards. Exact item amounts are not yet mapped to the active event."]);
table(b,["Variant","Individual","Camp / Kingdom"],[["Standard","10,000","50,000"],["Speedup variant","20,000","100,000"]]);b.append(e("p","Both configurations exist in the game files; story-specific assignment is not confirmed."));
const c=section("3. Troop Training · Prepare For Battle",["Train troops to earn individual and camp/kingdom crusade points. Upgrades award the difference between the two tier values."]);table(c,["Troop tier","Points per unit"],[["T1",1],["T2",2],["T3",4],["T4",8],["T5",20]]);
const d=section("Rankings & rewards",["Rankings are cross-kingdom. The game files contain multiple individual, alliance, coalition and kingdom/camp reward variants. Rewards may be sent by in-game mail; exact rank-to-item quantities are not verified for these timeline modes."]);
d.append(e("p","Legacy kingdom buff texts: All Damage +3% / +2% / +1%; Gathering Speed +5%; Training Speed +3%; Action Point Recovery +5%; Research Speed +2%; Building Speed +2%. These are stored variants, not a confirmed reward assignment for every story."));
const note=e("p","Sources: lc_kingdomwar_update.dat (EVENT_EVE_*), lc_store(1).dat, exceldata_1114.bin (items_items, box_Box_gacha, box_Gacha_content). Material IDs retained where the exact localized name has not been resolved. Timeline phase order remains unchanged.");note.className="source-note";body.append(note);
button.onclick=()=>{if(!dialog.open)dialog.showModal()};dialog.querySelector(".pre-rules-close").onclick=()=>dialog.close();
dialog.addEventListener("click",ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()}});
})();
