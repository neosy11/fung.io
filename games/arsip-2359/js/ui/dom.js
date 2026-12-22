import { state } from '../state.js';

export const $ = (s) => document.querySelector(s);
export const $$ = (s) => [...document.querySelectorAll(s)];

export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  Object.assign(el, props);
  el.append(...kids.filter((k) => k !== null && k !== undefined));
  return el;
}

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'icon');
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

export function show(name) {
  $$('.screen').forEach((s) => s.classList.toggle('is-active', s.id === `screen-${name}`));
  $('#hudNav').hidden = name === 'title';
  window.scrollTo(0, 0);
}

export const meter = (fill, num, value, max) => {
  $(fill).style.setProperty('--value', `${Math.max(0, (value / max) * 100)}%`);
  $(num).textContent = `${Math.max(0, value)}/${max}`;
};

// SFX prosedural
let ctx = null;
const TONES = {
  hit: [[330, 0], [440, 0.07]], crit: [[520, 0], [780, 0.07], [1040, 0.14]],
  hurt: [[140, 0], [100, 0.1]], skill: [[600, 0]], win: [[440, 0], [554, 0.12], [660, 0.24]]
};
export function sfx(name) {
  if (state.profile.muted) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    for (const [freq, at] of TONES[name]) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime + at;
      osc.type = name === 'hurt' ? 'sawtooth' : 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.06, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.15);
    }
  } catch (_) {}
}

export function restartAnimation(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
