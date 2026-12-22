import { state, persist, limits, skillCost, retreatUses, healFull } from '../state.js';
import { recordAnswer } from '../storage.js';
import { MONSTERS } from '../data/monsters.js';
import { SUBTESTS } from '../data/sectors.js';
import { draw, prepare, byId } from '../engine/deck.js';
import { strike, counter, multiplierFor } from '../engine/combat.js';
import { attributes, weakest } from '../engine/stats.js';
import { $, $$, h, show, meter, sfx, restartAnimation } from './dom.js';

let onEnd = () => {};
export const setBattleEnd = (fn) => { onEnd = fn; };

const elapsed = (b) => ((b.stoppedAt ?? performance.now()) - b.startedAt) / 1000;
const exam = () => state.profile.mode === 'ujian';

export function startBattle(node, rematchId = null) {
  stopBattle();
  const p = state.profile;
  if (!p.hp || p.hp <= 0) healFull();
  const rq = rematchId ? byId(rematchId) : null;
  const monsterId = rq
    ? { PU: 'silogisme', PPU: 'slogan', PBM: 'slogan', LBI: 'labirin', LBE: 'labirin', PK: 'jamPasir', PM: 'jamPasir' }[rq.subtest]
    : node.monster;
  const monster = MONSTERS[monsterId];
  const hp = rq ? 1 : monster.hp;
  state.battle = {
    node, rematchId, monster, phase: 0, enemyHp: hp, enemyMax: hp,
    combo: 0, maxCombo: 0, burst: 0, crits: 0, retreats: retreatUses(p), log: []
  };
  const art = $('#enemyArt');
  art.querySelector('svg')?.remove();
  art.insertAdjacentHTML('afterbegin', monster.art);
  $('#enemyName').textContent = monster.name;
  show('battle');
  state.battle.timer = setInterval(tick, 200);
  nextQuestion();
}

export function stopBattle() {
  if (state.battle) clearInterval(state.battle.timer);
  state.battle = null;
}

function nextQuestion() {
  const b = state.battle, p = state.profile;
  const subtests = b.node?.phases ? b.node.phases[b.phase].subtests : b.node?.subtests;
  const q = b.rematchId ? prepare(byId(b.rematchId)) : draw(p, subtests);
  Object.assign(b, { q, answered: false, startedAt: performance.now(), stoppedAt: null, cut: false, scanned: false });
  persist();

  $('#questionMeta').textContent = `${SUBTESTS[q.subtest].name} · ${q.topic}`;
  $('#questionCount').textContent = b.rematchId ? 'Rematch' : `Soal ${b.log.length + 1}`;
  $('#passage').hidden = !q.passage;
  $('#passage').textContent = q.passage || '';
  $('#dossierTabs').hidden = !q.passage;
  setTab(q.passage ? 'passage' : 'question');
  $('#questionText').textContent = q.question;
  $('#scanHint').hidden = true;
  $('#verdict').hidden = true;
  $('#options').replaceChildren(...q.options.map((text, i) => {
    const btn = h('button', { type: 'button', className: 'option', onclick: () => answer(i) },
      h('b', { textContent: 'ABCDE'[i] }), h('span', { textContent: text }));
    return h('li', {}, btn);
  }));
  $('.dossier-scroll').scrollTop = 0;
  if (window.innerWidth < 768) window.scrollTo(0, 0);
  render();
  tick();
}

export function setTab(tab) {
  $('#dossier').dataset.tab = tab;
  $$('#dossierTabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
}

function render() {
  const b = state.battle, p = state.profile, max = limits(p);
  meter('#enemyHpFill', '#enemyHpNum', b.enemyHp, b.enemyMax);
  meter('#heroHpFill', '#heroHpNum', p.hp, max.hp);
  meter('#heroMpFill', '#heroMpNum', p.mp, max.mp);
  $('#burstFill').style.setProperty('--value', `${b.burst}%`);
  $('#multiplierNum').textContent = `${multiplierFor(b.combo).toFixed(2).replace(/0$/, '')}x`;
  $('#comboText').textContent = b.combo > 1 ? `Combo ${b.combo}` : '';
  $('#enemyPhase').hidden = !b.node?.phases || !!b.rematchId;
  if (b.node?.phases) $('#enemyPhase').textContent = `Fase ${b.phase + 1}/3 · ${b.node.phases[b.phase].name}`;

  const state_ = {
    sight: { off: b.cut || p.mp < skillCost(p, 'sight'), label: `${skillCost(p, 'sight')} MP` },
    scan: { off: b.scanned || p.mp < skillCost(p, 'scan'), label: `${skillCost(p, 'scan')} MP` },
    retreat: { off: b.retreats <= 0 || !!b.rematchId, label: `Sisa ${b.retreats}` }
  };
  $$('[data-skill]').forEach((btn) => {
    const s = state_[btn.dataset.skill];
    btn.disabled = b.answered || s.off;
    btn.querySelector('[data-cost]').textContent = s.label;
  });
}

function tick() {
  const b = state.battle;
  if (!b || b.answered) return;
  const t = elapsed(b), target = b.q.targetTimeSec;
  const left = Math.max(0, target - t);
  const shown = exam() ? Math.ceil(left) : Math.floor(t);
  $('#timerText').textContent = `${String(Math.floor(shown / 60)).padStart(2, '0')}:${String(shown % 60).padStart(2, '0')}`;
  const crit = exam() && t <= target * 0.45;
  $('#timerNote').textContent = !exam() ? 'Latihan: waktu hanya dicatat' : crit ? 'Zona Critical' : 'Waktu tersisa';
  const bar = $('#timerBar');
  bar.firstElementChild.style.setProperty('--value', `${exam() ? (left / target) * 100 : 100}%`);
  bar.classList.toggle('is-crit', crit);
  bar.classList.toggle('is-danger', exam() && left <= target * 0.2);
  if (exam() && left <= 0) answer(-1);
}

export function useSkill(name) {
  const b = state.battle, p = state.profile;
  if (!b || b.answered || $(`[data-skill="${name}"]`).disabled) return;
  sfx('skill');
  if (name === 'retreat') return retreat();
  p.mp -= skillCost(p, name);
  const buttons = $$('#options .option');
  if (name === 'sight') {
    b.cut = true;
    b.q.trapIndexes.forEach((i) => { buttons[i].disabled = true; buttons[i].classList.add('is-cut'); });
  } else {
    b.scanned = true;
    $('#scanHint').textContent = b.q.scanHint;
    $('#scanHint').hidden = false;
    highlight(b.q);
    setTab('question');
  }
  persist();
  render();
}

function highlight(q) {
  const quote = q.scanQuote, at = quote ? q.passage.indexOf(quote) : -1;
  if (at < 0) return;
  $('#passage').replaceChildren(q.passage.slice(0, at), h('mark', { textContent: quote }), q.passage.slice(at + quote.length));
}

function float(text, cls = '') {
  const el = h('span', { className: `damage ${cls}`, textContent: text });
  $('#enemyArt').append(el);
  setTimeout(() => el.remove(), 900);
}

function retreat() {
  const b = state.battle, p = state.profile;
  b.retreats--;
  p.hp = Math.max(1, p.hp - 5);
  b.combo = 0;
  finishAnswer(-1, { skipped: true }, 'Kamu mundur taktis. HP -5, soal ini tersegel di Arsip.');
}

export function answer(index) {
  const b = state.battle, p = state.profile;
  if (!b || b.answered) return;
  if (index >= 0 && $$('#options .option')[index]?.disabled) return;
  const q = b.q, time = elapsed(b), correct = index === q.answerIndex;
  let text;

  if (correct) {
    const r = strike({ question: q, time, combo: b.combo, burst: b.burst, build: p.build, attr: attributes(p), exam: exam() });
    Object.assign(b, { combo: r.combo, burst: r.burst, maxCombo: Math.max(b.maxCombo, r.combo) });
    b.enemyHp -= r.damage;
    if (r.crit) b.crits++;
    const bonus = weakest(p) === q.subtest;
    p.xp += bonus ? 18 : 10;
    p.mp = Math.min(limits(p).mp, p.mp + (bonus ? 10 : 5));
    text = `${r.crit ? 'Critical Strike!' : 'Kena!'} ${r.damage} damage${r.burstUsed ? ' (Burst)' : ''}.${bonus ? ' Bonus latihan titik lemah.' : ''}`;
    float(`-${r.damage}`, r.crit ? 'is-crit' : '');
    sfx(r.crit ? 'crit' : 'hit');
    if (r.crit) restartAnimation($('#screen-battle'), 'shake');
  } else {
    b.combo = 0;
    b.burst = Math.max(0, b.burst - 25);
    const why = index < 0 ? 'Waktu habis.' : 'Belum tepat.';
    if (exam()) {
      const dmg = counter(b.monster.attack, attributes(p).def);
      p.hp = Math.max(0, p.hp - dmg);
      text = `${why} Musuh membalas, HP -${dmg}.`;
      float(`-${dmg}`, 'is-counter');
      sfx('hurt');
      restartAnimation($('#screen-battle'), 'shake');
    } else {
      text = `${why} Mode Latihan: HP aman.`;
    }
  }
  finishAnswer(index, { correct }, text);
}

function finishAnswer(index, { correct = false, skipped = false }, text) {
  const b = state.battle, q = b.q, time = elapsed(b);
  b.answered = true;
  b.stoppedAt = performance.now();
  const trap = q.trapIndexes.includes(index);
  recordAnswer(state.profile, { id: q.id, subtest: q.subtest, correct, skipped, time, target: q.targetTimeSec, trap });
  b.log.push({ q, index, correct, skipped, time, trap });

  $$('#options .option').forEach((btn, i) => {
    btn.disabled = true;
    // saat Retreat, jawaban disimpan untuk Rematch
    if (!skipped && i === q.answerIndex) btn.classList.add('is-correct');
    else if (i === index) btn.classList.add('is-wrong');
  });
  $('#verdictText').textContent = skipped ? text : `${text} ${q.explanation}`;
  $('#verdict').hidden = false;
  setTab('question');
  render();
  $('#btnNext').focus({ preventScroll: true });
  $('#verdict').scrollIntoView({ block: 'nearest' });
}

export function advance() {
  const b = state.battle, p = state.profile;
  if (!b?.answered) return;
  if (p.hp <= 0) return end(false);
  if (b.rematchId) return end(b.log.at(-1).correct);
  if (b.enemyHp <= 0) {
    if (b.node.phases && b.phase < b.node.phases.length - 1) {
      b.phase++;
      b.enemyHp = b.enemyMax;
      restartAnimation($('#enemyArt'), 'phase-shift');
      sfx('win');
    } else return end(true);
  }
  nextQuestion();
}

function end(won) {
  const b = state.battle, p = state.profile;
  let note = '';
  if (b.rematchId) {
    if (won) {
      p.bestiary[b.rematchId] = { ...p.bestiary[b.rematchId], status: 'solved' };
      p.shards++;
      p.xp += 20;
      p.hp = Math.min(limits(p).hp, p.hp + 15);
      note = 'Anomali terpecahkan. +20 XP, +1 Serpihan Segel, HP +15.';
    } else note = 'Anomali masih tersegel. Baca pembahasannya, lalu coba lagi.';
  } else if (won) {
    if (!p.cleared.includes(b.node.id)) p.cleared.push(b.node.id);
    p.xp += b.node.type === 'boss' ? 100 : 30;
    note = b.node.type === 'boss' ? 'Sektor 01 ditaklukkan!' : 'Menang';
  } else note = 'Kalah. HP dan MP dipulihkan, coba lagi.';
  sfx(won ? 'win' : 'hurt');
  const summary = { note, log: b.log, crits: b.crits, maxCombo: b.maxCombo };
  stopBattle();
  if (p.hp <= 0) healFull();
  persist();
  onEnd(summary);
}

// Timer berhenti selama tab tidak dibuka
let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hiddenAt = performance.now();
  else if (state.battle && !state.battle.answered && hiddenAt) state.battle.startedAt += performance.now() - hiddenAt;
});
