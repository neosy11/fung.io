document.addEventListener('DOMContentLoaded', () => {
  // 52 kotak jalur luar Ludo 15x15 (row, col)
  const MAIN_PATH = [
    [6,1],[6,2],[6,3],[6,4],[6,5],
    [5,6],[4,6],[3,6],[2,6],[1,6],[0,6],
    [0,7],[0,8],
    [1,8],[2,8],[3,8],[4,8],[5,8],
    [6,9],[6,10],[6,11],[6,12],[6,13],[6,14],
    [7,14],[8,14],
    [8,13],[8,12],[8,11],[8,10],[8,9],
    [9,8],[10,8],[11,8],[12,8],[13,8],[14,8],
    [14,7],[14,6],
    [13,6],[12,6],[11,6],[10,6],[9,6],
    [8,5],[8,4],[8,3],[8,2],[8,1],[8,0],
    [7,0],[6,0]
  ];

  const HOME_PATHS = {
    red:    [[7,1],[7,2],[7,3],[7,4],[7,5],[7,6]],
    green:  [[1,7],[2,7],[3,7],[4,7],[5,7],[6,7]],
    yellow: [[7,13],[7,12],[7,11],[7,10],[7,9],[7,8]],
    blue:   [[13,7],[12,7],[11,7],[10,7],[9,7],[8,7]]
  };
  // Koordinat persentase PRESISI di tengah lingkaran slot aktif tiap markas
  const BASE_SLOT_PCT = {
    red:    [[15.4, 15.4], [24.6, 24.6]],
    green:  [[75.4, 15.4], [84.6, 24.6]],
    yellow: [[75.4, 75.4], [84.6, 84.6]],
    blue:   [[15.4, 75.4], [24.6, 84.6]]
  };

  const START_INDEX = { red: 0, green: 13, yellow: 26, blue: 39 };
  const COLOR_ORDER = ['red', 'green', 'yellow', 'blue'];
  const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
  const QUIZ_INDICES = new Set([4, 10, 17, 23, 30, 36, 43, 49]);

  const DICE_PIPS = {
    1: [4], 2: [0,8], 3: [0,4,8], 4: [0,2,6,8], 5: [0,2,4,6,8], 6: [0,2,3,5,6,8]
  };

  let mode = 'bot';
  let category = 'all';
  let players = [];
  let current = 0;
  let lastRoll = 0;
  let phase = 'roll';
  let questionDeck = [];
  let timerId = null;

  // Elements
  const muteBtn = document.getElementById('muteBtn');
  const setupView = document.getElementById('setupView');
  const gameView = document.getElementById('gameView');
  const boardWrap = document.getElementById('boardWrap');
  const nameInputsEl = document.getElementById('nameInputs');
  const ludoBoard = document.getElementById('ludoBoard');
  const boardDecor = document.getElementById('boardDecor');
  const tokensLayer = document.getElementById('tokensLayer');
  const playersRow = document.getElementById('playersRow');
  const diceEl = document.getElementById('diceEl');
  const rollBtn = document.getElementById('rollBtn');
  const turnLabel = document.getElementById('turnLabel');
  const actionHint = document.getElementById('actionHint');
  const logBox = document.getElementById('logBox');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalOptions = document.getElementById('modalOptions');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const timerTrack = document.getElementById('timerTrack');
  const timerBar = document.getElementById('timerBar');

  if (muteBtn) {
    muteBtn.textContent = FungAudio.isMuted() ? '🔇' : '🔊';
    muteBtn.addEventListener('click', () => {
      const m = FungAudio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      if (!m) FungAudio.click();
    });
  }

  function getPlayerCount() {
    if (mode === '3p') return 3;
    if (mode === '4p') return 4;
    return 2;
  }

  function renderNameInputs() {
    const count = getPlayerCount();
    const prev = [...nameInputsEl.querySelectorAll('input')].map((el) => el.value);
    nameInputsEl.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const color = COLOR_ORDER[i];
      const isBotSlot = mode === 'bot' && i === 1;
      const wrap = document.createElement('div');
      wrap.className = 'name-input-wrap';
      wrap.innerHTML = `<span class="dot ${color}"></span>`;
      const input = document.createElement('input');
      input.type = 'text';
      input.maxLength = 14;
      input.placeholder = isBotSlot ? 'Bot Pintar' : `Pemain ${i + 1}`;
      input.value = isBotSlot ? 'Bot Pintar' : (prev[i] && prev[i] !== 'Bot Pintar' ? prev[i] : '');
      wrap.appendChild(input);
      nameInputsEl.appendChild(wrap);
    }
  }

  document.querySelectorAll('#ludoModeGroup .seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      FungAudio.click();
      document.querySelectorAll('#ludoModeGroup .seg-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      renderNameInputs();
    });
  });

  function renderDiceFace(val) {
    const active = DICE_PIPS[val] || [];
    diceEl.innerHTML = `<div class="dice-grid">${Array.from({ length: 9 }, (_, i) =>
      `<span class="pip ${active.includes(i) ? 'show' : ''}"></span>`
    ).join('')}</div>`;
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
    const pool = category === 'all'
      ? Object.values(FungQuestions).flat()
      : (FungQuestions[category] || FungQuestions.umum);
    questionDeck = shuffleArray(pool);
  }

  function getQuestion() {
    if (questionDeck.length === 0) buildQuestionDeck();
    return questionDeck.pop();
  }

  function addLog(msg) {
    const div = document.createElement('div');
    div.className = 'log-item';
    div.textContent = msg;
    logBox.prepend(div);
  }

  function wait(ms) { return new Promise((r) => setTimeout(r, ms)); }

  function shakeBoard() {
    boardWrap.classList.remove('shake');
    void boardWrap.offsetWidth;
    boardWrap.classList.add('shake');
  }

  // Bangun grid 15x15 + dekorasi markas & segitiga tengah
  function buildBoard() {
    ludoBoard.innerHTML = '';
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        const cell = document.createElement('div');
        cell.className = 'l-cell';

        if ((r < 6 && c < 6) || (r < 6 && c > 8) || (r > 8 && c > 8) || (r > 8 && c < 6)) {
          cell.classList.add('base-area');
        } else if (r >= 6 && r <= 8 && c >= 6 && c <= 8) {
          cell.classList.add('center-area');
        } else {
          // Home stretch
          Object.entries(HOME_PATHS).forEach(([col, coords]) => {
            coords.forEach(([hr, hc]) => {
              if (hr === r && hc === c) cell.classList.add(`home-${col}`);
            });
          });

          // Main path markers
          const pathIdx = MAIN_PATH.findIndex(([pr, pc]) => pr === r && pc === c);
          if (pathIdx === START_INDEX.red) cell.classList.add('start-red');
          if (pathIdx === START_INDEX.green) cell.classList.add('start-green');
          if (pathIdx === START_INDEX.yellow) cell.classList.add('start-yellow');
          if (pathIdx === START_INDEX.blue) cell.classList.add('start-blue');

          if (pathIdx !== -1) {
            if (SAFE_INDICES.has(pathIdx)) {
              cell.classList.add('safe-cell');
              cell.textContent = '⭐';
            } else if (QUIZ_INDICES.has(pathIdx)) {
              cell.classList.add('quiz-cell');
              cell.innerHTML = '<span class="quiz-badge">?</span>';
            }
          }
        }
        ludoBoard.appendChild(cell);
      }
    }

    // Dekorasi 4 markas modern + segitiga tengah SVG
    boardDecor.innerHTML = `
      ${['red', 'green', 'yellow', 'blue'].map((color) => `
        <div class="base-zone ${color}">
          <div class="base-inner">
            <div class="base-slot active"></div>
            <div class="base-slot inactive"></div>
            <div class="base-slot inactive"></div>
            <div class="base-slot active"></div>
          </div>
        </div>
      `).join('')}
      <div class="center-triangles">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <polygon points="0,0 50,50 0,100" fill="#ef4444" stroke="#18181b" stroke-width="2"/>
          <polygon points="0,0 100,0 50,50" fill="#22c55e" stroke="#18181b" stroke-width="2"/>
          <polygon points="100,0 100,100 50,50" fill="#eab308" stroke="#18181b" stroke-width="2"/>
          <polygon points="0,100 100,100 50,50" fill="#3b82f6" stroke="#18181b" stroke-width="2"/>
        </svg>
        <span class="center-trophy">🏆</span>
      </div>
    `;
  }

  function createTokenElements() {
    tokensLayer.innerHTML = '';
    players.forEach((p, pIdx) => {
      p.tokens.forEach((_, tIdx) => {
        const el = document.createElement('div');
        el.className = `l-token ${p.color}`;
        el.id = `ltok-${pIdx}-${tIdx}`;
        el.textContent = String(tIdx + 1);
        el.addEventListener('click', () => {
          if (phase === 'move' && pIdx === current && !p.isBot) {
            const movable = getMovableTokens(p, lastRoll);
            if (movable.includes(tIdx)) moveSelectedToken(tIdx);
          }
        });
        tokensLayer.appendChild(el);
      });
    });
  }

  function getPctCoords(player, tokenIdx) {
    const t = player.tokens[tokenIdx];
    if (t === -1) return BASE_SLOT_PCT[player.color][tokenIdx];
    if (t === 57) return [50, 50];
    let r, c;
    if (t >= 51) {
      [r, c] = HOME_PATHS[player.color][t - 51];
    } else {
      const mainIdx = (START_INDEX[player.color] + t) % 52;
      [r, c] = MAIN_PATH[mainIdx];
    }
    return [((c + 0.5) / 15) * 100, ((r + 0.5) / 15) * 100];
  }

  function getMovableTokens(player, roll) {
    const list = [];
    player.tokens.forEach((steps, idx) => {
      if (steps === -1) {
        if (roll === 6) list.push(idx);
      } else if (steps < 57 && steps + roll <= 57) {
        list.push(idx);
      }
    });
    return list;
  }

  function updateTokenPositionsAndUI() {
    const activePlayer = players[current];
    const movable = phase === 'move' ? getMovableTokens(activePlayer, lastRoll) : [];

    // Hitung offset agar bidak yang satu kotak tidak saling menumpuk
    const groups = {};
    players.forEach((p, pIdx) => {
      p.tokens.forEach((_, tIdx) => {
        const [x, y] = getPctCoords(p, tIdx);
        const key = `${Math.round(x)}-${Math.round(y)}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push({ pIdx, tIdx, x, y });
      });
    });

    const OFFSETS = [[-1.3, -1.1], [1.3, -1.1], [-1.3, 1.1], [1.3, 1.1]];
    Object.values(groups).forEach((items) => {
      items.forEach(({ pIdx, tIdx, x, y }, idx) => {
        const el = document.getElementById(`ltok-${pIdx}-${tIdx}`);
        if (!el) return;
        const isBase = players[pIdx].tokens[tIdx] === -1;
        const [ox, oy] = !isBase && items.length > 1 ? (OFFSETS[idx] || [0, 0]) : [0, 0];
        el.style.left = `${x + ox}%`;
        el.style.top = `${y + oy}%`;
        el.classList.toggle('selectable', pIdx === current && movable.includes(tIdx) && !players[pIdx].isBot);
      });
    });

    playersRow.innerHTML = '';
    players.forEach((p, idx) => {
      const finished = p.tokens.filter((x) => x === 57).length;
      const box = document.createElement('div');
      box.className = `player-box${idx === current ? ' turn' : ''}`;
      box.innerHTML = `
        <div class="player-name"><span class="dot ${p.color}"></span> ${p.name}</div>
        <div class="player-stats">
          <span>Finis: <strong>${finished}/2</strong></span>
          <span>${p.isBot ? '🤖' : '🧑'}</span>
        </div>
      `;
      playersRow.appendChild(box);
    });

    turnLabel.textContent = activePlayer.name;
    rollBtn.disabled = phase !== 'roll' || activePlayer.isBot;
  }

  // Animasi lompat satu per satu kotak!
  async function animateHopSteps(pIdx, tIdx, count) {
    const p = players[pIdx];
    const el = document.getElementById(`ltok-${pIdx}-${tIdx}`);
    for (let i = 0; i < count; i++) {
      p.tokens[tIdx]++;
      FungAudio.step();
      if (el) {
        el.classList.remove('hopping');
        void el.offsetWidth;
        el.classList.add('hopping');
      }
      updateTokenPositionsAndUI();
      await wait(230);
    }
  }

  function askQuizModal(q, playerName) {
    return new Promise((resolve) => {
      clearInterval(timerId);
      modalBackdrop.querySelectorAll('.quiz-feedback').forEach((e) => e.remove());

      modalTitle.textContent = `❓ Kotak Kuis (${playerName})`;
      modalBody.textContent = q.q;
      modalOptions.innerHTML = '';
      modalCloseBtn.classList.add('hidden');
      timerTrack.classList.remove('hidden');
      modalBackdrop.classList.add('show');

      let answered = false;
      const btns = q.o.map((opt, idx) => {
        const b = document.createElement('button');
        b.className = 'option-btn';
        b.textContent = opt;
        b.addEventListener('click', () => finish(idx));
        modalOptions.appendChild(b);
        return b;
      });

      function finish(sel) {
        if (answered) return;
        answered = true;
        clearInterval(timerId);
        const ok = sel === q.a;
        btns.forEach((b, i) => {
          b.disabled = true;
          if (i === q.a) b.classList.add('correct');
          else if (i === sel) b.classList.add('wrong');
        });
        if (ok) FungAudio.correct();
        else FungAudio.wrong();

        const fb = document.createElement('div');
        fb.className = `quiz-feedback ${ok ? 'ok' : 'bad'}`;
        fb.innerHTML = `<strong>${ok ? '✅ Benar! Bonus +2 langkah!' : '❌ Kurang tepat!'}</strong> ${q.e}`;
        modalOptions.after(fb);

        modalCloseBtn.textContent = ok ? 'Maju +2 →' : 'Lanjut';
        modalCloseBtn.classList.remove('hidden');
        modalCloseBtn.onclick = () => {
          fb.remove();
          modalBackdrop.classList.remove('show');
          resolve(ok);
        };
      }

      let left = 12;
      timerBar.style.width = '100%';
      timerId = setInterval(() => {
        left--;
        timerBar.style.width = `${(left / 12) * 100}%`;
        if (left <= 0) finish(-1);
      }, 1000);
    });
  }

  function launchConfetti() {
    document.querySelectorAll('.confetti-layer').forEach((e) => e.remove());
    const layer = document.createElement('div');
    layer.className = 'confetti-layer';
    const colors = ['#fde047', '#ff5c35', '#38bdf8', '#4ade80', '#f472b6'];
    for (let i = 0; i < 65; i++) {
      const p = document.createElement('div');
      p.className = 'confetti-piece';
      p.style.left = `${Math.random() * 100}%`;
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 4500);
  }

  function showWin(winner) {
    FungAudio.win();
    launchConfetti();
    modalBackdrop.querySelectorAll('.quiz-feedback').forEach((e) => e.remove());
    modalTitle.textContent = `🏆 ${winner.name} Menang!`;
    modalBody.textContent = `Selamat! Kedua bidak ${winner.name} berhasil masuk ke markas tengah lebih dulu.`;
    modalOptions.innerHTML = '';
    timerTrack.classList.add('hidden');
    modalCloseBtn.textContent = 'Main Lagi 🔄';
    modalCloseBtn.classList.remove('hidden');
    modalBackdrop.classList.add('show');
    modalCloseBtn.onclick = () => {
      modalBackdrop.classList.remove('show');
      gameView.classList.add('hidden');
      setupView.classList.remove('hidden');
    };
  }

  function checkCapture(activePlayer, tokenIdx) {
    const steps = activePlayer.tokens[tokenIdx];
    if (steps < 0 || steps > 50) return;
    const mainIdx = (START_INDEX[activePlayer.color] + steps) % 52;
    if (SAFE_INDICES.has(mainIdx)) return;

    players.forEach((other, oIdx) => {
      if (oIdx === current) return;
      other.tokens.forEach((oSteps, otIdx) => {
        if (oSteps >= 0 && oSteps <= 50) {
          const oMain = (START_INDEX[other.color] + oSteps) % 52;
          if (oMain === mainIdx) {
            other.tokens[otIdx] = -1;
            FungAudio.wrong();
            shakeBoard();
            addLog(`💥 ${activePlayer.name} menendang bidak ${other.name} pulang ke markas!`);
          }
        }
      });
    });
  }

  async function moveSelectedToken(tIdx) {
    phase = 'busy';
    const p = players[current];
    updateTokenPositionsAndUI();

    if (p.tokens[tIdx] === -1) {
      p.tokens[tIdx] = 0;
      FungAudio.climb();
      addLog(`${p.name} mengeluarkan Bidak ${tIdx + 1} ke jalur start!`);
      updateTokenPositionsAndUI();
      await wait(280);
    } else {
      addLog(`${p.name} memajukan Bidak ${tIdx + 1} sebanyak ${lastRoll} langkah.`);
      await animateHopSteps(current, tIdx, lastRoll);
    }

    checkCapture(p, tIdx);
    updateTokenPositionsAndUI();

    // Cek Kotak Bintang (Zona Aman + Bonus +1)
    const curStepsCheck = p.tokens[tIdx];
    if (curStepsCheck >= 0 && curStepsCheck <= 50) {
      const mainIdxCheck = (START_INDEX[p.color] + curStepsCheck) % 52;
      if (SAFE_INDICES.has(mainIdxCheck)) {
        FungAudio.twist();
        if (p.tokens[tIdx] + 1 <= 57) {
          addLog(`⭐ ${p.name} dapat Zona Aman + bonus melompat 1 langkah!`);
          actionHint.textContent = `⭐ Boost Bintang! Maju +1 langkah!`;
          await animateHopSteps(current, tIdx, 1);
          checkCapture(p, tIdx);
        } else {
          addLog(`⭐ ${p.name} mendarat di Zona Aman (kebal dari tendangan lawan)!`);
        }
      }
    }

    // Cek Kotak Kuis Edu (❓)
    const curSteps = p.tokens[tIdx];
    if (curSteps >= 0 && curSteps <= 50) {
      const mainIdx = (START_INDEX[p.color] + curSteps) % 52;
      if (QUIZ_INDICES.has(mainIdx)) {
        if (p.isBot) {
          const ok = Math.random() > 0.4;
          if (ok && p.tokens[tIdx] + 2 <= 57) {
            addLog(`🤖 ${p.name} menjawab benar kotak kuis! Bonus +2 langkah.`);
            await animateHopSteps(current, tIdx, 2);
            checkCapture(p, tIdx);
          } else {
            addLog(`🤖 ${p.name} gagal menjawab kotak kuis.`);
          }
        } else {
          const ok = await askQuizModal(getQuestion(), p.name);
          if (ok && p.tokens[tIdx] + 2 <= 57) {
            addLog(`✅ ${p.name} benar! Bonus +2 langkah.`);
            await animateHopSteps(current, tIdx, 2);
            checkCapture(p, tIdx);
          }
        }
        updateTokenPositionsAndUI();
      }
    }

    if (p.tokens[tIdx] === 57) {
      FungAudio.correct();
      addLog(`🏁 Bidak ${tIdx + 1} milik ${p.name} masuk ke markas tengah!`);
    }

    if (p.tokens.every((x) => x === 57)) {
      addLog(`🏆 ${p.name} MENANG!`);
      showWin(p);
      // Skor online hanya untuk Pemain 1 (pemilik akun di perangkat ini)
      if (p === players[0] && !p.isBot) window.recordWin?.('ludo-edu', 100);
      return;
    }

    if (lastRoll === 6) {
      phase = 'roll';
      actionHint.textContent = `Dapat angka 6! ${p.name} lempar dadu lagi.`;
      updateTokenPositionsAndUI();
      if (p.isBot) {
        await wait(650);
        rollDice();
      }
      return;
    }

    current = (current + 1) % players.length;
    phase = 'roll';
    actionHint.textContent = `Giliran ${players[current].name} — lempar dadu!`;
    updateTokenPositionsAndUI();
    if (players[current].isBot) {
      await wait(650);
      rollDice();
    }
  }

  async function rollDice() {
    if (phase !== 'roll') return;
    phase = 'busy';
    const p = players[current];
    rollBtn.disabled = true;

    lastRoll = Math.floor(Math.random() * 6) + 1;
    FungAudio.dice();
    diceEl.classList.remove('rolling');
    void diceEl.offsetWidth;
    diceEl.classList.add('rolling');

    for (let i = 0; i < 4; i++) {
      renderDiceFace(Math.floor(Math.random() * 6) + 1);
      await wait(90);
    }
    renderDiceFace(lastRoll);
    addLog(`🎲 ${p.name} melempar dadu: ${lastRoll}`);

    const movable = getMovableTokens(p, lastRoll);
    if (movable.length === 0) {
      addLog(`${p.name} belum ada bidak yang bisa jalan.`);
      await wait(450);
      current = (current + 1) % players.length;
      phase = 'roll';
      actionHint.textContent = `Giliran ${players[current].name} — lempar dadu!`;
      updateTokenPositionsAndUI();
      if (players[current].isBot) {
        await wait(650);
        rollDice();
      }
      return;
    }

    phase = 'move';
    if (p.isBot) {
      await wait(500);
      await moveSelectedToken(movable[0]);
    } else if (movable.length === 1) {
      actionHint.textContent = `Bidak ${movable[0] + 1} otomatis melompat...`;
      updateTokenPositionsAndUI();
      await wait(300);
      await moveSelectedToken(movable[0]);
    } else {
      actionHint.textContent = `Pilih bidak yang berkedip di papan untuk jalan ${lastRoll} langkah.`;
      updateTokenPositionsAndUI();
    }
  }

  rollBtn.addEventListener('click', () => {
    if (phase === 'roll' && !players[current]?.isBot) rollDice();
  });

  document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'SELECT') return;
    if (gameView.classList.contains('hidden')) return;
    if (modalBackdrop.classList.contains('show')) return;
    if (phase === 'roll' && players[current] && !players[current].isBot) {
      e.preventDefault();
      rollDice();
    }
  });

  document.getElementById('startGameBtn').addEventListener('click', () => {
    FungAudio.click();
    category = document.getElementById('categorySelect').value;
    const inputs = [...nameInputsEl.querySelectorAll('input')];
    players = inputs.map((inp, i) => {
      const isBot = mode === 'bot' && i === 1;
      const name = inp.value.trim() || (isBot ? 'Bot Pintar' : `Pemain ${i + 1}`);
      return { name, isBot, color: COLOR_ORDER[i], tokens: [-1, -1] };
    });

    current = 0;
    phase = 'roll';
    logBox.innerHTML = '';
    renderDiceFace(1);
    buildQuestionDeck();
    buildBoard();
    createTokenElements();
    setupView.classList.add('hidden');
    gameView.classList.remove('hidden');
    actionHint.textContent = `Giliran ${players[0].name} — lempar dadu!`;
    updateTokenPositionsAndUI();
    addLog(`Balapan ${players.length} pemain dimulai! Dapat 6 untuk keluar markas.`);
  });

  document.getElementById('restartBtn').addEventListener('click', () => {
    FungAudio.click();
    clearInterval(timerId);
    gameView.classList.add('hidden');
    setupView.classList.remove('hidden');
  });

  renderNameInputs();
  renderDiceFace(1);
});