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
