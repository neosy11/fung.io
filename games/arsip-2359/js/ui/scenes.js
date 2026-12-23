// Menu utama, prolog, buat karakter, markas
import { state, persist, level, limits, BUILDS } from '../state.js';
import { resetProgress, getBestiaryQueue } from '../storage.js';
import { SECTORS } from '../data/sectors.js';
import { $, h, show } from './dom.js';
import { music, sfx } from './audio.js';
import { hero, keeper, library, motes } from './art.js';

export function renderTitle() {
  music('calm');
  const saved = !!state.profile.name;
  $('#btnContinue').hidden = !saved;
  $('#btnContinue small').textContent = saved ? `${state.profile.name} · Lv ${level(state.profile)}` : '';
  show('title');
}

// ---------- Prolog bergaya novel visual ----------
const STORY = [
  ['', '23:58. Kamu masih di perpustakaan sekolah. Di depanmu: tumpukan soal SNBT yang belum tersentuh.'],
  ['', '23:59. Jam dinding berhenti. Lampu padam satu per satu, dan rak-rak buku mulai memanjang tanpa ujung.'],
  ['???', 'Telat pulang, ya? Tenang. Kamu bukan yang pertama.'],
  ['Bu Laras', 'Aku penjaga Arsip Tengah Malam. Di sini, rasa panik sebelum ujian berubah jadi makhluk. Kami menyebutnya Anomali.'],
  ['Bu Laras', 'Senjatamu cuma satu: cara kamu berpikir. Jawab tepat untuk menyerang. Jawab cepat untuk serangan kritis.'],
  ['Bu Laras', 'Kalahkan Penjaga Rak Terlarang di ujung Sektor 01, dan pintu pulang akan terbuka. Siapkan dirimu.']
];
let story = null;

export function playStory(lines = STORY, done = renderCreate) {
  story = { lines, done, i: 0, timer: 0, full: false };
  music('calm');
  show('story');
  typeLine();
}

function typeLine() {
  const [who, text] = story.lines[story.i];
  $('#storyName').textContent = who;
  $('#storyName').hidden = !who;
  $('#storyPortrait').innerHTML = who === 'Bu Laras' ? keeper() : who ? keeper() : '';
  $('#storyPortrait').classList.toggle('is-shadow', who === '???');
  const out = $('#storyText');
  let n = 0;
  story.full = false;
  clearInterval(story.timer);
  story.timer = setInterval(() => {
    out.textContent = text.slice(0, ++n);
    if (n % 3 === 0) sfx('text');
    if (n >= text.length) { clearInterval(story.timer); story.full = true; }
  }, 24);
}

export function advanceStory(skip = false) {
  if (!story) return;
  if (!skip && !story.full) {
    clearInterval(story.timer);
    story.full = true;
    $('#storyText').textContent = story.lines[story.i][1];
    return;
  }
  clearInterval(story.timer);
  if (!skip && ++story.i < story.lines.length) return typeLine();
  const { done } = story;
  story = null;
  done();
}

// ---------- Buat karakter ----------
export function renderCreate() {
  const current = $('#createForm input[name=build]:checked')?.value || 'analis';
  $('#heroPreview').innerHTML = hero(current);
  show('create');
}

export function submitCreate(form) {
  const data = new FormData(form);
  const name = String(data.get('nickname')).trim();
  if (!name) return $('#inputName').focus();
  const { muted } = state.profile;
  resetProgress();
  state.profile = { ...state.profile, name, build: data.get('build'), mode: data.get('mode'), muted,
    hp: null, mp: null, xp: 0, shards: 0, upgrades: { sight: 0, scan: 0, retreat: 0 },
    cleared: [], recent: [], seen: {}, history: {}, bestiary: {} };
  persist();
  sfx('win');
  renderCamp();
}

// ---------- Markas ----------
const TIPS = [
  'Baca pertanyaannya dulu, baru bacaannya. Matamu jadi tahu harus cari apa.',
  'Soal susah? Retreat. Satu soal keras kepala tidak pantas menghabiskan waktumu.',
  'Hati-hati kata "semua", "selalu", dan "pasti". Jebakan suka bersembunyi di sana.',
  'Di Arsip Anomali, soal yang pernah mengalahkanmu menunggu ditantang ulang.',
  'Latihan di subtes terlemahmu memberi XP dan MP lebih banyak.'
];
let tip = 0;

export function talk() {
  $('#keeperSay').textContent = TIPS[tip++ % TIPS.length];
  sfx('select');
}

export function renderCamp() {
  const p = state.profile, max = limits(p);
  music('calm');
  $('#campHero').innerHTML = hero(p.build);
  $('#campKeeper').innerHTML = keeper();
  $('#campName').textContent = p.name;
  $('#campClass').textContent = `${BUILDS[p.build].name} · Level ${level(p)}`;
  const bar = (label, value, total, cls) => h('div', { className: `meter ${cls}` },
    h('span', { className: 'label', textContent: label }),
    h('span', { className: 'meter-track' }, h('i', { className: 'meter-fill', style: `--value:${(value / total) * 100}%` })),
    h('span', { className: 'meter-num', textContent: `${value}/${total}` }));
  $('#campBars').replaceChildren(
    bar('HP', p.hp ?? max.hp, max.hp, ''),
    bar('MP', p.mp ?? max.mp, max.mp, 'meter-mp'),
    bar('XP', p.xp % 100, 100, 'meter-burst'));
  const nodes = SECTORS[0].nodes;
  $('#questText').textContent = `${p.cleared.length}/${nodes.length} ruangan Sektor 01 dibersihkan`;
  const sealed = getBestiaryQueue(p).filter((e) => e.status === 'sealed').length;
  $('#sealedCount').textContent = sealed ? `${sealed} menunggu rematch` : 'Masih kosong';
  show('camp');
}

export function initScenes() {
  $('#titleBg').innerHTML = library() + motes();
  $('#campBg').innerHTML = library() + motes(10);
  $('#storyBg').innerHTML = library() + motes(8);
}
