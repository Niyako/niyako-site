// start strony: składa wszystkie części do kupy

import { LINKS, DISCORD_NICK, SETUP } from "./config.js";
import { $, $$, esc } from "./util.js";
import { lang, setLang, initLangSwitch } from "./lang.js";
import { startRain } from "./rain.js";
import { restartBio } from "./bio.js";
import { startAudio, initPlayer } from "./audio.js";
import { initStatus } from "./status.js";
import { initGallery } from "./gallery.js";
import { initKick } from "./kick.js";
import { initGuestbook } from "./guestbook.js";
import { initVisits } from "./visits.js";
import { initEggs } from "./eggs.js";
import { initSmoke } from "./cursor.js";

// linki pod ikonkami
for (const a of $$(".soc a")) {
  const url = LINKS[a.dataset.k];
  if (a.dataset.k === "discord") a.title = "discord: " + DISCORD_NICK;
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
}

// sekcja // setup
if (SETUP.length) {
  $("#setupbox").hidden = false;
  $("#setup").innerHTML = SETUP.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("");
}

initLangSwitch();
startRain();
initPlayer();
initStatus();
initGallery();
initKick();
initGuestbook();
initVisits();
initEggs();
initSmoke();
setLang(lang);

// „click to enter”: przeglądarki pozwalają na dźwięk dopiero po kliknięciu
$("#gate").addEventListener("click", () => {
  document.body.classList.add("in");
  $("#gate").tabIndex = -1;
  try { startAudio(); } catch {}
  restartBio();
});
