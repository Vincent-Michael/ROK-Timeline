(() => {
  "use strict";

  function init() {
    const share = document.querySelector(".exports #shareTimeline, .exports #share");
    if (!share || document.getElementById("discordOverview")) return;

    const style = document.createElement("style");
    style.textContent = `
      .discord-overview-dialog { width:min(720px,94vw); max-width:94vw; padding:20px; border:1px solid var(--line,#465a76); border-radius:12px; color:var(--ink,#e7edf7); background:var(--panel,#172231); box-shadow:0 18px 60px #0008; }
      .discord-overview-dialog::backdrop { background:#050a12b8; }
      .discord-overview-dialog h2 { margin:0 0 6px; font-size:20px; }
      .discord-overview-dialog p { margin:0 0 12px; color:var(--muted,#a8b7cc); font-size:13px; }
      .discord-overview-dialog textarea { display:block; width:100%; min-height:300px; resize:vertical; padding:12px; border:1px solid var(--line,#465a76); border-radius:8px; background:var(--bg,#0e1520); color:var(--ink,#e7edf7); font:14px/1.55 ui-monospace,SFMono-Regular,Consolas,monospace; }
      .discord-overview-mode { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin:0 0 12px; }
      .discord-overview-mode select { flex:1; min-width:0; }
      .discord-overview-mode[hidden] { display:none; }
      .ics-options { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px 16px; }
      .ics-options label { display:flex; align-items:center; gap:7px; font-size:14px; }
      @media(max-width:600px) { .ics-options { grid-template-columns:1fr; } }
      .discord-overview-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:12px; }
      .discord-overview-actions button { min-height:40px; }
      @media(max-width:600px) { .discord-overview-dialog { padding:14px; } .discord-overview-dialog textarea { min-height:48vh; font-size:13px; } }
    `;
    document.head.append(style);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "discordOverview";
    btn.className = "primary";
    btn.textContent = "Discord Summary";
    btn.setAttribute("aria-label", "Create a readable Discord timeline summary");
    share.insertAdjacentElement("afterend", btn);


    // Calendar export shares the existing timeline engine and its UTC values.
    const calendarBtn = document.createElement("button");
    calendarBtn.type = "button";
    calendarBtn.id = "calendarIcsExport";
    calendarBtn.textContent = "Calendar Export (.ics)";
    btn.insertAdjacentElement("afterend",calendarBtn);
    const calendarDialog = document.createElement("dialog");
    calendarDialog.className = "discord-overview-dialog";
    calendarDialog.setAttribute("aria-labelledby","calendarIcsTitle");
    calendarDialog.innerHTML = '<h2 id="calendarIcsTitle">Calendar Export (.ics)</h2><p>Import the selected KvK timeline into Google Calendar, Outlook or Apple Calendar. Times are exported in UTC and displayed in your calendar’s local time zone.</p><fieldset style="border:1px solid var(--line,#465a76);border-radius:8px;padding:12px;margin:0 0 12px"><legend>Include events</legend><div class="ics-options"><label><input type="checkbox" value="reg" checked> Registration &amp; Matchmaking</label><label><input type="checkbox" value="pre" checked> KvK Start / End &amp; Pre-KvK</label><label><input type="checkbox" value="pass" checked> Pass Openings</label><label><input type="checkbox" value="ruins" checked> Ancient Ruins / Spring of Ra</label><label><input type="checkbox" value="altar" checked> Altars / Font of Ra</label><label><input type="checkbox" value="special" checked> Holy Sites &amp; Special Milestones</label><label><input type="checkbox" value="chapter"> Chronicles</label><label><input type="checkbox" value="other"> Other Events &amp; Bundles</label></div></fieldset><div class="discord-overview-mode"><label for="icsReminder">Reminder</label><select id="icsReminder"><option value="0">No reminder</option><option value="15">15 minutes before</option><option value="30">30 minutes before</option><option value="60">1 hour before</option><option value="360">6 hours before</option><option value="1440">24 hours before</option></select></div><p data-ics-count aria-live="polite"></p><p>Calculated schedule, not live game data. Re-export if dates change. Import into a separate calendar to avoid duplicate entries.</p><div class="discord-overview-actions"><button type="button" data-close>Close</button><button type="button" class="primary" data-download>Download .ics</button></div>';
    document.body.append(calendarDialog);
    const calendarCount = calendarDialog.querySelector("[data-ics-count]");
    const calendarDownload = calendarDialog.querySelector("[data-download]");
    const calendarOptions = () => new Set([...calendarDialog.querySelectorAll(".ics-options input:checked")].map(e=>e.value));
    const icsDate = ms => new Date(ms).toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
    const icsEscape = value => String(value??"").replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
    // RFC 5545: fold each content line to at most 75 UTF-8 octets.
    const icsFold = line => {
      const result=[]; let current="", bytes=0;
      for(const ch of line){
        const n=ch.codePointAt(0), size=n<=0x7f?1:n<=0x7ff?2:n<=0xffff?3:4;
        if(bytes+size>75){result.push(current);current=" ";bytes=1;}
        current+=ch;bytes+=size;
      }
      result.push(current);return result.join("\r\n");
    };
    const icsHash = value => {
      let h=2166136261;
      for(const ch of value){h^=ch.codePointAt(0);h=Math.imul(h,16777619);}
      return (h>>>0).toString(16).padStart(8,"0");
    };
    function calendarData(selected){
      const march=!!document.querySelector("#registration");
      const reg=Date.parse(document.querySelector("#reg, #registration")?.value+"T00:00:00Z");
      const start=Date.parse(document.querySelector("#start")?.value+"Z");
      const variant=document.querySelector("#schema, #mode");
      if(!Number.isFinite(reg)||!Number.isFinite(start)||reg>start||document.querySelector("#error")?.textContent.trim()||typeof state==="undefined"||!state?.events?.length||state.chapters?.[0]?.start!==start)throw Error("Set valid timeline dates first.");
      const end=march?kvkEnd(start):kvkEnd(start,variant?.value);
      if(!Number.isFinite(end)||end<=start)throw Error("Invalid KvK end date.");
      const title=document.querySelector("#pageTitle")?.textContent.trim()||"RoK Timeline";
      const subtitle=document.querySelector("#schemaSubtitle, #storySubtitle")?.textContent.trim()||variant?.selectedOptions[0]?.textContent.trim()||"";
      const link=new URL(timelineURL(true));
      link.searchParams.set("view","calendar");link.searchParams.set("allWeeks","true");
      for(const key of ["q","cat","search","categories"])link.searchParams.delete(key);
      const events=[],seen=new Set();
      const push=(name,ms,finish,cat,note="")=>{
        if(!Number.isFinite(ms)||ms<reg||ms>end||!name)return;
        const key=name+"|"+ms;
        if(seen.has(key))return;
        seen.add(key);
        events.push({name,ms,finish:Number.isFinite(finish)&&finish>ms?Math.min(finish,end):ms,cat,note});
      };
      if(selected.has("pre")){
        push("KvK Start",start,start,"pre");
        for(const stage of preEventRanges(start))push("Pre-KvK · "+stage.name,stage.start,stage.end,"pre");
        push("Pre-KvK ends",start+6*86400000,start+6*86400000,"pre");
        push("KvK End",end,end,"pre");
      }
      const source=state.events.slice().sort((a,b)=>a.ms-b.ms);
      // Registration phases may be repeated on adjacent days: merge contiguous ranges.
      if(selected.has("reg")){
        const phases=[];
        for(const e of source.filter(e=>e.cat==="reg"&&Number.isFinite(e.ms)&&e.ms<start)){
          const finish=Math.min(start,eventProgress(e)?.end??e.ms+86400000);
          const last=phases.at(-1);
          if(last&&last.name===e.name&&last.finish===e.ms)last.finish=finish;
          else phases.push({name:e.name,ms:e.ms,finish,note:e.note});
        }
        if(!phases.length)push("Registration",reg,Math.min(reg+86400000,start),"reg");
        for(const p of phases)push(p.name,p.ms,p.finish,"reg",p.note);
      }
      if(selected.has("chapter")){
        for(const c of state.chapters||[])push("Chronicle · "+(c.name||c.EnglishTitle),c.start,c.end,"chapter");
      }
      const specialNames=new Set([...document.querySelectorAll("#metrics .metric .muted")].map(e=>e.textContent.replace(/\s+/g," ").trim().replace(/^Stratagems - /,"Stratagems · ")));
      const specialAliases={"2nd Auxiliary Slot":"Auxiliary Skill 3-Slot","3rd Auxiliary Slot":"Auxiliary Skill 4-Slot","Megingjörð (Artifact)":"Megingjörð"};
      for(const name of [...specialNames])if(specialAliases[name])specialNames.add(specialAliases[name]);
      for(const e of source){
        if(!Number.isFinite(e.ms)||e.dateOnly||e.status==="faq"||["reg","pre","chapter"].includes(e.cat))continue;
        let group;
        if(e.cat==="pass"||/\bpass\s+\d+|\blv\.\s*\d+\s+pass/i.test(e.name))group="pass";
        else if(e.cat==="ruins"||/^Ancient Ruins|^Spring of Ra/i.test(e.name))group="ruins";
        else if(e.cat==="altar"||/^Altar of Darkness|^Font of Ra/i.test(e.name))group="altar";
        else if(["holy","civitas","strategy"].includes(e.cat)||specialNames.has(e.name)||/ziggurat|king.?s?\s*land|artifact|stratagem|auxiliary|seasonal strategies/i.test(e.name))group="special";
        else group="other";
        if(selected.has(group))push(e.name,e.ms,eventProgress(e)?.end??e.ms,group,e.note);
      }
      events.sort((a,b)=>a.ms-b.ms||a.name.localeCompare(b.name));
      return {events,title,subtitle,reg,start,link:link.href,map:link.pathname,variant:variant?.value||""};
    }
    function makeCalendar(data,reminder=0,now=Date.now()){
      const lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//RoK Timeline Planer//KvK Calendar Export//EN","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:"+icsEscape(data.title)];
      const occurrence=new Map();
      for(const e of data.events){
        const key=e.cat+"|"+e.name;
        const index=(occurrence.get(key)||0)+1;occurrence.set(key,index);
        const uid=icsHash([data.map,data.variant,data.reg,key,index].join("|"))+"-"+icsHash([data.start,key,index].join("|"))+"@rok-timeline";
        const desc=[data.title,data.subtitle,e.note,"Calculated timeline; actual in-game schedule may differ.",data.link].filter(Boolean).join("\n");
        lines.push("BEGIN:VEVENT","UID:"+uid,"DTSTAMP:"+icsDate(now),"DTSTART:"+icsDate(e.ms));
        if(e.finish>e.ms)lines.push("DTEND:"+icsDate(e.finish));
        lines.push("SUMMARY:"+icsEscape(e.name),"DESCRIPTION:"+icsEscape(desc),"CATEGORIES:"+icsEscape(e.cat),"TRANSP:TRANSPARENT","URL:"+data.link);
        if(reminder>0)lines.push("BEGIN:VALARM","TRIGGER:-PT"+reminder+"M","ACTION:DISPLAY","DESCRIPTION:"+icsEscape(e.name),"END:VALARM");
        lines.push("END:VEVENT");
      }
      lines.push("END:VCALENDAR");
      return lines.map(icsFold).join("\r\n")+"\r\n";
    }
    function refreshCalendar(){
      try{
        const data=calendarData(calendarOptions());
        calendarCount.textContent=data.events.length+" events ready to export.";
        calendarDownload.disabled=!data.events.length;
      }catch(error){calendarCount.textContent=error.message;calendarDownload.disabled=true;}
    }
    calendarBtn.addEventListener("click",()=>{refreshCalendar();calendarDialog.showModal();});
    calendarDialog.addEventListener("change",refreshCalendar);
    calendarDialog.querySelector("[data-close]").addEventListener("click",()=>calendarDialog.close());
    calendarDialog.addEventListener("click",event=>{if(event.target===calendarDialog)calendarDialog.close();});
    calendarDownload.addEventListener("click",()=>{
      try{
        const data=calendarData(calendarOptions());
        if(!data.events.length)return;
        const reminder=Number(calendarDialog.querySelector("#icsReminder").value);
        const blob=new Blob([makeCalendar(data,reminder)],{type:"text/calendar;charset=utf-8"});
        const url=URL.createObjectURL(blob);
        const anchor=document.createElement("a");
        anchor.href=url;
        anchor.download=(data.title.normalize("NFKD").replace(/[^a-zA-Z0-9]+/g,"_").replace(/^_|_$/g,"")||"RoK_Timeline")+"_"+new Date(data.start).toISOString().slice(0,10)+".ics";
        document.body.append(anchor);anchor.click();anchor.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }catch(error){calendarCount.textContent=error.message;}
    });

    const dialog = document.createElement("dialog");
    dialog.className = "discord-overview-dialog";
    dialog.setAttribute("aria-labelledby", "discordOverviewTitle");
    dialog.innerHTML = '<h2 id="discordOverviewTitle">Discord Summary</h2><p>Copy-ready overview using the dates currently selected on this timeline.</p><div class="discord-overview-mode"><label for="discordOverviewMode">Format</label><select id="discordOverviewMode"><option value="standard">Standard Summary</option><option value="live">Live Summary · Date + Countdown</option></select></div><p data-live-hint hidden>Each entry shows your local Discord time, the UTC date and time, and an automatic countdown. Changed in-game dates require a new copy.</p><div class="discord-overview-mode" data-parts hidden><label for="discordOverviewPart">Message</label><select id="discordOverviewPart"></select></div><textarea readonly aria-label="Discord message"></textarea><div class="discord-overview-actions"><button type="button" data-close>Close</button><button type="button" class="primary" data-copy>Copy for Discord</button></div>';
    document.body.append(dialog);

    const textarea = dialog.querySelector("textarea");
    const formatDate = (value, dateOnly = false) => {
      const match = String(value || "").trim().match(dateOnly
        ? /^(\d{4})-(\d{2})-(\d{2})$/
        : /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
      if (!match) return "Not set";
      return dateOnly
        ? match[1] + "-" + match[2] + "-" + match[3] + " 00:00 UTC"
        : match[1] + "-" + match[2] + "-" + match[3] + " " + match[4] + ":" + match[5] + (match[6] ? ":" + match[6] : "") + " UTC";
    };
    const buildMessage = () => {
      const title = document.querySelector("#pageTitle")?.textContent.trim()
        || document.querySelector("h1")?.textContent.trim()
        || document.title.replace(/\s*[·|].*$/, "").trim();
      const reg = document.querySelector("#reg, #registration");
      const start = document.querySelector("#start");
      const lines = [
        "**" + title + "**",
        "**Reg:** " + formatDate(reg?.value, reg?.type === "date"),
        "**KvK Start:** " + formatDate(start?.value)
      ];
      const stages = [...document.querySelectorAll("#preEventStages .pre-event-stage")]
        .map(node => node.innerText.replace(/\s+/g, " ").trim())
        .filter(Boolean);
      lines.push("", "**Pre-KvK stages**");
      if (stages.length) stages.forEach(stage => lines.push("• " + stage));
      else lines.push("• No stage dates available");

      const milestones = [...document.querySelectorAll("#metrics .metric")].map(card => {
        const label = card.querySelector(".muted")?.textContent.replace(/\s+/g, " ").trim();
        const value = card.querySelector("b")?.textContent.replace(/\s+/g, " ").trim();
        return label && value ? { label, value } : null;
      }).filter(Boolean);
      lines.push("", "**Important dates**");
      if (milestones.length) milestones.forEach(item => lines.push("• **" + item.label + ":** " + item.value));
      else lines.push("• No milestone dates available");
      return lines.join("\n");
    };


    const mode = dialog.querySelector("#discordOverviewMode");
    const part = dialog.querySelector("#discordOverviewPart");
    const partsRow = dialog.querySelector("[data-parts]");
    let messages = [];
    const safeText = value => String(value ?? "").replace(/[\r\n]/g," ").replace(/([\\*_~`|>])/g,"\\$1").trim();
    const timestamp = ms => {
      if (!Number.isFinite(ms)) return "Not scheduled";
      const seconds = Math.floor(ms / 1000);
      const iso = new Date(ms).toISOString();
      const utc = iso.slice(0, 10) + " " + iso.slice(11, iso.slice(17, 19) === "00" ? 16 : 19);
      return "<t:" + seconds + ":f> · " + utc + " UTC · <t:" + seconds + ":R>";
    };
    const iconFor = name => {
      if (/king.?s?\s*land/i.test(name)) return "👑";
      if (/pass/i.test(name)) return "🏰";
      if (/ancient ruins/i.test(name)) return "🏛️";
      if (/altar/i.test(name)) return "🔥";
      if (/spring of ra/i.test(name)) return "💧";
      if (/font of ra/i.test(name)) return "☀️";
      if (/ziggurat/i.test(name)) return "🔱";
      if (/stadium|arena/i.test(name)) return "🏟️";
      if (/crusader|fortress|civitas/i.test(name)) return "🏯";
      if (/strategy|strategies|stratagem|folio/i.test(name)) return "📚";
      if (/artifact|megingj/i.test(name)) return "🏺";
      if (/auxiliary/i.test(name)) return "🏹";
      if (/karuak/i.test(name)) return "🐉";
      if (/bundle|warfare/i.test(name)) return "🎁";
      if (/crystal/i.test(name)) return "💎";
      return "⚜️";
    };
    const buildLiveMessage = () => {
      // Read numeric UTC timestamps from the timeline engine, never displayed local dates.
      const regInput = document.querySelector("#reg, #registration");
      const startInput = document.querySelector("#start");
      const reg = Date.parse(regInput?.value + "T00:00:00Z");
      const start = Date.parse(startInput?.value + "Z");
      const march = !!document.querySelector("#registration");
      const variant = document.querySelector("#schema, #mode");
      if (!Number.isFinite(reg) || !Number.isFinite(start) || (document.querySelector("#error")?.textContent.trim()) || typeof state === "undefined" || !state?.events?.length) throw Error("Set valid timeline dates first.");
      const end = march ? kvkEnd(start) : kvkEnd(start, variant?.value);
      const title = document.querySelector("#pageTitle")?.textContent.trim() || document.title;
      const subtitle = document.querySelector("#schemaSubtitle, #storySubtitle")?.textContent.trim() || variant?.selectedOptions[0]?.textContent.trim() || "";
      const events = state.events.filter(e => Number.isFinite(e.ms) && e.status !== "faq").slice().sort((a,b)=>a.ms-b.ms);
      const lines = ["**⚔️ Live KvK Dashboard**", "**🗺️ " + safeText(title) + "**"];
      if(subtitle) lines.push(safeText(subtitle));
      const entry = (icon, name, ms) => icon + " **" + safeText(name) + "**\n" + timestamp(ms);
      lines.push("", "**📜 KvK Schedule**", entry("📋","Registration",reg), entry("⚔️","KvK Start",start));
      lines.push("", "**🎖️ Pre-KvK Events**");
      const stageIcons = ["🐎","⛺","🛡️"];
      preEventRanges(start).forEach((stage,i)=>lines.push(entry(stageIcons[i]||"🎖️",stage.name,stage.start)));
      const metricLabels = [...document.querySelectorAll("#metrics .metric .muted")].map(el=>el.textContent.replace(/\s+/g," ").trim());
      const marchIds = {"Pass 4":"pass4","Pass 5":"pass5","Lv. 6 Pass":"pass6","Lv. 7 Pass":"pass7","First Altars":"altar","Large Civitas · Lv. 4":"civitas4","King's Land · Pass 8":"pass8semi","Great Ziggurat":"ziggurat"};
      const aliases = {"2nd Auxiliary Slot":"Auxiliary Skill 3-Slot","3rd Auxiliary Slot":"Auxiliary Skill 4-Slot","Megingjörð (Artifact)":"Megingjörð"};
      const milestones = [];
      const seen = new Set();
      const add = (name,e) => {
        if(!e || seen.has(e.name+"|"+e.ms)) return;
        seen.add(e.name+"|"+e.ms);
        milestones.push({name,ms:e.ms,cat:e.cat});
      };
      for(const name of metricLabels){
        if(/^(LK opening|KvK End)$/i.test(name))continue;
        const expected = aliases[name] || name.replace(/^Stratagems - /,"Stratagems · ");
        const event = events.find(e=>march && marchIds[name] ? e.id===marchIds[name] : e.name===expected);
        add(name,event);
      }
      // Include first recurring sites even when the summary metrics omit them.
      for(const re of [/^Ancient Ruins(?: #\d+)?$/i,/^Altar of Darkness(?: #\d+)?$/i,/^Spring of Ra(?: #\d+)?$/i,/^Font of Ra(?: #\d+)?$/i]){
        const event=events.find(e=>re.test(e.name));
        if(event) add(event.name.replace(/ #1$/,""),event);
      }
      milestones.sort((a,b)=>a.ms-b.ms);
      const groups=[
        ["🏰 Pass Openings",m=>/pass/i.test(m.name)&&!/king.?s?\s*land/i.test(m.name)],
        ["🏛️ Ruins & Altars",m=>/ruins|altar/i.test(m.name)],
        ["💧 Spring & Font of Ra",m=>/spring of ra|font of ra/i.test(m.name)],
        ["📖 Special Milestones",m=>!(/pass|ruins|altar|spring of ra|font of ra|ziggurat|king.?s?\s*land/i.test(m.name))],
        ["🏆 Final Milestones",m=>/ziggurat|king.?s?\s*land/i.test(m.name)]
      ];
      for(const [heading,filter] of groups){
        const selected=milestones.filter(filter);
        if(selected.length || heading.startsWith("🏆")){
          lines.push("", "**"+heading+"**");
          selected.forEach(m=>lines.push(entry(iconFor(m.name),m.name,m.ms)));
          if(heading.startsWith("🏆"))lines.push(entry("🏁","KvK End",end));
        }
      }
      const link = new URL(timelineURL(true));
      link.searchParams.set("view","calendar");
      link.searchParams.set("allWeeks","true");
      for(const key of ["q","cat","search","categories"])link.searchParams.delete(key);
      lines.push("", "# 🔗 [Open Full Timeline](<"+link.href+">)", "RoK Timeline Planer · Made by Vinc69cmAløT#1689", "_Dates follow the selected timeline; in-game changes require a new copy._");
      return lines;
    };
    const splitLive = lines => {
      // Standard Discord accounts accept 2,000 characters per message.
      const result = []; let current = "";
      for(const line of lines){
        if(line.length>1900)throw Error("Timeline link is too long. Shorten the timeline title.");
        const next = current ? current+"\n"+line : line;
        if(next.length>1900){result.push(current.trim());current=line;}
        else current=next;
      }
      if(current.trim())result.push(current.trim());
      return result.map((m,i)=>result.length>1?"**Live KvK Dashboard · "+(i+1)+"/"+result.length+"**\n"+m:m);
    };
    function refresh(){
      const live=mode.value==="live";
      dialog.querySelector("[data-live-hint]").hidden=!live;
      try{
        messages=live?splitLive(buildLiveMessage()):[buildMessage()];
        dialog.querySelector("[data-copy]").disabled=false;
      }catch(error){
        messages=[error.message];dialog.querySelector("[data-copy]").disabled=true;
      }
      part.replaceChildren();
      messages.forEach((_,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent="Part "+(i+1)+" / "+messages.length;part.append(option);});
      partsRow.hidden=messages.length<=1;
      textarea.value=messages[0]||"";
      dialog.querySelector("[data-copy]").textContent="Copy for Discord";
    }
    mode.addEventListener("change",refresh);
    part.addEventListener("change",()=>{textarea.value=messages[Number(part.value)]||"";});

    btn.addEventListener("click", () => {
      refresh();
      dialog.showModal();
      textarea.focus();
      textarea.setSelectionRange(0, 0);
    });
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    dialog.querySelector("[data-copy]").addEventListener("click", async event => {
      const copyButton = event.currentTarget;
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(textarea.value);
        else {
          textarea.focus();
          textarea.select();
          if (!document.execCommand("copy")) throw new Error("Copy failed");
        }
        copyButton.textContent = "Copied";
        window.setTimeout(() => { copyButton.textContent = "Copy for Discord"; }, 1600);
      } catch {
        textarea.focus();
        textarea.select();
        copyButton.textContent = "Select and copy";
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();