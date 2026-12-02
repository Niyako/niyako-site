// drobne pomocniki używane w kilku plikach

export const $  = sel => document.querySelector(sel);
export const $$ = sel => [...document.querySelectorAll(sel)];

// czy ktoś ma w systemie włączone „ogranicz animacje”
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

// zamienia znaki HTML na bezpieczne (dla tekstu od gości)
export const esc = v => String(v).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[c]));

// localStorage potrafi rzucić błędem (tryb prywatny itp.)
export function load(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function save(key, value) {
  try { localStorage.setItem(key, value); } catch {}
}

// rozwijana karta: przycisk z aria-controls wskazującym na .fold
export function fold(btn, onOpen) {
  const body = document.getElementById(btn.getAttribute("aria-controls"));
  btn.addEventListener("click", () => {
    const open = btn.getAttribute("aria-expanded") !== "true";
    btn.setAttribute("aria-expanded", open);
    body.classList.toggle("open", open);
    if (open && onOpen) onOpen();
  });
}
