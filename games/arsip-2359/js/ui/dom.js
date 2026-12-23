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
  $('#hudNav').hidden = ['title', 'story', 'create'].includes(name);
  window.scrollTo(0, 0);
}

export const meter = (fill, num, value, max) => {
  $(fill).style.setProperty('--value', `${Math.max(0, (value / max) * 100)}%`);
  $(num).textContent = `${Math.max(0, value)}/${max}`;
};

export function restartAnimation(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}
