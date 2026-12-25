// Penggubah musik latar: berjalan di Web Worker, jadi permainan tidak ikut tersendat saat lagu dibuat.
// Musik orisinal gamelan + orkestra aksi, seluruhnya sintesis (tanpa file audio). Dipanggil oleh musik.js.
const HZ = 32000;
const N = (s) => {   // 'D4' -> frekuensi
  const m = /^([A-G])(#|b)?(\d)$/.exec(s), n = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (n + (+m[3] + 1) * 12 - 69) / 12);
};
function acak(benih) { let s = benih; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------- alat musik: menulis langsung ke larik suara; lewat ujung lagu berarti kembali ke awal, jadi ulangannya mulus ----------
function orkes(L, R, W) {
  const n = L.length, rnd = acak(77);
  // o: daftar [bentuk, frekuensi, geser sen, frekuensi akhir, waktu luncur]; env(detik) = keras; s: saringan
  function suara(t, dur, o, env, vol, pan = 0, basah = 0, s = null) {
    const m = Math.floor(dur * HZ), i0 = Math.round(t * HZ), gl = Math.cos((pan + 1) * Math.PI / 4) * 1.2, gr = Math.sin((pan + 1) * Math.PI / 4) * 1.2;
    const v = o.map(([b, f, g = 0, f2 = 0, tl = 0]) => ({ b, f: f * Math.pow(2, g / 1200) / HZ, k: f2 ? Math.pow(f2 / f, 16 / (tl * HZ)) : 1, sampai: tl * HZ, p: rnd() }));
    let c1 = 0, c2 = 0, a1 = 0, a2 = 0, a3 = 0, kq = 1, e = 0, de = 0;
    for (let i = 0; i < m; i++) {
      if ((i & 15) === 0) {
        const td = i / HZ;
        const e2 = env(td + 16 / HZ); if (i === 0) e = env(0); de = (e2 - e) / 16;
        for (const q of v) if (q.k !== 1 && i < q.sampai) q.f *= q.k;
        if (s) { const g = Math.tan(Math.PI * Math.min(0.45, (typeof s.f === 'function' ? s.f(td) : s.f) / HZ)); kq = 1 / s.q; a1 = 1 / (1 + g * (g + kq)); a2 = g * a1; a3 = g * a2; }
      }
      let x = 0;
      for (const q of v) {
        if (q.b === 'desis') { x += rnd() * 2 - 1; continue; }
        const p = q.p; q.p += q.f; if (q.p >= 1) q.p -= 1;
        if (q.b === 'sinus') x += Math.sin(p * 6.283185307);
        else if (q.b === 'segitiga') x += 1 - 4 * Math.abs(p - 0.5);
        else {   // gergaji tanpa gerigi (polyBLEP)
          let y = 2 * p - 1;
          if (p < q.f) { const z = p / q.f; y -= z + z - z * z - 1; } else if (p > 1 - q.f) { const z = (p - 1) / q.f; y -= z * z + z + z + 1; }
          x += y;
        }
      }
      if (s) { const v3 = x - c2, v1 = a1 * c1 + a2 * v3, v2 = c2 + a2 * c1 + a3 * v3; c1 = 2 * v1 - c1; c2 = 2 * v2 - c2; x = s.t === 'rendah' ? v2 : s.t === 'pita' ? v1 * kq : x - kq * v1 - v2; }
      e += de; x *= e * vol;
      let j = i0 + i; while (j >= n) j -= n;
      L[j] += x * gl; R[j] += x * gr; W[j] += x * basah;
    }
  }
  const kempis = (naik, dur) => { const k = 7 / dur; return (t) => t < naik ? t / naik : Math.exp(-(t - naik) * k) * Math.min(1, Math.max(0, (dur - t) * 200)); };
  const tahan = (naik, dur, turun) => (t) => t < naik ? t / naik : t < dur - turun ? 1 : Math.max(0, (dur - t) / turun);
  return {
    bilah(t, f, vol = 0.2, pan = 0, dur = 1.6) { for (const [k, v, p] of [[1, 1, 1], [2.76, 0.32, 0.5], [5.4, 0.12, 0.22]]) suara(t, dur * p, [['sinus', f * k]], kempis(0.004, dur * p), vol * v, pan, 0.35); },
    gong(t, f, vol = 0.4) { for (const [k, v, p] of [[1, 1, 4], [1.006, 0.7, 4], [2.02, 0.4, 2.4], [2.97, 0.2, 1.4]]) suara(t, p, [['sinus', f * k]], kempis(0.02, p), vol * v, 0, 0.4); },
    bas(t, f, dur, vol = 0.3, buka = 500) {
      suara(t, dur, [['gergaji', f]], kempis(0.008, dur * 1.6), vol, 0, 0, { t: 'rendah', f: (d) => buka * 2.2 * Math.pow(0.27, d / dur), q: 1.3 });
      suara(t, dur, [['sinus', f]], kempis(0.008, dur * 1.6), vol);
    },
    gesek(t, daftar, dur, vol = 0.05, buka = 1300) { daftar.forEach((f, i) => suara(t, dur + 0.3, [['gergaji', f, -8], ['gergaji', f, 8]], tahan(Math.min(0.5, dur * 0.3), dur + 0.3, 0.6), vol, (i / Math.max(1, daftar.length - 1) - 0.5) * 1.1, 0.4, { t: 'rendah', f: buka, q: 0.7 })); },
    petik(t, f, vol = 0.09, pan = 0, buka = 2200) { suara(t, 0.17, [['gergaji', f, -5], ['gergaji', f, 6]], kempis(0.01, 0.26), vol, pan, 0.18, { t: 'rendah', f: buka, q: 0.9 }); },
    terompet(t, f, dur, vol = 0.11, pan = 0) {
      suara(t, dur, [['gergaji', f, -6], ['gergaji', f, 5], ['gergaji', f / 2]], tahan(0.04, dur, Math.min(0.12, dur * 0.4)), vol, pan, 0.35,
        { t: 'rendah', f: (d) => d < 0.07 ? 500 + d / 0.07 * 1800 : 2300 - 1200 * (d - 0.07) / dur, q: 1 });
    },
    paduan(t, daftar, dur, vol = 0.1) { daftar.forEach((f, i) => { for (const [ff, q, v] of [[720, 5, 1], [1150, 7, 0.8], [2700, 9, 0.35]]) suara(t, dur + 0.2, [['gergaji', f, i * 5 - 6], ['gergaji', f, 7 - i * 4]], tahan(0.18, dur + 0.2, 0.4), vol * v, (i % 2 ? 1 : -1) * 0.4, 0.6, { t: 'pita', f: ff, q }); }); },
    taiko(t, vol = 0.7, f = 92, pan = 0) {
      suara(t, 0.42, [['sinus', f * 1.7, 0, f * 0.55, 0.22]], kempis(0.004, 0.5), vol, pan, 0.25);
      suara(t, 0.07, [['desis']], kempis(0.002, 0.07), vol * 0.35, pan, 0.1, { t: 'rendah', f: 1100, q: 0.8 });
    },
    snar(t, vol = 0.22) { suara(t, 0.15, [['desis']], kempis(0.002, 0.15), vol, 0.1, 0.2, { t: 'pita', f: 1900, q: 0.7 }); suara(t, 0.09, [['segitiga', 190]], kempis(0.002, 0.09), vol * 0.7, 0.1); },
    kecrek(t, vol = 0.05, pan = 0.35) { suara(t, 0.045, [['desis']], kempis(0.002, 0.045), vol, pan, 0, { t: 'tinggi', f: 7000, q: 0.7 }); },
    simbal(t, vol = 0.12) { suara(t, 1.4, [['desis']], kempis(0.004, 1.4), vol, -0.2, 0.3, { t: 'tinggi', f: 5200, q: 0.7 }); },
    naik(t, dur, vol = 0.1) { suara(t, dur, [['desis']], (d) => Math.pow(d / dur, 2.2) * Math.min(1, (dur - d) * 30), vol, 0, 0.3, { t: 'pita', f: (d) => 300 * Math.pow(16, d / dur), q: 1.4 }); }
  };
}
// gema ruangan: delapan pantulan berulang + peredam, dijalankan dua putaran supaya ekornya tersambung ke awal
function gema(W, L, R) {
  const n = W.length, sisi = [[1117, 1301, 1499, 1693], [1153, 1361, 1549, 1747]], saring = [[241, 83], [263, 97]];
  [L, R].forEach((O, s) => {
    const cb = sisi[s].map(d => ({ b: new Float32Array(d), i: 0, l: 0 })), ap = saring[s].map(d => ({ b: new Float32Array(d), i: 0 }));
    for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
      let y = 0; const x = W[i];
      for (const c of cb) { const o = c.b[c.i]; c.l = o * 0.72 + c.l * 0.28; c.b[c.i] = x + c.l * 0.83; if (++c.i === c.b.length) c.i = 0; y += o; }
      y *= 0.25;
      for (const a of ap) { const o = a.b[a.i], v = y + o * 0.5; a.b[a.i] = v; y = o - v * 0.5; if (++a.i === a.b.length) a.i = 0; }
      if (k) O[i] += y * 0.8;
    }
  });
}

// ---------- lagu: { bpm, birama, tulis(alat, waktu, ketuk) } ----------
// waktu(birama, langkah16) = detik
const AKOR = {
  Dm: ['D3', 'A3', 'D4', 'F4'], Bb: ['Bb2', 'F3', 'Bb3', 'D4'], F: ['F3', 'C4', 'F4', 'A4'], C: ['C3', 'G3', 'C4', 'E4'],
  Gm: ['G2', 'D3', 'G3', 'Bb3'], A: ['A2', 'E3', 'A3', 'C#4'], Eb: ['Eb3', 'Bb3', 'Eb4', 'G4']
};
const akar = (a, okt) => N(AKOR[a][0].replace(/\d/, okt));

const LAGU = {
  // membangun menara dan menu: hangat, tenang, sedikit petualangan
  tenang: { bpm: 92, birama: 8, rms: 0.075, tulis(o, w) {
    const pr = ['Dm', 'Bb', 'F', 'C', 'Dm', 'Gm', 'Bb', 'A'];
    const lagu = [['A4', 0, 'D5', 6, 'F5', 10], ['E5', 0, 'D5', 4, 'Bb4', 10], ['A4', 0, 'C5', 6, 'F5', 8, 'G5', 12], ['E5', 0, 'C5', 8], ['D5', 0, 'F5', 4, 'A5', 8, 'G5', 14], ['F5', 0, 'D5', 6, 'Bb4', 10], ['D5', 0, 'F5', 6, 'E5', 10], ['C#5', 0, 'E5', 6, 'A4', 12]];
    pr.forEach((a, b) => {
      const nd = AKOR[a].map(N), s = 60 / 92;
      o.gesek(w(b, 0), nd, s * 4, 0.024, 900);
      o.bas(w(b, 0), akar(a, 2), 1.6, 0.17, 260); o.bas(w(b, 10), akar(a, 2), 0.7, 0.11, 260);
      [0, 2, 3, 1, 2, 3, 2, 1].forEach((k, i) => o.bilah(w(b, i * 2), nd[k] * 2, 0.045, i % 2 ? 0.5 : -0.5, 0.9));
      for (let i = 0; i < lagu[b].length; i += 2) o.bilah(w(b, lagu[b][i + 1]), N(lagu[b][i]), 0.15, 0.1, 2);
      o.taiko(w(b, 0), 0.2, 70); if (b % 2) o.taiko(w(b, 14), 0.1, 95, 0.3);
      for (const i of [4, 12]) o.kecrek(w(b, i), 0.018);
      if (b % 4 === 0) o.gong(w(b, 0), N('D2'), 0.2);
    });
  } },
  // gelombang berjalan: derap genderang, gesek cepat, terompet pahlawan
  perang: { bpm: 128, birama: 16, rms: 0.1, tulis(o, w) {
    const pr = ['Dm', 'Dm', 'Bb', 'C', 'Dm', 'Dm', 'Bb', 'A', 'F', 'C', 'Gm', 'Dm', 'Bb', 'F', 'Gm', 'A'];
    const tema = { 0: ['D4', 0, 4, 'F4', 4, 2, 'A4', 6, 6, 'G4', 12, 4], 1: ['A4', 0, 10, 'F4', 12, 2, 'G4', 14, 2], 2: ['F4', 0, 6, 'D4', 6, 6, 'F4', 12, 4], 3: ['G4', 0, 8, 'E4', 8, 8], 4: ['D4', 0, 4, 'F4', 4, 2, 'A4', 6, 6, 'C5', 12, 4], 5: ['D5', 0, 12, 'C5', 12, 4], 6: ['Bb4', 0, 6, 'A4', 6, 4, 'F4', 10, 6], 7: ['E4', 0, 6, 'A4', 6, 10] };
    const jawab = { 8: ['A5', 0, 'C6', 6, 'A5', 12], 9: ['G5', 0, 'E5', 6, 'G5', 10], 10: ['Bb5', 0, 'A5', 4, 'G5', 8, 'D5', 12], 11: ['F5', 0, 'A5', 6, 'D5', 10], 12: ['F5', 0, 'Bb5', 6, 'D6', 10], 13: ['C6', 0, 'A5', 6, 'F5', 12], 14: ['G5', 0, 'Bb5', 4, 'D6', 8, 'Bb5', 12], 15: ['A5', 0, 'C#6', 8, 'E6', 12] };
    pr.forEach((a, b) => {
      const nd = AKOR[a].map(N), B = b >= 8;
      [0, 2, 1, 2, 3, 2, 1, 2, 0, 2, 1, 2, 3, 2, 3, 2].forEach((k, i) => o.petik(w(b, i), nd[k], i % 4 ? 0.04 : 0.065, i % 2 ? 0.45 : -0.45));
      for (const i of [0, 3, 6, 8, 11, 14]) o.bas(w(b, i), akar(a, 2) / (akar(a, 2) > 85 ? 2 : 1), 0.26, 0.24, 420);
      for (const [i, v] of [[0, 0.5], [3, 0.24], [6, 0.34], [10, 0.42], [14, 0.24]]) o.taiko(w(b, i), v, i % 4 ? 105 : 84, i % 4 ? 0.3 : -0.1);
      for (const i of [4, 12]) o.snar(w(b, i), 0.13);
      for (let i = 0; i < 16; i += 2) o.kecrek(w(b, i), i % 4 ? 0.035 : 0.02);
      if (tema[b]) for (let i = 0; i < tema[b].length; i += 3) o.terompet(w(b, tema[b][i + 1]), N(tema[b][i]), tema[b][i + 2] * 60 / 128 / 4 * 0.95, 0.075, -0.15);
      if (jawab[b]) for (let i = 0; i < jawab[b].length; i += 2) o.bilah(w(b, jawab[b][i + 1]), N(jawab[b][i]), 0.13, 0.15, 1.3);
      if (B) o.gesek(w(b, 0), nd.slice(1).map(f => f * 2), 60 / 128 * 4, 0.018, 2200);
      if (b % 8 === 0) { o.simbal(w(b, 0)); o.gong(w(b, 0), N('D2'), 0.25); }
      if (b % 8 === 7) for (let i = 8; i < 16; i++) o.taiko(w(b, i), 0.16 + (i - 8) * 0.035, 100 + i * 4, i % 2 ? 0.4 : -0.4);
    });
  } },
  // boss: lebih cepat, nada rendah menekan, paduan suara, genderang rapat
  boss: { bpm: 146, birama: 12, rms: 0.115, tulis(o, w) {
    const pr = ['Dm', 'Dm', 'Eb', 'Dm', 'Dm', 'Dm', 'Eb', 'A', 'Gm', 'Eb', 'Bb', 'A'];
    const s4 = 60 / 146;
    pr.forEach((a, b) => {
      const nd = AKOR[a].map(N), r = akar(a, 1) < 45 ? akar(a, 1) : akar(a, 1);
      [0, 0, 12, 0, 0, 1, 0, 0, 12, 0, 0, 1, 0, 3, 1, 0].forEach((k, i) => o.bas(w(b, i), r * 2 * Math.pow(2, k / 12), 0.12, i % 4 ? 0.14 : 0.22, 560));
      [2, 3, 2, 1].forEach((k, i) => { for (let j = 0; j < 4; j++) o.petik(w(b, i * 4 + j), nd[k] * (j === 3 ? 1.0595 : 1), 0.05, i % 2 ? 0.5 : -0.5, 2700); });
      o.paduan(w(b, 0), [nd[2], nd[3], nd[1] * 2], s4 * 4, 0.085);
      for (const [i, v] of [[0, 0.6], [2, 0.25], [4, 0.4], [6, 0.3], [7, 0.2], [8, 0.55], [10, 0.28], [12, 0.45], [14, 0.32], [15, 0.24]]) o.taiko(w(b, i), v, i % 8 ? 96 : 72, i % 4 ? 0.35 : -0.15);
      for (const i of [4, 12]) o.snar(w(b, i), 0.16);
      for (let i = 0; i < 16; i++) o.kecrek(w(b, i), i % 4 === 2 ? 0.045 : 0.018);
      // sengatan terompet dengan jarak setengah nada, terasa mengancam
      const st = b % 4 === 3 ? [['A3', 0, 3], ['Bb3', 4, 3], ['A3', 8, 7]] : [['D3', 0, 2], ['D3', 3, 2], ['Eb3', 6, 5], ['D3', 12, 4]];
      for (const [n, i, l] of st) { o.terompet(w(b, i), N(n), l * s4 / 4, 0.1, -0.2); o.terompet(w(b, i), N(n) * 1.5, l * s4 / 4, 0.05, 0.25); }
      if (b % 4 === 0) { o.gong(w(b, 0), N('D2') * 0.75, 0.38); o.simbal(w(b, 0), 0.13); }
      if (b % 4 === 3) o.naik(w(b, 0), s4 * 4, 0.07);
    });
  } }
};


function gubah(nama) {
  const G = LAGU[nama], ketuk = 60 / G.bpm / 4, n = Math.round(G.birama * 16 * ketuk * HZ);
  const L = new Float32Array(n), R = new Float32Array(n), W = new Float32Array(n);
  G.tulis(orkes(L, R, W), (b, i) => (b * 16 + i) * ketuk);
  gema(W, L, R);
  // bas dikurangi: speaker HP tidak bisa membunyikannya dan nada lain jadi tenggelam (dua putaran supaya sambungan tetap mulus)
  for (const b of [L, R]) { let r = 0; const a = 1 - Math.exp(-2 * Math.PI * 190 / HZ); for (let i = 0; i < n; i++) r += a * (b[i] - r); for (let i = 0; i < n; i++) { r += a * (b[i] - r); b[i] -= r * 0.68; } }
  let jml = 0;
  for (let i = 0; i < n; i++) jml += L[i] * L[i] + R[i] * R[i];
  // samakan kerasnya, puncak dilunakkan supaya tidak pecah
  const k = G.rms / Math.sqrt(jml / n / 2);
  for (const b of [L, R]) for (let i = 0; i < n; i++) b[i] = Math.tanh(b[i] * k * 1.2) / 1.2;
  return { L, R };
}
self.onmessage = (e) => { const { L, R } = gubah(e.data); self.postMessage({ nama: e.data, hz: HZ, L, R }, [L.buffer, R.buffer]); };
