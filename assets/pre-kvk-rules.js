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
const scraps=e("details");scraps.append(rewardHeading("summary","Worn Leather Satchel · 7 equally likely items","155","BGPurple"));rewardList(scraps,[["Pyramid of Khufu",10],["Hanging Gardens of Babylon",10],["Lighthouse of Alexandria",10],["Colossus of Rhodes",10],["Mausoleum at Halicarnassus",10],["Statue of Zeus at Olympia",10],["Temple of Artemis",10]],7031);a.append(scraps);
const pools=[
["Resources",70271,[["500,000 Food",1,20],["500,000 Wood",1,20],["375,000 Stone",1,20],["200,000 Gold",1,20],["1,500,000 Food",1,5],["1,500,000 Wood",1,5],["1,125,000 Stone",1,5],["600,000 Gold",1,5]]],
["Speedups, XP & materials",70272,[["3-Hour Speedup",1,150],["8-Hour Speedup",1,60],["24-Hour Speedup",1,20],["3-Day Speedup",1,11],["10,000 XP Tome",1,90],["50,000 XP Tome",1,60],["Uncommon Leather",1,42],["Uncommon Iron Ore",1,42],["Uncommon Animal Bone",1,14],["Uncommon Ebony",1,42],["Rare Leather",1,9],["Rare Iron Ore",1,9],["Rare Animal Bone",1,3],["Rare Ebony",1,9],["Epic Leather",1,3],["Epic Iron Ore",1,3],["Epic Animal Bone",1,1],["Epic Ebony",1,3]]],
["Additional items",70273,[["Golden Key",1,8],["Equipment Key",1,8],["50 Gems",1,10],["100 Gems",1,8],["200 Gems",1,8],["500 Gems",1,8],["Brand-new Starlight Sculpture",1,25],["Epic Commander Sculpture",1,8],["Dazzling Starlight Sculpture",1,12],["1,000 Individual Credits",1,10],["5,000 Individual Credits",1,10],["5,000 Individual Credits",2,35],["5,000 Individual Credits",5,35],["Archer equipment box · ID 7080",1,6],["Infantry equipment box · ID 7081",1,6],["Cavalry equipment box · ID 7082",1,6],["Rare Leather",1,10],["Rare Iron Ore",1,10],["Rare Animal Bone",1,5],["Rare Ebony",1,10]]]];
a.append(rewardHeading("h3","Kingdom Supply Chest","47","BGOrange"));a.append(e("p","Original box ID 7027: three pools, one draw configured per pool. Drop rates are calculated per pool from the original client Odds values. One draw per pool is configured. Live-server modifiers have not been independently verified."));
for(const [name,id,rows] of pools){const d=e("details");d.append(e("summary",name+" · "+rows.length+" possible outcomes"));rewardList(d,rows,id);a.append(d)}
const b=section("2. Marauder Encampments · Clash of Civilizations",["Encampments must be defeated by rallies. Each participant receives the same individual crusade points. Each destroyed encampment also earns camp or kingdom points.","Participants receive rewards; the localization states that troops dealing more damage receive greater rewards. Exact item amounts are not yet mapped to the active event."]);
table(b,["Variant","Individual","Camp / Kingdom"],[["Standard","10,000","50,000"],["Speedup variant","20,000","100,000"]]);b.append(e("p","Both configurations exist in the game files; story-specific assignment is not confirmed."));
const c=section("3. Troop Training · Prepare For Battle",["Train troops to earn individual and camp/kingdom crusade points. Upgrades award the difference between the two tier values."]);table(c,["Troop tier","Points per unit"],[["T1",1],["T2",2],["T3",4],["T4",8],["T5",20]]);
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
