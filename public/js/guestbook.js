// księga gości: wpisy idą przez Netlify Forms, lista przez /api/guestbook (z filtrem słów)

import { $, esc, fold } from "./util.js";
import { t, onLangChange } from "./lang.js";

let entries = [];

function render() {
  $("#gbn").textContent = entries.length ? `(${entries.length})` : "";
  $("#gblist").innerHTML = entries.length
    ? entries.map(e => `<li><b>${esc(e.nick)}</b><span>${esc(e.date || "")}</span><p>${esc(e.msg)}</p></li>`).join("")
    : `<li><p>${esc(t().gbEmpty)}</p></li>`;
}

async function getJson(url) {
  const r = await fetch(url, { cache: "no-store" });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

async function load() {
  try {
    const list = await getJson("/api/guestbook").catch(() => getJson("guestbook.json"));
    if (Array.isArray(list)) entries = list;
  } catch {}
  render();
}

async function send(e) {
  e.preventDefault();
  const form = e.target, status = $("#gbstatus");
  try {
    const r = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString(),
    });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    status.textContent = t().gbOk;
    setTimeout(load, 4000);
  } catch {
    status.textContent = t().gbErr;
  }
}

export function initGuestbook() {
  fold($("#gbtog"));
  $("#gbform").addEventListener("submit", send);
  onLangChange(render);
  load();
}
