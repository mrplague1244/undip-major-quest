import { MAJORS, CLUSTERS } from "./data/majors.js";
import { QUESTIONS } from "./data/questions.js";
import { TRAITS, TRAIT_ORDER } from "./data/traits.js";

const zeroVector = () => Object.fromEntries(TRAIT_ORDER.map(k => [k, 0]));

/**
 * Statistik eksak tiap dimensi trait di bank soal utama di bawah asumsi jawaban acak seragam:
 * - maxExp: jumlah bobot maksimum per soal (referensi cakupan)
 * - mean: nilai harapan (μ)
 * - std: simpangan baku (σ)
 *
 * Normalisasi Z-score memakai (μ, σ) menghilangkan bias struktural antara trait yang sering
 * muncul dengan bobot kecil (mis. people, science) vs trait jarang dengan bobot besar (mis. applied, spatial).
 */
function computeTraitStats(questions) {
  const maxExp = zeroVector();
  const mean = zeroVector();
  const variance = zeroVector();

  for (const q of questions) {
    const opts = q.options || [];
    const n = opts.length || 1;
    const maxPerTrait = zeroVector();
    const qMean = zeroVector();

    for (const o of opts) {
      for (const [k, v] of Object.entries(o.traits || {})) {
        if (v > maxPerTrait[k]) maxPerTrait[k] = v;
        qMean[k] += v / n;
      }
    }

    for (const k of TRAIT_ORDER) {
      maxExp[k] += maxPerTrait[k];
      mean[k] += qMean[k];
      let vSum = 0;
      for (const o of opts) {
        const val = o.traits?.[k] || 0;
        const d = val - qMean[k];
        vSum += d * d;
      }
      variance[k] += vSum / n;
    }
  }

  const std = zeroVector();
  for (const k of TRAIT_ORDER) {
    std[k] = Math.max(0.5, Math.sqrt(variance[k]));
  }
  return { maxExp, mean, std };
}

const TRAIT_STATS = computeTraitStats(QUESTIONS);
const TRAIT_EXPOSURE = TRAIT_STATS.maxExp;

function vectorMean(v) {
  let s = 0;
  for (const k of TRAIT_ORDER) s += v[k] || 0;
  return s / TRAIT_ORDER.length;
}

function dot(a, b) {
  let s = 0;
  for (const k of TRAIT_ORDER) s += (a[k] || 0) * (b[k] || 0);
  return s;
}

function norm(v) {
  let s = 0;
  for (const k of TRAIT_ORDER) s += (v[k] || 0) * (v[k] || 0);
  return Math.sqrt(s);
}

function cosine(a, b) {
  const na = norm(a);
  const nb = norm(b);
  if (!na || !nb) return 0;
  return dot(a, b) / (na * nb);
}

/**
 * Pearson / mean-centered cosine similarity.
 * Menghilangkan bias matematis "centroid" yang menguntungkan jurusan ber-trait banyak.
 */
function centeredCosine(a, b) {
  const ma = vectorMean(a);
  const mb = vectorMean(b);
  let num = 0;
  let da = 0;
  let db = 0;
  for (const k of TRAIT_ORDER) {
    const xa = (a[k] || 0) - ma;
    const xb = (b[k] || 0) - mb;
    num += xa * xb;
    da += xa * xa;
    db += xb * xb;
  }
  if (!da || !db) return 0;
  return num / Math.sqrt(da * db);
}

/**
 * Normalisasi Z-score exact terhadap ekspektasi bank soal.
 * Profil netral (tepat di nilai harapan μ tiap trait) menghasilkan [0, 0, ..., 0] -> korelasi 0.000.
 */
function normalizeUserVector(rawVector) {
  const out = zeroVector();
  for (const k of TRAIT_ORDER) {
    const raw = rawVector[k] || 0;
    out[k] = (raw - TRAIT_STATS.mean[k]) / TRAIT_STATS.std[k];
  }
  return out;
}

/**
 * Satu fungsi kanonik konversi korelasi Pearson (-1..1) + bonus adaptif menjadi persen kecocokan (35..98%).
 * Dipakai konsisten di kartu utama, alternatif, cek jurusan impian, perbandingan, dan katalog.
 */
export function scoreToPercent(corr, bonus = 0) {
  const bonusBoost = Math.min(0.08, Math.max(0, bonus)) * 25;
  return Math.min(98, Math.max(35, Math.round(52 + corr * 45 + bonusBoost)));
}

function buildTraitProfile(rawVector, evalVec, useNormalized) {
  if (!useNormalized) {
    const maxRaw = Math.max(0.0001, ...TRAIT_ORDER.map(k => Math.max(0, rawVector[k] || 0)));
    return TRAIT_ORDER.map(id => ({
      ...TRAITS[id],
      raw: rawVector[id] || 0,
      percent: Math.round((Math.max(0, rawVector[id] || 0) / maxRaw) * 100)
    })).sort((a, b) => b.percent - a.percent || b.raw - a.raw || a.id.localeCompare(b.id));
  }

  // Petakan z-score secara intuitif ke 0..100: z<=0 tetap rendah, z tertinggi menjadi ~95-100%.
  const maxZ = Math.max(1.0, ...TRAIT_ORDER.map(k => evalVec[k] || 0));
  return TRAIT_ORDER.map(id => {
    const z = evalVec[id] || 0;
    let pct;
    if (z >= 0) {
      pct = Math.round(45 + Math.min(1, z / maxZ) * 53);
    } else {
      pct = Math.round(Math.max(6, 45 + z * 18));
    }
    return {
      ...TRAITS[id],
      raw: rawVector[id] || 0,
      z: Number(z.toFixed(2)),
      percent: Math.min(98, Math.max(6, pct))
    };
  }).sort((a, b) => (b.z - a.z) || (b.raw - a.raw) || a.id.localeCompare(b.id));
}

function seededHash(str) {
  let h = 2166136261;
  for (const c of str) {
    h ^= c.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  h ^= h >>> 16;
  return h >>> 0;
}

function toRankedMajors(
  userVector,
  { scope = "all", track = "SNBP", degree = "all", seed = "", bonusScores = {}, useNormalized = true } = {}
) {
  const isIup = String(track).startsWith("IUP");
  const eligible = MAJORS.filter(m => {
    if (isIup && !m.hasIUP) return false;
    if (degree !== "all" && m.degree !== degree) return false;
    return true;
  });

  const pool = eligible.length ? eligible : MAJORS.filter(m => degree === "all" || m.degree === degree);
  const evalVec = useNormalized ? normalizeUserVector(userVector) : userVector;

  const ranked = pool
    .map(m => {
      const corr = centeredCosine(evalVec, m.traits); // [-1, 1]
      const sim01 = (corr + 1) / 2; // [0, 1]
      const bonus = bonusScores[m.id] || 0;
      const score = sim01 + bonus;
      return {
        major: m,
        similarity: score,
        rawCorr: corr,
        matchPercent: scoreToPercent(corr, bonus),
        tie: seededHash(seed + "|" + m.id)
      };
    })
    .sort((a, b) => b.similarity - a.similarity || a.tie - b.tie);

  const traitProfile = buildTraitProfile(userVector, evalVec, useNormalized);
  return { ranked, traitProfile };
}

// Bobot adaptif dikalibrasi sebagai tie-breaker murni (tanpa double-counting trait).
const ADAPTIVE_STEP1_BONUS = 0.045; // setara ~+0.09 korelasi Pearson
const ADAPTIVE_STEP2_BONUS = 0.06;  // setara ~+0.12 korelasi Pearson
const ADAPTIVE_STEP2_GAP = 0.05;    // hanya muncul bila selisih skor #1 dan #2 sangat ketat

/**
 * Buat pertanyaan klarifikasi adaptif berbasis perbandingan langsung antar kandidat teratas.
 * Tidak menambahkan trait boost agar profil minat teratas tetap 100% murni dari soal utama.
 */
function buildAdaptiveQuestion(candidates, stepIndex = 1) {
  const uniq = [];
  const seen = new Set();
  for (const c of candidates) {
    if (!seen.has(c.major.id)) {
      seen.add(c.major.id);
      uniq.push(c.major);
    }
  }
  const picked = uniq.slice(0, stepIndex === 1 ? 4 : 2);
  const label = stepIndex === 1 ? "KLARIFIKASI FOKUS" : "PENENTU AKHIR";
  const text = stepIndex === 1
    ? "Supaya hasilnya makin presisi, dari 4 aktivitas kuliah & karier ini mana yang paling bikin kamu antusias?"
    : "Dua pilihan ini paling dekat dengan profilmu. Kalau harus memilih fokus utamamu nanti…";

  return {
    chapter: "BAB FINAL · ADAPTIF",
    badge: label,
    isAdaptive: true,
    isTieBreaker: true,
    text,
    options: picked.map(m => ({
      text: `${m.keyCourses[0]} → ${m.careerPaths[0]}`,
      bonus: { [m.id]: stepIndex === 1 ? ADAPTIVE_STEP1_BONUS : ADAPTIVE_STEP2_BONUS },
      traits: {}
    }))
  };
}

export class QuestEngine {
  constructor() {
    this.begin();
  }

  begin({ scope = "all", track = "SNBP", degree = "all" } = {}) {
    this.state = {
      index: 0,
      traits: zeroVector(),
      bonusScores: {},
      answers: [],
      adaptiveQuestions: [],
      history: [],
      scope,
      track,
      degree,
      seenGate: false
    };
    return this.state;
  }

  get totalQuestions() {
    return QUESTIONS.length + this.state.adaptiveQuestions.length;
  }

  get baseQuestionCount() {
    return QUESTIONS.length;
  }

  current() {
    if (this.state.index < QUESTIONS.length) return QUESTIONS[this.state.index];
    const adIdx = this.state.index - QUESTIONS.length;
    return this.state.adaptiveQuestions[adIdx] || null;
  }

  answer(option) {
    // Lightweight snapshot clone (menghindari overhead JSON.parse/stringify)
    this.state.history.push({
      index: this.state.index,
      traits: { ...this.state.traits },
      bonusScores: { ...this.state.bonusScores },
      answers: [...this.state.answers],
      adaptiveQuestions: [...this.state.adaptiveQuestions],
      seenGate: this.state.seenGate
    });

    for (const [k, v] of Object.entries(option.traits || {})) {
      this.state.traits[k] = (this.state.traits[k] || 0) + v;
    }
    for (const [id, b] of Object.entries(option.bonus || {})) {
      this.state.bonusScores[id] = (this.state.bonusScores[id] || 0) + b;
    }
    this.state.answers.push(option.text);
    this.state.index++;

    // Checkpoint transisi setelah separuh perjalanan
    if (this.state.index === Math.floor(QUESTIONS.length / 2) && !this.state.seenGate) {
      this.state.seenGate = true;
      return "gate";
    }

    // Tahap adaptif 1: klarifikasi fokus untuk 4 kandidat teratas setelah soal utama selesai
    if (this.state.index === QUESTIONS.length && this.state.adaptiveQuestions.length === 0) {
      const { ranked } = toRankedMajors(this.state.traits, {
        scope: this.state.scope,
        track: this.state.track,
        degree: this.state.degree,
        bonusScores: this.state.bonusScores,
        seed: this.state.answers.join("|")
      });
      if (ranked.length >= 2) {
        this.state.adaptiveQuestions.push(buildAdaptiveQuestion(ranked.slice(0, 4), 1));
        return "question";
      }
      return "result";
    }

    // Tahap adaptif 2: bila 2 kandidat teratas masih sangat ketat, tambahkan 1 penentu akhir
    if (
      this.state.index === QUESTIONS.length + 1 &&
      this.state.adaptiveQuestions.length === 1
    ) {
      const { ranked } = toRankedMajors(this.state.traits, {
        scope: this.state.scope,
        track: this.state.track,
        degree: this.state.degree,
        bonusScores: this.state.bonusScores,
        seed: this.state.answers.join("|")
      });
      if (ranked.length >= 2 && ranked[0].similarity - ranked[1].similarity < ADAPTIVE_STEP2_GAP) {
        this.state.adaptiveQuestions.push(buildAdaptiveQuestion(ranked.slice(0, 2), 2));
        return "question";
      }
      return "result";
    }

    if (this.state.index >= this.totalQuestions) {
      return "result";
    }
    return "question";
  }

  back() {
    if (!this.state.history.length) return false;
    const prev = this.state.history.pop();
    Object.assign(this.state, prev);
    return true;
  }

  topTrait() {
    const normVec = normalizeUserVector(this.state.traits);
    return TRAIT_ORDER
      .map(id => ({ ...TRAITS[id], score: normVec[id] || 0 }))
      .sort((a, b) => b.score - a.score)[0];
  }

  result(scope = this.state.scope, track = this.state.track, degree = this.state.degree) {
    const seed = this.state.answers.join("|");
    const { ranked, traitProfile } = toRankedMajors(this.state.traits, {
      scope,
      track,
      degree,
      bonusScores: this.state.bonusScores,
      seed
    });
    const topEntry = ranked[0];
    const runners = ranked.slice(1, 4).map(r => ({
      ...r.major,
      matchPercent: r.matchPercent,
      similarity: r.similarity
    }));

    const topTraits = traitProfile.filter(t => t.raw > 0).slice(0, 3);
    const dynamicReason = buildDynamicReason(topEntry.major, topTraits);

    return {
      top: topEntry.major,
      matchPercent: topEntry.matchPercent,
      runners,
      traitProfile: traitProfile.slice(0, 5),
      topTraits,
      dynamicReason,
      isIupFiltered: String(track).startsWith("IUP"),
      clusterName: CLUSTERS[topEntry.major.cluster]?.name || "",
      userVector: { ...this.state.traits },
      scope,
      track,
      degree
    };
  }
}

function buildDynamicReason(major, topTraits) {
  if (!topTraits.length) return major.reasonTemplate;
  const labels = topTraits.slice(0, 2).map(t => t.label);
  const joiner = labels.length === 2 ? `${labels[0]} & ${labels[1]}` : labels[0];
  return `Profilmu paling menonjol di ${joiner}. ${major.reasonTemplate}`;
}

export function buildResultFromId(majorId, { matchPercent = 90, track = "SNBP", scope = "all", userVector = null, runnersBy = "auto" } = {}) {
  const major = MAJORS.find(m => m.id === majorId);
  if (!major) return null;

  const hasCustomVec = userVector && typeof userVector === "object" && TRAIT_ORDER.some(k => (userVector[k] || 0) > 0);
  const refVec = hasCustomVec ? userVector : major.traits;
  const evalVec = hasCustomVec ? normalizeUserVector(refVec) : refVec;
  const traitProfile = buildTraitProfile(refVec, evalVec, hasCustomVec).slice(0, 5);

  const runnerRef = runnersBy === "major" ? major.traits : evalVec;
  const runners = MAJORS
    .filter(m => m.id !== major.id && (!String(track).startsWith("IUP") || m.hasIUP))
    .map(m => {
      const corr = centeredCosine(runnerRef, m.traits);
      const sim01 = (corr + 1) / 2;
      return {
        ...m,
        similarity: sim01,
        matchPercent: scoreToPercent(corr, 0)
      };
    })
    .sort((a, b) => b.similarity - a.similarity)
    .slice(0, 3);

  const topTraits = traitProfile.filter(t => t.raw > 0).slice(0, 3);

  const majorTraits = TRAIT_ORDER
    .map(id => ({
      ...TRAITS[id],
      raw: major.traits[id] || 0,
      percent: Math.round(((major.traits[id] || 0) / 5) * 100)
    }))
    .filter(t => t.raw > 0)
    .sort((a, b) => b.raw - a.raw)
    .slice(0, 5);

  return {
    top: major,
    matchPercent: Math.min(98, Math.max(35, Number(matchPercent) || 90)),
    runners,
    traitProfile,
    majorTraits,
    topTraits,
    isCatalogView: runnersBy === "major",
    dynamicReason: (hasCustomVec && runnersBy !== "major") ? buildDynamicReason(major, topTraits) : major.reasonTemplate,
    isIupFiltered: String(track).startsWith("IUP"),
    clusterName: CLUSTERS[major.cluster]?.name || "",
    userVector: { ...refVec },
    hasCustomVector: hasCustomVec,
    scope,
    track
  };
}

export const TRACK_CHECKLISTS = {
  SNBP: {
    title: "Checklist jalur SNBP",
    tips: [
      "Jaga konsistensi nilai rapor semester 1–5, terutama mapel pendukung prodi tujuan.",
      "Siapkan sertifikat prestasi akademik/non-akademik relevan yang terverifikasi.",
      "Konsultasikan strategi urutan pilihan prodi dengan guru BK & cek ketentuan resmi SNPMB."
    ]
  },
  "UTBK-SNBT": {
    title: "Checklist jalur UTBK-SNBT",
    tips: [
      "Rutin latihan literasi, penalaran matematika, dan TPS dengan manajemen waktu.",
      "Evaluasi hasil tryout per subtes supaya tahu topik yang paling cepat menaikkan skor.",
      "Siapkan pilihan cadangan yang masih sejalan dengan profil minat teratasmu."
    ]
  },
  "UM UNDIP": {
    title: "Checklist jalur UM UNDIP / UM Vokasi",
    tips: [
      "Pantau jadwal pendaftaran, skema CBT online, dan persyaratan resmi di portal PMB UNDIP.",
      "Untuk D4 Sekolah Vokasi, cek juga Jalur Prestasi Sekolah Vokasi (JPSV).",
      "Perkuat latihan soal dasar serta siapkan dokumen pendukung bila prodi memintanya."
    ]
  },
  IUP: {
    title: "Checklist jalur IUP (International)",
    tips: [
      "Latih kemampuan bahasa Inggris akademik (reading, writing, dan interview).",
      "Pahami motivasi memilih kelas internasional dan rencana studi/kariermu.",
      "Cek dokumen bahasa Inggris serta jadwal seleksi terbaru di laman resmi IUP UNDIP."
    ]
  }
};

export function getTrackChecklist(track = "SNBP") {
  const key = String(track).startsWith("IUP") ? "IUP" : track;
  return TRACK_CHECKLISTS[key] || TRACK_CHECKLISTS.SNBP;
}

export function matchMajor(userVector, majorId) {
  const major = MAJORS.find(m => m.id === majorId);
  if (!major) return null;
  const evalVec = userVector ? normalizeUserVector(userVector) : major.traits;
  const corr = centeredCosine(evalVec, major.traits);
  return {
    major,
    similarity: (corr + 1) / 2,
    matchPercent: scoreToPercent(corr, 0)
  };
}

export function compareMajors(idA, idB, userVector = null) {
  const a = MAJORS.find(m => m.id === idA);
  const b = MAJORS.find(m => m.id === idB);
  if (!a || !b) return null;

  const refVec = userVector || a.traits;
  const matchA = matchMajor(refVec, idA);
  const matchB = matchMajor(refVec, idB);

  const traits = TRAIT_ORDER
    .map(id => {
      const valA = a.traits[id] || 0;
      const valB = b.traits[id] || 0;
      return {
        ...TRAITS[id],
        valA,
        valB,
        pctA: Math.round((valA / 5) * 100),
        pctB: Math.round((valB / 5) * 100),
        strength: Math.max(valA, valB),
        diff: Math.abs(valA - valB)
      };
    })
    .filter(t => t.strength > 0)
    .sort((x, y) => y.diff - x.diff || y.strength - x.strength)
    .slice(0, 4);

  return {
    a: { ...a, matchPercent: matchA.matchPercent },
    b: { ...b, matchPercent: matchB.matchPercent },
    traits
  };
}

export function buildShareUrl(result, nickname, track) {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("r", result.top.id);
  url.searchParams.set("p", String(result.matchPercent));
  url.searchParams.set("n", nickname.slice(0, 24));
  url.searchParams.set("t", track.startsWith("IUP") ? "IUP" : track);
  return url.toString();
}

export {
  MAJORS,
  CLUSTERS,
  QUESTIONS,
  TRAITS,
  TRAIT_ORDER,
  TRAIT_EXPOSURE,
  TRAIT_STATS,
  cosine,
  centeredCosine,
  normalizeUserVector,
  toRankedMajors
};
