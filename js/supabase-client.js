// js/supabase-client.js
const SUPABASE_URL = 'https://hvgyzwzjqijcaenbxhjl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WRP4Uiwjz7iVp5zMz1PQIg_dJcoQyVY';

window.FungDB = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// 1. Cek sesi user yang sedang login
async function ensureAuth() {
  const { data: { session } } = await FungDB.auth.getSession();
  return session?.user || null;
}

// 2. Ambil username dari tabel profiles
async function getCurrentUsername(userId) {
  const { data } = await FungDB
    .from('profiles')
    .select('username')
    .eq('id', userId)
    .maybeSingle();
  return data?.username || 'Pemain';
}

// 3. Simpan / perbarui skor ke leaderboard global
async function submitScore(game, score, username = 'Pemain') {
  const user = await ensureAuth();
  if (!user) return { error: 'Belum login' };

  const { error } = await FungDB.from('leaderboard').insert({
    user_id: user.id,
    username,
    game,
    score
  });

  if (error) console.error('Gagal submit skor:', error.message);
  return { error };
}

// 4. Helper praktis untuk dipanggil saat menang di semua game
async function recordWin(gameKey, score = 100) {
  const user = await ensureAuth();
  if (!user) return;
  const username = await getCurrentUsername(user.id);
  await submitScore(gameKey, score, username);
}

// 5. Ambil top leaderboard untuk ditampilkan di index.html
async function getTopLeaderboard(game, limit = 10) {
  const { data, error } = await FungDB
    .from('leaderboard')
    .select('user_id, username, score, created_at')
    .eq('game', game)
    .order('score', { ascending: false })
    .limit(1000);

  if (error) return [];

  // Data sudah urut skor, jadi baris pertama tiap akun = skor terbaiknya
  const seen = new Set();
  return data
    .filter((r) => !seen.has(r.user_id) && seen.add(r.user_id))
    .slice(0, limit);
}

// 6. Sinkronisasi otomatis progres localStorage (Labirin Sirkuit & Misteri Logika)
//    ke Leaderboard supaya progres lama yang sudah 6/6 langsung masuk!
async function syncLocalProgressToLeaderboard() {
  const user = await ensureAuth();
  if (!user) return;

  const username = await getCurrentUsername(user.id);

  // Cek progres Labirin Sirkuit (6 level x 100 pts)
  const sirkuitDone = JSON.parse(localStorage.getItem('fung_labirin_sirkuit_v1') || '[]');
  if (sirkuitDone.length > 0 && !localStorage.getItem('fung_synced_sirkuit_' + sirkuitDone.length)) {
    const { error } = await submitScore('labirin-sirkuit', sirkuitDone.length * 100, username);
    if (!error) localStorage.setItem('fung_synced_sirkuit_' + sirkuitDone.length, '1');
  }

  // Cek progres Misteri Logika (6 kasus x 100 pts)
  const misteriSolved = JSON.parse(localStorage.getItem('fung_misteri_solved_v1') || '[]');
  if (misteriSolved.length > 0 && !localStorage.getItem('fung_synced_misteri_' + misteriSolved.length)) {
    const { error } = await submitScore('misteri-logika', misteriSolved.length * 100, username);
    if (!error) localStorage.setItem('fung_synced_misteri_' + misteriSolved.length, '1');
  }
}

// Ekspos ke window agar mudah dipanggil dari semua file game
window.ensureAuth = ensureAuth;
window.submitScore = submitScore;
window.recordWin = recordWin;
window.getTopLeaderboard = getTopLeaderboard;
window.syncLocalProgressToLeaderboard = syncLocalProgressToLeaderboard;

// Kirim progres lama yang belum masuk leaderboard setiap halaman dibuka
document.addEventListener('DOMContentLoaded', syncLocalProgressToLeaderboard);
