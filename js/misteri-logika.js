document.addEventListener('DOMContentLoaded', () => {
  const SOLVED_KEY = 'fung_misteri_solved_v1';
  const NOTES_KEY = 'fung_misteri_notes_v1';

  const CASES = [
    {
      id: 'vila-puncak',
      title: 'Malam Terakhir di Vila Puncak',
      difficulty: 'Sedang',
      summary: 'Jam tangan antik milik pemilik vila raib saat mati lampu selama 20 menit di malam hujan deras.',
      story:
        'Pukul 21.15 saat hujan deras, listrik di Vila Puncak padam selama 20 menit. Saat lampu menyala kembali pukul 21.35, jam tangan antik seharga ratusan juta di ruang kerja lantai 2 telah hilang. Pintu depan tetap terkunci dari dalam.',
      clues: [
        'Terdapat noda tanah merah basah di karpet tepat di depan pintu balkon ruang kerja.',
        'Lilin di meja ruang makan hanya berkurang sedikit dan apinya masih menyala saat listrik pulih.',
        'Lengan jaket sebelah kanan milik Bima terasa sangat lembap di dekat pergelangan tangan.',
        'Balkon ruang kerja bisa dijangkau dari tangga kayu belakang yang tidak beratap.'
      ],
      suspects: [
        { name: 'Nadia', role: 'Keponakan', alibi: 'Saya terus di ruang makan bersama Sinta menjaga lilin supaya tidak padam.' },
        { name: 'Bima', role: 'Rekan Bisnis', alibi: 'Saya tetap duduk di sofa ruang tamu lantai 1 sambil main HP sampai lampu menyala.' },
        { name: 'Sinta', role: 'Asisten', alibi: 'Saya memang di ruang makan bersama Nadia, tapi sempat ke dapur 2 menit mengambil air.' },
        { name: 'Pak Darma', role: 'Penjaga Vila', alibi: 'Saya sedang memeriksa panel sekring di garasi yang terhubung ke lorong dalam.' }
      ],
      culpritIndex: 1,
      explanation:
        'Bima mengaku tidak beranjak dari ruang tamu lantai 1. Padahal noda tanah merah basah di balkon ruang kerja menunjukkan pelaku datang dari luar saat hujan lewat tangga belakang — dan hanya lengan jaket Bima yang basah.'
    },
    {
      id: 'arsip-kampus',
      title: 'Flashdisk Hilang di Lab Komputer',
      difficulty: 'Mudah',
      summary: 'Flashdisk berisi data proyek akhir hilang dari meja dosen tepat di jam istirahat siang.',
      story:
        'Antara pukul 12.00 hingga 12.30, ruang Lab Komputer kosong kecuali 4 orang yang memiliki akses kartu. Saat dosen kembali pukul 12.35, flashdisk merah di laci meja depan sudah tidak ada.',
      clues: [
        'Log pintu mencatat kartu akses terakhir dibuka pukul 12.22 sebelum dosen kembali.',
        'Di layar monitor meja dosen masih terbuka tab riwayat cetak dokumen pukul 12.24.',
        'Hanya ada satu kertas hangat tertinggal di baki printer: draft presentasi milik Raka.',
        'CCTV koridor menunjukkan Tio dan Maya keluar kantin bersama sejak pukul 12.10 sampai 12.40.'
      ],
      suspects: [
        { name: 'Tio', role: 'Asisten Lab', alibi: 'Saya sudah di kantin sejak jam 12.10 bareng Maya buat makan siang.' },
        { name: 'Maya', role: 'Mahasiswa', alibi: 'Betul, saya makan siang di kantin bareng Tio sampai jam 12.40.' },
        { name: 'Dini', role: 'Sekretaris', alibi: 'Saya masuk lab jam 12.05 buat naro berkas, terus langsung pulang sebelum 12.10.' },
        { name: 'Raka', role: 'Mahasiswa', alibi: 'Saya nggak pernah masuk lab sama sekali siang ini, saya di perpus.' }
      ],
      culpritIndex: 3,
      explanation:
        'Raka berbohong tidak pernah masuk lab. Printer masih hangat dengan draft presentasi milik Raka yang dicetak pukul 12.24 — tepat 2 menit setelah kartu akses terakhir membuka lab.'
    },
    {
      id: 'kue-ulang-tahun',
      title: 'Misteri Pintu Kulkas Toko Kue',
      difficulty: 'Menantang',
      summary: 'Kue pesanan khusus yang disimpan di ruang pendingin rusak sebelum acara dimulai.',
      story:
        'Pukul 07.00 pagi, kue tingkat pesanan VIP ditemukan meleleh karena suhu ruang pendingin naik drastis. Termostat ruang pendingin sengaja diputar ke posisi OFF.',
      clues: [
        'Rekaman sensor mencatat pintu ruang pendingin terakhir dibuka pukul 06.15.',
        'Ada bekas noda cokelat bubuk tipis menempel di tombol termostat.',
        'Lampu ruang pendingin baru dimatikan pukul 06.20 oleh orang yang sama.',
        'Hanya chef yang bertugas mengayak cokelat bubuk pagi itu yang memiliki noda cokelat di ujung sarung tangan.'
      ],
      suspects: [
        { name: 'Fajar', role: 'Kasir', alibi: 'Saya datang pukul 06.30 dan langsung menyalakan mesin kasir di depan.' },
        { name: 'Laras', role: 'Chef Pastry', alibi: 'Saya di dapur sejak 05.45 mengayak cokelat bubuk untuk adonan brownies.' },
        { name: 'Rudi', role: 'Kurir', alibi: 'Saya baru sampai halaman parkir pukul 06.45 menunggu pesanan siap.' },
        { name: 'Tina', role: 'Barista', alibi: 'Saya sibuk meracik kopi di meja bar depan sejak pukul 06.00.' }
      ],
      culpritIndex: 1,
      explanation:
        'Laras adalah satu-satunya orang yang berada di dapur sejak 05.45 dan bekerja langsung dengan cokelat bubuk. Noda cokelat di tombol termostat dan waktu bukaan pintu pukul 06.15 cocok dengan kehadirannya.'
    },
    {
      id: 'ruang-rekaman',
      title: 'Kaset Master di Studio Rekaman',
      difficulty: 'Menantang',
      summary: 'Harddisk berisi rekaman album perdana band lenyap dari ruang kedap suara saat jeda makan malam.',
      story:
        'Pukul 20.00, seluruh personel band beristirahat di ruang tunggu selama 30 menit. Ruang kontrol tempat harddisk disimpan tetap tertutup. Saat kembali pukul 20.30, harddisk sudah tidak ada di rak dan kabel USB-nya terputus rapi.',
      clues: [
        'Lampu indikator merah di atas pintu ruang kontrol otomatis menyala selama 3 menit setiap kali pintu dibuka.',
        'Kamera ruang tunggu menunjukkan Ardi keluar masuk toilet pukul 20.08–20.11, tepat saat pintu ruang kontrol tercatat terbuka.',
        'Di samping rak harddisk ditemukan remah permen mint hijau yang masih segar.',
        'Rekaman mikrofon ambient di ruang kontrol menangkap bunyi derit sol sepatu karet tepat pukul 20.09.'
      ],
      suspects: [
        { name: 'Gilang', role: 'Vokalis', alibi: 'Saya di ruang tunggu main gitar akustik bersama Kevin dari jam 20.00 sampai 20.30.' },
        { name: 'Kevin', role: 'Sound Engineer', alibi: 'Saya memang bareng Gilang di ruang tunggu, cuma sempat keluar 1 menit buat angkat telepon di teras.' },
        { name: 'Ardi', role: 'Bassis', alibi: 'Saya ke toilet pukul 20.08 sampai 20.11, tapi toilet kan jauh di ujung lorong bukan di ruang kontrol.' },
        { name: 'Rina', role: 'Manajer', alibi: 'Saya di dapur depan menyeduh kopi dan makan roti tawar, saya nggak suka permen mint.' }
      ],
      culpritIndex: 2,
      explanation:
        'Ardi adalah satu-satunya yang tidak terpantau kamera di ruang tunggu tepat pukul 20.08–20.11 — waktu yang sama persis saat pintu ruang kontrol terbuka dan mikrofon menangkap derit sepatu pukul 20.09.'
    },
    {
      id: 'lelang-lukisan',
      title: 'Pencurian di Balik Pameran Tertutup',
      difficulty: 'Sulit',
      summary: 'Lukisan kecil berbingkai emas ditukar dengan tiruan di ruang galeri tanpa memicu alarm kaca.',
      story:
        'Saat acara malam amal di Galeri Kota, listrik sempat berkedip 15 detik pukul 22.00 akibat genset berpindah jalur. Sepuluh menit kemudian, kurator menyadari lukisan utama sudah ditukar dengan cetakan palsu berbingkai identik.',
      clues: [
        'Alarm kaca hanya akan berbunyi jika kaca pelindung diangkat tanpa kartu magnetik khusus staf.',
        'Stempel waktu pada mesin pembaca kartu menunjukkan kartu cadangan milik staf keamanan digunakan pukul 22.01.',
        'Lukisan tiruan memiliki bekas sidik jari yang sebagian tertutup debu putih dari kapur papan tulis.',
        'Hanya dua orang yang terlihat memegang bingkai kayu di dekat tangga darurat malam itu: Damar dan Wulan.'
      ],
      suspects: [
        { name: 'Damar', role: 'Staf Keamanan', alibi: 'Kartu saya memang di saku, saya tetap di pos pintu depan waktu listrik berkedip.' },
        { name: 'Wulan', role: 'Kurator Tamu', alibi: 'Saya membantu menulis ulang label harga di papan kapur ruang belakang sejak jam 21.30.' },
        { name: 'Hendra', role: 'Kolektor', alibi: 'Saya berdiri di dekat meja minuman bersama tamu lain dan tidak pernah memegang kartu akses.' },
        { name: 'Lina', role: 'Fotografer', alibi: 'Saya sibuk mengatur tripod di tengah aula saat listrik berkedip, kamera saya merekam terus.' }
      ],
      culpritIndex: 1,
      explanation:
        'Wulan adalah satu-satunya yang bekerja dengan kapur papan tulis malam itu (cocok dengan debu putih di bingkai tiruan) dan juga terlihat di dekat tangga darurat. Alarm kaca tidak berbunyi karena ia memanfaatkan celah perpindahan genset dan akses kartu cadangan.'
    },
    {
      id: 'surat-wasiat',
      title: 'Amplop Terbuka di Ruang Baca',
      difficulty: 'Sulit',
      summary: 'Amplop surat wasiat yang disegel lilin merah ditemukan sudah dibuka dan diganti isinya sebelum rapat keluarga.',
      story:
        'Pukul 09.00 pagi, pengacara meletakkan amplop tersegel lilin merah di meja ruang baca untuk rapat pukul 10.00. Saat dibuka di depan keluarga, isi suratnya ternyata palsu meskipun segel lilin merah tampak utuh kembali.',
      clues: [
        'Segel lilin yang dibuka dengan pisau tipis akan retak; untuk menyatukannya lagi tanpa retak dibutuhkan sumber panas kecil.',
        'Di tempat sampah ruang baca ditemukan sepotong tisu dengan bekas lelehan lilin merah muda.',
        'Satu-satunya orang yang membawa korek api atau pemantik pagi itu adalah Satria (karena hobi mengoleksi lilin aromaterapi) dan Yoga.',
        'Yoga baru tiba di rumah pukul 09.52 langsung menuju ruang makan tanpa melewati ruang baca.'
      ],
      suspects: [
        { name: 'Maya', role: 'Anak Sulung', alibi: 'Saya masuk ruang baca jam 09.15 untuk mengambil kacamata baca, tapi amplopnya tidak saya sentuh.' },
        { name: 'Satria', role: 'Menantu', alibi: 'Saya memang di ruang baca jam 09.25 menunggu kopi, dan saya tidak membawa apa pun untuk membuka segel.' },
        { name: 'Yoga', role: 'Sepupu', alibi: 'Saya terjebak macet dan baru sampai jam 09.52 langsung duduk di ruang makan.' },
        { name: 'Bu Ratna', role: 'Pengurus Rumah', alibi: 'Saya mengepel lorong luar dari jam 09.00 sampai 09.45 dan tidak masuk ke ruang baca.' }
      ],
      culpritIndex: 1,
      explanation:
        'Yoga tidak sempat melewati ruang baca sebelum rapat. Satria berada sendirian di ruang baca pukul 09.25 dan memiliki pemantik untuk memanaskan ulang segel lilin merah — terbukti dari tisu berbekas lelehan lilin di tempat sampah.'
    }
  ];

  let activeCase = null;
  let revealedClues = 0;
  let selectedSuspect = null;
  let eliminatedSuspects = new Set();
  let lives = 2;
  let typeTimer = null;

  // Elements
  const muteBtn = document.getElementById('muteBtn');
  const caseSelectView = document.getElementById('caseSelectView');
  const playView = document.getElementById('playView');
  const caseGrid = document.getElementById('caseGrid');
  const solvedSummary = document.getElementById('solvedSummary');
  const resetProgressBtn = document.getElementById('resetProgressBtn');
  const detectiveNotes = document.getElementById('detectiveNotes');
  const closedStamp = document.getElementById('closedStamp');
  const clueCount = document.getElementById('clueCount');
  const livesCount = document.getElementById('livesCount');
  const caseTitle = document.getElementById('caseTitle');
  const caseDifficulty = document.getElementById('caseDifficulty');
  const caseStory = document.getElementById('caseStory');
  const cluesList = document.getElementById('cluesList');
  const suspectsList = document.getElementById('suspectsList');
  const revealClueBtn = document.getElementById('revealClueBtn');
  const accuseBtn = document.getElementById('accuseBtn');
  const accuseHint = document.getElementById('accuseHint');
  const resultBackdrop = document.getElementById('resultBackdrop');
  const resultTitle = document.getElementById('resultTitle');
  const resultBody = document.getElementById('resultBody');
  const resultExplanation = document.getElementById('resultExplanation');
  const resultBtn = document.getElementById('resultBtn');

  // Cutscene Elements
  const cutsceneBackdrop = document.getElementById('cutsceneBackdrop');
  const cutsceneProgress = document.getElementById('cutsceneProgress');
  const cutsceneStage = document.getElementById('cutsceneStage');
  const cutsceneSkipBtn = document.getElementById('cutsceneSkipBtn');
  const cutsceneNextBtn = document.getElementById('cutsceneNextBtn');
  const cutsceneStartBtn = document.getElementById('cutsceneStartBtn');

  if (muteBtn) {
    muteBtn.textContent = FungAudio.isMuted() ? '🔇' : '🔊';
    muteBtn.addEventListener('click', () => {
      const m = FungAudio.toggleMute();
      muteBtn.textContent = m ? '🔇' : '🔊';
      if (!m) FungAudio.click();
    });
  }

  function loadSolved() {
    try {
      return JSON.parse(localStorage.getItem(SOLVED_KEY)) || [];
    } catch {
      return [];
    }
  }

  function markSolved(id) {
    const solved = loadSolved();
    if (!solved.includes(id)) {
      solved.push(id);
      localStorage.setItem(SOLVED_KEY, JSON.stringify(solved));
    }
    window.syncLocalProgressToLeaderboard?.();
  }

  function loadNote(caseId) {
    try {
      const all = JSON.parse(localStorage.getItem(NOTES_KEY)) || {};
      return all[caseId] || '';
    } catch {
      return '';
    }
  }

  function saveNote(caseId, text) {
    try {
      const all = JSON.parse(localStorage.getItem(NOTES_KEY)) || {};
      all[caseId] = text;
      localStorage.setItem(NOTES_KEY, JSON.stringify(all));
    } catch {}
  }

  if (detectiveNotes) {
    detectiveNotes.addEventListener('input', () => {
      if (activeCase) saveNote(activeCase.id, detectiveNotes.value);
    });
  }

  if (resetProgressBtn) {
    resetProgressBtn.addEventListener('click', () => {
      FungAudio.click();
      localStorage.removeItem(SOLVED_KEY);
      localStorage.removeItem(NOTES_KEY);
      renderCaseList();
    });
  }

  function typeText(el, text, speed = 28) {
    return new Promise((resolve) => {
      clearInterval(typeTimer);
      el.textContent = '';
      el.classList.add('typing-cursor');
      let i = 0;
      typeTimer = setInterval(() => {
        el.textContent += text.charAt(i);
        i++;
        if (i >= text.length) {
          clearInterval(typeTimer);
          el.classList.remove('typing-cursor');
          resolve();
        }
      }, speed);
    });
  }

  function buildScenesForCase(c) {
    const visualMap = {
      'vila-puncak': { icon: '🌧️', bg: '#bae6fd', moment: '21.15 WIB — Listrik Padam', desc: 'Hujan deras mengguyur Vila Puncak. Tepat saat ruangan gelap gulita selama 20 menit, jam tangan antik lenyap dari ruang kerja.' },
      'arsip-kampus': { icon: '💻', bg: '#c7d2fe', moment: '12.22 WIB — Pintu Lab Terbuka', desc: 'Di jam istirahat siang yang sepi, kartu akses membuka pintu lab komputer. Dua menit kemudian, riwayat printer merekam sesuatu.' },
      'kue-ulang-tahun': { icon: '🎂', bg: '#fbcfe8', moment: '06.15 WIB — Ruang Pendingin', desc: 'Sebelum toko buka, suhu ruang pendingin naik drastis. Termostat sengaja diputar ke posisi OFF meninggalkan noda tipis.' },
      'ruang-rekaman': { icon: '🎚️', bg: '#fde68a', moment: '20.09 WIB — Mikrofon Aktif', desc: 'Saat seluruh band istirahat, lampu indikator pintu ruang kontrol menyala merah dan mikrofon menangkap derit sepatu karet.' },
      'lelang-lukisan': { icon: '🖼️', bg: '#ddd6fe', moment: '22.01 WIB — Genset Berkedip', desc: 'Listrik Galeri Kota berkedip 15 detik. Di balik gelap sesaat itu, kartu akses cadangan dipakai menukar lukisan asli.' },
      'surat-wasiat': { icon: '✉️', bg: '#fecaca', moment: '09.25 WIB — Ruang Baca Sepi', desc: 'Amplop bersegel lilin merah sudah diletakkan di meja. Sebelum rapat dimulai, segelnya tampak utuh… tapi isinya sudah berganti.' }
    };
    const v = visualMap[c.id] || { icon: '🕵️', bg: '#fde047', moment: 'Kronologi Awal', desc: c.summary };

    return [
      {
        html: `
          <div class="cs-scene">
            <div class="cutscene-stamp">BERKAS KASUS</div>
            <p class="cutscene-meta">TINGKAT KESULITAN: ${c.difficulty.toUpperCase()}</p>
            <h2 class="cutscene-title" id="csTypeTitle"></h2>
            <p class="cutscene-sub" id="csTypeSub"></p>
          </div>
        `,
        onEnter: async () => {
          FungAudio.twist();
          const tEl = document.getElementById('csTypeTitle');
          const sEl = document.getElementById('csTypeSub');
          if (tEl) await typeText(tEl, c.title, 28);
          if (sEl) await typeText(sEl, c.summary, 16);
        }
      },
      {
        html: `
          <div class="cs-scene">
            <div class="cs-visual" style="background:${v.bg};">${v.icon}</div>
            <span class="cs-tag">Sneak Peek Kejadian</span>
            <h2 class="cutscene-title">${v.moment}</h2>
            <p class="cutscene-sub">${v.desc}</p>
          </div>
        `,
        onEnter: () => FungAudio.step()
      },
      {
        html: `
          <div class="cs-scene">
            <span class="cs-tag">Daftar Tersangka</span>
            <h2 class="cutscene-title">4 Orang, 1 Kebohongan</h2>
            <p class="cutscene-sub" style="min-height:auto; margin-bottom:6px;">Perhatikan alibi dan cocokkan dengan barang bukti di meja investigasi.</p>
            <div class="cs-lineup">
              ${c.suspects.map((s, idx) => `
                <div class="cs-suspect-chip" style="animation-delay:${idx * 0.1}s">
                  <div class="cs-avatar">${s.name.charAt(0)}</div>
                  <div>
                    <span>${s.name}</span>
                    <small>${s.role}</small>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `,
        onEnter: () => FungAudio.click()
      }
    ];
  }

  function playCutscene(c) {
    return new Promise((resolve) => {
      clearInterval(typeTimer);
      const scenes = buildScenesForCase(c);
      let idx = 0;
      let closed = false;

      cutsceneProgress.innerHTML = scenes
        .map(() => '<div class="cs-bar"><div class="cs-bar-fill"></div></div>')
        .join('');
      const bars = [...cutsceneProgress.querySelectorAll('.cs-bar')];

      cutsceneBackdrop.classList.add('show');

      const closeCutscene = () => {
        if (closed) return;
        closed = true;
        clearInterval(typeTimer);
        cutsceneBackdrop.classList.remove('show');
        FungAudio.click();
        resolve();
      };

      const renderScene = () => {
        clearInterval(typeTimer);
        bars.forEach((b, i) => {
          b.classList.toggle('done', i < idx);
          b.classList.toggle('active', i === idx);
        });

        const isLast = idx === scenes.length - 1;
        cutsceneNextBtn.classList.toggle('hidden', isLast);
        cutsceneStartBtn.classList.toggle('hidden', !isLast);

        const s = scenes[idx];
        cutsceneStage.innerHTML = s.html;
        if (s.onEnter) s.onEnter();
      };

      cutsceneSkipBtn.onclick = closeCutscene;
      cutsceneStartBtn.onclick = closeCutscene;
      cutsceneNextBtn.onclick = () => {
        FungAudio.click();
        if (idx < scenes.length - 1) {
          idx++;
          renderScene();
        } else {
          closeCutscene();
        }
      };

      renderScene();
    });
  }

  function renderCaseList() {
    const solved = loadSolved();
    if (solvedSummary) {
      solvedSummary.textContent = `🗂️ Terpecahkan: ${solved.length}/${CASES.length}`;
    }
    if (resetProgressBtn) {
      resetProgressBtn.disabled = solved.length === 0;
    }

    caseGrid.innerHTML = '';

    CASES.forEach((c) => {
      const isSolved = solved.includes(c.id);
      const card = document.createElement('article');
      card.className = `case-card${isSolved ? ' solved' : ''}`;
      card.innerHTML = `
        <div class="card-top">
          <span class="card-icon">🗂️</span>
          <span class="card-badge ${isSolved ? 'live' : 'soon'}">${isSolved ? 'Terpecahkan' : c.difficulty}</span>
        </div>
        <h2>${c.title}</h2>
        <p>${c.summary}</p>
        <button class="btn btn-primary">${isSolved ? 'Mainkan Ulang' : 'Selidiki Kasus →'}</button>
      `;
      card.addEventListener('click', () => {
        FungAudio.click();
        openCase(c);
      });
      caseGrid.appendChild(card);
    });
  }

  async function openCase(c) {
    activeCase = c;
    revealedClues = 1;
    selectedSuspect = null;
    eliminatedSuspects = new Set();
    lives = 2;

    if (detectiveNotes) {
      detectiveNotes.value = loadNote(c.id);
    }

    await playCutscene(c);

    caseSelectView.classList.add('hidden');
    playView.classList.remove('hidden');
    playView.classList.remove('inv-enter');
    void playView.offsetWidth;
    playView.classList.add('inv-enter');

    caseTitle.textContent = c.title;
    caseDifficulty.textContent = c.difficulty;
    caseStory.textContent = c.story;

    renderInvestigation();
  }

  function renderInvestigation() {
    clueCount.textContent = `${revealedClues}/${activeCase.clues.length}`;
    livesCount.textContent = String(lives);

    // Render Bukti
    cluesList.innerHTML = '';
    activeCase.clues.forEach((clue, idx) => {
      const div = document.createElement('div');
      if (idx < revealedClues) {
        div.className = 'clue-item clue-pop';
        div.innerHTML = `<span class="clue-tag">Bukti #${idx + 1}</span><div>${clue}</div>`;
      } else {
        div.className = 'clue-item locked';
        div.textContent = `🔒 Bukti #${idx + 1} belum dibuka`;
      }
      cluesList.appendChild(div);
    });

    revealClueBtn.disabled = revealedClues >= activeCase.clues.length;
    revealClueBtn.textContent =
      revealedClues >= activeCase.clues.length ? 'Semua Bukti Terbuka' : 'Buka Bukti Berikutnya';

    // Render Tersangka
    suspectsList.innerHTML = '';
    activeCase.suspects.forEach((s, idx) => {
      const isElim = eliminatedSuspects.has(idx);
      const card = document.createElement('div');
      card.className = `suspect-card${selectedSuspect === idx ? ' selected' : ''}${isElim ? ' eliminated' : ''}`;
      card.innerHTML = `
        <div class="suspect-name">
          <span>${s.name}</span>
          <span class="suspect-role">${s.role}</span>
        </div>
        <p class="suspect-alibi">"${s.alibi}"</p>
        <div class="suspect-actions">
          <span style="font-size:0.74rem;font-weight:700;color:var(--hub-muted);">
            ${isElim ? 'Ditandai aman' : selectedSuspect === idx ? 'Dipilih untuk dituduh' : 'Klik untuk pilih'}
          </span>
          <button type="button" class="elim-btn">${isElim ? '↩ Batal Coret' : '✕ Coret Aman'}</button>
        </div>
      `;

      card.querySelector('.elim-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        FungAudio.click();
        if (eliminatedSuspects.has(idx)) {
          eliminatedSuspects.delete(idx);
        } else {
          eliminatedSuspects.add(idx);
          if (selectedSuspect === idx) selectedSuspect = null;
        }
        renderInvestigation();
      });

      card.addEventListener('click', () => {
        if (eliminatedSuspects.has(idx)) return;
        FungAudio.click();
        selectedSuspect = idx;
        accuseHint.textContent = `Tersangka dipilih: ${s.name}`;
        accuseBtn.disabled = false;
        renderInvestigation();
      });

      suspectsList.appendChild(card);
    });

    if (selectedSuspect === null) {
      accuseBtn.disabled = true;
      accuseHint.textContent = 'Pilih satu tersangka di atas, lalu tekan tombol tuduh.';
    }
  }

  function showResultModal(title, body, explanation = '', onClose = null, showClosedStamp = false) {
    if (closedStamp) {
      closedStamp.classList.toggle('hidden', !showClosedStamp);
    }
    resultTitle.textContent = title;
    resultBody.textContent = body;
    if (explanation) {
      resultExplanation.textContent = explanation;
      resultExplanation.classList.remove('hidden');
    } else {
      resultExplanation.classList.add('hidden');
    }
    resultBackdrop.classList.add('show');
    resultBtn.onclick = () => {
      resultBackdrop.classList.remove('show');
      if (onClose) onClose();
    };
  }

  document.getElementById('backToCasesBtn').addEventListener('click', () => {
    FungAudio.click();
    playView.classList.add('hidden');
    caseSelectView.classList.remove('hidden');
    renderCaseList();
  });

  revealClueBtn.addEventListener('click', () => {
    if (revealedClues < activeCase.clues.length) {
      FungAudio.click();
      revealedClues++;
      renderInvestigation();
    }
  });

  accuseBtn.addEventListener('click', () => {
    if (selectedSuspect === null) return;
    const suspect = activeCase.suspects[selectedSuspect];

    if (selectedSuspect === activeCase.culpritIndex) {
      FungAudio.win();
      markSolved(activeCase.id);
      const rank =
        revealedClues <= 2 ? 'Detektif Jenius 🏅' : revealedClues === 3 ? 'Detektif Andal 🥈' : 'Detektif Pemula 🥉';
      showResultModal(
        '✅ Kasus Terpecahkan!',
        `Tepat! ${suspect.name} adalah pelakunya. Peringkatmu: ${rank} (${revealedClues} bukti dibuka).`,
        activeCase.explanation,
        () => {
          playView.classList.add('hidden');
          caseSelectView.classList.remove('hidden');
          renderCaseList();
        },
        true
      );
    } else {
      lives--;
      FungAudio.wrong();
      if (lives <= 0) {
        const real = activeCase.suspects[activeCase.culpritIndex];
        showResultModal(
          '❌ Nyawa Tebakan Habis!',
          `Tuduhan meleset. Pelaku sebenarnya adalah ${real.name}.`,
          activeCase.explanation,
          () => {
            playView.classList.add('hidden');
            caseSelectView.classList.remove('hidden');
            renderCaseList();
          },
          false
        );
      } else {
        showResultModal(
          '⚠️ Tuduhan Kurang Tepat',
          `${suspect.name} bukan pelakunya! Sisa nyawa tebakan: ${lives}. Coba buka bukti tambahan.`,
          '',
          () => renderInvestigation(),
          false
        );
      }
    }
  });

  renderCaseList();
});