"use strict";
const fs=require("node:fs"),path=require("node:path");
const [dir,sha,version]=process.argv.slice(2);
if(!dir||!(/^[a-f0-9]{40}$/).test(sha)||!(/^\d+\.\d+\.\d+$/).test(version))throw Error("Invalid release metadata");
const pages=fs.readdirSync(dir).filter(name=>name.endsWith(".html"));
const required=["index.html","compare.html","war-of-conquest.html","crystal-bundles.html","kvk-shop.html","kvk-rewards.html","march-of-the-legions.html","heroic-anthem.html","tides-of-war.html","mighty-assembly.html","song-of-troy.html","king-of-all-britain.html","siege-of-orleans.html","warriors-unbound.html","storm-of-stratagems.html","keener-blades.html","king-of-the-nile.html","strife-of-the-eight.html"];
const missing=required.filter(name=>!pages.includes(name));
if(missing.length)throw Error("Missing required planner pages: "+missing.join(", "));
for(const page of pages){
 const file=path.join(dir,page),html=fs.readFileSync(file,"utf8");
 if(!/<head\b[^>]*>/i.test(html)||html.includes("data-release-sha="))throw Error("Invalid release injection target: "+page);
 // Preserve existing content hashes; release-tag every local JS/CSS reference.
 const stamped=html.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=["'])(\.\/assets\/[^"'?#]+\.(?:js|css))([^"']*)(["'])/gi,(_,prefix,asset,suffix,quote)=>{
  const u=new URL(asset+suffix,"https://release.invalid/");
  u.searchParams.set("rev",sha);
  return prefix+asset+u.search+u.hash+quote;
 }).replace(/<head\b[^>]*>/i,head=>head+'<script src="./assets/version-check.js?rev='+sha+'" data-release-sha="'+sha+'" data-release-version="'+version+'"></script>');
 if(!stamped.includes('data-release-sha="'+sha+'"'))throw Error("Missing release bootstrap: "+page);
 fs.writeFileSync(file,stamped);
}
fs.writeFileSync(path.join(dir,"release.json"),JSON.stringify({sha,version})+"\n");
console.log("Release metadata and cache keys stamped on "+pages.length+" pages.");
