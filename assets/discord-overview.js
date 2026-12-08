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


    // Single-map dashboard setup; credentials never enter the browser.
    const live = document.createElement("button");
    live.type = "button";
    live.id = "discordLiveDashboard";
    live.className = "primary";
    live.textContent = "Discord Live Dashboard";
    btn.insertAdjacentElement("afterend", live);
    const setup = document.createElement("dialog");
    setup.className = "discord-overview-dialog";
    setup.setAttribute("aria-labelledby","discordLiveTitle");
    setup.innerHTML = '<h2 id="discordLiveTitle">Discord Live Dashboard</h2><p>Single map · Current story variant and dates · Updates every 15 minutes via GitHub Actions.</p><label for="discordLiveURL">Timeline configuration URL</label><textarea id="discordLiveURL" readonly style="min-height:90px" aria-label="Timeline configuration URL"></textarea><p style="margin-top:12px">Copy this URL to the repository variable <b>KVK_TIMELINE_URL</b>. Set <b>DISCORD_WEBHOOK_URL</b> as a GitHub Actions secret. Run the workflow with <b>preview</b> first, then <b>create</b>. Save the returned message ID as <b>DISCORD_MESSAGE_ID</b> to enable automatic updates. Never paste your webhook into this website.</p><p><a href="https://github.com/Vincent-Michael/ROK-Timeline/blob/main/discord-dashboard/README.md" target="_blank" rel="noopener noreferrer">Setup guide</a> · <a href="https://github.com/Vincent-Michael/ROK-Timeline/actions/workflows/discord-live-kvk.yml" target="_blank" rel="noopener noreferrer">Open GitHub Actions</a> · <a href="https://github.com/Vincent-Michael/ROK-Timeline/settings/variables/actions" target="_blank" rel="noopener noreferrer">Variables</a></p><div class="discord-overview-actions"><button type="button" data-close>Close</button><button type="button" class="primary" data-copy>Copy Configuration URL</button></div>';
    document.body.append(setup);
    const liveURL = setup.querySelector("textarea");
    live.addEventListener("click", () => {
      if (typeof timelineURL !== "function") return;
      liveURL.value = timelineURL(true);
      setup.showModal();
      liveURL.focus();
      liveURL.setSelectionRange(0,0);
    });
    setup.querySelector("[data-close]").addEventListener("click", () => setup.close());
    setup.addEventListener("click", event => { if (event.target === setup) setup.close(); });
    setup.querySelector("[data-copy]").addEventListener("click", async event => {
      const button = event.currentTarget;
      try {
        await navigator.clipboard.writeText(liveURL.value);
        button.textContent = "Copied";
        window.setTimeout(() => {button.textContent = "Copy Configuration URL";},1600);
      } catch {
        liveURL.focus();
        liveURL.select();
        button.textContent = "Select and copy";
      }
    });

    const dialog = document.createElement("dialog");
    dialog.className = "discord-overview-dialog";
    dialog.setAttribute("aria-labelledby", "discordOverviewTitle");
    dialog.innerHTML = '<h2 id="discordOverviewTitle">Discord Summary</h2><p>Copy-ready overview using the dates currently selected on this timeline.</p><textarea readonly aria-label="Discord message"></textarea><div class="discord-overview-actions"><button type="button" data-close>Close</button><button type="button" class="primary" data-copy>Copy for Discord</button></div>';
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

    btn.addEventListener("click", () => {
      textarea.value = buildMessage();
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