const KEY = "undip_quest_muted";

let ctx;
let muted = false;
try {
  muted = localStorage.getItem(KEY) === "1";
} catch (_) {}

function tone(freq, delay = 0, duration = 0.12, type = "sine", gain = 0.045) {
  if (muted) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const t = ctx.currentTime + delay;
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(t);
    o.stop(t + duration + 0.02);
  } catch (_) {}
}

export const AudioFX = {
  get muted() {
    return muted;
  },
  toggle() {
    muted = !muted;
    try {
      localStorage.setItem(KEY, muted ? "1" : "0");
    } catch (_) {}
    return muted;
  },
  click() {
    tone(520, 0, 0.07, "triangle", 0.025);
  },
  gate() {
    [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.1, 0.24, "sine", 0.035));
  },
  undo() {
    tone(620, 0, 0.12, "triangle", 0.02);
    tone(420, 0.07, 0.14, "triangle", 0.015);
  },
  fanfare() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.38, "triangle", 0.04));
  }
};
