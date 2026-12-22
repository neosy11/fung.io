document.addEventListener('DOMContentLoaded', () => {
  const authBtn = document.getElementById('authBtn');

  // Modal Login / Daftar
  const backdrop = document.getElementById('authBackdrop');
  const closeBtn = document.getElementById('authCloseBtn');
  const form = document.getElementById('authForm');
  const titleEl = document.getElementById('authTitle');
  const usernameInput = document.getElementById('authUsername');
  const emailInput = document.getElementById('authEmail');
  const passInput = document.getElementById('authPassword');
  const errorEl = document.getElementById('authError');
  const submitBtn = document.getElementById('authSubmitBtn');
  const toggleText = document.getElementById('authToggleText');
  const toggleBtn = document.getElementById('authToggleBtn');

  // Modal Pengaturan Akun
  const accBackdrop = document.getElementById('accountBackdrop');
  const accCloseBtn = document.getElementById('accountCloseBtn');
  const accForm = document.getElementById('accountForm');
  const accAvatar = document.getElementById('accAvatarPreview');
  const accEmail = document.getElementById('accEmailDisplay');
  const accSyncStatus = document.getElementById('accSyncStatus');
  const accUsername = document.getElementById('accUsernameInput');
  const accFeedback = document.getElementById('accFeedback');
  const accSaveBtn = document.getElementById('accSaveBtn');
  const accSyncBtn = document.getElementById('accSyncBtn');
  const accLogoutBtn = document.getElementById('accLogoutBtn');

  // Leaderboard
  const lbList = document.getElementById('leaderboardList');

  let isRegister = false;
  let currentUser = null;
  let currentProfile = null;
  let selectedColor = '#ff5c35';

  function setAuthMode(register) {
    isRegister = register;
    titleEl.textContent = register ? 'Daftar Akun Baru' : 'Masuk ke fung.io';
    submitBtn.textContent = register ? 'Daftar Sekarang' : 'Masuk';
    toggleText.textContent = register ? 'Sudah punya akun?' : 'Belum punya akun?';
    toggleBtn.textContent = register ? 'Masuk di sini' : 'Daftar di sini';
    usernameInput.classList.toggle('hidden', !register);
    usernameInput.required = register;
    errorEl.classList.add('hidden');
  }

  function setSwatchActive(color) {
    selectedColor = color || '#ff5c35';
    if (accAvatar) accAvatar.style.background = selectedColor;
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color === selectedColor);
    });
  }

  function showFeedback(msg, isError = false) {
    if (!accFeedback) return;
    accFeedback.textContent = msg;
    accFeedback.classList.toggle('error', isError);
    accFeedback.classList.remove('hidden');
  }

  async function refreshUserUI() {
    currentUser = await ensureAuth();
    if (currentUser) {
      const { data: prof } = await FungDB
        .from('profiles')
        .select('username, avatar_color')
        .eq('id', currentUser.id)
        .maybeSingle();

      currentProfile = prof || { username: 'Pemain', avatar_color: '#ff5c35' };
      if (authBtn) authBtn.textContent = currentProfile.username;
    } else {
      currentProfile = null;
      if (authBtn) authBtn.textContent = 'Masuk';
    }
  }

  // Klik tombol akun di navbar
  authBtn?.addEventListener('click', () => {
    if (currentUser && accBackdrop) {
      accEmail.textContent = currentUser.email || '';
      accUsername.value = currentProfile?.username || '';
      accAvatar.textContent = (currentProfile?.username || 'U').charAt(0).toUpperCase();
      setSwatchActive(currentProfile?.avatar_color || '#ff5c35');
      accFeedback?.classList.add('hidden');
      accBackdrop.classList.add('show');
      return;
    }
    setAuthMode(false);
    backdrop?.classList.add('show');
  });

  // Tutup modal
  closeBtn?.addEventListener('click', () => backdrop?.classList.remove('show'));
  accCloseBtn?.addEventListener('click', () => accBackdrop?.classList.remove('show'));
  toggleBtn?.addEventListener('click', () => setAuthMode(!isRegister));

  // Tutup saat klik area luar modal
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) backdrop.classList.remove('show');
  });
  accBackdrop?.addEventListener('click', (e) => {
    if (e.target === accBackdrop) accBackdrop.classList.remove('show');
  });

  // Login / Daftar
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.classList.add('hidden');
    submitBtn.disabled = true;

    const email = emailInput.value.trim();
    const password = passInput.value;

    try {
      if (isRegister) {
        const username = usernameInput.value.trim();
        const { data, error } = await FungDB.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user) {
          await FungDB.from('profiles').insert({ id: data.user.id, username });
          if (typeof FungStats !== 'undefined') {
            await syncProgressToCloud(data.user.id, FungStats.load());
          }
        }
      } else {
        const { error } = await FungDB.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      backdrop.classList.remove('show');
      await refreshUserUI();
    } catch (err) {
      errorEl.textContent = err.message || 'Terjadi kesalahan.';
      errorEl.classList.remove('hidden');
    } finally {
      submitBtn.disabled = false;
    }
  });

  // Pilih warna avatar
  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => setSwatchActive(btn.dataset.color));
  });

  accUsername?.addEventListener('input', () => {
    const val = accUsername.value.trim();
    if (accAvatar) accAvatar.textContent = val ? val.charAt(0).toUpperCase() : 'U';
  });

  // Simpan perubahan profil
  accForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const newName = accUsername.value.trim();
    if (!newName) return;

    accSaveBtn.disabled = true;
    const { error } = await FungDB
      .from('profiles')
      .upsert({
        id: currentUser.id,
        username: newName,
        avatar_color: selectedColor
      });

    accSaveBtn.disabled = false;
    if (error) {
      showFeedback(error.message || 'Gagal menyimpan perubahan.', true);
      return;
    }
    await refreshUserUI();
    showFeedback('Profil berhasil diperbarui.');
  });

  // Sinkronisasi manual ke Supabase
  accSyncBtn?.addEventListener('click', async () => {
    if (!currentUser || typeof FungStats === 'undefined') return;
    accSyncBtn.disabled = true;
    await syncProgressToCloud(currentUser.id, FungStats.load());
    if (accSyncStatus) accSyncStatus.textContent = 'Tersinkronisasi baru saja';
    accSyncBtn.disabled = false;
    showFeedback('Progres lokal berhasil dikirim ke cloud.');
  });

  // Keluar
  accLogoutBtn?.addEventListener('click', async () => {
    await FungDB.auth.signOut();
    accBackdrop?.classList.remove('show');
    await refreshUserUI();
  });

  // Render Leaderboard
  async function renderLeaderboard(game) {
    if (!lbList) return;
    lbList.innerHTML = '<p style="font-size:0.84rem; color:var(--hub-muted);">Memuat...</p>';
    const rows = await getTopLeaderboard(game, 10);
    if (!rows.length) {
      lbList.innerHTML = '<p style="font-size:0.84rem; color:var(--hub-muted);">Belum ada skor tercatat. Jadilah yang pertama!</p>';
      return;
    }
    // textContent: username dari database tampil sebagai teks biasa, bukan HTML
    lbList.replaceChildren(...rows.map((r, i) => {
      const row = document.createElement('div');
      row.className = 'lb-row';
      const name = document.createElement('span');
      name.textContent = `#${i + 1} ${r.username}`;
      const score = document.createElement('span');
      score.textContent = `${r.score} pts`;
      row.append(name, score);
      return row;
    }));
  }

  document.querySelectorAll('[data-lb]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-lb]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderLeaderboard(btn.dataset.lb);
    });
  });

  refreshUserUI();
  renderLeaderboard('ular-tangga');
});
