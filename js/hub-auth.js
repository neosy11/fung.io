document.addEventListener('DOMContentLoaded', () => {
  const authBtn = document.getElementById('authBtn');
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
  const lbList = document.getElementById('leaderboardList');

  let isRegister = false;
  let currentUser = null;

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

  async function refreshUserUI() {
    currentUser = await ensureAuth();
    if (currentUser) {
      const { data: prof } = await FungDB
        .from('profiles')
        .select('username')
        .eq('id', currentUser.id)
        .maybeSingle();
      authBtn.textContent = `👤 ${prof?.username || 'Akun'}`;
    } else {
      authBtn.textContent = '👤 Masuk';
    }
  }

  authBtn?.addEventListener('click', async () => {
    if (currentUser) {
      if (confirm('Keluar dari akun ini?')) {
        await FungDB.auth.signOut();
        await refreshUserUI();
      }
      return;
    }
    setAuthMode(false);
    backdrop.classList.add('show');
  });

  closeBtn?.addEventListener('click', () => backdrop.classList.remove('show'));
  toggleBtn?.addEventListener('click', () => setAuthMode(!isRegister));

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

  async function renderLeaderboard(game) {
    if (!lbList) return;
    lbList.innerHTML = '<p style="font-size:0.84rem; color:var(--hub-muted);">Memuat...</p>';
    const rows = await getTopLeaderboard(game, 10);
    if (!rows.length) {
      lbList.innerHTML = '<p style="font-size:0.84rem; color:var(--hub-muted);">Belum ada skor tercatat. Jadilah yang pertama!</p>';
      return;
    }
    lbList.innerHTML = rows.map((r, i) => `
      <div class="lb-row">
        <span>#${i + 1} ${r.username}</span>
        <span>${r.score} pts</span>
      </div>
    `).join('');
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
