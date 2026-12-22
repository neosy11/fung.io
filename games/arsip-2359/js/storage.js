// Satu-satunya pintu simpan/muat. Untuk pindah ke Supabase, cukup ubah file ini.
const KEY = 'fung_arsip2359_v1';
const VERSION = 1;
let memory = null; // cadangan kalau localStorage diblokir

const fresh = () => ({
  v: VERSION, name: '', build: 'analis', mode: 'ujian', muted: false,
  hp: null, mp: null, xp: 0, shards: 0,
  upgrades: { sight: 0, scan: 0, retreat: 0 },
  cleared: [], recent: [], seen: {}, history: {}, bestiary: {}
});

function migrate(data) {
  if (!data || typeof data !== 'object') return fresh();
  const base = fresh();
  return { ...base, ...data, upgrades: { ...base.upgrades, ...data.upgrades }, v: VERSION };
}

export function loadProfile() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return migrate(JSON.parse(raw));
  } catch (_) {}
  return memory ? migrate(memory) : fresh();
}

export function saveProfile(profile) {
  memory = profile;
  try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch (_) {}
}

// result: { id, subtest, correct, skipped, time, target, trap }
export function recordAnswer(profile, r) {
  const h = profile.history[r.subtest] ||= { n: 0, correct: 0, fast: 0, mistakes: 0 };
  if (!r.skipped) {
    h.n++;
    if (r.correct) h.correct++;
    if (r.correct && r.time <= r.target * 0.45) h.fast++;
    // jebakan yang dipilih, atau salah karena terburu-buru
    if (!r.correct && (r.trap || r.time < r.target * 0.2)) h.mistakes++;
  }
  profile.seen[r.id] = (profile.seen[r.id] || 0) + 1;
  if (!r.correct) profile.bestiary[r.id] = { status: 'sealed', misses: (profile.bestiary[r.id]?.misses || 0) + 1 };
  saveProfile(profile);
}

export function getBestiaryQueue(profile) {
  return Object.entries(profile.bestiary)
    .map(([id, e]) => ({ id, ...e }))
    .sort((a, b) => (a.status === 'solved') - (b.status === 'solved') || b.misses - a.misses);
}

export function resetProgress() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch (_) {}
}
