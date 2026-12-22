import { state, persist } from './state.js';
import { resetProgress } from './storage.js';
import { startBattle, stopBattle, setBattleEnd, useSkill, answer, advance, setTab } from './ui/battle.js';
import { renderMap, renderLog, renderBestiary, renderProfile } from './ui/pages.js';
import { $, $$ } from './ui/dom.js';

const pages = { map: renderMap, bestiary: renderBestiary, profile: renderProfile };

function renderMute() {
  const { muted } = state.profile;
  $('#btnMute use').setAttribute('href', muted ? '#i-mute' : '#i-sound');
  $('#btnMute').setAttribute('aria-pressed', muted);
  $('#btnMute').setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
}

setBattleEnd(renderLog);

$('#onboardForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const name = String(data.get('nickname')).trim();
  if (!name) return $('#inputName').focus();
  Object.assign(state.profile, { name, build: data.get('build'), mode: data.get('mode') });
  persist();
  renderMap();
});

$$('[data-nav]').forEach((btn) => btn.addEventListener('click', () => {
  if (state.battle && !confirm('Keluar dari pertarungan? Progres pertarungan ini hilang.')) return;
  stopBattle();
  pages[btn.dataset.nav]();
}));
$$('[data-skill]').forEach((btn) => btn.addEventListener('click', () => useSkill(btn.dataset.skill)));
$$('#dossierTabs button').forEach((btn) => btn.addEventListener('click', () => setTab(btn.dataset.tab)));
$('#btnNext').addEventListener('click', advance);
$('#togglePractice').addEventListener('change', (e) => { state.profile.mode = e.target.checked ? 'latihan' : 'ujian'; persist(); });
$('#btnMute').addEventListener('click', () => { state.profile.muted = !state.profile.muted; persist(); renderMute(); });
$('#btnReset').addEventListener('click', () => {
  if (!confirm('Hapus semua progres ARSIP 23:59?')) return;
  resetProgress();
  location.reload();
});

// 1-5 / A-D pilih jawaban, Q W E skill (opsi E pakai angka 5), Enter lanjut
document.addEventListener('keydown', (e) => {
  if (!state.battle || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  const key = e.key.toLowerCase();
  if (state.battle.answered) {
    if (key === 'enter') { e.preventDefault(); advance(); }
    return;
  }
  const skill = { q: 'sight', w: 'scan', e: 'retreat' }[key];
  if (skill) return useSkill(skill);
  let index = ['1', '2', '3', '4', '5'].indexOf(key);
  if (index < 0) index = ['a', 'b', 'c', 'd'].indexOf(key);
  if (index >= 0) answer(index);
});

renderMute();
if (state.profile.name) renderMap();
