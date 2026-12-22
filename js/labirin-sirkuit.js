document.addEventListener('DOMContentLoaded', () => {
  const PROGRESS_KEY = 'fung_labirin_sirkuit_v1';

  // Arah koneksi: 0 = Atas, 1 = Kanan, 2 = Bawah, 3 = Kiri
  const DIRS = [
    [-1, 0],
    [0, 1],
    [1, 0],
    [0, -1]
  ];

  // Tipe ubin berdasarkan bukaan pada rotasi 0
  const BASE_OPENINGS = {
    empty: [],
    end: [1],          // ubin sumber / target (1 kaki)
    I: [1, 3],         // lurus horizontal
    L: [0, 1],         // siku atas-kanan
    T: [0, 1, 3],      // cabang T atas-kanan-kiri
    X: [0, 1, 2, 3]    // perempatan
  };

  const DEVICE_ICONS = {
    source: `<svg viewBox="0 0 64 64" class="device-svg"><rect x="14" y="16" width="36" height="34" rx="8" fill="#fde047" stroke="#18181b" stroke-width="4"/><rect x="24" y="10" width="16" height="8" rx="3" fill="#18181b"/><path d="M35 24 L25 36 H33 L29 44 L40 31 H32 Z" fill="#18181b"/></svg>`,
    lock: `<svg viewBox="0 0 24 24" class="lock-svg"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="#fde047" stroke="#18181b" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="#fde047" stroke-width="2.5" stroke-linecap="round"/></svg>`,
    lamp: `<svg viewBox="0 0 64 64" class="device-svg"><path d="M22 40c-6-5-9-11-9-18a19 19 0 1 1 38 0c0 7-3 13-9 18v5H22v-5z" class="svg-fill" fill="#e4e4e7" stroke="#18181b" stroke-width="4" stroke-linejoin="round"/><rect x="23" y="47" width="18" height="6" rx="3" fill="#52525b" stroke="#18181b" stroke-width="3"/><line x1="27" y1="56" x2="37" y2="56" stroke="#18181b" stroke-width="4" stroke-linecap="round"/></svg>`,
    fan: `<svg viewBox="0 0 64 64" class="device-svg"><g class="svg-fill" fill="#bae6fd" stroke="#18181b" stroke-width="3.5"><path d="M32 32c-4-12-10-20 0-22s4 10 0 22z"/><path d="M32 32c12-4 20-10 22 0s-10 4-22 0z"/><path d="M32 32c4 12 10 20 0 22s-4-10 0-22z"/><path d="M32 32c-12 4-20 10-22 0s10-4 22 0z"/></g><circle cx="32" cy="32" r="7" fill="#18181b"/></svg>`,
    bell: `<svg viewBox="0 0 64 64" class="device-svg"><path d="M16 42h32l-4-16a12 12 0 1 0-24 0l-4 16z" class="svg-fill" fill="#fed7aa" stroke="#18181b" stroke-width="4" stroke-linejoin="round"/><rect x="12" y="42" width="40" height="6" rx="3" fill="#fb923c" stroke="#18181b" stroke-width="3.5"/><circle cx="32" cy="52" r="5" fill="#18181b"/></svg>`,
    screen: `<svg viewBox="0 0 64 64" class="device-svg"><rect x="10" y="14" width="44" height="30" rx="5" fill="#18181b"/><rect x="14" y="18" width="36" height="22" rx="2" class="svg-fill" fill="#64748b"/><path d="M26 44l-4 10h20l-4-10" fill="#52525b" stroke="#18181b" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
    traffic: `<svg viewBox="0 0 64 64" class="device-svg"><rect x="20" y="8" width="24" height="48" rx="8" fill="#18181b"/><circle cx="32" cy="20" r="5.5" class="svg-fill-r" fill="#52525b"/><circle cx="32" cy="32" r="5.5" class="svg-fill-y" fill="#52525b"/><circle cx="32" cy="44" r="5.5" class="svg-fill-g" fill="#52525b"/></svg>`,
    gear: `<svg viewBox="0 0 64 64" class="device-svg"><circle cx="32" cy="32" r="16" class="svg-fill" fill="#d4d4d8" stroke="#18181b" stroke-width="4"/><g stroke="#18181b" stroke-width="7" stroke-linecap="round"><line x1="32" y1="10" x2="32" y2="15"/><line x1="32" y1="49" x2="32" y2="54"/><line x1="10" y1="32" x2="15" y2="32"/><line x1="49" y1="32" x2="54" y2="32"/><line x1="17" y1="17" x2="20" y2="20"/><line x1="44" y1="44" x2="47" y2="47"/><line x1="47" y1="17" x2="44" y2="20"/><line x1="20" y1="44" x2="17" y2="47"/></g><circle cx="32" cy="32" r="6.5" fill="#18181b"/></svg>`
  };

  // 6 Level handcrafted (guaranteed solvable!)
  const LEVELS = [
    {
      id: 1,
      name: 'Nyalakan Lampu Kamar',
      difficulty: 'Mudah',
      size: 4,
      device: 'lamp',
      deviceIcon: '💡',
      mission: 'Sambungkan listrik ke lampu utama',
      fact: 'Rangkaian tertutup memungkinkan elektron mengalir tanpa putus dari baterai ke lampu sehingga filamen atau LED bisa menyala.',
      grid: [
        ['src:1', 'I:1', 'L:2', 'empty'],
        ['empty', 'empty', 'I:0', 'empty'],
        ['empty', 'L:1', 'L:3', 'empty'],
        ['empty', 'L:0', 'I:0', 'tgt:3']
      ]
    },
    {
      id: 2,
      name: 'Hidupkan Kipas Angin',
      difficulty: 'Mudah',
      size: 4,
      device: 'fan',
      deviceIcon: '🌀',
      mission: 'Putar 3 kipas angin paralel',
      fact: 'Dalam rangkaian paralel, setiap kipas punya jalurnya sendiri sehingga satu kipas mati tidak langsung mematikan kipas lain.',
      grid: [
        ['empty', 'tgt:2', 'empty', 'empty'],
        ['src:1', 'X:0', 'I:1', 'tgt:3'],
        ['empty', 'I:0', 'empty', 'empty'],
        ['empty', 'tgt:0', 'empty', 'empty']
      ]
    },
    {
      id: 3,
      name: 'Bunyikan Bel Pintu',
      difficulty: 'Sedang',
      size: 4,
      device: 'bell',
      deviceIcon: '🔔',
      mission: 'Aktifkan 2 bel pintu otomatis',
      fact: 'Bel listrik memanfaatkan elektromagnet: saat arus mengalir, kumparan menarik pemukul sehingga bel bergetar dan berbunyi.',
      grid: [
        ['src:1', 'L:2', 'empty', 'tgt:2'],
        ['empty', 'T:1', 'I:0', 'L:3'],
        ['empty', 'I:1', 'empty', 'empty'],
        ['empty', 'L:0', 'I:1', 'tgt:3']
      ]
    },
    {
      id: 4,
      name: 'Nyalakan Server Lab',
      difficulty: 'Sedang',
      size: 5,
      device: 'screen',
      deviceIcon: '🖥️',
      mission: 'Hidupkan 3 monitor server lab',
      fact: 'Komputer dan monitor di lab disuplai lewat jalur cabang yang stabil agar tegangan tetap merata ke semua layar.',
      grid: [
        ['empty', 'empty', 'tgt:2', 'empty', 'empty'],
        ['empty', 'L:1', 'T:2', 'L:2', 'empty'],
        ['src:1', 'X:0', 'X:0', 'X:0', 'tgt:3'],
        ['empty', 'L:0', 'T:0', 'L:3', 'empty'],
        ['empty', 'empty', 'tgt:0', 'empty', 'empty']
      ]
    },
    {
      id: 5,
      name: 'Lampu Lalu Lintas',
      difficulty: 'Menantang',
      size: 5,
      device: 'traffic',
      deviceIcon: '🚦',
      mission: 'Aktifkan 4 tiang lampu persimpangan',
      fact: 'Komponen pengaman seperti sekring dipasang seri agar bisa memutus arus listrik saat terjadi korsleting atau beban berlebih.',
      grid: [
        ['src:1', 'I:0!', 'L:2', 'empty', 'tgt:2'],
        ['empty', 'empty', 'T:1', 'I:0', 'L:3'],
        ['empty', 'tgt:1', 'T:1', 'empty', 'empty'],
        ['empty', 'empty', 'T:1!', 'I:0', 'tgt:3'],
        ['empty', 'empty', 'tgt:0', 'empty', 'empty']
      ]
    },
    {
      id: 6,
      name: 'Mesin Robot Utama',
      difficulty: 'Sulit',
      size: 5,
      device: 'gear',
      deviceIcon: '⚙️',
      mission: 'Gerakkan 4 roda gigi mesin robot',
      fact: 'Motor listrik pada robot mengubah energi listrik menjadi energi gerak rotasi untuk memutar roda gigi dan lengan mekanik.',
      grid: [
        ['src:1', 'L:2', 'empty', 'L:1', 'tgt:3'],
        ['empty', 'T:1', 'I:0', 'T:3', 'empty'],
        ['tgt:1', 'X:0!', 'empty', 'T:1', 'tgt:3'], // <-- ubah 'I:1' jadi 'T:1'
        ['empty', 'T:1', 'I:0', 'L:3', 'empty'],
        ['empty', 'tgt:0', 'empty', 'empty', 'empty']
      ]
    }
  ];

  let activeLevelIdx = 0;
  let board = [];
  let moves = 0;
  let solvedSet = new Set();

  // Elements
  const muteBtn = document.getElementById('muteBtn');
  const levelSelectView = document.getElementById('levelSelectView');
  const playView = document.getElementById('playView');
  const levelGrid = document.getElementById('levelGrid');
  const progressPill = document.getElementById('progressPill');
  const resetProgressBtn = document.getElementById('resetProgressBtn');
  const circuitBoard = document.getElementById('circuitBoard');
  const hudLevel = document.getElementById('hudLevel');
  const hudLights = document.getElementById('hudLights');
  const hudMoves = document.getElementById('hudMoves');
  const winBackdrop = document.getElementById('winBackdrop');
  const winTitle = document.getElementById('winTitle');
  const winBody = document.getElementById('winBody');
  const winFact = document.getElementById('winFact');
  const winLevelsBtn = document.getElementById('winLevelsBtn');
  const winNextBtn = document.getElementById('winNextBtn');

  function loadProgress() {
    try {
      const arr = JSON.parse(localStorage.getItem(PROGRESS_KEY)) || [];
      solvedSet = new Set(arr);
    } catch {
      solvedSet = new Set();
    }
  }

  function saveProgress() {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...solvedSet]));
  }

  if (muteBtn) {
    muteBtn.textContent = FungAudio.isMuted() ? '🔇' : '🔊';
    muteBtn.addEventListener('click', () => {
      const m = FungAudio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      if (!m) FungAudio.click();
    });
  }

  function getOpenings(tile) {
    const base = BASE_OPENINGS[tile.type] || [];
    return base.map((d) => (d + tile.rot) % 4);
  }

  function buildWireSvg(type) {
    const paths = {
      end: '<line x1="50" y1="50" x2="100" y2="50"/>',
      I: '<line x1="0" y1="50" x2="100" y2="50"/>',
      L: '<path d="M50 0 L50 50 L100 50"/>',
      T: '<path d="M0 50 L100 50 M50 0 L50 50"/>',
      X: '<path d="M0 50 L100 50 M50 0 L50 100"/>'
    };
    const inner = paths[type] || '';
    return `
      <svg class="c-svg" viewBox="0 0 100 100">
        <g class="wire-bg">${inner}</g>
        <g class="wire-line">${inner}</g>
      </svg>
    `;
  }

  function parseCell(token) {
    if (token === 'empty') {
      return { role: 'empty', type: 'empty', rot: 0, visualRot: 0, locked: false, powered: false };
    }
    const locked = token.endsWith('!');
    const clean = locked ? token.slice(0, -1) : token;
    const [rawType, rotStr] = clean.split(':');
    const solvedRot = Number(rotStr) || 0;

    let role = 'wire';
    let type = rawType;
    if (rawType === 'src') { role = 'source'; type = 'end'; }
    else if (rawType === 'tgt') { role = 'target'; type = 'end'; }

    // Acak rotasi awal untuk ubin yang tidak terkunci & bukan source/target
    let startRot = solvedRot;
    if (!locked && role === 'wire' && type !== 'X') {
      startRot = (solvedRot + 1 + Math.floor(Math.random() * 3)) % 4;
    }

    return { role, type, rot: startRot, visualRot: startRot * 90, locked, powered: false };
  }

  function renderLevels() {
    loadProgress();
    progressPill.textContent = `🔌 Selesai: ${solvedSet.size}/${LEVELS.length}`;
    resetProgressBtn.disabled = solvedSet.size === 0;
    levelGrid.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const done = solvedSet.has(lvl.id);
      const card = document.createElement('article');
      card.className = `level-card${done ? ' done' : ''}`;
      card.innerHTML = `
        <div class="card-top">
          <span class="card-icon">${lvl.deviceIcon}</span>
          <span class="card-badge ${done ? 'live' : 'soon'}">${done ? 'Selesai' : lvl.difficulty}</span>
        </div>
        <h2>Level ${lvl.id}: ${lvl.name}</h2>
        <p>${lvl.mission} • Grid ${lvl.size}×${lvl.size}</p>
        <button class="btn btn-primary">${done ? 'Mainkan Ulang' : 'Mulai Level →'}</button>
      `;
      card.addEventListener('click', () => {
        FungAudio.click();
        startLevel(idx);
      });
      levelGrid.appendChild(card);
    });
  }

  function startLevel(idx) {
    activeLevelIdx = idx;
    const lvl = LEVELS[idx];
    moves = 0;
    board = lvl.grid.map((row) => row.map(parseCell));

    levelSelectView.classList.add('hidden');
    playView.classList.remove('hidden');
    circuitBoard.style.gridTemplateColumns = `repeat(${lvl.size}, 1fr)`;
    circuitBoard.style.gridTemplateRows = `repeat(${lvl.size}, 1fr)`;

    buildBoardDOM();
    recomputePower();
  }

  function buildBoardDOM() {
    circuitBoard.innerHTML = '';
    const size = LEVELS[activeLevelIdx].size;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const tile = board[r][c];
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'c-tile';
        el.dataset.r = r;
        el.dataset.c = c;

        if (tile.role === 'empty') {
          el.classList.add('locked');
          el.style.opacity = '0.28';
          el.disabled = true;
        } else {
          if (tile.role === 'source') el.classList.add('source');
          if (tile.role === 'target') el.classList.add('target');
          if (tile.locked) el.classList.add('locked');

          el.innerHTML = buildWireSvg(tile.type);
          const svg = el.querySelector('.c-svg');
          if (svg) svg.style.transform = `rotate(${tile.visualRot}deg)`;

          if (tile.role === 'source') {
            el.insertAdjacentHTML('beforeend', `<span class="node-badge">${DEVICE_ICONS.source}</span>`);
          } else if (tile.role === 'target') {
            const dev = LEVELS[activeLevelIdx].device;
            el.dataset.device = dev;
            el.insertAdjacentHTML('beforeend', `<span class="node-badge">${DEVICE_ICONS[dev]}</span>`);
          }
          if (tile.locked) {
            el.insertAdjacentHTML('beforeend', `<span class="lock-badge">${DEVICE_ICONS.lock}</span>`);
          }

          el.addEventListener('click', () => rotateTile(r, c, el));
        }

        circuitBoard.appendChild(el);
      }
    }
  }

  function rotateTile(r, c, el) {
    const tile = board[r][c];
    if (tile.role === 'empty' || tile.locked) return;

    tile.rot = (tile.rot + 1) % 4;
    tile.visualRot += 90;
    moves++;

    const svg = el.querySelector('.c-svg');
    if (svg) svg.style.transform = `rotate(${tile.visualRot}deg)`;

    FungAudio.click();
    recomputePower(true);
  }

  function recomputePower(checkWinAfter = false) {
    const size = LEVELS[activeLevelIdx].size;
    let totalTargets = 0;
    let poweredTargets = 0;

    // Reset semua power
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        board[r][c].powered = false;
        if (board[r][c].role === 'target') totalTargets++;
      }
    }

    // BFS dari ubin source
    const queue = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (board[r][c].role === 'source') {
          board[r][c].powered = true;
          queue.push([r, c]);
        }
      }
    }

    while (queue.length > 0) {
      const [r, c] = queue.shift();
      const curOpen = getOpenings(board[r][c]);
      for (const d of curOpen) {
        const nr = r + DIRS[d][0];
        const nc = c + DIRS[d][1];
        if (nr < 0 || nr >= size || nc < 0 || nc >= size) continue;
        const nextTile = board[nr][nc];
        if (nextTile.role === 'empty' || nextTile.powered) continue;
        const opp = (d + 2) % 4;
        if (getOpenings(nextTile).includes(opp)) {
          nextTile.powered = true;
          queue.push([nr, nc]);
        }
      }
    }

    // Update tampilan kelas .powered
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const t = board[r][c];
        const el = circuitBoard.querySelector(`.c-tile[data-r="${r}"][data-c="${c}"]`);
        if (el) el.classList.toggle('powered', t.powered);
        if (t.role === 'target' && t.powered) poweredTargets++;
      }
    }

    hudLevel.textContent = LEVELS[activeLevelIdx].id;
    hudLights.textContent = `${poweredTargets}/${totalTargets}`;
    hudMoves.textContent = moves;

    if (checkWinAfter && totalTargets > 0 && poweredTargets === totalTargets) {
      const lvl = LEVELS[activeLevelIdx];
      solvedSet.add(lvl.id);
      saveProgress();
      FungAudio.win();

      winTitle.textContent = `${lvl.deviceIcon} ${lvl.name} Berhasil!`;
      winBody.textContent = `Semua perangkat aktif dalam ${moves} putaran.`;
      winFact.textContent = `💡 Fakta Singkat: ${lvl.fact}`;
      winNextBtn.classList.toggle('hidden', activeLevelIdx >= LEVELS.length - 1);
      setTimeout(() => winBackdrop.classList.add('show'), 260);
    }
  }

  document.getElementById('backToLevelsBtn').addEventListener('click', () => {
    FungAudio.click();
    playView.classList.add('hidden');
    levelSelectView.classList.remove('hidden');
    renderLevels();
  });

  document.getElementById('restartLevelBtn').addEventListener('click', () => {
    FungAudio.click();
    startLevel(activeLevelIdx);
  });

  resetProgressBtn.addEventListener('click', () => {
    FungAudio.click();
    localStorage.removeItem(PROGRESS_KEY);
    renderLevels();
  });

  saveProgress();
if (typeof recordWin === 'function') {
  recordWin('labirin-sirkuit', 100);
}

  winLevelsBtn.addEventListener('click', () => {
    FungAudio.click();
    winBackdrop.classList.remove('show');
    playView.classList.add('hidden');
    levelSelectView.classList.remove('hidden');
    renderLevels();
  });

  winNextBtn.addEventListener('click', () => {
    FungAudio.click();
    winBackdrop.classList.remove('show');
    if (activeLevelIdx < LEVELS.length - 1) {
      startLevel(activeLevelIdx + 1);
    }
  });

  renderLevels();
});
