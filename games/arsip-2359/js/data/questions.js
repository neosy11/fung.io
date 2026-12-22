// Bank soal orisinal ARSIP 23:59.
// answerIndex & trapIndexes mengacu ke urutan `options` di sini (0 = A).

const PASSAGE_TIDUR = `Banyak siswa memangkas waktu tidur menjelang ujian dengan anggapan bahwa setiap jam tambahan untuk belajar pasti menambah hafalan. Anggapan itu mengabaikan satu hal: otak tidak berhenti bekerja ketika kita tidur. Selama tidur, informasi yang baru dipelajari diperkuat sehingga lebih mudah dipanggil kembali.

Karena itu, belajar sampai pagi bisa menjadi pertukaran yang merugikan. Materi yang dibaca memang bertambah, tetapi kemampuan mengingat dan berkonsentrasi pada keesokan harinya menurun. Siswa mungkin merasa sudah "pernah melihat" semua materi, padahal tidak mampu menggunakannya saat dibutuhkan.

Ini bukan berarti tidur dapat menggantikan belajar. Tidur hanya bisa memperkuat apa yang sudah dipelajari. Strategi yang lebih masuk akal adalah mencicil materi jauh-jauh hari dan menjaga jam tidur, terutama pada malam sebelum ujian.`;

const PASSAGE_TREES = `City planners often treat trees as decoration, something to be added once the roads and buildings are finished. On a hot afternoon, however, a shaded street can feel dramatically cooler than an exposed one. Leaves block sunlight before it heats the pavement, and trees release water vapor that cools the surrounding air.

Planting alone does not guarantee these benefits. Young trees placed in narrow holes and compacted soil frequently die within a few years. A city that announces thousands of new saplings but budgets nothing for watering and care may end up with far less shade than it promised.

For this reason, some researchers argue that success should be measured not by the number of trees planted, but by the leaf cover that survives.`;

const q = (id, subtest, topic, difficulty, targetTimeSec, passage, question, options, answerIndex, trapIndexes, scanHint, explanation, trapNote) =>
  ({ id, subtest, topic, difficulty, passage, question, options, answerIndex, trapIndexes, targetTimeSec, scanHint, explanation, trapNote });

export const QUESTIONS = [
  // ---------- PU: Penalaran Umum ----------
  q('pu-01', 'PU', 'Silogisme', 1, 60, null,
    'Semua peserta tryout yang mengulas pembahasan mengalami kenaikan skor. Sebagian anggota klub belajar mengulas pembahasan.\n\nSimpulan yang pasti benar adalah...',
    ['Semua anggota klub belajar mengalami kenaikan skor.', 'Sebagian anggota klub belajar mengalami kenaikan skor.', 'Semua yang skornya naik pasti mengulas pembahasan.', 'Anggota klub belajar yang tidak mengulas pembahasan skornya turun.', 'Tidak ada anggota klub belajar yang skornya tetap.'],
    1, [0, 2],
    'Perhatikan kata "sebagian". Simpulan tidak boleh lebih luas daripada premisnya.',
    'Sebagian anggota klub mengulas pembahasan, dan semua yang mengulas skornya naik. Jadi minimal sebagian anggota klub itu skornya naik.',
    'Opsi "semua" memperluas "sebagian". Opsi "yang naik pasti mengulas" membalik arah premis.'),
  q('pu-02', 'PU', 'Modus tollens', 2, 75, null,
    'Jika hujan lebat, jalan depan sekolah tergenang. Jika jalan tergenang, bus sekolah lewat jalur memutar. Hari ini bus sekolah tidak lewat jalur memutar.\n\nSimpulan yang tepat adalah...',
    ['Hari ini tidak turun hujan sama sekali.', 'Jalan tergenang, tetapi tidak parah.', 'Hari ini bus sekolah tidak beroperasi.', 'Hari ini tidak terjadi hujan lebat.', 'Hujan lebat terjadi setelah bus lewat.'],
    3, [0, 1],
    'Rangkai: hujan lebat → tergenang → memutar. Lalu pakai kontraposisi.',
    'Bus tidak memutar, berarti jalan tidak tergenang, berarti tidak hujan lebat.',
    '"Tidak hujan sama sekali" terlalu jauh: gerimis masih mungkin terjadi.'),
  q('pu-03', 'PU', 'Pola bilangan', 1, 45, null,
    'Bilangan berikutnya dari pola 3, 5, 9, 17, 33, ... adalah...',
    ['49', '57', '65', '66', '67'],
    2, [0, 3],
    'Lihat selisih antarsuku, bukan suku-sukunya.',
    'Selisihnya 2, 4, 8, 16, lalu 32. Maka 33 + 32 = 65.',
    '49 muncul kalau selisih 16 diulang. 66 muncul kalau 33 langsung dikali dua.'),

  // ---------- PPU: Pengetahuan & Pemahaman Umum ----------
  q('ppu-01', 'PPU', 'Makna kata', 1, 40, null,
    '"Pemerintah daerah menyusun rencana mitigasi banjir sebelum musim hujan tiba."\n\nMakna kata "mitigasi" adalah...',
    ['upaya mengurangi dampak', 'penyesuaian diri dengan keadaan', 'penghapusan risiko sepenuhnya', 'pendataan korban', 'pemulihan setelah kejadian'],
    0, [1, 2],
    'Keterangan "sebelum musim hujan" menunjukkan tindakan antisipasi terhadap akibat.',
    'Mitigasi adalah upaya mengurangi risiko atau dampak bencana.',
    'Adaptasi berarti menyesuaikan diri. Mitigasi juga tidak menjanjikan risiko hilang total.'),
  q('ppu-02', 'PPU', 'Antonim', 2, 40, null,
    'Lawan kata "efemeral" adalah...',
    ['sementara', 'rapuh', 'samar', 'abadi', 'langka'],
    3, [0, 1],
    'Efemeral dipakai untuk sesuatu yang hanya bertahan sebentar.',
    'Efemeral berarti berlangsung singkat, sehingga lawannya abadi.',
    '"Sementara" justru sinonim. "Rapuh" soal kekuatan, bukan lama waktu.'),
  q('ppu-03', 'PPU', 'Makna dalam konteks', 2, 50, null,
    '"Sikap warga terhadap proyek itu ambivalen: mereka menginginkan lapangan kerja baru, tetapi cemas sawahnya hilang."\n\nKata "ambivalen" berarti...',
    ['tidak peduli pada hasilnya', 'netral dan tidak berpendapat', 'memiliki dua perasaan yang bertentangan', 'menolak secara tegas', 'berubah pikiran setiap hari'],
    2, [0, 1],
    'Kalimat setelah titik dua menjelaskan arti katanya.',
    'Ambivalen berarti memiliki dua sikap atau perasaan yang bertentangan pada saat bersamaan.',
    'Warga justru peduli dan punya pendapat, jadi bukan acuh atau netral.'),

  // ---------- PBM: Pemahaman Bacaan & Menulis ----------
  q('pbm-01', 'PBM', 'Kalimat efektif', 1, 60, null,
    'Kalimat yang paling efektif adalah...',
    ['Bagi siswa yang belum mengumpulkan tugas harap segera menemui guru.', 'Para siswa-siswa yang belum mengumpulkan tugas harap menemui guru.', 'Siswa yang belum mengumpulkan tugas agar supaya segera menemui guru.', 'Kepada siswa yang belum mengumpulkan tugas diharapkan menemui kepada guru.', 'Siswa yang belum mengumpulkan tugas harap segera menemui guru.'],
    4, [0, 2],
    'Cek subjek: kata depan di awal kalimat bisa menghilangkan subjek. Cek juga kata yang mubazir.',
    'Kalimat ini punya subjek jelas dan tidak mengulang makna.',
    '"Bagi" membuat subjek hilang. "Agar supaya" memakai dua kata bermakna sama.'),
  q('pbm-02', 'PBM', 'Konjungsi antarkalimat', 1, 45, null,
    'Persiapannya sudah matang. ..., ia tetap gugup saat ujian dimulai.\n\nKata penghubung yang tepat adalah...',
    ['Oleh karena itu', 'Meskipun demikian', 'Meskipun', 'Selain itu', 'Dengan demikian'],
    1, [0, 2],
    'Hubungan dua kalimat ini berlawanan dengan harapan.',
    '"Meskipun demikian" menyatakan pertentangan antarkalimat.',
    '"Meskipun" saja hanya menghubungkan klausa dalam satu kalimat. "Oleh karena itu" menyatakan sebab-akibat.'),
  q('pbm-03', 'PBM', 'Ejaan', 2, 45, null,
    'Penulisan kalimat yang tepat adalah...',
    ['Hasil analisa itu akan di bacakan di aula.', 'Hasil analisis itu akan di bacakan diaula.', 'Hasil analisis itu akan dibacakan di aula.', 'Hasil analisis itu akan dibacakan diaula.', 'Hasil analisa itu akan dibacakan di Aula.'],
    2, [3, 4],
    'Bedakan awalan "di-" (kata kerja) dengan kata depan "di" (tempat).',
    'Bentuk baku "analisis", awalan "di-" digabung, dan kata depan "di" dipisah.',
    'Satu kesalahan kecil (spasi atau bentuk tidak baku) cukup untuk membuat opsi salah.'),

  // ---------- LBI: Literasi Bahasa Indonesia ----------
  q('lbi-01', 'LBI', 'Gagasan utama', 2, 120, PASSAGE_TIDUR,
    'Gagasan utama teks tersebut adalah...',
    ['Tidur lebih penting daripada belajar.', 'Siswa perlu mencicil materi setiap hari.', 'Mengorbankan tidur demi belajar bisa merugikan karena tidur ikut memperkuat ingatan.', 'Begadang membuat materi yang dibaca tidak bertambah.', 'Ujian sebaiknya tidak diadakan pada pagi hari.'],
    2, [0, 1],
    'Gagasan utama harus memayungi ketiga paragraf, bukan hanya satu saran.',
    'Ketiga paragraf membahas peran tidur bagi ingatan dan ruginya memangkas tidur.',
    '"Tidur lebih penting" dibantah paragraf 3. "Mencicil materi" hanya saran penutup.'),
  q('lbi-02', 'LBI', 'Inferensi', 2, 75, PASSAGE_TIDUR,
    'Berdasarkan teks, siswa yang belajar sampai pagi paling mungkin...',
    ['merasa akrab dengan materi, tetapi kesulitan menerapkannya', 'melupakan seluruh materi yang dipelajari', 'memperoleh nilai lebih rendah daripada yang tidak belajar', 'mengingat materi lebih lama karena membaca lebih banyak', 'tidak mampu membaca soal ujian'],
    0, [1, 3],
    'Cari kalimat tentang merasa sudah "pernah melihat" materi.',
    'Paragraf 2 menyebut siswa merasa sudah melihat materi tetapi tidak mampu menggunakannya.',
    'Waspadai kata mutlak seperti "seluruh". Teks hanya menyebut kemampuan mengingat menurun.'),
  q('lbi-03', 'LBI', 'Fungsi paragraf', 3, 90, PASSAGE_TIDUR,
    'Fungsi utama paragraf ketiga adalah...',
    ['membantah seluruh isi paragraf pertama', 'menyajikan hasil penelitian baru', 'mengulang gagasan paragraf kedua', 'mendorong siswa tidur lebih lama daripada belajar', 'mencegah salah tafsir sekaligus menawarkan strategi'],
    4, [2, 3],
    'Perhatikan pembuka "Ini bukan berarti..." dan kalimat terakhirnya.',
    'Paragraf 3 meluruskan bahwa tidur tidak menggantikan belajar, lalu memberi saran.',
    'Paragraf ini menambah batasan dan saran, bukan sekadar mengulang.'),

  // ---------- LBE: Literasi Bahasa Inggris ----------
  q('lbe-01', 'LBE', 'Main idea', 2, 120, PASSAGE_TREES,
    'Which statement best expresses the main idea of the passage?',
    ['Trees are mainly useful as city decoration.', 'City trees cool streets only if they survive, so care matters as much as planting.', 'Cities should plant as many saplings as possible.', 'Compacted soil is the only reason urban trees die.', 'Pavement should be replaced to reduce city heat.'],
    1, [2, 3],
    'Look at how paragraph 2 limits the benefit described in paragraph 1.',
    'The text explains the cooling benefit, then stresses that it depends on trees surviving.',
    '"Plant as many as possible" is what the author questions. "The only reason" overstates.'),
  q('lbe-02', 'LBE', 'Vocabulary in context', 2, 60, PASSAGE_TREES,
    'The word "compacted" in paragraph 2 is closest in meaning to...',
    ['polluted', 'fertile', 'pressed tightly', 'completely dry', 'recently dug'],
    2, [0, 3],
    'The soil is paired with "narrow holes": both limit space for roots.',
    '"Compacted" soil is pressed tightly, leaving little room for water, air, and roots.',
    '"Polluted" and "dry" are bad conditions too, but they are not what the word means.'),
  q('lbe-03', 'LBE', "Author's attitude", 3, 75, PASSAGE_TREES,
    'What is the author\'s attitude toward campaigns that only count the trees planted?',
    ['Enthusiastic', 'Indifferent', 'Hostile', 'Skeptical', 'Amused'],
    3, [1, 2],
    'Check the sentence about thousands of saplings with no budget for care.',
    'The author doubts that planting numbers alone show success.',
    '"Hostile" is too strong: the author questions the measure without attacking anyone.'),

  // ---------- PK: Pengetahuan Kuantitatif ----------
  q('pk-01', 'PK', 'Eksponen', 1, 50, null,
    'Jika 2^(x+1) = 32, nilai dari 3x − 5 adalah...',
    ['4', '5', '7', '10', '12'],
    2, [0, 3],
    'Ubah 32 menjadi bentuk pangkat 2, lalu samakan pangkatnya.',
    '32 = 2^5, jadi x + 1 = 5 dan x = 4. Maka 3(4) − 5 = 7.',
    '4 adalah nilai x, bukan yang ditanya. 10 muncul kalau mengira x = 5.'),
  q('pk-02', 'PK', 'Sisa pembagian', 3, 75, null,
    'Bilangan bulat positif n bersisa 3 jika dibagi 7. Sisa pembagian 4n oleh 7 adalah...',
    ['1', '3', '4', '5', '12'],
    3, [1, 4],
    'Coba n = 3, atau kalikan sisanya lalu bagi lagi dengan 7.',
    '4 × 3 = 12, dan 12 dibagi 7 bersisa 5.',
    'Sisa tidak tetap 3 setelah dikali. 12 bukan sisa karena masih lebih besar dari 7.'),
  q('pk-03', 'PK', 'Rata-rata', 2, 60, null,
    'Rata-rata lima bilangan adalah 12. Setelah ditambah satu bilangan, rata-ratanya menjadi 14. Bilangan yang ditambahkan adalah...',
    ['14', '16', '20', '24', '26'],
    3, [0, 1],
    'Bandingkan jumlah total sebelum dan sesudah.',
    'Jumlah awal 5 × 12 = 60, jumlah baru 6 × 14 = 84. Selisihnya 24.',
    '14 dan 16 muncul kalau hanya melihat rata-ratanya, bukan jumlahnya.'),

  // ---------- PM: Penalaran Matematika ----------
  q('pm-01', 'PM', 'Diskon bertingkat', 1, 60, null,
    'Sebuah tas seharga Rp250.000 didiskon 20%, lalu mendapat diskon tambahan 10% dari harga setelah diskon pertama. Harga akhirnya adalah...',
    ['Rp70.000', 'Rp175.000', 'Rp180.000', 'Rp200.000', 'Rp225.000'],
    2, [1, 3],
    'Hitung diskon satu per satu. Persen kedua memakai harga yang baru.',
    '250.000 × 0,8 = 200.000, lalu 200.000 × 0,9 = 180.000.',
    'Rp175.000 muncul kalau kedua diskon dijumlah jadi 30%. Rp200.000 lupa diskon kedua.'),
  q('pm-02', 'PM', 'Tarif bertahap', 2, 90, null,
    'Tarif parkir: Rp5.000 untuk 2 jam pertama, lalu Rp3.000 untuk setiap jam berikutnya. Sisa waktu kurang dari satu jam dihitung satu jam. Biaya parkir selama 5 jam 20 menit adalah...',
    ['Rp14.000', 'Rp15.000', 'Rp17.000', 'Rp18.000', 'Rp23.000'],
    2, [0, 4],
    'Bulatkan durasi ke atas, lalu kurangi 2 jam pertama.',
    'Dihitung 6 jam: 5.000 + (4 × 3.000) = 17.000.',
    'Rp14.000 mengabaikan 20 menit. Rp23.000 lupa bahwa 2 jam pertama sudah dibayar.'),
  q('pm-03', 'PM', 'Laju kerja', 3, 90, null,
    'Keran A mengisi penuh sebuah bak dalam 6 jam, sedangkan keran B dalam 3 jam. Jika keduanya dibuka bersamaan dari bak kosong, bak penuh dalam...',
    ['1,5 jam', '2 jam', '3 jam', '4,5 jam', '9 jam'],
    1, [3, 4],
    'Jumlahkan bagian bak yang terisi per jam, bukan lamanya.',
    'Per jam: 1/6 + 1/3 = 1/2 bak. Jadi penuh dalam 2 jam.',
    '9 jam menjumlahkan waktu dan 4,5 jam merata-ratakannya. Dua keran harus lebih cepat dari keran tercepat.')
];

// Kalimat kunci yang disorot skill Scan
const QUOTES = {
  'lbi-01': 'Selama tidur, informasi yang baru dipelajari diperkuat sehingga lebih mudah dipanggil kembali.',
  'lbi-02': 'Siswa mungkin merasa sudah "pernah melihat" semua materi, padahal tidak mampu menggunakannya saat dibutuhkan.',
  'lbi-03': 'Ini bukan berarti tidur dapat menggantikan belajar.',
  'lbe-01': 'Planting alone does not guarantee these benefits.',
  'lbe-02': 'Young trees placed in narrow holes and compacted soil frequently die within a few years.',
  'lbe-03': 'A city that announces thousands of new saplings but budgets nothing for watering and care may end up with far less shade than it promised.'
};
QUESTIONS.forEach((item) => { if (QUOTES[item.id]) item.scanQuote = QUOTES[item.id]; });
