document.addEventListener('DOMContentLoaded', () => {
  const CLASSIC_LADDERS = { 4: 25, 13: 46, 33: 49, 42: 63, 50: 69, 62: 81, 74: 92 };
  const CLASSIC_SNAKES = { 27: 5, 40: 3, 43: 18, 54: 31, 66: 45, 76: 58, 89: 53, 99: 41 };
  const CLASSIC_TWISTS = [8, 17, 29, 38, 57, 71, 84, 94];

  let LADDERS = { ...CLASSIC_LADDERS };
  let SNAKES = { ...CLASSIC_SNAKES };
  let TWISTS = [...CLASSIC_TWISTS];
  let boardMode = 'classic';

  const LB_KEY = 'fung_ulartangga_leaderboard_v1';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const SNAKE_PALETTES = [
    { body: '#16a34a', stripe: '#4ade80', head: '#15803d' },
    { body: '#dc2626', stripe: '#fca5a5', head: '#991b1b' },
    { body: '#9333ea', stripe: '#d8b4fe', head: '#6b21a8' },
    { body: '#ea580c', stripe: '#fdba74', head: '#9a3412' }
  ];

  const DICE_PIPS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  const TOKEN_OFFSETS = {
    2: [[-1.8, 0], [1.8, 0]],
    3: [[-1.9, -1.3], [1.9, -1.3], [0, 1.7]],
    4: [[-1.9, -1.6], [1.9, -1.6], [-1.9, 1.6], [1.9, 1.6]]
  };

  let mode = 'bot';
  let category = 'all';
  let current = 0;
  let busy = false;
  let timerId = null;
  let questionDeck = [];
  let players = [];

  // Elements
  const muteBtn = document.getElementById('muteBtn');
  const setupView = document.getElementById('setupView');
  const gameView = document.getElementById('gameView');
  const nameInputsEl = document.getElementById('nameInputs');
  const leaderboardList = document.getElementById('leaderboardList');
  const resetLbBtn = document.getElementById('resetLbBtn');
  const boardEl = document.getElementById('board');
  const svgEl = document.getElementById('boardSvg');
  const tokensLayer = document.getElementById('tokensLayer');
  const playersRow = document.getElementById('playersRow');
  const diceEl = document.getElementById('diceEl');
  const rollBtn = document.getElementById('rollBtn');
  const turnLabel = document.getElementById('turnLabel');
  const logBox = document.getElementById('logBox');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalOptions = document.getElementById('modalOptions');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const timerTrack = document.getElementById('timerTrack');
  const timerBar = document.getElementById('timerBar');

  // ===== Leaderboard Lokal (localStorage) =====
  function loadLeaderboard() {
    try {
      return JSON.parse(localStorage.getItem(LB_KEY)) || {};
    } catch {
      return {};
    }
  }

  function saveWinToLeaderboard(winnerName) {
    const lb = loadLeaderboard();
    lb[winnerName] = (lb[winnerName] || 0) + 1;
    localStorage.setItem(LB_KEY, JSON.stringify(lb));
    renderLeaderboard();
  }

  function renderLeaderboard() {
    const lb = loadLeaderboard();
    const sorted = Object.entries(lb)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    leaderboardList.innerHTML = '';
    if (sorted.length === 0) {
      leaderboardList.innerHTML = '<div class="lb-empty">Belum ada juara tercatat. Mainkan satu ronde!</div>';
      return;
    }

    sorted.forEach(([name, wins], idx) => {
      const row = document.createElement('div');
      row.className = `lb-row${idx === 0 ? ' top1' : ''}`;
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
      const left = document.createElement('span');
      left.innerHTML = `<span class="lb-rank">${medal}</span>`;
      left.append(document.createTextNode(name));

      const right = document.createElement('span');
      right.className = 'lb-wins';
      right.textContent = `${wins}× menang`;

      row.appendChild(left);
      row.appendChild(right);
      leaderboardList.appendChild(row);
    });
  }

  resetLbBtn.addEventListener('click', () => {
    FungAudio.click();
    localStorage.removeItem(LB_KEY);
    renderLeaderboard();
  });

  // ===== Setup Pemain =====
  function getPlayerCount() {
    if (mode === '3p') return 3;
    if (mode === '4p') return 4;
    return 2;
  }

  function renderNameInputs() {
    const count = getPlayerCount();
    const prevValues = [...nameInputsEl.querySelectorAll('input')].map((el) => el.value);
    nameInputsEl.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const isBotSlot = mode === 'bot' && i === 1;
      const wrap = document.createElement('div');
      wrap.className = 'name-input-wrap';

      const dot = document.createElement('span');
      dot.className = `dot p${i + 1}`;
      wrap.appendChild(dot);

      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 14;
      input.dataset.index = i;
      input.placeholder = isBotSlot ? 'Bot Pintar' : `Pemain ${i + 1}`;
      input.value = isBotSlot ? 'Bot Pintar' : (prevValues[i] && prevValues[i] !== 'Bot Pintar' ? prevValues[i] : '');
      wrap.appendChild(input);

      nameInputsEl.appendChild(wrap);
    }
  }

  function createPlayer(name, isBot, colorIdx) {
    return {
      name,
      pos: 1,
      shields: 0,
      isBot,
      colorClass: `p${colorIdx + 1}`,
      stats: {
        rolls: 0,
        quizCorrect: 0,
        quizTotal: 0,
        ladders: 0,
        snakes: 0,
        twists: 0
      }
    };
  }

  function renderPlayerPanelsAndTokens() {
    playersRow.innerHTML = '';
    tokensLayer.innerHTML = '';

    players.forEach((p, i) => {
      const box = document.createElement('div');
      box.className = `player-box${i === current ? ' turn' : ''}`;
      box.id = `pBox${i}`;
      box.innerHTML = `
        <div class="player-name"><span class="dot ${p.colorClass}"></span> <span id="pName${i}"></span></div>
        <div class="player-stats">
          <span>Kotak: <strong id="pPos${i}">1</strong></span>
          <span id="pShield${i}">🛡️ 0</span>
        </div>
      `;
      box.querySelector(`#pName${i}`).textContent = p.name;
      playersRow.appendChild(box);

      const tok = document.createElement('div');
      tok.className = `token ${p.colorClass}`;
      tok.id = `token${i}`;
      tok.textContent = String(i + 1);
      tokensLayer.appendChild(tok);
    });
  }

  function renderDiceFace(value) {
    const active = DICE_PIPS[value] || [];
    let html = '<div class="dice-grid">';
    for (let i = 0; i < 9; i++) {
      html += `<span class="pip ${active.includes(i) ? 'show' : ''}"></span>`;
    }
    html += '</div>';
    diceEl.innerHTML = html;
  }

  function getOffsetFor(pIdx) {
    const set = TOKEN_OFFSETS[players.length] || TOKEN_OFFSETS[2];
    return set[pIdx] || [0, 0];
  }

  // Inisialisasi awal
  renderNameInputs();
  renderDiceFace(1);
  renderLeaderboard();

  muteBtn.textContent = FungAudio.isMuted() ? '🔇' : '🔊';
  muteBtn.addEventListener('click', () => {
    const m = FungAudio.toggleMute();
    muteBtn.textContent = m ? '🔇' : '🔊';
    if (!m) FungAudio.click();
  });

  // Mode & Jumlah Pemain (KHUSUS tombol yang punya data-mode)
  document.querySelectorAll('.seg-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      FungAudio.click();
      document.querySelectorAll('.seg-btn[data-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      renderNameInputs();
    });
  });

  // Tata Letak Papan (KHUSUS tombol yang punya data-board)
  document.querySelectorAll('.seg-btn[data-board]').forEach((btn) => {
    btn.addEventListener('click', () => {
      FungAudio.click();
      document.querySelectorAll('.seg-btn[data-board]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      boardMode = btn.dataset.board;
    });
  });

  document.getElementById('startGameBtn').addEventListener('click', () => {
    FungAudio.click();
    category = document.getElementById('categorySelect').value;

    const inputs = [...nameInputsEl.querySelectorAll('input')];
    players = inputs.map((input, i) => {
      const isBot = mode === 'bot' && i === 1;
      const raw = input.value.trim();
      const fallback = isBot ? 'Bot Pintar' : `Pemain ${i + 1}`;
      return createPlayer(raw || fallback, isBot, i);
    });

    current = 0;
    busy = false;
    logBox.innerHTML = '';
    renderDiceFace(1);
    setupView.classList.add('hidden');
    gameView.classList.remove('hidden');
    buildQuestionDeck();
    if (boardMode === 'random') {
      generateRandomBoard();
    } else {
      LADDERS = { ...CLASSIC_LADDERS };
      SNAKES = { ...CLASSIC_SNAKES };
      TWISTS = [...CLASSIC_TWISTS];
    }
    buildBoard();
    drawOverlay();
    renderPlayerPanelsAndTokens();
    updateUI();
    addLog(
      boardMode === 'random'
        ? `Papan acak dibuat! (${players.length} pemain) Kotak 100 harus pas.`
        : `Permainan ${players.length} pemain dimulai! Kotak 100 harus pas.`
    );
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    FungAudio.click();
    clearInterval(timerId);
    clearConfetti();
    gameView.classList.add('hidden');
    setupView.classList.remove('hidden');
    renderLeaderboard();
  });

  rollBtn.addEventListener('click', () => {
    if (!busy && !players[current].isBot) takeTurn();
  });

  // Shortcut Keyboard: Spasi untuk lempar dadu
  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'SELECT' || activeTag === 'TEXTAREA') return;
    if (gameView.classList.contains('hidden')) return;
    if (modalBackdrop.classList.contains('show')) return;
    if (!busy && players[current] && !players[current].isBot) {
      e.preventDefault();
      takeTurn();
    }
  });
  // Mode pemain (ganti selector lama menjadi [data-mode])
  document.querySelectorAll('.seg-btn[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      FungAudio.click();
      document.querySelectorAll('.seg-btn[data-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      renderNameInputs();
    });
  });

  // Mode papan (Klasik / Acak)
  document.querySelectorAll('.seg-btn[data-board]').forEach((btn) => {
    btn.addEventListener('click', () => {
      FungAudio.click();
      document.querySelectorAll('.seg-btn[data-board]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      boardMode = btn.dataset.board;
    });
  });

  function cellCoords(num) {
    const idx = num - 1;
    const rowFromBottom = Math.floor(idx / 10);
    const colInRow = idx % 10;
    const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
    const row = 9 - rowFromBottom;
    return { row, col, x: (col + 0.5) * 100, y: (row + 0.5) * 100 };
  }

  function buildBoard() {
    boardEl.innerHTML = '';
    for (let r = 0; r < 10; r++) {
      for (let c = 0; c < 10; c++) {
        const rowFromBottom = 9 - r;
        const colInRow = rowFromBottom % 2 === 0 ? c : 9 - c;
        const num = rowFromBottom * 10 + colInRow + 1;
        const cell = document.createElement('div');
        cell.className = 'cell';
        if (num === 100) cell.classList.add('goal');
        if (TWISTS.includes(num)) cell.classList.add('twist-cell');

        const numSpan = document.createElement('span');
        numSpan.className = 'cell-num';
        numSpan.textContent = num;
        cell.appendChild(numSpan);

        if (num === 100) cell.append('🏆');
        else if (TWISTS.includes(num)) cell.append('✨');
        boardEl.appendChild(cell);
      }
    }
  }

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  function drawLadder(from, to) {
    const a = cellCoords(Number(from));
    const b = cellCoords(Number(to));
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const nx = (-dy / len) * 18;
    const ny = (dx / len) * 18;

    const g = createSvgEl('g', { class: 'ladder-group' });

    [1, -1].forEach((side) => {
      g.appendChild(createSvgEl('line', {
        x1: a.x + nx * side, y1: a.y + ny * side,
        x2: b.x + nx * side, y2: b.y + ny * side,
        stroke: '#78350f', 'stroke-width': 12, 'stroke-linecap': 'round'
      }));
      g.appendChild(createSvgEl('line', {
        x1: a.x + nx * side, y1: a.y + ny * side,
        x2: b.x + nx * side, y2: b.y + ny * side,
        stroke: '#d97706', 'stroke-width': 6, 'stroke-linecap': 'round'
      }));
    });

    const steps = Math.max(4, Math.floor(len / 46));
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const cx = a.x + dx * t;
      const cy = a.y + dy * t;
      g.appendChild(createSvgEl('line', {
        x1: cx - nx * 0.9, y1: cy - ny * 0.9,
        x2: cx + nx * 0.9, y2: cy + ny * 0.9,
        stroke: '#92400e', 'stroke-width': 9, 'stroke-linecap': 'round'
      }));
      g.appendChild(createSvgEl('line', {
        x1: cx - nx * 0.9, y1: cy - ny * 0.9,
        x2: cx + nx * 0.9, y2: cy + ny * 0.9,
        stroke: '#fbbf24', 'stroke-width': 4, 'stroke-linecap': 'round'
      }));
    }

    svgEl.appendChild(g);
  }

  function buildSnakePathD(a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const nx = -dy / len;
    const ny = dx / len;
    const amp = 42;
    const c1x = a.x + dx * 0.25 + nx * amp;
    const c1y = a.y + dy * 0.25 + ny * amp;
    const midx = a.x + dx * 0.5;
    const midy = a.y + dy * 0.5;
    const c2x = a.x + dx * 0.75 - nx * amp;
    const c2y = a.y + dy * 0.75 - ny * amp;
    return `M ${a.x} ${a.y} Q ${c1x} ${c1y}, ${midx} ${midy} Q ${c2x} ${c2y}, ${b.x} ${b.y}`;
  }

  function drawSnake(from, to, idx) {
    const a = cellCoords(Number(from));
    const b = cellCoords(Number(to));
    const pal = SNAKE_PALETTES[idx % SNAKE_PALETTES.length];
    const d = buildSnakePathD(a, b);
    const pathId = `snake-path-${from}-${to}`;

    const g = createSvgEl('g', { class: 'snake-group' });

    g.appendChild(createSvgEl('path', {
      id: pathId, d, fill: 'none', stroke: '#0f172a',
      'stroke-width': 24, 'stroke-linecap': 'round'
    }));
    g.appendChild(createSvgEl('path', {
      d, fill: 'none', stroke: pal.body,
      'stroke-width': 18, 'stroke-linecap': 'round'
    }));
    g.appendChild(createSvgEl('path', {
      d, fill: 'none', stroke: pal.stripe,
      'stroke-width': 10, 'stroke-linecap': 'round',
      'stroke-dasharray': '10 22'
    }));

    const angle = Math.atan2(b.y - a.y, b.x - a.x) * (180 / Math.PI) + 180;
    const headG = createSvgEl('g', {
      transform: `translate(${a.x}, ${a.y}) rotate(${angle})`
    });

    headG.appendChild(createSvgEl('path', {
      d: 'M 14 0 L 28 0 L 34 -5 M 28 0 L 34 5',
      stroke: '#f43f5e', 'stroke-width': 3.5, fill: 'none',
      'stroke-linecap': 'round', class: 'snake-tongue'
    }));
    headG.appendChild(createSvgEl('ellipse', {
      cx: 2, cy: 0, rx: 17, ry: 13, fill: pal.head, stroke: '#0f172a', 'stroke-width': 2.5
    }));
    [-5.5, 5.5].forEach((ey) => {
      headG.appendChild(createSvgEl('circle', { cx: 6, cy: ey, r: 4, fill: '#fff' }));
      headG.appendChild(createSvgEl('circle', { cx: 7.5, cy: ey, r: 2, fill: '#0f172a' }));
    });

    g.appendChild(headG);
    svgEl.appendChild(g);
  }

  function drawOverlay() {
    svgEl.innerHTML = '';
    Object.entries(LADDERS).forEach(([from, to]) => drawLadder(from, to));
    Object.entries(SNAKES).forEach(([from, to], idx) => drawSnake(from, to, idx));
  }

  function updateUI() {
    players.forEach((p, i) => {
      document.getElementById(`pPos${i}`).textContent = p.pos;
      document.getElementById(`pShield${i}`).textContent = `🛡️ ${p.shields}`;
      document.getElementById(`pBox${i}`).classList.toggle('turn', i === current);

      const tok = document.getElementById(`token${i}`);
      const c = cellCoords(p.pos);
      const [ox, oy] = getOffsetFor(i);
      tok.style.left = `calc(${(c.col + 0.5) * 10}% + ${ox}%)`;
      tok.style.top = `calc(${(c.row + 0.5) * 10}% + ${oy}%)`;
    });
    turnLabel.textContent = players[current].name;
    rollBtn.disabled = busy || players[current].isBot;
  }

  function addLog(msg) {
    const div = document.createElement('div');
    div.className = 'log-item';
    div.textContent = msg;
    logBox.prepend(div);
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  function clearConfetti() {
    document.querySelectorAll('.confetti-layer').forEach((el) => el.remove());
  }

  function launchConfetti() {
    clearConfetti();
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    const colors = ['#fde047', '#ff5c35', '#38bdf8', '#4ade80', '#f472b6', '#a78bfa'];

    for (let i = 0; i < 65; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      layer.appendChild(piece);
    }

    document.body.appendChild(layer);
    setTimeout(clearConfetti, 4500);
  }

  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function buildQuestionDeck() {
    const pool =
      category === 'all'
        ? Object.values(FungQuestions).flat()
        : FungQuestions[category] || FungQuestions.umum;
    questionDeck = shuffleArray(pool);
  }

  function getQuestion() {
    if (questionDeck.length === 0) buildQuestionDeck();
    return questionDeck.pop();
  }

  function cleanupModalExtras() {
    modalBackdrop.querySelectorAll('.quiz-feedback, .stats-grid').forEach((el) => el.remove());
  }

  function showModal(title, body, options = [], withTimer = false) {
    return new Promise((resolve) => {
      clearInterval(timerId);
      cleanupModalExtras();

      modalTitle.textContent = title;
      modalBody.textContent = body;
      modalOptions.innerHTML = '';
      modalCloseBtn.textContent = 'Lanjut';
      modalCloseBtn.classList.toggle('hidden', options.length > 0);
      timerTrack.classList.toggle('hidden', !withTimer);
      modalBackdrop.classList.add('show');

      let resolved = false;
      const done = (val) => {
        if (resolved) return;
        resolved = true;
        clearInterval(timerId);
        modalBackdrop.classList.remove('show');
        resolve(val);
      };

      if (options.length > 0) {
        options.forEach((opt, idx) => {
          const b = document.createElement('button');
          b.className = 'option-btn';
          b.textContent = opt;
          b.addEventListener('click', () => done(idx));
          modalOptions.appendChild(b);
        });
      } else {
        modalCloseBtn.onclick = () => done(null);
      }

      if (withTimer) {
        let left = 12;
        timerBar.style.width = '100%';
        timerId = setInterval(() => {
          left--;
          timerBar.style.width = `${(left / 12) * 100}%`;
          if (left <= 0) done(-1);
        }, 1000);
      }
    });
  }

  function showWinModal(winner) {
    return new Promise((resolve) => {
      clearInterval(timerId);
      cleanupModalExtras();

      modalTitle.textContent = `🏆 ${winner.name} Menang!`;
      modalBody.textContent = `${winner.name} mencapai tepat kotak 100! Rekor sudah tersimpan di Papan Juara Lokal.`;
      modalOptions.innerHTML = '';
      timerTrack.classList.add('hidden');

      const statsGrid = document.createElement('div');
      statsGrid.className = 'stats-grid';
      players.forEach((p) => {
        const card = document.createElement('div');
        card.className = 'stat-card';
        const title = document.createElement('h4');
        title.textContent = p.name;
        const ul = document.createElement('ul');
        ul.innerHTML = `
          <li>🎲 Lemparan: <strong>${p.stats.rolls}</strong></li>
          <li>✅ Kuis Benar: <strong>${p.stats.quizCorrect}/${p.stats.quizTotal}</strong></li>
          <li>🪜 Tangga: <strong>${p.stats.ladders}</strong></li>
          <li>🐍 Ular: <strong>${p.stats.snakes}</strong></li>
          <li>✨ Twist: <strong>${p.stats.twists}</strong></li>
        `;
        card.appendChild(title);
        card.appendChild(ul);
        statsGrid.appendChild(card);
      });
      modalOptions.after(statsGrid);

      modalCloseBtn.textContent = 'Main Lagi 🔄';
      modalCloseBtn.classList.remove('hidden');
      modalBackdrop.classList.add('show');

      modalCloseBtn.onclick = () => {
        cleanupModalExtras();
        modalCloseBtn.textContent = 'Lanjut';
        modalBackdrop.classList.remove('show');
        clearConfetti();
        gameView.classList.add('hidden');
        setupView.classList.remove('hidden');
        renderLeaderboard();
        resolve();
      };
    });
  }

  function askQuizModal(q, playerName) {
    return new Promise((resolve) => {
      clearInterval(timerId);
      cleanupModalExtras();

      modalTitle.textContent = `🪜 Kuis untuk ${playerName}`;
      modalBody.textContent = q.q;
      modalOptions.innerHTML = '';
      modalCloseBtn.classList.add('hidden');
      timerTrack.classList.remove('hidden');
      modalBackdrop.classList.add('show');

      let answered = false;
      const optionButtons = q.o.map((opt, idx) => {
        const b = document.createElement('button');
        b.className = 'option-btn';
        b.textContent = opt;
        b.addEventListener('click', () => finishQuiz(idx));
        modalOptions.appendChild(b);
        return b;
      });

      function finishQuiz(selectedIdx) {
        if (answered) return;
        answered = true;
        clearInterval(timerId);

        const isCorrect = selectedIdx === q.a;
        optionButtons.forEach((btn, i) => {
          btn.disabled = true;
          if (i === q.a) btn.classList.add('correct');
          else if (i === selectedIdx) btn.classList.add('wrong');
        });

        if (isCorrect) FungAudio.correct();
        else FungAudio.wrong();

        const fb = document.createElement('div');
        fb.className = `quiz-feedback ${isCorrect ? 'ok' : 'bad'}`;
        const label =
          selectedIdx === -1
            ? '⏰ Waktu habis!'
            : isCorrect
              ? '✅ Jawaban benar! Naik tangga!'
              : '❌ Kurang tepat!';
        fb.innerHTML = `<strong>${label}</strong>${q.e}`;
        modalOptions.after(fb);

        modalCloseBtn.textContent = isCorrect ? 'Naik Tangga →' : 'Lanjut';
        modalCloseBtn.classList.remove('hidden');
        modalCloseBtn.onclick = () => {
          fb.remove();
          modalCloseBtn.textContent = 'Lanjut';
          modalBackdrop.classList.remove('show');
          resolve(isCorrect);
        };
      }

      let left = 12;
      timerBar.style.width = '100%';
      timerId = setInterval(() => {
        left--;
        timerBar.style.width = `${(left / 12) * 100}%`;
        if (left <= 0) finishQuiz(-1);
      }, 1000);
    });
  }

  async function moveToken(pIdx, target) {
    const p = players[pIdx];
    const dir = target > p.pos ? 1 : -1;
    const tok = document.getElementById(`token${pIdx}`);
    while (p.pos !== target) {
      p.pos += dir;
      FungAudio.step();
      tok.classList.remove('hopping');
      void tok.offsetWidth;
      tok.classList.add('hopping');
      updateUI();
      await wait(240);
    }
  }

  function animateAlong(pIdx, from, to, type) {
    return new Promise((resolve) => {
      const tok = document.getElementById(`token${pIdx}`);
      const p = players[pIdx];
      const [ox, oy] = getOffsetFor(pIdx);
      const duration = type === 'ladder' ? 850 : 950;
      const startTime = performance.now();

      tok.classList.add(type === 'ladder' ? 'climbing' : 'sliding');
      if (type === 'ladder') FungAudio.climb();
      else FungAudio.slide();

      const a = cellCoords(from);
      const b = cellCoords(to);
      const snakePath = type === 'snake' ? document.getElementById(`snake-path-${from}-${to}`) : null;
      const pathLen = snakePath ? snakePath.getTotalLength() : 0;

      function frame(now) {
        const t = Math.min(1, (now - startTime) / duration);
        const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        let x, y;
        if (snakePath) {
          const pt = snakePath.getPointAtLength(ease * pathLen);
          x = pt.x;
          y = pt.y;
        } else {
          x = a.x + (b.x - a.x) * ease;
          y = a.y + (b.y - a.y) * ease;
        }

        tok.style.left = `calc(${x / 10}% + ${ox}%)`;
        tok.style.top = `calc(${y / 10}% + ${oy}%)`;

        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          p.pos = to;
          tok.classList.remove('climbing', 'sliding');
          updateUI();
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateRandomBoard() {
    const used = new Set([1, 100]); // kotak start & finish wajib steril
    const newLadders = {};
    const newSnakes = {};
    const newTwists = [];

    // 7 Tangga (naik minimal 1 baris / 10 kotak, maksimal 45 kotak)
    let attempts = 0;
    while (Object.keys(newLadders).length < 7 && attempts < 400) {
      attempts++;
      const from = randomInt(3, 82);
      const fromRow = Math.floor((from - 1) / 10);
      const to = randomInt(from + 11, Math.min(96, from + 42));
      const toRow = Math.floor((to - 1) / 10);
      if (toRow > fromRow && !used.has(from) && !used.has(to)) {
        newLadders[from] = to;
        used.add(from);
        used.add(to);
      }
    }

    // 8 Ular (kepala minimal di kotak 18, ekor lebih rendah minimal 1 baris)
    attempts = 0;
    while (Object.keys(newSnakes).length < 8 && attempts < 400) {
      attempts++;
      const from = randomInt(18, 98);
      const fromRow = Math.floor((from - 1) / 10);
      const to = randomInt(Math.max(2, from - 45), from - 11);
      const toRow = Math.floor((to - 1) / 10);
      if (to >= 2 && toRow < fromRow && !used.has(from) && !used.has(to)) {
        newSnakes[from] = to;
        used.add(from);
        used.add(to);
      }
    }

    // 8 Kotak Twist
    attempts = 0;
    while (newTwists.length < 8 && attempts < 400) {
      attempts++;
      const cell = randomInt(5, 95);
      if (!used.has(cell)) {
        newTwists.push(cell);
        used.add(cell);
      }
    }

    LADDERS = newLadders;
    SNAKES = newSnakes;
    TWISTS = newTwists.sort((a, b) => a - b);
  }

  async function takeTurn() {
    busy = true;
    updateUI();
    const p = players[current];
    const roll = Math.floor(Math.random() * 6) + 1;
    p.stats.rolls++;

    FungAudio.dice();
    diceEl.classList.remove('rolling');
    void diceEl.offsetWidth;
    diceEl.classList.add('rolling');

    for (let i = 0; i < 4; i++) {
      renderDiceFace(Math.floor(Math.random() * 6) + 1);
      await wait(110);
    }
    renderDiceFace(roll);
    await wait(100);
    addLog(`${p.name} melempar dadu: ${roll}`);

    // Aturan pantul kotak 100
    const rawTarget = p.pos + roll;
    if (rawTarget > 100) {
      const overshoot = rawTarget - 100;
      const bounceBackTo = 100 - overshoot;
      await moveToken(current, 100);
      addLog(`↩️ Kelebihan ${overshoot}! ${p.name} memantul ke kotak ${bounceBackTo}.`);
      await moveToken(current, bounceBackTo);
    } else {
      await moveToken(current, rawTarget);
    }

    // Cek Tangga (Kuis + Pembahasan)
    if (LADDERS[p.pos]) {
      const from = p.pos;
      const dest = LADDERS[from];
      p.stats.quizTotal++;
      if (p.isBot) {
        const ok = Math.random() > 0.35;
        if (ok) {
          p.stats.quizCorrect++;
          p.stats.ladders++;
          addLog(`${p.name} menjawab benar & naik tangga ke ${dest}! 🪜`);
          await animateAlong(current, from, dest, 'ladder');
        } else {
          addLog(`${p.name} gagal menjawab kuis tangga.`);
        }
      } else {
        const q = getQuestion();
        const isCorrect = await askQuizModal(q, p.name);
        if (isCorrect) {
          p.stats.quizCorrect++;
          p.stats.ladders++;
          addLog(`${p.name} benar! Naik tangga ke ${dest}.`);
          await animateAlong(current, from, dest, 'ladder');
        } else {
          addLog(`${p.name} belum tepat, tetap di kotak ${p.pos}.`);
        }
      }
    }

    // Cek Ular (Shield / Slide)
    if (SNAKES[p.pos]) {
      const from = p.pos;
      const dest = SNAKES[from];
      p.stats.snakes++;
      if (p.shields > 0) {
        p.shields--;
        FungAudio.correct();
        addLog(`${p.name} memakai Perisai 🛡️ untuk menangkis ular!`);
      } else {
        FungAudio.wrong();
        addLog(`${p.name} digigit ular! Turun ke kotak ${dest}. 🐍`);
        await animateAlong(current, from, dest, 'snake');
      }
    }

    // Cek Twist
    if (TWISTS.includes(p.pos)) {
      p.stats.twists++;
      FungAudio.twist();
      const effect = Math.floor(Math.random() * 3);
      if (effect === 0) {
        p.shields++;
        addLog(`✨ Kotak Twist: ${p.name} dapat Perisai Anti-Ular! 🛡️`);
        if (!p.isBot) await showModal(`✨ Kotak Twist (${p.name})`, 'Kamu mendapatkan 1 Perisai Anti-Ular!');
      } else if (effect === 1) {
        const bonus = Math.min(100, p.pos + 3);
        addLog(`✨ Kotak Twist: ${p.name} melesat maju 3 kotak!`);
        if (!p.isBot) await showModal(`✨ Kotak Twist (${p.name})`, 'Angin kencang mendorongmu maju 3 kotak!');
        await moveToken(current, bonus);
      } else {
        const back = Math.max(1, p.pos - 2);
        addLog(`✨ Kotak Twist: ${p.name} terpeleset mundur 2 kotak!`);
        if (!p.isBot) await showModal(`✨ Kotak Twist (${p.name})`, 'Oops! Kamu terpeleset mundur 2 kotak.');
        await moveToken(current, back);
      }
    }

    // Cek Menang
    if (p.pos === 100) {
      FungAudio.win();
      launchConfetti();
      saveWinToLeaderboard(p.name);
      addLog(`🏆 ${p.name} MENANG!`);
      await showWinModal(p);
      busy = false;
      updateUI();
      return;
    }

    // Aturan klasik: dapat dadu 6 boleh lempar lagi
    if (roll === 6) {
      addLog(`🎲 Angka 6! ${p.name} boleh lempar dadu lagi.`);
      busy = false;
      updateUI();
      if (p.isBot) {
        await wait(700);
        takeTurn();
      }
      return;
    }

    current = (current + 1) % players.length;
    busy = false;
    updateUI();

    if (players[current].isBot) {
      await wait(700);
      takeTurn();
    }
  }
});