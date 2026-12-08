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

    const dialog = document.createElement("dialog");
    dialog.className = "discord-overview-dialog";
    dialog.setAttribute("aria-labelledby", "discordOverviewTitle");
    dialog.innerHTML = '<h2 id="discordOverviewTitle">Discord Summary</h2><p>Copy-ready overview using the dates currently selected on this timeline.</p><div class="discord-overview-mode"><label for="discordOverviewMode">Format</label><select id="discordOverviewMode"><option value="standard">Standard Summary</option><option value="live">Live Summary · Date + Countdown</option></select></div><p data-live-hint hidden>Discord displays dates in each reader’s local time zone and updates relative countdowns automatically. Changed in-game dates require a new copy.</p><div class="discord-overview-mode" data-parts hidden><label for="discordOverviewPart">Message</label><select id="discordOverviewPart"></select></div><textarea readonly aria-label="Discord message"></textarea><div class="discord-overview-actions"><button type="button" data-close>Close</button><button type="button" class="primary" data-copy>Copy for Discord</button></div>';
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
      return "<t:" + seconds + ":f> · <t:" + seconds + ":R>";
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
        ["⚜️ Holy Sites",m=>/ruins|altar|spring of ra|font of ra/i.test(m.name)],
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
      lines.push("", "🔗 [Open Full Timeline](<"+link.href+">)", "RoK Timeline Planer · Made by Vinc69cmAløT#1689", "_Dates follow the selected timeline; in-game changes require a new copy._");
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