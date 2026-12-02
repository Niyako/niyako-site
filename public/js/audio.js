// ambient + deszcz ASMR + dub do easter egga, wszystko generowane w przeglądarce

import { $, $$ } from "./util.js";
import { t, onLangChange } from "./lang.js";

let ac = null;        // AudioContext, powstaje po kliknięciu „click to enter”
let master = null;    // główna głośność ambientu
let analyser = null;  // do skaczących kresek przy przycisku
let playing = false;

const vol = $("#vol");
const playBtn = $("#play");

// numer nuty MIDI -> częstotliwość
const freq = m => 440 * 2 ** ((m - 69) / 12);


/* ---- bufory szumu i pogłosu ---- */

function impulse(sec) {
  const len = ac.sampleRate * sec;
  const b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2.6;
  }
  return b;
}

function noise(sec, pink) {
  const b = ac.createBuffer(2, ac.sampleRate * sec, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < d.length; i++) {
      const w = Math.random() * 2 - 1;
      if (!pink) { d[i] = w; continue; }
      // filtr Paula Kellet'a: biały szum -> różowy
      b0 = .99886 * b0 + w * .0555179;
      b1 = .99332 * b1 + w * .0750759;
      b2 = .969 * b2 + w * .153852;
      b3 = .8665 * b3 + w * .3104856;
      b4 = .55 * b4 + w * .5329522;
      b5 = -.7616 * b5 - w * .016834;
      d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * .5362) * .11;
      b6 = w * .115926;
    }
  }
  return b;
}

const filter = (type, f, q) => {
  const n = ac.createBiquadFilter();
  n.type = type;
  n.frequency.value = f;
  if (q !== undefined) n.Q.value = q;
  return n;
};

const gain = v => {
  const g = ac.createGain();
  g.gain.value = v;
  return g;
};


/* ---- deszcz ---- */

function rain(out) {
  // szum ulewy: różowy szum, miękko przefiltrowany, lekko „oddycha”
  const bed = ac.createBufferSource();
  bed.buffer = noise(4, true);
  bed.loop = true;
  const bedGain = gain(.45);
  const lfo = ac.createOscillator(), lfoGain = gain(.12);
  lfo.frequency.value = .07;
  lfo.connect(lfoGain).connect(bedGain.gain);
  lfo.start();
  bed.connect(filter("highpass", 180)).connect(filter("lowpass", 1100)).connect(bedGain).connect(out);
  bed.start();

  // ciche dudnienie w oddali
  const rumble = ac.createBufferSource();
  rumble.buffer = noise(4, true);
  rumble.loop = true;
  rumble.connect(filter("lowpass", 220)).connect(gain(.35)).connect(out);
  rumble.start();

  // pojedyncze krople stukające o szybę i parapet
  const white = noise(1, false);
  const tap = () => {
    if (playing) {
      const now = ac.currentTime;
      const src = ac.createBufferSource();
      src.buffer = white;
      const bp = filter("bandpass", 600 + Math.random() * 1400, 4 + Math.random() * 8);
      const g = ac.createGain();
      const level = .02 + Math.random() * .07 * (Math.random() < .1 ? 1.8 : 1);
      g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(level, now + .002);
      g.gain.exponentialRampToValueAtTime(.0001, now + .03 + Math.random() * .05);
      src.connect(bp).connect(g);
      if (ac.createStereoPanner) {
        const pan = ac.createStereoPanner();
        pan.pan.value = Math.random() * 2 - 1;
        g.connect(pan).connect(out);
      } else {
        g.connect(out);
      }
      src.start(now, Math.random() * .9, .1);
    }
    setTimeout(tap, 40 + Math.random() * Math.random() * 260);
  };
  tap();
}


/* ---- ambient ---- */

export function startAudio() {
  if (ac) return;
  ac = new (window.AudioContext || window.webkitAudioContext)();

  master = gain(0);
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -18;
  comp.ratio.value = 3;
  analyser = ac.createAnalyser();
  analyser.fftSize = 64;
  master.connect(comp).connect(analyser).connect(ac.destination);

  // duży, miękki pogłos
  const reverb = ac.createConvolver();
  reverb.buffer = impulse(6.5);
  reverb.connect(filter("lowpass", 1800)).connect(gain(.85)).connect(master);

  // echo ping-pong (kropkowana ósemka przy 72 BPM)
  const beat = 60 / 72;
  const dL = ac.createDelay(2), dR = ac.createDelay(2);
  dL.delayTime.value = beat * .75;
  dR.delayTime.value = beat * .75;
  const merge = ac.createChannelMerger(2);
  dL.connect(filter("lowpass", 1200)).connect(dR);
  dR.connect(gain(.38)).connect(dL);
  dL.connect(merge, 0, 0);
  dR.connect(merge, 0, 1);
  const echoOut = gain(.5);
  merge.connect(echoOut);
  echoOut.connect(master);
  echoOut.connect(reverb);

  // „oddychanie” padów (miękki sidechain na każde uderzenie)
  const pump = gain(1);
  const padBus = gain(.9);
  padBus.connect(pump);
  pump.connect(master);
  pump.connect(reverb);

  const keyBus = gain(.8);
  keyBus.connect(master);
  keyBus.connect(reverb);
  keyBus.connect(dL);

  // lekkie „falowanie taśmy” dla wszystkich oscylatorów
  const wobble = ac.createOscillator(), wobbleGain = gain(7);
  wobble.frequency.value = .23;
  wobble.connect(wobbleGain);
  wobble.start();

  // deszcz
  const rainBus = gain(.12);
  rainBus.connect(master);
  rainBus.connect(gain(.1)).connect(reverb);
  playing = true;
  rain(rainBus);

  // progresja: Cmaj9 – Am9 – Fmaj9 – G6/9 (po 2 takty)
  const PROG = [
    { bass: 36, notes: [52, 55, 59, 62, 64] },
    { bass: 33, notes: [52, 55, 60, 64, 67] },
    { bass: 29, notes: [52, 57, 60, 64, 67] },
    { bass: 31, notes: [50, 55, 59, 62, 64] },
  ];
  const len = beat * 4 * 2;
  let chordNo = 0, next = ac.currentTime + .3;

  function voice(m, at, dur, type, level, dest, att, rel, cut) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.value = freq(m);
    wobbleGain.connect(o.detune);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + att);
    g.gain.setValueAtTime(level, at + Math.max(att, dur - rel));
    g.gain.linearRampToValueAtTime(0, at + dur);
    o.connect(filter("lowpass", cut, .3)).connect(g).connect(dest);
    o.start(at);
    o.stop(at + dur + .05);
  }

  function chord(at) {
    const c = PROG[chordNo % PROG.length];

    // pady
    for (const m of c.notes) {
      voice(m - 12, at, len + 1.5, "sawtooth", .009, padBus, 2.5, 2.8, 520);
      voice(m - 12, at, len + 1.5, "triangle", .018, padBus, 2.5, 2.8, 700);
      voice(m,      at, len + 1.5, "sine",     .010, padBus, 3,   3,   800);
    }

    // bas
    voice(c.bass, at, len, "sine", .11, master, .6, 1.5, 260);

    // pump na każdą ćwierćnutę
    for (let i = 0; i < 8; i++) {
      const bt = at + i * beat;
      pump.gain.setValueAtTime(1, bt);
      pump.gain.linearRampToValueAtTime(.55, bt + .04);
      pump.gain.setTargetAtTime(1, bt + .06, .18);
    }

    // miękkie, niskie dźwięki z echem (bez wysokich tonów)
    for (let s = 0; s < 8; s++) {
      if (Math.random() < (s % 2 === 0 ? .45 : .15)) {
        const m = c.notes[Math.floor(Math.random() * 3)] - 12;
        voice(m, at + s * beat + Math.random() * .02, 3.2, "sine", .04, keyBus, .06, 3, 650);
      }
    }

    // ciche „bicie serca” na 1 i 3
    for (let i = 0; i < 8; i += 2) {
      const kt = at + i * beat;
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(95, kt);
      o.frequency.exponentialRampToValueAtTime(42, kt + .25);
      g.gain.setValueAtTime(0, kt);
      g.gain.linearRampToValueAtTime(.22, kt + .008);
      g.gain.exponentialRampToValueAtTime(.001, kt + .45);
      o.connect(filter("lowpass", 180)).connect(g).connect(master);
      o.start(kt);
      o.stop(kt + .5);
    }

    chordNo++;
  }

  // planowanie z wyprzedzeniem, żeby nie było dziur przy przełączaniu kart
  const schedule = () => {
    while (next < ac.currentTime + len * 1.5) { chord(next); next += len; }
  };
  schedule();
  setInterval(schedule, 500);

  setVol();
  meter();
}


/* ---- głośność i przycisk ---- */

// ustawia głośność ambientu wg suwaka (albo cisza, jak pauza)
export function setVol() {
  if (!ac) return;
  const v = playing ? (vol.value / 100) ** 1.5 * .9 : 0;
  master.gain.cancelScheduledValues(ac.currentTime);
  master.gain.setTargetAtTime(v, ac.currentTime, .8);
}

// wycisza ambient, np. kiedy leci muzyka z easter egga
export function duck() {
  if (ac) master.gain.setTargetAtTime(.0001, ac.currentTime, .4);
}

const bars = $$("#eq i");
const fft = new Uint8Array(32);
function meter() {
  analyser.getByteFrequencyData(fft);
  bars.forEach((b, i) => { b.style.height = (3 + fft[i * 3 + 1] / 255 * 11) + "px"; });
  requestAnimationFrame(meter);
}

function renderPlayBtn() {
  playBtn.textContent = playing || !ac ? "||" : "▶";
  playBtn.setAttribute("aria-label", playing || !ac ? t().pause : t().play);
}

export function initPlayer() {
  playBtn.addEventListener("click", async () => {
    if (!ac) { try { startAudio(); } catch {} return; }
    playing = !playing;
    if (playing) { try { await ac.resume(); } catch {} }
    setVol();
    renderPlayBtn();
  });
  vol.addEventListener("input", setVol);
  onLangChange(renderPlayBtn);
}


/* ---- efekty do easter egga ---- */

// bulgotanie
export function bubble() {
  if (!ac) return;
  const t0 = ac.currentTime;
  for (let i = 0; i < 26; i++) {
    const at = t0 + i * .07 + Math.random() * .05;
    const o = ac.createOscillator(), g = ac.createGain();
    const f = 180 + Math.random() * 260;
    o.type = "sine";
    o.frequency.setValueAtTime(f, at);
    o.frequency.exponentialRampToValueAtTime(f * 1.8, at + .06);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(.06, at + .01);
    g.gain.exponentialRampToValueAtTime(.0001, at + .09);
    o.connect(g).connect(master);
    o.start(at);
    o.stop(at + .1);
  }
}

// dub loop (gra tylko, gdy w config.js nie ma filmu z YouTube)
let dubBus = null, dubTimer = null;

function clickBuffer(sec) {
  const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate);
  const d = b.getChannelData(0);
  for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / d.length);
  return b;
}

export function dubStart() {
  if (!ac || dubBus) return;
  try { ac.resume(); } catch {}

  dubBus = gain(0);
  const delay = ac.createDelay(2);
  delay.delayTime.value = 60 / 76 * .75;
  const lp = filter("lowpass", 1400);
  delay.connect(lp).connect(gain(.45)).connect(delay);
  lp.connect(dubBus);
  dubBus.connect(ac.destination);
  dubBus.gain.setTargetAtTime(.9 * (vol.value / 100), ac.currentTime, .3);
  duck();

  const step = 60 / 76 / 2;
  const BASS = [45, 0, 45, 48, 0, 52, 50, 0, 43, 0, 43, 47, 0, 50, 48, 0];
  const CHORDS = [[57, 60, 64], [55, 59, 62]];
  let next = ac.currentTime + .05, n = 0;
  const bus = dubBus;

  const schedule = () => {
    while (next < ac.currentTime + .3) {
      const i = n % 16, at = next, bar = Math.floor(n / 16) % 2;

      // stopa + werbel na 3
      if (i === 8) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.frequency.setValueAtTime(110, at);
        o.frequency.exponentialRampToValueAtTime(40, at + .2);
        g.gain.setValueAtTime(.9, at);
        g.gain.exponentialRampToValueAtTime(.001, at + .35);
        o.connect(g).connect(bus);
        o.start(at);
        o.stop(at + .4);

        const snare = ac.createBufferSource();
        snare.buffer = clickBuffer(.08);
        const sg = gain(.35);
        snare.connect(filter("bandpass", 1800)).connect(sg);
        sg.connect(bus);
        sg.connect(delay);
        snare.start(at);
      }

      // hi-hat
      if (i % 2 === 0) {
        const hat = ac.createBufferSource();
        hat.buffer = clickBuffer(.03);
        hat.connect(filter("highpass", 6000)).connect(gain(.07)).connect(bus);
        hat.start(at);
      }

      // skank na offbeat
      if (i % 4 === 2) {
        for (const m of CHORDS[bar]) {
          const o = ac.createOscillator(), g = ac.createGain();
          o.type = "square";
          o.frequency.value = freq(m);
          g.gain.setValueAtTime(.05, at);
          g.gain.exponentialRampToValueAtTime(.001, at + .12);
          o.connect(filter("lowpass", 1600)).connect(g);
          g.connect(bus);
          g.connect(delay);
          o.start(at);
          o.stop(at + .15);
        }
      }

      // bas
      if (BASS[i]) {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = "sine";
        o.frequency.value = freq(BASS[i] + (bar ? -2 : 0) - 12);
        g.gain.setValueAtTime(0, at);
        g.gain.linearRampToValueAtTime(.55, at + .02);
        g.gain.exponentialRampToValueAtTime(.001, at + step * 1.8);
        o.connect(filter("lowpass", 300)).connect(g).connect(bus);
        o.start(at);
        o.stop(at + step * 2);
      }

      next += step;
      n++;
    }
  };
  schedule();
  dubTimer = setInterval(schedule, 100);
}

export function dubStop() {
  if (!dubBus) return;
  clearInterval(dubTimer);
  const b = dubBus;
  dubBus = null;
  b.gain.setTargetAtTime(0, ac.currentTime, .25);
  setTimeout(() => b.disconnect(), 1500);
  setVol();
}
