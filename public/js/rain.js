// deszcz: drobne smugi w tle + krople spływające po szybie

import { $, reduceMotion } from "./util.js";

export function startRain() {
  const fall = $("#fall"), fx = fall.getContext("2d");
  const glass = $("#glass"), gx = glass.getContext("2d");

  let W = 0, H = 0, D = 1;
  let streaks = [], drops = [];

  const newDrop = y => {
    const big = Math.random() < .08;
    const r = big ? 2.6 + Math.random() * 2.6 : .6 + Math.random() * 1.6;
    return { x: Math.random() * W, y, r: r * D, vy: 0, slide: false, t: 0 };
  };

  function resize() {
    D = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth * D;
    H = innerHeight * D;
    for (const c of [fall, glass]) { c.width = W; c.height = H; }

    streaks = Array.from({ length: Math.round(innerWidth / 9) }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      l: (14 + Math.random() * 26) * D,
      v: (9 + Math.random() * 7) * D,
      o: .03 + Math.random() * .08,
    }));

    drops = [];
    for (let i = 0; i < innerWidth * innerHeight / 2600; i++) drops.push(newDrop(Math.random() * H));
  }

  function drawDrop(d) {
    const g = gx.createRadialGradient(d.x - d.r * .3, d.y - d.r * .4, d.r * .1, d.x, d.y, d.r);
    g.addColorStop(0, "rgba(230,238,255,.22)");
    g.addColorStop(.6, "rgba(150,175,235,.10)");
    g.addColorStop(1, "rgba(220,232,255,.38)");
    gx.fillStyle = g;
    gx.beginPath();
    gx.ellipse(d.x, d.y, d.r * .92, d.r * (d.slide ? 1.25 : 1), 0, 0, 7);
    gx.fill();

    // odblask na większych kroplach
    if (d.r > 1.4 * D) {
      gx.fillStyle = "rgba(255,255,255,.55)";
      gx.beginPath();
      gx.arc(d.x - d.r * .35, d.y - d.r * .4, d.r * .22, 0, 7);
      gx.fill();
    }
  }

  function drawStreaks() {
    fx.clearRect(0, 0, W, H);
    fx.lineWidth = D * .8;
    for (const s of streaks) {
      fx.strokeStyle = `rgba(190,210,255,${s.o})`;
      fx.beginPath();
      fx.moveTo(s.x, s.y);
      fx.lineTo(s.x - s.l * .06, s.y + s.l);
      fx.stroke();
      s.y += s.v;
      s.x -= s.v * .06;
      if (s.y > H) { s.y = -40; s.x = Math.random() * W; }
    }
  }

  function drawGlass() {
    gx.clearRect(0, 0, W, H);

    // nowe krople, stare znikają
    if (Math.random() < .9) drops.push(newDrop(Math.random() * H));
    if (drops.length > innerWidth * innerHeight / 1800) drops.splice(0, 3);

    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];

      // duże krople czasem ruszają w dół
      if (!d.slide && d.r > 2.4 * D && Math.random() < .004) d.slide = true;

      if (d.slide) {
        d.vy = Math.min(d.vy + .03 * D, (1.2 + d.r / D * .5) * D);
        d.y += d.vy;
        d.x += Math.sin(d.y * .02) * .25 * D;
        d.t++;

        // zostawia za sobą małe kropelki
        if (d.t % 7 === 0 && d.r > 1.6 * D) {
          drops.push({ x: d.x + (Math.random() - .5) * D, y: d.y - d.r * 1.4, r: d.r * .32, vy: 0, slide: false, t: 0 });
          d.r *= .985;
        }

        // zbiera krople, na które wpadnie
        for (let j = drops.length - 1; j >= 0; j--) {
          const o = drops[j];
          if (o !== d && !o.slide && Math.abs(o.x - d.x) < d.r + o.r && Math.abs(o.y - d.y) < d.r + o.r) {
            d.r = Math.min(Math.hypot(d.r, o.r), 6 * D);
            drops.splice(j, 1);
            if (j < i) i--;
          }
        }

        if (d.y - d.r > H) { drops.splice(i, 1); continue; }
      }

      drawDrop(d);
    }
  }

  function frame() {
    drawStreaks();
    drawGlass();
    requestAnimationFrame(frame);
  }

  resize();
  addEventListener("resize", resize);
  if (!reduceMotion) frame();
}
