// Tambahkan di dalam DOMContentLoaded js/hub-auth.js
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

  let selectedColor = '#ff5c35';
  let currentProfile = null;

  function setSwatchActive(color) {
    selectedColor = color || '#ff5c35';
    accAvatar.style.background = selectedColor;
    document.querySelectorAll('.swatch-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color === selectedColor);
    });
  }

  function showFeedback(msg, isError = false) {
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
      authBtn.textContent = currentProfile.username;
    } else {
      currentProfile = null;
      authBtn.textContent = 'Masuk';
    }
  }

  // Buka Pengaturan Akun saat sudah login
  authBtn?.addEventListener('click', () => {
    if (currentUser) {
      accEmail.textContent = currentUser.email || '';
      accUsername.value = currentProfile?.username || '';
      accAvatar.textContent = (currentProfile?.username || 'U').charAt(0).toUpperCase();
      setSwatchActive(currentProfile?.avatar_color || '#ff5c35');
      accFeedback.classList.add('hidden');
      accBackdrop.classList.add('show');
      return;
    }
    setAuthMode(false);
    backdrop.classList.add('show');
  });

  accCloseBtn?.addEventListener('click', () => accBackdrop.classList.remove('show'));

  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => setSwatchActive(btn.dataset.color));
  });

  accUsername?.addEventListener('input', () => {
    const val = accUsername.value.trim();
    accAvatar.textContent = val ? val.charAt(0).toUpperCase() : 'U';
  });

  // Simpan perubahan username & warna avatar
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

  // Sinkronisasi manual progres lokal ke Supabase
  accSyncBtn?.addEventListener('click', async () => {
    if (!currentUser || typeof FungStats === 'undefined') return;
    accSyncBtn.disabled = true;
    await syncProgressToCloud(currentUser.id, FungStats.load());
    accSyncStatus.textContent = 'Tersinkronisasi baru saja';
    accSyncBtn.disabled = false;
    showFeedback('Progres lokal berhasil dikirim ke cloud.');
  });

  // Keluar dari akun
  accLogoutBtn?.addEventListener('click', async () => {
    await FungDB.auth.signOut();
    accBackdrop.classList.remove('show');
    await refreshUserUI();
  });
