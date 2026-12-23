// Subtes SNBT & sektor dungeon. Sektor baru: isi `nodes` lalu set `locked: false`.
export const SUBTESTS = {
  PU:  { name: 'Penalaran Umum', attr: 'atk' },
  PPU: { name: 'Pengetahuan & Pemahaman Umum', attr: 'focus' },
  PBM: { name: 'Pemahaman Bacaan & Menulis', attr: 'focus' },
  PK:  { name: 'Pengetahuan Kuantitatif', attr: 'atk' },
  LBI: { name: 'Literasi Bahasa Indonesia', attr: 'focus' },
  LBE: { name: 'Literasi Bahasa Inggris', attr: 'focus' },
  PM:  { name: 'Penalaran Matematika', attr: 'atk' }
};

const battle = (id, name, monster, subtests) => ({ id, type: 'battle', name, monster, subtests });

export const SECTORS = [
  {
    id: 's01', name: 'Perpustakaan Tengah Malam', locked: false,
    // Pemanasan: soal dasar, waktu longgar, musuh lunak
    difficulty: 1, hpScale: 0.7, attackScale: 0.6, timeScale: 1.3,
    nodes: [
      battle('s01-n1', 'Meja Peminjaman', 'silogisme', ['PU']),
      battle('s01-n2', 'Lorong Mading', 'slogan', ['PPU']),
      battle('s01-n3', 'Rak Fiksi Tanpa Ujung', 'labirin', ['LBI']),
      battle('s01-n4', 'Ruang Jam Mati', 'jamPasir', ['PK', 'PM']),
      { id: 's01-n5', type: 'checkpoint', name: 'Pojok Baca' },
      battle('s01-n6', 'Arsip Jurnal Asing', 'labirin', ['LBE']),
      battle('s01-n7', 'Ruang Skripsi Terbengkalai', 'slogan', ['PBM']),
      {
        id: 's01-n8', type: 'boss', name: 'Rak Terlarang', monster: 'penjaga',
        phases: [
          { name: 'Segel Logika', subtests: ['PU', 'PPU', 'PBM'] },
          { name: 'Segel Literasi', subtests: ['LBI', 'LBE'] },
          { name: 'Segel Angka', subtests: ['PK', 'PM'] }
        ]
      }
    ]
  },
  { id: 's02', name: 'Aula Pengetahuan Umum', locked: true, difficulty: 1, hpScale: 0.85, attackScale: 0.8, timeScale: 1.2, nodes: [] },
  { id: 's03', name: 'Studio Bacaan & Naskah', locked: true, difficulty: 2, hpScale: 0.9, attackScale: 0.9, timeScale: 1.1, nodes: [] },
  { id: 's04', name: 'Laboratorium Angka', locked: true, difficulty: 2, hpScale: 1, attackScale: 1, timeScale: 1, nodes: [] },
  { id: 's05', name: 'Ruang Baca Nusantara', locked: true, difficulty: 2, hpScale: 1.05, attackScale: 1.05, timeScale: 1, nodes: [] },
  { id: 's06', name: 'Menara Bahasa', locked: true, difficulty: 3, hpScale: 1.1, attackScale: 1.1, timeScale: 1, nodes: [] },
  { id: 's07', name: 'Observatorium Model', locked: true, difficulty: 3, hpScale: 1.2, attackScale: 1.2, timeScale: 0.9, nodes: [] }
];
