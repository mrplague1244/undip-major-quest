import { MAJORS, CLUSTERS } from "./data/majors.js";
import { QUESTIONS } from "./data/questions.js";
import { TRAITS, TRAIT_ORDER } from "./data/traits.js";

const zeroVector = () => Object.fromEntries(TRAIT_ORDER.map(k => [k, 0]));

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

function toRankedMajors(userVector, { scope = "all", track = "SNBP", degree = "all", seed = "" } = {}) {
  const isIup = String(track).startsWith("IUP");
  const eligible = MAJORS.filter(m => {
    if (isIup && !m.hasIUP) return false;
    if (degree !== "all" && m.degree !== degree) return false;
    return true;
  });

  const pool = eligible.length ? eligible : MAJORS.filter(m => degree === "all" || m.degree === degree);
  const maxTraitVal = Math.max(1, ...TRAIT_ORDER.map(k => userVector[k] || 0));

  const ranked = pool
    .map(m => {
      const sim = cosine(userVector, m.traits);
      const psdkuBoost = scope === "all" && m.psdku?.length ? 0 : 0;
      const score = sim + psdkuBoost;
      return {
        major: m,
        similarity: score,
        matchPercent: Math.min(98, Math.max(58, Math.round(52 + score * 46))),
        tie: seededHash(seed + "|" + m.id)
      };
    })
    .sort((a, b) => b.similarity - a.similarity || a.tie - b.tie);

  const traitProfile = TRAIT_ORDER.map(id => ({
    ...TRAITS[id],
    raw: userVector[id] || 0,
    percent: Math.round(((userVector[id] || 0) / maxTraitVal) * 100)
  })).sort((a, b) => b.raw - a.raw || a.id.localeCompare(b.id));

  return { ranked, traitProfile };
}

/**
 * Buat 1 pertanyaan penentu adaptif saat selisih skor 2 kandidat teratas terlalu tipis
 * setelah 12 pertanyaan utama selesai.
 */
function buildTieBreaker(topA, topB) {
  const diffs = TRAIT_ORDER
    .map(k => ({ k, diff: (topA.major.traits[k] || 0) - (topB.major.traits[k] || 0) }))
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

  const aTrait = diffs.find(d => d.diff > 0)?.k || TRAIT_ORDER.find(k => (topA.major.traits[k] || 0) > 0) || "tech";
  const bTrait = diffs.find(d => d.diff < 0)?.k || TRAIT_ORDER.find(k => (topB.major.traits[k] || 0) > 0 && k !== aTrait) || "people";

  return {
    chapter: "BAB FINAL · PENENTU",
    badge: "PERTANYAAN PENENTU",
    isTieBreaker: true,
    text: "Dua arah ini sama-sama nyambung sama kamu. Kalau harus milih satu fokus buat kuliah nanti…",
    options: [
      {
        text: `${TRAITS[aTrait].icon} Lebih condong ke ${TRAITS[aTrait].label}`,
        traits: { [aTrait]: 3 }
      },
      {
        text: `${TRAITS[bTrait].icon} Lebih condong ke ${TRAITS[bTrait].label}`,
        traits: { [bTrait]: 3 }
      }
    ]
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
      answers: [],
      extraQuestion: null,
      history: [],
      scope,
      track,
      degree,
      seenGate: false
    };
    return this.state;
  }

  get totalQuestions() {
    return QUESTIONS.length + (this.state.extraQuestion ? 1 : 0);
  }

  get baseQuestionCount() {
    return QUESTIONS.length;
  }

  current() {
    if (this.state.index < QUESTIONS.length) return QUESTIONS[this.state.index];
    if (this.state.extraQuestion && this.state.index === QUESTIONS.length) {
      return this.state.extraQuestion;
    }
    return null;
  }

  answer(option) {
    const snap = JSON.parse(JSON.stringify({
      index: this.state.index,
      traits: this.state.traits,
      answers: this.state.answers,
      extraQuestion: this.state.extraQuestion,
      seenGate: this.state.seenGate
    }));
    this.state.history.push(snap);

    for (const [k, v] of Object.entries(option.traits || {})) {
      this.state.traits[k] = (this.state.traits[k] || 0) + v;
    }
    this.state.answers.push(option.text);
    this.state.index++;

    // Checkpoint transisi setelah separuh perjalanan
    if (this.state.index === Math.floor(QUESTIONS.length / 2) && !this.state.seenGate) {
      this.state.seenGate = true;
      return "gate";
    }

    if (this.state.index === QUESTIONS.length && !this.state.extraQuestion) {
      const { ranked } = toRankedMajors(this.state.traits, {
        scope: this.state.scope,
        track: this.state.track,
        degree: this.state.degree,
        seed: this.state.answers.join("|")
      });
      if (ranked.length >= 2 && ranked[0].similarity - ranked[1].similarity < 0.03) {
        this.state.extraQuestion = buildTieBreaker(ranked[0], ranked[1]);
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
    return TRAIT_ORDER
      .map(id => ({ ...TRAITS[id], score: this.state.traits[id] || 0 }))
      .sort((a, b) => b.score - a.score)[0];
  }

  result(scope = this.state.scope, track = this.state.track, degree = this.state.degree) {
    const seed = this.state.answers.join("|");
    const { ranked, traitProfile } = toRankedMajors(this.state.traits, { scope, track, degree, seed });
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
  const maxVal = Math.max(1, ...TRAIT_ORDER.map(k => refVec[k] || 0));

  const traitProfile = TRAIT_ORDER
    .map(id => ({
      ...TRAITS[id],
      raw: refVec[id] || 0,
      percent: Math.round(((refVec[id] || 0) / maxVal) * 100)
    }))
    .sort((a, b) => b.raw - a.raw)
    .slice(0, 5);

  const runnerRef = runnersBy === "major" ? major.traits : refVec;
  const runners = MAJORS
    .filter(m => m.id !== major.id && (!String(track).startsWith("IUP") || m.hasIUP))
    .map(m => {
      const sim = cosine(runnerRef, m.traits);
      return {
        ...m,
        similarity: sim,
        matchPercent: Math.min(96, Math.max(58, Math.round(52 + sim * 44)))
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
    matchPercent: Math.min(99, Math.max(55, Number(matchPercent) || 90)),
    runners,
    traitProfile,
    majorTraits,
    topTraits,
    dynamicReason: hasCustomVec ? buildDynamicReason(major, topTraits) : major.reasonTemplate,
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
  const sim = cosine(userVector || major.traits, major.traits);
  return {
    major,
    similarity: sim,
    matchPercent: Math.min(98, Math.max(52, Math.round(52 + sim * 46)))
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

export { MAJORS, CLUSTERS, QUESTIONS, TRAITS, TRAIT_ORDER, cosine, toRankedMajors };
