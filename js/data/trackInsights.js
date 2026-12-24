/**
 * Panduan jalur masuk (SNBP, UTBK-SNBT, UM UNDIP, IUP) untuk seluruh 65 prodi UNDIP.
 *
 * SUMBER DATA DAYA TAMPUNG & PEMINAT:
 * - Data resmi SNPMB 2026 sebagaimana dirangkum oleh Analitica:
 *   https://analitica.id/tools/daya-tampung/kampus/universitas-diponegoro
 * - Kuota: Daya tampung 2026. Peminat & Diterima (SNBP): realisasi tahun terakhir.
 * - Keketatan (%): sesuai rumus resmi SNPMB (makin kecil = makin ketat).
 * - SNPMB dan UNDIP tidak merilis passing grade / nilai minimal resmi (rapor maupun UTBK),
 *   sehingga file ini sengaja TIDAK mencantumkan angka nilai minimal/skor tebakan.
 * - Mata pelajaran pendukung SNBP mengacu pada rumpun ilmu Kurikulum Merdeka
 *   (Permendikbudristek). Subtes prioritas UTBK bersifat saran strategi belajar.
 */

export const OFFICIAL_PORTALS = {
  analitica: {
    label: "Cek Data Lengkap SNPMB 2026 di Analitica",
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

export function classifyTightness(pct) {
  if (pct === null || pct === undefined) {
    return { id: "unknown", label: "Belum Ada Data", cls: "tier-mid" };
  }
  if (pct <= 5) {
    return { id: "sangat_ketat", label: "Sangat Ketat", cls: "tier-very-high" };
  }
  if (pct < 15) {
    return { id: "sedang", label: "Sedang", cls: "tier-high" };
  }
  if (pct < 30) {
    return { id: "moderat", label: "Cukup Longgar", cls: "tier-mid" };
  }
  return { id: "longgar", label: "Longgar", cls: "tier-mod" };
}

// Data resmi SNPMB 2026 per prodi: q = kuota 2026, a = peminat terakhir, acc = diterima (SNBP), t = keketatan (%).
export const SNPMB_2026 = {
  hukum: { snbt: { q: 287, a: 4204, t: 6.64 }, snbp: { q: 184, a: 1958, acc: 184, t: 9.4 } },
  sastra_indonesia: { snbt: { q: 84, a: 483, t: 17.39 }, snbp: { q: 44, a: 394, acc: 44, t: 11.17 } },
  sastra_inggris: { snbt: { q: 67, a: 821, t: 7.92 }, snbp: { q: 43, a: 692, acc: 43, t: 6.21 } },
  sejarah: { snbt: { q: 64, a: 327, t: 21.41 }, snbp: { q: 35, a: 260, acc: 35, t: 13.46 } },
  ilmu_perpustakaan: { snbt: { q: 60, a: 627, t: 9.89 }, snbp: { q: 39, a: 376, acc: 39, t: 10.37 } },
  antropologi_sosial: { snbt: { q: 61, a: 604, t: 10.1 }, snbp: { q: 40, a: 384, acc: 40, t: 10.42 } },
  bahasa_jepang: { snbt: { q: 60, a: 600, t: 10.0 }, snbp: { q: 39, a: 395, acc: 39, t: 9.87 } },
  administrasi_publik: { snbt: { q: 75, a: 1383, t: 5.5 }, snbp: { q: 50, a: 778, acc: 50, t: 6.43 } },
  administrasi_bisnis: { snbt: { q: 85, a: 2169, t: 3.87 }, snbp: { q: 56, a: 1308, acc: 56, t: 4.28 } },
  ilmu_pemerintahan: { snbt: { q: 78, a: 973, t: 8.02 }, snbp: { q: 52, a: 559, acc: 52, t: 9.3 } },
  ilmu_komunikasi: { snbt: { q: 86, a: 1946, t: 4.42 }, snbp: { q: 56, a: 1160, acc: 56, t: 4.83 } },
  hubungan_internasional: { snbt: { q: 65, a: 1080, t: 5.93 }, snbp: { q: 42, a: 568, acc: 42, t: 7.39 } },
  psikologi: { snbt: { q: 121, a: 3327, t: 3.61 }, snbp: { q: 80, a: 1928, acc: 80, t: 4.15 } },
  manajemen: { snbt: { q: 123, a: 2006, t: 5.93 }, snbp: { q: 78, a: 1524, acc: 78, t: 5.12 } },
  akuntansi: { snbt: { q: 118, a: 2387, t: 5.03 }, snbp: { q: 78, a: 1596, acc: 78, t: 4.89 } },
  ekonomi: { snbt: { q: 91, a: 1034, t: 9.57 }, snbp: { q: 60, a: 770, acc: 78, t: 10.13 } },
  ekonomi_islam: { snbt: { q: 56, a: 475, t: 12.84 }, snbp: { q: 36, a: 340, acc: 40, t: 11.76 } },
  bisnis_digital: { snbt: { q: 36, a: 1873, t: 1.92 }, snbp: { q: 24, a: 793, acc: 24, t: 3.03 } },
  teknik_sipil: { snbt: { q: 76, a: 1836, t: 4.08 }, snbp: { q: 50, a: 999, acc: 65, t: 6.51 } },
  arsitektur: { snbt: { q: 66, a: 1027, t: 6.82 }, snbp: { q: 44, a: 651, acc: 55, t: 8.45 } },
  teknik_kimia: { snbt: { q: 75, a: 902, t: 8.31 }, snbp: { q: 50, a: 736, acc: 65, t: 8.83 } },
  pwk: { snbt: { q: 75, a: 838, t: 9.31 }, snbp: { q: 50, a: 621, acc: 65, t: 10.47 } },
  teknik_mesin: { snbt: { q: 71, a: 1331, t: 5.71 }, snbp: { q: 46, a: 854, acc: 60, t: 7.03 } },
  teknik_elektro: { snbt: { q: 69, a: 1181, t: 6.01 }, snbp: { q: 46, a: 704, acc: 60, t: 8.52 } },
  teknik_industri: { snbt: { q: 73, a: 1930, t: 3.89 }, snbp: { q: 48, a: 1211, acc: 60, t: 4.95 } },
  teknik_lingkungan: { snbt: { q: 67, a: 1329, t: 5.34 }, snbp: { q: 44, a: 768, acc: 55, t: 7.16 } },
  teknik_perkapalan: { snbt: { q: 64, a: 717, t: 10.18 }, snbp: { q: 42, a: 376, acc: 55, t: 14.63 } },
  teknik_geologi: { snbt: { q: 58, a: 1426, t: 4.28 }, snbp: { q: 38, a: 771, acc: 50, t: 6.49 } },
  teknik_geodesi: { snbt: { q: 60, a: 838, t: 7.16 }, snbp: { q: 40, a: 476, acc: 55, t: 11.55 } },
  teknik_komputer: { snbt: { q: 64, a: 1100, t: 6.0 }, snbp: { q: 42, a: 780, acc: 55, t: 7.05 } },
  matematika: { snbt: { q: 67, a: 394, t: 17.51 }, snbp: { q: 66, a: 488, acc: 66, t: 13.52 } },
  biologi: { snbt: { q: 65, a: 450, t: 14.89 }, snbp: { q: 63, a: 497, acc: 63, t: 12.68 } },
  kimia: { snbt: { q: 64, a: 421, t: 14.96 }, snbp: { q: 63, a: 515, acc: 63, t: 12.23 } },
  fisika: { snbt: { q: 65, a: 272, t: 24.26 }, snbp: { q: 63, a: 286, acc: 63, t: 22.03 } },
  statistika: { snbt: { q: 66, a: 716, t: 9.22 }, snbp: { q: 44, a: 593, acc: 44, t: 7.42 } },
  informatika: { snbt: { q: 75, a: 1776, t: 4.22 }, snbp: { q: 50, a: 1295, acc: 50, t: 3.86 } },
  bioteknologi: { snbt: { q: 42, a: 621, t: 6.76 }, snbp: { q: 28, a: 502, acc: 28, t: 5.58 } },
  kedokteran: { snbt: { q: 90, a: 2042, t: 4.41 }, snbp: { q: 60, a: 1213, acc: 60, t: 4.95 } },
  ilmu_keperawatan: { snbt: { q: 86, a: 1704, t: 4.81 }, snbp: { q: 55, a: 1694, acc: 54, t: 3.19 } },
  ilmu_gizi: { snbt: { q: 54, a: 1167, t: 4.54 }, snbp: { q: 35, a: 875, acc: 35, t: 4.0 } },
  farmasi: { snbt: { q: 30, a: 1151, t: 2.43 }, snbp: { q: 20, a: 904, acc: 18, t: 1.99 } },
  kedokteran_gigi: { snbt: { q: 15, a: 986, t: 1.52 }, snbp: { q: 12, a: 612, acc: 12, t: 1.96 } },
  kesehatan_masyarakat: { snbt: { q: 124, a: 2309, t: 5.37 }, snbp: { q: 82, a: 1431, acc: 82, t: 5.73 } },
  k3: { snbt: { q: 41, a: 2565, t: 1.44 }, snbp: { q: 27, a: 1104, acc: 24, t: 2.17 } },
  peternakan: { snbt: { q: 112, a: 956, t: 11.3 }, snbp: { q: 70, a: 536, acc: 70, t: 13.06 } },
  teknologi_pangan: { snbt: { q: 73, a: 1296, t: 5.56 }, snbp: { q: 48, a: 967, acc: 48, t: 4.96 } },
  agroekoteknologi: { snbt: { q: 71, a: 787, t: 8.64 }, snbp: { q: 44, a: 553, acc: 44, t: 7.96 } },
  agribisnis: { snbt: { q: 66, a: 892, t: 7.4 }, snbp: { q: 44, a: 581, acc: 44, t: 7.57 } },
  manajemen_sumber_daya_perairan: { snbt: { q: 49, a: 269, t: 17.1 }, snbp: { q: 37, a: 221, acc: 30, t: 13.57 } },
  akuakultur: { snbt: { q: 48, a: 285, t: 13.68 }, snbp: { q: 40, a: 199, acc: 25, t: 12.56 } },
  perikanan_tangkap: { snbt: { q: 39, a: 179, t: 22.35 }, snbp: { q: 35, a: 143, acc: 22, t: 15.38 } },
  ilmu_kelautan: { snbt: { q: 63, a: 421, t: 14.73 }, snbp: { q: 50, a: 256, acc: 38, t: 14.84 } },
  oseanografi: { snbt: { q: 58, a: 374, t: 14.17 }, snbp: { q: 46, a: 211, acc: 35, t: 16.59 } },
  teknologi_hasil_perikanan: { snbt: { q: 45, a: 201, t: 17.91 }, snbp: { q: 37, a: 191, acc: 24, t: 12.57 } },
  d4_trki: { snbt: { q: 39, a: 1526, t: 2.56 }, snbp: { q: 26, a: 373, acc: 26, t: 6.97 } },
  d4_rpm: { snbt: { q: 42, a: 771, t: 5.45 }, snbp: { q: 26, a: 200, acc: 26, t: 13.0 } },
  d4_tro: { snbt: { q: 40, a: 671, t: 5.81 }, snbp: { q: 26, a: 244, acc: 26, t: 10.66 } },
  d4_trkp: { snbt: { q: 37, a: 721, t: 5.13 }, snbp: { q: 24, a: 144, acc: 24, t: 16.67 } },
  d4_tli: { snbt: { q: 40, a: 905, t: 4.42 }, snbp: { q: 26, a: 229, acc: 26, t: 11.35 } },
  d4_ptpr: { snbt: { q: 45, a: 1620, t: 2.84 }, snbp: { q: 30, a: 320, acc: 30, t: 9.38 } },
  d4_tispa: { snbt: { q: 64, a: 2640, t: 2.42 }, snbp: { q: 42, a: 569, acc: 42, t: 7.38 } },
  d4_akp: { snbt: { q: 130, a: 4477, t: 2.93 }, snbp: { q: 86, a: 845, acc: 86, t: 10.18 } },
  d4_mal: { snbt: { q: 69, a: 2991, t: 2.31 }, snbp: { q: 46, a: 614, acc: 46, t: 7.49 } },
  d4_bat: { snbt: { q: 47, a: 1687, t: 2.67 }, snbp: { q: 30, a: 282, acc: 30, t: 10.64 } },
  d4_ih: { snbt: { q: 70, a: 2966, t: 2.33 }, snbp: { q: 46, a: 424, acc: 46, t: 10.85 } }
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
  kedokteran: "med",
  kedokteran_gigi: "med",
  farmasi: "med",
  ilmu_keperawatan: "nursing_gizi",
  ilmu_gizi: "nursing_gizi",
  kesehatan_masyarakat: "kesmas_k3",
  k3: "kesmas_k3",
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
  matematika: "sci_math_stat",
  statistika: "sci_math_stat",
  informatika: "eng_computing",
  fisika: "eng_math_phys",
  kimia: "sci_chem",
  biologi: "sci_bio",
  bioteknologi: "sci_bio",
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
  manajemen: "econ_biz",
  ekonomi: "econ_biz",
  ekonomi_islam: "econ_biz",
  bisnis_digital: "econ_biz",
  akuntansi: "accounting",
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
  const stats = SNPMB_2026[major.id];
  const snbt = stats?.snbt || null;
  const snbp = stats?.snbp || null;
  const groupKey = GROUP_BY_MAJOR[major.id] || "comm_hum";
  const group = PROFILE_GROUPS[groupKey];

  return {
    snbp: {
      quota: snbp?.q ?? null,
      applicants: snbp?.a ?? null,
      accepted: snbp?.acc ?? null,
      tightness: snbp?.t ?? null,
      tier: classifyTightness(snbp?.t),
      mapelPendukung: group.mapel
    },
    utbk: {
      quota: snbt?.q ?? null,
      applicants: snbt?.a ?? null,
      tightness: snbt?.t ?? null,
      tier: classifyTightness(snbt?.t),
      subtestFocus: group.subtests
    },
    um: {
      isVokasi: major.degree === "D4",
      tier: classifyTightness(snbt?.t),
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
