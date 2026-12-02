// kick: odtwarzacz (ładuje się dopiero po rozwinięciu) + plakietka LIVE

import { KICK_CHANNEL } from "./config.js";
import { $, fold } from "./util.js";

let loaded = false;

function loadPlayer() {
  if (loaded) return;
  loaded = true;
  const f = document.createElement("iframe");
  f.src = `https://player.kick.com/${KICK_CHANNEL}?muted=true&autoplay=false`;
  f.allow = "fullscreen; autoplay";
  f.title = "Kick: " + KICK_CHANNEL;
  $("#kickwrap").appendChild(f);
}

// /api/kick to funkcja na netlify (netlify/functions/kick.mts)
async function pollLive() {
  try {
    const { live } = await (await fetch("/api/kick")).json();
    $('.soc a[data-k="kick"]').classList.toggle("live", !!live);
    $("#kicklive").textContent = live ? "● live" : "";
  } catch {}
}

export function initKick() {
  fold($("#kicktog"), loadPlayer);
  pollLive();
  setInterval(pollLive, 90000);
}
