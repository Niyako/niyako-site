// bio pisane linijka po linijce, jak w terminalu

import { $ } from "./util.js";
import { t, onLangChange } from "./lang.js";

const bio = $("#bio");
let line = 0, timer = 0, run = 0;

function typeLine(id) {
  const lines = t().bio;
  const text = lines[line % lines.length];
  let i = 0;

  const show = () => { bio.innerHTML = "> " + text.slice(0, i) + '<span class="cur"></span>'; };

  const type = () => {
    if (id !== run) return;
    show();
    if (i++ < text.length) timer = setTimeout(type, 50 + Math.random() * 60);
    else timer = setTimeout(erase, 2800);
  };

  const erase = () => {
    if (id !== run) return;
    if (i-- > 0) { show(); timer = setTimeout(erase, 22); }
    else { line++; timer = setTimeout(() => typeLine(id), 500); }
  };

  type();
}

// zaczyna od nowa (pisze dopiero po wejściu na stronę)
export function restartBio() {
  run++;
  clearTimeout(timer);
  if (document.body.classList.contains("in")) typeLine(run);
}

onLangChange(() => { line = 0; restartBio(); });
