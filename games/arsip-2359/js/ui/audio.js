// Musik & SFX prosedural (Web Audio). Tanpa file audio.
import { state } from '../state.js';

let ctx, master, musicBus, sfxBus, noiseBuf;
let wanted = 'calm', step = 0, nextAt = 0;

const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Tiap lagu: tempo, akar akor per birama, pola melodi (null = diam), drum
const TRACKS = {
  calm:   { bpm: 76,  roots: [57, 53, 55, 52], arp: [0, null, 7, null, 12, null, 15, null, 14, null, 12, null, 7, null, 3, null], drum: false },
  battle: { bpm: 126, roots: [45, 45, 41, 43], arp: [12, 19, 24, 19, 15, 19, 24, 27, 26, 19, 24, 19, 15, 14, 12, 7], drum: true },
  boss:   { bpm: 142, roots: [40, 41, 40, 46], arp: [24, 25, 24, 19, 24, 27, 25, 19, 24, 25, 31, 30, 27, 25, 24, 18], drum: true }
};

function init() {
  if (ctx) return ctx.resume();
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  musicBus = ctx.createGain();
  sfxBus = ctx.createGain();
  musicBus.gain.value = 0.5;
  musicBus.connect(master);
  sfxBus.connect(master);
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  applyMute();
  setInterval(schedule, 90);
}

function tone(bus, freq, at, dur, type, vol, slideTo) {
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(vol, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(gain).connect(bus);
  osc.start(at);
  osc.stop(at + dur + 0.02);
}

function noise(bus, at, dur, vol, freq, type = 'highpass', slideTo) {
  const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain();
  src.buffer = noiseBuf;
  filter.type = type;
  filter.frequency.setValueAtTime(freq, at);
  if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, at + dur);
  gain.gain.setValueAtTime(vol, at);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  src.connect(filter).connect(gain).connect(bus);
  src.start(at);
  src.stop(at + dur);
}

function schedule() {
  const track = TRACKS[wanted];
  if (!track || ctx.state !== 'running' || document.hidden) return;
  const len = 60 / track.bpm / 4;
  if (nextAt < ctx.currentTime) nextAt = ctx.currentTime + 0.05;
  while (nextAt < ctx.currentTime + 0.25) {
    const i = step % 16, root = track.roots[Math.floor(step / 16) % track.roots.length];
    const note = track.arp[i];
    if (note !== null) tone(musicBus, hz(root + note), nextAt, len * (track.drum ? 1.4 : 5), 'triangle', 0.07);
    if (i === 0) [0, 7, 15].forEach((n) => tone(musicBus, hz(root + n), nextAt, len * 16, 'sine', 0.045));
    if (i % (track.drum ? 2 : 8) === 0) tone(musicBus, hz(root - 12), nextAt, len * (track.drum ? 1.6 : 6), track.drum ? 'sawtooth' : 'sine', track.drum ? 0.055 : 0.1);
    if (track.drum) {
      if (i % 4 === 0) tone(musicBus, 140, nextAt, 0.14, 'sine', 0.3, 45);
      if (i === 4 || i === 12) noise(musicBus, nextAt, 0.12, 0.12, 1800);
      if (i % 2 === 1) noise(musicBus, nextAt, 0.035, 0.05, 7000);
    }
    nextAt += len;
    step++;
  }
}

export function music(name) {
  if (wanted === name) return;
  wanted = name;
  step = 0;
}

const run = (list) => list.forEach(([f, t, d, type = 'triangle', v = 0.16, slide]) =>
  tone(sfxBus, f, ctx.currentTime + t, d, type, v, slide));
const hiss = (t, d, v, f, type, slide) => noise(sfxBus, ctx.currentTime + t, d, v, f, type, slide);

const SFX = {
  hover:   () => run([[900, 0, 0.04, 'sine', 0.04]]),
  select:  () => run([[520, 0, 0.07, 'square', 0.07], [780, 0.05, 0.09, 'square', 0.07]]),
  text:    () => run([[1200 + Math.random() * 200, 0, 0.025, 'square', 0.025]]),
  charge:  () => run([[180, 0, 0.3, 'sawtooth', 0.08, 900]]),
  hit:     () => { hiss(0, 0.18, 0.35, 5000, 'bandpass', 600); run([[220, 0.03, 0.14, 'square', 0.14, 70]]); },
  crit:    () => { hiss(0, 0.3, 0.45, 8000, 'bandpass', 500); run([[160, 0.02, 0.35, 'sawtooth', 0.2, 40], [1046, 0.06, 0.14], [1318, 0.13, 0.14], [1568, 0.2, 0.3]]); },
  hurt:    () => { hiss(0, 0.25, 0.3, 900, 'lowpass'); run([[180, 0, 0.3, 'sawtooth', 0.18, 55]]); },
  sight:   () => run([[660, 0, 0.12, 'sine'], [990, 0.08, 0.12, 'sine'], [1320, 0.16, 0.3, 'sine']]),
  scan:    () => { hiss(0, 0.45, 0.12, 400, 'bandpass', 5000); run([[440, 0, 0.4, 'sine', 0.08, 1760]]); },
  retreat: () => { hiss(0, 0.35, 0.25, 4000, 'lowpass', 200); },
  appear:  () => { run([[70, 0, 0.7, 'sawtooth', 0.2, 220]]); hiss(0.1, 0.5, 0.2, 300, 'bandpass', 3000); },
  phase:   () => { run([[55, 0, 0.9, 'sawtooth', 0.25, 30], [311, 0.15, 0.6, 'square', 0.1], [330, 0.15, 0.6, 'square', 0.1]]); hiss(0, 0.8, 0.3, 200, 'lowpass', 3000); },
  die:     () => { run([[400, 0, 0.6, 'sawtooth', 0.14, 40]]); hiss(0, 0.6, 0.25, 6000, 'lowpass', 100); },
  tick:    () => run([[1500, 0, 0.05, 'square', 0.08]]),
  win:     () => run([[523, 0, 0.14], [659, 0.13, 0.14], [784, 0.26, 0.14], [1046, 0.39, 0.5], [523, 0.39, 0.5, 'square', 0.06]]),
  lose:    () => run([[392, 0, 0.3], [349, 0.25, 0.3], [262, 0.5, 0.8, 'sawtooth', 0.12]])
};

export function sfx(name) {
  if (!ctx || state.profile.muted) return;
  try { ctx.resume(); SFX[name]?.(); } catch (_) {}
}

export function applyMute() {
  if (master) master.gain.value = state.profile.muted ? 0 : 1;
}

// Browser baru mengizinkan suara setelah ada interaksi
['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { try { init(); } catch (_) {} }, { capture: true }));
let lastHover = null;
document.addEventListener('pointerover', (e) => {
  const btn = e.target.closest?.('button:not(:disabled), .choice');
  if (btn && btn !== lastHover && e.pointerType === 'mouse') sfx('hover');
  lastHover = btn;
});
