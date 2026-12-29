import { MAJORS, CLUSTERS } from "../js/data/majors.js";
import { QUESTIONS } from "../js/data/questions.js";
import { TRAITS, TRAIT_ORDER } from "../js/data/traits.js";
import {
  QuestEngine,
  toRankedMajors,
  buildResultFromId,
  cosine,
  centeredCosine,
  compareMajors,
  matchMajor,
  scoreToPercent,
  getTrackChecklist,
  TRAIT_EXPOSURE,
  TRAIT_STATS
} from "../js/engine.js";
import { getMajorTrackInsights } from "../js/data/trackInsights.js";
import { TUITION_2026 } from "../js/data/tuition.js";

const errors = [];
const warnings = [];

// 1. Validate unique IDs & required fields
const ids = new Set();
const requiredFields = [
  "id", "name", "faculty", "cluster", "campus", "hasIUP",
  "personaTitle", "tagline", "reasonTemplate", "keyCourses",
  "careerPaths", "starterPack", "traits"
];

for (const m of MAJORS) {
  if (ids.has(m.id)) errors.push(`Duplicate major ID: ${m.id}`);
  ids.add(m.id);

  for (const field of requiredFields) {
    if (m[field] === undefined || m[field] === null || m[field] === "") {
      errors.push(`Major ${m.id} missing required field: ${field}`);
    }
  }
  if (!CLUSTERS[m.cluster]) errors.push(`Major ${m.id} has unknown cluster: ${m.cluster}`);
  if (!Array.isArray(m.keyCourses) || m.keyCourses.length < 2) errors.push(`Major ${m.id} has insufficient keyCourses`);
  if (!Array.isArray(m.careerPaths) || m.careerPaths.length < 2) errors.push(`Major ${m.id} has insufficient careerPaths`);
  if (!Array.isArray(m.starterPack) || m.starterPack.length < 2) errors.push(`Major ${m.id} has insufficient starterPack`);

  const traitKeys = Object.keys(m.traits || {});
  if (!traitKeys.length) errors.push(`Major ${m.id} has empty traits`);
  if (!m.url || !/^https:\/\/[a-z0-9.-]*undip\.ac\.id/.test(m.url)) {
    errors.push(`Major ${m.id} has invalid or missing official UNDIP url: ${m.url}`);
  }
  for (const k of traitKeys) {
    if (!TRAITS[k]) errors.push(`Major ${m.id} uses unknown trait: ${k}`);
  }
}

// 2. Check near-identical trait vectors between majors (cosine & Pearson)
for (let i = 0; i < MAJORS.length; i++) {
  for (let j = i + 1; j < MAJORS.length; j++) {
    const sim = cosine(MAJORS[i].traits, MAJORS[j].traits);
    const pearson = centeredCosine(MAJORS[i].traits, MAJORS[j].traits);
    if (sim >= 0.999) {
      errors.push(`Identical trait vectors: ${MAJORS[i].id} & ${MAJORS[j].id} (${sim.toFixed(4)})`);
    } else if (pearson >= 0.94) {
      errors.push(`Near-duplicate Pearson (${pearson.toFixed(3)}): ${MAJORS[i].id} & ${MAJORS[j].id}`);
    } else if (pearson >= 0.90) {
      warnings.push(`Similar Pearson (${pearson.toFixed(3)}): ${MAJORS[i].id} & ${MAJORS[j].id}`);
    }
  }
}

// 3. Validate questions & trait coverage
const questionTraitTotals = Object.fromEntries(TRAIT_ORDER.map(k => [k, 0]));
QUESTIONS.forEach((q, idx) => {
  if (!q.text || !Array.isArray(q.options) || q.options.length < 2) {
    errors.push(`Question #${idx + 1} is invalid`);
  }
  q.options.forEach((o, oi) => {
    if (!o.text || !o.traits || !Object.keys(o.traits).length) {
      errors.push(`Question #${idx + 1} option ${oi + 1} missing text or traits`);
    }
    for (const [k, v] of Object.entries(o.traits || {})) {
      if (!TRAITS[k]) errors.push(`Question #${idx + 1} option ${oi + 1} uses unknown trait: ${k}`);
      questionTraitTotals[k] = (questionTraitTotals[k] || 0) + v;
    }
  });
});

// 4. Verify every major wins when given its own exact trait profile
const selfMatchFail = [];
for (const m of MAJORS) {
  const { ranked } = toRankedMajors(m.traits, { scope: "all", track: "SNBP", seed: m.id, useNormalized: false });
  if (ranked[0].major.id !== m.id) {
    selfMatchFail.push(`${m.id} lost to ${ranked[0].major.id} (${ranked[0].similarity.toFixed(3)})`);
  }
}
if (selfMatchFail.length) errors.push(`Self-match failures: ${selfMatchFail.join("; ")}`);

// 5. Monte Carlo random quiz simulation (30,000 runs)
const winCounts = Object.fromEntries(MAJORS.map(m => [m.id, 0]));
const RUNS = 30000;
let rng = 123456789;
const rand = () => {
  rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
  return rng / 4294967296;
};

for (let i = 0; i < RUNS; i++) {
  const vec = Object.fromEntries(TRAIT_ORDER.map(k => [k, 0]));
  for (const q of QUESTIONS) {
    const opt = q.options[Math.floor(rand() * q.options.length)];
    for (const [k, v] of Object.entries(opt.traits)) vec[k] += v;
  }
  const { ranked } = toRankedMajors(vec, { scope: "all", track: "SNBP", seed: String(i) });
  winCounts[ranked[0].major.id]++;
}

const unreachable = MAJORS.filter(m => winCounts[m.id] === 0).map(m => m.id);
const sortedWins = Object.entries(winCounts).sort((a, b) => b[1] - a[1]);
const maxWins = sortedWins[0][1];
const minWins = sortedWins[sortedWins.length - 1][1];
const fairnessRatio = minWins > 0 ? (maxWins / minWins).toFixed(1) : "inf";

// 6. Test QuestEngine flow + IUP filter
const eng = new QuestEngine();
eng.begin({ scope: "all", track: "IUP" });
let seenGate = false;
let safety = 0;
while (safety++ < 25) {
  const q = eng.current();
  if (!q) break;
  const status = eng.answer(q.options[0]);
  if (status === "gate") seenGate = true;
  if (status === "result") break;
}
if (!seenGate) errors.push("Engine did not trigger mid-quest gate checkpoint");
const iupRes = eng.result("all", "IUP");
if (!iupRes.top.hasIUP) errors.push(`IUP track returned non-IUP major: ${iupRes.top.id}`);

// Test back/undo
const eng2 = new QuestEngine();
eng2.begin({ scope: "all", track: "SNBP" });
const q1 = eng2.current();
eng2.answer(q1.options[0]);
if (!eng2.back() || eng2.state.index !== 0) errors.push("Engine back() failed to restore index");

// Test D4 Vokasi filter
const engD4 = new QuestEngine();
engD4.begin({ scope: "all", track: "SNBP", degree: "D4" });
let guardD4 = 0;
while (guardD4++ < 25) {
  const q = engD4.current();
  if (!q) break;
  const st = engD4.answer(q.options[0]);
  if (st === "result") break;
}
const d4Res = engD4.result("all", "SNBP", "D4");
if (d4Res.top.degree !== "D4") errors.push(`D4 filter returned non-D4 major: ${d4Res.top.id}`);

// Test share URL result builder
const shared = buildResultFromId("informatika", { matchPercent: 93, track: "UTBK-SNBT" });
if (!shared || shared.top.id !== "informatika") errors.push("buildResultFromId failed");

// Test dream-major match, head-to-head comparison, and track checklists
const dream = matchMajor(shared.userVector, "teknik_komputer");
if (!dream || dream.matchPercent < 35 || dream.matchPercent > 98) errors.push("matchMajor returned invalid score");

// Verify neutral expected profile has zero Z-score correlation bias
const neutralRes = toRankedMajors(TRAIT_STATS.mean, { useNormalized: true, seed: "neutral" });
if (Math.abs(neutralRes.ranked[0].rawCorr) > 0.001) {
  errors.push(`Neutral profile bias detected: rawCorr=${neutralRes.ranked[0].rawCorr.toFixed(4)} (${neutralRes.ranked[0].major.id})`);
}

// Verify expected trait balance ratio across question bank
const meanVals = TRAIT_ORDER.map(k => TRAIT_STATS.mean[k]);
const meanRatio = Math.max(...meanVals) / Math.max(0.01, Math.min(...meanVals));
if (meanRatio > 1.35) {
  errors.push(`Question bank trait expected-value imbalance too high: ${meanRatio.toFixed(2)}x`);
}

// Verify canonical scoreToPercent consistency between toRankedMajors and matchMajor
const sampleVec = MAJORS[0].traits;
const rankedTop = toRankedMajors(sampleVec, { useNormalized: true, seed: "cons" }).ranked[0];
const directMatch = matchMajor(sampleVec, rankedTop.major.id);
if (rankedTop.matchPercent !== directMatch.matchPercent) {
  errors.push(`Score formula mismatch: toRankedMajors=${rankedTop.matchPercent} vs matchMajor=${directMatch.matchPercent}`);
}
if (scoreToPercent(0, 0) !== 52) {
  errors.push(`scoreToPercent(0,0) expected 52, got ${scoreToPercent(0, 0)}`);
}

// Verify adaptive question does not mutate raw user traits (no double-counting)
const engAd = new QuestEngine();
engAd.begin({ scope: "all", track: "SNBP" });
for (let s = 0; s < QUESTIONS.length; s++) {
  engAd.answer(engAd.current().options[0]);
}
const traitsBeforeAd = { ...engAd.state.traits };
const adQ = engAd.current();
if (!adQ || !adQ.isAdaptive) {
  errors.push("Expected adaptive clarification question after base questions");
} else {
  engAd.answer(adQ.options[0]);
  for (const k of TRAIT_ORDER) {
    if (engAd.state.traits[k] !== traitsBeforeAd[k]) {
      errors.push(`Adaptive question mutated raw trait ${k}`);
    }
  }
}

const cmp = compareMajors("informatika", "teknik_komputer", shared.userVector);
if (!cmp || !cmp.traits.length || cmp.a.id !== "informatika" || cmp.b.id !== "teknik_komputer") {
  errors.push("compareMajors failed");
}

for (const tr of ["SNBP", "UTBK-SNBT", "UM UNDIP", "IUP"]) {
  const cl = getTrackChecklist(tr);
  if (!cl || !Array.isArray(cl.tips) || cl.tips.length < 3) {
    errors.push(`getTrackChecklist invalid for track: ${tr}`);
  }
}

// Test SNBP & UTBK official SNPMB 2026 track insights for every major
for (const m of MAJORS) {
  const ti = getMajorTrackInsights(m);
  if (!ti?.snbp?.mapelPendukung?.length || !ti.snbp.quota || !ti.snbp.applicants || ti.snbp.tightness === null) {
    errors.push(`Missing SNBP SNPMB 2026 insights for ${m.id}`);
  }
  if (!ti?.utbk?.subtestFocus?.length || !ti.utbk.quota || !ti.utbk.applicants || ti.utbk.tightness === null) {
    errors.push(`Missing UTBK SNPMB 2026 insights for ${m.id}`);
  }

  // Test official TA 2026/2027 UKT/IPI tuition data for every major
  const tu = TUITION_2026[m.id];
  if (!tu) {
    errors.push(`Missing TUITION_2026 entry for ${m.id}`);
    continue;
  }
  const expectedGol = m.degree === "D4" ? 7 : 8;
  if (!Array.isArray(tu.ukt) || tu.ukt.length !== expectedGol) {
    errors.push(`Major ${m.id} expected ${expectedGol} UKT groups, got ${tu.ukt?.length}`);
  }
  if (m.degree === "S1" && (!Array.isArray(tu.ipi) || tu.ipi.length !== 2)) {
    errors.push(`S1 major ${m.id} missing UM Reguler IPI [gol1, gol2]`);
  }
  if (Boolean(m.hasIUP) !== Boolean(tu.iup)) {
    errors.push(`IUP mismatch for ${m.id}: majors.hasIUP=${m.hasIUP}, tuition.iup=${Boolean(tu.iup)}`);
  }
}

console.log(`=== UNDIP Major Quest Validator ===`);
console.log(`Majors: ${MAJORS.length} (with ${MAJORS.filter(m => m.psdku?.length).length} having PSDKU variants)`);
console.log(`IUP Majors: ${MAJORS.filter(m => m.hasIUP).length}`);
console.log(`Questions: ${QUESTIONS.length}`);
console.log(`Trait question weight totals:`, questionTraitTotals);
console.log(`Trait max exposure:`, TRAIT_EXPOSURE);
console.log(`Monte Carlo (${RUNS} runs): ${MAJORS.length - unreachable.length}/${MAJORS.length} majors reachable | max/min ratio: ${fairnessRatio}x (max=${maxWins}, min=${minWins})`);
console.log(`Top 5 winners:`, sortedWins.slice(0, 5));
console.log(`Bottom 5 winners:`, sortedWins.slice(-5));
if (unreachable.length) console.log(`Never won in random sampling (${unreachable.length}):`, unreachable);
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  warnings.forEach(w => console.log("  -", w));
}
if (errors.length) {
  console.error(`\nERRORS (${errors.length}):`);
  errors.forEach(e => console.error("  x", e));
  process.exit(1);
}
console.log("\nALL VALIDATION CHECKS PASSED.");
