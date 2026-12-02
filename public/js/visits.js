// licznik odwiedzin: każda przeglądarka liczy się raz (netlify/functions/visits.mts)

import { $, load, save } from "./util.js";
import { t, onLangChange } from "./lang.js";

let count = 0;

function render() {
  if (count) $("#visits").textContent = t().vis.replace("{n}", count);
}

export async function initVisits() {
  onLangChange(render);

  let id = load("niyako-vid");
  const isNew = !id;
  if (isNew) {
    id = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
    save("niyako-vid", id);
  }

  try {
    const r = await fetch("/api/visits", isNew
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }
      : { cache: "no-store" });
    const j = await r.json();
    if (typeof j.count === "number" && j.count > 0) { count = j.count; render(); }
  } catch {}
}
