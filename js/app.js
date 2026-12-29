import {
  QuestEngine,
  buildResultFromId,
  compareMajors,
  getTrackChecklist,
  matchMajor,
  MAJORS,
  CLUSTERS
} from "./engine.js";
import { AudioFX } from "./audio.js";
import { saveShareCard, shareResult } from "./share.js";
import { getMajorTrackInsights, OFFICIAL_PORTALS } from "./data/trackInsights.js";
import { getMajorTuition, formatRp, formatRpShort, formatUktRangeShort } from "./data/tuition.js";

const $ = id => document.getElementById(id);
const HISTORY_KEY = "undip_quest_history_v2";
const UNLOCK_KEY = "undip_quest_catalog_unlocked";
const HISTORY_LIMIT = 10;
const params = new URLSearchParams(window.location.search);
const isBoothMode = params.get("mode") === "booth";

const engine = new QuestEngine();
let scope = "all";
let track = "SNBP";
let viewTrack = "SNBP";
let degree = "all";
let nickname = "Diponegoro Muda";
let lastResult = null;
let lastResultIsCatalog = false;
let primaryResult = null;
let toastTimer = null;
let revealTimer = null;
let prevScreen = "home";
let resultOrigin = "quiz";
let catalogFilter = "ALL";
let catalogIupOnly = false;
let catalogQuery = "";
let catalogSort = "match";
let catalogSearchTimer = null;

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2600);
}

function show(id) {
  document.querySelectorAll(".screen").forEach(s => {
    const active = s.id === id;
    s.hidden = !active;
    s.classList.toggle("active", active);
  });
  window.scrollTo({ top: 0 });
  const hd = document.querySelector(`#${id} h1, #${id} h2`);
  if (hd) {
    hd.tabIndex = -1;
    hd.focus({ preventScroll: true });
  }
}

function readHistory() {
  if (isBoothMode) return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch (_) {
    return [];
  }
}

function isCatalogUnlocked() {
  if (isBoothMode) return false;
  try {
    if (localStorage.getItem(UNLOCK_KEY) === "1") return true;
  } catch (_) {}
  return readHistory().length > 0;
}

function markCatalogUnlocked() {
  if (isBoothMode) return;
  try {
    localStorage.setItem(UNLOCK_KEY, "1");
  } catch (_) {}
  updateCatalogButton();
}

function getLatestUserVector() {
  if (primaryResult?.userVector) return primaryResult.userVector;
  const h = readHistory();
  const withVec = h.find(item => item.userVector && typeof item.userVector === "object");
  return withVec ? withVec.userVector : null;
}

function updateCatalogButton() {
  const btn = $("catalogBtn");
  const txt = $("catalogBtnText");
  if (!btn || !txt) return;
  if (isBoothMode) {
    btn.hidden = true;
    return;
  }
  btn.hidden = false;
  const unlocked = isCatalogUnlocked();
  btn.classList.toggle("unlocked", unlocked);
  btn.classList.toggle("locked", !unlocked);
  txt.textContent = unlocked
    ? `Jelajahi ${MAJORS.length} Prodi →`
    : `Jelajahi ${MAJORS.length} Prodi · Selesaikan 1 quest dulu`;
}

const FACULTY_ORDER = ["FH", "FEB", "FISIP", "FIB", "FPsi", "FT", "FSM", "FK", "FKM", "FPP", "FPIK", "SV"];

function getFacultyShort(faculty) {
  return faculty.match(/\(([^)]+)\)/)?.[1] || faculty;
}

function getFacultyList() {
  const map = new Map();
  for (const m of MAJORS) {
    const short = getFacultyShort(m.faculty);
    if (!map.has(short)) map.set(short, m.faculty);
  }
  return [...map.entries()]
    .map(([short, full]) => ({ short, full }))
    .sort((a, b) => {
      const ia = FACULTY_ORDER.indexOf(a.short);
      const ib = FACULTY_ORDER.indexOf(b.short);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
}

function renderCatalogFilters() {
  const faculties = getFacultyList();
  const chips = [
    { id: "ALL", label: "Semua" },
    ...faculties.map(f => ({ id: f.short, label: f.short }))
  ];
  const facHtml = chips
    .map(c => `<button type="button" class="filter-chip" data-faculty="${escapeHtml(c.id)}" aria-pressed="${catalogFilter === c.id}">${escapeHtml(c.label)}</button>`)
    .join("");
  const iupHtml = `<button type="button" class="filter-chip" data-iup="1" aria-pressed="${catalogIupOnly}">🌏 Hanya IUP</button>`;
  $("catalogFilters").innerHTML = facHtml + iupHtml;

  $("catalogFilters").querySelectorAll("[data-faculty]").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      catalogFilter = btn.dataset.faculty;
      renderCatalogFilters();
      renderCatalogGrid();
    };
  });
  const iupBtn = $("catalogFilters").querySelector("[data-iup]");
  if (iupBtn) {
    iupBtn.onclick = () => {
      AudioFX.click();
      catalogIupOnly = !catalogIupOnly;
      renderCatalogFilters();
      renderCatalogGrid();
    };
  }
}

function renderCatalogGrid() {
  const q = catalogQuery.trim().toLowerCase();
  const userVec = getLatestUserVector();

  let items = MAJORS.map(m => {
    const match = userVec ? matchMajor(userVec, m.id) : null;
    return { major: m, matchPercent: match ? match.matchPercent : null, facShort: getFacultyShort(m.faculty) };
  });

  if (catalogFilter !== "ALL") {
    items = items.filter(it => it.facShort === catalogFilter);
  }
  if (catalogIupOnly) {
    items = items.filter(it => it.major.hasIUP);
  }
  if (q) {
    items = items.filter(it => {
      const m = it.major;
      const hay = [
        m.name,
        m.faculty,
        m.personaTitle,
        m.campus,
        ...(m.keyCourses || []),
        ...(m.careerPaths || [])
      ].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  const groupMap = new Map();
  for (const it of items) {
    if (!groupMap.has(it.facShort)) {
      groupMap.set(it.facShort, { short: it.facShort, full: it.major.faculty, items: [] });
    }
    groupMap.get(it.facShort).items.push(it);
  }

  const groups = [...groupMap.values()].sort((a, b) => {
    const ia = FACULTY_ORDER.indexOf(a.short);
    const ib = FACULTY_ORDER.indexOf(b.short);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  for (const g of groups) {
    if (catalogSort === "match" && userVec) {
      g.items.sort((a, b) => (b.matchPercent || 0) - (a.matchPercent || 0) || a.major.name.localeCompare(b.major.name, "id"));
    } else {
      g.items.sort((a, b) => a.major.name.localeCompare(b.major.name, "id"));
    }
  }

  $("catalogCount").textContent = `Menampilkan ${items.length} prodi di ${groups.length} fakultas`;
  $("catalogEmpty").hidden = items.length > 0;
  if (!items.length) {
    $("catalogGrid").innerHTML = "";
    return;
  }

  $("catalogGrid").innerHTML = groups.map(g => `
    <section class="faculty-group" aria-label="${escapeHtml(g.full)}">
      <div class="faculty-header">
        <h2>${escapeHtml(g.full)}</h2>
        <span class="faculty-count">${g.items.length} prodi</span>
      </div>
      <div class="catalog-grid">
        ${g.items.map(({ major: m, matchPercent, facShort }) => {
          const v = matchPercent !== null ? verdictLabel(matchPercent) : null;
          const pctClass = v ? `major-pct ${v.cls}` : "major-pct";
          const cardClass = v && v.cls === "v-high" ? "major-card match-high" : "major-card";
          const tags = [`<span>📍 ${escapeHtml(m.campus)}</span>`];
          if (m.degree === "D4") tags.push(`<span class="tag-d4">🛠️ D4 Terapan</span>`);
          if (m.hasIUP) tags.push(`<span class="tag-iup">🌏 IUP</span>`);
          if (m.psdku?.length) tags.push(`<span class="tag-psdku">🏛 PSDKU</span>`);
          const uktShort = formatUktRangeShort(m.id);
          return `
            <button type="button" class="${cardClass}" data-id="${escapeHtml(m.id)}" data-pct="${matchPercent ?? ""}">
              <div class="major-card-top">
                <span class="major-fac">${escapeHtml(facShort)}</span>
                ${matchPercent !== null ? `<span class="${pctClass}" title="${escapeHtml(v.text)}">${matchPercent}%</span>` : ""}
              </div>
              <h3>${escapeHtml(m.name)}</h3>
              <p class="major-persona">${escapeHtml(m.personaTitle)}</p>
              ${uktShort ? `<p class="major-ukt">UKT ${escapeHtml(uktShort)} <small>/ smt</small></p>` : ""}
              <div class="major-tags">${tags.join("")}</div>
            </button>
          `;
        }).join("")}
      </div>
    </section>
  `).join("");

  $("catalogGrid").querySelectorAll(".major-card").forEach(card => {
    card.onclick = () => {
      AudioFX.click();
      const id = card.dataset.id;
      const pct = card.dataset.pct ? Number(card.dataset.pct) : 85;
      const userVecNow = getLatestUserVector();
      const rebuilt = buildResultFromId(id, {
        matchPercent: pct,
        track,
        scope,
        userVector: userVecNow,
        runnersBy: "major"
      });
      if (!rebuilt) return;
      primaryResult = rebuilt;
      resultOrigin = "catalog";
      displayResult(rebuilt, { celebrate: false });
    };
  });
}

function openCatalogScreen() {
  if (!isCatalogUnlocked()) {
    showToast(`Selesaikan 1 quest dulu untuk membuka katalog ${MAJORS.length} prodi!`);
    return;
  }
  const hasVec = !!getLatestUserVector();
  $("catalogSort").value = hasVec ? catalogSort : "az";
  renderCatalogFilters();
  renderCatalogGrid();
  show("catalogScreen");
}

function saveHistory(entry) {
  if (isBoothMode) return;
  const h = readHistory();
  h.unshift(entry);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h.slice(0, HISTORY_LIMIT)));
  } catch (_) {}
  updateHistoryBadge();
}

function updateHistoryBadge() {
  const btn = $("historyBtn");
  const dot = $("historyCount");
  if (!btn || !dot) return;
  if (isBoothMode) {
    btn.hidden = true;
    return;
  }
  btn.hidden = false;
  const count = readHistory().length;
  dot.textContent = String(count);
  dot.hidden = count === 0;
}

function resolveMajorId(entry) {
  if (entry.id && MAJORS.some(m => m.id === entry.id)) return entry.id;
  const found = MAJORS.find(m => m.name === entry.major);
  return found ? found.id : null;
}

function openHistoryEntry(entry) {
  const majorId = resolveMajorId(entry);
  if (!majorId) {
    showToast("Data jurusan ini tidak ditemukan.");
    return;
  }
  const entryTrack = entry.track || "SNBP";
  const entryScope = entry.scope || "all";
  const rebuilt = buildResultFromId(majorId, {
    matchPercent: Number(entry.percent) || 88,
    track: entryTrack,
    scope: entryScope,
    userVector: entry.userVector || null
  });
  if (!rebuilt) return;
  nickname = entry.nickname || "Diponegoro Muda";
  track = entryTrack;
  scope = entryScope;
  primaryResult = rebuilt;
  resultOrigin = "history";
  displayResult(rebuilt, { celebrate: false });
}

function deleteHistoryAt(index) {
  const h = readHistory();
  if (index < 0 || index >= h.length) return;
  h.splice(index, 1);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(h));
  } catch (_) {}
  renderHistory();
  renderHistoryScreen();
  showToast("Riwayat dihapus.");
}

function clearAllHistory() {
  try {
    localStorage.removeItem(HISTORY_KEY);
  } catch (_) {}
  renderHistory();
  renderHistoryScreen();
  showToast("Semua riwayat dihapus.");
}

const ICON_VOL_ON = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>`;
const ICON_VOL_OFF = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5L6 9H2v6h4l5 4V5z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>`;

function renderHistory() {
  updateHistoryBadge();
  updateCatalogButton();
  if (isBoothMode) {
    $("history").innerHTML = "";
    return;
  }
  const h = readHistory();
  if (!h.length) {
    $("history").innerHTML = "";
    return;
  }
  const latest = h[0];
  $("history").innerHTML = `
    <div class="history-card">
      <div class="history-head">
        <strong>Quest terakhir</strong>
        <button id="viewAllHistoryBtn" class="clear-btn" type="button">Lihat semua (${h.length}) →</button>
      </div>
      <button type="button" class="history-row" data-idx="0">
        <span>${escapeHtml(latest.major)} · <b>${latest.percent}%</b></span>
        <small>${escapeHtml(latest.date)}</small>
      </button>
    </div>
  `;
  $("viewAllHistoryBtn").onclick = () => {
    AudioFX.click();
    openHistoryScreen("home");
  };
  $("history").querySelector(".history-row").onclick = () => {
    AudioFX.click();
    openHistoryEntry(latest);
  };
}

function renderHistoryScreen() {
  const h = readHistory();
  $("historySummary").textContent = `${h.length} hasil tersimpan`;
  $("clearAllHistoryBtn").hidden = h.length === 0;
  $("historyEmpty").hidden = h.length > 0;
  if (!h.length) {
    $("historyList").innerHTML = "";
    return;
  }
  $("historyList").innerHTML = h.map((v, i) => {
    const meta = [v.nickname, v.track, v.date + (v.time ? ` · ${v.time}` : "")]
      .filter(Boolean)
      .join(" · ");
    return `
      <div class="history-item">
        <button type="button" class="history-open" data-idx="${i}">
          <div class="history-info">
            <strong>${escapeHtml(v.major)}</strong>
            <span class="history-meta">${escapeHtml(meta)}</span>
          </div>
          <span class="history-score">${v.percent}%</span>
        </button>
        <button type="button" class="history-del" data-del="${i}" aria-label="Hapus riwayat ${escapeHtml(v.major)}">×</button>
      </div>
    `;
  }).join("");

  $("historyList").querySelectorAll(".history-open").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      openHistoryEntry(h[Number(btn.dataset.idx)]);
    };
  });
  $("historyList").querySelectorAll(".history-del").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      deleteHistoryAt(Number(btn.dataset.del));
    };
  });
}

function openHistoryScreen(from = null) {
  const active = document.querySelector(".screen.active");
  prevScreen = from || (active && active.id !== "historyScreen" && active.id !== "reveal" ? active.id : "home");
  renderHistoryScreen();
  show("historyScreen");
}

function seededShuffle(list, seed) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1664525 + 1013904223) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function renderQuestion() {
  const q = engine.current();
  if (!q) {
    renderQuizResult();
    return;
  }

  const total = engine.totalQuestions;
  const num = engine.state.index + 1;
  $("stageLabel").textContent = q.chapter || "QUEST";
  $("progressLabel").textContent = q.isAdaptive ? `ADAPTIF · ${num} / ${total}` : `${num} / ${total}`;
  $("progressBar").style.width = `${Math.min(100, (num / total) * 100)}%`;
  $("clusterBadge").textContent = q.badge || "PERTANYAAN";
  $("questionText").textContent = q.text;

  const opts = q.isTieBreaker ? q.options : seededShuffle(q.options, q.text);
  $("options").replaceChildren(...opts.map(o => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "option";
    b.textContent = o.text;
    b.onclick = () => selectOption(o);
    return b;
  }));

  $("backBtn").disabled = engine.state.history.length === 0;
}

function selectOption(option) {
  AudioFX.click();
  const next = engine.answer(option);
  if (next === "gate") {
    const top = engine.topTrait();
    AudioFX.gate();
    $("gateName").textContent = `${top.icon} ${top.short}`;
    $("gateDesc").textContent = `${top.desc} Sisa ${engine.baseQuestionCount - engine.state.index} skenario lagi biar hasilnya makin presisi!`;
    show("gate");
  } else if (next === "result") {
    renderQuizResult();
  } else {
    renderQuestion();
  }
}

function renderQuizResult() {
  resultOrigin = "quiz";
  const r = engine.result(scope, track, degree);
  primaryResult = r;
  lastResult = r;
  saveHistory({
    id: r.top.id,
    major: r.top.name,
    faculty: r.top.faculty,
    personaTitle: r.top.personaTitle,
    percent: r.matchPercent,
    track,
    scope,
    degree,
    nickname,
    date: new Date().toLocaleDateString("id-ID"),
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    userVector: r.userVector,
    ts: Date.now()
  });
  markCatalogUnlocked();

  if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
    displayResult(r, { celebrate: true });
    return;
  }

  $("revealTitle").innerHTML = "Memindai <em>minatmu…</em>";
  $("revealSub").textContent = `Menganalisis korelasi 12 dimensi minatmu terhadap ${MAJORS.length} prodi UNDIP.`;
  show("reveal");
  clearTimeout(revealTimer);
  revealTimer = setTimeout(() => {
    $("revealTitle").innerHTML = "Hampir <em>ketemu!</em>";
    $("revealSub").textContent = "Menyiapkan jurusan & persona yang paling cocok buatmu…";
    revealTimer = setTimeout(() => {
      displayResult(r, { celebrate: true });
    }, 550);
  }, 650);
}

function displayResult(r, { celebrate = false, isPreview = false } = {}) {
  lastResult = r;
  const backBtn = $("resultBackBtn");
  if (backBtn) {
    if (resultOrigin === "catalog") {
      backBtn.textContent = "← Kembali ke Katalog";
      backBtn.hidden = false;
    } else if (resultOrigin === "history") {
      backBtn.textContent = "← Kembali ke Riwayat";
      backBtn.hidden = false;
    } else {
      backBtn.hidden = true;
    }
  }
  $("resultGreeting").textContent = isPreview
    ? `Mengintip opsi alternatif 👀`
    : resultOrigin === "catalog"
      ? r.top.name
      : `Quest kelar, ${nickname}! 🎉`;
  $("matchPercent").textContent = `${r.matchPercent}%`;
  $("personaBadge").textContent = `✦ ${r.top.personaTitle}`;
  $("resultFaculty").textContent = r.top.faculty;
  $("resultMajor").textContent = r.top.name;
  $("resultTagline").textContent = r.top.tagline;

  const badges = [`<span class="mini-badge">📍 Kampus ${escapeHtml(r.top.campus)}</span>`];
  if (r.top.degree === "D4") badges.push(`<span class="mini-badge d4">🛠️ D4 Sekolah Vokasi</span>`);
  if (r.top.hasIUP) badges.push(`<span class="mini-badge iup">🌏 Tersedia IUP</span>`);
  if (scope === "all" && r.top.psdku?.length) {
    r.top.psdku.forEach(p => {
      badges.push(`<span class="mini-badge psdku">🏛 ${escapeHtml(p.label)}</span>`);
    });
  }
  $("resultBadges").innerHTML = badges.join("");
  renderCardTuition(r.top);
  const webBtn = $("majorWebsiteBtn");
  const webLabel = $("majorWebsiteLabel");
  if (webBtn && webLabel) {
    const targetUrl = r.top.url || "https://www.undip.ac.id";
    webBtn.href = targetUrl;
    const facShort = r.top.faculty.match(/\(([^)]+)\)/)?.[1] || "Fakultas";
    webLabel.textContent = r.top.isFacultyFallback
      ? `Website Resmi ${facShort} UNDIP`
      : `Website Resmi ${r.top.name.replace(/^(S1|D4)\s+/, "")}`;
  }
  const isCatalogView = resultOrigin === "catalog" || isPreview;
  lastResultIsCatalog = isCatalogView;
  const eyebrowEl = $("resultEyebrow");
  if (eyebrowEl) {
    eyebrowEl.textContent = isPreview
      ? "PRATINJAU JURUSAN"
      : resultOrigin === "catalog"
        ? "KATALOG PRODI"
        : resultOrigin === "history"
          ? "RIWAYAT QUEST"
          : "HASIL QUEST";
  }
  const majorBars = (r.majorTraits && r.majorTraits.length ? r.majorTraits : r.traitProfile) || [];

  $("cleanTraits").innerHTML = (isCatalogView ? majorBars : (r.traitProfile || [])).slice(0, 3).map(tr => `
    <div class="clean-trait">
      <span>${tr.icon} ${escapeHtml(tr.short)}</span>
      <div class="trait-track"><i style="width:${Math.max(12, tr.percent)}%;background:${tr.color}"></i></div>
    </div>
  `).join("");
  $("cleanFooter").textContent = `Coba juga di ${window.location.host || "undip-major-quest"}`;
  const shareHost = $("shareHost");
  if (shareHost) shareHost.textContent = window.location.host || "undip-major-quest";

  const whyTab = $("whyTabBtn");
  const reasonHead = $("reasonHeading");
  const traitHead = $("traitHeading");
  const pmBox = $("personalMatchBox");

  if (isCatalogView) {
    if (whyTab) whyTab.textContent = "Tentang Jurusan";
    if (reasonHead) reasonHead.textContent = "Tentang jurusan ini";
    if (traitHead) traitHead.textContent = "Fokus keahlian jurusan";
    $("resultReason").textContent = r.top.reasonTemplate;
    $("traitBars").innerHTML = majorBars.map(tr => `
      <div class="trait-row">
        <div class="trait-meta">
          <span>${tr.icon} ${escapeHtml(tr.label)}</span>
          <b>${tr.percent}%</b>
        </div>
        <div class="trait-track">
          <i style="width:${Math.max(8, tr.percent)}%;background:${tr.color}"></i>
        </div>
      </div>
    `).join("");

    if (pmBox) {
      if (r.hasCustomVector) {
        const v = verdictLabel(r.matchPercent);
        const userTop = (r.traitProfile || []).slice(0, 2);
        const majorTop = majorBars.slice(0, 2);
        const userLabels = userTop.map(t => t.label).join(" & ");
        const majorLabels = majorTop.map(t => t.label).join(" & ");
        const majorIds = new Set(majorBars.slice(0, 3).map(t => t.id));
        const sharedTraits = (r.traitProfile || []).slice(0, 3).filter(t => majorIds.has(t.id));
        const sharedNote = sharedTraits.length
          ? ` Irisan terkuat kalian ada di ${sharedTraits.map(t => t.label).join(" & ")}.`
          : "";
        const note = r.matchPercent >= 85
          ? `Nyambung banget! Profil terakhirmu (${userLabels}) sejalan dengan fokus utama jurusan ini.${sharedNote}`
          : r.matchPercent >= 72
            ? `Profil terakhirmu menonjol di ${userLabels}, dan punya irisan yang cukup baik dengan fokus jurusan ini (${majorLabels}).${sharedNote}`
            : r.matchPercent >= 52
              ? `Profil terakhirmu paling kuat di ${userLabels}. Jurusan ini lebih fokus ke ${majorLabels}, cocok kalau kamu ingin eksplorasi arah baru.`
              : `Arah minat terakhirmu (${userLabels}) cukup berbeda dari fokus utama jurusan ini (${majorLabels}), tapi tetap menarik untuk dibandingkan.`;
        pmBox.innerHTML = `
          <div class="pm-head">
            <h4>🎯 Kecocokan dengan profilmu</h4>
            <span class="dream-score ${v.cls}">${r.matchPercent}% · ${v.text}</span>
          </div>
          <p>${escapeHtml(note)}</p>
          <div class="pm-traits">
            ${(r.traitProfile || []).slice(0, 3).map(t => `<span>${t.icon} ${escapeHtml(t.short)} ${t.percent}%</span>`).join("")}
          </div>
        `;
        pmBox.hidden = false;
      } else {
        pmBox.hidden = true;
      }
    }
  } else {
    if (whyTab) whyTab.textContent = "Profil & Alasan";
    if (reasonHead) reasonHead.textContent = "Kenapa kamu cocok banget";
    if (traitHead) traitHead.textContent = "Profil minat teratasmu";
    $("resultReason").textContent = r.dynamicReason || r.top.reasonTemplate;
    $("traitBars").innerHTML = (r.traitProfile || []).map(tr => `
      <div class="trait-row">
        <div class="trait-meta">
          <span>${tr.icon} ${escapeHtml(tr.label)}</span>
          <b>${tr.percent}%</b>
        </div>
        <div class="trait-track">
          <i style="width:${Math.max(8, tr.percent)}%;background:${tr.color}"></i>
        </div>
      </div>
    `).join("");
    if (pmBox) pmBox.hidden = true;
  }

  if (r.isIupFiltered) {
    $("iupNote").textContent = "✦ Hasil sudah difilter khusus untuk prodi yang membuka kelas IUP (International Undergraduate Program).";
  } else if (r.top.hasIUP) {
    $("iupNote").textContent = `Jalur pilihan: ${track} · Info: jurusan ini juga membuka kelas IUP.`;
  } else {
    $("iupNote").textContent = `Jalur pilihan: ${track}`;
  }

  $("keyCourses").innerHTML = r.top.keyCourses.map(c => `<li>${escapeHtml(c)}</li>`).join("");
  $("careerPaths").innerHTML = r.top.careerPaths.map(c => `<li>${escapeHtml(c)}</li>`).join("");
  $("starterPack").innerHTML = r.top.starterPack.map(x => `<li>${escapeHtml(x)}</li>`).join("");
  viewTrack = String(track).startsWith("IUP") ? "IUP" : track;
  renderTrackInsights(r.top, viewTrack);

  const runnersList = isPreview && primaryResult ? primaryResult.runners : r.runners;
  const backChip = isPreview && primaryResult
    ? `<button type="button" class="runner back-runner" data-id="${escapeHtml(primaryResult.top.id)}">
         <span>↩ Kembali ke hasil utama: ${escapeHtml(primaryResult.top.name)}</span>
         <b>${primaryResult.matchPercent}%</b>
       </button>`
    : "";

  $("runners").innerHTML = backChip + (runnersList || []).map(x => `
    <div class="runner-card">
      <button type="button" class="runner" data-id="${escapeHtml(x.id)}" data-pct="${x.matchPercent}">
        <span>${escapeHtml(x.name)}<small>${escapeHtml(x.personaTitle)}</small></span>
        <b>${x.matchPercent}%</b>
      </button>
      <button type="button" class="cmp-btn" data-compare="${escapeHtml(x.id)}">⚔️ Bandingkan</button>
    </div>
  `).join("");

  $("runners").querySelectorAll(".runner").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      const id = btn.dataset.id;
      if (primaryResult && id === primaryResult.top.id) {
        displayResult(primaryResult, { celebrate: false, isPreview: false });
        openTab("why");
        return;
      }
      const userVecNow = primaryResult?.hasCustomVector ? primaryResult.userVector : null;
      const personalMatch = userVecNow ? matchMajor(userVecNow, id) : null;
      const preview = buildResultFromId(id, {
        matchPercent: personalMatch ? personalMatch.matchPercent : (Number(btn.dataset.pct) || 80),
        track,
        scope,
        userVector: userVecNow,
        runnersBy: "major"
      });
      if (preview) {
        displayResult(preview, { celebrate: false, isPreview: true });
        openTab("why");
      }
    };
  });

  $("runners").querySelectorAll(".cmp-btn").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      renderComparison(btn.dataset.compare);
    };
  });

  populateDreamSelect(r.top.id);
  $("dreamResult").hidden = true;
  $("compareBox").hidden = true;

  openTab("why");
  show("result");
  if (celebrate) {
    AudioFX.fanfare();
    confetti();
  }
}

function confetti() {
  const el = $("confetti");
  el.innerHTML = "";
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < 48; i++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "%";
    p.style.animationDelay = Math.random() * 0.8 + "s";
    el.append(p);
  }
  setTimeout(() => el.replaceChildren(), 3500);
}

function openTab(n) {
  document.querySelectorAll(".tab").forEach(t => {
    const on = t.dataset.tab === n;
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
  });
  document.querySelectorAll(".tab-body").forEach(p => {
    p.hidden = p.dataset.panel !== n;
  });
}

function renderUktGrid(uktArr, title = "") {
  if (!uktArr?.length) return "";
  return `
    <div class="ukt-block">
      ${title ? `<div class="ti-subhead">${escapeHtml(title)}</div>` : ""}
      <div class="ukt-grid">
        ${uktArr.map((val, i) => `
          <div class="ukt-cell">
            <small>Gol ${i + 1}</small>
            <b>${escapeHtml(formatRpShort(val))}</b>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function renderCardTuition(major) {
  const el = $("resultTuition");
  if (!el) return;
  const t = getMajorTuition(major.id);
  if (!t) {
    el.hidden = true;
    el.innerHTML = "";
    return;
  }
  const uktRange = `Rp ${formatRpShort(t.ukt[0])} – ${formatRpShort(t.ukt[t.ukt.length - 1])}`;
  const bits = [];
  if (t.ipi) bits.push(`IPI UM: Rp ${formatRpShort(t.ipi[0])} / ${formatRpShort(t.ipi[1])}`);
  if (t.iup) {
    const iupUkt = t.iup.domestic
      ? `Rp ${formatRpShort(t.iup.domestic.ukt)} (DN) / ${formatRpShort(t.iup.international.ukt)} (LN)`
      : `Rp ${formatRpShort(t.iup.ukt)}/smt`;
    bits.push(`IUP: ${iupUkt}`);
  }
  el.innerHTML = `
    <div class="card-tuition-row">
      <div>
        <span class="card-tuition-label">UKT TA 2026/2027 (Gol 1–${t.ukt.length})</span>
        <strong class="card-tuition-val">${escapeHtml(uktRange)} <small>/ smt</small></strong>
      </div>
      <button type="button" class="card-tuition-btn" id="openTuitionBtn">Rincian →</button>
    </div>
    ${bits.length ? `<p class="card-tuition-sub">${escapeHtml(bits.join("  ·  "))}</p>` : ""}
  `;
  el.hidden = false;
  const btn = $("openTuitionBtn");
  if (btn) {
    btn.onclick = () => {
      AudioFX.click();
      openTab("pack");
      setTimeout(() => {
        $("trackInsightsContent")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    };
  }
}

function renderPsdkuTuition(psdkuList, includeIpi = false) {
  if (!psdkuList?.length) return "";
  return psdkuList.map(p => `
    <div class="ukt-psdku-box">
      <div class="ti-subhead">${escapeHtml(p.campus)}${includeIpi && p.ipi ? ` · IPI Gol 1: ${escapeHtml(formatRp(p.ipi[0]))}${p.ipi[1] ? ` | Gol 2: ${escapeHtml(formatRp(p.ipi[1]))}` : " | Gol 2: —"}` : ""}</div>
      ${renderUktGrid(p.ukt)}
    </div>
  `).join("");
}

function renderTrackInsights(major, selectedTrack) {
  const activeTrack = String(selectedTrack).startsWith("IUP") ? "IUP" : selectedTrack;
  const switcher = $("trackSwitcher");
  const content = $("trackInsightsContent");
  const portalBtn = $("trackPortalBtn");
  const portalLabel = $("trackPortalLabel");
  if (!switcher || !content) return;

  const trackOptions = [
    { id: "SNBP", label: "SNBP" },
    { id: "UTBK-SNBT", label: "UTBK-SNBT" },
    { id: "UM UNDIP", label: "UM" },
    { id: "IUP", label: "IUP" }
  ];
  switcher.innerHTML = trackOptions
    .map(t => `<button type="button" class="ti-chip" data-track="${t.id}" aria-pressed="${activeTrack === t.id}">${t.label}</button>`)
    .join("");
  switcher.querySelectorAll(".ti-chip").forEach(btn => {
    btn.onclick = () => {
      AudioFX.click();
      viewTrack = btn.dataset.track;
      renderTrackInsights(major, viewTrack);
    };
  });

  const info = getMajorTrackInsights(major);
  const tuition = getMajorTuition(major.id);
  const checklist = getTrackChecklist(activeTrack);
  $("trackChecklistTitle").textContent = `🗺 ${checklist.title}`;
  $("trackChecklist").innerHTML = checklist.tips.map(t => `<li>${escapeHtml(t)}</li>`).join("");

  const fmt = n => (n !== null && n !== undefined ? Number(n).toLocaleString("id-ID") : "—");
  const fmtPct = p => (p !== null && p !== undefined ? `${String(p).replace(".", ",")}%` : "—");

  if (activeTrack === "SNBP") {
    const s = info.snbp;
    content.innerHTML = `
      <div class="ti-metric-row">
        <div>
          <div class="ti-metric-label">Keketatan SNBP (Data SNPMB 2026)</div>
          <div class="ti-metric-val">${escapeHtml(fmtPct(s.tightness))}</div>
        </div>
        <span class="ti-tier ${s.tier.cls}">${escapeHtml(s.tier.label)}</span>
      </div>
      <div class="ti-stats-grid">
        <div class="ti-stat"><small>Kuota 2026</small><b>${fmt(s.quota)}</b></div>
        <div class="ti-stat"><small>Peminat</small><b>${fmt(s.applicants)}</b></div>
        <div class="ti-stat"><small>Diterima</small><b>${fmt(s.accepted)}</b></div>
      </div>
      <div>
        <div class="ti-subhead">📘 Mapel pendukung rapor utama</div>
        <div class="ti-pills">${s.mapelPendukung.map(m => `<span>${escapeHtml(m)}</span>`).join("")}</div>
      </div>
      ${tuition ? renderUktGrid(tuition.ukt, `UKT / semester TA 2026/2027 (Gol 1–${tuition.ukt.length})`) : ""}
      ${tuition?.psdku ? renderPsdkuTuition(tuition.psdku, false) : ""}
      <p class="ti-disclaimer">*Data kuota/peminat bersumber dari SNPMB 2026 (Analitica). Nominal UKT (Rp/semester) bersumber dari dokumen resmi biaya pendidikan UNDIP TA 2026/2027.</p>
    `;
    portalBtn.href = OFFICIAL_PORTALS.analitica.url;
    portalLabel.textContent = OFFICIAL_PORTALS.analitica.label;
  } else if (activeTrack === "UTBK-SNBT") {
    const u = info.utbk;
    content.innerHTML = `
      <div class="ti-metric-row">
        <div>
          <div class="ti-metric-label">Keketatan SNBT (Data SNPMB 2026)</div>
          <div class="ti-metric-val">${escapeHtml(fmtPct(u.tightness))}</div>
        </div>
        <span class="ti-tier ${u.tier.cls}">${escapeHtml(u.tier.label)}</span>
      </div>
      <div class="ti-stats-grid cols-2">
        <div class="ti-stat"><small>Kuota 2026</small><b>${fmt(u.quota)}</b></div>
        <div class="ti-stat"><small>Peminat Terakhir</small><b>${fmt(u.applicants)}</b></div>
      </div>
      <div>
        <div class="ti-subhead">🎯 3 subtes prioritas (saran belajar)</div>
        <div class="ti-pills subtest">${u.subtestFocus.map(s => `<span>${escapeHtml(s)}</span>`).join("")}</div>
      </div>
      ${tuition ? renderUktGrid(tuition.ukt, `UKT / semester TA 2026/2027 (Gol 1–${tuition.ukt.length})`) : ""}
      ${tuition?.psdku ? renderPsdkuTuition(tuition.psdku, false) : ""}
      <p class="ti-disclaimer">*Data kuota/peminat bersumber dari SNPMB 2026 (Analitica). Nominal UKT (Rp/semester) bersumber dari dokumen resmi biaya pendidikan UNDIP TA 2026/2027.</p>
    `;
    portalBtn.href = OFFICIAL_PORTALS.analitica.url;
    portalLabel.textContent = OFFICIAL_PORTALS.analitica.label;
  } else if (activeTrack === "UM UNDIP") {
    const ipiHtml = tuition?.ipi
      ? `
        <div class="ti-stats-grid cols-2">
          <div class="ti-stat"><small>IPI Gol 1 (1× masa studi)</small><b>${escapeHtml(formatRp(tuition.ipi[0]))}</b></div>
          <div class="ti-stat"><small>IPI Gol 2 (1× masa studi)</small><b>${escapeHtml(formatRp(tuition.ipi[1]))}</b></div>
        </div>
      `
      : `<p class="ti-note">Nominal IPI D4 Sekolah Vokasi tidak tercantum pada dokumen UM Reguler Program Sarjana; pantau pengumuman resmi PMB UNDIP untuk ketentuan terbaru.</p>`;
    content.innerHTML = `
      <div class="ti-metric-row">
        <div>
          <div class="ti-metric-label">Jalur mandiri</div>
          <div class="ti-metric-val">${info.um.isVokasi ? "UM Vokasi / JPSV" : "UM S1 UNDIP"}</div>
        </div>
        <span class="ti-tier tier-mid">${info.um.isVokasi ? "D4 Vokasi" : "S1 Sarjana"}</span>
      </div>
      ${ipiHtml}
      ${tuition ? renderUktGrid(tuition.ukt, `UKT UM Reguler / semester (Gol 1–${tuition.ukt.length})`) : ""}
      ${tuition?.psdku ? renderPsdkuTuition(tuition.psdku, true) : ""}
      <p class="ti-note">${escapeHtml(info.um.note)}</p>
      <p class="ti-disclaimer">*Nominal UKT &amp; IPI bersumber dari dokumen resmi biaya pendidikan UNDIP TA 2026/2027. Kuota &amp; keketatan jalur UM dirilis terpisah oleh PMB UNDIP.</p>
    `;
    portalBtn.href = OFFICIAL_PORTALS.pmb.url;
    portalLabel.textContent = OFFICIAL_PORTALS.pmb.label;
  } else {
    let iupCostHtml = "";
    if (tuition?.iup) {
      if (tuition.iup.domestic && tuition.iup.international) {
        iupCostHtml = `
          <div class="ti-subhead">Mahasiswa Dalam Negeri</div>
          <div class="ti-stats-grid cols-2">
            <div class="ti-stat"><small>UKT / semester</small><b>${escapeHtml(formatRp(tuition.iup.domestic.ukt))}</b></div>
            <div class="ti-stat"><small>IPI (1× masa studi)</small><b>${escapeHtml(formatRp(tuition.iup.domestic.ipi))}</b></div>
          </div>
          <div class="ti-subhead">Mahasiswa Luar Negeri</div>
          <div class="ti-stats-grid cols-2">
            <div class="ti-stat"><small>UKT / semester</small><b>${escapeHtml(formatRp(tuition.iup.international.ukt))}</b></div>
            <div class="ti-stat"><small>IPI (1× masa studi)</small><b>${escapeHtml(formatRp(tuition.iup.international.ipi))}</b></div>
          </div>
        `;
      } else {
        iupCostHtml = `
          <div class="ti-stats-grid cols-2">
            <div class="ti-stat"><small>UKT IUP / semester</small><b>${escapeHtml(formatRp(tuition.iup.ukt))}</b></div>
            <div class="ti-stat"><small>IPI IUP (1× masa studi)</small><b>${escapeHtml(formatRp(tuition.iup.ipi))}</b></div>
          </div>
        `;
      }
    }
    content.innerHTML = `
      <div class="ti-metric-row">
        <div>
          <div class="ti-metric-label">Status kelas internasional</div>
          <div class="ti-metric-val">${info.iup.available ? "Tersedia IUP" : "Belum tersedia IUP"}</div>
        </div>
        <span class="ti-tier ${info.iup.available ? "tier-mid" : "tier-mod"}">${info.iup.available ? "🌏 Ada IUP" : "Reguler"}</span>
      </div>
      ${iupCostHtml}
      <p class="ti-note">${escapeHtml(info.iup.note)}</p>
      ${info.iup.available ? `<p class="ti-disclaimer">*Nominal UKT &amp; IPI IUP bersumber dari dokumen resmi Biaya Pendidikan IUP UNDIP TA 2026/2027.</p>` : ""}
    `;
    portalBtn.href = OFFICIAL_PORTALS.iup.url;
    portalLabel.textContent = OFFICIAL_PORTALS.iup.label;
  }
}

function populateDreamSelect(excludeId) {
  const sorted = [...MAJORS].sort((a, b) => a.name.localeCompare(b.name, "id"));
  $("dreamSelect").innerHTML =
    `<option value="">— Pilih jurusan incaranmu —</option>` +
    sorted
      .filter(m => m.id !== excludeId)
      .map(m => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.name)} (${escapeHtml(m.faculty.match(/\(([^)]+)\)/)?.[1] || m.cluster)})</option>`)
      .join("");
}

function verdictLabel(pct) {
  if (pct >= 85) return { text: "Cocok Banget!", cls: "v-high" };
  if (pct >= 72) return { text: "Cukup Nyambung", cls: "v-mid" };
  if (pct >= 52) return { text: "Eksploratif", cls: "v-exp" };
  return { text: "Beda Arah", cls: "v-low" };
}

function renderDreamMatch(majorId) {
  const box = $("dreamResult");
  if (!majorId || !primaryResult) {
    box.hidden = true;
    $("compareBox").hidden = true;
    return;
  }
  const m = matchMajor(primaryResult.userVector, majorId);
  if (!m) return;
  const v = verdictLabel(m.matchPercent);
  const iupTxt = m.major.hasIUP ? " · Tersedia IUP" : "";
  box.innerHTML = `
    <div class="dream-top">
      <div>
        <strong>${escapeHtml(m.major.name)}</strong>
        <small>${escapeHtml(m.major.faculty)}${iupTxt}</small>
      </div>
      <span class="dream-score ${v.cls}">${m.matchPercent}%</span>
    </div>
    <p class="dream-verdict"><b>${v.text}</b> — ${escapeHtml(m.major.tagline)}</p>
    <button type="button" id="dreamCompareBtn" class="secondary dream-cmp-btn">⚔️ Bandingkan dengan hasil utamaku</button>
  `;
  box.hidden = false;
  $("dreamCompareBtn").onclick = () => {
    AudioFX.click();
    renderComparison(majorId);
  };
}

function renderComparison(otherId) {
  if (!primaryResult || !otherId) return;
  const cmp = compareMajors(primaryResult.top.id, otherId, primaryResult.userVector);
  if (!cmp) return;

  const box = $("compareBox");
  box.innerHTML = `
    <div class="cmp-head">
      <h4>⚔️ Perbandingan langsung</h4>
      <button type="button" id="closeCompareBtn" class="clear-btn cmp-close">Tutup</button>
    </div>
    <div class="cmp-cols">
      <div class="cmp-col a">
        <span class="cmp-tag">Hasil utamamu</span>
        <strong>${escapeHtml(cmp.a.name)}</strong>
        <b>${cmp.a.matchPercent}% cocok</b>
      </div>
      <div class="cmp-col b">
        <span class="cmp-tag">Pembanding</span>
        <strong>${escapeHtml(cmp.b.name)}</strong>
        <b>${cmp.b.matchPercent}% cocok</b>
      </div>
    </div>
    <div class="cmp-traits">
      ${cmp.traits.map(t => `
        <div class="cmp-trait">
          <div class="cmp-trait-label"><span>${t.icon} ${escapeHtml(t.short)}</span></div>
          <div class="cmp-bars">
            <div class="cmp-bar left"><i style="width:${t.pctA}%"></i></div>
            <div class="cmp-bar right"><i style="width:${t.pctB}%"></i></div>
          </div>
        </div>
      `).join("")}
    </div>
    <div class="cmp-lists">
      <div>
        <small>Mata kuliah ${escapeHtml(cmp.a.name.replace(/^S1\s+/, ""))}</small>
        <p>${escapeHtml(cmp.a.keyCourses.join(" · "))}</p>
        <small>Karier</small>
        <p>${escapeHtml(cmp.a.careerPaths.join(" · "))}</p>
      </div>
      <div>
        <small>Mata kuliah ${escapeHtml(cmp.b.name.replace(/^S1\s+/, ""))}</small>
        <p>${escapeHtml(cmp.b.keyCourses.join(" · "))}</p>
        <small>Karier</small>
        <p>${escapeHtml(cmp.b.careerPaths.join(" · "))}</p>
      </div>
    </div>
  `;
  box.hidden = false;
  $("closeCompareBtn").onclick = () => {
    box.hidden = true;
  };
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function resetToHome() {
  clearTimeout(revealTimer);
  document.body.classList.remove("clean-mode");
  if (params.get("r")) {
    const cleanUrl = new URL(window.location.href);
    cleanUrl.searchParams.delete("r");
    cleanUrl.searchParams.delete("p");
    cleanUrl.searchParams.delete("n");
    cleanUrl.searchParams.delete("t");
    window.history.replaceState({}, "", cleanUrl);
  }
  $("nickname").value = "";
  show("home");
  renderHistory();
}

function bindEvents() {
  document.querySelectorAll(".tab").forEach((t, i, all) => {
    t.onclick = () => {
      AudioFX.click();
      openTab(t.dataset.tab);
    };
    t.onkeydown = e => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      const next = all[(i + d + all.length) % all.length];
      openTab(next.dataset.tab);
      next.focus();
    };
  });

  $("brandHome").onclick = e => {
    e.preventDefault();
    resetToHome();
  };
  $("resultBackBtn").onclick = () => {
    AudioFX.click();
    if (resultOrigin === "catalog") {
      show("catalogScreen");
    } else if (resultOrigin === "history") {
      renderHistoryScreen();
      show("historyScreen");
    } else {
      resetToHome();
    }
  };
  $("historyBtn").onclick = () => {
    AudioFX.click();
    openHistoryScreen();
  };
  $("historyBackBtn").onclick = () => {
    AudioFX.click();
    show(prevScreen || "home");
    if ((prevScreen || "home") === "home") renderHistory();
  };
  $("historyStartBtn").onclick = () => {
    AudioFX.click();
    show("setup");
  };
  $("clearAllHistoryBtn").onclick = () => {
    AudioFX.click();
    clearAllHistory();
  };
  $("introBtn").onclick = () => {
    AudioFX.click();
    show("setup");
  };
  $("catalogBtn").onclick = () => {
    AudioFX.click();
    openCatalogScreen();
  };
  $("catalogBackBtn").onclick = () => {
    AudioFX.click();
    resetToHome();
  };
  $("catalogBackTop").onclick = () => {
    AudioFX.click();
    resetToHome();
  };
  $("catalogSearch").oninput = e => {
    catalogQuery = e.target.value;
    clearTimeout(catalogSearchTimer);
    catalogSearchTimer = setTimeout(renderCatalogGrid, 120);
  };
  $("catalogSort").onchange = e => {
    catalogSort = e.target.value;
    renderCatalogGrid();
  };
  $("catalogResetFilter").onclick = () => {
    AudioFX.click();
    catalogFilter = "ALL";
    catalogIupOnly = false;
    catalogQuery = "";
    $("catalogSearch").value = "";
    renderCatalogFilters();
    renderCatalogGrid();
  };
  $("setupBack").onclick = () => show("home");
  $("nickname").onkeydown = e => {
    if (e.key === "Enter") $("startBtn").click();
  };
  $("startBtn").onclick = () => {
    nickname = $("nickname").value.trim() || "Diponegoro Muda";
    track = $("track").value;
    scope = $("scope").value;
    degree = $("degree").value;
    engine.begin({ scope, track, degree });
    renderQuestion();
    show("quiz");
  };
  $("continueBtn").onclick = () => {
    AudioFX.click();
    renderQuestion();
    show("quiz");
  };
  $("backBtn").onclick = () => {
    if (engine.back()) {
      AudioFX.undo();
      renderQuestion();
    }
  };
  $("muteBtn").onclick = () => {
    const m = AudioFX.toggle();
    $("muteBtn").innerHTML = m ? ICON_VOL_OFF : ICON_VOL_ON;
    $("muteBtn").setAttribute("aria-label", m ? "Nyalakan suara" : "Matikan suara");
  };
  $("saveBtn").onclick = () => {
    if (!lastResult) return;
    saveShareCard(lastResult, nickname, track, { isCatalogView: lastResultIsCatalog });
    showToast("Kartu hasil disimpan!");
  };
  $("shareBtn").onclick = async () => {
    if (!lastResult) return;
    const status = await shareResult(lastResult, nickname, track, { isCatalogView: lastResultIsCatalog });
    if (status === "copied") showToast("Link hasil disalin ke clipboard!");
  };
  $("cleanBtn").onclick = () => document.body.classList.add("clean-mode");
  $("cleanExit").onclick = () => document.body.classList.remove("clean-mode");
  $("dreamSelect").onchange = e => {
    AudioFX.click();
    renderDreamMatch(e.target.value);
  };
  $("restartBtn").onclick = resetToHome;
  $("nextVisitorBtn").onclick = resetToHome;

  // Keyboard shortcuts during quiz (1-4 / A-D)
  document.addEventListener("keydown", e => {
    const quizActive = !$("quiz").hidden;
    if (!quizActive) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
    const key = e.key.toLowerCase();
    const map = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    if (key in map) {
      const btn = $("options").children[map[key]];
      if (btn) {
        e.preventDefault();
        btn.click();
      }
    } else if (key === "backspace") {
      e.preventDefault();
      $("backBtn").click();
    }
  });
}

function init() {
  document.querySelectorAll(".q-count").forEach(el => {
    el.textContent = engine.baseQuestionCount;
  });

  if (AudioFX.muted) {
    $("muteBtn").innerHTML = ICON_VOL_OFF;
    $("muteBtn").setAttribute("aria-label", "Nyalakan suara");
  }

  if (isBoothMode) {
    document.body.classList.add("booth-mode");
    $("boothBadge").hidden = false;
    $("boothBar").hidden = false;
    $("historyBtn").hidden = true;
  }

  bindEvents();
  updateHistoryBadge();
  updateCatalogButton();

  const sharedId = params.get("r");
  if (sharedId) {
    const sharedTrack = params.get("t") || "SNBP";
    const sharedName = params.get("n") || "Diponegoro Muda";
    const sharedPct = Number(params.get("p")) || 88;
    const sharedResult = buildResultFromId(sharedId, {
      matchPercent: sharedPct,
      track: sharedTrack,
      scope: "all"
    });
    if (sharedResult) {
      nickname = sharedName;
      track = sharedTrack;
      primaryResult = sharedResult;
      resultOrigin = "share";
      displayResult(sharedResult, { celebrate: false });
      return;
    }
  }

  renderHistory();
}

init();
