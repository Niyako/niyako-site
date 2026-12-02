// przełącznik PL / EN

import { TEXT } from "./texts.js";
import { LINKS } from "./config.js";
import { $$, load, save } from "./util.js";

const KEY = "niyako-lang";
const listeners = [];

export let lang = TEXT[load(KEY)] ? load(KEY) : "pl";

// teksty w aktualnym języku
export const t = () => TEXT[lang];

// inne części strony mogą się podpiąć, żeby przerysować się po zmianie języka
export function onLangChange(fn) {
  listeners.push(fn);
}

export function setLang(l) {
  lang = l;
  document.documentElement.lang = l;

  const discordLink = `<a href="${LINKS.discord}" target="_blank" rel="noopener">`;
  for (const el of $$("[data-t]")) {
    el.innerHTML = TEXT[l][el.dataset.t].replace("{discord}", discordLink);
  }
  for (const el of $$("[data-ph]")) {
    el.placeholder = TEXT[l][el.dataset.ph];
  }
  for (const b of $$(".lang button")) {
    b.setAttribute("aria-pressed", b.dataset.l === l);
  }

  save(KEY, l);
  listeners.forEach(fn => fn(l));
}

export function initLangSwitch() {
  for (const b of $$(".lang button")) {
    b.addEventListener("click", () => setLang(b.dataset.l));
  }
}
