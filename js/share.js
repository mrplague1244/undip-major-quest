import { buildShareUrl } from "./engine.js";

const imageCache = new Map();

function loadImage(src) {
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx, text, width) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const out = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      out.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) out.push(line);
  return out;
}

function drawStars(ctx) {
  const pts = [
    [112, 92, 2.2], [238, 168, 1.5], [412, 84, 2.0], [648, 128, 1.8],
    [820, 96, 2.5], [964, 184, 1.6], [164, 290, 1.8], [912, 336, 2.1],
    [540, 212, 1.4], [730, 272, 1.8], [310, 380, 1.5]
  ];
  pts.forEach(([px, py, r]) => {
    ctx.fillStyle = r > 2 ? "rgba(253,233,168,0.85)" : "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function drawShareCard(result, nickname, track, assets = {}, options = {}) {
  const isCatalog = Boolean(options.isCatalogView || result.isCatalogView);
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const x = c.getContext("2d");

  // Sunset-to-navy sky backdrop matching app theme
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, "#031a38");
  g.addColorStop(0.45, "#073454");
  g.addColorStop(0.78, "#13526d");
  g.addColorStop(1, "#04223d");
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, 1920);

  // Warm ambient sun halo at top-right
  const halo = x.createRadialGradient(930, 190, 20, 930, 190, 340);
  halo.addColorStop(0, "rgba(255,233,166,0.34)");
  halo.addColorStop(0.5, "rgba(212,175,55,0.12)");
  halo.addColorStop(1, "rgba(212,175,55,0)");
  x.fillStyle = halo;
  x.fillRect(590, 0, 490, 560);

  // Subtle decorative stars
  drawStars(x);

  // Top brand header
  const logoImg = assets.logo || null;
  let brandTextX = 72;
  if (logoImg) {
    x.drawImage(logoImg, 72, 74, 64, 64);
    brandTextX = 152;
  }
  x.fillStyle = "#ffffff";
  x.font = "800 30px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("UNDIP MAJOR QUEST", brandTextX, 104);
  x.fillStyle = "#fde68a";
  x.font = "700 22px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("TES MINAT & REKOMENDASI PRODI", brandTextX, 134);

  // Track pill at top-right
  const trackText = String(track || "SNBP").toUpperCase();
  x.font = "800 21px 'Plus Jakarta Sans',system-ui,sans-serif";
  const pillW = Math.max(120, x.measureText(trackText).width + 44);
  const pillX = 1008 - pillW;
  x.fillStyle = "rgba(212,175,55,0.18)";
  rounded(x, pillX, 82, pillW, 48, 24);
  x.fill();
  x.strokeStyle = "#D4AF37";
  x.lineWidth = 2;
  rounded(x, pillX, 82, pillW, 48, 24);
  x.stroke();
  x.fillStyle = "#fde68a";
  x.textAlign = "center";
  x.fillText(trackText, pillX + pillW / 2, 114);
  x.textAlign = "left";

  // Greeting & score header row
  x.fillStyle = "#cbd5e1";
  x.font = "600 30px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(`Hasil quest untuk`, 72, 248);
  x.fillStyle = "#ffffff";
  x.font = "800 44px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(String(nickname || "Diponegoro Muda"), 72, 304, 620);

  // Match score ring on top-right
  const ringCx = 918;
  const ringCy = 278;
  const ringR = 82;
  x.strokeStyle = "rgba(255,255,255,0.16)";
  x.lineWidth = 14;
  x.beginPath();
  x.arc(ringCx, ringCy, ringR, 0, Math.PI * 2);
  x.stroke();

  const pct = Math.max(0, Math.min(100, Number(result.matchPercent) || 0));
  x.strokeStyle = "#D4AF37";
  x.lineWidth = 14;
  x.lineCap = "round";
  x.beginPath();
  x.arc(ringCx, ringCy, ringR, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
  x.stroke();
  x.lineCap = "butt";

  x.fillStyle = "#fde68a";
  x.font = "900 54px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.textAlign = "center";
  x.fillText(`${pct}%`, ringCx, ringCy + 12);
  x.fillStyle = "#e2e8f0";
  x.font = "700 16px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("COCOK", ringCx, ringCy + 42);
  x.textAlign = "left";

  // Main parchment card
  x.save();
  x.shadowColor = "rgba(0,12,30,0.45)";
  x.shadowBlur = 40;
  x.shadowOffsetY = 18;
  x.fillStyle = "#fcf6e5";
  rounded(x, 60, 412, 960, 1080, 34);
  x.fill();
  x.restore();

  x.strokeStyle = "rgba(212,175,55,0.75)";
  x.lineWidth = 3;
  rounded(x, 74, 426, 932, 1052, 26);
  x.stroke();

  let y = 502;
  // Faculty eyebrow
  x.fillStyle = "#1A5F7A";
  x.font = "800 22px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(String(result.top.faculty || "").toUpperCase(), 112, y, 856);

  // Major name
  y += 72;
  x.fillStyle = "#002B5B";
  const nameLen = result.top.name.length;
  const nameSize = nameLen > 36 ? 48 : nameLen > 24 ? 56 : 64;
  const lineH = nameSize + 10;
  x.font = `900 ${nameSize}px 'Plus Jakarta Sans',system-ui,sans-serif`;
  const nameLines = wrap(x, result.top.name, 856).slice(0, 2);
  nameLines.forEach((line, i) => x.fillText(line, 112, y + i * lineH));
  y += (nameLines.length - 1) * lineH + 54;

  // Persona badge + campus badge
  const personaText = result.top.personaTitle;
  x.font = "800 24px 'Plus Jakarta Sans',system-ui,sans-serif";
  const pBadgeW = Math.min(580, x.measureText(personaText).width + 44);
  x.fillStyle = "#002B5B";
  rounded(x, 112, y - 34, pBadgeW, 50, 25);
  x.fill();
  x.fillStyle = "#fde68a";
  x.fillText(personaText, 134, y - 1, Math.max(180, pBadgeW - 44));

  const campusText = `Kampus ${result.top.campus}`;
  const cBadgeX = 112 + pBadgeW + 14;
  if (cBadgeX + 180 < 968) {
    x.font = "700 21px 'Plus Jakarta Sans',system-ui,sans-serif";
    const cBadgeW = Math.min(968 - cBadgeX, x.measureText(campusText).width + 36);
    x.fillStyle = "#efe4c2";
    rounded(x, cBadgeX, y - 34, cBadgeW, 50, 25);
    x.fill();
    x.fillStyle = "#002B5B";
    x.fillText(campusText, cBadgeX + 18, y - 2, Math.max(100, cBadgeW - 36));
  }
  y += 60;

  // Reason snippet
  x.fillStyle = "#3f3624";
  x.font = "500 24px 'Plus Jakarta Sans',system-ui,sans-serif";
  const reasonText = isCatalog
    ? result.top.reasonTemplate
    : (result.dynamicReason || result.top.reasonTemplate);
  wrap(x, reasonText, 856).slice(0, 3).forEach(line => {
    x.fillText(line, 112, y);
    y += 37;
  });

  // Soft divider
  y += 22;
  x.strokeStyle = "#dfd0a0";
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(112, y);
  x.lineTo(968, y);
  x.stroke();
  y += 44;

  // Top 3 Traits (match major focus in catalog/preview view, user profile otherwise)
  x.fillStyle = "#002B5B";
  x.font = "800 22px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(isCatalog ? "FOKUS KEAHLIAN JURUSAN" : "PROFIL MINAT TERATAS", 112, y);
  y += 42;

  const sourceTraits = isCatalog && result.majorTraits?.length
    ? result.majorTraits
    : (result.traitProfile || []);
  const traitsToDraw = sourceTraits.slice(0, 3);
  for (const tr of traitsToDraw) {
    x.fillStyle = "#1e293b";
    x.font = "700 22px 'Plus Jakarta Sans',system-ui,sans-serif";
    x.fillText(tr.label, 112, y, 360);

    x.fillStyle = "#e6d9b5";
    rounded(x, 488, y - 18, 396, 22, 11);
    x.fill();
    x.fillStyle = tr.color || "#1A5F7A";
    rounded(x, 488, y - 18, Math.max(24, (tr.percent / 100) * 396), 22, 11);
    x.fill();

    x.fillStyle = "#002B5B";
    x.font = "800 21px 'Plus Jakarta Sans',system-ui,sans-serif";
    x.textAlign = "right";
    x.fillText(`${tr.percent}%`, 968, y);
    x.textAlign = "left";
    y += 50;
  }

  // Soft divider
  y += 14;
  x.strokeStyle = "#dfd0a0";
  x.lineWidth = 2;
  x.beginPath();
  x.moveTo(112, y);
  x.lineTo(968, y);
  x.stroke();
  y += 44;

  // Courses & Careers side by side
  const colW = 408;
  x.fillStyle = "#1A5F7A";
  x.font = "800 20px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("MATA KULIAH KHAS", 112, y);
  x.fillText("PROSPEK KARIER", 552, y);
  y += 38;

  x.fillStyle = "#2a2418";
  x.font = "600 22px 'Plus Jakarta Sans',system-ui,sans-serif";
  wrap(x, result.top.keyCourses.slice(0, 4).join("  •  "), colW).slice(0, 3).forEach((line, i) => {
    x.fillText(line, 112, y + i * 34);
  });
  wrap(x, result.top.careerPaths.slice(0, 4).join("  •  "), colW).slice(0, 3).forEach((line, i) => {
    x.fillText(line, 552, y + i * 34);
  });

  // Bottom QR Callout Footer Band
  const bandY = 1546;
  x.fillStyle = "rgba(3,24,48,0.68)";
  rounded(x, 60, bandY, 960, 290, 32);
  x.fill();
  x.strokeStyle = "rgba(212,175,55,0.45)";
  x.lineWidth = 2.5;
  rounded(x, 60, bandY, 960, 290, 32);
  x.stroke();

  // White QR tile
  const qrSize = 218;
  const qrX = 96;
  const qrY = bandY + (290 - qrSize) / 2;
  x.fillStyle = "#ffffff";
  rounded(x, qrX, qrY, qrSize, qrSize, 22);
  x.fill();

  const qrImg = assets.qr || null;
  if (qrImg) {
    x.drawImage(qrImg, qrX + 12, qrY + 12, qrSize - 24, qrSize - 24);
  } else {
    x.fillStyle = "#002B5B";
    x.font = "800 20px 'Plus Jakarta Sans',system-ui,sans-serif";
    x.textAlign = "center";
    x.fillText("QR", qrX + qrSize / 2, qrY + qrSize / 2 + 7);
    x.textAlign = "left";
  }

  // CTA text beside QR
  const textX = 352;
  x.fillStyle = "#D4AF37";
  x.font = "800 22px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("SCAN UNTUK COBA JUGA", textX, bandY + 90);

  x.fillStyle = "#ffffff";
  x.font = "800 36px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("Temukan jurusan UNDIP-mu!", textX, bandY + 144, 628);

  x.fillStyle = "#cbd5e1";
  x.font = "500 23px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("18+ skenario adaptif untuk 65 prodi S1 & D4.", textX, bandY + 188, 628);

  x.fillStyle = "#fde68a";
  x.font = "700 24px 'Plus Jakarta Sans',system-ui,sans-serif";
  const host = window.location.host || "undip-major-quest.vercel.app";
  x.fillText(host, textX, bandY + 236, 628);

  return c;
}

async function loadShareAssets() {
  const [qr, logo] = await Promise.all([
    loadImage("qr-code.png"),
    loadImage("logo-undip.png")
  ]);
  return { qr, logo };
}

export async function saveShareCard(result, nickname, track, options = {}) {
  try {
    await document.fonts.ready;
  } catch (_) {}
  const assets = await loadShareAssets();
  const c = drawShareCard(result, nickname, track, assets, options);
  c.toBlob(blob => {
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.download = `undip-major-quest-${result.top.id}.png`;
    a.href = u;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4000);
  }, "image/png");
}

export async function shareResult(result, nickname, track, options = {}) {
  try {
    await document.fonts.ready;
  } catch (_) {}
  const assets = await loadShareAssets();
  const url = buildShareUrl(result, nickname, track);
  const text = `Aku dapet ${result.matchPercent}% cocok dengan ${result.top.name} (${result.top.personaTitle}) di UNDIP Major Quest! Kamu dapet jurusan apa? Cobain juga!`;

  if (navigator.share) {
    try {
      const blob = await new Promise(r => drawShareCard(result, nickname, track, assets, options).toBlob(r, "image/png"));
      const file = new File([blob], `undip-major-quest-${result.top.id}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ title: "Hasil UNDIP Major Quest", text: `${text} ${url}`, files: [file] });
        return;
      }
    } catch (e) {
      if (e.name === "AbortError") return;
    }
    try {
      await navigator.share({ title: "Hasil UNDIP Major Quest", text, url });
      return;
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }

  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch (_) {
    prompt("Salin link hasil ini:", url);
    return "prompted";
  }
}
