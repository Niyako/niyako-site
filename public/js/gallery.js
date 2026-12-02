// galeria: zakładki, miniaturki, powiększenie

import { PHOTOS } from "./photos.js";
import { $, $$, fold } from "./util.js";
import { lang, onLangChange } from "./lang.js";

const grid = $("#grid");
const lb = $("#lb"), lbImg = $("#lbimg"), lbCap = $("#lbcap");
const tabs = $$(".tabs button");

let cat = "nat";
let shown = [];
let current = 0;

const caption = p => p[lang][1];

function render() {
  shown = PHOTOS.filter(p => p.kat === cat);
  grid.innerHTML = shown.map((p, i) =>
    `<button class="ph" data-i="${i}" aria-label="${caption(p)}"><img src="g/${p.plik}_t.jpg" alt="" loading="lazy"></button>`
  ).join("");
  tabs.forEach(b => b.setAttribute("aria-pressed", b.dataset.c === cat));
}

function open(i) {
  current = (i + shown.length) % shown.length;
  const p = shown[current];
  const [date, cap] = p[lang];
  lbImg.src = `g/${p.plik}.jpg`;
  lbImg.alt = cap;
  lbCap.textContent = `${cap} · ${date}  (${current + 1}/${shown.length})`;
  lb.classList.add("on");
  $("#lbx").focus();
}

const close = () => lb.classList.remove("on");

export function initGallery() {
  $("#galn").textContent = `(${PHOTOS.length})`;
  fold($("#galtog"));

  tabs.forEach(b => b.addEventListener("click", () => { cat = b.dataset.c; render(); }));
  grid.addEventListener("click", e => {
    const b = e.target.closest(".ph");
    if (b) open(+b.dataset.i);
  });

  $("#lbx").addEventListener("click", close);
  $("#lbp").addEventListener("click", () => open(current - 1));
  $("#lbn").addEventListener("click", () => open(current + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });

  document.addEventListener("keydown", e => {
    if (!lb.classList.contains("on")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") open(current - 1);
    if (e.key === "ArrowRight") open(current + 1);
  });

  onLangChange(render);
  render();
}
