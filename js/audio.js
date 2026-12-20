const AudioFX = (() => {
  const KEY = "undip_quest_muted";
  let ctx;
  let muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (_) {}
  function tone(freq, delay=0, duration=.12, type="sine", gain=.045) {
    if (muted) return;
    try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if(ctx.state === "suspended") ctx.resume();
      const o=ctx.createOscillator(), g=ctx.createGain(), t=ctx.currentTime+delay;
      o.type=type;o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+duration+.02);
    } catch (_) {}
  }
  return { get muted(){return muted}, toggle(){muted=!muted;try{localStorage.setItem(KEY,muted?"1":"0")}catch(_){}return muted}, click(){tone(520,0,.07,"triangle",.025)}, gate(){[440,554,659,880].forEach((f,i)=>tone(f,i*.11,.24,"sine",.035))}, undo(){tone(620,0,.15,"sawtooth",.02);tone(420,.08,.16,"sawtooth",.015)}, fanfare(){[523,659,784,1046].forEach((f,i)=>tone(f,i*.13,.4,"triangle",.04))} };
})();
