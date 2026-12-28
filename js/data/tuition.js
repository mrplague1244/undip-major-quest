/**
 * Data resmi Biaya Pendidikan (UKT & IPI) Universitas Diponegoro TA 2026/2027
 * untuk seluruh 65 prodi (54 S1 + 11 D4 Sekolah Vokasi) termasuk varian PSDKU.
 *
 * Sumber dokumen resmi:
 * 1. Biaya-Pendidikan-Program-Sarjana-dan-Diploma4-SNBP-SNBT.pdf
 *    (UKT S1 & PSDKU Jalur SNBP/SNBT/UM SBUB/UM Reguler Gol. Tidak Mampu, serta UKT D4 SV Gol. 1–7)
 * 2. UKT-DAN-IPI-PROGRAM-SARJANA-JALUR-UM-REGULER.pdf
 *    (IPI 1× masa studi Gol. 1–2 & UKT S1 + PSDKU Jalur UM Reguler)
 * 3. Biaya-Pendidikan-IUP-TA-2026-2027.pdf
 *    (UKT/semester & IPI 1× masa studi Program Sarjana IUP TA 2026/2027)
 *
 * Seluruh nominal disimpan dalam satuan Rupiah (integer) per semester (UKT)
 * atau 1 kali selama masa studi (IPI).
 */

// Preset array UKT (Rp / semester) sesuai tabel resmi agar mudah diaudit & bebas salah ketik
const UKT_FH          = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 6750000, 7000000];
const UKT_FEB_A       = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 7000000, 7500000]; // Manajemen, Akuntansi, Bisnis Digital
const UKT_FEB_B       = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 6750000, 7000000]; // Ekonomi, Ekonomi Islam
const UKT_FT          = [500000, 1000000, 3500000, 5000000, 6500000, 7000000, 8000000, 9500000]; // Seluruh 12 prodi FT
const UKT_FK_MED      = [500000, 1000000, 5000000, 10000000, 14000000, 18000000, 20000000, 22000000]; // Kedokteran, Kedokteran Gigi
const UKT_FK_KEP      = [500000, 1000000, 3500000, 5000000, 6000000, 7000000, 8000000, 9500000]; // Keperawatan
const UKT_FK_GIZI     = [500000, 1000000, 4000000, 5500000, 6500000, 7500000, 8000000, 9000000]; // Gizi
const UKT_FK_FARM     = [500000, 1000000, 4000000, 6000000, 8000000, 10000000, 11000000, 12500000]; // Farmasi
const UKT_FPP         = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 7000000, 7500000]; // Seluruh 4 prodi FPP
const UKT_FIB_A       = [500000, 1000000, 3500000, 4000000, 5000000, 5500000, 6000000, 6500000]; // Sastra Indonesia, Sejarah
const UKT_FIB_B       = [500000, 1000000, 4000000, 4500000, 5500000, 6000000, 6500000, 7000000]; // Sastra Inggris, IPI, Jepang
const UKT_FIB_ANTRO   = [500000, 1000000, 4000000, 4500000, 5500000, 6000000, 6500000, 6700000]; // Antropologi Sosial
const UKT_FISIP_A     = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 6750000, 7000000]; // AP, IP, Ikom, Adbis
const UKT_FISIP_HI    = [500000, 1000000, 3500000, 4500000, 5500000, 6000000, 6500000, 6700000]; // HI
const UKT_FSM_A       = [500000, 1000000, 3000000, 4500000, 5500000, 6500000, 7500000, 8000000]; // Matematika, Fisika, Statistika
const UKT_FSM_B       = [500000, 1000000, 3000000, 4500000, 5500000, 6500000, 7500000, 8500000]; // Biologi, Kimia, Informatika, Bioteknologi
const UKT_FKM_KESMAS  = [500000, 1000000, 2500000, 4000000, 5500000, 6500000, 7000000, 7500000]; // Kesehatan Masyarakat
const UKT_FKM_K3      = [500000, 1000000, 3000000, 4500000, 6000000, 7000000, 8000000, 8500000]; // K3
const UKT_FPIK        = [500000, 1000000, 3000000, 4000000, 5000000, 6000000, 7000000, 8000000]; // 6 prodi FPIK Tembalang
const UKT_FPSI        = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 7000000, 8000000]; // Psikologi
const UKT_D4_TECH     = [500000, 1000000, 3750000, 5000000, 6500000, 7500000, 8500000];          // Dept. Teknologi Industri + Sipil & Perencanaan (7 gol)
const UKT_D4_BIZ      = [500000, 1000000, 3500000, 4500000, 5500000, 6500000, 7500000];          // Dept. Bisnis & Keuangan + Informasi & Budaya (7 gol)
const UKT_PSDKU_AP    = [500000, 1000000, 2000000, 3000000, 4000000, 5000000, 6000000, 6400000]; // AP PSDKU Rembang

/**
 * Skema per prodi:
 * - ukt: array<number> (Gol 1..8 untuk S1, Gol 1..7 untuk D4 Vokasi)
 * - ipi: [gol1, gol2] | null (UM Reguler 1× masa studi; null jika tidak tercantum di dokumen S1)
 * - iup: { ukt, ipi } | { domestic: { ukt, ipi }, international: { ukt, ipi } } | null
 * - psdku: Array<{ campus, ukt, ipi: [gol1, gol2 | null] }> (opsional)
 */
export const TUITION_2026 = {
  // ===== FH =====
  hukum: {
    ukt: UKT_FH,
    ipi: [40000000, 45000000],
    iup: {
      domestic: { ukt: 20000000, ipi: 50000000 },
      international: { ukt: 25000000, ipi: 60000000 }
    }
  },

  // ===== FEB =====
  manajemen:      { ukt: UKT_FEB_A, ipi: [30000000, 40000000], iup: { ukt: 20000000, ipi: 40000000 } },
  ekonomi:        { ukt: UKT_FEB_B, ipi: [20000000, 25000000], iup: { ukt: 20000000, ipi: 30000000 } },
  akuntansi:      { ukt: UKT_FEB_A, ipi: [30000000, 40000000], iup: { ukt: 20000000, ipi: 40000000 } },
  ekonomi_islam:  { ukt: UKT_FEB_B, ipi: [10000000, 15000000], iup: null },
  bisnis_digital: { ukt: UKT_FEB_A, ipi: [30000000, 40000000], iup: null },

  // ===== FT =====
  teknik_sipil:      { ukt: UKT_FT, ipi: [35000000, 45000000], iup: { ukt: 20000000, ipi: 40000000 } },
  arsitektur:        { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_kimia:      { ukt: UKT_FT, ipi: [35000000, 45000000], iup: { ukt: 20000000, ipi: 40000000 } },
  pwk: {
    ukt: UKT_FT,
    ipi: [35000000, 45000000],
    iup: { ukt: 20000000, ipi: 40000000 },
    psdku: [{ campus: "PSDKU Pekalongan", ukt: UKT_FT, ipi: [25000000, 35000000] }]
  },
  teknik_mesin:      { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_elektro:    { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_perkapalan: { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_industri: {
    ukt: UKT_FT,
    ipi: [35000000, 45000000],
    iup: { ukt: 20000000, ipi: 40000000 },
    psdku: [{ campus: "PSDKU Batang", ukt: UKT_FT, ipi: [25000000, 35000000] }]
  },
  teknik_lingkungan: { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_geologi:    { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_geodesi:    { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },
  teknik_komputer:   { ukt: UKT_FT, ipi: [35000000, 45000000], iup: null },

  // ===== FK =====
  kedokteran:       { ukt: UKT_FK_MED,  ipi: [200000000, 250000000], iup: { ukt: 70000000, ipi: 280000000 } },
  ilmu_keperawatan: { ukt: UKT_FK_KEP,  ipi: [30000000, 45000000],   iup: null },
  ilmu_gizi:        { ukt: UKT_FK_GIZI, ipi: [35000000, 50000000],   iup: null },
  kedokteran_gigi:  { ukt: UKT_FK_MED,  ipi: [150000000, 200000000], iup: null },
  farmasi:          { ukt: UKT_FK_FARM, ipi: [40000000, 50000000],   iup: null },

  // ===== FPP =====
  peternakan:       { ukt: UKT_FPP, ipi: [15000000, 20000000], iup: null },
  agribisnis: {
    ukt: UKT_FPP,
    ipi: [15000000, 20000000],
    iup: null,
    psdku: [{ campus: "PSDKU Batang", ukt: UKT_FPP, ipi: [10000000, null] }]
  },
  teknologi_pangan: { ukt: UKT_FPP, ipi: [20000000, 30000000], iup: null },
  agroekoteknologi: { ukt: UKT_FPP, ipi: [15000000, 20000000], iup: null },

  // ===== FIB =====
  sastra_indonesia:   { ukt: UKT_FIB_A,     ipi: [12500000, 17500000], iup: null },
  sastra_inggris:     { ukt: UKT_FIB_B,     ipi: [17500000, 22500000], iup: { ukt: 15000000, ipi: 20000000 } },
  sejarah:            { ukt: UKT_FIB_A,     ipi: [10000000, 15000000], iup: null },
  ilmu_perpustakaan:  { ukt: UKT_FIB_B,     ipi: [15000000, 20000000], iup: null },
  bahasa_jepang:      { ukt: UKT_FIB_B,     ipi: [15000000, 20000000], iup: null },
  antropologi_sosial: { ukt: UKT_FIB_ANTRO, ipi: [15000000, 20000000], iup: null },

  // ===== FISIP =====
  administrasi_publik: {
    ukt: UKT_FISIP_A,
    ipi: [30000000, 35000000],
    iup: { ukt: 17300000, ipi: 40000000 },
    psdku: [{ campus: "PSDKU Rembang", ukt: UKT_PSDKU_AP, ipi: [10000000, 15000000] }]
  },
  ilmu_pemerintahan:      { ukt: UKT_FISIP_A,  ipi: [30000000, 35000000], iup: { ukt: 15700000, ipi: 40000000 } },
  ilmu_komunikasi:        { ukt: UKT_FISIP_A,  ipi: [30000000, 35000000], iup: { ukt: 20000000, ipi: 40000000 } },
  administrasi_bisnis:    { ukt: UKT_FISIP_A,  ipi: [30000000, 35000000], iup: { ukt: 18000000, ipi: 40000000 } },
  hubungan_internasional: { ukt: UKT_FISIP_HI, ipi: [30000000, 35000000], iup: { ukt: 17500000, ipi: 40000000 } },

  // ===== FSM =====
  matematika:   { ukt: UKT_FSM_A, ipi: [25000000, 30000000], iup: null },
  biologi:      { ukt: UKT_FSM_B, ipi: [30000000, 35000000], iup: { ukt: 15000000, ipi: 35000000 } },
  kimia:        { ukt: UKT_FSM_B, ipi: [30000000, 35000000], iup: { ukt: 15000000, ipi: 35000000 } },
  fisika:       { ukt: UKT_FSM_A, ipi: [25000000, 30000000], iup: null },
  statistika:   { ukt: UKT_FSM_A, ipi: [30000000, 35000000], iup: null },
  informatika: {
    ukt: UKT_FSM_B,
    ipi: [45000000, 50000000],
    iup: null,
    psdku: [{ campus: "PSDKU Rembang", ukt: UKT_FSM_B, ipi: [15000000, 20000000] }]
  },
  bioteknologi: { ukt: UKT_FSM_B, ipi: [35000000, 40000000], iup: null },

  // ===== FKM =====
  kesehatan_masyarakat: { ukt: UKT_FKM_KESMAS, ipi: [20000000, 30000000], iup: null },
  k3:                   { ukt: UKT_FKM_K3,     ipi: [30000000, 50000000], iup: null },

  // ===== FPIK =====
  manajemen_sumber_daya_perairan: { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },
  akuakultur:                     { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },
  perikanan_tangkap:              { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },
  ilmu_kelautan:                  { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },
  oseanografi:                    { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },
  teknologi_hasil_perikanan:      { ukt: UKT_FPIK, ipi: [25000000, 40000000], iup: null },

  // ===== FPsi =====
  psikologi: { ukt: UKT_FPSI, ipi: [30000000, 40000000], iup: null },

  // ===== Sekolah Vokasi (D4) — 7 Golongan UKT =====
  d4_trki:  { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_rpm:   { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_tro:   { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_trkp:  { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_tli:   { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_ptpr:  { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_tispa: { ukt: UKT_D4_TECH, ipi: null, iup: null },
  d4_akp:   { ukt: UKT_D4_BIZ,  ipi: null, iup: null },
  d4_mal:   { ukt: UKT_D4_BIZ,  ipi: null, iup: null },
  d4_bat:   { ukt: UKT_D4_BIZ,  ipi: null, iup: null },
  d4_ih:    { ukt: UKT_D4_BIZ,  ipi: null, iup: null }
};

export function formatRp(amount) {
  if (amount === null || amount === undefined) return "—";
  return `Rp ${Number(amount).toLocaleString("id-ID")}`;
}

export function formatRpShort(amount) {
  if (amount === null || amount === undefined) return "—";
  const n = Number(amount);
  if (n >= 1_000_000) {
    const jt = n / 1_000_000;
    const str = Number.isInteger(jt) ? String(jt) : jt.toFixed(2).replace(/0+$/, "").replace(".", ",");
    return `${str} jt`;
  }
  if (n >= 1_000) {
    return `${Math.round(n / 1_000)} rb`;
  }
  return String(n);
}

export function getMajorTuition(majorId) {
  return TUITION_2026[majorId] || null;
}

export function formatUktRangeShort(majorId) {
  const t = TUITION_2026[majorId];
  if (!t?.ukt?.length) return "";
  const min = t.ukt[0];
  const max = t.ukt[t.ukt.length - 1];
  return `Rp ${formatRpShort(min)} – ${formatRpShort(max)}`;
}
