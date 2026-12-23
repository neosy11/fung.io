import { state, persist, level, BUILDS } from '../state.js';
import { getBestiaryQueue } from '../storage.js';
import { SECTORS, SUBTESTS } from '../data/sectors.js';
import { byId } from '../engine/deck.js';
import { attributes, accuracy, weakest } from '../engine/stats.js';
import { $, h, icon, show } from './dom.js';
import { music } from './audio.js';
import { hero } from './art.js';
import { startBattle } from './battle.js';

const sector = SECTORS[0];

export function renderMap() {
  const p = state.profile;
  music('calm');
  const openAt = sector.nodes.findIndex((n) => !p.cleared.includes(n.id));
  $('#togglePractice').checked = p.mode === 'latihan';
  const items = sector.nodes.map((node, i) => {
    const done = p.cleared.includes(node.id), open = i === openAt;
    const kind = { battle: 'fight', checkpoint: 'rest', boss: 'boss' }[node.type];
    const sub = node.type === 'checkpoint' ? 'Pulihkan HP/MP, ganti build'
      : node.type === 'boss' ? 'Mini-boss · 3 fase' : node.subtests.join(' · ');
    const btn = h('button', {
      type: 'button', disabled: !done && !open,
      onclick: () => (node.type === 'checkpoint' ? checkpoint(node) : startBattle(node))
    },
      h('span', { className: 'node-mark' }, icon(kind)),
      h('span', {}, h('span', { className: 'node-name', textContent: node.name }),
        h('span', { className: 'muted', textContent: done ? `${sub} · selesai` : sub })));
    const li = h('li', { className: `node${done ? ' is-done' : ''}${open ? ' is-open' : ''}${node.type === 'boss' ? ' is-boss' : ''}` }, btn);
    li.style.setProperty('--x', `${[0, 1, 0, -1][i % 4]}`);
    if (open) {
      const marker = h('span', { className: 'marker' });
      marker.innerHTML = hero(p.build);
      li.append(marker);
    }
    return li;
  });
  if (openAt < 0) items.push(h('li', { className: 'empty', textContent: 'Sektor 01 selesai. Sektor lain menyusul. Node mana pun bisa diulang.' }));
  $('#mapNodes').replaceChildren(...items);
  show('map');
  $('#mapNodes .is-open')?.scrollIntoView({ block: 'center' });
}

function checkpoint(node) {
  const p = state.profile;
  const box = $('#checkpointBuilds');
  box.replaceChildren(box.firstElementChild, ...Object.entries(BUILDS).map(([id, b]) =>
    h('label', { className: 'choice' },
      h('input', { type: 'radio', name: 'cpBuild', value: id, checked: id === p.build }),
      h('span', {}, h('strong', { textContent: b.name }), h('small', { textContent: b.desc })))));
  const dialog = $('#checkpointDialog');
  dialog.onclose = () => {
    p.build = box.querySelector('input:checked')?.value || p.build;
    if (!p.cleared.includes(node.id)) p.cleared.push(node.id);
    p.hp = p.mp = null; // diisi penuh saat pertarungan berikutnya
    persist();
    renderMap();
  };
  dialog.showModal();
}

export function renderLog(summary) {
  const answered = summary.log.filter((e) => !e.skipped);
  const pct = answered.length ? Math.round(100 * answered.filter((e) => e.correct).length / answered.length) : 0;
  const avg = answered.length ? Math.round(answered.reduce((t, e) => t + e.time, 0) / answered.length) : 0;
  $('#logResult').textContent = summary.note;
  const rank = !summary.won ? 'D' : pct === 100 && summary.crits ? 'S' : pct >= 75 ? 'A' : pct >= 50 ? 'B' : 'C';
  $('#resultRank').textContent = rank;
  $('#resultTitle').textContent = summary.won ? 'Kemenangan!' : 'Tumbang…';
  $('#resultXp').textContent = `+${summary.xpGain} XP · Level ${level(state.profile)}`;
  $('#resultBanner').className = `result${summary.won ? '' : ' is-lost'}`;
  $('#statAccuracy').textContent = `${pct}%`;
  $('#statTime').textContent = `${avg}d`;
  $('#statCrit').textContent = summary.crits;
  $('#statCombo').textContent = summary.maxCombo;
  $('#logList').replaceChildren(...summary.log.map((e, i) => {
    const yours = e.skipped ? 'Dilewati' : e.index < 0 ? 'Waktu habis' : e.q.options[e.index];
    return h('article', { className: `card${e.correct ? '' : ' is-wrong'}` },
      h('span', { className: 'label', textContent: `Soal ${i + 1} · ${e.q.subtest} · ${e.q.topic} · ${Math.round(e.time)} detik` }),
      h('p', { textContent: e.q.question }),
      h('p', {}, h('strong', { textContent: 'Jawabanmu: ' }), yours),
      h('p', {}, h('strong', { textContent: 'Jawaban benar: ' }), e.q.options[e.q.answerIndex]),
      h('p', { textContent: e.q.explanation }),
      e.correct ? null : h('p', {}, h('strong', { textContent: e.trap ? 'Kamu kena jebakan: ' : 'Awas jebakan: ' }), e.q.trapNote));
  }));
  show('log');
}

const UPGRADES = { sight: 'True Sight lebih hemat', scan: 'Scan lebih hemat', retreat: 'Retreat +1' };

export function renderBestiary() {
  const p = state.profile, queue = getBestiaryQueue(p);
  const sealed = queue.filter((e) => e.status === 'sealed').length;
  $('#bestiaryCount').textContent = `${sealed} tersegel · ${queue.length - sealed} terpecahkan · ${p.shards} Serpihan Segel`;
  $('#bestiaryEmpty').hidden = queue.length > 0;
  const upgrades = h('div', { className: 'panel' },
    h('p', { className: 'label', textContent: 'Upgrade skill · 2 serpihan per tingkat (maks 2)' }),
    h('div', { className: 'actions' }, ...Object.entries(UPGRADES).map(([id, name]) =>
      h('button', {
        type: 'button', className: 'btn', textContent: `${name} (${p.upgrades[id]}/2)`,
        disabled: p.shards < 2 || p.upgrades[id] >= 2,
        onclick: () => { p.shards -= 2; p.upgrades[id]++; persist(); renderBestiary(); }
      }))));
  const cards = queue.map((e) => {
    const q = byId(e.id);
    if (!q) return null;
    const solved = e.status === 'solved';
    return h('article', { className: `card${solved ? '' : ' is-sealed'}` },
      h('span', { className: 'label', textContent: `${solved ? 'Terpecahkan' : 'Anomali Tersegel'} · ${q.subtest} · ${q.topic} · gagal ${e.misses}x` }),
      h('p', { textContent: q.question }),
      h('button', { type: 'button', className: 'btn', textContent: solved ? 'Latih lagi' : 'Rematch', onclick: () => startBattle(null, e.id) }));
  }).filter(Boolean);
  $('#bestiaryList').replaceChildren(upgrades, ...cards);
  show('bestiary');
}

function drawRadar(p) {
  const NS = 'http://www.w3.org/2000/svg', ids = Object.keys(SUBTESTS);
  const point = (i, r) => {
    const a = (i / ids.length) * Math.PI * 2 - Math.PI / 2;
    return [160 + Math.cos(a) * r, 160 + Math.sin(a) * r];
  };
  const el = (tag, attrs, text) => {
    const n = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
    if (text) n.textContent = text;
    return n;
  };
  const ring = (r) => ids.map((_, i) => point(i, r).join(',')).join(' ');
  $('#radarChart').replaceChildren(
    ...[30, 60, 90, 120].map((r) => el('polygon', { points: ring(r), class: 'radar-grid' })),
    el('polygon', { points: ids.map((id, i) => point(i, 120 * (accuracy(p, id) ?? 0)).join(',')).join(' '), class: 'radar-area' }),
    ...ids.map((id, i) => {
      const [x, y] = point(i, 141), acc = accuracy(p, id);
      return el('text', { x, y: y + 4, 'text-anchor': 'middle', class: 'radar-label' }, `${id} ${acc === null ? '–' : Math.round(acc * 100)}`);
    }));
}

export function renderProfile() {
  const p = state.profile, a = attributes(p), weak = weakest(p);
  $('#profileName').textContent = p.name;
  $('#profileBuild').textContent = `${BUILDS[p.build].name} · Level ${level(p)} · ${p.xp} XP`;
  $('#attrAtk').textContent = a.atk ?? '–';
  $('#attrFocus').textContent = a.focus ?? '–';
  $('#attrDef').textContent = a.def ?? '–';
  $('#weakTip').textContent = weak
    ? `Titik lemahmu: ${SUBTESTS[weak].name}. Jawab benar di subtes ini untuk bonus XP dan MP.`
    : 'Mainkan beberapa subtes dulu supaya titik lemahmu kelihatan.';
  drawRadar(p);
  show('profile');
}
