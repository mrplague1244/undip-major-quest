/**
 * 14 skenario pertanyaan lintas-dimensi (multi-trait).
 * Termasuk skenario yang membedakan preferensi akademik/riset (S1) vs praktik/terapan (D4 Vokasi).
 */
export const QUESTIONS = [
  {
    chapter: "BAB 1 · VIBE UTAMA",
    badge: "PROYEK BEBAS",
    text: "Libur panjang, tiba-tiba kamu ditantang bikin proyek bebas. Kamu gas bikin…",
    options: [
      { text: "Aplikasi, alat pintar, atau game yang beneran jalan", traits: { tech: 3, build: 1 } },
      { text: "Kampanye kesehatan, inovasi pangan, atau aksi lingkungan", traits: { health: 2, nature: 2 } },
      { text: "Usaha kecil-kecilan yang cuan dan bisa scale up", traits: { biz: 3, finance: 1 } },
      { text: "Podcast, tulisan, dokumenter, atau forum diskusi seru", traits: { people: 3, law: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · VIBE UTAMA",
    badge: "KERJA TIM",
    text: "Grup tugas lagi chaos banget. Biasanya kamu otomatis jadi yang…",
    options: [
      { text: "Nyari akar masalah teknisnya dan beresin diam-diam", traits: { tech: 2, science: 2 } },
      { text: "Bagi tugas, bikin timeline, dan mastiin target aman", traits: { biz: 3, finance: 1 } },
      { text: "Mastiin semua anggota fit, nggak burnout, dan nyaman", traits: { health: 2, people: 2 } },
      { text: "Nengahi perdebatan pakai aturan dan logika yang adil", traits: { law: 3, people: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · VIBE UTAMA",
    badge: "DUNIA KONTEN",
    text: "Konten yang paling bikin kamu lupa waktu pas scrolling…",
    options: [
      { text: "Teardown gadget, AI, coding, atau cara kerja mesin", traits: { tech: 2, build: 2 } },
      { text: "Bedah ruang estetik, arsitektur kota, atau peta dunia", traits: { spatial: 3, build: 1 } },
      { text: "Cerita bisnis, investasi, startup, dan ekonomi global", traits: { biz: 2, finance: 2 } },
      { text: "Kasus hukum, sejarah, budaya dunia, atau psikologi", traits: { people: 2, law: 2 } }
    ]
  },
  {
    chapter: "BAB 1 · VIBE UTAMA",
    badge: "MAPEL FAVORIT",
    text: "Mata pelajaran yang paling jarang bikin kamu ngantuk…",
    options: [
      { text: "Matematika, Statistika, atau Informatika", traits: { tech: 2, finance: 2, science: 1 } },
      { text: "Fisika atau Kimia, apalagi pas praktikum lab", traits: { science: 3, build: 1 } },
      { text: "Biologi, Geografi, atau hal yang berbau alam", traits: { nature: 3, health: 1 } },
      { text: "Ekonomi, Sosiologi, Sejarah, PPKn, atau Bahasa", traits: { law: 2, people: 2, biz: 1 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "TEMPAT KERJA",
    text: "Kalau boleh pilih markas kerja impian, kamu paling betah di…",
    options: [
      { text: "Ruang studio desain, proyek gedung, atau lapangan kota", traits: { spatial: 3, build: 2 } },
      { text: "Laboratorium riset, rumah sakit, atau klinik modern", traits: { science: 2, health: 3 } },
      { text: "Alam bebas: laut, hutan, sawah, tambak, atau gunung", traits: { nature: 4 } },
      { text: "Kantor startup, ruang sidang, atau redaksi media", traits: { biz: 2, law: 2, people: 1 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "CARAMU BELAJAR",
    text: "Cara belajar yang paling bikin ilmu nempel di kepalamu…",
    options: [
      { text: "Ngulik rumus, bukti logis, dan pola di balik data", traits: { science: 2, finance: 2, tech: 1 } },
      { text: "Langsung praktik bikin prototipe, bongkar-pasang, atau simulasi", traits: { build: 3, tech: 1 } },
      { text: "Visual: bikin sketsa, peta konsep, maket, atau infografis", traits: { spatial: 3, people: 1 } },
      { text: "Diskusi, studi kasus nyata, debat, dan baca cerita orang", traits: { people: 2, law: 2, biz: 1 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "SENJATA ANDALAN",
    text: "Diberi satu superpower buat karier masa depan, kamu ambil…",
    options: [
      { text: "Bisa bikin software, sistem IoT, atau model AI dalam semalam", traits: { tech: 4 } },
      { text: "Bisa nebak arah pasar, laporan keuangan, dan peluang cuan", traits: { finance: 3, biz: 2 } },
      { text: "Bisa nyembuhin penyakit dan nyiptain formula obat/pangan baru", traits: { health: 3, science: 2 } },
      { text: "Bisa bikin audiens percaya lewat negosiasi, bahasa, atau diplomasi", traits: { people: 3, law: 2 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "HAL YANG DIHINDARI",
    text: "Dari ini, mana situasi yang paling bikin kamu cepat bosen?",
    options: [
      { text: "Cuma ngomong teori terus tanpa bikin karya fisik atau sistem nyata", traits: { build: 3, spatial: 1 } },
      { text: "Duduk terus di depan layar tanpa ketemu manusia atau turun lapangan", traits: { people: 2, nature: 2 } },
      { text: "Kerjaan tanpa angka, fakta, atau bukti riset yang terukur", traits: { finance: 2, science: 2 } },
      { text: "Lingkungan kaku yang nggak peduli keadilan atau aturan main jelas", traits: { law: 3, health: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "MASALAH BESAR",
    text: "Kalau dikasih anggaran besar buat beresin satu isu, kamu pilih…",
    options: [
      { text: "Kemacetan, banjir rob, dan tata kota yang belum manusiawi", traits: { spatial: 3, build: 2, law: 1 } },
      { text: "Krisis iklim, limbah industri, dan kelestarian laut/pangan", traits: { nature: 3, science: 2 } },
      { text: "Kesenjangan ekonomi, UMKM susah berkembang, dan literasi keuangan", traits: { biz: 2, finance: 3 } },
      { text: "Akses layanan kesehatan, mental health, dan keselamatan kerja", traits: { health: 3, people: 1, law: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "SKALA KERJA",
    text: "Kamu paling puas ketika hasil kerjamu terasa di…",
    options: [
      { text: "Perangkat, jaringan, atau aplikasi yang dipakai jutaan user", traits: { tech: 3, biz: 1 } },
      { text: "Bangunan, pabrik, kapal, atau sistem produksi yang super rapi", traits: { build: 3, biz: 1, spatial: 1 } },
      { text: "Kualitas hidup pasien, komunitas, atau ekosistem alam sekitar", traits: { health: 2, nature: 2, people: 1 } },
      { text: "Kebijakan publik, putusan hukum, atau karya budaya yang tahan lama", traits: { law: 3, people: 2 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "STYLE ANALISIS",
    text: "Pas ketemu masalah baru yang rumit, langkah pertamamu…",
    options: [
      { text: "Ngumpulin data, bikin grafik/spreadsheet, lalu hitung risikonya", traits: { finance: 3, tech: 1, science: 1 } },
      { text: "Cek regulasi, baca arsip/sumber resmi, dan pahami konteksnya", traits: { law: 2, people: 2, science: 1 } },
      { text: "Observasi langsung di lapangan, ngambil sampel, dan uji coba", traits: { nature: 2, science: 2, build: 1 } },
      { text: "Rancang sketsa solusi dan presentasiin idenya ke orang-orang", traits: { spatial: 2, biz: 2, people: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "LIMA TAHUN LAGI",
    text: "Lima tahun dari sekarang, kamu paling bangga kalau dikenal sebagai…",
    options: [
      { text: "Inovator teknologi, ilmuwan, atau peneliti yang nemuin terobosan", traits: { science: 3, tech: 2 } },
      { text: "Builder andal: arsitek, insinyur, atau penggerak industri & maritim", traits: { build: 3, spatial: 1, nature: 1 } },
      { text: "Leader bisnis, analis handal, atau founder yang mandiri finansial", traits: { biz: 3, finance: 2 } },
      { text: "Penggerak sosial, tenaga kesehatan, diplomat, atau storyteller berpengaruh", traits: { people: 2, health: 2, law: 1 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "PROPORSI PRAKTIK",
    text: "Kalau boleh pilih format kuliah yang paling bikin kamu semangat…",
    options: [
      { text: "Mayoritas praktik bengkel, studio, proyek industri, dan magang nyata", traits: { applied: 5 } },
      { text: "Seimbang antara simulasi/praktikum langsung dan konsep teori", traits: { applied: 3, science: 1 } },
      { text: "Mendalami konsep, teori, dan diskusi kritis di kelas atau seminar", traits: { science: 2, law: 1, people: 1 } },
      { text: "Fokus riset ilmiah, eksperimen lab, dan pembuktian data jangka panjang", traits: { science: 3, tech: 1 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "TARGET LULUS",
    text: "Begitu lulus kuliah nanti, bayangan langkah pertamamu paling dekat ke…",
    options: [
      { text: "Langsung kerja di pabrik, proyek, perusahaan, atau operasional lapangan", traits: { applied: 4, build: 1, biz: 1 } },
      { text: "Masuk dunia profesional pakai skill sertifikasi (pajak, logistik, PR, bahasa)", traits: { applied: 4, finance: 1, people: 1 } },
      { text: "Lanjut studi/riset, jadi analis, atau mengembangkan ilmu di bidang spesifik", traits: { science: 3, finance: 1, law: 1 } },
      { text: "Lanjut profesi (dokter/apoteker/psikolog) atau karier spesialis berbasis riset", traits: { health: 3, science: 2 } }
    ]
  }
];
