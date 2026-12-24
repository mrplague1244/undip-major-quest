/**
 * Panduan jalur masuk (SNBP, UTBK-SNBT, UM UNDIP, IUP) untuk seluruh 65 prodi UNDIP.
 *
 * CATATAN PENTING:
 * - Tim SNPMB dan UNDIP tidak merilis passing grade / nilai minimal resmi
 *   untuk SNBP (nilai rapor) maupun UTBK-SNBT (total atau per subtes).
 * - Seluruh rentang nilai di file ini bersifat ESTIMASI ACUAN BELAJAR / TARGET TRYOUT,
 *   bukan batas kelulusan resmi.
 * - Mata pelajaran pendukung SNBP mengacu pada rumpun ilmu Kurikulum Merdeka
 *   (Permendikbudristek).
 */

export const OFFICIAL_PORTALS = {
  analitica: {
    label: "Cek Daya Tampung & Peminat UNDIP di Analitica",
    url: "https://analitica.id/tools/daya-tampung/kampus/universitas-diponegoro"
  },
  pmb: {
    label: "Portal Resmi PMB UNDIP",
    url: "https://pmb.undip.ac.id/"
  },
  iup: {
    label: "Info Kelas Internasional (IUP) UNDIP",
    url: "https://pmb.undip.ac.id/"
  }
};

export const TRACK_TIERS = {
  sangat_ketat: {
    id: "sangat_ketat",
    label: "Sangat Ketat",
    cls: "tier-very-high",
    utbkRange: "705 – 750+",
    raporRange: "90 – 94+",
    raporNote: "Sangat disarankan nilai rapor konsisten naik & mapel pendukung menonjol."
  },
  ketat: {
    id: "ketat",
    label: "Ketat",
    cls: "tier-high",
    utbkRange: "665 – 710",
    raporRange: "87 – 91",
    raporNote: "Pertahankan tren rapor stabil dan sertifikat pendukung yang relevan."
  },
  menengah: {
    id: "menengah",
    label: "Menengah",
    cls: "tier-mid",
    utbkRange: "620 – 670",
    raporRange: "84 – 88",
    raporNote: "Fokus perkuat 2 mapel pendukung utama serta prestasi sekolah."
  },
  moderat: {
    id: "moderat",
    label: "Relatif Longgar",
    cls: "tier-mod",
    utbkRange: "565 – 625",
    raporRange: "80 – 85",
    raporNote: "Tetap jaga konsistensi nilai rapor semester 1–5 dan portofolio prestasi."
  }
};

// Pemetaan tier keketatan estimasi (berdasarkan tren peminat & daya tampung historis umum).
const TIER_BY_MAJOR = {
  // Sangat Ketat
  kedokteran: "sangat_ketat",
  kedokteran_gigi: "sangat_ketat",
  informatika: "sangat_ketat",
  teknik_industri: "sangat_ketat",
  psikologi: "sangat_ketat",
  ilmu_komunikasi: "sangat_ketat",
  // Ketat
  hukum: "ketat",
  manajemen: "ketat",
  akuntansi: "ketat",
  bisnis_digital: "ketat",
  ekonomi: "ketat",
  hubungan_internasional: "ketat",
  ilmu_pemerintahan: "ketat",
  administrasi_bisnis: "ketat",
  administrasi_publik: "ketat",
  teknik_sipil: "ketat",
  arsitektur: "ketat",
  teknik_kimia: "ketat",
  pwk: "ketat",
  teknik_mesin: "ketat",
  teknik_elektro: "ketat",
  teknik_komputer: "ketat",
  statistika: "ketat",
  farmasi: "ketat",
  ilmu_gizi: "ketat",
  ilmu_keperawatan: "ketat",
  kesehatan_masyarakat: "ketat",
  k3: "ketat",
  teknologi_pangan: "ketat",
  // Menengah
  ekonomi_islam: "menengah",
  sastra_inggris: "menengah",
  bahasa_jepang: "menengah",
  ilmu_perpustakaan: "menengah",
  antropologi_sosial: "menengah",
  sejarah: "menengah",
  sastra_indonesia: "menengah",
  teknik_lingkungan: "menengah",
  teknik_perkapalan: "menengah",
  teknik_geologi: "menengah",
  teknik_geodesi: "menengah",
  matematika: "menengah",
  bioteknologi: "menengah",
  kimia: "menengah",
  fisika: "menengah",
  biologi: "menengah",
  agribisnis: "menengah",
  ilmu_kelautan: "menengah",
  oseanografi: "menengah",
  d4_akp: "menengah",
  d4_mal: "menengah",
  d4_ih: "menengah",
  d4_trki: "menengah",
  d4_tro: "menengah",
  d4_tispa: "menengah",
  // Relatif Longgar / Moderat
  peternakan: "moderat",
  agroekoteknologi: "moderat",
  manajemen_sumber_daya_perairan: "moderat",
  akuakultur: "moderat",
  perikanan_tangkap: "moderat",
  teknologi_hasil_perikanan: "moderat",
  d4_rpm: "moderat",
  d4_trkp: "moderat",
  d4_tli: "moderat",
  d4_ptpr: "moderat",
  d4_bat: "moderat"
};

// Mapel pendukung SNBP & subtes prioritas UTBK berdasarkan karakter tiap jurusan.
const PROFILE_GROUPS = {
  med: {
    mapel: ["Biologi", "Kimia"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Inggris", "Penalaran Matematika"]
  },
  nursing_gizi: {
    mapel: ["Biologi", "Kimia"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Indonesia", "Pengetahuan Kuantitatif"]
  },
  kesmas_k3: {
    mapel: ["Biologi", "Matematika"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Indonesia", "Penalaran Matematika"]
  },
  eng_math_phys: {
    mapel: ["Matematika Tingkat Lanjut", "Fisika"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Penalaran Umum"]
  },
  eng_chem: {
    mapel: ["Kimia", "Matematika Tingkat Lanjut"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Penalaran Umum"]
  },
  eng_computing: {
    mapel: ["Matematika Tingkat Lanjut", "Informatika / Fisika"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Literasi Bahasa Inggris"]
  },
  eng_spatial: {
    mapel: ["Matematika", "Fisika / Geografi"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Pemahaman Bacaan & Menulis"]
  },
  sci_bio: {
    mapel: ["Biologi", "Kimia"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Indonesia", "Penalaran Matematika"]
  },
  sci_chem: {
    mapel: ["Kimia", "Matematika"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Penalaran Umum"]
  },
  sci_math_stat: {
    mapel: ["Matematika Tingkat Lanjut", "Statistika / Informatika"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Penalaran Umum"]
  },
  agro_marine: {
    mapel: ["Biologi", "Kimia / Geografi"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Indonesia", "Pengetahuan Kuantitatif"]
  },
  econ_biz: {
    mapel: ["Ekonomi", "Matematika"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Literasi Bahasa Inggris"]
  },
  accounting: {
    mapel: ["Matematika", "Ekonomi"],
    subtests: ["Penalaran Matematika", "Pengetahuan Kuantitatif", "Penalaran Umum"]
  },
  law_gov: {
    mapel: ["Sosiologi", "Pendidikan Pancasila (PPKn)"],
    subtests: ["Pemahaman Bacaan & Menulis", "Penalaran Umum", "Literasi Bahasa Indonesia"]
  },
  intl_lang: {
    mapel: ["Bahasa Inggris / Asing", "Sosiologi / Sejarah"],
    subtests: ["Literasi Bahasa Inggris", "Pengetahuan & Pemahaman Umum", "Pemahaman Bacaan & Menulis"]
  },
  comm_hum: {
    mapel: ["Sosiologi", "Bahasa Indonesia / Inggris"],
    subtests: ["Pemahaman Bacaan & Menulis", "Literasi Bahasa Indonesia", "Pengetahuan & Pemahaman Umum"]
  },
  culture_hist: {
    mapel: ["Sejarah", "Bahasa Indonesia / Sosiologi"],
    subtests: ["Pemahaman Bacaan & Menulis", "Pengetahuan & Pemahaman Umum", "Literasi Bahasa Indonesia"]
  },
  psych: {
    mapel: ["Sosiologi", "Matematika / Biologi"],
    subtests: ["Penalaran Umum", "Literasi Bahasa Inggris", "Pengetahuan Kuantitatif"]
  }
};

const GROUP_BY_MAJOR = {
  // FK & FKM
  kedokteran: "med",
  kedokteran_gigi: "med",
  farmasi: "med",
  ilmu_keperawatan: "nursing_gizi",
  ilmu_gizi: "nursing_gizi",
  kesehatan_masyarakat: "kesmas_k3",
  k3: "kesmas_k3",
  // FT
  teknik_sipil: "eng_math_phys",
  teknik_mesin: "eng_math_phys",
  teknik_elektro: "eng_math_phys",
  teknik_industri: "eng_math_phys",
  teknik_perkapalan: "eng_math_phys",
  teknik_geologi: "eng_spatial",
  teknik_geodesi: "eng_spatial",
  arsitektur: "eng_spatial",
  pwk: "eng_spatial",
  teknik_kimia: "eng_chem",
  teknik_lingkungan: "eng_chem",
  teknik_komputer: "eng_computing",
  // FSM
  matematika: "sci_math_stat",
  statistika: "sci_math_stat",
  informatika: "eng_computing",
  fisika: "eng_math_phys",
  kimia: "sci_chem",
  biologi: "sci_bio",
  bioteknologi: "sci_bio",
  // FPP & FPIK
  peternakan: "agro_marine",
  teknologi_pangan: "sci_chem",
  agroekoteknologi: "agro_marine",
  agribisnis: "econ_biz",
  manajemen_sumber_daya_perairan: "agro_marine",
  akuakultur: "agro_marine",
  perikanan_tangkap: "agro_marine",
  ilmu_kelautan: "agro_marine",
  oseanografi: "eng_math_phys",
  teknologi_hasil_perikanan: "sci_chem",
  // FEB
  manajemen: "econ_biz",
  ekonomi: "econ_biz",
  ekonomi_islam: "econ_biz",
  bisnis_digital: "econ_biz",
  akuntansi: "accounting",
  // FH, FISIP, FIB, FPsi
  hukum: "law_gov",
  ilmu_pemerintahan: "law_gov",
  administrasi_publik: "law_gov",
  administrasi_bisnis: "econ_biz",
  ilmu_komunikasi: "comm_hum",
  hubungan_internasional: "intl_lang",
  sastra_indonesia: "culture_hist",
  sastra_inggris: "intl_lang",
  bahasa_jepang: "intl_lang",
  sejarah: "culture_hist",
  ilmu_perpustakaan: "culture_hist",
  antropologi_sosial: "comm_hum",
  psikologi: "psych",
  // SV (D4)
  d4_trki: "eng_chem",
  d4_rpm: "eng_math_phys",
  d4_tro: "eng_computing",
  d4_trkp: "eng_math_phys",
  d4_tli: "eng_math_phys",
  d4_ptpr: "eng_spatial",
  d4_tispa: "eng_spatial",
  d4_akp: "accounting",
  d4_mal: "econ_biz",
  d4_bat: "intl_lang",
  d4_ih: "comm_hum"
};

export function getMajorTrackInsights(major) {
  const tierKey = TIER_BY_MAJOR[major.id] || "menengah";
  const tier = TRACK_TIERS[tierKey];
  const groupKey = GROUP_BY_MAJOR[major.id] || "comm_hum";
  const group = PROFILE_GROUPS[groupKey];

  return {
    tier,
    snbp: {
      mapelPendukung: group.mapel,
      raporRange: tier.raporRange,
      note: tier.raporNote
    },
    utbk: {
      scoreRange: tier.utbkRange,
      subtestFocus: group.subtests
    },
    um: {
      isVokasi: major.degree === "D4",
      note: major.degree === "D4"
        ? "Untuk D4 Sekolah Vokasi, tersedia jalur UM Vokasi (CBT) serta Jalur Prestasi Sekolah Vokasi (JPSV)."
        : "Tersedia melalui Ujian Mandiri (UM) S1 UNDIP; pantau skema seleksi terbaru di portal PMB UNDIP."
    },
    iup: {
      available: Boolean(major.hasIUP),
      note: major.hasIUP
        ? "Prodi ini membuka kelas IUP (International Undergraduate Program) dengan pengantar bahasa Inggris."
        : "Prodi ini saat ini belum membuka kelas IUP. Cek opsi prodi IUP lain di tab Opsi lain."
    }
  };
}
