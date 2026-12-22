window.FungAudio = (() => {
  const PREF_KEY = 'fung_audio_prefs_v1';

  const defaultPrefs = {
    sfxMuted: false,
    bgmEnabled: true,
    bgmVolume: 0.35, // 0.0 - 1.0
    bgmTrack: 'auto' // 'auto' | 'lobby' | 'game' | 'mystery'
  };

  let prefs = { ...defaultPrefs };
  try {
    const saved = JSON.parse(localStorage.getItem(PREF_KEY));
    if (saved) prefs = { ...defaultPrefs, ...saved };
  } catch {}

  let ctx = null;
  let bgmTimer = null;
  let stepIndex = 0;
  let isPlayingBgm = false;

  function savePrefs() {
    localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
  }

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // ===== SFX =====
  function tone(freq, duration = 0.12, type = 'sine', gainVal = 0.12, delay = 0) {
    if (prefs.sfxMuted) return;
    const c = getCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime + delay);
    gain.gain.setValueAtTime(gainVal, c.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime + delay);
    osc.stop(c.currentTime + delay + duration);
  }

  // ===== BGM Prosedural =====
  const TRACKS = {
    lobby: {
      tempoMs: 420,
      wave: 'triangle',
      notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0],
      bass:  [130.81, 0,      130.81, 0,      146.83, 0,      146.83, 0]
    },
    game: {
      tempoMs: 320,
      wave: 'sine',
      notes: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0, 329.63, 293.66],
      bass:  [164.81, 0,     196.0, 0,      220.0, 0,     196.0,  0]
    },
    mystery: {
      tempoMs: 520,
      wave: 'sine',
      notes: [220.0, 261.63, 246.94, 196.0, 220.0, 0, 174.61, 164.81],
      bass:  [110.0, 0,      0,      98.0,  110.0, 0, 87.31,  0]
    }
  };

  function detectTrack() {
    if (prefs.bgmTrack !== 'auto') return prefs.bgmTrack;
    const path = window.location.pathname.toLowerCase();
    if (path.includes('misteri-logika')) return 'mystery';
    if (path.includes('ular-tangga')) return 'game';
    return 'lobby';
  }

  function playBgmNote(freq, durationSec, wave, vol) {
    if (!freq || !prefs.bgmEnabled || prefs.bgmVolume <= 0) return;
    const c = getCtx();
    if (!c || c.state !== 'running') return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.linearRampToValueAtTime(vol, c.currentTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + durationSec + 0.02);
  }

  function startBgmLoop() {
    stopBgmLoop();
    if (!prefs.bgmEnabled) return;
    isPlayingBgm = true;
    const trackKey = detectTrack();
    const track = TRACKS[trackKey] || TRACKS.lobby;
    const dur = track.tempoMs / 1000;

    bgmTimer = setInterval(() => {
      if (!prefs.bgmEnabled) return;
      const n = track.notes[stepIndex % track.notes.length];
      const b = track.bass[stepIndex % track.bass.length];
      const v = prefs.bgmVolume * 0.12;
      playBgmNote(n, dur * 0.9, track.wave, v);
      playBgmNote(b, dur * 1.4, 'triangle', v * 0.65);
      stepIndex++;
    }, track.tempoMs);
  }

  function stopBgmLoop() {
    if (bgmTimer) {
      clearInterval(bgmTimer);
      bgmTimer = null;
    }
    isPlayingBgm = false;
  }

  // Browser mewajibkan interaksi user pertama untuk membuka AudioContext
  function unlockAudioOnce() {
    const c = getCtx();
    if (c && c.state === 'suspended') {
      c.resume().then(() => {
        if (prefs.bgmEnabled && !isPlayingBgm) startBgmLoop();
      });
    } else if (prefs.bgmEnabled && !isPlayingBgm) {
      startBgmLoop();
    }
  }

  // ===== UI Setting Audio Otomatis di Navbar =====
  function mountAudioSettingsUI() {
    const navActions = document.querySelector('.nav-actions');
    if (!navActions || document.getElementById('audioSettingsBtn')) return;

    const btn = document.createElement('button');
    btn.id = 'audioSettingsBtn';
    btn.className = 'icon-btn';
    btn.title = 'Pengaturan Musik & Suara';
    btn.textContent = prefs.bgmEnabled ? '🎵' : '🎶';
    navActions.appendChild(btn);

    const panel = document.createElement('div');
    panel.id = 'audioSettingsPanel';
    panel.className = 'audio-popover hidden';
    panel.innerHTML = `
      <div class="ap-title">Pengaturan Audio</div>
      <label class="ap-row">
        <span>Musik Latar (BGM)</span>
        <input type="checkbox" id="apBgmToggle" ${prefs.bgmEnabled ? 'checked' : ''} />
      </label>
      <label class="ap-row">
        <span>Efek Suara (SFX)</span>
        <input type="checkbox" id="apSfxToggle" ${!prefs.sfxMuted ? 'checked' : ''} />
      </label>
      <div class="ap-col">
        <div class="ap-label-row">
          <span>Volume Musik</span>
          <strong id="apVolVal">${Math.round(prefs.bgmVolume * 100)}%</strong>
        </div>
        <input type="range" id="apVolRange" min="0" max="100" value="${Math.round(prefs.bgmVolume * 100)}" />
      </div>
      <div class="ap-col">
        <span>Suasana Musik</span>
        <select id="apTrackSelect">
          <option value="auto">Otomatis (Sesuai Halaman)</option>
          <option value="lobby">Santai (Lobby)</option>
          <option value="game">Seru (Board Game)</option>
          <option value="mystery">Misteri (Detektif)</option>
        </select>
      </div>
    `;
    document.body.appendChild(panel);

    const bgmToggle = panel.querySelector('#apBgmToggle');
    const sfxToggle = panel.querySelector('#apSfxToggle');
    const volRange = panel.querySelector('#apVolRange');
    const volVal = panel.querySelector('#apVolVal');
    const trackSelect = panel.querySelector('#apTrackSelect');
    const muteBtn = document.getElementById('muteBtn');

    trackSelect.value = prefs.bgmTrack;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      unlockAudioOnce();
      panel.classList.toggle('hidden');
      const rect = btn.getBoundingClientRect();
      panel.style.top = `${rect.bottom + 10}px`;
      panel.style.right = `${Math.max(16, window.innerWidth - rect.right)}px`;
    });

    document.addEventListener('click', (e) => {
      if (!panel.contains(e.target) && e.target !== btn) {
        panel.classList.add('hidden');
      }
    });

    bgmToggle.addEventListener('change', () => {
      prefs.bgmEnabled = bgmToggle.checked;
      btn.textContent = prefs.bgmEnabled ? '🎵' : '🎶';
      savePrefs();
      if (prefs.bgmEnabled) {
        unlockAudioOnce();
        startBgmLoop();
      } else {
        stopBgmLoop();
      }
    });

    sfxToggle.addEventListener('change', () => {
      prefs.sfxMuted = !sfxToggle.checked;
      if (muteBtn) muteBtn.textContent = prefs.sfxMuted ? '🔇' : '🔊';
      savePrefs();
    });

    volRange.addEventListener('input', () => {
      prefs.bgmVolume = Number(volRange.value) / 100;
      volVal.textContent = `${volRange.value}%`;
      savePrefs();
    });

    trackSelect.addEventListener('change', () => {
      prefs.bgmTrack = trackSelect.value;
      savePrefs();
      if (prefs.bgmEnabled) {
        stepIndex = 0;
        startBgmLoop();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountAudioSettingsUI();
    document.addEventListener('pointerdown', unlockAudioOnce, { once: true });
    document.addEventListener('keydown', unlockAudioOnce, { once: true });
  });

  return {
    isMuted: () => prefs.sfxMuted,
    toggleMute() {
      prefs.sfxMuted = !prefs.sfxMuted;
      savePrefs();
      const sfxToggle = document.getElementById('apSfxToggle');
      if (sfxToggle) sfxToggle.checked = !prefs.sfxMuted;
      return prefs.sfxMuted;
    },
    click: () => tone(520, 0.06, 'triangle', 0.08),
    dice: () => {
      for (let i = 0; i < 4; i++) tone(260 + i * 70, 0.05, 'square', 0.04, i * 0.06);
    },
    step: () => tone(420, 0.07, 'sine', 0.07),
    correct: () => {
      tone(523, 0.12, 'triangle', 0.12, 0);
      tone(659, 0.14, 'triangle', 0.12, 0.09);
      tone(784, 0.22, 'triangle', 0.14, 0.18);
    },
    wrong: () => {
      tone(220, 0.18, 'sawtooth', 0.09, 0);
      tone(175, 0.25, 'sawtooth', 0.09, 0.12);
    },
    twist: () => {
      tone(600, 0.1, 'sine', 0.1, 0);
      tone(900, 0.16, 'sine', 0.1, 0.08);
    },
    climb: () => {
      [350, 440, 523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.1, i * 0.08));
    },
    slide: () => {
      [520, 430, 340, 260, 190].forEach((f, i) => tone(f, 0.14, 'sawtooth', 0.06, i * 0.08));
    },
    win: () => {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.12));
    }
  };
})();