/* Real Chromium PDF export smoke tests for every integrated story. */
const {chromium}=require("playwright");
const {createServer}=require("node:http");
const fs=require("node:fs/promises");
const path=require("node:path");
const assert=require("node:assert/strict");
const stories=["march-of-the-legions","heroic-anthem","tides-of-war","mighty-assembly","song-of-troy","king-of-all-britain","siege-of-orleans","warriors-unbound","storm-of-stratagems","keener-blades","king-of-the-nile","strife-of-the-eight"];
const root=path.resolve(__dirname,".."),out=path.join(root,"pdf-exports");
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".png":"image/png",".jpg":"image/jpeg",".webp":"image/webp"};
const server=createServer(async(req,res)=>{try{
 const file=path.resolve(root,"."+decodeURIComponent(new URL(req.url,"http://localhost").pathname));
 if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
 let data=await fs.readFile(file);if(file.endsWith(".html"))data=data.toString().replace("</head>",'<script defer src="./assets/pdf-export.js"></script></head>');
 res.setHeader("Content-Type",mime[path.extname(file)]||"application/octet-stream");res.end(data);
 }catch{res.writeHead(404).end();}});
(async()=>{
 await fs.mkdir(out,{recursive:true});await new Promise(r=>server.listen(0,"127.0.0.1",r));
 let browser;
 try{
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:1000}});
 await testHomeNavigation(context);
 for(const theme of ["dark","light"])for(const story of stories){
 const page=await context.newPage();const errors=[];page.on("pageerror",e=>errors.push(e.message));page.on("dialog",async d=>{errors.push(d.message());await d.dismiss();});
 await page.addInitScript(t=>localStorage.setItem("s22-calendar-theme",t),theme);
 await page.goto("http://127.0.0.1:"+server.address().port+"/"+story+".html?view=calendar&allWeeks=true&theme="+theme,{waitUntil:"domcontentloaded"});
 await page.locator("#output .calendar-scroll .week").first().waitFor();
 const weeks=await page.locator("#output .calendar-scroll .week").count();
 assert(weeks>1,story+" must show full calendar");
 assert.equal(await page.locator("#output .calendar-scroll .week").evaluateAll(ws=>ws.every(w=>w.querySelectorAll(":scope > .day").length===7)),true);
 assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
 // Assert the actual original story artwork is loaded and painted at the top
 // of the export canvas (not merely present in the page DOM).
 await page.evaluate(async()=>{
  const img=document.querySelector(".kvk-server-banner img");
  if(!img)throw Error("Original story banner missing");
  await img.decode();if(!img.naturalWidth)throw Error("Banner failed to decode");
  window.__pdfBannerDraws=[];
  const original=CanvasRenderingContext2D.prototype.drawImage;
  CanvasRenderingContext2D.prototype.drawImage=function(source,...args){
   if(source===img)window.__pdfBannerDraws.push({args,width:img.naturalWidth,height:img.naturalHeight});
   return original.call(this,source,...args);
  };
 });
 const btn=page.locator("#print,#pdf");await assertButton(btn);
 const [download]=await Promise.all([page.waitForEvent("download",{timeout:45000}),btn.click()]);
 const dest=path.join(out,story+"-"+theme+".pdf");await download.saveAs(dest);
 await validate(dest);await assertBanner(page,1);
 if(theme==="dark"){
 await page.locator('[data-view="chapters"]').click();await page.locator("#fullCalendarPdf").waitFor();
 const [full]=await Promise.all([page.waitForEvent("download",{timeout:45000}),page.locator("#fullCalendarPdf").click()]);
 const fullPath=path.join(out,story+"-full-from-table.pdf");await full.saveAs(fullPath);await validate(fullPath);await assertBanner(page,2);
 assert.equal(await page.locator("html").getAttribute("data-export-view"),"chapters");
 }
 assert.deepEqual(errors,[],story+" browser errors");
 console.log("PASS",story,theme,weeks+" weeks");await page.close();
 }
 }finally{if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
async function assertBanner(page,count){
 const draws=await page.evaluate(()=>window.__pdfBannerDraws);
 assert.equal(draws.length,count,"Exactly one banner on the first page of each export");
 for(const {args,width,height} of draws){assert.equal(args.length,4);const [x,y,w,h]=args;assert(x>=32&&y>=30&&x+w<=1168.01&&y+h<=195.01);assert(Math.abs(w/h-width/height)<0.001,"Banner aspect ratio must be preserved");}
}
async function assertButton(btn){assert.equal(await btn.textContent(),"PDF");}
async function validate(file){const b=await fs.readFile(file),s=b.toString("latin1");assert(b.length>10000);assert(s.startsWith("%PDF-1.4"));const n=[...s.matchAll(/\/Type \/Page \/Parent/g)].length;assert(n>0);assert.equal([...s.matchAll(/\/MediaBox \[0 0 595\.28 841\.89\]/g)].length,n);assert.equal([...s.matchAll(/595\.28 0 0 841\.89 0 0 cm/g)].length,n);assert(s.includes("%%EOF"));}

async function testHomeNavigation(context){
 for(const theme of ["dark","light"]){
  const page=await context.newPage();
  await page.addInitScript(t=>localStorage.setItem("s22-calendar-theme",t),theme);
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html",{waitUntil:"domcontentloaded"});
  const nav=page.locator("main.home-main>.home-quick-links");
  const controls=nav.locator(":scope > a, :scope > button");
  assert.equal(await controls.count(),8);
  assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
  for(const [width,columns] of [[1920,8],[1440,8],[1439,4],[1281,4],[1280,4],[1279,4],[1024,4],[768,4],[701,4],[700,2],[390,2],[360,2],[351,2],[350,1],[320,1]]){
   await page.setViewportSize({width,height:900});
   const info=await nav.evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const boxes=[...el.children].map(c=>{const b=c.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,scrollWidth:c.scrollWidth,clientWidth:c.clientWidth,name:c.textContent.trim().replace(/\s+/g," ")};});
    return {columns:getComputedStyle(el).gridTemplateColumns.split(" ").length,rect:{x:rect.x,right:rect.right},boxes,viewport:document.documentElement.clientWidth};
   });
   const label=theme+" "+width+"px";
   assert.equal(info.columns,columns,label+" columns");
   assert.equal(info.boxes.length,8,label+" controls");
   assert.equal(new Set(info.boxes.map(b=>Math.round(b.y))).size,Math.ceil(8/columns),label+" rows");
   assert(info.rect.x>=-1&&info.rect.right<=info.viewport+1,label+" nav fits viewport");
   for(const b of info.boxes){
    assert(Math.abs(b.w-info.boxes[0].w)<1&&Math.abs(b.h-info.boxes[0].h)<1,label+" equal buttons");
    assert(b.h>=44&&b.x>=info.rect.x-1&&b.right<=info.rect.right+1,label+" touch size and bounds");
    assert(b.scrollWidth<=b.clientWidth+1,label+" no horizontal overflow in "+b.name+" ("+b.scrollWidth+"/"+b.clientWidth+" px)");
   }
   console.log("PASS homepage navigation",theme,width,columns+" columns");
  }
  await page.setViewportSize({width:390,height:844});
  await nav.locator('a[href="./kvk-info.html"]').click();
  await page.waitForURL("**/kvk-info.html");
  await page.locator("#flags").click();
  await page.locator("#flag-costs").waitFor();
  async function checkFlagPNG(selector,name,height){
   const [download]=await Promise.all([page.waitForEvent("download",{timeout:10000}),page.locator(selector).click()]);
   assert.equal(download.suggestedFilename(),name);
   const png=await fs.readFile(await download.path());
   assert.equal(png.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
   assert.equal(png.readUInt32BE(16),1800);
   assert.equal(png.readUInt32BE(20),height);
   await download.delete();
  }
  await checkFlagPNG("#tablePNG","RoK_Flag_Costs_Table_1-500.png",3042);
  assert.equal(await page.locator("#flag-costs thead .resource").count(),6);
  assert.equal(await page.locator("#flag-costs tbody tr").count(),40);
  await page.locator('.reward-category[href="#flag-calculator"]').click();
  await page.locator("#flag-calculator").waitFor();
  assert.equal(await page.locator("#totals .resource").count(),6);
  assert.equal(await page.locator("#totals b").first().textContent(),"2,200,000");
  await page.locator("#to").fill("500");
  assert.equal(await page.locator("#totals b").first().textContent(),"76,750,000");
  await page.locator("#from").fill("250");
  await checkFlagPNG("#totalPNG","RoK_Flag_Costs_250-500.png",1008);
  await page.locator("#to").fill("200");
  assert(await page.locator("#totalPNG").isDisabled());
  await page.getByRole("button",{name:"Reset",exact:true}).click();
  assert.equal(await page.locator("#from").inputValue(),"1");
  assert.equal(await page.locator("#to").inputValue(),"100");
  assert.equal(await page.locator("#totals b").first().textContent(),"2,200,000");
  await page.locator("#flags").click();
  assert.equal(await page.locator("#flag-costs").isVisible(),true);
  assert.equal(await page.locator("#flag-calculator").isVisible(),false);
  await page.goto("http://127.0.0.1:"+server.address().port+"/index.html",{waitUntil:"domcontentloaded"});
  await page.locator("#registrationRulesButton").click();
  await page.locator("#registrationRulesDialog[open]").waitFor();
  await page.locator("#domainStructure > summary").click();
  assert.equal(await page.locator("#domainStructure").evaluate(el=>el.open),true);
  await page.locator("#registrationRulesDialog .reg-rules-close").click();
  await page.locator("#registrationRulesDialog:not([open])").waitFor({state:"attached"});
  await page.locator('main.home-main>.home-quick-links a[href="./kvk-rewards.html"]').click();
  await page.waitForURL("**/kvk-rewards.html");
  await page.locator("#rokSiteNav").waitFor();
  const bannerArtwork=await page.locator("header.reference-banner").evaluate(async header=>{
   const bg=getComputedStyle(header).backgroundImage;
   const match=bg.match(/url\(["']?(data:image\/webp;base64,[A-Za-z0-9+/=]+)["']?\)/);
   if(!match)return false;
   const img=new Image();img.src=match[1];await img.decode();
   return img.naturalWidth>0&&img.naturalHeight>0;
  });
  assert.equal(bannerArtwork,true,"Original shop-style banner artwork must load");
  const rewardsSource=await fs.readFile(path.join(root,"kvk-rewards.html"),"utf8");
  const shopSource=await fs.readFile(path.join(root,"kvk-shop.html"),"utf8");
  const art=source=>source.match(/<style id="reference-banner-art">[\s\S]*?<\/style>/)?.[0];
  assert.ok(art(shopSource));
  assert.equal(art(rewardsSource),art(shopSource),"Rewards banner matches shop exactly");
  assert.equal(await page.locator("html").getAttribute("data-theme"),theme);
  assert.equal(await page.locator("#camp-4-title").textContent(),"4 Camp KvK");
  assert.equal(await page.locator("#camp-6-title").textContent(),"6 Camp KvK");
  assert.equal(await page.locator(".camp .section-head p").count(),0);
  assert.equal(await page.locator("#camp-4 tbody tr").count(),7);
  assert.equal(await page.locator("#camp-6 tbody tr").count(),7);
  assert.equal(await page.locator("#individual tbody tr").count(),6);
  assert.equal(await page.locator("#camp-4 tbody tr").first().locator("td").last().evaluate(td=>[...td.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim()),"100,000,000,000");
  assert.equal(await page.locator("#camp-6 tbody tr").first().locator("td").last().evaluate(td=>[...td.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join("").trim()),"150,000,000,000");
  for(const width of [320,390,1440,1920]){
   await page.setViewportSize({width,height:900});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Rewards page fits "+width+"px");
  }
  const categories=page.locator(".rewards-categories a");
  assert.equal(await categories.count(),3);
  assert.equal(await categories.first().textContent(),"Lost Kingdom Tier");
  assert.equal(await page.locator("#lost-kingdom-tier").isVisible(),true);
  assert.equal(await page.locator(".reward-view:visible").count(),1);
  for(const width of [320,390,1440,1920]){
   await page.setViewportSize({width,height:900});
   const [sidebar,content]=await Promise.all([page.locator(".rewards-sidebar").boundingBox(),page.locator(".rewards-content").boundingBox()]);
   if(width>760)assert(sidebar.x+sidebar.width<=content.x,"Sidebar must be left of content");
   else assert(sidebar.y+sidebar.height<=content.y+1,"Mobile categories must be above content");
   for(const id of ["lost-kingdom-rank","camp-4","individual","points"]){
    assert.equal(await page.locator("#lost-kingdom-tier #"+id).isVisible(),true,id+" visible in combined category");
   }
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Rewards category fits "+width+"px");
  }
  for(const width of [320,350,390,700,761,900,1050,1051,1150,1151,1280,1440,1599,1600,1920]){
   await page.setViewportSize({width,height:900});
   for(const selected of ["camp-6","camp-4"]){
    await page.locator('.camp-switch button[aria-controls="'+selected+'"]').evaluate(button=>button.click());
    assert.equal(await page.locator("#"+selected).isVisible(),true);
    const clipping=await page.locator("#lost-kingdom-tier td[data-number]:visible").evaluateAll(cells=>cells.flatMap(cell=>{
     const rect=cell.getBoundingClientRect();
     const text=[...cell.childNodes].find(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
     if(!text)return ["Missing number"];
     const range=document.createRange();range.selectNodeContents(text);
     const lines=[...range.getClientRects()];
     return lines.length!==1||lines.some(r=>r.left<rect.left-1||r.right>rect.right+1||r.top<rect.top-1||r.bottom>rect.bottom+1)?[text.textContent+" clipped at "+document.documentElement.clientWidth+"px"]:[];
    }));
    assert.deepEqual(clipping,[],theme+" "+selected+" full numbers at "+width+"px");
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"No page overflow at "+width+"px");
   }
  }
  for(const width of [320,390,600,900,1150,1151,1440,1920]){
   await page.setViewportSize({width,height:900});
   const info=await page.locator("#camp-4 table").evaluate(table=>{
    const a=table.tBodies[0].rows[0],b=table.tBodies[0].rows[1],td=a.cells[1],label=a.querySelector(".mobile-cell-label"),head=table.tHead;
    return {size:parseFloat(getComputedStyle(td).fontSize),first:getComputedStyle(a).backgroundColor,second:getComputedStyle(b).backgroundColor,labelDisplay:getComputedStyle(label).display,headWidth:head.getBoundingClientRect().width};
   });
   assert(info.size>=13,theme+" readable number size "+width+"px");
   assert.notEqual(info.first,info.second,theme+" alternating row background "+width+"px");
   assert.equal(info.labelDisplay!=="none",width<=1150,theme+" responsive labels "+width+"px");
   if(width>1150)assert(info.headWidth>1,"Desktop table header visible");
   for(const selected of ["camp-6","camp-4"]){
    await page.locator('.camp-switch button[aria-controls="'+selected+'"]').click();
    for(const id of ["camp-4","camp-6"]){
     assert.equal(await page.locator("#"+id).isVisible(),id===selected,"Camp switch shows only "+selected);
    }
    const box=await page.locator("#"+selected).boundingBox();
    assert(box.x>=-1&&box.x+box.width<=width+1,"Selected camp fits viewport");
   }
  }
  const ratingIcons=page.locator("#lost-kingdom-rank .kingdom-rating-art");
  assert.equal(await page.locator(".kingdom-rating-start").textContent(),"","Starting rank uses icon only");
  assert.equal(await page.locator(".kingdom-rating-start img").getAttribute("alt"),"Rank A","Accessible starting rank");
  assert.equal(await ratingIcons.count(),49,"A starting rank plus both camp table desktop and mobile labels");
  const ratingMap={"A":3,"A+":4,"S":2,"S+":1};
  const ratingData=await ratingIcons.evaluateAll(imgs=>imgs.map(img=>({rank:img.parentElement.dataset.rating,src:img.getAttribute("src")})));
  assert(ratingData.every(x=>x.src==="./assets/img_KVKRatingIcon"+ratingMap[x.rank]+".webp"),"Original rating icon mapping");
  assert((await ratingIcons.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth===64&&img.naturalHeight===64}catch{return false}})))).every(Boolean),"All rating icons decode");
  for(const width of [390,1440]){
   await page.setViewportSize({width,height:900});
   for(const selected of ["camp-6","camp-4"]){
    await page.locator('.camp-switch button[aria-controls="'+selected+'"]').evaluate(button=>button.click());
    assert.equal(await page.locator("#"+selected+" .kingdom-rating-header:visible").count(),width>1150?3:0);
    assert.equal(await page.locator("#"+selected+" .kingdom-rating-mobile:visible").count(),width<=1150?21:0);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Rating icons fit viewport");
   }
  }
  const tierArt=page.locator("#lost-kingdom-tier img.tier-item-art");
  assert.equal(await tierArt.count(),5,"Five rank title icons remain");
  assert.equal(await page.locator('#lost-kingdom-tier img[src$="img_icon_item_2406.webp"]').count(),0,"No Autarch Testimony icons in tier tables");
  assert.equal(await page.locator('#occupation-rewards .testimony-slot img[src$="img_icon_item_2406.webp"]').count(),1,"Occupation Reward testimony icon retained");
  assert.equal(await page.locator("#individual .tier-title-art").count(),5);
  assert.equal(await page.locator("#reward-items").count(),0);
  const loadedArt=await tierArt.evaluateAll(async imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth>0&&img.naturalHeight>0}catch{return false}})));
  assert(loadedArt.every(Boolean),"All KvK Rewards icons must decode");
  const rankBadges=page.locator("#individual img.tier-rank-art");
  assert.equal(await rankBadges.count(),6,"Six original individual rank badges");
  assert.deepEqual(await rankBadges.evaluateAll(imgs=>imgs.map(img=>img.getAttribute("src"))),["./assets/img_KVKRatingRuleNewPage_Lv1.webp","./assets/img_KVKRatingRuleNewPage_Lv2.webp","./assets/img_KVKRatingRuleNewPage_Lv3.webp","./assets/img_KVKRatingRuleNewPage_Lv4.webp","./assets/img_KVKRatingRuleNewPage_Lv5.webp","./assets/img_KVKRatingRuleNewPage_Lv6.webp"]);
  assert.deepEqual(await rankBadges.evaluateAll(imgs=>imgs.map(img=>img.closest(".tier-rank-label").querySelector("span").textContent)),["Kingdom Elite","Frontline Warrior","Hardened Veteran","Unrivaled General","Immaculate Vanquisher","Eternal Conqueror"],"Rank badge assignment");
  assert((await rankBadges.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth===48&&img.naturalHeight===81}catch{return false}})))).every(Boolean),"All six rank badges decode");
  for(const [rank,number] of [["Frontline Warrior",3277],["Hardened Veteran",3278],["Unrivaled General",3279],["Immaculate Vanquisher",3280],["Eternal Conqueror",3281]]){
    const row=page.locator("#individual tbody tr").filter({hasText:rank});
    assert.equal(await row.locator("img.tier-title-art").getAttribute("src"),"./assets/img_icon_item_"+number+".webp");
  }
  for(const width of [320,390,1050,1280,1600,1920]){
   await page.setViewportSize({width,height:900});
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Reward icons fit "+width+"px");
  }
  await categories.first().click();
  assert.equal(await categories.first().getAttribute("aria-current"),"page");
  assert.equal(new URL(page.url()).hash,"#lost-kingdom-tier");
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await page.locator("#lost-kingdom-tier").isVisible(),true);
  await page.evaluate(()=>{location.hash="#individual"});
  assert.equal(await page.locator("#individual").isVisible(),true);
  assert.equal(await categories.first().getAttribute("aria-current"),"page");
  await page.locator("#theme").click();
  assert.equal(await page.locator("html").getAttribute("data-theme"),theme==="dark"?"light":"dark");
  await page.locator('.rewards-categories a[href="#occupation-rewards"]').click();
  assert.equal(await page.locator("#occupation-rewards").isVisible(),true);
  assert.equal(await page.locator("#occupation-rewards .settlement-rank").count(),7);
  const vindicatorRules=page.locator("#occupation-rewards #vindicator-rules");
  assert.equal(await vindicatorRules.count(),1,"Vindicator rules present");
  assert.deepEqual(await vindicatorRules.locator("li").allTextContents(),["Vindicator rewards will be sent via mail after the Lost Kingdom has been settled. If you've already received an Autarch reward, you will not receive a Vindicator reward.","The Inscription Shop will be opened for a limited time. If you've earned the required eligibility, you'll be able to purchase inscriptions. Your Inscription Shop eligibility will only be valid for the current Lost Kingdom and will expire at the end of the event.","If you earned a Vindicator reward this Season, in the following Season the Aspirant Tavern will be upgraded into the Vindicator Tavern. Your eligibility will be lost at the end of this event."],"Original Vindicator rules");
  assert.equal(await vindicatorRules.locator("ol").isVisible(),false,"Rules collapsed initially");
  await vindicatorRules.locator("summary").click();
  assert.equal(await vindicatorRules.locator("ol").isVisible(),true,"Rules expand");
  await vindicatorRules.locator("summary").click();
  assert.equal(await vindicatorRules.locator("ol").isVisible(),false,"Rules collapse");
  const occupationPasses=page.locator('#occupation-rewards img[src$="img_icon_item_2468.webp"],#occupation-rewards img[src$="img_icon_item_2469.webp"]');
  assert.equal(await occupationPasses.count(),7,"All occupation pass icons present");
  const passButtons=page.locator(".vindicator-trigger"),passTip=page.locator("#vindicator-info");
  assert.equal(await passButtons.count(),6);
  const autarchPass=page.locator(".autarch-trigger");
  assert.equal(await autarchPass.count(),1,"Autarch Pass tooltip trigger");
  const autarchDescription="A pass required to enter the Autarch Tavern. When the next Lost Kingdom begins, you will be able to spend Gems at the Autarch Tavern to recruit your preferred commanders. Having received an Autarch reward, you can recruit 30 times.";
  await page.setViewportSize({width:1440,height:900});
  await autarchPass.hover();
  assert.equal(await passTip.isVisible(),true,"Autarch tooltip on hover");
  assert.equal(await page.locator("#pass-tooltip-title").textContent(),"Autarch Pass");
  assert.equal(await page.locator("#vindicator-description").textContent(),autarchDescription);
  await page.mouse.move(0,0);
  assert.equal(await passTip.isVisible(),false);
  await page.setViewportSize({width:390,height:844});
  await autarchPass.click();
  assert.equal(await passTip.isVisible(),true,"Autarch tooltip on click");
  const autarchBounds=await passTip.boundingBox();
  assert(autarchBounds.x>=0&&autarchBounds.x+autarchBounds.width<=391&&autarchBounds.y>=0&&autarchBounds.y+autarchBounds.height<=845,"Autarch tooltip fits mobile viewport");
  await autarchPass.click();
  assert.equal(await passTip.isVisible(),false,"Autarch tooltip closes on second click");
  assert.deepEqual(await passButtons.evaluateAll(bs=>bs.map(b=>b.dataset.vindicatorCount)),["30","25","20","15","10","5"]);
  await page.setViewportSize({width:1440,height:900});
  const rank7=passButtons.nth(4);
  await rank7.hover();
  assert.equal(await passTip.isVisible(),true,"Vindicator tooltip on hover");
  assert.equal(await page.locator("#pass-tooltip-title").textContent(),"Vindicator Pass");
  assert((await passTip.textContent()).includes("Having received a rank 7 Vindicator reward, you can recruit 10 times."));
  await page.mouse.move(0,0);
  assert.equal(await passTip.isVisible(),false,"Hover tooltip closes");
  await rank7.click();
  assert.equal(await rank7.getAttribute("aria-expanded"),"true");
  await page.mouse.move(0,0);
  assert.equal(await passTip.isVisible(),true,"Click pins tooltip");
  await page.keyboard.press("Escape");
  assert.equal(await passTip.isVisible(),false,"Escape closes tooltip");
  await page.setViewportSize({width:390,height:844});
  await passButtons.last().click();
  assert((await passTip.textContent()).includes("rank 8 Vindicator reward, you can recruit 5 times."));
  const tooltipBounds=await passTip.boundingBox();
  assert(tooltipBounds.x>=0&&tooltipBounds.x+tooltipBounds.width<=391&&tooltipBounds.y>=0&&tooltipBounds.y+tooltipBounds.height<=845,"Tooltip fits mobile viewport");
  await passButtons.last().click();
  assert.equal(await passTip.isVisible(),false,"Second click closes tooltip");
  const formationIcons=page.locator('#occupation-rewards img[src$="img_icon_item_2526.webp"]');
  assert.equal(await formationIcons.count(),7,"All formation chest icons present");
  assert.equal(await page.locator('#occupation-rewards .slot.gold img[src$="img_icon_item_2526.webp"]').count(),3,"Legendary chest slots");
  assert.equal(await page.locator('#occupation-rewards .slot.purple img[src$="img_icon_item_2526.webp"]').count(),4,"Epic chest slots");

  assert((await formationIcons.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth>0}catch{return false}})))).every(Boolean),"Formation chest icons decode");
  assert((await occupationPasses.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth>0}catch{return false}})))).every(Boolean),"Occupation pass icons decode");
  assert.deepEqual(await occupationPasses.evaluateAll(imgs=>imgs.map(img=>img.closest("button").dataset.recruitments)),["30","30","25","20","15","10","5"],"Pass recruitments remain available in tooltip data");
  assert.equal(await page.locator(".reward-view:visible").count(),1);
  await page.locator('.rewards-categories a[href="#honor-rewards"]').click();
  assert.equal(await page.locator("#honor-rewards").isVisible(),true);
  assert.equal(await page.locator("#honor-individual .settlement-rank").count(),9);
  const resourceIcons=page.locator('#honor-individual img[src$="img_icon_item_68.webp"]');
  assert.equal(await resourceIcons.count(),9,"Level 4 resource chest icons present");
  assert((await resourceIcons.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth>0}catch{return false}})))).every(Boolean),"Resource chest icons decode");
  await page.locator('[data-honor-tab="coalition"]').click();
  assert.equal(await page.locator("#honor-coalition").isVisible(),true);
  assert.equal(await page.locator("#honor-coalition .settlement-rank").count(),5,"One header per coalition rank");
  assert.equal(await page.locator("#honor-coalition .coalition-role").count(),8,"All role groups retained");
  assert.equal(await page.locator("#honor-coalition .settlement-item").count(),40,"All coalition rewards retained");
  assert.deepEqual(await page.locator("#honor-coalition .coalition-rank .settlement-ribbon").allTextContents(),["Rank 1","Rank 2","Rank 3","Rank 4–10","Rank 11–20"]);
  for(const width of [390,1440,1920]){
   await page.setViewportSize({width,height:900});
   const first=page.locator("#honor-coalition .coalition-rank").first();
   assert.deepEqual(await first.locator(".coalition-role-heading").allTextContents(),["R4–R5","R1–R3"]);
   const [left,right]=await Promise.all([first.locator(".coalition-role").nth(0).boundingBox(),first.locator(".coalition-role").nth(1).boundingBox()]);
   if(width>=1440){assert(Math.abs(left.y-right.y)<1&&left.x+left.width<=right.x+1,"Coalition roles side by side");}
   else{assert(left.y+left.height<=right.y+1,"Coalition roles stacked on mobile");}
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Coalition comparison fits viewport");
  }
  const creditsIcons=page.locator('#honor-coalition img[src$="img_icon_item_90.webp"]');
  assert.equal(await creditsIcons.count(),8,"All Alliance Credits icons present");
  assert.equal(await page.locator('#honor-coalition .slot.blue img[src$="img_icon_item_90.webp"]').count(),8,"Alliance Credits use blue in-game rarity");
  assert((await creditsIcons.evaluateAll(imgs=>imgs.map(img=>img.closest(".slot").querySelector(".rarity").style.backgroundPosition))).every(pos=>Math.abs(parseFloat(pos)-57.142857142857146)<0.001&&pos.endsWith("50%")),"Alliance Credits use blue rarity artwork");
  assert((await creditsIcons.evaluateAll(imgs=>Promise.all(imgs.map(async img=>{try{await img.decode();return img.naturalWidth>0}catch{return false}})))).every(Boolean),"Alliance Credits icons decode");
  assert.equal(await page.locator("#honor-individual").isVisible(),false);
  await page.locator('[data-honor-tab="camp"]').click();
  assert.equal(await page.locator("#honor-camp").isVisible(),true);
  assert.equal(await page.locator("#honor-camp .settlement-rank").count(),4);
  assert.equal(await page.locator("#honor-camp .settlement-item").count(),20,"Camp reward entries remain shared across variants");
  assert.deepEqual(await page.locator("#honor-camp .camp-rank-variant>span").allTextContents(),["Rank 4","Rank 4–6"]);
  assert.deepEqual(await page.locator("#honor-camp .camp-rank-variant small").allTextContents(),["4 Camp","6 Camp"]);
  assert.deepEqual(await page.locator("#honor-camp .settlement-rank").last().locator(".qty").allTextContents(),["1","1","4","4","4"],"Same bottom-rank rewards in four- and six-camp KvK");
  assert.equal(await page.locator("#occupation-rewards .settlement-camp-coverage").count(),0,"Story labels removed");
  assert.equal(await page.locator("#honor-rewards .settlement-camp-coverage").count(),0,"Story labels removed");
  for(const width of [320,390,768,1151,1440,1920]){
   await page.setViewportSize({width,height:900});
   for(const tab of ["individual","coalition","camp"]){
    await page.locator('[data-honor-tab="'+tab+'"]').click();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Honor rewards fit "+tab+" "+width+"px");
   }
   await page.locator('.rewards-categories a[href="#occupation-rewards"]').click();
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Occupation rewards fit "+width+"px");
   await page.locator('.rewards-categories a[href="#honor-rewards"]').click();
  }
  await page.reload({waitUntil:"domcontentloaded"});
  assert.equal(await page.locator("#honor-rewards").isVisible(),true);
  assert.equal(await page.locator("#honor-individual").isVisible(),true);
  // Match the exact Pre-KvK item-slot styling, including responsive sizing.
  const source=await fs.readFile(path.join(root,"war-of-conquest.html"),"utf8");
  const reference=source.match(/\.reward-list\{display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap\}[\s\S]*?\.reward-name\{[^}]+\}/)[0];
  const scoped=reference.replace(/(^|})([^{}]+)\{/g,(m,sep,sel)=>sep+sel.split(",").map(s=>".settlement-view "+s.trim()).join(",")+"{");
  assert(rewardsSource.includes(scoped),"Reuse Pre-KvK slot CSS verbatim");
  assert.equal(await page.locator(".settlement-item.reward").count(),151,"All original rewards retained");
  assert.equal(await page.locator(".settlement-item.reward .slot:not(.pass-slot) .qty").count(),144,"All regular item counts retained");
  assert.equal(await page.locator(".pass-slot .qty,.pass-slot .rarity").count(),0,"Passes have no count or rarity background");
  for(const category of ["occupation-rewards","honor-rewards"]){
   await page.locator('.rewards-categories a[href="#'+category+'"]').click();
   for(const width of [320,390,760,761,1440]){
    await page.setViewportSize({width,height:900});
    for(const tab of category==="honor-rewards"?["individual","coalition","camp"]:[null]){
     if(tab)await page.locator('[data-honor-tab="'+tab+'"]').click();
     const icons=await page.locator('#'+category+' .slot:not(.pass-slot):not(.testimony-slot):visible').evaluateAll(nodes=>nodes.map(el=>{
      const s=getComputedStyle(el),b=el.getBoundingClientRect(),frame=getComputedStyle(el,"::after"),art=el.querySelector(".art"),q=el.querySelector(".qty"),a=art.getBoundingClientRect(),qr=q.getBoundingClientRect();
      return {w:b.width,h:b.height,radius:s.borderRadius,frame:frame.borderTopWidth,art:!!art,qty:q.textContent,artFits:a.left>=b.left&&a.right<=b.right+1&&a.top>=b.top&&a.bottom<=b.bottom+1,qtyFits:qr.left>=b.left&&qr.right<=b.right+1&&qr.bottom<=b.bottom+1};
     }));
     const size=width<=760?50:56;
     assert(icons.length>0&&icons.every(i=>i.w===size&&i.h===size&&i.radius==="8px"&&i.frame==="3px"&&i.art&&i.qty&&i.artFits&&i.qtyFits),"Pre-KvK slots and counts fit "+category+" "+width+"px");
     if(category==="occupation-rewards"){
      const passes=await page.locator(".pass-slot:visible").evaluateAll(nodes=>nodes.map(el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect(),a=el.querySelector("img").getBoundingClientRect();return {w:b.width,h:b.height,aw:a.width,ah:a.height,bg:s.backgroundColor,shadow:s.boxShadow,frame:getComputedStyle(el,"::after").content};}));
      const passSize=width<=760?68:76;
      assert.equal(passes.length,7);
      assert(passes.every(p=>p.w===passSize&&p.h===passSize&&p.aw===passSize&&p.ah===passSize&&p.bg==="rgba(0, 0, 0, 0)"&&p.shadow==="none"&&p.frame==="none"),"Pass artwork without frame, count or background");
      const testimony=page.locator("#occupation-rewards .testimony-slot");
      assert.equal(await testimony.count(),1,"One standalone Autarch Testimony");
      assert.equal(await testimony.locator(".rarity").count(),0,"No Testimony rarity background");
      assert.equal(await testimony.locator(".qty").textContent(),"1","Testimony count retained");
      const countPosition=await testimony.evaluate(el=>{const b=el.getBoundingClientRect(),q=el.querySelector(".qty").getBoundingClientRect();return {right:(b.right-q.right)/b.width,bottom:(b.bottom-q.bottom)/b.height};});
      assert(Math.abs(countPosition.right-0.22)<0.02&&Math.abs(countPosition.bottom-0.09)<0.02,"Testimony count anchored to the front card, not the transparent canvas edge");
      const testimonyStyle=await testimony.evaluate(el=>{const s=getComputedStyle(el),b=el.getBoundingClientRect(),a=el.querySelector("img").getBoundingClientRect(),q=el.querySelector(".qty").getBoundingClientRect();return {w:b.width,h:b.height,aw:a.width,ah:a.height,bg:s.backgroundColor,shadow:s.boxShadow,frame:getComputedStyle(el,"::after").content,qtyFits:q.left>=b.left&&q.right<=b.right+1&&q.top>=b.top&&q.bottom<=b.bottom+1};});
      assert(testimonyStyle.w===passSize&&testimonyStyle.h===passSize&&testimonyStyle.aw===passSize&&testimonyStyle.ah===passSize&&testimonyStyle.bg==="rgba(0, 0, 0, 0)"&&testimonyStyle.shadow==="none"&&testimonyStyle.frame==="none"&&testimonyStyle.qtyFits,"Testimony matches standalone pass artwork with visible count");
     }
     assert(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),"Reward layout fits viewport");
    }
   }
  }
  console.log("PASS KvK Rewards page",theme);
  await page.close();
 }
}
