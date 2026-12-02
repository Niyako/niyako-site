// zegar + status z discorda (Lanyard): online / afk / dnd / vrchat / spotify

import { DISCORD_ID } from "./config.js";
import { $ } from "./util.js";
import { t, onLangChange } from "./lang.js";

const KNOWN = ["online", "idle", "dnd", "offline"];

let discord = "offline";
let inVrc = false;
let vrcSince = 0;

const hourInPoland = () => {
  try {
    return +new Date().toLocaleString("en-GB", { hour: "2-digit", hour12: false, timeZone: "Europe/Warsaw" });
  } catch {
    return new Date().getHours();
  }
};

const duration = min => min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`;

function render() {
  const tx = t();
  let tag, cls, text;

  if (inVrc && discord !== "offline") {
    tag = tx.tagVrc; cls = "vrc"; text = tx.stVrc;
    if (vrcSince) text += ` · ${tx.vrcFor} ${duration(Math.max(0, Math.floor((Date.now() - vrcSince) / 60000)))}`;
  } else if (discord === "online") {
    tag = "[online]"; cls = "online"; text = tx.stOnline;
  } else if (discord === "idle") {
    tag = "[afk]"; cls = "idle"; text = tx.stIdle;
  } else if (discord === "dnd") {
    tag = "[dnd]"; cls = "dnd"; text = tx.stDnd;
  } else {
    // offline: tekst zależy od pory dnia w Polsce
    const h = hourInPoland();
    tag = "[offline]"; cls = "";
    text = h >= 22 || h < 5 ? tx.tNight : h < 11 ? tx.tMorning : h < 18 ? tx.tDay : tx.tEve;
  }

  const tagEl = $("#sttag");
  tagEl.textContent = tag;
  tagEl.className = "tag " + cls;
  $("#sttxt").textContent = text;
  $("#pfpdot").className = cls || "offline";
}

function renderSpotify(sp) {
  const card = $("#np");
  if (!sp) { card.classList.remove("on"); return; }

  card.classList.add("on");
  card.href = "https://open.spotify.com/track/" + encodeURIComponent(sp.track_id || "");
  $("#npsong").textContent = sp.song || "";
  $("#npart").textContent = sp.artist || "";

  const img = $("#npimg");
  if (sp.album_art_url && /^https:\/\//.test(sp.album_art_url)) img.src = sp.album_art_url;
  else img.removeAttribute("src");
}

async function poll() {
  try {
    const r = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, { cache: "no-store" });
    const { success, data } = await r.json();
    if (success && data) {
      if (KNOWN.includes(data.discord_status)) discord = data.discord_status;
      const vrc = (data.activities || []).find(a => /vrchat/i.test(a.name || ""));
      inVrc = !!vrc;
      vrcSince = vrc?.timestamps?.start || 0;
      renderSpotify(data.listening_to_spotify && data.spotify);
    }
  } catch {}
  render();
}

function tickClock() {
  try {
    $("#clock").textContent = new Date().toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Warsaw" });
  } catch {}
}

export function initStatus() {
  tickClock();
  setInterval(tickClock, 15000);
  onLangChange(render);
  poll();
  setInterval(poll, 60000);
}
