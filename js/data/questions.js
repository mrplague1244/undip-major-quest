/**
 * 20 pertanyaan asesmen lintas-dimensi berbasis profil minat (12 dimensi: RIASEC + gaya kerja + nilai).
 * Seluruh 12 dimensi trait dirancang seimbang dari sisi frekuensi opsi, nilai harapan (μ), dan
 * simpangan baku (σ) sehingga tidak ada jurusan atau fakultas yang diuntungkan/dirugikan secara struktural.
 *
 * Ditambah hingga 2 pertanyaan klarifikasi adaptif (tie-breaker murni) oleh QuestEngine.
 */
export const QUESTIONS = [
  // ===== BAB 1 · RASA INGIN TAHU (5 soal) =====
  {
    chapter: "BAB 1 · RASA INGIN TAHU",
    badge: "PROYEK BEBAS",
    text: "Libur panjang, tiba-tiba kamu ditantang bikin proyek bebas. Kamu paling semangat bikin…",
    options: [
      { text: "Aplikasi, alat pintar, atau game yang beneran jalan", traits: { tech: 3, build: 1 } },
      { text: "Kampanye kesehatan, inovasi pangan, atau aksi lingkungan", traits: { health: 2, nature: 2 } },
      { text: "Usaha kecil-kecilan yang cuan dan bisa berkembang", traits: { biz: 3, finance: 1 } },
      { text: "Esai budaya, terjemahan karya, zine, atau dokumenter sejarah", traits: { culture: 3, people: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · RASA INGIN TAHU",
    badge: "KERJA TIM",
    text: "Grup tugas lagi chaos banget. Biasanya kamu otomatis jadi yang…",
    options: [
      { text: "Nyari akar masalah teknisnya dan beresin diam-diam", traits: { tech: 2, science: 2 } },
      { text: "Bagi tugas, bikin timeline, dan mastiin target aman", traits: { biz: 3, applied: 1 } },
      { text: "Mastiin semua anggota fit, didengar, dan tetap nyaman", traits: { health: 2, people: 2 } },
      { text: "Nengahi perdebatan pakai aturan dan argumen yang adil", traits: { law: 3, culture: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · RASA INGIN TAHU",
    badge: "DUNIA KONTEN",
    text: "Konten yang paling bikin kamu lupa waktu pas scrolling…",
    options: [
      { text: "Teardown gadget, AI, coding, atau cara kerja mesin", traits: { tech: 2, build: 2 } },
      { text: "Bedah ruang estetik, arsitektur kota, atau peta dunia", traits: { spatial: 3, build: 1 } },
      { text: "Cerita bisnis, investasi, startup, dan ekonomi global", traits: { biz: 2, finance: 2 } },
      { text: "Sejarah dunia, budaya asing, sastra, atau isu sosial", traits: { culture: 3, law: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · RASA INGIN TAHU",
    badge: "MAPEL FAVORIT",
    text: "Mata pelajaran yang paling jarang bikin kamu ngantuk…",
    options: [
      { text: "Matematika, Statistika, atau Informatika", traits: { tech: 2, finance: 2 } },
      { text: "Fisika atau Kimia, apalagi pas praktikum lab", traits: { science: 3, build: 1 } },
      { text: "Biologi, Geografi, atau materi seputar alam", traits: { nature: 3, health: 1 } },
      { text: "Bahasa Asing, Sastra, Sejarah, atau Sosiologi", traits: { culture: 2, people: 1, law: 1 } }
    ]
  },
  {
    chapter: "BAB 1 · RASA INGIN TAHU",
    badge: "PAMERAN KAMPUS",
    text: "Kalau mampir ke pameran karya mahasiswa, booth mana yang kamu samperin duluan?",
    options: [
      { text: "Robotika, IoT, dan demo aplikasi pintar terbaru", traits: { tech: 2, applied: 2 } },
      { text: "Maket bangunan futuristik, peta 3D, dan desain kota", traits: { spatial: 3, applied: 1 } },
      { text: "Prototipe obat, mikrobiologi, atau alat uji lab modern", traits: { science: 2, health: 2 } },
      { text: "Ekspedisi laut, konservasi satwa, dan teknologi pangan lokal", traits: { nature: 3, science: 1 } }
    ]
  },

  // ===== BAB 2 · GAYA MIKIR & BELAJAR (5 soal) =====
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "TEMPAT KERJA",
    text: "Kalau boleh pilih markas kerja impian, kamu paling betah di…",
    options: [
      { text: "Ruang studio desain, proyek gedung, atau lapangan kota", traits: { spatial: 3, build: 1 } },
      { text: "Laboratorium riset, rumah sakit, atau klinik modern", traits: { science: 2, health: 2 } },
      { text: "Alam bebas: laut, hutan, lahan tani, tambak, atau pegunungan", traits: { nature: 4 } },
      { text: "Museum, penerbit, perpustakaan, atau ruang redaksi media", traits: { culture: 2, people: 2 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "CARAMU BELAJAR",
    text: "Cara belajar yang paling bikin ilmu nempel di kepalamu…",
    options: [
      { text: "Ngulik rumus, bukti logis, dan pola di balik data", traits: { science: 2, finance: 2 } },
      { text: "Langsung praktik bongkar-pasang, bengkel, atau simulasi industri", traits: { build: 2, applied: 2 } },
      { text: "Visual: bikin sketsa, peta konsep, maket, atau infografis", traits: { spatial: 3, culture: 1 } },
      { text: "Diskusi, wawancara, studi kasus nyata, dan debat isu publik", traits: { people: 2, law: 2 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "SENJATA ANDALAN",
    text: "Diberi satu superpower buat karier masa depan, kamu ambil…",
    options: [
      { text: "Bisa bikin software, sistem IoT, atau model AI dalam semalam", traits: { tech: 4 } },
      { text: "Bisa baca arah pasar, laporan keuangan, dan peluang usaha", traits: { finance: 2, biz: 2 } },
      { text: "Bisa menyembuhkan penyakit dan merancang obat atau gizi tepat", traits: { health: 3, science: 1 } },
      { text: "Bisa fasih banyak bahasa dan memikat audiens lewat cerita", traits: { culture: 2, people: 2 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "HAL YANG DIHINDARI",
    text: "Dari ini, mana situasi yang paling bikin kamu cepat bosan?",
    options: [
      { text: "Cuma teori terus tanpa bikin karya fisik atau sistem nyata", traits: { build: 2, applied: 2 } },
      { text: "Duduk terus di layar tanpa ketemu manusia atau turun lapangan", traits: { people: 2, nature: 2 } },
      { text: "Kerjaan tanpa angka, bukti riset, atau fakta terukur", traits: { finance: 2, science: 2 } },
      { text: "Lingkungan kaku yang nggak peduli keadilan atau aturan main jelas", traits: { law: 3, biz: 1 } }
    ]
  },
  {
    chapter: "BAB 2 · GAYA MIKIR",
    badge: "DILEMA TUGAS",
    text: "Di sebuah tugas besar, kamu paling pengin pegang bagian mana?",
    options: [
      { text: "Merancang struktur visual, denah, atau tata letak yang presisi", traits: { spatial: 3, build: 1 } },
      { text: "Menganalisis laporan keuangan, pajak, dan perhitungan anggaran", traits: { finance: 3, law: 1 } },
      { text: "Menguji hipotesis lewat eksperimen atau observasi sampel", traits: { science: 2, nature: 2 } },
      { text: "Mewawancarai warga/pasien dan menyusun pendampingan nyata", traits: { health: 2, people: 2 } }
    ]
  },

  // ===== BAB 3 · NILAI & DAMPAK (5 soal) =====
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "MASALAH BESAR",
    text: "Kalau dikasih anggaran besar buat beresin satu isu, kamu pilih…",
    options: [
      { text: "Kemacetan, banjir rob, dan tata kota yang belum manusiawi", traits: { spatial: 2, build: 1, law: 1 } },
      { text: "Krisis iklim, limbah industri, dan kelestarian laut/pangan", traits: { nature: 3, science: 1 } },
      { text: "Kesenjangan ekonomi, UMKM susah berkembang, dan literasi finansial", traits: { biz: 2, finance: 2 } },
      { text: "Akses layanan kesehatan, kesehatan mental, dan keselamatan kerja", traits: { health: 3, people: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "SKALA KERJA",
    text: "Kamu paling puas ketika hasil kerjamu terasa di…",
    options: [
      { text: "Perangkat, jaringan, atau aplikasi yang dipakai jutaan user", traits: { tech: 3, biz: 1 } },
      { text: "Bangunan, pabrik, kapal, atau lini produksi yang super rapi", traits: { build: 3, applied: 1 } },
      { text: "Kualitas hidup pasien, komunitas, atau ekosistem alam sekitar", traits: { health: 2, nature: 2 } },
      { text: "Kebijakan publik, putusan hukum, atau karya budaya yang tahan lama", traits: { law: 2, culture: 2 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "STYLE ANALISIS",
    text: "Pas ketemu masalah baru yang rumit, langkah pertamamu…",
    options: [
      { text: "Ngumpulin data, bikin grafik/spreadsheet, lalu hitung risikonya", traits: { finance: 2, tech: 1, science: 1 } },
      { text: "Cek regulasi, baca arsip/sumber resmi, dan pahami sejarah konteksnya", traits: { law: 2, culture: 2 } },
      { text: "Observasi langsung di lapangan, ambil sampel, dan uji coba", traits: { nature: 2, science: 1, build: 1 } },
      { text: "Rancang sketsa solusi lalu presentasiin idenya ke orang-orang", traits: { spatial: 2, biz: 1, people: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "LIMA TAHUN LAGI",
    text: "Lima tahun dari sekarang, kamu paling bangga kalau dikenal sebagai…",
    options: [
      { text: "Inovator teknologi, ilmuwan, atau peneliti yang nemuin terobosan", traits: { science: 2, tech: 2 } },
      { text: "Builder andal: arsitek, insinyur, atau penggerak industri & maritim", traits: { build: 2, spatial: 2 } },
      { text: "Leader bisnis, analis handal, atau founder yang mandiri finansial", traits: { biz: 2, finance: 2 } },
      { text: "Diplomat, tenaga kesehatan, penulis, atau penggerak sosial berpengaruh", traits: { people: 2, health: 1, culture: 1 } }
    ]
  },
  {
    chapter: "BAB 3 · FOKUS DAMPAK",
    badge: "MISI FAVORIT",
    text: "Kalau ikut kompetisi tingkat nasional, kategori mana yang paling kamu incar?",
    options: [
      { text: "Debat hukum, diplomasi MUN, atau perancangan kebijakan publik", traits: { law: 3, people: 1 } },
      { text: "Karya tulis sastra, penerjemahan, fotografi budaya, atau kurasi arsip", traits: { culture: 4 } },
      { text: "Hackathon AI, aplikasi web, atau kompetisi analisis data", traits: { tech: 2, finance: 2 } },
      { text: "Rancangan alat/jembatan, business plan logistik, atau proyek terapan", traits: { build: 1, biz: 1, applied: 2 } }
    ]
  },

  // ===== BAB 4 · POLA INTERAKSI & GAYA KULIAH (5 soal) =====
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "INTERAKSI HARIAN",
    text: "Di lingkungan kerja idealmu, sebagian besar waktumu diisi oleh…",
    options: [
      { text: "Merawat pasien langsung, edukasi gizi, atau menangani kasus klinis", traits: { health: 3, people: 1 } },
      { text: "Mengoperasikan mesin, listrik, sistem otomasi, atau alat industri", traits: { build: 2, tech: 1, applied: 1 } },
      { text: "Riset ekosistem laut, lahan pertanian, peternakan, atau geologi", traits: { nature: 3, spatial: 1 } },
      { text: "Menulis, menerjemahkan, merancang event/PR, atau komunikasi merek", traits: { people: 2, culture: 1, biz: 1 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "TOLOK UKUR SUKSES",
    text: "Buat kamu, bukti paling nyata kalau kerjaanmu berhasil adalah…",
    options: [
      { text: "Angka efisiensi naik, biaya hemat, dan laporan keuangan akurat", traits: { finance: 2, biz: 2 } },
      { text: "Aturan ditegakkan, layanan publik membaik, dan konflik selesai", traits: { law: 3, people: 1 } },
      { text: "Prototipe/sistem bebas bug dan langsung siap dipakai di lapangan", traits: { tech: 2, applied: 2 } },
      { text: "Pasien pulih, lingkungan makin bersih, dan komunitas lebih sehat", traits: { health: 2, nature: 2 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "EKSPRESI KARYA",
    text: "Bentuk portofolio atau tugas akhir yang paling pengin kamu pamerin…",
    options: [
      { text: "Kumpulan riset ilmiah, artikel terbitan, atau analisis arsip mendalam", traits: { science: 2, culture: 2 } },
      { text: "Peta GIS, maket arsitektur, atau masterplan tata ruang/wilayah", traits: { spatial: 3, law: 1 } },
      { text: "Kampanye komunikasi digital, event besar, atau strategi merek", traits: { people: 2, biz: 2 } },
      { text: "Karya terapan siap pakai: mesin, modul PLC, sistem pajak, atau logistik", traits: { applied: 3, build: 1 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "PROPORSI PRAKTIK",
    text: "Kalau boleh pilih format kuliah yang paling bikin kamu betah…",
    options: [
      { text: "Mayoritas praktik bengkel, studio, proyek industri, dan magang nyata", traits: { applied: 4 } },
      { text: "Seimbang antara praktikum langsung dan pendalaman teori terapan", traits: { applied: 2, build: 1, science: 1 } },
      { text: "Diskusi kritis tentang hukum, masyarakat, sastra, dan budaya global", traits: { law: 1, culture: 2, people: 1 } },
      { text: "Fokus riset ilmiah, eksperimen lab, dan pembuktian data jangka panjang", traits: { science: 3, finance: 1 } }
    ]
  },
  {
    chapter: "BAB 4 · GAYA KULIAH",
    badge: "TARGET LULUS",
    text: "Begitu lulus kuliah nanti, bayangan langkah pertamamu paling dekat ke…",
    options: [
      { text: "Langsung kerja di pabrik, proyek konstruksi, logistik, atau operasional", traits: { applied: 3, build: 1 } },
      { text: "Masuk dunia profesional: pajak, PR, bahasa bisnis, atau startup", traits: { applied: 2, biz: 1, finance: 1 } },
      { text: "Lanjut studi/riset, jadi analis data, ilmuwan, atau peneliti kebijakan", traits: { science: 2, finance: 1, law: 1 } },
      { text: "Jalur profesi (dokter/apoteker/psikolog) atau karier kemanusiaan & budaya", traits: { health: 2, people: 1, culture: 1 } }
    ]
  }
];
