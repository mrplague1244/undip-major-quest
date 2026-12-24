import { buildShareUrl } from "./engine.js";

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
  const words = String(text).split(" ");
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

export function drawShareCard(result, nickname, track) {
  const c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  const x = c.getContext("2d");

  // Background gradient
  const g = x.createLinearGradient(0, 0, 1080, 1920);
  g.addColorStop(0, "#021630");
  g.addColorStop(0.55, "#002B5B");
  g.addColorStop(1, "#1A5F7A");
  x.fillStyle = g;
  x.fillRect(0, 0, 1080, 1920);

  // Decorative circles
  x.fillStyle = "#D4AF37";
  x.beginPath();
  x.arc(955, 165, 118, 0, Math.PI * 2);
  x.fill();
  x.fillStyle = "rgba(255,255,255,.06)";
  x.beginPath();
  x.arc(90, 1780, 300, 0, Math.PI * 2);
  x.fill();

  // Header
  x.fillStyle = "#fff";
  x.font = "800 32px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("UNDIP  /  MAJOR QUEST", 78, 108);
  x.fillStyle = "#fde68a";
  x.font = "700 26px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(`HASIL QUEST · ${String(track).toUpperCase()}`, 78, 162);

  // Greeting & score
  x.fillStyle = "#fff";
  x.font = "700 46px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(`Hai, ${nickname}!`, 78, 290);
  x.fillStyle = "#D4AF37";
  x.font = "900 138px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(`${result.matchPercent}%`, 72, 462);
  x.fillStyle = "#e2e8f0";
  x.font = "800 25px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("TINGKAT KECOCOKAN", 82, 510);

  // Main parchment card
  x.fillStyle = "#fbf3dc";
  rounded(x, 56, 565, 968, 1110, 38);
  x.fill();
  x.strokeStyle = "#D4AF37";
  x.lineWidth = 5;
  rounded(x, 70, 579, 940, 1082, 30);
  x.stroke();

  let y = 656;
  x.fillStyle = "#1A5F7A";
  x.font = "800 26px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(result.top.faculty.toUpperCase(), 108, y);

  y += 78;
  x.fillStyle = "#002B5B";
  const tentativeFont = result.top.name.length > 36 ? 48 : result.top.name.length > 26 ? 54 : 62;
  const lineHeight = tentativeFont + 10;
  x.font = `900 ${tentativeFont}px 'Plus Jakarta Sans',system-ui,sans-serif`;
  const nameLines = wrap(x, result.top.name, 864).slice(0, 3);
  nameLines.forEach((line, i) => x.fillText(line, 108, y + i * lineHeight));
  y += (nameLines.length - 1) * lineHeight + 54;

  // Persona title badge
  x.fillStyle = "#002B5B";
  const personaText = `✦ ${result.top.personaTitle}`;
  x.font = "800 28px 'Plus Jakarta Sans',system-ui,sans-serif";
  const badgeW = Math.min(864, x.measureText(personaText).width + 44);
  rounded(x, 108, y - 36, badgeW, 54, 27);
  x.fill();
  x.fillStyle = "#D4AF37";
  x.fillText(personaText, 130, y + 1, Math.max(200, badgeW - 44));
  y += 62;

  // Reason
  x.fillStyle = "#3b3220";
  x.font = "500 25px 'Plus Jakarta Sans',system-ui,sans-serif";
  wrap(x, result.top.reasonTemplate, 864).slice(0, 4).forEach(line => {
    x.fillText(line, 108, y);
    y += 38;
  });

  // Top Traits bars
  y += 26;
  x.fillStyle = "#002B5B";
  x.font = "800 25px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("PROFIL MINAT TERATAS", 108, y);
  y += 34;

  const traitsToDraw = (result.traitProfile || []).slice(0, 3);
  for (const tr of traitsToDraw) {
    x.fillStyle = "#475569";
    x.font = "700 23px 'Plus Jakarta Sans',system-ui,sans-serif";
    x.fillText(`${tr.label}`, 108, y, 360);
    x.fillStyle = "#e2d5b0";
    rounded(x, 496, y - 19, 434, 22, 11);
    x.fill();
    x.fillStyle = tr.color || "#1A5F7A";
    rounded(x, 496, y - 19, Math.max(24, (tr.percent / 100) * 434), 22, 11);
    x.fill();
    y += 42;
  }

  // Courses & Careers
  y = Math.min(y + 24, 1460);
  x.fillStyle = "#002B5B";
  x.font = "800 25px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("MATA KULIAH KHAS", 108, y);
  y += 36;
  x.fillStyle = "#334155";
  x.font = "600 23px 'Plus Jakarta Sans',system-ui,sans-serif";
  wrap(x, result.top.keyCourses.join("  •  "), 864).slice(0, 2).forEach(line => {
    x.fillText(line, 108, y);
    y += 34;
  });

  y = Math.min(y + 24, 1570);
  x.fillStyle = "#002B5B";
  x.font = "800 25px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("PROSPEK KARIER", 108, y);
  y += 36;
  x.fillStyle = "#334155";
  x.font = "600 23px 'Plus Jakarta Sans',system-ui,sans-serif";
  wrap(x, result.top.careerPaths.join("  •  "), 864).slice(0, 2).forEach(line => {
    x.fillText(line, 108, y);
    y += 34;
  });

  // Footer
  x.fillStyle = "#D4AF37";
  x.font = "800 28px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText("LEVEL UP, DIPONEGORO MUDA!", 78, 1756);
  x.fillStyle = "#e2e8f0";
  x.font = "600 24px 'Plus Jakarta Sans',system-ui,sans-serif";
  x.fillText(window.location.host || "undip-major-quest", 78, 1812);

  return c;
}

export async function saveShareCard(result, nickname, track) {
  try {
    await document.fonts.ready;
  } catch (_) {}
  const c = drawShareCard(result, nickname, track);
  c.toBlob(blob => {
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

export async function shareResult(result, nickname, track) {
  try {
    await document.fonts.ready;
  } catch (_) {}
  const url = buildShareUrl(result, nickname, track);
  const text = `Aku dapet ${result.matchPercent}% cocok dengan ${result.top.name} (${result.top.personaTitle}) di UNDIP Major Quest! Kamu dapet jurusan apa? Cobain juga!`;

  if (navigator.share) {
    try {
      const blob = await new Promise(r => drawShareCard(result, nickname, track).toBlob(r, "image/png"));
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
