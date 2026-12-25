// Suara sintetis (WebAudio). Tidak memakai file audio, jadi ringan dan orisinal.
let AC = null, master = null, muted = false;
try { muted = localStorage.getItem('td_senyap') === '1'; } catch (e) { /* abaikan */ }

function ctx() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain();
      master.gain.value = muted ? 0 : 0.55;
      master.connect(AC.destination);
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}

const derau = new Map();   // derau dibuat sekali per durasi, bukan tiap tembakan
function noiseBuf(dur) {
  const c = ctx();
  if (derau.has(dur)) return derau.get(dur);
  const len = Math.floor(c.sampleRate * dur);
  const b = c.createBuffer(1, len, c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
  derau.set(dur, b);
  return b;
}

// osilator dengan envelope cepat dan sapuan nada
function tone({ type = 'sine', f0, f1 = f0, dur = 0.2, vol = 0.3, when = 0, filter, q = 1 }) {
  const c = ctx(); if (!c || muted) return;
  const t = c.currentTime + when;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node = o;
  if (filter) {
    const fl = c.createBiquadFilter();
    fl.type = filter.type || 'lowpass'; fl.frequency.value = filter.f; fl.Q.value = q;
    o.connect(fl); node = fl;
  }
  node.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

function noise({ dur = 0.2, vol = 0.3, when = 0, filter = 'bandpass', f = 1200, q = 1, sweep }) {
  const c = ctx(); if (!c || muted) return;
  const t = c.currentTime + when;
  const src = c.createBufferSource();
  src.buffer = noiseBuf(dur);
  const fl = c.createBiquadFilter();
  fl.type = filter; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (sweep) fl.frequency.exponentialRampToValueAtTime(sweep, t + dur);
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(fl).connect(g).connect(master);
  src.start(t); src.stop(t + dur + 0.05);
}

export const SFX = {
  // fanfare kemenangan: arpeggio cerah, akor tebal, drum, simbal, dan kilau
  victory() {
    const notes = [523, 659, 784, 1046, 784, 1046, 1318];
    notes.forEach((f, i) => {
      tone({ type: 'sawtooth', f0: f, f1: f, dur: 0.34, vol: 0.13, when: i * 0.11, filter: { f: 2400 } });
      tone({ type: 'triangle', f0: f * 2, f1: f * 2, dur: 0.3, vol: 0.06, when: i * 0.11 });
    });
    const chord = [523, 659, 784, 1046];
    chord.forEach(f => tone({ type: 'sawtooth', f0: f, f1: f * 1.003, dur: 2.2, vol: 0.09, when: 0.92, filter: { f: 1800 } }));
    chord.forEach(f => tone({ type: 'triangle', f0: f * 0.5, f1: f * 0.5, dur: 2.2, vol: 0.12, when: 0.92 }));
    [0, 0.92, 1.85].forEach(w => { tone({ type: 'sine', f0: 160, f1: 40, dur: 0.3, vol: 0.7, when: w }); });
    [0.92, 1.36, 1.85, 2.3].forEach(w => noise({ dur: 0.16, vol: 0.35, when: w, f: 1700, q: 0.8, filter: 'bandpass' }));
    noise({ dur: 1.8, vol: 0.22, when: 0.92, f: 7000, filter: 'highpass' });
    for (let i = 0; i < 12; i++) tone({ type: 'sine', f0: 1800 + i * 260, f1: 2600 + i * 260, dur: 0.09, vol: 0.05, when: 1.0 + i * 0.09 });
  },
  firework() {
    tone({ type: 'sine', f0: 260, f1: 1300, dur: 0.22, vol: 0.18 });
    noise({ dur: 0.5, vol: 0.5, f: 3200, q: 0.7, filter: 'highpass', when: 0.24 });
    noise({ dur: 0.9, vol: 0.4, f: 900, filter: 'lowpass', sweep: 120, when: 0.24 });
  },
  sparkle() {
    tone({ type: 'sine', f0: 1500, f1: 3600, dur: 0.35, vol: 0.09 });
  },
  // suara meletus balon: pop kecil yang renyah
  balloon() {
    tone({ type: 'sine', f0: 700, f1: 1800, dur: 0.05, vol: 0.4 });
    noise({ dur: 0.07, vol: 0.85, f: 3600, q: 0.6, filter: 'highpass' });
    tone({ type: 'sine', f0: 1100, f1: 220, dur: 0.18, vol: 0.4, when: 0.02 });
  },
  // balon meletus: letupan singkat + "plop" yang turun cepat
  pop() {
    noise({ dur: 0.09, vol: 0.9, f: 2400, q: 0.8, filter: 'highpass' });
    tone({ type: 'sine', f0: 900, f1: 140, dur: 0.16, vol: 0.5 });
    tone({ type: 'triangle', f0: 1800, f1: 600, dur: 0.06, vol: 0.2, when: 0.01 });
  },
  // balon kecil dengan nada lucu
  bubblePop() {
    tone({ type: 'sine', f0: 520, f1: 1400, dur: 0.07, vol: 0.35 });
    tone({ type: 'sine', f0: 1400, f1: 260, dur: 0.14, vol: 0.35, when: 0.06 });
  },
  // busur dilepas
  bow() {
    tone({ type: 'sawtooth', f0: 320, f1: 110, dur: 0.18, vol: 0.12, filter: { f: 1400 } });
    noise({ dur: 0.12, vol: 0.12, f: 3500, q: 0.6, sweep: 800 });
  },
  gun() {
    noise({ dur: 0.07, vol: 0.5, f: 1800, q: 0.7, filter: 'bandpass', sweep: 400 });
    tone({ type: 'square', f0: 220, f1: 60, dur: 0.07, vol: 0.18 });
  },
  shotgun() {
    noise({ dur: 0.16, vol: 0.7, f: 900, q: 0.5, sweep: 150 });
    tone({ type: 'sine', f0: 160, f1: 45, dur: 0.22, vol: 0.45 });
  },
  mortar() {
    tone({ type: 'sine', f0: 110, f1: 35, dur: 0.35, vol: 0.6 });
    noise({ dur: 0.3, vol: 0.4, f: 600, filter: 'lowpass', sweep: 120 });
  },
  whoosh() {
    noise({ dur: 0.3, vol: 0.18, f: 400, q: 0.4, sweep: 2200 });
  },
  zap() {
    tone({ type: 'square', f0: 1400, f1: 180, dur: 0.14, vol: 0.12, filter: { f: 2600 } });
    noise({ dur: 0.1, vol: 0.25, f: 3000, q: 2, sweep: 600 });
  },
  sniper() {
    noise({ dur: 0.12, vol: 0.6, f: 2000, q: 1, sweep: 300 });
    tone({ type: 'sine', f0: 240, f1: 50, dur: 0.25, vol: 0.4 });
  },
  frost() {
    tone({ type: 'triangle', f0: 1200, f1: 2000, dur: 0.18, vol: 0.2 });
    tone({ type: 'sine', f0: 1800, f1: 2400, dur: 0.22, vol: 0.12, when: 0.05 });
  },
  freeze() {
    tone({ type: 'triangle', f0: 1600, f1: 900, dur: 0.25, vol: 0.2 });
    noise({ dur: 0.15, vol: 0.18, f: 5000, filter: 'highpass' });
  },
  slime() {
    tone({ type: 'sine', f0: 300, f1: 90, dur: 0.22, vol: 0.35 });
    tone({ type: 'sine', f0: 420, f1: 180, dur: 0.12, vol: 0.2, when: 0.04 });
  },
  hit() {
    tone({ type: 'triangle', f0: 520, f1: 260, dur: 0.07, vol: 0.14 });
  },
  boom() {
    tone({ type: 'sine', f0: 120, f1: 30, dur: 0.55, vol: 0.9 });
    noise({ dur: 0.6, vol: 0.7, f: 900, filter: 'lowpass', sweep: 90 });
  },
  build() {
    tone({ type: 'triangle', f0: 440, f1: 660, dur: 0.12, vol: 0.25 });
    tone({ type: 'triangle', f0: 660, f1: 990, dur: 0.14, vol: 0.2, when: 0.08 });
  },
  upgrade() {
    [523, 659, 784, 1046].forEach((f, i) => tone({ type: 'triangle', f0: f, f1: f * 1.01, dur: 0.16, vol: 0.22, when: i * 0.07 }));
  },
  sell() {
    tone({ type: 'sine', f0: 980, f1: 1560, dur: 0.14, vol: 0.25 });
    tone({ type: 'sine', f0: 1560, f1: 1960, dur: 0.12, vol: 0.2, when: 0.08 });
  },
  coin() {
    tone({ type: 'square', f0: 988, f1: 988, dur: 0.07, vol: 0.12 });
    tone({ type: 'square', f0: 1319, f1: 1319, dur: 0.12, vol: 0.12, when: 0.07 });
  },
  click() {
    tone({ type: 'sine', f0: 700, f1: 500, dur: 0.05, vol: 0.18 });
  },
  deny() {
    tone({ type: 'square', f0: 180, f1: 120, dur: 0.12, vol: 0.12 });
  },
  wave() {
    [392, 523, 659].forEach((f, i) => tone({ type: 'sawtooth', f0: f, f1: f, dur: 0.22, vol: 0.12, when: i * 0.12, filter: { f: 1800 } }));
  },
  boss() {
    tone({ type: 'sawtooth', f0: 110, f1: 55, dur: 0.9, vol: 0.3, filter: { f: 500 } });
    tone({ type: 'sawtooth', f0: 116, f1: 58, dur: 0.9, vol: 0.2, filter: { f: 500 } });
  },
  leak() {
    tone({ type: 'sawtooth', f0: 330, f1: 90, dur: 0.5, vol: 0.25 });
  },
  win() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone({ type: 'triangle', f0: f, f1: f, dur: 0.22, vol: 0.22, when: i * 0.11 }));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone({ type: 'triangle', f0: f, f1: f * 0.98, dur: 0.35, vol: 0.22, when: i * 0.22 }));
  },
  tick() {
    tone({ type: 'sine', f0: 1200, f1: 1200, dur: 0.03, vol: 0.06 });
  }
};

export function play(name) {
  if (muted) return;
  const c = ctx();
  if (!c || c.state !== 'running') return;   // jangan menumpuk suara sebelum layar disentuh
  const f = SFX[name];
  if (f) { try { f(); } catch (e) { /* abaikan */ } }
}

export function setMuted(m) { muted = m; try { localStorage.setItem('td_senyap', m ? '1' : '0'); } catch (e) { /* abaikan */ } if (master) master.gain.value = m ? 0 : 0.55; }
export function isMuted() { return muted; }
export function unlock() { ctx(); }
// untuk musik latar (musik.js): konteks yang sama, ikut tombol suara
export function sambungan() { return AC && master ? { ac: AC, keluar: master } : null; }
// layar dikunci atau pindah aplikasi: semua suara berhenti, lanjut saat kembali
document.addEventListener('visibilitychange', () => { if (AC) { if (document.hidden) AC.suspend(); else AC.resume(); } });
