import { state, persist } from './state.js';
import { resetProgress } from './storage.js';
import { startBattle, stopBattle, setBattleEnd, useSkill, answer, advance, setTab } from './ui/battle.js';
import { renderMap, renderLog, renderBestiary, renderProfile } from './ui/pages.js';
import { $, $$ } from './ui/dom.js';
import { sfx, applyMute } from './ui/audio.js';
import { hero } from './ui/art.js';
import { renderTitle, renderCamp, renderCreate, submitCreate, playStory, advanceStory, talk, initScenes } from './ui/scenes.js';

const pages = { camp: renderCamp, map: renderMap, bestiary: renderBestiary, profile: renderProfile };

function renderMute() {
  const { muted } = state.profile;
  $('#btnMute use').setAttribute('href', muted ? '#i-mute' : '#i-sound');
  $('#btnMute').setAttribute('aria-pressed', muted);
  applyMute();
  $('#btnMute').setAttribute('aria-label', muted ? 'Nyalakan suara' : 'Matikan suara');
}

setBattleEnd(renderLog);

$('#createForm').addEventListener('submit', (e) => { e.preventDefault(); submitCreate(e.target); });
$('#createForm').addEventListener('change', (e) => { if (e.target.name === 'build') { $('#heroPreview').innerHTML = hero(e.target.value); sfx('select'); } });
$('#btnContinue').addEventListener('click', () => { sfx('select'); renderCamp(); });
$('#btnNewGame').addEventListener('click', () => {
  if (state.profile.name && !confirm('Mulai dari awal? Progres lama terhapus setelah karakter baru dibuat.')) return;
  sfx('select');
  playStory();
});
$('#btnHow').addEventListener('click', () => { sfx('select'); $('#howDialog').showModal(); });
$('#btnSkip').addEventListener('click', () => advanceStory(true));
$('#storyBox').addEventListener('click', () => advanceStory());
$('#btnTalk').addEventListener('click', talk);

$$('[data-nav]').forEach((btn) => btn.addEventListener('click', () => {
  if (state.battle && !confirm('Keluar dari pertarungan? Progres pertarungan ini hilang.')) return;
  stopBattle();
  sfx('select');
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
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (!state.battle) {
    // Enter di tombol sudah memicu klik sendiri
    if (e.key === 'Enter' && $('#screen-story.is-active') && !e.target.closest('button')) advanceStory();
    return;
  }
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
initScenes();
renderTitle();
