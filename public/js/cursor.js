// dym z kursora-lufki (tylko myszka, bez „ogranicz animacje”)

import { $, reduceMotion } from "./util.js";

export function initSmoke() {
  if (reduceMotion || !matchMedia("(pointer: fine)").matches) return;

  const canvas = $("#smoke"), ctx = canvas.getContext("2d");
  let puffs = [], mx = -99, my = -99, last = 0;

  const resize = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = innerWidth * d;
    canvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  // dym wychodzi z ustnika lufki (ok. 10 px w prawo od czubka kursora)
  addEventListener("pointermove", e => {
    mx = e.clientX;
    my = e.clientY;
    const now = performance.now();
    if (now - last > 45) {
      last = now;
      puffs.push({ x: mx + 10, y: my + 1, r: 2 + Math.random() * 2, vx: (Math.random() - .5) * .25, vy: -.35 - Math.random() * .35, a: .22 });
    }
  });

  // cienka smużka, nawet jak myszka stoi
  setInterval(() => {
    if (mx > 0) puffs.push({ x: mx + 10, y: my + 1, r: 1.5, vx: (Math.random() - .5) * .15, vy: -.3, a: .16 });
  }, 260);

  (function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.x += p.vx + Math.sin(p.y * .05) * .15;
      p.y += p.vy;
      p.r += .09;
      p.a -= .0028;
      if (p.a <= 0) { puffs.splice(i, 1); continue; }

      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(215,225,240,${p.a})`);
      g.addColorStop(1, "rgba(215,225,240,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, 7);
      ctx.fill();
    }
    if (puffs.length > 160) puffs.splice(0, puffs.length - 160);
    requestAnimationFrame(frame);
  })();
}
