// BlockCrossplay — static page behavior.
// GitHub Pages is static: there is no backend here, so this page cannot probe
// a Minecraft server live. Any status shown comes from status.json, a snapshot
// that is refreshed manually (see README.md).

(() => {
  "use strict";

  // Replace with your real public address (IP or domain) once the server is hosted.
  const SERVER_IP = "<your server IP or domain>";

  const $ = (sel) => document.querySelector(sel);

  // ---- Edition tabs ----
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const panes = {
    java: document.getElementById("pane-java"),
    bedrock: document.getElementById("pane-bedrock"),
  };

  function activate(name) {
    tabs.forEach((t) => {
      const on = t.dataset.tab === name;
      t.setAttribute("aria-selected", String(on));
      t.classList.toggle("active", on);
    });
    Object.entries(panes).forEach(([key, el]) => {
      if (el) el.hidden = key !== name;
    });
  }

  tabs.forEach((t) => t.addEventListener("click", () => activate(t.dataset.tab)));
  if (location.hash === "#bedrock") activate("bedrock");

  // ---- Copy server addresses ----
  async function copy(text, btn) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    if (btn) {
      const old = btn.textContent || "Copy";
      btn.textContent = "Copied!";
      setTimeout(() => (btn.textContent = old), 1500);
    }
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const kind = btn.dataset.copy;
      copy(kind === "bedrock" ? `${SERVER_IP}:19132` : `${SERVER_IP}:25565`, btn);
    });
  });

  // ---- Last-verified snapshot ----
  const note = $("#liveNote");
  const refresh = $("#refreshBtn");

  function fmt(iso) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? String(iso) : d.toLocaleString();
  }

  function render(data) {
    if (!note) return;
    note.className = "hc-note";
    const parts = [];
    if (data && typeof data.checked_at === "string") {
      parts.push(`Last verified: ${fmt(data.checked_at)}`);
    }
    if (data) {
      const java = data.java_tcp_open ? "up" : "not responding";
      const bedrock = data.bedrock_udp_open ? "up" : "not responding";
      parts.push(`Java 25565: ${java}; Bedrock 19132: ${bedrock}`);
    }
    parts.push("Snapshot, not a live check (static page).");
    note.textContent = parts.join(" · ");
  }

  async function loadStatus() {
    if (!note) return;
    try {
      const res = await fetch(`status.json?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      render(await res.json());
    } catch {
      note.className = "hc-note err";
      note.textContent =
        "Live status is unavailable from this static page (GitHub Pages has no backend). " +
        "See the README for how to refresh the last-verified snapshot.";
    }
  }

  if (refresh) refresh.addEventListener("click", loadStatus);
  loadStatus();
})();