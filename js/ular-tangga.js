// js/ular-tangga.js
document.addEventListener('DOMContentLoaded', () => {
  const boardEl = document.getElementById('board');
  const rollBtn = document.getElementById('rollBtn');
  const diceEl = document.getElementById('dice');
  const turnText = document.getElementById('turnText');
  const logEl = document.getElementById('gameLog');
  const resetBtn = document.getElementById('resetBtn');

  // Modal Twist / Kuis (opsional jika ada di HTML)
  const twistModal = document.getElementById('twistModal');
  const twistTitle = document.getElementById('twistTitle');
  const twistDesc = document.getElementById('twistDesc');
  const twistOptions = document.getElementById('twistOptions');

  // Konfigurasi Ular & Tangga (start -> end)
  const LADDERS = {
    4: 14,
    9: 31,
    20: 38,
    28: 84,
    40: 59,
    51: 67,
    63: 81,
    71: 91
  };

  const SNAKES = {
    17: 7,
    54: 34,
    62: 19,
    64: 60,
    87: 24,
    93: 73,
    95: 75,
    99: 78
  };

  // Petak Twist (pertanyaan/efek kejutan)
  const TWIST_TILES = [12, 25, 36, 48, 56, 70, 82, 90];

  const QUIZ_POOL = [
    {
      q: 'Berapa hasil dari 12 × 8 - 16?',
      opts: ['72', '80', '88', '96'],
      ans: 1
    },
    {
      q: 'Planet manakah yang paling dekat dengan Matahari?',
      opts: ['Venus', 'Mars', 'Merkurius', 'Bumi'],
      ans: 2
    },
    {
      q: 'Ibu kota negara Jepang adalah...',
      opts: ['Osaka', 'Kyoto', 'Tokyo', 'Nagoya'],
      ans: 2
    },
    {
      q: 'Berapa jumlah sisi pada sebuah segi delapan (oktagon)?',
      opts: ['6', '7', '8', '9'],
      ans: 2
    },
    {
      q: 'Air mendidih pada suhu ... derajat Celsius (tekanan normal).',
      opts: ['80', '90', '100', '110'],
      ans: 2
    },
    {
      q: 'Jika 3x = 27, maka nilai x adalah...',
      opts: ['6', '7', '8', '9'],
      ans: 3
    }
  ];

  // State permainan
  let players = [
    { id: 1, name: 'Pemain 1', pos: 1, color: '#ff5c35' },
    { id: 2, name: 'Pemain 2', pos: 1, color: '#3b82f6' }
  ];
  let currentTurn = 0;
  let isRolling = false;
  let gameOver = false;
  let turnCount = 0;

  function addLog(msg) {
    if (!logEl) return;
    const item = document.createElement('div');
    item.className = 'log-item';
    item.textContent = msg;
    logEl.prepend(item);
    while (logEl.children.length > 8) {
      logEl.removeChild(logEl.lastChild);
    }
  }

  function updateTurnUI() {
    if (!turnText) return;
    const p = players[currentTurn];
    turnText.textContent = `Giliran: ${p.name} (Petak ${p.pos})`;
  }

  function buildBoard() {
    if (!boardEl) return;
    boardEl.innerHTML = '';

    for (let row = 9; row >= 0; row--) {
      const isReverse = row % 2 === 1;
      for (let col = 0; col < 10; col++) {
        const num = row * 10 + (isReverse ? 10 - col : col + 1);
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.num = num;

        if (LADDERS[num]) cell.classList.add('cell-ladder');
        if (SNAKES[num]) cell.classList.add('cell-snake');
        if (TWIST_TILES.includes(num)) cell.classList.add('cell-twist');

        const label = document.createElement('span');
        label.className = 'cell-num';
        label.textContent = num;
        cell.appendChild(label);

        if (LADDERS[num]) {
          const tag = document.createElement('span');
          tag.className = 'cell-tag tag-ladder';
          tag.textContent = `↑${LADDERS[num]}`;
          cell.appendChild(tag);
        } else if (SNAKES[num]) {
          const tag = document.createElement('span');
          tag.className = 'cell-tag tag-snake';
          tag.textContent = `↓${SNAKES[num]}`;
          cell.appendChild(tag);
        } else if (TWIST_TILES.includes(num)) {
          const tag = document.createElement('span');
          tag.className = 'cell-tag tag-twist';
          tag.textContent = '?';
          cell.appendChild(tag);
        }

        const tokenWrap = document.createElement('div');
        tokenWrap.className = 'cell-tokens';
        cell.appendChild(tokenWrap);

        boardEl.appendChild(cell);
      }
    }
    renderTokens();
  }

  function renderTokens() {
    document.querySelectorAll('.cell-tokens').forEach((w) => (w.innerHTML = ''));
    players.forEach((p) => {
      const cell = boardEl?.querySelector(`.cell[data-num="${p.pos}"] .cell-tokens`);
      if (!cell) return;
      const dot = document.createElement('span');
      dot.className = 'token';
      dot.style.background = p.color;
      dot.title = p.name;
      cell.appendChild(dot);
    });
  }

  function openTwistQuiz(player, onDone) {
    if (!twistModal || !twistTitle || !twistDesc || !twistOptions) {
      onDone();
      return;
    }

    const q = QUIZ_POOL[Math.floor(Math.random() * QUIZ_POOL.length)];
    twistTitle.textContent = 'Petak Twist';
    twistDesc.textContent = q.q;
    twistOptions.innerHTML = '';

    q.opts.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-ghost';
      btn.textContent = opt;
      btn.addEventListener('click', () => {
        twistModal.classList.remove('show');
        if (idx === q.ans) {
          player.pos = Math.min(100, player.pos + 3);
          addLog(`${player.name} menjawab benar! Maju bonus +3 ke petak ${player.pos}.`);
        } else {
          player.pos = Math.max(1, player.pos - 2);
          addLog(`${player.name} kurang tepat. Mundur -2 ke petak ${player.pos}.`);
        }
        renderTokens();
        onDone();
      });
      twistOptions.appendChild(btn);
    });

    twistModal.classList.add('show');
  }

  async function handleWin(player) {
    gameOver = true;
    if (rollBtn) rollBtn.disabled = true;

    // Skor dasar 120 + bonus kecepatan
    const speedBonus = Math.max(0, 60 - turnCount * 2);
    const finalScore = 120 + speedBonus;

    addLog(`${player.name} menang! Skor: ${finalScore} pts.`);
    if (turnText) turnText.textContent = `${player.name} Menang (${finalScore} pts)`;

    // Kirim skor ke Supabase Leaderboard Global
    if (typeof window.recordWin === 'function') {
      await window.recordWin('ular-tangga', finalScore);
    }
  }

  function nextTurn() {
    if (gameOver) return;
    currentTurn = (currentTurn + 1) % players.length;
    updateTurnUI();
    isRolling = false;
    if (rollBtn) rollBtn.disabled = false;
  }

  function rollDice() {
    if (isRolling || gameOver) return;
    isRolling = true;
    if (rollBtn) rollBtn.disabled = true;
    turnCount++;

    const roll = Math.floor(Math.random() * 6) + 1;
    if (diceEl) diceEl.textContent = roll;

    const p = players[currentTurn];
    const target = p.pos + roll;

    if (target > 100) {
      addLog(`${p.name} melempar ${roll}, melewati 100 sehingga tetap di ${p.pos}.`);
      setTimeout(nextTurn, 400);
      return;
    }

    p.pos = target;
    addLog(`${p.name} melempar ${roll} dan maju ke petak ${p.pos}.`);
    renderTokens();

    if (LADDERS[p.pos]) {
      const dest = LADDERS[p.pos];
      addLog(`${p.name} naik tangga dari ${p.pos} ke ${dest}.`);
      p.pos = dest;
      renderTokens();
    } else if (SNAKES[p.pos]) {
      const dest = SNAKES[p.pos];
      addLog(`${p.name} turun ular dari ${p.pos} ke ${dest}.`);
      p.pos = dest;
      renderTokens();
    }

    if (p.pos === 100) {
      handleWin(p);
      return;
    }

    if (TWIST_TILES.includes(p.pos)) {
      openTwistQuiz(p, () => {
        if (p.pos === 100) handleWin(p);
        else nextTurn();
      });
      return;
    }

    setTimeout(nextTurn, 350);
  }

  function resetGame() {
    players.forEach((p) => (p.pos = 1));
    currentTurn = 0;
    isRolling = false;
    gameOver = false;
    turnCount = 0;
    if (diceEl) diceEl.textContent = '-';
    if (rollBtn) rollBtn.disabled = false;
    if (logEl) logEl.innerHTML = '';
    addLog('Permainan baru dimulai.');
    renderTokens();
    updateTurnUI();
  }

  rollBtn?.addEventListener('click', rollDice);
  resetBtn?.addEventListener('click', resetGame);

  buildBoard();
  updateTurnUI();
  addLog('Permainan siap dimulai.');
});
