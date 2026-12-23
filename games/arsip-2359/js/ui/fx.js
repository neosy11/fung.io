// Animasi pertarungan. Murni tampilan: tidak mengubah state.
import { $, h, restartAnimation } from './dom.js';
import { sfx } from './audio.js';

const put = (cls, text = '', ms = 1100) => {
  const el = h('span', { className: cls, textContent: text });
  $('#fx').append(el);
  setTimeout(() => el.remove(), ms);
  return el;
};
const later = (ms, fn) => setTimeout(() => { if ($('#screen-battle.is-active')) fn(); }, ms);
const burstParticles = (side, count, color) => {
  for (let i = 0; i < count; i++) {
    const el = put(`spark at-${side}`, '', 700);
    const a = (i / count) * Math.PI * 2, r = 50 + (i % 3) * 25;
    el.style.cssText = `--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;background:${color}`;
  }
};

let cutTimer;
export function cutin(kicker, title, sub) {
  $('#cutinKicker').textContent = kicker;
  $('#cutinTitle').textContent = title;
  $('#cutinSub').textContent = sub;
  $('#cutin').hidden = false;
  clearTimeout(cutTimer);
  cutTimer = setTimeout(() => { $('#cutin').hidden = true; }, 1500);
  return 1500;
}

export function appear(isBoss) {
  $('#enemyArt').classList.remove('is-dead');
  restartAnimation($('#enemyArt'), 'enter');
  sfx(isBoss ? 'phase' : 'appear');
}

export function attack({ damage, crit, burst, combo, build }) {
  sfx('charge');
  restartAnimation($('#heroSprite'), 'lunge');
  if (crit || burst) put('banner', burst ? 'BURST!' : 'CRITICAL!');
  if (build === 'pembaca') put('page-shot');
  later(280, () => {
    sfx(crit || burst ? 'crit' : 'hit');
    put(`slash${crit || burst ? ' is-crit' : ''}`);
    restartAnimation($('#enemyArt'), 'hurt');
    put(`damage${crit || burst ? ' is-crit' : ''}`, `-${damage}`);
    burstParticles('enemy', crit || burst ? 16 : 8, crit || burst ? '#c89b3c' : '#f4f0e8');
    if (crit || burst) restartAnimation($('#screen-battle'), 'shake');
    if (combo > 1) put('combo-pop', `${combo}× COMBO`);
  });
}

export function counterAttack(damage) {
  restartAnimation($('#enemyArt'), 'strike');
  later(260, () => {
    sfx('hurt');
    put('claw');
    restartAnimation($('#heroSprite'), 'hurt');
    put('damage is-counter', `-${damage}`);
    burstParticles('hero', 10, '#d94a2b');
    restartAnimation($('#screen-battle'), 'shake');
    restartAnimation($('#screen-battle'), 'flash');
  });
}

export function miss() {
  sfx('retreat');
  restartAnimation($('#heroSprite'), 'lunge');
  later(280, () => put('damage', 'MELESET'));
}

export function skillEffect(name) {
  sfx(name);
  put(`aura aura-${name}`, '', 800);
  put('banner is-skill', { sight: 'TRUE SIGHT', scan: 'SCAN', retreat: 'MUNDUR!' }[name]);
  if (name === 'retreat') restartAnimation($('#heroSprite'), 'flee');
}

export function defeat() {
  later(650, () => {
    sfx('die');
    $('#enemyArt').classList.add('is-dead');
    burstParticles('enemy', 20, '#f4f0e8');
  });
}
