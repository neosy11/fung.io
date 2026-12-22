// js/ular-tangga.js
(() => {
  function initUlarTangga() {
    // Elemen DOM
    const boardGrid = document.getElementById('boardGrid');
    const boardOverlay = document.getElementById('boardOverlay');
    const pawnLayer = document.getElementById('pawnLayer');
    const boardModeLabel = document.getElementById('boardModeLabel');

    const turnSwatch = document.getElementById('turnSwatch');
    const turnName = document.getElementById('turnName');
    const turnPos = document.getElementById('turnPos');
    const diceFace = document.getElementById('diceFace');
    const rollBtn = document.getElementById('rollBtn');
    const statusMsg = document.getElementById('statusMsg');
    const playersList = document.getElementById('playersList');
    const gameLog = document.getElementById('gameLog');
    const localBestBox = document.getElementById('localBestBox');

    const btnSfx = document.getElementById('btnSfx');
    const sfxIconOn = document.getElementById('sfxIconOn');
    const sfxIconOff = document.getElementById('sfxIconOff');
    const btnRestart = document.getElementById('btnRestart');
    const btnOpenSetup = document.getElementById('btnOpenSetup');

    // Setup Modal
    const setupBackdrop = document.getElementById('setupBackdrop');
    const playerInputs = document.getElementById('playerInputs');
    const startGameBtn = document.getElementById('startGameBtn');

    // Quiz Modal
    const quizBackdrop = document.getElementById('quizBackdrop');
    const quizQuestion = document.getElementById('quizQuestion');
    const quizOptions = document.getElementById('quizOptions');
    const quizFeedback = document.getElementById('quizFeedback');
    const quizContinueBtn = document.getElementById('quizContinueBtn');

    // Win Modal
    const winBackdrop = document.getElementById('winBackdrop');
    const winTitle = document.getElementById('winTitle');
    const winScoreVal = document.getElementById('winScoreVal');
    const winStats = document.getElementById('winStats');
    const winSyncStatus = document.getElementById('winSyncStatus');
    const winPlayAgainBtn = document.getElementById('winPlayAgainBtn');
    const winSetupBtn = document.getElementById('winSetupBtn');

    const eventPop = document.getElementById('eventPop');
    const turnHint = document.getElementById('turnHint');
    const resumeBtn = document.getElementById('resumeBtn');
    const startLabel = startGameBtn;

    // Konstanta
    const SETUP_KEY = 'fung_ut_setup_v1';
    const BOT_NAMES = ['Bot Robi', 'Bot Sari', 'Bot Dino'];
    const BOT_ACCURACY = { easy: 0.35, normal: 0.6, hard: 0.85 };
    const PLAYER_COLORS = ['#ff5c35', '#3b82f6', '#10b981', '#f59e0b'];
    const LOCAL_LB_KEY = 'fung_ut_local_lb_v1';

    const CLASSIC_LADDERS = {
      4: 14,
      9: 31,
      20: 38,
      28: 84,
      40: 59,
      51: 67,
      63: 81,
      71: 91
    };

    const CLASSIC_SNAKES = {
      17: 7,
      54: 34,
      62: 19,
      64: 60,
      87: 24,
      93: 73,
      95: 75,
      99: 78
    };

    const TWIST_TILES = [12, 25, 36, 48, 56, 70, 82, 90];

    const PIP_PATTERNS = {
      1: [5],
      2: [1, 9],
      3: [1, 5, 9],
      4: [1, 3, 7, 9],
      5: [1, 3, 5, 7, 9],
      6: [1, 3, 4, 6, 7, 9]
    };

    const QUIZ_BANK = [
      {
        q: 'Berapa hasil dari 12 x 8 - 16?',
        opts: ['72', '80', '88', '96'],
        ans: 1,
        exp: '12 x 8 = 96, lalu 96 - 16 = 80.'
      },
      {
        q: 'Planet manakah yang paling dekat dengan Matahari?',
        opts: ['Venus', 'Mars', 'Merkurius', 'Bumi'],
        ans: 2,
        exp: 'Urutan dari Matahari dimulai dari Merkurius, Venus, Bumi, lalu Mars.'
      },
      {
        q: 'Jika 3x + 5 = 26, maka nilai x adalah...',
        opts: ['5', '6', '7', '8'],
        ans: 2,
        exp: '3x = 26 - 5 = 21, sehingga x = 21 / 3 = 7.'
      },
      {
        q: 'Bagian tumbuhan tempat utama terjadinya fotosintesis adalah...',
        opts: ['Akar', 'Batang', 'Daun', 'Bunga'],
        ans: 2,
        exp: 'Daun memiliki klorofil paling banyak untuk menyerap cahaya matahari.'
      },
      {
        q: 'Berapa jumlah sisi pada sebuah oktagon?',
        opts: ['6', '7', '8', '9'],
        ans: 2,
        exp: 'Awalan "okta" berarti delapan, sehingga oktagon memiliki 8 sisi.'
      },
      {
        q: 'Lanjutan pola bilangan 2, 6, 12, 20, ... adalah...',
        opts: ['26', '28', '30', '32'],
        ans: 2,
        exp: 'Selisihnya bertambah genap: +4, +6, +8, berikutnya +10 sehingga 20 + 10 = 30.'
      },
      {
        q: 'Gas paling banyak menyusun atmosfer Bumi adalah...',
        opts: ['Oksigen', 'Nitrogen', 'Karbon Dioksida', 'Argon'],
        ans: 1,
        exp: 'Sekitar 78% atmosfer Bumi tersusun dari gas nitrogen.'
      },
      {
        q: 'Ibu kota negara Jepang adalah...',
        opts: ['Osaka', 'Kyoto', 'Tokyo', 'Nagoya'],
        ans: 2,
        exp: 'Tokyo menjadi ibu kota dan pusat pemerintahan Jepang.'
      },
      {
        q: 'Suhu air mendidih pada tekanan udara normal (1 atm) adalah...',
        opts: ['80 C', '90 C', '100 C', '110 C'],
        ans: 2,
        exp: 'Pada skala Celsius di tekanan 1 atm, air murni mendidih di 100 C.'
      },
      {
        q: 'Sebuah segitiga memiliki sudut 45 derajat dan 75 derajat. Sudut ketiganya adalah...',
        opts: ['50 derajat', '55 derajat', '60 derajat', '65 derajat'],
        ans: 2,
        exp: 'Total sudut segitiga adalah 180 derajat: 180 - (45 + 75) = 60 derajat.'
      },
      {
        q: 'Satuan SI untuk gaya adalah...',
        opts: ['Joule', 'Watt', 'Newton', 'Pascal'],
        ans: 2,
        exp: 'Gaya diukur dalam satuan Newton (N).'
      },
      {
        q: 'Berapa nilai dari 25% dari 240?',
        opts: ['48', '56', '60', '64'],
        ans: 2,
        exp: '25% sama dengan 1/4, sehingga 240 / 4 = 60.'
      },
      {
        q: 'Alat yang digunakan untuk mengukur tekanan udara adalah...',
        opts: ['Termometer', 'Barometer', 'Higrometer', 'Anemometer'],
        ans: 1,
        exp: 'Barometer khusus mengukur tekanan atmosfer.'
      },
      {
        q: 'Bilangan prima terkecil yang genap adalah...',
        opts: ['0', '1', '2', '4'],
        ans: 2,
        exp: 'Angka 2 hanya habis dibagi 1 dan dirinya sendiri serta satu-satunya prima genap.'
      },
      {
        q: 'Jarak 1,5 kilometer sama dengan berapa meter?',
        opts: ['150 m', '1.050 m', '1.500 m', '15.000 m'],
        ans: 2,
        exp: '1 km = 1.000 meter, jadi 1,5 x 1.000 = 1.500 meter.'
      },
      {
        q: 'Perubahan wujud benda dari gas langsung menjadi padat disebut...',
        opts: ['Menyublim', 'Mengkristal', 'Mengembun', 'Membeku'],
        ans: 1,
        exp: 'Mengkristal (deposisi) mengubah gas langsung menjadi padat.'
      },
      {
        q: 'Sebuah jam menunjukkan pukul 03.00. Berapa besar sudut terkecil antara kedua jarumnya?',
        opts: ['60 derajat', '75 derajat', '90 derajat', '120 derajat'],
        ans: 2,
        exp: 'Jarak 3 jam = 3 x 30 derajat = 90 derajat (siku-siku).'
      },
      {
        q: 'Jika 4 buku berharga Rp36.000, berapa harga 7 buku yang sama?',
        opts: ['Rp54.000', 'Rp60.000', 'Rp63.000', 'Rp72.000'],
        ans: 2,
        exp: 'Harga 1 buku = Rp9.000, maka 7 x Rp9.000 = Rp63.000.'
      }
    ];

    // State
    let selectedCount = 2;
    let boardMode = 'classic';
    let savedNames = ['Pemain 1', 'Pemain 2', 'Pemain 3', 'Pemain 4'];
    let ladders = { ...CLASSIC_LADDERS };
    let snakes = { ...CLASSIC_SNAKES };
    let players = [];
    let currentTurn = 0;
    let isBusy = false;
    let gameStarted = false;
    let gameOver = false;
    let quizDeck = [];
    let sfxEnabled = true;
    let audioCtx = null;
    let pendingQuizDone = null;
    let opponent = 'bot';
    let botLevel = 'normal';
    let speed = 'normal';
    let matchId = 0;      // berubah tiap game baru, untuk membatalkan giliran lama
    let paused = false;   // true saat menu pengaturan terbuka
    let popTimer = null;

    // Sound FX sederhana (mandiri, tidak bergantung API eksternal)
    function beep(freq = 440, dur = 0.08, type = 'triangle', gainVal = 0.08) {
      if (!sfxEnabled) return;
      try {
        if (!audioCtx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          audioCtx = new AC();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(gainVal, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + dur);
      } catch (_) {}
    }

    function sleep(ms) {
      return new Promise((r) => setTimeout(r, ms));
    }

    // Jeda yang menghormati kecepatan & pause. false = game sudah diganti.
    async function wait(ms, id) {
      await sleep(speed === 'fast' ? ms * 0.45 : ms);
      while (paused && id === matchId) await sleep(120);
      return id === matchId;
    }

    function showPop(text) {
      if (!eventPop) return;
      eventPop.textContent = text;
      eventPop.classList.add('show');
      clearTimeout(popTimer);
      popTimer = setTimeout(() => eventPop.classList.remove('show'), speed === 'fast' ? 700 : 1300);
    }

    // Aktifkan tombol sesuai siapa yang sedang giliran; bot jalan otomatis
    function prepareTurn() {
      const p = players[currentTurn];
      if (!p || gameOver) return;
      isBusy = false;
      if (rollBtn) {
        rollBtn.disabled = p.isBot;
        rollBtn.textContent = p.isBot ? `${p.name} berpikir…` : 'Lempar Dadu';
      }
      if (turnHint) {
        const need = 100 - p.pos;
        turnHint.textContent = need <= 6
          ? `Butuh angka ${need} untuk pas di petak 100`
          : 'Klik dadu atau tekan Spasi';
      }
      if (p.isBot) {
        const id = matchId;
        wait(850, id).then((ok) => { if (ok) rollDice(true); });
      }
    }

    function saveSetup() {
      try {
        localStorage.setItem(SETUP_KEY, JSON.stringify({ opponent, botLevel, speed, selectedCount, boardMode, savedNames }));
      } catch (_) {}
    }

    function loadSetup() {
      try {
        const d = JSON.parse(localStorage.getItem(SETUP_KEY)) || {};
        if (['bot', 'friend'].includes(d.opponent)) opponent = d.opponent;
        if (BOT_ACCURACY[d.botLevel]) botLevel = d.botLevel;
        if (['normal', 'fast'].includes(d.speed)) speed = d.speed;
        if ([2, 3, 4].includes(d.selectedCount)) selectedCount = d.selectedCount;
        if (['classic', 'random'].includes(d.boardMode)) boardMode = d.boardMode;
        if (Array.isArray(d.savedNames)) d.savedNames.slice(0, 4).forEach((n, i) => { savedNames[i] = String(n); });
      } catch (_) {}
    }

    function syncSetupButtons() {
      const mark = (sel, key, val) =>
        document.querySelectorAll(sel).forEach((b) => b.classList.toggle('active', b.dataset[key] === String(val)));
      mark('.seg-opp', 'opp', opponent);
      mark('.seg-level', 'level', botLevel);
      mark('.seg-speed', 'speed', speed);
      mark('.seg-count', 'count', selectedCount);
      mark('.seg-mode', 'mode', boardMode);
      document.getElementById('levelField')?.classList.toggle('hidden', opponent !== 'bot');
    }

    function openSetup() {
      paused = true;
      const running = gameStarted && !gameOver;
      resumeBtn?.classList.toggle('hidden', !running);
      if (startLabel) startLabel.textContent = running ? 'Mulai Game Baru' : 'Mulai Game';
      syncSetupButtons();
      renderPlayerInputs();
      setupBackdrop?.classList.add('show');
    }

    function setDice(val) {
      if (!diceFace) return;
      const active = PIP_PATTERNS[val] || [];
      diceFace.querySelectorAll('.ut-pip').forEach((pip) => {
        const idx = Number(pip.dataset.pip);
        pip.classList.toggle('on', active.includes(idx));
      });
    }

    function setStatus(text) {
      if (statusMsg) statusMsg.textContent = text;
    }

    function addLog(text) {
      if (!gameLog) return;
      const el = document.createElement('div');
      el.className = 'ut-log-item';
      el.textContent = text;
      gameLog.prepend(el);
      while (gameLog.children.length > 14) {
        gameLog.removeChild(gameLog.lastChild);
      }
    }

    // Koordinat titik tengah petak (viewBox 1000 x 1000)
    function getCellCenter(num) {
      const idx = num - 1;
      const rowFromBottom = Math.floor(idx / 10);
      const colInRow = idx % 10;
      const col = rowFromBottom % 2 === 0 ? colInRow : 9 - colInRow;
      const rowFromTop = 9 - rowFromBottom;
      return {
        x: col * 100 + 50,
        y: rowFromTop * 100 + 50
      };
    }

    // Generator papan acak seimbang
    function generateRandomLayout() {
      const used = new Set([1, 100, ...TWIST_TILES]);
      const newLadders = {};
      const newSnakes = {};

      let attempts = 0;
      while (Object.keys(newLadders).length < 7 && attempts < 400) {
        attempts++;
        const start = 3 + Math.floor(Math.random() * 75);
        const end = start + 11 + Math.floor(Math.random() * 32);
        if (end > 96 || used.has(start) || used.has(end)) continue;
        if (Math.floor((start - 1) / 10) === Math.floor((end - 1) / 10)) continue;
        newLadders[start] = end;
        used.add(start);
        used.add(end);
      }

      attempts = 0;
      while (Object.keys(newSnakes).length < 7 && attempts < 400) {
        attempts++;
        const start = 20 + Math.floor(Math.random() * 79);
        const end = start - (11 + Math.floor(Math.random() * 34));
        if (end < 3 || used.has(start) || used.has(end)) continue;
        if (Math.floor((start - 1) / 10) === Math.floor((end - 1) / 10)) continue;
        newSnakes[start] = end;
        used.add(start);
        used.add(end);
      }

      return { ladders: newLadders, snakes: newSnakes };
    }

    function applyBoardLayout() {
      if (boardMode === 'random') {
        const gen = generateRandomLayout();
        ladders = gen.ladders;
        snakes = gen.snakes;
        if (boardModeLabel) boardModeLabel.textContent = 'Mode Papan: Acak';
      } else {
        ladders = { ...CLASSIC_LADDERS };
        snakes = { ...CLASSIC_SNAKES };
        if (boardModeLabel) boardModeLabel.textContent = 'Mode Papan: Klasik';
      }
    }

    // Bangun papan 10x10 zig-zag
    function buildBoard() {
      if (!boardGrid) return;
      boardGrid.innerHTML = '';

      for (let rowFromTop = 0; rowFromTop < 10; rowFromTop++) {
        const rowFromBottom = 9 - rowFromTop;
        const isReverse = rowFromBottom % 2 === 1;
        for (let col = 0; col < 10; col++) {
          const num = rowFromBottom * 10 + (isReverse ? 10 - col : col + 1);
          const cell = document.createElement('div');
          cell.className = 'ut-cell ' + ((rowFromTop + col) % 2 === 0 ? 'tint-a' : 'tint-b');
          cell.dataset.num = String(num);

          if (num === 1) cell.classList.add('cell-start');
          else if (num === 100) cell.classList.add('cell-finish');
          else if (TWIST_TILES.includes(num)) cell.classList.add('cell-twist');

          const label = document.createElement('span');
          label.className = 'ut-cell-num';
          label.textContent = num;
          cell.appendChild(label);

          if (TWIST_TILES.includes(num)) {
            const mark = document.createElement('span');
            mark.className = 'ut-cell-twist-mark';
            mark.textContent = '?';
            cell.appendChild(mark);
          }

          boardGrid.appendChild(cell);
        }
      }

      Object.entries(ladders).forEach(([from, to]) => {
        const el = boardGrid.querySelector(`[data-num="${from}"]`);
        if (el) el.title = `Tangga: naik ke petak ${to}`;
      });
      Object.entries(snakes).forEach(([from, to]) => {
        const el = boardGrid.querySelector(`[data-num="${from}"]`);
        if (el) el.title = `Ular: turun ke petak ${to}`;
      });

      drawOverlaySVG();
    }

    // Gambar tangga & ular via SVG
    function drawOverlaySVG() {
      if (!boardOverlay) return;
      const NS = 'http://www.w3.org/2000/svg';
      boardOverlay.innerHTML = '';

      // Gambar Tangga
      Object.entries(ladders).forEach(([sStr, eStr]) => {
        const a = getCellCenter(Number(sStr));
        const b = getCellCenter(Number(eStr));
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = (-dy / len) * 14;
        const ny = (dx / len) * 14;

        const g = document.createElementNS(NS, 'g');

        const mkLine = (x1, y1, x2, y2, stroke, width) => {
          const line = document.createElementNS(NS, 'line');
          line.setAttribute('x1', x1);
          line.setAttribute('y1', y1);
          line.setAttribute('x2', x2);
          line.setAttribute('y2', y2);
          line.setAttribute('stroke', stroke);
          line.setAttribute('stroke-width', width);
          line.setAttribute('stroke-linecap', 'round');
          return line;
        };

        // Outline hitam tegas + rel hijau
        g.appendChild(mkLine(a.x + nx, a.y + ny, b.x + nx, b.y + ny, '#18181b', 13));
        g.appendChild(mkLine(a.x - nx, a.y - ny, b.x - nx, b.y - ny, '#18181b', 13));

        const steps = Math.max(3, Math.floor(len / 46));
        for (let i = 1; i < steps; i++) {
          const t = i / steps;
          const px = a.x + dx * t;
          const py = a.y + dy * t;
          g.appendChild(mkLine(px + nx, py + ny, px - nx, py - ny, '#18181b', 11));
          g.appendChild(mkLine(px + nx, py + ny, px - nx, py - ny, '#fbbf24', 6));
        }

        g.appendChild(mkLine(a.x + nx, a.y + ny, b.x + nx, b.y + ny, '#10b981', 7));
        g.appendChild(mkLine(a.x - nx, a.y - ny, b.x - nx, b.y - ny, '#10b981', 7));

        boardOverlay.appendChild(g);
      });

      // Gambar Ular
      Object.entries(snakes).forEach(([sStr, eStr]) => {
        const a = getCellCenter(Number(sStr)); // kepala
        const b = getCellCenter(Number(eStr)); // ekor
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const bend = Math.min(55, Math.max(24, len * 0.18));

        const c1x = a.x + dx * 0.3 + nx * bend;
        const c1y = a.y + dy * 0.3 + ny * bend;
        const c2x = a.x + dx * 0.7 - nx * bend;
        const c2y = a.y + dy * 0.7 - ny * bend;
        const d = `M ${a.x} ${a.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${b.x} ${b.y}`;

        const g = document.createElementNS(NS, 'g');

        const mkPath = (stroke, width, dash = '') => {
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', d);
          p.setAttribute('fill', 'none');
          p.setAttribute('stroke', stroke);
          p.setAttribute('stroke-width', width);
          p.setAttribute('stroke-linecap', 'round');
          if (dash) p.setAttribute('stroke-dasharray', dash);
          return p;
        };

        g.appendChild(mkPath('#18181b', 20));
        g.appendChild(mkPath('#ef4444', 12));
        g.appendChild(mkPath('#fca5a5', 4, '10 18'));

        // Kepala ular
        const head = document.createElementNS(NS, 'circle');
        head.setAttribute('cx', a.x);
        head.setAttribute('cy', a.y);
        head.setAttribute('r', '15');
        head.setAttribute('fill', '#dc2626');
        head.setAttribute('stroke', '#18181b');
        head.setAttribute('stroke-width', '4');
        g.appendChild(head);

        const eye1 = document.createElementNS(NS, 'circle');
        eye1.setAttribute('cx', a.x - 5);
        eye1.setAttribute('cy', a.y - 4);
        eye1.setAttribute('r', '2.8');
        eye1.setAttribute('fill', '#ffffff');
        g.appendChild(eye1);

        const eye2 = document.createElementNS(NS, 'circle');
        eye2.setAttribute('cx', a.x + 5);
        eye2.setAttribute('cy', a.y - 4);
        eye2.setAttribute('r', '2.8');
        eye2.setAttribute('fill', '#ffffff');
        g.appendChild(eye2);

        boardOverlay.appendChild(g);
      });
    }

    // Render bidak dengan offset jika bertumpuk di petak sama
    function renderPawns(hoppingIdx = -1) {
      if (!pawnLayer) return;
      if (pawnLayer.children.length !== players.length) {
        pawnLayer.innerHTML = '';
        players.forEach((p, i) => {
          const el = document.createElement('div');
          el.className = 'ut-pawn';
          el.style.background = p.color;
          el.dataset.idx = String(i);
          el.textContent = p.isBot ? '🤖' : (/^Pemain \d$/.test(p.name) ? String(p.id) : p.name.charAt(0).toUpperCase());
          pawnLayer.appendChild(el);
        });
      }

      const groups = {};
      players.forEach((p, i) => {
        if (!groups[p.pos]) groups[p.pos] = [];
        groups[p.pos].push(i);
      });

      const OFFSETS = [
        { x: -16, y: -14 },
        { x: 16, y: -14 },
        { x: -16, y: 14 },
        { x: 16, y: 14 }
      ];

      players.forEach((p, i) => {
        const el = pawnLayer.children[i];
        if (!el) return;
        const c = getCellCenter(p.pos);
        const list = groups[p.pos];
        const posInGroup = list.indexOf(i);
        const off = list.length > 1 ? OFFSETS[posInGroup % 4] : { x: 0, y: 0 };
        el.style.left = `${(c.x + off.x) / 10}%`;
        el.style.top = `${(c.y + off.y) / 10}%`;
        el.classList.toggle('active-pawn', i === currentTurn && !gameOver);
        el.classList.toggle('hop', i === hoppingIdx);
      });
    }

    function renderPlayersList() {
      if (!playersList) return;
      playersList.innerHTML = players.map((p, i) => `
        <div class="ut-player-row ${i === currentTurn && !gameOver ? 'active' : ''}">
          <div class="ut-player-left">
            <span class="ut-player-chip" style="background:${p.color};"></span>
            <span class="ut-player-name">${escapeHtml(p.name)}</span>
          </div>
          <span class="ut-player-meta">Petak ${p.pos} · Kuis ${p.quizCorrect}</span>
          <span class="ut-progress"><i style="width:${p.pos}%;background:${p.color};"></i></span>
        </div>
      `).join('');
    }

    function updateTurnBanner() {
      const p = players[currentTurn];
      if (!p) return;
      if (turnSwatch) turnSwatch.style.background = p.color;
      if (turnName) turnName.textContent = p.name;
      if (turnPos) turnPos.textContent = `P${p.pos}`;
    }

    function escapeHtml(str) {
      return String(str).replace(/[&<>"']/g, (m) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
      }[m]));
    }

    // Input nama pemain di modal setup
    function renderPlayerInputs() {
      if (!playerInputs) return;
      // Simpan dulu teks yang sudah sempat diketik
      playerInputs.querySelectorAll('.ut-text-input').forEach((inp, idx) => {
        savedNames[idx] = inp.value;
      });

      playerInputs.innerHTML = '';
      const humans = opponent === 'bot' ? 1 : selectedCount;
      for (let i = 0; i < humans; i++) {
        const row = document.createElement('div');
        row.className = 'ut-input-row';

        const colorBox = document.createElement('span');
        colorBox.className = 'ut-input-color';
        colorBox.style.background = PLAYER_COLORS[i];

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'ut-text-input';
        input.maxLength = 16;
        input.placeholder = `Pemain ${i + 1}`;
        input.value = savedNames[i] || `Pemain ${i + 1}`;

        row.appendChild(colorBox);
        row.appendChild(input);
        playerInputs.appendChild(row);
      }
      if (opponent === 'bot') {
        const note = document.createElement('p');
        note.className = 'ut-muted';
        note.textContent = `Lawanmu: ${BOT_NAMES.slice(0, selectedCount - 1).join(', ')}`;
        playerInputs.appendChild(note);
      }
    }

    // Deck soal anti-berulang
    function shuffleDeck() {
      quizDeck = QUIZ_BANK.map((_, i) => i);
      for (let i = quizDeck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [quizDeck[i], quizDeck[j]] = [quizDeck[j], quizDeck[i]];
      }
    }

    function drawQuestion() {
      if (!quizDeck.length) shuffleDeck();
      return QUIZ_BANK[quizDeck.pop()];
    }

    function openQuiz(player, onDone) {
      if (!quizBackdrop || !quizQuestion || !quizOptions || !quizFeedback || !quizContinueBtn) {
        onDone();
        return;
      }

      const raw = drawQuestion();
      // Acak urutan pilihan supaya jawaban tidak gampang ditebak
      const order = raw.opts.map((_, i) => i).sort(() => Math.random() - 0.5);
      const item = { q: raw.q, exp: raw.exp, opts: order.map((i) => raw.opts[i]), ans: order.indexOf(raw.ans) };
      const id = matchId;
      quizQuestion.textContent = item.q;
      quizOptions.innerHTML = '';
      quizFeedback.className = 'ut-quiz-feedback hidden';
      quizFeedback.textContent = '';
      quizContinueBtn.classList.add('hidden');

      let answered = false;
      item.opts.forEach((optText, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'ut-opt-btn';
        btn.textContent = `${String.fromCharCode(65 + idx)}. ${optText}`;
        btn.addEventListener('click', (e) => {
          if (answered || (player.isBot && e.isTrusted)) return;
          answered = true;
          const isCorrect = idx === item.ans;

          quizOptions.querySelectorAll('.ut-opt-btn').forEach((b, bIdx) => {
            b.disabled = true;
            if (bIdx === item.ans) b.classList.add('correct');
            else if (bIdx === idx && !isCorrect) b.classList.add('wrong');
          });

          if (isCorrect) {
            player.quizCorrect++;
            player.pos = Math.min(100, player.pos + 3);
            quizFeedback.className = 'ut-quiz-feedback ok';
            quizFeedback.textContent = `Benar! Maju bonus +3 ke petak ${player.pos}. ${item.exp}`;
            addLog(`${player.name} menjawab benar dan maju +3 ke P${player.pos}.`);
            beep(660, 0.14, 'triangle', 0.1);
          } else {
            player.pos = Math.max(1, player.pos - 2);
            quizFeedback.className = 'ut-quiz-feedback no';
            quizFeedback.textContent = `Kurang tepat. Mundur -2 ke petak ${player.pos}. ${item.exp}`;
            addLog(`${player.name} menjawab salah dan mundur -2 ke P${player.pos}.`);
            beep(220, 0.16, 'sawtooth', 0.08);
          }

          if (player.isBot) {
            wait(1700, id).then((ok) => { if (ok) quizContinueBtn.click(); });
          } else {
            quizContinueBtn.classList.remove('hidden');
            quizContinueBtn.focus();
          }
        });
        quizOptions.appendChild(btn);
      });

      pendingQuizDone = onDone;
      const badge = document.getElementById('quizBadge');
      if (badge) badge.textContent = player.isBot ? `🤖 ${player.name} sedang menjawab…` : `PETAK TWIST · ${player.name}`;
      quizBackdrop.classList.add('show');

      if (player.isBot) {
        const right = Math.random() < BOT_ACCURACY[botLevel];
        const wrong = item.opts.map((_, i) => i).filter((i) => i !== item.ans);
        const pick = right ? item.ans : wrong[Math.floor(Math.random() * wrong.length)];
        wait(1400, id).then((ok) => { if (ok) quizOptions.children[pick]?.click(); });
      }
    }

    quizContinueBtn?.addEventListener('click', () => {
      quizBackdrop?.classList.remove('show');
      renderPawns();
      renderPlayersList();
      updateTurnBanner();
      const cb = pendingQuizDone;
      pendingQuizDone = null;
      if (cb) cb();
    });

    // Leaderboard lokal
    function loadLocalLB() {
      try {
        return JSON.parse(localStorage.getItem(LOCAL_LB_KEY) || '[]');
      } catch (_) {
        return [];
      }
    }

    function saveLocalLB(name, score) {
      const list = loadLocalLB();
      list.push({ name, score, date: new Date().toLocaleDateString('id-ID') });
      list.sort((a, b) => b.score - a.score);
      localStorage.setItem(LOCAL_LB_KEY, JSON.stringify(list.slice(0, 5)));
      renderLocalLB();
    }

    function renderLocalLB() {
      if (!localBestBox) return;
      const list = loadLocalLB();
      if (!list.length) {
        localBestBox.innerHTML = '<p class="ut-muted">Belum ada catatan lokal.</p>';
        return;
      }
      localBestBox.innerHTML = list.map((r, i) => `
        <div class="ut-lb-row">
          <span>#${i + 1} ${escapeHtml(r.name)}</span>
          <span>${r.score} pts</span>
        </div>
      `).join('');
    }

    // Menang & kirim ke Supabase Leaderboard Global
    async function handleWin(player) {
      gameOver = true;
      isBusy = false;
      if (rollBtn) rollBtn.disabled = true;

      const finalScore = Math.max(
        100,
        150 + player.quizCorrect * 25 + player.ladders * 10 - player.snakes * 5 + Math.max(0, 80 - player.turns * 2)
      );

      addLog(`${player.name} mencapai petak 100 dan menang (${finalScore} pts).`);
      setStatus(`${player.name} menang dengan skor ${finalScore} pts.`);
      if (!player.isBot) saveLocalLB(player.name, finalScore);
      if (rollBtn) rollBtn.textContent = 'Permainan Selesai'; if (turnHint) turnHint.textContent = 'Tekan Main Lagi untuk mengulang';
      renderPawns();
      renderPlayersList();

      beep(523, 0.1, 'triangle', 0.1);
      setTimeout(() => beep(659, 0.1, 'triangle', 0.1), 110);
      setTimeout(() => beep(784, 0.22, 'triangle', 0.11), 220);

      if (winTitle) winTitle.textContent = player.isBot ? `${player.name} menang 🤖` : `${player.name} menang! 🎉`;
      if (winScoreVal) winScoreVal.textContent = `${finalScore} pts`;
      if (winStats) {
        winStats.innerHTML = `
          <div class="ut-stat-box"><span>Total Lemparan</span>${player.turns}</div>
          <div class="ut-stat-box"><span>Kuis Benar</span>${player.quizCorrect}</div>
          <div class="ut-stat-box"><span>Naik Tangga</span>${player.ladders}</div>
          <div class="ut-stat-box"><span>Turun Ular</span>${player.snakes}</div>
        `;
      }
      if (winSyncStatus) winSyncStatus.textContent = 'Memeriksa akun untuk Leaderboard Global...';
      winBackdrop?.classList.add('show');

      if (player.isBot) {
        if (winSyncStatus) winSyncStatus.textContent = 'Kali ini bot yang menang. Coba lagi!';
        return;
      }

      // Skor online hanya untuk Pemain 1 (pemilik akun di perangkat ini)
      if (player !== players[0]) {
        if (winSyncStatus) winSyncStatus.textContent = 'Hanya kemenangan Pemain 1 yang masuk Leaderboard Global.';
        return;
      }

      try {
        if (typeof window.ensureAuth === 'function' && typeof window.recordWin === 'function') {
          const user = await window.ensureAuth();
          if (user) {
            await window.recordWin('ular-tangga', finalScore);
            if (winSyncStatus) winSyncStatus.textContent = 'Skor berhasil dikirim ke Leaderboard Global.';
          } else {
            if (winSyncStatus) winSyncStatus.textContent = 'Belum login — skor tersimpan di perangkat ini.';
          }
        } else {
          if (winSyncStatus) winSyncStatus.textContent = 'Skor tersimpan di leaderboard lokal.';
        }
      } catch (err) {
        if (winSyncStatus) winSyncStatus.textContent = 'Gagal mengirim ke Leaderboard Global.';
      }
    }

    // Mulai / Ulang permainan
    function startMatch() {
      // Ambil nama terbaru dari input
      if (playerInputs) {
        playerInputs.querySelectorAll('.ut-text-input').forEach((inp, idx) => {
          const val = inp.value.trim();
          savedNames[idx] = val || `Pemain ${idx + 1}`;
        });
      }

      saveSetup();
      matchId++;
      paused = false;
      quizContinueBtn?.classList.add('hidden');
      eventPop?.classList.remove('show');

      players = [];
      for (let i = 0; i < selectedCount; i++) {
        const isBot = opponent === 'bot' && i > 0;
        players.push({
          id: i + 1,
          isBot,
          name: isBot ? BOT_NAMES[i - 1] : (savedNames[i] || `Pemain ${i + 1}`).trim(),
          color: PLAYER_COLORS[i],
          pos: 1,
          turns: 0,
          quizCorrect: 0,
          ladders: 0,
          snakes: 0
        });
      }

      applyBoardLayout();
      buildBoard();
      shuffleDeck();

      currentTurn = 0;
      isBusy = false;
      gameStarted = true;
      gameOver = false;
      pendingQuizDone = null;

      setupBackdrop?.classList.remove('show');
      quizBackdrop?.classList.remove('show');
      winBackdrop?.classList.remove('show');

      if (gameLog) gameLog.innerHTML = '';
      setDice(6);
      pawnLayer.innerHTML = '';
      renderPawns();
      renderPlayersList();
      updateTurnBanner();
      setStatus(`Giliran ${players[0].name}. Tekan Lempar Dadu.`);
      addLog(`Permainan dimulai (${selectedCount} pemain, papan ${boardMode === 'random' ? 'acak' : 'klasik'}).`);
      beep(520, 0.08, 'triangle', 0.08);
      prepareTurn();
    }

    function finishTurn(bonusTurn) {
      if (gameOver) return;
      if (bonusTurn) {
        const p = players[currentTurn];
        setStatus(`${p.name} dapat angka 6 — lempar dadu lagi!`);
        addLog(`${p.name} mendapat giliran tambahan.`);
      } else {
        currentTurn = (currentTurn + 1) % players.length;
        setStatus(`Giliran ${players[currentTurn].name}.`);
      }
      renderPawns();
      renderPlayersList();
      updateTurnBanner();
      prepareTurn();
    }

    async function rollDice(byBot = false) {
      if (!gameStarted || isBusy || gameOver || paused) return;
      // Manusia tidak bisa melempar di giliran bot
      if (players[currentTurn].isBot && byBot !== true) return;
      const id = matchId;
      isBusy = true;
      if (rollBtn) rollBtn.disabled = true;

      const p = players[currentTurn];
      p.turns++;

      // Animasi kocok dadu
      diceFace?.classList.add('rolling');
      let finalRoll = 1;
      for (let i = 0; i < 6; i++) {
        finalRoll = Math.floor(Math.random() * 6) + 1;
        setDice(finalRoll);
        beep(280 + i * 35, 0.04, 'square', 0.04);
        if (!(await wait(65, id))) return;
      }
      diceFace?.classList.remove('rolling');

      const bonusTurn = finalRoll === 6;
      setStatus(`${p.name} mendapat angka ${finalRoll}.`);
      addLog(`${p.name} melempar dadu: ${finalRoll}.`);

      // Hitung rute langkah (termasuk pantul mundur jika > 100)
      const path = [];
      let sim = p.pos;
      if (sim + finalRoll <= 100) {
        for (let i = 0; i < finalRoll; i++) {
          sim++;
          path.push(sim);
        }
      } else {
        const stepsToEnd = 100 - sim;
        const bounceBack = finalRoll - stepsToEnd;
        for (let i = 0; i < stepsToEnd; i++) {
          sim++;
          path.push(sim);
        }
        for (let i = 0; i < bounceBack; i++) {
          sim--;
          path.push(sim);
        }
        addLog(`${p.name} melewati 100 dan memantul mundur ke P${sim}.`);
      }

      if (bonusTurn) showPop('🎲 Angka 6! Lempar lagi');

      // Animasi lompat per petak
      for (const stepPos of path) {
        p.pos = stepPos;
        renderPawns(currentTurn);
        updateTurnBanner();
        beep(440, 0.045, 'triangle', 0.05);
        if (!(await wait(155, id))) return;
      }
      renderPawns();

      // Cek Tangga atau Ular
      if (ladders[p.pos]) {
        const dest = ladders[p.pos];
        p.ladders++;
        showPop(`🪜 Naik tangga ke ${dest}!`);
        addLog(`${p.name} naik tangga dari P${p.pos} ke P${dest}.`);
        setStatus(`${p.name} naik tangga ke P${dest}!`);
        if (!(await wait(220, id))) return;
        p.pos = dest;
        renderPawns();
        updateTurnBanner();
        beep(720, 0.14, 'triangle', 0.09);
        if (!(await wait(260, id))) return;
      } else if (snakes[p.pos]) {
        const dest = snakes[p.pos];
        p.snakes++;
        showPop(`🐍 Kena ular, turun ke ${dest}`);
        addLog(`${p.name} turun ular dari P${p.pos} ke P${dest}.`);
        setStatus(`${p.name} tergelincir ular ke P${dest}.`);
        if (!(await wait(220, id))) return;
        p.pos = dest;
        renderPawns();
        updateTurnBanner();
        beep(210, 0.18, 'sawtooth', 0.08);
        if (!(await wait(260, id))) return;
      }

      // Cek Menang
      if (p.pos === 100) {
        await handleWin(p);
        return;
      }

      // Cek Petak Twist
      if (TWIST_TILES.includes(p.pos)) {
        renderPlayersList();
        showPop('❓ Petak kuis!');
        if (!(await wait(600, id))) return;
        openQuiz(p, () => {
          if (p.pos === 100) handleWin(p);
          else finishTurn(bonusTurn);
        });
        return;
      }

      finishTurn(bonusTurn);
    }

    // Event Listener Tombol Setup
    document.querySelectorAll('.seg-count').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedCount = Number(btn.dataset.count);
        document.querySelectorAll('.seg-count').forEach((b) => b.classList.toggle('active', b === btn));
        renderPlayerInputs();
        saveSetup();
        beep(480, 0.05, 'triangle', 0.05);
      });
    });

    document.querySelectorAll('.seg-mode').forEach((btn) => {
      btn.addEventListener('click', () => {
        boardMode = btn.dataset.mode;
        document.querySelectorAll('.seg-mode').forEach((b) => b.classList.toggle('active', b === btn));
        beep(480, 0.05, 'triangle', 0.05);
      });
    });

    const bindSeg = (sel, apply) => {
      document.querySelectorAll(sel).forEach((btn) => {
        btn.addEventListener('click', () => {
          apply(btn.dataset);
          syncSetupButtons();
          renderPlayerInputs();
          beep(480, 0.05, 'triangle', 0.05);
        });
      });
    };
    bindSeg('.seg-opp', (d) => { opponent = d.opp; });
    bindSeg('.seg-level', (d) => { botLevel = d.level; });
    bindSeg('.seg-speed', (d) => { speed = d.speed; });

    startGameBtn?.addEventListener('click', startMatch);
    resumeBtn?.addEventListener('click', () => {
      setupBackdrop?.classList.remove('show');
      paused = false;
    });
    diceFace?.addEventListener('click', () => rollDice());

    btnOpenSetup?.addEventListener('click', openSetup);

    btnRestart?.addEventListener('click', () => {
      const running = gameStarted && !gameOver && players.some((p) => p.turns > 0);
      if (running && !window.confirm('Ulang permainan dari awal?')) return;
      startMatch();
    });

    winPlayAgainBtn?.addEventListener('click', startMatch);
    winSetupBtn?.addEventListener('click', () => {
      winBackdrop?.classList.remove('show');
      openSetup();
    });

    rollBtn?.addEventListener('click', () => rollDice());

    function applySfx() {
      btnSfx?.classList.toggle('muted', !sfxEnabled);
      sfxIconOn?.classList.toggle('hidden', !sfxEnabled);
      sfxIconOff?.classList.toggle('hidden', sfxEnabled);
    }
    btnSfx?.addEventListener('click', () => {
      sfxEnabled = window.FungAudio ? !window.FungAudio.toggleMute() : !sfxEnabled;
      applySfx();
    });

    // Tombol 1-4 / A-D untuk menjawab kuis
    document.addEventListener('keydown', (e) => {
      if (!quizBackdrop?.classList.contains('show') || players[currentTurn]?.isBot) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const i = ['1', '2', '3', '4'].indexOf(e.key);
      const j = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
      const idx = i >= 0 ? i : j;
      if (idx >= 0) quizOptions?.children[idx]?.click();
    });

    // Pintasan Spasi untuk melempar dadu
    document.addEventListener('keydown', (e) => {
      if (e.code !== 'Space') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const modalOpen =
        setupBackdrop?.classList.contains('show') ||
        quizBackdrop?.classList.contains('show') ||
        winBackdrop?.classList.contains('show');
      if (modalOpen) return;
      e.preventDefault();
      rollDice();
    });

    // Inisialisasi awal
    loadSetup();
    syncSetupButtons();
    sfxEnabled = !window.FungAudio?.isMuted();
    applySfx();
    renderPlayerInputs();
    applyBoardLayout();
    buildBoard();
    setDice(6);
    renderLocalLB();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUlarTangga);
  } else {
    initUlarTangga();
  }
})();
