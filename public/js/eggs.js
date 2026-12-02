// easter eggi: klawisz B (zdjęcie + dym + muzyka) i 5 kliknięć w avatar (ciasto)

import { YT_ID } from "./config.js";
import { $ } from "./util.js";
import { bubble, duck, setVol, dubStart, dubStop } from "./audio.js";

const egg = $("#egg");
const isOpen = () => egg.classList.contains("on");


/* ---- B ---- */

function startVideo() {
  const f = document.createElement("iframe");
  const id = encodeURIComponent(YT_ID);
  f.id = "yt";
  f.title = "muzyka";
  f.allow = "autoplay; encrypted-media";
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&loop=1&playlist=${id}&controls=0&modestbranding=1`;
  egg.querySelector("figure").appendChild(f);
  duck();
}

function stopVideo() {
  const f = $("#yt");
  if (f) { f.remove(); setVol(); }
}

function openEgg() {
  if (isOpen()) return;

  // kłęby dymu
  egg.querySelectorAll(".puff").forEach(p => p.remove());
  for (let i = 0; i < 7; i++) {
    const p = document.createElement("span");
    p.className = "puff";
    p.style.left = (15 + Math.random() * 70) + "%";
    p.style.animationDelay = (i * .8) + "s";
    egg.appendChild(p);
  }

  egg.classList.add("on");
  bubble();
  if (YT_ID) startVideo();
  else setTimeout(dubStart, 1600);
}

function closeEgg() {
  if (!isOpen()) return;
  egg.classList.remove("on");
  dubStop();
  stopVideo();
}


/* ---- ciasto ---- */

let clicks = 0, clickTimer, cakeTimer;

function avatarClick() {
  clicks++;
  clearTimeout(clickTimer);
  clickTimer = setTimeout(() => { clicks = 0; }, 1500);

  if (clicks >= 5) {
    clicks = 0;
    const cake = $("#cake");
    cake.classList.add("on");
    clearTimeout(cakeTimer);
    cakeTimer = setTimeout(() => cake.classList.remove("on"), 3200);
  }
}


export function initEggs() {
  if (YT_ID) egg.querySelector("a").href = "https://www.youtube.com/watch?v=" + encodeURIComponent(YT_ID);

  egg.addEventListener("click", e => { if (!e.target.closest("a,iframe")) closeEgg(); });

  document.addEventListener("keydown", e => {
    if (e.target.closest?.("input,textarea")) return;
    const b = e.key === "b" || e.key === "B";
    if (b && !e.ctrlKey && !e.metaKey && !e.altKey && document.body.classList.contains("in")) openEgg();
    if (e.key === "Escape") closeEgg();
  });

  $(".pfp").addEventListener("click", avatarClick);
}
