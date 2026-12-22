// js/supabase-client.js
const SUPABASE_URL = 'https://hvgyzwzjqijcaenbxhjl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_WRP4Uiwjz7iVp5zMz1PQIg_dJcoQyVY';

window.FungDB = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Helper: cek user login atau buat sesi tamu
async function ensureAuth() {
  const { data: { session } } = await FungDB.auth.getSession();
  return session?.user || null;
}

// Helper: simpan / sinkronkan progres ke cloud
async function syncProgressToCloud(userId, localStats) {
  const payload = {
    user_id: userId,
    wins_ular: localStats.wins?.ular || 0,
    wins_ludo: localStats.wins?.ludo || 0,
    misteri_solved: JSON.parse(localStorage.getItem('fung_misteri_solved_v1') || '[]'),
    sirkuit_done: JSON.parse(localStorage.getItem('fung_labirin_sirkuit_v1') || '[]'),
    unlocked_badges: localStats.unlocked || [],
    daily_date: localStats.daily?.date || null,
    daily_done: !!localStats.daily?.done,
    updated_at: new Date().toISOString()
  };

  const { error } = await FungDB
    .from('player_progress')
    .upsert(payload, { onConflict: 'user_id' });

  if (error) console.error('Gagal sync ke Supabase:', error.message);
}

// Helper: kirim skor ke leaderboard global
async function submitScore(game, score, username = 'Pemain') {
  const user = await ensureAuth();
  if (!user) return;
  await FungDB.from('leaderboard').insert({
    user_id: user.id,
    username,
    game,
    score
  });
}

// Helper: ambil top 10 leaderboard
async function getTopLeaderboard(game, limit = 10) {
  const { data, error } = await FungDB
    .from('leaderboard')
    .select('username, score, created_at')
    .eq('game', game)
    .order('score', { ascending: false })
    .limit(limit);
  return error ? [] : data;
}

// Kirim skor ke Supabase kalau user sedang login
async function recordWin(gameKey, score = 100) {
  const user = await ensureAuth();
  if (!user) return;

  const { data: prof } = await FungDB
    .from('profiles')
    .select('username')
    .eq('id', user.id)
    .maybeSingle();

  const uname = prof?.username || 'Pemain';
  await submitScore(gameKey, score, uname);
}
