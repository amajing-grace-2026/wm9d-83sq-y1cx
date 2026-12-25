// Model 3D setiap tower dan setiap skin. Tiap skin = tokoh + senjata + alas sendiri.
import { THREE, B, P, grup, gerak, gabung, motif, figur, raih, rambut, poni, jubah, rok, bintang5, alas } from './figur.js';
import { TOWERS } from './data.js';
import { getSkin } from './skins.js';

const PI = Math.PI, HP = PI / 2;
const EMAS = '#f5c451', BAJA = '#c3ccd8', GELAP = '#5a6272', TEMBAGA = '#d98a55';

/* =============================== tokoh =============================== */
// Setiap fungsi: (body, putar, lvl, v) -> figur. 'v' = varian.
const TOKOH = {
  // pemanah hutan: topi flanel berbulu, tunik hijau, rambut cokelat
  robin(b, putar, lvl) {
    const f = figur(b, { putar, wajah: { iris: '#3d7a35', brow: '#6b3d1c', pipi: 'rgba(255,130,110,.5)' }, baju: '#4f9a3f', lengan: '#e9dcb8', celana: '#8a6238', sepatu: '#6b3f1f', sabuk: '#6b3f1f', manset: '#7a4b24' });
    rambut(f.head, '#8a4b22'); poni(f.head, '#8a4b22', 5, 0.8);
    P(f.head, B.putar([[0.02, 0.5], [0.16, 0.44], [0.27, 0.3], [0.31, 0.17], [0.47, 0.13], [0.46, 0.1], [0.3, 0.13]].reverse()), 'kain', '#3c7f33', [0, 0.02, -0.02], [-0.12, 0, 0.06], [0.95, 1, 1.18]);
    P(f.head, B.cincin(0.305, 0.022), 'kain', '#6b3f1f', [0, 0.19, -0.02], [HP - 0.12, 0, 0], [0.95, 1.12, 1]);
    P(f.head, B.helai([[0.27, 0.18, 0], [0.36, 0.42, -0.14], [0.3, 0.6, -0.38]], 0.055), 'kain', '#e8413b', [0, 0, 0], [0, 0, 0]);
    rok(f.g, '#4f9a3f', { bawah: 0.27, y0: 0.64 });
    tabungPanah(f.g, '#7a4b24', '#ffffff');
    return f;
  },
  // tentara: loreng, helm berjaring, kacamata debu, rompi berkantong, ransel radio
  tentara(b, putar, lvl, v = 'hutan') {
    const L = { hutan: ['#6b7340', '#3f4a28', '#a08a55', '#2a2f1e'], gurun: ['#d8bd88', '#b08d55', '#efdcb0', '#8a6a3f'], salju: ['#f4f8fb', '#c3d0da', '#dfe8ee', '#9fb0bd'] }[v];
    const kn = motif('camo', ...L), rompi = v === 'hutan' ? '#4a5232' : v === 'gurun' ? '#a98a57' : '#e3eaef', tas = v === 'hutan' ? '#59613a' : v === 'gurun' ? '#b8965f' : '#cfd9e0';
    const f = figur(b, { putar, kulit: '#d99e6c', wajah: { iris: '#4a3018', brow: '#2c1c10', marah: 1, sipit: 1, mulut: 'datar', loreng: v === 'salju' ? null : [L[1], L[3]], tanpaAlis: 0 }, baju: kn, celana: kn, sepatu: '#2c2620', tangan: '#39372c', sabuk: '#39372c', gesper: '#8d8f86' });
    // rompi dan kantong magazin
    P(f.g, B.putar([[0.215, 0.88], [0.225, 1.0], [0.25, 1.14], [0.22, 1.24]]), 'kain', rompi, [0, 0, 0], [0, 0, 0], [1, 1, 0.86]);
    for (const x of [-0.12, 0, 0.12]) P(f.g, B.balok(0.1, 0.13, 0.07, 0.015), 'kain', tas, [x, 0.95, 0.2]);
    P(f.g, B.balok(0.08, 0.1, 0.05), 'kain', '#2f3326', [-0.13, 1.13, 0.19]);
    P(f.g, B.tabung(0.008, 0.008, 0.16, 5), 'kain', '#20231b', [-0.155, 1.23, 0.19]);
    // helm
    const h = grup(f.head, [0, 0.03, -0.01], [-0.1, 0, 0]);
    P(h, B.putar([[0.4, 0.02], [0.375, 0.06], [0.37, 0.16], [0.31, 0.29], [0.18, 0.375], [0, 0.4]]), kn, null, [0, 0, 0], [0, 0, 0], [0.96, 1, 1.02], [4, 2]);
    P(h, B.cincin(0.388, 0.018), 'kain', rompi, [0, 0.03, 0], [HP, 0, 0], [0.96, 1.02, 1]);
    P(h, B.cincin(0.372, 0.02), 'kain', '#2d2f26', [0, 0.15, 0], [HP, 0, 0], [0.98, 1.02, 1]);
    for (const s of [-1, 1]) { P(h, B.balok(0.2, 0.13, 0.08, 0.035), 'kain', '#23251f', [s * 0.105, 0.2, 0.33], [-0.35, s * 0.28, 0]); P(h, B.balok(0.15, 0.085, 0.03, 0.02), 'kilap', v === 'gurun' ? '#ff9d3c' : '#59c8e8', [s * 0.11, 0.205, 0.372], [-0.35, s * 0.28, 0]); }
    for (const s of [-1, 1]) P(f.head, B.tali([[s * 0.33, 0.05, 0.05], [s * 0.3, -0.16, 0.1], [0, -0.32, 0.12]], 0.013), 'kain', '#2d2f26');
    // ransel dan antena radio
    P(f.g, B.balok(0.36, 0.42, 0.2, 0.05), 'kain', tas, [0, 1.06, -0.27]);
    P(f.g, B.kapsul(0.075, 0.28), kn, null, [0, 1.32, -0.27], [0, 0, HP]);
    for (const s of [-1, 1]) P(f.g, B.balok(0.1, 0.16, 0.08), 'kain', rompi, [s * 0.18, 0.96, -0.34]);
    P(f.g, B.tabung(0.008, 0.012, 0.75, 5), 'kain', '#22241e', [0.17, 1.6, -0.3], [-0.12, 0, -0.1]);
    if (lvl >= 2) P(f.g, B.kapsul(0.06, 0.26), 'kain', '#7b5b3a', [0, 0.82, -0.3], [0, 0, HP]);
    return f;
  },
  // badut sirkus: bedak putih, rambut keriting samping, baju wajik, kerah bergelombang
  badut(b, putar, lvl, v = 0) {
    const W = [
      { rb: '#ff7a1a', a: ['#e8304c', '#ffd23f', '#2f8fff'], topi: 'tinggi', mata: '#2aa7ff', kr: '#ffffff' },
      { rb: '#35c94a', a: ['#7a3cf0', '#ffe04a', '#ff5fae'], topi: 'kerucut', mata: '#a44cff', kr: '#ffe04a' },
      { rb: '#ff4f9a', a: ['#1fb6a6', '#ffffff', '#ff8a2a'], topi: 'bowler', mata: '#ff8a2a', kr: '#ffffff' },
      { rb: '#3a8bff', a: ['#ff5fae', '#ffffff', '#5ad8ff'], topi: 'kerucut', mata: '#ff5fae', kr: '#5ad8ff' }
    ][v];
    const bj = motif('wajik', W.a[0], W.a[1], W.a[2]);
    const f = figur(b, { putar, kulit: '#fff4ea', tanpaHidung: 1, wajah: { dasar: 'badut', warna: W.mata, iris: '#2b2b3a', mulut: 'gigi', brow: '#1f1f2a', alis: 6 }, baju: bj, celana: bj, lengan: motif('belang', W.a[0], W.a[1]), sepatu: W.a[0], tangan: '#ffffff', besar: 1.45, manset: W.kr });
    P(f.head, B.bola(0.085), 'kilap', '#ff2436', [0, -0.04, 0.34]);
    P(f.head, B.kubah(0.325, 1.2), 'kain', '#fff4ea', [0, 0.01, 0]);
    // gumpalan rambut keriting di kiri dan kanan
    for (const s of [-1, 1]) for (const [x, y, z, r] of [[0.36, 0.1, -0.02, 0.15], [0.42, -0.03, -0.06, 0.13], [0.33, 0.2, -0.08, 0.12], [0.3, 0.02, -0.18, 0.15], [0.4, 0.1, -0.14, 0.12], [0.35, -0.1, 0.02, 0.1]]) P(f.head, B.bola(r, 9, 7), 'kain', W.rb, [s * x, y, z]);
    for (const [x, y, z] of [[0.1, 0.05, -0.31], [-0.1, 0.05, -0.31], [0, -0.08, -0.3], [0, 0.17, -0.27]]) P(f.head, B.bola(0.13, 9, 7), 'kain', W.rb, [x, y, z]);
    const t = grup(f.head, [0.08, 0.27, 0.02], [0, 0, -0.24]);
    if (W.topi === 'tinggi') {
      P(t, B.tabung(0.22, 0.22, 0.025, 24), 'kain', '#2b2440'); P(t, B.tabung(0.16, 0.135, 0.26, 20), 'kain', '#2b2440', [0, 0.14, 0]);
      P(t, B.tabung(0.142, 0.14, 0.06, 20), 'kain', '#e8304c', [0, 0.05, 0]); P(t, B.tali([[0.08, 0.06, 0.1], [0.1, 0.3, 0.12], [0.12, 0.38, 0.12]], 0.008), 'kain', '#3f9a3a');
      bunga(t, [0.12, 0.4, 0.13], '#ffd23f', '#ff5fae', 0.07);
    } else if (W.topi === 'kerucut') {
      P(t, B.kerucut(0.19, 0.5, 20), motif('belang', W.a[1], W.a[2]), null, [0, 0.22, 0], [0, 0, 0], 1, [1, 1]);
      for (const y of [0.06, 0.24]) P(t, B.bola(0.05, 10, 8), 'kain', W.a[0], [0, y, 0.18 - y * 0.32]);
      P(t, B.bola(0.075, 10, 8), 'kain', W.kr, [0, 0.49, 0]);
    } else {
      P(t, B.putar([[0.25, 0.01], [0.27, 0.035], [0.18, 0.02], [0.18, 0.12], [0.12, 0.2], [0, 0.22]]), 'kain', '#ff8a2a'); P(t, B.tabung(0.186, 0.186, 0.05, 20), 'kain', '#1fb6a6', [0, 0.06, 0]);
      bunga(t, [0.13, 0.1, 0.15], '#ffffff', '#ffd23f', 0.07);
    }
    kerah(f.g, W.kr, W.a[0]);
    for (const y of [1.08, 0.93]) P(f.g, B.bola(0.045, 10, 8), 'kain', W.kr, [0, y, 0.19]);
    if (lvl >= 2) for (const s of [-1, 1]) P(f.g, B.lempeng([[0, 0], [0.17, 0.1], [0.17, -0.1]], 0.05), 'kain', W.a[1], [0, 1.22, 0.27], [0, 0, s > 0 ? 0 : PI]);
    return f;
  },
  // pendekar sakura: hakama merah, kuncir panjang merah muda, pita
  sakura(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#ffdcc4', tanpaHidung: 1, wajah: { mata: 'anime', iris: '#ff6fa8', gelap: '#7a1f4a', terang: '#ffd3e4', brow: '#b0527c', alis: 5, pipi: 'rgba(255,110,130,.6)' }, baju: '#fffaf4', celana: '#c3283f', sepatu: '#8a3a2a', sabuk: '#7a1f3a', lengan: '#fffaf4', manset: '#ff8fb8' });
    const R = '#ff9cc4';
    rambut(f.head, R, { turun: 1.95 }); poni(f.head, R, 6, 1.15);
    for (const s of [-1, 1]) P(f.head, B.helai([[s * 0.29, 0.14, 0.12], [s * 0.36, -0.08, 0.16], [s * 0.3, -0.36, 0.17]], 0.06), 'kain', R);
    P(f.head, B.helai([[0, 0.28, -0.24], [0, 0.46, -0.46], [0.05, 0.08, -0.66], [-0.05, -0.36, -0.6], [0.1, -0.72, -0.74]], 0.15, 0.03, 14, 9), 'kain', R);
    P(f.head, B.helai([[0, 0.28, -0.24], [0.1, 0.4, -0.4], [0.2, 0.0, -0.54], [0.14, -0.4, -0.62]], 0.09), 'kain', '#ffb9d6');
    pita(f.head, [0, 0.34, -0.29], '#e02f4f', 0.24, [0.4, 0, 0]);
    bunga(f.head, [0.26, 0.2, 0.17], '#ffffff', '#ffd23f', 0.075);
    // kerah kimono bersilang dan rok hakama
    for (const s of [-1, 1]) P(f.g, B.balok(0.05, 0.34, 0.03), 'kain', '#c3283f', [s * 0.06, 1.12, 0.185], [0, 0, s * 0.42]);
    rok(f.g, '#c3283f', { bawah: 0.36, y0: 0.5, lipit: 14 });
    pita(f.g, [0, 0.9, 0.19], '#7a1f3a', 0.14);
    // lengan kimono lebar
    for (const s of ['L', 'R']) P(f.lengan[s].el, B.tabung(0.07, 0.15, 0.2, 14, true), motif('bintik', '#fffaf4', '#ffc1d9'), null, [0, -0.1, 0], [0, 0, 0], 1, [2, 1]);
    return f;
  },
  // idola siber: bob ungu, headphone telinga kucing menyala, jaket kebesaran
  siber(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#ffd9c0', tanpaHidung: 1, wajah: { mata: 'anime', iris: '#b05cff', gelap: '#2c0f5e', terang: '#7ff5ff', brow: '#4a2480', alis: 5, mulut: 'tawa', pipi: 'rgba(255,110,150,.55)' }, baju: '#22243c', lengan: '#ffcf33', celana: '#2c2f4a', sepatu: '#f4f6ff', tangan: '#2c2f4a', manset: '#22243c' });
    const R = '#7b3fe0';
    rambut(f.head, R, { turun: 2.05, r: 0.35 }); poni(f.head, R, 6, 0.95);
    for (const s of [-1, 1]) { P(f.head, B.helai([[s * 0.3, 0.16, 0.08], [s * 0.41, -0.08, 0.1], [s * 0.29, -0.3, 0.2]], 0.09), 'kain', R); P(f.head, B.helai([[s * 0.27, 0.2, 0.18], [s * 0.35, 0.02, 0.21], [s * 0.3, -0.24, 0.25]], 0.05), 'kain', '#38e8ff'); }
    for (const x of [-0.2, 0, 0.2]) P(f.head, B.helai([[x, 0.1, -0.28], [x * 1.2, -0.15, -0.37], [x * 0.9, -0.34, -0.26]], 0.12), 'kain', R);
    // headphone telinga kucing
    P(f.head, B.cincin(0.375, 0.028, PI), 'kilap', '#f4f6ff', [0, 0.02, 0]);
    for (const s of [-1, 1]) {
      P(f.head, B.tabung(0.125, 0.125, 0.09, 22), 'kilap', '#f4f6ff', [s * 0.38, -0.01, 0], [0, 0, HP]);
      P(f.head, B.cincin(0.09, 0.02), 'nyala', '#38e8ff', [s * 0.428, -0.01, 0], [0, HP, 0]);
      P(f.head, B.lempeng([[-0.11, 0], [0.11, 0], [s * 0.05, 0.24]], 0.07), 'kilap', '#f4f6ff', [s * 0.21, 0.31, 0], [0, 0, -s * 0.38]);
      P(f.head, B.lempeng([[-0.06, 0], [0.06, 0], [s * 0.03, 0.14]], 0.08), 'nyala', '#ff5fd0', [s * 0.215, 0.335, 0], [0, 0, -s * 0.38]);
    }
    P(f.head, B.tali([[-0.38, -0.05, 0.05], [-0.34, -0.2, 0.22], [-0.15, -0.21, 0.32]], 0.013), 'kilap', '#f4f6ff'); P(f.head, B.bola(0.03, 8, 6), 'nyala', '#38e8ff', [-0.14, -0.21, 0.325]);
    // jaket kuning dengan garis menyala, rok hitam
    P(f.g, B.putar([[0.26, 0.86], [0.285, 0.93], [0.27, 1.1], [0.23, 1.25]], 24), 'kain', '#ffcf33', [0, 0, -0.02], [0, 0, 0], [1, 1, 0.86]);
    P(f.g, B.balok(0.17, 0.42, 0.05), 'kain', '#22243c', [0, 1.05, 0.21]); P(f.g, B.balok(0.02, 0.36, 0.02), 'nyala', '#38e8ff', [0.1, 1.06, 0.232]); P(f.g, B.balok(0.02, 0.36, 0.02), 'nyala', '#38e8ff', [-0.1, 1.06, 0.232]);
    P(f.g, B.cincin(0.2, 0.06), 'kain', '#22243c', [0, 1.27, -0.02], [HP, 0, 0], [1.1, 0.95, 1]);
    P(f.g, B.lempeng(bintang5(0.12), 0.03), 'nyala', '#ff5fd0', [0, 1.07, -0.26]);
    rok(f.g, '#2c2f4a', { bawah: 0.31, y0: 0.62, lipit: 10 });
    for (const s of [-1, 1]) P(f.g, B.cincin(0.1, 0.014), 'nyala', '#38e8ff', [s * 0.128, 0.5, 0], [HP, 0, 0]);
    return f;
  },
  // kapten petualang: rambut api jabrik, kacamata penerbang, syal panjang
  petualang(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#ffd0a6', tanpaHidung: 1, wajah: { mata: 'anime', iris: '#28b46a', gelap: '#0f4a35', terang: '#b8ffcf', brow: '#a3260f', alis: 8, marah: 1, mulut: 'tawa' }, baju: '#f6f2e8', lengan: '#ffd0a6', celana: motif('kotak', '#2e4a7a', '#243a60', '#4c74b5'), sepatu: '#8a4a22', tangan: '#5a3520', sabuk: '#5a3520' });
    const R = '#ff5a1f', K = '#ff8f2e';
    rambut(f.head, R, { turun: 1.8 });
    // jabrik besar ke atas dan belakang
    for (const [x, y, z, r, c] of [[0, 0.72, 0.02, 0.13, R], [-0.3, 0.6, 0.02, 0.12, R], [0.3, 0.6, 0.02, 0.12, R], [-0.5, 0.34, -0.08, 0.12, K], [0.5, 0.34, -0.08, 0.12, K], [-0.17, 0.68, -0.2, 0.12, K], [0.17, 0.68, -0.2, 0.12, K], [0, 0.52, -0.46, 0.13, R], [-0.34, 0.34, -0.42, 0.13, R], [0.34, 0.34, -0.42, 0.13, R], [0, 0.18, -0.56, 0.13, K], [-0.36, 0.02, -0.38, 0.11, K], [0.36, 0.02, -0.38, 0.11, K]]) {
      const n = Math.hypot(x, y, z); P(f.head, B.helai([[x / n * 0.2, y / n * 0.2, z / n * 0.2], [x * 0.62, y * 0.72, z * 0.62], [x, y, z]], r * 1.25, 0.02), 'kain', c);
    }
    for (const x of [-0.2, -0.04, 0.13, 0.26]) P(f.head, B.helai([[x * 0.5, 0.33, 0.12], [x, 0.32, 0.3], [x * 1.25, 0.12, 0.33]], 0.075), 'kain', R);
    // kacamata penerbang di dahi
    P(f.head, B.cincin(0.335, 0.026), 'kain', '#4a2c18', [0, 0.17, 0], [HP - 0.22, 0, 0]);
    for (const s of [-1, 1]) { P(f.head, B.tabung(0.095, 0.095, 0.07, 18), 'logam', TEMBAGA, [s * 0.11, 0.235, 0.31], [HP - 0.45, 0, -s * 0.25]); P(f.head, B.bola(0.08, 14, 8), 'kilap', '#5fd8ff', [s * 0.117, 0.247, 0.332], [-0.45, 0, 0], [1, 1, 0.4]); }
    // rompi terbuka dan syal
    for (const s of [-1, 1]) P(f.g, B.balok(0.13, 0.42, 0.06, 0.02), 'kain', '#c8322b', [s * 0.15, 1.06, 0.15], [0, s * 0.3, 0]);
    P(f.g, B.balok(0.42, 0.42, 0.06, 0.02), 'kain', '#c8322b', [0, 1.06, -0.16]);
    P(f.g, B.cincin(0.17, 0.06), 'kain', '#ffd23f', [0, 1.29, 0], [HP, 0, 0], [1.1, 0.95, 1]);
    P(f.g, B.helai([[0.1, 1.28, -0.14], [0.28, 1.24, -0.4], [0.18, 1.0, -0.62], [0.4, 0.94, -0.86]], 0.085, 0.75, 12, 6), 'kain', '#ffd23f');
    P(f.g, B.helai([[-0.02, 1.27, -0.14], [0.04, 1.08, -0.36], [-0.12, 0.88, -0.56]], 0.075, 0.75, 10, 6), 'kain', '#ffb52e');
    return f;
  },
  // Arjuna: mahkota emas supit urang, kain batik, kelat bahu
  arjuna(b, putar, lvl) {
    const kt = motif('batik', '#4a2410', '#e8b04a', '#fff1c4'), ks = '#c98a56';
    const f = figur(b, { putar, kulit: ks, wajah: { iris: '#3a2212', brow: '#1d120c', sipit: 1, lentik: 1, mulut: 'senyum', alis: 6 }, baju: ks, celana: kt, sepatu: '#c98a56', sabuk: '#a3232b', gesper: EMAS });
    rambut(f.head, '#1c1512', { turun: 1.9 });
    P(f.head, B.helai([[0.28, 0.02, -0.12], [0.34, -0.24, -0.16], [0.26, -0.46, -0.1]], 0.1), 'kain', '#1c1512'); P(f.head, B.helai([[-0.28, 0.02, -0.12], [-0.34, -0.24, -0.16], [-0.26, -0.46, -0.1]], 0.1), 'kain', '#1c1512');
    // mahkota
    P(f.head, B.putar([[0.335, 0.1], [0.36, 0.13], [0.335, 0.2], [0.345, 0.22], [0.31, 0.25]], 28), 'logam', EMAS, [0, 0.01, 0]);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - 0.5) * 2.1; P(f.head, B.lempeng([[-0.055, 0], [0.055, 0], [0.04, 0.09], [0, 0.17 - Math.abs(i - 3) * 0.02], [-0.04, 0.09]], 0.02), 'logam', EMAS, [Math.sin(a) * 0.335, 0.21, Math.cos(a) * 0.32], [0, a, 0]); P(f.head, B.bola(0.022, 8, 6), 'kilap', i % 2 ? '#2ec07a' : '#e8283c', [Math.sin(a) * 0.357, 0.17, Math.cos(a) * 0.35]); }
    P(f.head, B.helai([[0, 0.12, -0.3], [0, 0.22, -0.56], [0, 0.5, -0.62], [0, 0.66, -0.38], [0, 0.55, -0.2]], 0.1, 0.12, 16, 9), 'logam', EMAS);
    P(f.head, B.helai([[0, 0.02, -0.3], [0, 0.0, -0.5], [0, 0.22, -0.7], [0, 0.42, -0.68]], 0.07, 0.1, 12, 8), 'logam', '#e59b32');
    for (const s of [-1, 1]) { P(f.head, B.lempeng([[0, -0.1], [0.1, 0.0], [0.13, 0.2], [0.03, 0.1]].map(p => [p[0] * s, p[1]]), 0.025), 'logam', EMAS, [s * 0.32, 0.02, -0.02], [0, -s * 0.5, 0]); P(f.head, B.bola(0.035, 8, 6), 'logam', EMAS, [s * 0.33, -0.13, 0.02]); }
    // kalung bertingkat, selempang, kain batik, gelang
    P(f.g, B.putar([[0.1, 1.31], [0.225, 1.2], [0.24, 1.17], [0.2, 1.19]], 26), 'logam', EMAS, [0, 0.01, 0], [0.1, 0, 0], [1, 1, 0.86]);
    P(f.g, B.lempeng([[-0.07, 0.05], [0.07, 0.05], [0, -0.1]], 0.02), 'logam', EMAS, [0, 1.1, 0.195]); P(f.g, B.bola(0.024, 8, 6), 'kilap', '#e8283c', [0, 1.11, 0.215]);
    P(f.g, B.tali([[-0.2, 1.22, 0.06], [0, 1.02, 0.19], [0.19, 0.84, 0.1]], 0.026), 'kain', '#a3232b');
    rok(f.g, kt, { bawah: 0.31, y0: 0.5 });
    P(f.g, B.helai([[0, 0.85, 0.19], [0.02, 0.66, 0.31], [0, 0.44, 0.34]], 0.075, 0.8, 8, 6), 'kain', '#a3232b');
    for (const s of ['L', 'R']) { P(f.lengan[s].sh, B.cincin(0.083, 0.02), 'logam', EMAS, [0, -0.12, 0], [HP, 0, 0]); P(f.lengan[s].el, B.cincin(0.068, 0.02), 'logam', EMAS, [0, -0.19, 0], [HP, 0, 0]); }
    if (lvl >= 1) jubah(f.g, '#a3232b', { lebar: 0.8 });
    return f;
  },
  // samurai: helm kabuto bertanduk emas, zirah lempeng, topeng menpo
  samurai(b, putar, lvl) {
    const z = motif('lamel', '#c22a35', '#f5d27a', '#7a1420');
    const f = figur(b, { putar, kulit: '#e9b98c', wajah: { iris: '#2b1a10', brow: '#17110f', marah: 1, sipit: 1, mulut: 'none' }, baju: z, celana: '#2b2c3f', lengan: '#30324a', sepatu: '#26262f', tangan: '#4a3a30', sabuk: '#f1e6c8', manset: EMAS });
    // topeng rahang
    P(f.head, B.putar([[0.0, -0.32], [0.2, -0.29], [0.315, -0.17], [0.335, -0.08], [0.32, -0.07]], 26), 'kilap', '#3a1a1e', [0, 0.005, 0.015], [0.12, 0, 0]);
    P(f.head, B.balok(0.15, 0.03, 0.02), 'kilap', '#f1e6c8', [0, -0.18, 0.315]);
    for (const s of [-1, 1]) P(f.head, B.helai([[s * 0.03, -0.12, 0.33], [s * 0.13, -0.13, 0.35], [s * 0.2, -0.2, 0.31]], 0.028), 'kain', '#f4f4f0');
    // helm
    const h = grup(f.head, [0, 0.05, -0.01], [-0.06, 0, 0]);
    P(h, B.putar([[0.36, 0.03], [0.365, 0.12], [0.31, 0.27], [0.18, 0.36], [0.05, 0.39], [0, 0.39]]), 'kilap', '#2a2a38');
    for (let i = 0; i < 9; i++) P(h, B.cincin(0.355, 0.012, HP + 0.15), 'logam', EMAS, [0, 0.025, 0], [0, i / 9 * PI * 2, 0]);
    P(h, B.bola(0.05), 'logam', EMAS, [0, 0.39, 0]);
    for (let i = 0; i < 3; i++) P(h, B.cincin(0.4 + i * 0.045, 0.04, PI * 1.36, 6, 30), i % 2 ? 'kilap' : z, i % 2 ? '#2a2a38' : null, [0, -0.02 - i * 0.075, -0.02], [HP, 0, -PI * 0.18 + PI], [1, 1, 1.4], [8, 1]);
    P(h, B.putar([[0.36, 0.05], [0.47, 0.0], [0.46, -0.015], [0.35, 0.03]], 26), 'kilap', '#c22a35', [0, 0.03, 0.03], [0.1, 0, 0], [0.92, 1, 1]);
    for (const s of [-1, 1]) P(h, B.helai([[s * 0.02, 0.1, 0.38], [s * 0.2, 0.22, 0.42], [s * 0.36, 0.48, 0.34], [s * 0.31, 0.74, 0.27]], 0.065, 0.03, 14, 7), 'logam', EMAS);
    P(h, B.tabung(0.075, 0.075, 0.03, 20), 'logam', EMAS, [0, 0.13, 0.385], [HP - 0.1, 0, 0]); P(h, B.tabung(0.045, 0.045, 0.04, 16), 'kilap', '#e02f3f', [0, 0.13, 0.39], [HP - 0.1, 0, 0]);
    // pelindung bahu dan rok zirah
    for (const s of ['L', 'R']) { P(f.lengan[s].sh, B.balok(0.2, 0.24, 0.045, 0.015), z, null, [s === 'L' ? -0.075 : 0.075, -0.06, 0], [0, HP, 0], 1, [4, 4]); P(f.lengan[s].el, B.tabung(0.078, 0.066, 0.15, 12), 'kilap', '#7a1420', [0, -0.11, 0]); }
    rok(f.g, z, { bawah: 0.35, y0: 0.58 });
    P(f.g, B.lempeng(bintang5(0.07), 0.02), 'logam', EMAS, [0, 1.1, 0.195]);
    if (lvl >= 1) { P(f.g, B.tabung(0.012, 0.012, 1.25, 6), 'kain', '#4a2a1a', [0.12, 1.5, -0.27]); P(f.g, B.balok(0.34, 0.72, 0.015), motif('bintang', '#fff7e8', '#d8303c'), null, [-0.05, 1.86, -0.27], [0, 0, 0], 1, [1.6, 1.6]); }
    return f;
  },
  // penembak biasa: pasukan khusus biru dengan helm dan pelindung mata
  pasukan(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#efbd92', wajah: { iris: '#3a5a8a', brow: '#4a2f1d', marah: 1, sipit: 1, mulut: 'datar' }, baju: '#3d6fa8', celana: '#2d4468', sepatu: '#23262e', tangan: '#262b38', sabuk: '#262b38' });
    P(f.g, B.putar([[0.22, 0.88], [0.24, 1.0], [0.255, 1.14], [0.22, 1.25]]), 'kain', '#27364f', [0, 0, 0], [0, 0, 0], [1, 1, 0.88]);
    for (const x of [-0.12, 0, 0.12]) P(f.g, B.balok(0.09, 0.14, 0.06, 0.015), 'kain', '#4d628a', [x, 0.96, 0.21]);
    P(f.g, B.balok(0.3, 0.07, 0.02), 'kain', '#e9f2ff', [0, 1.15, 0.222]); P(f.g, B.balok(0.34, 0.36, 0.16, 0.05), 'kain', '#4d628a', [0, 1.06, -0.25]);
    P(f.head, B.putar([[0.375, 0.02], [0.37, 0.16], [0.3, 0.3], [0.16, 0.37], [0, 0.385]]), 'kilap', '#33537f', [0, 0.04, -0.015], [-0.12, 0, 0]);
    P(f.head, B.cincin(0.378, 0.02), 'kain', '#1f2a3d', [0, 0.06, -0.012], [HP - 0.12, 0, 0]);
    for (const s of [-1, 1]) { P(f.head, B.tabung(0.1, 0.1, 0.09, 16), 'kilap', '#1f2a3d', [s * 0.355, -0.02, 0], [0, 0, HP]); }
    P(f.head, B.putar([[0.36, 0], [0.375, 0.07], [0.36, 0.14]], 30), 'kaca', '#8fe0ff', [0, 0.18, 0.03], [-0.3, 0, 0]);
    P(f.head, B.tali([[0.36, -0.06, 0.04], [0.32, -0.2, 0.2], [0.12, -0.21, 0.32]], 0.012), 'kain', '#1f2a3d');
    return f;
  },
  // koboi: topi lebar, ponco, kumis tebal, bandana
  koboi(b, putar, lvl) {
    const pn = motif('belang', '#b5402c', '#f0c56a');
    const f = figur(b, { putar, kulit: '#dfa36f', wajah: { iris: '#4a3018', brow: '#4a2a14', marah: 1, sipit: 1, mulut: 'none', brewok: '#5a3820', luka: 1 }, baju: '#e9dcc0', celana: '#4a5f88', lengan: '#e9dcc0', sepatu: '#7a431f', sabuk: '#5a3015', gesper: EMAS, tangan: '#8a5a30' });
    rambut(f.head, '#5a3318', { turun: 1.9 });
    for (const s of [-1, 1]) P(f.head, B.helai([[0, -0.1, 0.32], [s * 0.11, -0.12, 0.35], [s * 0.2, -0.2, 0.3], [s * 0.24, -0.14, 0.3]], 0.05, 0.05, 10), 'kain', '#5a3318');
    // topi dengan tepi melengkung naik di samping
    const h = grup(f.head, [0, 0.13, -0.02], [-0.14, 0, 0]);
    const br = B.putar([[0.3, 0.02], [0.44, 0.0], [0.56, 0.035], [0.565, 0.055], [0.44, 0.03], [0.3, 0.05]], 40).clone(), p = br.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + Math.pow(Math.max(0, Math.abs(p.getX(i)) - 0.28), 1.4) * 0.95);
    br.computeVertexNormals(); P(h, br, 'kain', '#9a6232');
    P(h, B.putar([[0.32, 0.02], [0.3, 0.16], [0.27, 0.28], [0.16, 0.33], [0.06, 0.28], [0, 0.265]]), 'kain', '#a86d3a', [0, 0, 0], [0, 0, 0], [0.92, 1, 1.08]);
    P(h, B.tabung(0.318, 0.325, 0.055, 24), 'kain', '#4a2612', [0, 0.06, 0], [0, 0, 0], [0.94, 1, 1.09]); P(h, B.lempeng(bintang5(0.05), 0.02), 'logam', EMAS, [0, 0.07, 0.355]);
    // ponco dan bandana
    P(f.g, B.putar([[0.43, 0.86], [0.44, 0.88], [0.33, 1.1], [0.2, 1.27], [0.1, 1.31]], 28), pn, null, [0, 0, 0], [0, 0, 0], [1, 1, 0.76], [1, 2]);
    for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; P(f.g, B.tabung(0.012, 0.016, 0.08, 5), 'kain', '#f0c56a', [Math.cos(a) * 0.425, 0.83, Math.sin(a) * 0.325]); }
    P(f.g, B.cincin(0.13, 0.055), 'kain', '#d8262f', [0, 1.3, 0.01], [HP, 0, 0]); P(f.g, B.lempeng([[-0.13, 0.05], [0.13, 0.05], [0, -0.14]], 0.03), 'kain', '#d8262f', [0, 1.24, 0.17], [-0.35, 0, 0]);
    P(f.g, B.lempeng(bintang5(0.065), 0.02), 'logam', EMAS, [-0.17, 1.12, 0.235], [-0.45, -0.3, 0]);
    return f;
  },
  // astronot: helm kaca, baju tebal, ransel oksigen
  astronot(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#eebb90', wajah: { iris: '#2f6f9a', brow: '#5a3820', mulut: 'senyum', pipi: 'rgba(255,130,110,.5)' }, baju: '#f3f5f8', celana: '#e4e8ee', sepatu: '#8b95a5', tangan: '#ff8a2b', manset: '#ff8a2b', tanpaTelinga: 1 });
    rambut(f.head, '#6b3d1c'); poni(f.head, '#6b3d1c', 4, 0.6);
    P(f.g, B.putar([[0.24, 0.84], [0.29, 0.95], [0.29, 1.12], [0.23, 1.26]]), 'kain', '#f3f5f8', [0, 0, 0], [0, 0, 0], [1, 1, 0.86]);
    for (const s of [-1, 1]) P(f.g, B.cincin(0.115, 0.03), 'kain', '#ff8a2b', [s * 0.117, 0.6, 0], [HP, 0, 0]);
    // helm: kerah logam, kaca, cangkang belakang
    P(f.g, B.cincin(0.27, 0.05), 'logam', BAJA, [0, 1.29, 0], [HP, 0, 0]);
    P(f.head, B.bola(0.435, 28, 20), 'kaca', '#bfe9ff', [0, 0.03, 0]);
    P(f.head, B.kubah(0.45, 1.5, 28), 'kilap', '#ffffff', [0, 0.03, -0.01], [-1.15, 0, 0]);
    P(f.head, B.cincin(0.448, 0.028), 'kilap', '#ff8a2b', [0, 0.06, 0.02], [0.42, 0, 0]);
    for (const s of [-1, 1]) { P(f.head, B.tabung(0.1, 0.1, 0.07, 18), 'logam', BAJA, [s * 0.445, 0.02, -0.04], [0, 0, HP]); }
    P(f.head, B.tabung(0.01, 0.01, 0.26, 5), 'logam', BAJA, [0.44, 0.24, -0.06]); P(f.head, B.bola(0.035, 8, 6), 'nyala', '#ff5a4a', [0.44, 0.38, -0.06]);
    // panel dada dan ransel
    P(f.g, B.balok(0.24, 0.16, 0.06, 0.02), 'kilap', '#5b6679', [0, 1.05, 0.25]);
    ['#ff5a4a', '#ffd23f', '#5dff8a'].forEach((c, i) => P(f.g, B.bola(0.02, 8, 6), 'nyala', c, [-0.07 + i * 0.07, 1.085, 0.285])); P(f.g, B.balok(0.16, 0.04, 0.01), 'nyala', '#58d8ff', [0, 1.02, 0.283]);
    P(f.g, B.balok(0.46, 0.56, 0.22, 0.05), 'kain', '#dfe4eb', [0, 1.05, -0.32]);
    for (const s of [-1, 1]) { P(f.g, B.kapsul(0.085, 0.36), 'kilap', '#ff8a2b', [s * 0.13, 1.06, -0.45]); P(f.g, B.tabung(0.05, 0.075, 0.1, 12), 'logam', GELAP, [s * 0.13, 0.76, -0.4]); P(f.g, B.tali([[s * 0.2, 1.24, -0.28], [s * 0.34, 1.2, -0.02], [s * 0.1, 1.06, 0.25]], 0.022), 'kain', '#9aa5b5'); }
    P(f.lengan.L.sh, B.balok(0.1, 0.07, 0.02), 'kain', '#2f6fe0', [-0.08, -0.1, 0], [0, HP, 0]);
    return f;
  },
  // mekanik pelontar klasik: kacamata las, celemek, sarung tangan tebal
  mekanik(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#f3be94', wajah: { iris: '#6a3c1a', brow: '#8a3a1a', mulut: 'tawa', pipi: 'rgba(255,120,100,.5)' }, baju: motif('kotak', '#e8683a', '#b84a22', '#ffd9a0'), celana: '#5a4a78', sepatu: '#4a2c1c', tangan: '#8a5530', sabuk: '#4a2c1c' });
    P(f.g, B.balok(0.3, 0.3, 0.04, 0.02), 'kain', '#5a4a78', [0, 1.0, 0.175]); for (const s of [-1, 1]) { P(f.g, B.tali([[s * 0.13, 1.13, 0.18], [s * 0.15, 1.27, 0.06], [s * 0.1, 1.1, -0.17]], 0.024), 'kain', '#5a4a78'); P(f.g, B.bola(0.022, 8, 6), 'logam', EMAS, [s * 0.12, 1.12, 0.205]); }
    P(f.g, B.balok(0.14, 0.1, 0.02), 'kain', '#7a68a0', [0, 0.97, 0.2]);
    rambut(f.head, '#d8562a', { turun: 1.9 }); poni(f.head, '#d8562a', 5, 0.75); for (const s of [-1, 1]) for (const [y, z] of [[0.02, 0.06], [-0.06, -0.08]]) P(f.head, B.helai([[s * 0.28, y + 0.1, z], [s * 0.4, y + 0.02, z], [s * 0.47, y - 0.1, z - 0.04]], 0.09), 'kain', '#d8562a');
    // topi pet terbalik + kacamata las
    P(f.head, B.kubah(0.352, 1.35), 'kain', '#ff5fa2', [0, 0.03, -0.01], [-0.15, 0, 0]); P(f.head, B.lempeng([[-0.17, 0], [0.17, 0], [0.13, 0.19], [-0.13, 0.19]], 0.03), 'kain', '#d93c82', [0, 0.12, -0.3], [-1.75, 0, 0]);
    P(f.head, B.cincin(0.35, 0.026), 'kain', '#3a2a2a', [0, 0.15, 0], [HP - 0.2, 0, 0]);
    for (const s of [-1, 1]) { P(f.head, B.tabung(0.1, 0.1, 0.08, 18), 'logam', BAJA, [s * 0.115, 0.215, 0.32], [HP - 0.42, 0, -s * 0.25]); P(f.head, B.bola(0.082, 14, 8), 'kilap', '#7dffb0', [s * 0.122, 0.23, 0.345], [-0.42, 0, 0], [1, 1, 0.4]); }
    return f;
  },
  // koki galak: topi tinggi mengembang, jas ganda, kumis lancip
  koki(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#f6c39a', wajah: { iris: '#3a2412', brow: '#2a1a12', marah: 1, mulut: 'none', pipi: 'rgba(255,90,80,.75)', alis: 10 }, baju: '#fffdf8', celana: motif('catur', '#ffffff', '#3a3f52'), sepatu: '#2b2b33', manset: '#e03a3a' });
    rambut(f.head, '#2a1a12', { turun: 1.9 });
    for (const s of [-1, 1]) P(f.head, B.helai([[0, -0.11, 0.32], [s * 0.12, -0.12, 0.35], [s * 0.24, -0.08, 0.32], [s * 0.27, 0.02, 0.32]], 0.048, 0.02, 10), 'kain', '#2a1a12');
    P(f.head, B.tabung(0.335, 0.33, 0.17, 26), 'kain', '#ffffff', [0, 0.2, -0.03], [-0.12, 0, 0]); P(f.head, B.tabung(0.34, 0.34, 0.035, 26), 'kain', '#e03a3a', [0, 0.14, -0.022], [-0.12, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P(f.head, B.bola(0.19, 12, 9), 'kain', '#ffffff', [Math.cos(a) * 0.25, 0.42 + (i % 2) * 0.035, Math.sin(a) * 0.25 - 0.06]); } P(f.head, B.bola(0.28), 'kain', '#ffffff', [0, 0.48, -0.06]);
    for (const s of [-1, 1]) for (const y of [1.16, 1.04, 0.92]) P(f.g, B.bola(0.024, 8, 6), 'kilap', '#e03a3a', [s * 0.075, y, 0.185]);
    P(f.g, B.cincin(0.14, 0.05), 'kain', '#e03a3a', [0, 1.29, 0.01], [HP, 0, 0]); pita(f.g, [0, 1.23, 0.19], '#e03a3a', 0.12);
    P(f.g, B.putar([[0.29, 0.5], [0.26, 0.7], [0.225, 0.86]], 20), 'kain', '#fffdf8', [0, 0, 0.012], [0, 0, 0], [1, 1, 0.88]);
    // sendok kayu dan spatula di punggung
    P(f.g, B.tabung(0.018, 0.018, 0.8, 6), 'kain', '#b98048', [0.12, 1.3, -0.24], [0, 0, -0.5]); P(f.g, B.bola(0.08, 10, 8), 'kain', '#b98048', [0.33, 1.7, -0.24], [0, 0, -0.5], [0.8, 1.2, 0.4]);
    P(f.g, B.tabung(0.015, 0.015, 0.8, 6), 'logam', BAJA, [-0.12, 1.3, -0.26], [0, 0, 0.5]); P(f.g, B.balok(0.15, 0.2, 0.02), 'logam', BAJA, [-0.34, 1.72, -0.26], [0, 0, 0.5]);
    return f;
  },
  // bajak laut: topi tiga sudut, penutup mata, jenggot kepang, mantel merah
  bajak(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#d99a68', wajah: { iris: '#3a2412', brow: '#1f1712', marah: 1, tutupMata: 1, mulut: 'gigi', alis: 11, luka: 0 }, baju: motif('belang', '#ffffff', '#30508a'), celana: '#4a3426', lengan: '#a8232e', sepatu: '#2b1d16', sabuk: '#2b1d16', gesper: EMAS, manset: EMAS });
    const J = '#241a16';
    rambut(f.head, J, { turun: 2.05 });
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.5; P(f.head, B.helai([[Math.sin(a) * 0.3, -0.14, Math.cos(a) * 0.27], [Math.sin(a) * 0.29, -0.3, Math.cos(a) * 0.33], [Math.sin(a) * 0.15, -0.5 + Math.abs(a) * 0.09, Math.cos(a) * 0.36]], 0.075), 'kain', J); }
    for (const s of [-1, 1]) { P(f.head, B.bola(0.03, 8, 6), 'logam', EMAS, [s * 0.075, -0.45, 0.35]); P(f.head, B.helai([[0.02 * s, -0.1, 0.32], [s * 0.13, -0.13, 0.35], [s * 0.22, -0.2, 0.3]], 0.045), 'kain', J); P(f.head, B.cincin(0.045, 0.012), 'logam', EMAS, [s * 0.33, -0.12, 0.02], [0, HP, 0]); }
    P(f.head, B.cincin(0.342, 0.03), 'kain', '#d8262f', [0, 0.1, 0], [HP - 0.1, 0, 0]);
    // topi tiga sudut: tepi melengkung ke atas
    const h = grup(f.head, [0, 0.13, -0.02], [-0.1, 0, 0]);
    P(h, B.putar([[0.33, 0], [0.32, 0.16], [0.24, 0.27], [0, 0.3]]), 'kain', '#2b2430');
    const br = B.putar([[0.3, 0.02], [0.5, 0.03], [0.51, 0.05], [0.3, 0.06]], 48).clone(), p = br.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z), a = Math.atan2(x, z); const k = Math.max(0, r - 0.3) / 0.2, naik = 0.5 - 0.5 * Math.cos(3 * a); p.setXYZ(i, x * (1 - k * naik * 0.22), p.getY(i) + k * (0.04 + naik * 0.3), z * (1 - k * naik * 0.22)); }
    br.computeVertexNormals(); P(h, br, 'kain', '#3a2f42');
    const tp = new THREE.TorusGeometry(0.5, 0.017, 6, 60), q = tp.attributes.position; tp.rotateX(HP);
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), a = Math.atan2(x, z), naik = 0.5 - 0.5 * Math.cos(3 * a); q.setXYZ(i, x * (1 - naik * 0.22), q.getY(i) + 0.08 + naik * 0.3, z * (1 - naik * 0.22)); }
    P(h, tp, 'logam', EMAS);
    tengkorak(h, [0, 0.17, 0.33], 0.1);
    P(h, B.helai([[-0.26, 0.16, -0.12], [-0.42, 0.42, -0.24], [-0.36, 0.5, -0.56]], 0.09), 'kain', '#f4f4f4');
    // mantel panjang
    for (const s of [-1, 1]) { P(f.g, B.balok(0.14, 0.44, 0.06, 0.02), 'kain', '#a8232e', [s * 0.16, 1.05, 0.14], [0, s * 0.32, 0]); P(f.g, B.balok(0.02, 0.42, 0.065), 'logam', EMAS, [s * 0.095, 1.05, 0.165], [0, s * 0.32, 0]); }
    P(f.g, B.balok(0.42, 0.44, 0.07, 0.02), 'kain', '#a8232e', [0, 1.05, -0.15]);
    for (const s of [-1, 1]) for (const z of [-0.12, 0.05]) P(f.g, B.helai([[s * 0.18, 0.88, z], [s * 0.27, 0.68, z * 1.4], [s * 0.3, 0.46, z * 1.7]], 0.1, 0.9, 7, 7), 'kain', '#a8232e');
    P(f.g, B.helai([[0, 0.88, -0.16], [0, 0.66, -0.27], [0, 0.45, -0.32]], 0.13, 0.95, 7, 7), 'kain', '#8d1a25');
    for (const s of ['L', 'R']) P(f.lengan[s].sh, B.kubah(0.115, 1.3), 'logam', EMAS, [0, 0.01, 0]);
    return f;
  },
  // penyihir es klasik: topi lancip bengkok, jubah biru berbulu
  penyihirEs(b, putar, lvl) {
    const jb = motif('bintang', '#3f8fd0', '#d8f4ff');
    const f = figur(b, { putar, kulit: '#ffdcc0', wajah: { iris: '#2f8fd8', brow: '#dfeaf2', pipi: 'rgba(255,130,140,.5)' }, baju: jb, celana: '#2a5a94', sepatu: '#2a4a7a', manset: '#ffffff', sabuk: '#e8f6ff', gesper: '#7fe0ff' });
    rambut(f.head, '#e9f3fa', { turun: 2.0 }); poni(f.head, '#e9f3fa', 5, 0.9);
    for (const s of [-1, 1]) P(f.head, B.helai([[s * 0.3, 0.06, 0.05], [s * 0.36, -0.2, 0.06], [s * 0.28, -0.42, 0.12]], 0.09), 'kain', '#e9f3fa');
    topiSihir(f.head, jb, '#ffffff', '#7fe0ff');
    rok(f.g, jb, { bawah: 0.4, y0: 0.4 });
    P(f.g, B.cincin(0.37, 0.05), 'kain', '#ffffff', [0, 0.43, 0], [HP, 0, 0], [1, 0.88, 1]);
    P(f.g, B.cincin(0.19, 0.075), 'kain', '#ffffff', [0, 1.27, 0], [HP, 0, 0], [1.15, 0.95, 1]);
    return f;
  },
  // gadis bintang: rambut lavender panjang, pita besar, rok bertingkat
  bintang(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#ffe0cc', tanpaHidung: 1, wajah: { mata: 'anime', iris: '#6a5cff', gelap: '#2a1a7a', terang: '#ffc4f4', brow: '#9a7ad8', alis: 5, pipi: 'rgba(255,110,150,.65)' }, baju: '#ffffff', lengan: '#ffe0cc', celana: '#ffe0cc', sepatu: '#8f6bff', tangan: '#ffffff', manset: '#ff8fd0' });
    const R = '#cbb2ff';
    rambut(f.head, R, { turun: 2.0 }); poni(f.head, R, 6, 0.9);
    for (const s of [-1, 1]) { P(f.head, B.helai([[s * 0.27, 0.12, -0.1], [s * 0.52, 0.12, -0.16], [s * 0.56, -0.28, -0.2], [s * 0.42, -0.58, -0.22], [s * 0.6, -0.86, -0.3]], 0.14, 0.03, 16, 9), 'kain', R); P(f.head, B.helai([[s * 0.3, 0.12, 0.12], [s * 0.36, -0.1, 0.15], [s * 0.31, -0.34, 0.18]], 0.055), 'kain', '#ffb8ec'); P(f.head, B.cincin(0.1, 0.035), 'kilap', '#ff5fae', [s * 0.33, 0.13, -0.12], [0, HP, 0]); }
    for (const x of [-0.18, 0, 0.18]) P(f.head, B.helai([[x, 0.1, -0.28], [x * 1.3, -0.3, -0.42], [x, -0.62, -0.36], [x * 1.5, -0.88, -0.5]], 0.13), 'kain', R);
    P(f.head, B.lempeng(bintang5(0.13), 0.05), 'nyala', '#ffe05a', [0.18, 0.27, 0.23], [-0.5, 0.5, 0.2]);
    P(f.head, B.cincin(0.345, 0.02, PI), 'logam', EMAS, [0, 0.03, 0.02], [0.35, 0, 0]);
    P(f.g, B.cincin(0.17, 0.05), 'kain', '#5a49d8', [0, 1.27, 0], [HP, 0, 0], [1.15, 1, 1]); pita(f.g, [0, 1.17, 0.2], '#ff5fae', 0.19); P(f.g, B.bola(0.04, 10, 8), 'nyala', '#ffe05a', [0, 1.17, 0.24]);
    rok(f.g, '#ffb3e2', { bawah: 0.44, y0: 0.62, lipit: 14 }); rok(f.g, '#8f6bff', { bawah: 0.36, y0: 0.72, lipit: 12, atas: 0.215 });
    pita(f.g, [0, 0.93, -0.22], '#ff5fae', 0.36);
    for (const s of [-1, 1]) P(f.g, B.tabung(0.112, 0.1, 0.2, 14), 'kain', '#ffffff', [s * 0.12, 0.52, 0]);
    return f;
  },
  // ratu es: mahkota kristal, kepang platina, gaun panjang berkilau
  ratu(b, putar, lvl) {
    const gn = motif('sisik', '#c8f1ff', '#7fcdf0', '#4f9fd6');
    const f = figur(b, { putar, kulit: '#ffe9de', tanpaHidung: 1, wajah: { iris: '#3aa8e8', lentik: 1, kelopak: '#8f7be8', mulut: 'bibir', bibir: '#d0407a', brow: '#c9b98f', alis: 5, pipi: 'rgba(255,140,170,.4)' }, baju: gn, lengan: '#bfeaff', celana: '#7fcdf0', sepatu: '#dff6ff' });
    const R = '#f6efd0';
    rambut(f.head, R, { turun: 1.95 }); poni(f.head, R, 4, 0.55);
    // kepang samping
    for (let i = 0; i < 7; i++) P(f.head, B.bola(0.098 - i * 0.008, 12, 9), 'kain', i % 2 ? '#fffbe6' : R, [0.27 - (i % 2) * 0.035 + Math.sin(i) * 0.01, -0.12 - i * 0.1, 0.13 + Math.min(i, 3) * 0.03], [0, 0, i % 2 ? 0.5 : -0.5], [1, 0.75, 0.9]);
    P(f.head, B.bola(0.045, 8, 6), 'nyala', '#7fe8ff', [0.25, -0.82, 0.2]);
    // mahkota kristal
    P(f.head, B.cincin(0.31, 0.024), 'logam', '#e6f6ff', [0, 0.17, -0.01], [HP - 0.12, 0, 0]);
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 3.6; P(f.head, B.kristal(0.045, 0.42 - Math.abs(i - 4) * 0.065), 'kilap', i % 2 ? '#8fe4ff' : '#e4fbff', [Math.sin(a) * 0.31, 0.2, Math.cos(a) * 0.29], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3]); }
    // gaun, kerah kristal, jubah
    P(f.g, B.putar([[0.52, 0.35], [0.5, 0.4], [0.36, 0.55], [0.25, 0.74], [0.185, 0.9]], 32), gn, null, [0, 0, 0], [0, 0, 0], [1, 1, 0.92], [7, 3]);
    for (let i = 0; i < 7; i++) { const a = PI + (i / 6 - 0.5) * 2.4; P(f.g, B.kristal(0.05, 0.36), 'kaca', '#c8f4ff', [Math.sin(a) * 0.2, 1.27, Math.cos(a) * 0.17], [Math.cos(a) * 0.55, 0, -Math.sin(a) * 0.55]); }
    jubah(f.g, '#e8f8ff', { pjg: 0.92, lebar: 1.25 });
    P(f.g, B.permata(0.045), 'nyala', '#7fe8ff', [0, 1.16, 0.19]);
    return f;
  },
  // alkemis klasik: rambut acak, kacamata pelindung, celemek kulit bernoda
  alkemis(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#f0c49c', wajah: { iris: '#5a9a2a', brow: '#7a7a86', mulut: 'tawa', alis: 10 }, baju: '#7a52c0', celana: '#4a3a5e', sepatu: '#3a2a20', tangan: '#8a5a34', sabuk: '#3a2414' });
    const R = '#c9ced8';
    rambut(f.head, R, { mundur: 0.8, turun: 1.75 });
    for (const [x, y, z] of [[-0.46, 0.22, -0.02], [0.46, 0.22, -0.02], [-0.44, 0.4, -0.16], [0.44, 0.4, -0.16], [-0.48, 0.04, -0.12], [0.48, 0.04, -0.12], [-0.22, 0.56, -0.22], [0.22, 0.56, -0.22], [0, 0.56, -0.34], [0, 0.2, -0.52]]) P(f.head, B.helai([[x * 0.5, y * 0.5, z * 0.5], [x * 0.85, y * 0.72, z * 0.9], [x, y, z]], 0.12), 'kain', R);
    P(f.head, B.cincin(0.33, 0.022), 'kain', '#4a2c18', [0, 0.02, 0], [HP, 0, 0]);
    for (const s of [-1, 1]) { P(f.head, B.cincin(0.095, 0.026), 'logam', TEMBAGA, [s * 0.112, 0.01, 0.305], [0, s * 0.3, 0]); P(f.head, B.tabung(0.09, 0.09, 0.02, 18), 'kaca', '#a8ff7a', [s * 0.114, 0.01, 0.312], [HP, 0, -s * 0.3]); }
    P(f.g, B.balok(0.33, 0.62, 0.035, 0.015), 'kain', '#96602f', [0, 0.86, 0.2]); P(f.g, B.balok(0.22, 0.11, 0.03), 'kain', '#7a4a22', [0, 0.76, 0.225]);
    [['#8dff4d', -0.07], ['#ff6ac0', 0.0], ['#5ad8ff', 0.07]].forEach(([c, x]) => { P(f.g, B.tabung(0.022, 0.022, 0.1, 8), 'nyala', c, [x, 0.83, 0.235]); P(f.g, B.tabung(0.016, 0.016, 0.03, 8), 'kain', '#c9a067', [x, 0.89, 0.235]); });
    for (const [x, y] of [[-0.09, 1.02], [0.1, 0.95], [0.04, 1.08]]) P(f.g, B.bola(0.026, 8, 5), 'nyala', '#8dff4d', [x, y, 0.218], [0, 0, 0], [1.2, 0.9, 0.2]);
    return f;
  },
  // dokter: jas putih panjang, masker bedah, cermin kepala, stetoskop
  dokter(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#efbf95', wajah: { iris: '#3a2412', brow: '#2c1c14', mulut: 'none', alis: 7 }, baju: '#6cc5c9', celana: '#4fa3a8', lengan: '#ffffff', sepatu: '#ffffff', tangan: '#9adfff' });
    rambut(f.head, '#35231a'); poni(f.head, '#35231a', 4, 0.5);
    // masker
    P(f.head, B.putar([[0.05, -0.31], [0.22, -0.265], [0.318, -0.14], [0.333, -0.05], [0.325, -0.04]], 26), 'kain', '#a5e3f2', [0, 0, 0.012]);
    for (const y of [-0.1, -0.16, -0.22]) P(f.head, B.cincin(Math.sqrt(0.338 * 0.338 - y * y * 1.15), 0.006, 1.7, 5, 14), 'kain', '#79c4d8', [0, y, 0.016], [HP, 0, HP - 0.85]);
    // kacamata dan cermin kepala
    for (const s of [-1, 1]) P(f.head, B.cincin(0.088, 0.014), 'kain', '#22242c', [s * 0.112, 0.01, 0.322], [0, s * 0.3, 0]); P(f.head, B.tabung(0.012, 0.012, 0.05, 6), 'kain', '#22242c', [0, 0.02, 0.345], [0, 0, HP]);
    P(f.head, B.cincin(0.342, 0.022), 'kain', '#22242c', [0, 0.15, 0], [HP - 0.16, 0, 0]); P(f.head, B.tabung(0.12, 0.1, 0.03, 24), 'logam', '#f2f6fa', [0.06, 0.25, 0.32], [HP - 0.45, 0, 0]); P(f.head, B.tabung(0.025, 0.025, 0.04, 10), 'kain', '#22242c', [0.06, 0.255, 0.33], [HP - 0.45, 0, 0]);
    // jas panjang terbuka
    for (const s of [-1, 1]) { P(f.g, B.balok(0.15, 0.46, 0.05, 0.02), 'kain', '#ffffff', [s * 0.155, 1.05, 0.15], [0, s * 0.35, 0]); P(f.g, B.balok(0.16, 0.42, 0.05, 0.02), 'kain', '#ffffff', [s * 0.18, 0.64, 0.17], [-0.1, s * 0.35, s * 0.06]); P(f.g, B.lempeng([[0, 0], [s * 0.1, 0.02], [s * 0.05, -0.2]], 0.02), 'kain', '#dfe8ef', [s * 0.07, 1.26, 0.195], [-0.1, 0, 0]); }
    P(f.g, B.putar([[0.32, 0.42], [0.27, 0.65], [0.235, 0.86], [0.255, 1.12], [0.2, 1.28]], 24), 'kain', '#ffffff', [0, 0, -0.035], [0, 0, 0], [1, 1, 0.8]);
    P(f.g, B.tali([[-0.1, 1.31, -0.06], [-0.15, 1.2, 0.18], [0, 1.02, 0.235], [0.13, 1.18, 0.2], [0.1, 1.31, -0.06]], 0.014), 'kain', '#2a3140'); P(f.g, B.tabung(0.045, 0.045, 0.025, 16), 'logam', BAJA, [0, 1.0, 0.24], [HP, 0, 0]);
    P(f.g, B.balok(0.04, 0.12, 0.02), 'nyala', '#ff4a55', [-0.17, 1.13, 0.195], [0, -0.35, 0]); P(f.g, B.balok(0.11, 0.04, 0.02), 'nyala', '#ff4a55', [-0.17, 1.13, 0.195], [0, -0.35, 0]);
    return f;
  },
  // Merlin: jenggot putih sampai pinggang, topi bintang, jubah ungu
  merlin(b, putar, lvl) {
    const jb = motif('bintang', '#5a35a8', '#ffd86b');
    const f = figur(b, { putar, kulit: '#f3c8a2', wajah: { mata: 'pejam', mulut: 'none', tanpaAlis: 1, pipi: 'rgba(255,120,100,.55)' }, baju: jb, celana: '#3a2370', sepatu: '#3a2370', manset: EMAS, sabuk: '#d9a441' });
    const J = '#f7f7f4';
    rambut(f.head, J, { turun: 2.05 });
    for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.7, s = Math.sin(a), z = Math.cos(a), k = 1 - Math.abs(a) / 1.6; P(f.head, B.helai([[s * 0.31, -0.08, z * 0.26], [s * 0.33, -0.34, z * 0.34 + 0.02], [s * 0.2, -0.6 - k * 0.12, 0.31 * z + 0.04], [s * 0.05, -0.72 - k * 0.3, 0.32]], 0.095, 0.04, 12), 'kain', i % 2 ? J : '#e6e6e8'); }
    for (const s of [-1, 1]) { P(f.head, B.helai([[s * 0.01, -0.1, 0.33], [s * 0.13, -0.12, 0.37], [s * 0.24, -0.28, 0.35], [s * 0.3, -0.44, 0.3]], 0.058), 'kain', '#ffffff'); P(f.head, B.helai([[s * 0.04, 0.09, 0.325], [s * 0.13, 0.135, 0.33], [s * 0.27, 0.06, 0.3]], 0.042), 'kain', '#ffffff'); }
    P(f.head, B.bola(0.05, 10, 8), 'kain', '#efb08c', [0, -0.045, 0.335]);
    topiSihir(f.head, jb, EMAS, '#ffd86b');
    rok(f.g, jb, { bawah: 0.42, y0: 0.38 }); P(f.g, B.cincin(0.405, 0.025), 'logam', EMAS, [0, 0.4, 0], [HP, 0, 0], [1, 0.88, 1]);
    for (const s of ['L', 'R']) P(f.lengan[s].el, B.tabung(0.07, 0.16, 0.2, 14, true), jb, null, [0, -0.1, 0], [0, 0, 0], 1, [2, 1]);
    return f;
  },
  // dokter wabah: topeng paruh, kacamata bundar merah, topi lebar, mantel hitam
  wabah(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#3a3540', tanpaTelinga: 1, tanpaHidung: 1, baju: '#3b3546', celana: '#2f2a38', lengan: '#3b3546', sepatu: '#2a211e', tangan: '#7a4a2a', sabuk: '#7a4a2a', gesper: EMAS, manset: '#7a4a2a' });
    P(f.head, B.bola(0.335, 26, 18), 'kain', '#e8d8b4', [0, 0, 0.005], [0, 0, 0], [1, 0.95, 0.94]);
    P(f.head, B.helai([[0, -0.03, 0.2], [0, -0.05, 0.46], [0, -0.17, 0.68], [0, -0.33, 0.8]], 0.15, 0.06, 14, 12), 'kain', '#dcc99f');
    P(f.head, B.tali([[0, 0.06, 0.38], [0, 0.0, 0.56], [0, -0.13, 0.72]], 0.012), 'kain', '#7a4a2a');
    for (const s of [-1, 1]) { P(f.head, B.cincin(0.09, 0.026), 'logam', TEMBAGA, [s * 0.15, 0.06, 0.29], [0, s * 0.5, 0]); P(f.head, B.bola(0.08, 14, 8), 'nyala', '#ff4a3a', [s * 0.152, 0.06, 0.295], [0, s * 0.5, 0], [1, 1, 0.35]); P(f.head, B.bola(0.02, 6, 5), 'nyala', '#ffd2b0', [s * 0.13, 0.09, 0.335]); }
    // tudung dan topi lebar
    P(f.head, B.kubah(0.37, 2.2, 26), 'kain', '#2f2a38', [0, 0, -0.035], [-0.75, 0, 0]);
    P(f.head, B.putar([[0.33, 0.0], [0.56, -0.03], [0.565, -0.005], [0.33, 0.04]], 32), 'kain', '#2a2532', [0, 0.18, -0.02], [-0.06, 0, 0]);
    P(f.head, B.putar([[0.34, 0], [0.31, 0.2], [0.29, 0.25], [0, 0.26]]), 'kain', '#332d3e', [0, 0.18, -0.02], [-0.06, 0, 0]); P(f.head, B.tabung(0.336, 0.342, 0.06, 26), 'kain', '#8a2a34', [0, 0.225, -0.022], [-0.06, 0, 0]); P(f.head, B.balok(0.09, 0.08, 0.02), 'logam', EMAS, [0, 0.235, 0.315]);
    // mantel bertingkat, kalung herbal
    P(f.g, B.putar([[0.38, 1.02], [0.36, 1.08], [0.24, 1.24], [0.12, 1.33]], 26), 'kain', '#2a2532', [0, 0, 0], [0, 0, 0], [1, 1, 0.84]);
    rok(f.g, '#3b3546', { bawah: 0.38, y0: 0.4 });
    for (const y of [0.92, 0.8, 0.68, 0.56]) P(f.g, B.bola(0.022, 8, 6), 'logam', EMAS, [0, y, 0.2 + (0.92 - y) * 0.32]);
    [['#8dff4d', -0.2], ['#c07aff', 0.2]].forEach(([c, x]) => { P(f.g, B.bola(0.055, 10, 8), 'nyala', c, [x, 0.74, 0.2]); P(f.g, B.tabung(0.018, 0.018, 0.06, 8), 'kain', '#c9a067', [x, 0.81, 0.2]); });
    return f;
  },
  // raja labu: kepala labu menyala, jubah compang-camping
  labu(b, putar, lvl) {
    const f = figur(b, { putar, kulit: '#6e5a48', tanpaKepala: 1, baju: motif('kotak', '#5a3f7a', '#3f2a5c', '#ff9a3c'), celana: '#2f2440', sepatu: '#2a1c14', tangan: '#e8dcc0', manset: '#ff8a1f', sabuk: '#8a6a3a' });
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; P(f.head, B.bola(0.23, 14, 12), 'kilap', i % 2 ? '#ff8a1f' : '#f57a10', [Math.cos(a) * 0.17, 0.02, Math.sin(a) * 0.17], [0, -a, 0], [1, 1.32, 0.72]); }
    P(f.head, B.helai([[0, 0.24, 0], [0.02, 0.42, 0], [0.13, 0.5, 0.02]], 0.065, 0.5), 'kain', '#5a8a35'); P(f.head, B.helai([[0.02, 0.3, 0], [-0.2, 0.42, 0.06], [-0.3, 0.3, 0.14], [-0.38, 0.38, 0.12]], 0.025), 'kain', '#6fa53f'); P(f.head, B.lempeng([[0, 0], [0.09, 0.09], [0.2, 0.06], [0.24, -0.04], [0.12, -0.09]], 0.015, true), 'kain', '#6fa53f', [-0.24, 0.32, 0.04], [-1, 0, 2.6]);
    for (const s of [-1, 1]) P(f.head, B.lempeng([[-0.085, -0.05], [0.085, -0.05], [s * 0.05, 0.1]], 0.05), 'nyala', '#fff06a', [s * 0.14, 0.09, 0.375], [-0.12, s * 0.42, 0]);
    P(f.head, B.lempeng([[-0.03, 0], [0.03, 0], [0, 0.05]], 0.04), 'nyala', '#ffd23f', [0, 0.0, 0.4]);
    P(f.head, B.lempeng([[-0.2, 0.03], [-0.13, -0.05], [-0.1, -0.01], [-0.04, -0.09], [0, -0.045], [0.04, -0.09], [0.1, -0.01], [0.13, -0.05], [0.2, 0.03], [0.09, 0.0], [0.05, 0.035], [0, -0.005], [-0.05, 0.035], [-0.09, 0.0]], 0.05), 'nyala', '#fff06a', [0, -0.12, 0.385], [0.1, 0, 0]);
    kerah(f.g, '#ff8a1f', '#2f2440');
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 2; P(f.g, B.helai([[Math.cos(a) * 0.17, 0.92, Math.sin(a) * 0.14], [Math.cos(a) * 0.28, 0.68, Math.sin(a) * 0.25], [Math.cos(a) * 0.34, 0.42 + (i % 3) * 0.06, Math.sin(a) * 0.31]], 0.1, 0.12), 'kain', i % 2 ? '#3f2a5c' : '#5a3f7a'); }
    jubah(f.g, '#2f2440', { pjg: 0.85, lebar: 1.3 });
    return f;
  }
};

/* =============================== pelengkap kecil =============================== */
function tabungPanah(g, col, bulu) {
  const q = grup(g, [-0.1, 1.08, -0.24], [0.1, 0, 0.42]);
  P(q, B.tabung(0.09, 0.075, 0.5, 14), 'kain', col); P(q, B.cincin(0.09, 0.016), 'logam', EMAS, [0, 0.24, 0], [HP, 0, 0]);
  for (const [x, z] of [[0, 0.03], [0.04, -0.02], [-0.04, -0.02], [0, -0.05]]) { P(q, B.tabung(0.009, 0.009, 0.3, 5), 'kain', '#d8b47a', [x, 0.32, z]); for (const r of [0, HP]) P(q, B.balok(0.06, 0.11, 0.006, 0.002), 'kain', bulu, [x, 0.42, z], [0, r, 0]); }
}
function kerah(g, a, c) {
  for (let i = 0; i < 14; i++) { const t = i / 14 * PI * 2; P(g, B.bola(0.075, 9, 7), 'kain', i % 2 ? a : '#ffffff', [Math.cos(t) * 0.2, 1.27 + (i % 2) * 0.02, Math.sin(t) * 0.18], [0, -t, 0], [1.25, 0.55, 0.8]); }
  P(g, B.cincin(0.13, 0.04), 'kain', c, [0, 1.3, 0], [HP, 0, 0]);
}
function bunga(g, pos, a, c, r) {
  const f = grup(g, pos);
  for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; P(f, B.bola(r * 0.62, 9, 7), 'kain', a, [Math.cos(t) * r * 0.75, Math.sin(t) * r * 0.75, 0], [0, 0, 0], [1, 1, 0.5]); }
  P(f, B.bola(r * 0.5, 9, 7), 'kain', c, [0, 0, r * 0.25]);
}
function pita(g, pos, col, r, rot = [0, 0, 0]) {
  const f = grup(g, pos, rot);
  for (const s of [-1, 1]) { P(f, B.bola(r * 0.55, 12, 9), 'kain', col, [s * r * 0.6, r * 0.12, 0], [0, 0, s * 0.35], [1.15, 0.72, 0.42]); P(f, B.helai([[0, 0, 0], [s * r * 0.35, -r * 0.6, 0.01], [s * r * 0.5, -r * 1.35, 0]], r * 0.22, 0.8, 6, 6), 'kain', col); }
  P(f, B.bola(r * 0.24, 10, 8), 'kain', col, [0, 0.02, r * 0.12]);
}
function tengkorak(g, pos, r) {
  const f = grup(g, pos);
  P(f, B.bola(r, 14, 10), 'kain', '#fffaf0', [0, 0, 0], [0, 0, 0], [1, 0.92, 0.6]); P(f, B.balok(r * 1.0, r * 0.6, r * 0.6), 'kain', '#fffaf0', [0, -r * 0.85, 0]);
  for (const s of [-1, 1]) { P(f, B.bola(r * 0.3, 8, 6), 'kain', '#1f1a22', [s * r * 0.38, -r * 0.05, r * 0.5]); P(f, B.kapsul(r * 0.13, r * 2.6), 'kain', '#fffaf0', [0, -r * 1.05, -r * 0.4], [0, 0, s * 1.05]); }
}
function topiSihir(head, mt, pinggir, hias) {
  const h = grup(head, [0, 0.12, -0.03], [-0.14, 0, 0]);
  P(h, B.putar([[0.32, 0.02], [0.53, -0.02], [0.54, 0.01], [0.33, 0.06]], 34), mt, null, [0, 0, 0], [0, 0, 0], 1, [6, 1]);
  P(h, B.cincin(0.535, 0.02), typeof pinggir === 'string' && pinggir === EMAS ? 'logam' : 'kain', pinggir, [0, 0, 0], [HP, 0, 0]);
  P(h, B.helai([[0, 0.0, 0], [0, 0.34, -0.02], [0.05, 0.62, -0.1], [0.2, 0.84, -0.2], [0.38, 0.84, -0.24]], 0.45, 0.02, 18, 20), mt, null, [0, 0, 0], [0, 0, 0], 1, [2, 4]);
  P(h, B.cincin(0.325, 0.035), 'kain', '#2a2350', [0, 0.06, 0], [HP, 0, 0]);
  P(h, B.lempeng(bintang5(0.075), 0.03), 'nyala', hias, [0, 0.1, 0.35], [-0.2, 0, 0]); P(h, B.bola(0.05, 10, 8), 'nyala', hias, [0.4, 0.83, -0.245]);
}

/* =============================== rangka gerak =============================== */
const _a = new THREE.Vector3();
function rangka(root, o) {
  const rig = Object.assign({ root, yaw: 0, recoil: 0, flash: 0, fireT: 0, time: Math.random() * 6, mundur: 7, putarV: 10, napas: 0.012 }, o);
  rig.fire = function () { this.recoil = 1; this.flash = 1; this.fireT = 0.25; };
  rig.update = function (dt, aim, cool01 = 1) {
    this.time += dt;
    this.recoil = Math.max(0, this.recoil - dt * this.mundur);
    this.flash = Math.max(0, this.flash - dt * 11);
    this.fireT = Math.max(0, this.fireT - dt);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > PI) d -= PI * 2;
      while (d < -PI) d += PI * 2;
      this.yaw += d * Math.min(1, dt * this.putarV);
      this.root.rotation.y = -this.yaw + HP;
    }
    if (this.body) this.body.position.y = (this.dasar || 0) + Math.sin(this.time * 2.2) * this.napas;
    if (this.tick) this.tick(dt, cool01);
    if (this.kilat) { this.kilat.visible = this.flash > 0.08; this.kilat.scale.setScalar(0.5 + this.flash * 0.8); this.kilat.rotation.z = this.time * 9; }
    if (this.pegang) for (const s of ['L', 'R']) if (this.pegang[s]) {
      const [obj, p] = this.pegang[s];
      _a.copy(p); if (obj) { obj.updateMatrix(); _a.applyMatrix4(obj.matrix); }
      raih(this.fig, s, _a);
    }
  };
  return rig;
}
const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
function moncong(g, x, y, z) { const a = new THREE.Object3D(); a.position.set(x, y, z); g.add(a); return a; }
function kilatan(g, z, r, col = '#fff2a0') {
  const k = gerak(g, [0, 0, z]);
  P(k, B.lempeng([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const q = i % 2 ? r * 0.4 : r, a = i / 12 * PI * 2; return [+(Math.cos(a) * q).toFixed(3), +(Math.sin(a) * q).toFixed(3)]; }), 0.02), 'nyala', col);
  P(k, B.kerucut(r * 0.45, r * 2, 10), 'nyala', '#ffffff', [0, 0, r * 0.8], [HP, 0, 0]);
  k.visible = false;
  return k;
}
const tb = (g, a, b, h, mat, c, x, y, z) => P(g, B.tabung(a, b, h, 16), mat, c, [x, y, z], [HP, 0, 0]);   // tabung searah tembakan

/* =============================== pemanah =============================== */
const BUSUR = {
  klasik: ['kain', '#9a5f2e', 'kain', '#e9dcb8'], tentara: ['kain', '#3d4630', 'logam', GELAP], badut: ['kilap', '#ff4d6d', 'kilap', '#ffe04a'],
  anime: ['kilap', '#d8304f', 'kilap', '#fff2f6'], arjuna: ['logam', EMAS, 'kilap', '#e8283c'], samurai: ['kilap', '#2b2430', 'kilap', '#c22a35']
};
function pemanah(root, lvl, sk) {
  const body = gerak(root), T = 1.12;
  const f = TOKOH[{ klasik: 'robin', anime: 'sakura' }[sk] || sk](body, T, lvl, sk === 'badut' ? 0 : undefined);
  if (sk !== 'klasik' && sk !== 'tentara') tabungPanah(f.g, sk === 'arjuna' ? '#a3232b' : sk === 'samurai' ? '#2b2430' : '#d8465a', sk === 'badut' ? '#ffe04a' : '#ffffff');
  const [m1, c1, m2, c2] = BUSUR[sk];
  const bow = gerak(body, [0.2, 1.12, 0.6]), t = sk === 'samurai' ? 1.18 : 1 + lvl * 0.05, Y = 0.56 * t, Z = -0.17;
  P(bow, B.tali([[0, Y + 0.07, Z + 0.09], [0, Y, Z], [0, Y * 0.62, -0.07], [0, 0.12, 0.02], [0, -0.12, 0.02], [0, -Y * 0.62, -0.07], [0, -Y, Z], [0, -Y - 0.07, Z + 0.09]], 0.027, 40), m1, c1);
  P(bow, B.kapsul(0.036, 0.14), m2, c2, [0, 0, 0.02]);
  for (const s of [-1, 1]) { P(bow, B.cincin(0.03, 0.013), m2, c2, [0, s * Y * 0.55, -0.055], [HP, 0, 0]); P(bow, B.bola(0.034, 8, 6), m2, c2, [0, s * (Y + 0.07), Z + 0.09]); }
  if (sk === 'arjuna' || lvl >= 3) for (const s of [-1, 1]) P(bow, B.helai([[0, s * 0.2, 0.01], [0, s * 0.3, 0.13], [0, s * 0.46, 0.1]], 0.035), 'logam', EMAS);
  if (sk === 'anime') bunga(bow, [0, Y * 0.62, -0.03], '#ffb3cf', '#ffd23f', 0.05);
  const sp = new Float32Array(9), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const tali = new THREE.Line(sg, TALI_MAT); tali.frustumCulled = false; bow.add(tali);
  const panah = gerak(bow);
  tb(panah, 0.012, 0.012, 0.74, 'kain', '#e2bd80', 0, 0, 0.37); P(panah, B.kerucut(0.036, 0.12, 6), sk === 'badut' ? 'kilap' : 'logam', sk === 'badut' ? '#ff4d6d' : BAJA, [0, 0, 0.78], [HP, 0, 0]);
  for (const r of [0, HP]) P(panah, B.balok(0.09, 0.006, 0.13, 0.002), 'kain', sk === 'klasik' ? '#e8413b' : c2, [0, 0, 0.09], [0, 0, r]);
  const pegR = v3(0, 0, 0);
  return rangka(root, { body, fig: f, mundur: 6, muzzle: moncong(bow, 0, 0, 0.2), pegang: { L: [bow, v3(0, 0, 0)], R: [bow, pegR] },
    tick(dt, cool) {
      const p = this.fireT > 0 ? 0 : cool < 0.45 ? 1 - cool / 0.45 : 0, z = Z - p * 0.42;
      pegR.set(0.01, 0, Math.min(z, -0.4));
      panah.visible = p > 0.08; panah.position.z = z;
      sp[1] = Y; sp[2] = Z; sp[5] = z; sp[7] = -Y; sp[8] = Z;
      sg.attributes.position.needsUpdate = true;
      bow.rotation.z = -0.12 + this.recoil * 0.1;
    } });
}
const TALI_MAT = new THREE.LineBasicMaterial({ color: '#fff8e0' });

/* =============================== penembak =============================== */
function penembak(root, lvl, sk) {
  const body = gerak(root), T = 0.5;
  const f = TOKOH[{ klasik: 'pasukan', anime: 'siber' }[sk] || sk](body, T, lvl, sk === 'badut' ? 1 : undefined);
  const g = gerak(body, [0.16, 1.08, 0.24]); g.scale.setScalar(1 + lvl * 0.06);
  let putar = null, ujung = 0.95, kc;
  if (sk === 'badut') {               // senapan air mainan
    P(g, B.kapsul(0.085, 0.34), 'kilap', '#ff8a2a', [0, 0, 0.14], [HP, 0, 0]); P(g, B.bola(0.13), 'kilap', '#5ad8ff', [0, 0.16, 0.02], [0, 0, 0], [0.9, 0.9, 1.3]); P(g, B.tabung(0.04, 0.04, 0.05, 10), 'kilap', '#ffe04a', [0, 0.29, 0.02]);
    tb(g, 0.05, 0.06, 0.36, 'kilap', '#7ce05a', 0, 0, 0.48); tb(g, 0.09, 0.05, 0.12, 'kilap', '#ff5fae', 0, 0, 0.7); tb(g, 0.035, 0.035, 0.1, 'kilap', '#ffe04a', 0, 0, 0.78); ujung = 0.84; kc = '#9fe8ff';
    P(g, B.kapsul(0.05, 0.1), 'kilap', '#ffe04a', [0, -0.09, 0.4], [HP, 0, 0]);
    if (lvl >= 2) for (const s of [-1, 1]) P(g, B.kapsul(0.055, 0.2), 'kilap', '#b06bff', [s * 0.13, 0.04, 0.06], [HP, 0, 0]);
  } else if (sk === 'koboi') {        // gatling kuningan
    P(g, B.balok(0.15, 0.16, 0.28), 'logam', EMAS, [0, 0, 0.1]); P(g, B.balok(0.07, 0.12, 0.3), 'kain', '#7a431f', [0, -0.05, -0.16], [0.2, 0, 0]);
    putar = gerak(g, [0, 0.01, 0.24]);
    const n = 5 + lvl; for (let i = 0; i < n; i++) { const a = i / n * PI * 2; tb(putar, 0.024, 0.024, 0.62, 'logam', GELAP, Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.31); }
    for (const z of [0.05, 0.34, 0.58]) tb(putar, 0.115, 0.115, 0.035, 'logam', EMAS, 0, 0, z);
    P(g, B.tabung(0.11, 0.11, 0.1, 18), 'logam', TEMBAGA, [0, 0.14, 0.1], [0, 0, HP]); P(g, B.balok(0.06, 0.05, 0.16), 'kain', '#7a431f', [0, -0.13, 0.34]); ujung = 0.9;
  } else if (sk === 'astronot' || sk === 'anime') {   // senjata energi
    const a = sk === 'anime' ? ['#f4f6ff', '#ff5fd0', '#38e8ff'] : ['#f3f5f8', '#ff8a2b', '#6dff9a'];
    P(g, B.balok(0.14, 0.2, 0.5, 0.05), 'kilap', a[0], [0, 0, 0.14]); P(g, B.balok(0.15, 0.05, 0.4), 'kilap', a[1], [0, 0.07, 0.14]); tb(g, 0.045, 0.06, 0.36, 'logam', GELAP, 0, 0.01, 0.55);
    for (let i = 0; i < 3 + lvl; i++) P(g, B.cincin(0.075 - i * 0.004, 0.016), 'nyala', a[2], [0, 0.01, 0.43 + i * 0.075]);
    P(g, B.bola(0.055), 'nyala', a[2], [0, 0.01, 0.78]); P(g, B.balok(0.16, 0.035, 0.2, 0.01), 'nyala', a[2], [0, -0.03, 0.14]); P(g, B.balok(0.06, 0.17, 0.08), 'kilap', a[1], [0, -0.14, 0.02], [0.3, 0, 0]); tb(g, 0.035, 0.035, 0.2, 'kilap', a[1], 0, 0.15, 0.1); P(g, B.bola(0.03, 8, 6), 'nyala', a[2], [0, 0.15, 0.2]);
    ujung = 0.84; kc = a[2];
  } else {                            // senapan serbu
    const c = sk === 'tentara' ? '#4a5038' : '#39445a', d = '#23262d';
    P(g, B.balok(0.1, 0.14, 0.42, 0.02), 'kilap', c, [0, 0, 0.1]); P(g, B.balok(0.09, 0.1, 0.3, 0.02), 'kilap', d, [0, 0.0, 0.42]); tb(g, 0.022, 0.022, 0.34, 'logam', GELAP, 0, 0.015, 0.7); tb(g, 0.036, 0.036, 0.1, 'logam', GELAP, 0, 0.015, 0.86);
    P(g, B.balok(0.07, 0.24, 0.1, 0.02), 'kilap', d, [0, -0.17, 0.2], [0.28, 0, 0]); P(g, B.balok(0.06, 0.15, 0.07), 'kilap', d, [0, -0.13, -0.02], [-0.3, 0, 0]); P(g, B.balok(0.07, 0.13, 0.24, 0.03), 'kilap', c, [0, -0.02, -0.2]);
    tb(g, 0.04, 0.04, 0.2, 'kilap', d, 0, 0.13, 0.1); P(g, B.bola(0.034, 8, 6), 'nyala', '#ff5a4a', [0, 0.13, 0.195]); P(g, B.balok(0.02, 0.07, 0.02), 'kilap', d, [0, 0.07, 0.56]);
    if (lvl >= 1) tb(g, 0.045, 0.045, 0.2, 'kilap', c, 0, -0.08, 0.46);
    if (lvl >= 2) P(g, B.tabung(0.11, 0.11, 0.1, 18), 'kilap', c, [0, -0.17, 0.2], [0, 0, HP]);
    if (lvl >= 3) { putar = gerak(g, [0, 0.015, 0.5]); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; tb(putar, 0.02, 0.02, 0.44, 'logam', BAJA, Math.cos(a) * 0.06, Math.sin(a) * 0.06, 0.22); } tb(putar, 0.09, 0.09, 0.04, 'logam', EMAS, 0, 0, 0.36); ujung = 1.0; }
  }
  const kilat = kilatan(g, ujung + 0.04, 0.17, kc);
  return rangka(root, { body, fig: f, mundur: 12, putarV: 12, kilat, muzzle: moncong(g, 0, 0.01, ujung + 0.05), pegang: { R: [g, v3(0, -0.12, -0.01)], L: [g, v3(-0.02, -0.07, 0.36)] },
    tick(dt) { g.position.z = 0.24 - this.recoil * 0.07; g.rotation.x = -this.recoil * 0.06; if (putar) putar.rotation.z += dt * (this.fireT > 0 ? 28 : 1.2); } });
}

/* =============================== pelontar =============================== */
function pelontar(root, lvl, sk) {
  const body = gerak(root), T = 0.5;
  const f = TOKOH[{ klasik: 'mekanik', anime: 'petualang' }[sk] || sk](body, T, lvl, sk === 'badut' ? 2 : undefined);
  const g = gerak(body, [0.16, 1.05, 0.24]); g.scale.setScalar(1 + lvl * 0.05);
  const n = [2, 3, 5, 5, 5][lvl]; let ujung = 0.8, kc = '#ffd27a';
  if (sk === 'bajak') {               // blunderbuss bermulut lebar
    P(g, B.balok(0.1, 0.12, 0.5, 0.04), 'kain', '#7a431f', [0, -0.02, 0.0]); P(g, B.balok(0.08, 0.18, 0.2, 0.03), 'kain', '#8d5226', [0, -0.08, -0.26], [0.35, 0, 0]);
    P(g, B.putar([[0.06, 0], [0.055, 0.3], [0.075, 0.46], [0.17, 0.62], [0.18, 0.64], [0.13, 0.62], [0.05, 0.45]], 26), 'logam', EMAS, [0, 0.05, 0.14], [HP, 0, 0]);
    for (const z of [0.2, 0.36]) P(g, B.cincin(0.066, 0.018), 'logam', TEMBAGA, [0, 0.05, z]);
    P(g, B.helai([[0.06, 0.06, 0.06], [0.08, 0.17, 0.03], [0.06, 0.18, -0.06]], 0.025), 'logam', BAJA); if (lvl >= 2) for (const s of [-1, 1]) P(g, B.putar([[0.035, 0], [0.035, 0.4], [0.09, 0.56], [0.03, 0.4]], 16), 'logam', EMAS, [s * 0.11, 0.02, 0.18], [HP, 0, 0]);
    ujung = 0.82;
  } else if (sk === 'koki') {         // peluncur cabai: wajan + cabai merah
    P(g, B.putar([[0, 0], [0.13, 0.01], [0.22, 0.09], [0.235, 0.09], [0.14, -0.02], [0, -0.03]], 26), 'logam', GELAP, [0, 0, 0.28], [HP, 0, 0]); P(g, B.kapsul(0.035, 0.3), 'kain', '#7a431f', [0, 0, 0.02], [HP, 0, 0]);
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + 0.5, x = Math.cos(a) * 0.085, y = Math.sin(a) * 0.085; P(g, B.helai([[x, y, 0.26], [x * 1.3, y * 1.3, 0.5], [x * 1.9, y * 1.9, 0.76]], 0.068, 0.05, 10, 9), 'kilap', i % 2 ? '#ff7a1a' : '#e8202c'); P(g, B.kubah(0.066, 1.4), 'kilap', '#3f9a35', [x, y, 0.3], [-HP, 0, 0]); }
    ujung = 0.72; kc = '#ff7a3a';
  } else {
    const W = { klasik: ['#ff8a4c', '#ff5fa2', BAJA], tentara: ['#59613a', '#c9a24a', GELAP], badut: ['#ff5fae', '#ffe04a', null], anime: ['#c8322b', '#ffd23f', TEMBAGA] }[sk];
    P(g, B.kapsul(0.12, 0.16), sk === 'badut' ? 'kilap' : 'kain', W[0], [0, 0, 0.1], [HP, 0, 0]); P(g, B.cincin(0.128, 0.022), 'logam', EMAS, [0, 0, 0.2]); P(g, B.balok(0.06, 0.16, 0.08), 'kain', '#4a2c1c', [0, -0.16, -0.02], [-0.3, 0, 0]);
    P(g, B.tabung(0.1, 0.1, 0.15, 18), 'logam', BAJA, [0, 0.13, 0.06], [0, 0, HP]); P(g, B.tabung(0.05, 0.05, 0.16, 12), 'nyala', W[1], [0, 0.13, 0.06], [0, 0, HP]);
    for (let i = 0; i < n; i++) {
      const b = grup(g, [0, 0, 0.16], [0, n === 1 ? 0 : (i / (n - 1) - 0.5) * (0.35 + lvl * 0.1), 0]);
      if (W[2]) tb(b, 0.056, 0.05, 0.5, 'logam', W[2], 0, 0, 0.28); else P(b, B.tabung(0.058, 0.05, 0.5, 16), motif('belang', '#ffffff', ['#1fb6a6', '#ff5fae', '#ff8a2a'][i % 3]), null, [0, 0, 0.28], [HP, 0, 0], 1, [1, 1]);
      P(b, B.putar([[0.055, 0], [0.095, 0.1], [0.1, 0.12], [0.075, 0.1], [0.04, 0.0]], 18), W[2] ? 'logam' : 'kilap', W[2] ? (sk === 'klasik' ? '#ff8fbd' : EMAS) : W[1], [0, 0, 0.5], [HP, 0, 0]);
      P(b, B.tabung(0.045, 0.045, 0.01, 12), 'nyala', sk === 'badut' ? '#ffe04a' : '#ffb26a', [0, 0, 0.54], [HP, 0, 0]);
    }
  }
  return rangka(root, { body, fig: f, mundur: 8, kilat: kilatan(g, ujung, 0.27, kc), muzzle: moncong(g, 0, 0.02, ujung), pegang: { R: [g, v3(0, -0.13, -0.02)], L: [g, v3(-0.03, -0.1, 0.3)] },
    tick() { g.position.z = 0.24 - this.recoil * 0.12; g.rotation.x = -this.recoil * 0.14; } });
}

/* =============================== meriam =============================== */
function rodaKayu(g, x, y, z, r, a, b, mat = 'kain') {
  const w = grup(g, [x, y, z], [0, HP, 0]);
  P(w, B.cincin(r, r * 0.17, PI * 2, 8, 30), mat, a); P(w, B.cincin(r * 1.1, r * 0.07, PI * 2, 6, 30), 'logam', b);
  for (let i = 0; i < 6; i++) P(w, B.tabung(r * 0.07, r * 0.09, r * 1.9, 6), mat, a, [0, 0, 0], [0, 0, i / 6 * PI]);
  P(w, B.tabung(r * 0.24, r * 0.24, r * 0.5, 14), 'logam', b, [0, 0, 0], [HP, 0, 0]);
}
function meriam(root, lvl, sk) {
  const body = grup(root, [0, 0.34, 0]), k = 1 + lvl * 0.05;
  const tg = gerak(body, [0, 0.78, -0.05]); const isi = grup(tg, [0, 0, 0], [0, 0, 0], k);   // laras: sumbu +z
  let ujung = 1.25, apiZ = -0.42;
  const peluru = (c) => { for (const [x, y, z] of [[0.62, 0.13, -0.5], [0.85, 0.13, -0.32], [0.72, 0.33, -0.42]]) P(body, B.bola(0.13), 'kilap', c, [x, y, z]); };
  if (sk === 'badut') {
    P(isi, B.putar([[0, -0.42], [0.2, -0.38], [0.29, -0.2], [0.28, 0.2], [0.3, 0.9], [0.36, 1.02], [0.38, 1.1], [0.32, 1.1], [0.25, 0.9]], 30), motif('garis', '#ff3d5e', '#ffffff'), null, [0, 0, 0], [HP, 0, 0], 1, [3, 1]);
    for (const z of [-0.18, 0.3, 0.74]) P(isi, B.cincin(0.295, 0.035), 'logam', EMAS, [0, 0, z]);
    for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; P(isi, B.bola(0.05, 8, 6), 'nyala', ['#ffe04a', '#5ad8ff', '#7ce05a'][i % 3], [Math.cos(a) * 0.37, Math.sin(a) * 0.37, 1.04]); }
    for (const [x, y, z] of [[0, 0.31, 0.52], [0.31, 0, 0.52], [-0.31, 0, 0.52]]) P(isi, B.lempeng(bintang5(0.12), 0.03), 'logam', EMAS, [x, y, z], [y ? -HP : 0, x ? Math.sign(x) * HP : 0, 0]);
    for (const s of [-1, 1]) rodaKayu(body, s * 0.52, 0.42, 0, 0.38, '#ffcf33', '#ff5fae', 'kilap');
    P(body, B.balok(0.85, 0.2, 0.75, 0.05), 'kilap', '#2f8fff', [0, 0.42, -0.05]); for (let i = 0; i < 5; i++) P(body, B.bola(0.055, 8, 6), 'kilap', '#ffe04a', [-0.32 + i * 0.16, 0.42, 0.34]);
    // bola sirkus dan balon
    P(body, B.bola(0.22), motif('garis', '#ffffff', '#7a3cf0'), null, [0.74, 0.22, -0.42], [0.5, 0, 0.4], 1, [1.5, 1]);
    [['#ff4d6d', -0.75, 1.9], ['#5ad8ff', -0.95, 1.65], ['#ffe04a', -0.62, 1.55]].forEach(([c, x, y]) => { P(body, B.bola(0.2, 14, 12), 'kilap', c, [x, y, -0.5], [0, 0, 0], [1, 1.18, 1]); P(body, B.tali([[x, y - 0.22, -0.5], [x * 0.9, y * 0.6, -0.48], [-0.7, 0.2, -0.45]], 0.008), 'kain', '#ffffff'); });
    ujung = 1.12;
  } else if (sk === 'naga') {         // kepala naga menyemburkan api
    const s1 = motif('sisik', '#3fce78', '#1f9a58', '#0f5a3a');
    P(isi, B.putar([[0, -0.5], [0.16, -0.46], [0.25, -0.25], [0.27, 0.1], [0.24, 0.5], [0.25, 0.62]], 26), s1, null, [0, 0, 0], [HP, 0, 0], 1, [4, 4]);
    // rahang, moncong, taring
    P(isi, B.bola(0.34), s1, null, [0, 0.08, 0.68], [0, 0, 0], [1, 0.82, 1.05], [4, 3]); P(isi, B.bola(0.25), s1, null, [0, 0.12, 1.02], [0.1, 0, 0], [0.95, 0.62, 1.25], [4, 3]); P(isi, B.bola(0.22), 'kain', '#e8d28a', [0, -0.17, 0.92], [0.25, 0, 0], [1.02, 0.42, 1.5]);
    P(isi, B.bola(0.17), 'nyala', '#ff6a1a', [0, -0.03, 0.98], [0, 0, 0], [1.05, 0.5, 1.3]);
    for (const s of [-1, 1]) {
      for (const [z, l] of [[1.24, 0.17], [1.1, 0.12], [0.98, 0.12]]) { P(isi, B.kerucut(0.032, l, 7), 'kilap', '#fff8e4', [s * 0.17, -0.02, z], [PI, 0, 0]); P(isi, B.kerucut(0.026, l * 0.8, 7), 'kilap', '#fff8e4', [s * 0.16, -0.09, z - 0.03]); }
      P(isi, B.bola(0.095), 'nyala', '#ffe24a', [s * 0.2, 0.27, 0.83]); P(isi, B.bola(0.045, 8, 6), 'kain', '#1a1010', [s * 0.225, 0.285, 0.905], [0, 0, 0], [0.6, 1.4, 0.7]); P(isi, B.helai([[s * 0.08, 0.32, 0.92], [s * 0.2, 0.4, 0.84], [s * 0.34, 0.42, 0.66]], 0.06), 'kain', '#ffb52e');
      P(isi, B.helai([[s * 0.15, 0.32, 0.56], [s * 0.26, 0.56, 0.32], [s * 0.2, 0.72, 0.02], [s * 0.34, 0.86, -0.12]], 0.075, 0.03, 14, 8), 'logam', EMAS);
      P(isi, B.helai([[s * 0.12, 0.12, 1.3], [s * 0.4, 0.2, 1.42], [s * 0.56, 0.02, 1.2], [s * 0.72, 0.12, 1.0]], 0.032, 0.05, 14), 'kain', '#ffd23f'); P(isi, B.bola(0.04, 8, 6), 'kain', '#0f5a3a', [s * 0.08, 0.24, 1.27]);
      for (const [y, z] of [[0.16, 0.42], [-0.02, 0.4], [-0.18, 0.45]]) P(isi, B.helai([[s * 0.24, y, z + 0.1], [s * 0.42, y * 1.2, z - 0.08], [s * 0.5, y * 1.6, z - 0.34]], 0.075), 'kain', y > 0 ? '#ff5a2a' : '#ff8f2e');
    }
    for (let i = 0; i < 5; i++) P(isi, B.kerucut(0.07, 0.24, 6), 'kain', '#ff5a2a', [0, 0.34 - Math.abs(i - 1) * 0.02, 0.42 - i * 0.2], [-0.5, 0, 0]);
    for (const s of [-1, 1]) rodaKayu(body, s * 0.5, 0.42, 0, 0.36, '#b3202e', EMAS, 'kilap');
    P(body, B.balok(0.8, 0.18, 0.95, 0.05), 'kilap', '#b3202e', [0, 0.42, -0.1]); P(body, B.balok(0.84, 0.05, 1.0, 0.02), 'logam', EMAS, [0, 0.52, -0.1]);
    for (const s of [-1, 1]) { P(body, B.tabung(0.015, 0.015, 1.0, 6), 'kain', '#6b3a1a', [s * 0.7, 0.6, -0.55]); P(body, B.bola(0.16, 14, 10), 'kilap', '#e8283c', [s * 0.7, 1.1, -0.55], [0, 0, 0], [1, 0.85, 1]); for (const y of [0.98, 1.22]) P(body, B.tabung(0.07, 0.07, 0.04, 12), 'logam', EMAS, [s * 0.7, y, -0.55]); }
    ujung = 1.4;
  } else if (sk === 'bajak') {        // meriam kapal
    P(isi, B.putar([[0, -0.6], [0.07, -0.58], [0.06, -0.5], [0.24, -0.44], [0.29, -0.3], [0.27, 0.1], [0.21, 0.85], [0.27, 0.93], [0.27, 1.02], [0.16, 1.02], [0.14, 0.7]], 28), 'logam', '#6d7280', [0, 0, 0], [HP, 0, 0]);
    for (const [z, r] of [[-0.28, 0.295], [0.1, 0.275], [0.5, 0.25]]) P(isi, B.cincin(r, 0.026), 'logam', EMAS, [0, 0, z]);
    tb(isi, 0.15, 0.15, 0.02, 'kain', '#15161a', 0, 0, 0.8); tengkorak(isi, [0, 0.3, 0.02], 0.09);
    const ky = motif('kayu', '#a3683a', '#7a4826', '#4f2c14');
    for (const s of [-1, 1]) { P(body, B.lempeng([[-0.62, 0], [0.5, 0], [0.5, 0.52], [0.18, 0.56], [0.02, 0.4], [-0.28, 0.36], [-0.32, 0.22], [-0.62, 0.18]], 0.1), ky, null, [s * 0.33, 0.14, 0], [0, -HP, 0], 1, [1.4, 1.4]); for (const z of [-0.4, 0.34]) { P(body, B.tabung(0.17, 0.17, 0.1, 20), 'kain', '#6b3f20', [s * 0.45, 0.17, z], [0, 0, HP]); P(body, B.tabung(0.05, 0.05, 0.13, 10), 'logam', EMAS, [s * 0.45, 0.17, z], [0, 0, HP]); } }
    P(body, B.balok(0.6, 0.1, 1.0), ky, null, [0, 0.24, 0], [0, 0, 0], 1, [2, 2]);
    P(body, B.putar([[0.17, 0], [0.225, 0.2], [0.225, 0.3], [0.17, 0.5], [0, 0.5]], 20), ky, null, [-0.74, 0, -0.42], [0, 0, 0], 1, [3, 1]); for (const y of [0.08, 0.42]) P(body, B.cincin(0.2, 0.018), 'logam', GELAP, [-0.74, y, -0.42], [HP, 0, 0]);
    peluru('#343842');
    P(body, B.tabung(0.022, 0.026, 1.9, 8), 'kain', '#6b3f20', [0.52, 0.95, -0.7]); P(body, B.balok(0.72, 0.46, 0.02), 'kain', '#23202a', [0.16, 1.62, -0.7]); tengkorak(body, [0.16, 1.68, -0.68], 0.12); tengkorak(body, [0.16, 1.68, -0.72], 0.12);
    ujung = 1.05; apiZ = -0.2;
  } else if (sk === 'roket') {        // peluncur roket
    P(isi, B.balok(0.72, 0.5, 0.85, 0.05), 'kilap', '#e9edf3', [0, 0, 0.12]); P(isi, B.balok(0.74, 0.1, 0.87, 0.02), 'kilap', '#ff5a2a', [0, 0.1, 0.12]);
    for (const x of [-0.18, 0.18]) for (const y of [-0.12, 0.12]) { tb(isi, 0.125, 0.125, 0.08, 'kilap', '#2a303c', x, y, 0.55); tb(isi, 0.085, 0.085, 0.34, 'kilap', '#ffffff', x, y, 0.62); P(isi, B.kerucut(0.088, 0.24, 18), 'kilap', '#ff3a3a', [x, y, 0.9], [HP, 0, 0]); P(isi, B.cincin(0.088, 0.012), 'nyala', '#5ad8ff', [x, y, 0.74]); }
    for (const x of [-0.18, 0.18]) for (const y of [-0.12, 0.12]) tb(isi, 0.07, 0.1, 0.12, 'logam', GELAP, x, y, -0.34);
    P(isi, B.tabung(0.09, 0.09, 0.1, 14), 'kilap', '#2a303c', [0.42, 0.18, 0.2], [HP, 0, 0]); P(isi, B.bola(0.075), 'nyala', '#5ad8ff', [0.42, 0.18, 0.27]);
    P(body, B.tabung(0.32, 0.5, 0.28, 24), 'kilap', '#4a5568', [0, 0.14, 0]); P(body, B.cincin(0.42, 0.03), 'nyala', '#5ad8ff', [0, 0.2, 0], [HP, 0, 0]); for (const s of [-1, 1]) P(body, B.balok(0.1, 0.62, 0.3, 0.03), 'kilap', '#6b778c', [s * 0.42, 0.52, -0.05]);
    for (let i = 0; i < 4; i++) { const a = i * HP + PI / 4; P(body, B.balok(0.16, 0.12, 0.4, 0.03), 'kilap', '#4a5568', [Math.cos(a) * 0.6, 0.07, Math.sin(a) * 0.6], [0, HP - a, 0]); }
    P(body, B.tabung(0.012, 0.012, 0.6, 6), 'logam', BAJA, [-0.55, 0.62, -0.45]); P(body, B.putar([[0, 0], [0.12, 0.02], [0.2, 0.1], [0.19, 0.11], [0, 0.04]], 20), 'kilap', '#ffffff', [-0.55, 0.95, -0.42], [0.9, 0, 0]);
    ujung = 1.05; apiZ = null;
  } else {                            // klasik (perunggu) dan tentara (howitzer loreng)
    const tn = sk === 'tentara', kn = tn ? motif('camo', '#6b7340', '#3f4a28', '#a08a55', '#2a2f1e') : null, br = '#c98f4e';
    if (tn) {
      P(isi, B.putar([[0, -0.45], [0.2, -0.45], [0.2, -0.1], [0.13, 0.0], [0.105, 1.05], [0.17, 1.07], [0.17, 1.28], [0.09, 1.28]], 24), kn, null, [0, 0, 0], [HP, 0, 0], 1, [2, 4]); P(isi, B.balok(0.18, 0.12, 0.7), 'kilap', '#4a5232', [0, -0.17, 0.28]); P(isi, B.balok(0.3, 0.3, 0.2), 'kilap', '#3f4a28', [0, 0, -0.4]);
      P(isi, B.lempeng([[-0.62, -0.32], [-0.14, -0.4], [-0.14, 0.13], [0.14, 0.13], [0.14, -0.4], [0.62, -0.32], [0.68, 0.24], [0.42, 0.44], [-0.42, 0.44], [-0.68, 0.24]], 0.05), kn, null, [0, 0, 0.08], [-0.12, 0, 0], 1, [1.2, 1.2]);
      ujung = 1.3; apiZ = null;
      for (const s of [-1, 1]) { P(body, B.tabung(0.34, 0.34, 0.2, 26), 'kain', '#2b2d28', [s * 0.62, 0.34, 0.02], [0, 0, HP]); P(body, B.tabung(0.2, 0.2, 0.22, 20), 'kilap', '#6b7340', [s * 0.62, 0.34, 0.02], [0, 0, HP]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; P(body, B.bola(0.025, 6, 5), 'logam', BAJA, [s * 0.735, 0.34 + Math.cos(a) * 0.12, 0.02 + Math.sin(a) * 0.12]); } P(body, B.balok(0.12, 0.12, 1.1), 'kilap', '#4a5232', [s * 0.3, 0.24, -0.55], [0.18, s * 0.22, 0]); }
      P(body, B.balok(0.95, 0.16, 0.4), 'kilap', '#4a5232', [0, 0.42, 0]);
      for (let i = 0; i < 4; i++) { P(body, B.tabung(0.065, 0.065, 0.28, 14), 'logam', EMAS, [-0.62 + i * 0.15, 0.14, -0.62]); P(body, B.kerucut(0.065, 0.16, 14), 'kilap', '#8a3a2a', [-0.62 + i * 0.15, 0.36, -0.62]); }
      P(body, B.balok(0.4, 0.24, 0.28, 0.02), kn, null, [0.66, 0.13, -0.6], [0, 0.3, 0], 1, [2, 2]);
    } else {
      P(isi, B.putar([[0, -0.56], [0.08, -0.54], [0.07, -0.46], [0.25, -0.42], [0.3, -0.25], [0.28, 0.15], [0.23, 0.8], [0.3, 0.88], [0.31, 0.98], [0.19, 0.99], [0.17, 0.7]], 30), 'logam', lvl >= 3 ? EMAS : br, [0, 0, 0], [HP, 0, 0]);
      tb(isi, 0.18, 0.18, 0.02, 'kain', '#1a1410', 0, 0, 0.76);
      for (const [z, r] of [[-0.24, 0.31], [0.14, 0.29], [0.5, 0.265]]) P(isi, B.cincin(r, 0.03), 'logam', '#e8c07a', [0, 0, z]); for (const s of [-1, 1]) P(isi, B.helai([[s * 0.1, 0.27, 0.1], [s * 0.12, 0.42, 0.2], [s * 0.1, 0.27, 0.32]], 0.03, 0.9), 'logam', '#e8c07a');
      const ky = motif('kayu', '#a86a3a', '#7a4826', '#5a3418');
      for (const s of [-1, 1]) { rodaKayu(body, s * 0.52, 0.42, 0, 0.38, '#8a5530', '#5a6070'); P(body, B.balok(0.13, 0.2, 1.15, 0.03), ky, null, [s * 0.26, 0.42, -0.16], [0.16, 0, 0], 1, [2, 2]); }
      P(body, B.balok(0.9, 0.12, 0.16), ky, null, [0, 0.42, 0], [0, 0, 0], 1, [3, 1]); P(body, B.balok(0.5, 0.1, 0.4), ky, null, [0, 0.36, -0.4], [0, 0, 0], 1, [2, 2]); peluru('#3b404c'); ujung = 1.02; apiZ = -0.3;
    }
  }
  let api = null;
  if (apiZ !== null) { P(isi, B.tali([[0, 0.24, apiZ], [0.02, 0.36, apiZ - 0.04], [-0.03, 0.42, apiZ - 0.1]], 0.014), 'kain', '#f4e4c0'); api = gerak(isi, [-0.03, 0.44, apiZ - 0.1]); P(api, B.bola(0.055, 8, 6), 'nyala', '#ffcf4a'); P(api, B.bola(0.03, 6, 5), 'nyala', '#ffffff', [0, 0.02, 0.03]); }
  const kilat = kilatan(isi, ujung + 0.05, 0.42, '#ffb040');
  return rangka(root, { mundur: 4, putarV: 6, kilat, muzzle: moncong(isi, 0, 0, ujung + 0.05),
    tick() { const r = this.recoil; tg.rotation.x = -0.42 - r * 0.12; tg.position.z = -0.05 - r * 0.2; if (api) api.scale.setScalar(0.8 + Math.sin(this.time * 21) * 0.3); } });
}

/* =============================== penyihir es =============================== */
function penyihir(root, lvl, sk) {
  const body = gerak(root);
  let f;
  if (sk === 'salju') {               // manusia salju
    const W = '#f7fbff', g = grup(body);
    P(g, B.bola(0.42, 24, 18), 'kain', W, [0, 0.68, 0], [0, 0, 0], [1, 0.88, 1]); P(g, B.bola(0.31, 24, 18), 'kain', W, [0, 1.18, 0]);
    const head = grup(g, [0, 1.62, 0]); P(head, B.bola(0.28, 24, 18), 'kain', W);
    for (const s of [-1, 1]) { P(head, B.bola(0.042, 10, 8), 'kilap', '#1f2028', [s * 0.1, 0.06, 0.245]); P(head, B.bola(0.014, 6, 5), 'nyala', '#ffffff', [s * 0.1 - 0.012, 0.075, 0.284]); P(head, B.bola(0.05, 8, 6), 'kain', '#ffb9c4', [s * 0.17, -0.05, 0.2], [0, 0, 0], [1, 0.7, 0.4]); P(head, B.helai([[s * 0.05, 0.14, 0.25], [s * 0.1, 0.17, 0.24], [s * 0.16, 0.13, 0.22]], 0.02), 'kain', '#4a3020'); }
    P(head, B.helai([[0, 0, 0.24], [0.01, 0.0, 0.42], [0.03, -0.03, 0.6]], 0.055), 'kain', '#ff8a2a'); for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.1; P(head, B.bola(0.02, 6, 5), 'kilap', '#1f2028', [Math.sin(a) * 0.17, -0.12 + a * a * 0.12, Math.cos(a) * 0.25]); }
    for (const [y, z] of [[1.3, 0.285], [1.16, 0.31], [1.02, 0.29]]) P(g, B.bola(0.033, 8, 6), 'kilap', '#1f2028', [0, y, z]);
    P(head, B.tabung(0.34, 0.34, 0.03, 28), 'kain', '#2a2a38', [0, 0.2, -0.02], [-0.1, 0, 0.08]); P(head, B.tabung(0.24, 0.21, 0.32, 24), 'kain', '#2a2a38', [-0.015, 0.36, -0.035], [-0.1, 0, 0.08]); P(head, B.tabung(0.222, 0.22, 0.07, 24), 'kain', '#d8303c', [-0.005, 0.25, -0.025], [-0.1, 0, 0.08]);
    for (const s of [-1, 1]) P(head, B.lempeng([[0, 0], [0.06, 0.06], [0.14, 0.03], [0.12, -0.04], [0.05, -0.05]], 0.02, true), 'kain', '#3f9a3a', [0.12, 0.27, 0.19], [0, 0.5, s > 0 ? 0.3 : 2.4]); P(head, B.bola(0.03, 8, 6), 'kilap', '#ff3040', [0.12, 0.27, 0.22]);
    const sy = motif('garis', '#d8303c', '#ffffff'); P(g, B.cincin(0.22, 0.075), sy, null, [0, 1.41, 0], [HP, 0, 0], 1, [6, 1]); P(g, B.helai([[0.12, 1.4, 0.2], [0.2, 1.2, 0.33], [0.16, 0.95, 0.38]], 0.075, 0.9, 9, 6), sy, null, [0, 0, 0], [0, 0, 0], 1, [1, 3]);
    // tangan ranting
    const lengan = {};
    for (const s of [-1, 1]) { const sh = gerak(g, [s * 0.26, 1.24, 0]); P(sh, B.tabung(0.024, 0.03, 0.26, 7), 'kain', '#6b4426', [0, -0.13, 0]); const el = gerak(sh, [0, -0.26, 0]); P(el, B.tabung(0.018, 0.024, 0.26, 7), 'kain', '#6b4426', [0, -0.13, 0]); P(el, B.bola(0.075, 10, 8), 'kain', '#d8303c', [0, -0.25, 0]); P(el, B.cincin(0.05, 0.025), 'kain', '#ffffff', [0, -0.18, 0], [HP, 0, 0]); lengan[s < 0 ? 'L' : 'R'] = { sh, el }; }
    f = { g, head, lengan };
  } else f = TOKOH[{ klasik: 'penyihirEs', anime: 'bintang' }[sk] || sk](body, 0, lvl, sk === 'badut' ? 3 : undefined);
  // tongkat di tangan kanan
  const tk = gerak(body, [0.5, 1.0, 0.24]), tg = { klasik: '#e8eef6', badut: '#ff5fae', anime: '#ffffff', salju: '#8a5a34', ratu: '#dff6ff' }[sk];
  P(tk, B.tabung(0.024, 0.03, 1.3, 10), sk === 'salju' ? 'kain' : 'kilap', tg, [0, 0.0, 0]);
  const orb = gerak(tk, [0, 0.82, 0]); let bola = '#a9ecff';
  if (sk === 'anime') { P(orb, B.lempeng(bintang5(0.2), 0.08), 'nyala', '#ffe05a'); P(tk, B.cincin(0.27, 0.025), 'logam', '#ff8fd0', [0, 0.82, 0]); for (const s of [-1, 1]) P(tk, B.helai([[s * 0.04, 0.62, 0], [s * 0.22, 0.72, 0], [s * 0.4, 0.92, 0]], 0.055), 'kilap', '#ffffff'); pita(tk, [0, 0.56, 0.02], '#ff5fae', 0.11); bola = '#ffc4f4'; }
  else if (sk === 'badut') { P(orb, B.bola(0.17), 'kilap', '#ff5fae'); P(orb, B.lempeng(bintang5(0.11), 0.05), 'nyala', '#ffe04a', [0, 0, 0.17]); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; P(tk, B.helai([[0, 0.6, 0], [Math.cos(a) * 0.12, 0.62, Math.sin(a) * 0.12], [Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2]], 0.045), 'kain', ['#5ad8ff', '#ffe04a', '#7ce05a'][i % 3]); } }
  else if (sk === 'salju') { for (const [x, z] of [[-0.1, 0], [0.08, 0.05], [0, -0.09]]) P(tk, B.helai([[0, 0.6, 0], [x, 0.74, z], [x * 2.1, 0.92, z * 2.1]], 0.03), 'kain', '#8a5a34'); for (let i = 0; i < 6; i++) { P(orb, B.balok(0.022, 0.4, 0.022, 0.005), 'nyala', '#dff8ff', [0, 0, 0], [0, 0, i / 6 * PI * 2]); } P(orb, B.permata(0.09), 'kilap', '#8fe0ff'); }
  else { P(orb, B.permata(0.17 + lvl * 0.012), 'kilap', '#8fe4ff', [0, 0, 0], [0, 0, 0], [0.8, 1.35, 0.8]); P(orb, B.permata(0.09), 'nyala', '#ffffff', [0, 0, 0], [0, 0, 0], [0.8, 1.35, 0.8]); for (let i = 0; i < 4; i++) { const a = i * HP; P(tk, B.helai([[0, 0.58, 0], [Math.cos(a) * 0.16, 0.7, Math.sin(a) * 0.16], [Math.cos(a) * 0.14, 0.94, Math.sin(a) * 0.14]], 0.036), sk === 'ratu' ? 'kilap' : 'logam', sk === 'ratu' ? '#bfeeff' : EMAS); } }
  // bola sihir di tangan kiri dan serpihan yang mengitar
  const sihir = gerak(body, [-0.36, 1.2, 0.42]); P(sihir, B.bola(0.075, 12, 9), 'nyala', '#ffffff'); P(sihir, B.bola(0.13, 14, 10), 'kaca', bola);
  const orbit = gerak(root, [0, 1.15, 0]); for (let i = 0; i < 2 + lvl * 2; i++) { const a = i / (2 + lvl * 2) * PI * 2; if (sk === 'anime') P(orbit, B.lempeng(bintang5(0.07), 0.03), 'nyala', i % 2 ? '#ffe05a' : '#ff8fd0', [Math.cos(a) * 0.8, Math.sin(i * 2) * 0.2, Math.sin(a) * 0.8]); else P(orbit, B.permata(0.06), 'kilap', i % 2 ? '#bff2ff' : '#7fd6ff', [Math.cos(a) * 0.8, Math.sin(i * 2) * 0.2, Math.sin(a) * 0.8], [0, 0, 0], [0.7, 1.5, 0.7]); }
  return rangka(root, { body, fig: f, mundur: 5, putarV: 8, muzzle: moncong(orb, 0, 0, 0), pegang: { R: [tk, v3(0, -0.05, 0)], L: [sihir, v3(0, -0.12, -0.05)] },
    tick(dt) { orbit.rotation.y += dt * 0.9; orb.rotation.y += dt * 1.6; orb.scale.setScalar(1 + this.recoil * 0.5); tk.rotation.x = this.recoil * 0.35; tk.position.y = 1.0 + this.recoil * 0.06; sihir.position.y = 1.2 + Math.sin(this.time * 3) * 0.03; sihir.scale.setScalar(1 + this.recoil * 0.5); } });
}

/* =============================== alkemis =============================== */
function alkemis(root, lvl, sk) {
  const body = gerak(root);
  const f = TOKOH[{ klasik: 'alkemis' }[sk] || sk](body, 0.25, lvl);
  const col = { klasik: '#8dff4d', dokter: '#4dffd0', merlin: '#c07aff', wabah: '#a6ff3a', labu: '#ff9a2a' }[sk];
  // botol di tangan kanan, terangkat siap dilempar
  const bt = gerak(body, [0.42, 1.36, 0.28]);
  P(bt, B.bola(0.125), 'nyala', col, [0, 0, 0], [0, 0, 0], [0.9, 0.78, 0.9]); P(bt, B.putar([[0, -0.13], [0.09, -0.12], [0.145, -0.02], [0.13, 0.06], [0.05, 0.13], [0.045, 0.22], [0.06, 0.23]], 20), 'kaca', '#e8fbff'); P(bt, B.tabung(0.045, 0.04, 0.07, 10), 'kain', '#b98048', [0, 0.25, 0]);
  if (sk === 'dokter') { P(bt, B.balok(0.03, 0.1, 0.02), 'kain', '#ff4a55', [0, 0, 0.135]); P(bt, B.balok(0.1, 0.03, 0.02), 'kain', '#ff4a55', [0, 0, 0.135]); } if (sk === 'wabah' || sk === 'labu') tengkorak(bt, [0, 0.0, 0.13], 0.045);
  // benda di tangan kiri
  const kr = gerak(body, [-0.42, 1.02, 0.3]);
  if (sk === 'merlin') { kr.position.set(-0.46, 1.0, 0.24); P(kr, B.helai([[0, -0.64, 0], [0.03, 0, 0], [-0.02, 0.6, 0], [0.1, 0.82, 0.02], [0.2, 0.7, 0.03], [0.1, 0.62, 0.02]], 0.04, 0.55, 26, 9), 'kain', '#7a5030'); P(kr, B.bola(0.075), 'nyala', '#c07aff', [0.08, 0.73, 0.02]); }
  else if (sk === 'dokter') { P(kr, B.tabung(0.055, 0.055, 0.3, 14), 'kaca', '#e8fbff', [0, 0.06, 0.05], [HP - 0.4, 0, 0]); P(kr, B.tabung(0.045, 0.045, 0.2, 14), 'nyala', col, [0, 0.05, 0.03], [HP - 0.4, 0, 0]); P(kr, B.tabung(0.008, 0.012, 0.22, 6), 'logam', BAJA, [0, 0.15, 0.28], [HP - 0.4, 0, 0]); P(kr, B.tabung(0.07, 0.07, 0.02, 14), 'kilap', '#ffffff', [0, -0.01, -0.13], [HP - 0.4, 0, 0]); }
  else if (sk === 'wabah') { P(kr, B.tabung(0.018, 0.022, 1.25, 8), 'kain', '#5a3820', [0, 0, 0]); P(kr, B.putar([[0.06, 0], [0.11, 0.06], [0.11, 0.2], [0.05, 0.28], [0, 0.3]], 6), 'kaca', '#d8ffb0', [0, 0.62, 0]); P(kr, B.bola(0.065), 'nyala', col, [0, 0.74, 0]); for (const y of [0.63, 0.88]) P(kr, B.tabung(0.075, 0.1, 0.05, 6), 'logam', TEMBAGA, [0, y, 0]); }
  else if (sk === 'labu') { P(kr, B.tali([[0, 0.0, 0], [0, -0.06, 0.03], [0, -0.12, 0]], 0.012), 'kain', '#2a1c14'); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; P(kr, B.bola(0.1, 10, 8), 'kilap', '#ff8a1f', [Math.cos(a) * 0.055, -0.24, Math.sin(a) * 0.055], [0, -a, 0], [1, 1.1, 0.7]); } P(kr, B.bola(0.09), 'nyala', '#ffe04a', [0, -0.15, 0], [0, 0, 0], [1, 0.4, 1]); }
  else { P(kr, B.balok(0.26, 0.34, 0.07, 0.015), 'kain', '#8a3a2a', [0, 0.06, 0], [-0.5, 0, 0]); P(kr, B.balok(0.23, 0.31, 0.075, 0.005), 'kain', '#fff3d4', [0.012, 0.06, 0], [-0.5, 0, 0]); P(kr, B.permata(0.05), 'nyala', col, [0, 0.09, 0.055], [-0.5, 0, 0]); }
  // kuali atau meja kerja di samping
  const m = grup(root, [-0.55, 0.34, -0.45]);
  if (lvl >= 1) {
    if (sk === 'dokter') { P(m, B.balok(0.4, 0.05, 0.3), 'logam', BAJA, [0, 0.4, 0]); for (const x of [-0.16, 0.16]) for (const z of [-0.1, 0.1]) P(m, B.tabung(0.013, 0.013, 0.4, 6), 'logam', BAJA, [x, 0.2, z]); [['#4dffd0', -0.12], ['#ff6ac0', 0], ['#ffd23f', 0.12]].forEach(([c, x], i) => { P(m, B.tabung(0.04, 0.05, 0.14 + i * 0.03, 12), 'nyala', c, [x, 0.49, 0]); P(m, B.tabung(0.05, 0.06, 0.24 + i * 0.03, 12), 'kaca', '#f0fcff', [x, 0.54, 0]); }); }
    else { P(m, B.putar([[0.12, 0.04], [0.25, 0.12], [0.29, 0.26], [0.24, 0.38], [0.28, 0.42], [0.27, 0.44], [0.2, 0.38]], 22), 'logam', sk === 'merlin' ? EMAS : GELAP); P(m, B.tabung(0.22, 0.22, 0.02, 20), 'nyala', col, [0, 0.38, 0]); for (const [x, z, r] of [[0.07, 0.05, 0.05], [-0.09, 0.02, 0.035], [0, -0.1, 0.04]]) P(m, B.bola(r, 8, 6), 'nyala', '#f4ffd8', [x, 0.4, z]); for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; P(m, B.tabung(0.03, 0.02, 0.12, 6), 'logam', GELAP, [Math.cos(a) * 0.16, 0.05, Math.sin(a) * 0.16]); } }
  }
  const gel = []; for (let i = 0; i < 2 + lvl; i++) { const g = gerak(root); P(g, B.bola(0.04, 8, 6), 'nyala', col); gel.push(g); }
  return rangka(root, { body, fig: f, mundur: 4, muzzle: moncong(bt, 0, 0.05, 0), pegang: { R: [bt, v3(0.02, -0.13, -0.05)], L: [kr, v3(0, sk === 'klasik' ? -0.08 : 0, -0.04)] },
    tick() {
      const r = this.recoil; bt.position.set(0.42 - r * 0.16, 1.36 - r * 0.12, 0.28 + r * 0.28); bt.rotation.x = r * 1.3;
      gel.forEach((g, i) => { const t = (this.time * 0.5 + i / gel.length) % 1; if (lvl >= 1) g.position.set(-0.55 + Math.sin(i * 9 + t * 4) * 0.12, 0.8 + t * 0.7, -0.45 + Math.cos(i * 5) * 0.1); else g.position.set(0.42 + Math.sin(i * 7) * 0.05, 1.6 + t * 0.4, 0.28); g.scale.setScalar(Math.max(0.05, 1 - t)); });
    } });
}

/* =============================== menara petir =============================== */
function zigzag(g, col, pos, rot, s = 1) { P(g, B.lempeng([[0.02, 0.2], [-0.09, -0.02], [-0.01, -0.02], [-0.05, -0.22], [0.09, 0.04], [0.01, 0.04], [0.09, 0.2]], 0.03), 'nyala', col, pos, rot, s); }
function petir(root, lvl, sk) {
  const body = grup(root, [0, 0.34, 0]), H = 1.25 + lvl * 0.14, orb = gerak(root, [0, 0.34 + H + 0.28, 0]), putar = gerak(root, [0, 0.34 + H + 0.28, 0]), gir = [], uap = [];
  let c = '#7fe6ff';
  if (sk === 'steampunk') {
    c = '#ffc65a';
    P(body, B.putar([[0.52, 0], [0.5, 0.1], [0.34, 0.2], [0.3, 0.5], [0.34, 0.56], [0.24, 0.62], [0.2, H]], 26), 'logam', EMAS); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; P(body, B.bola(0.028, 6, 5), 'logam', TEMBAGA, [Math.cos(a) * 0.46, 0.13, Math.sin(a) * 0.46]); }
    for (let i = 0; i < 9; i++) P(body, B.cincin(0.27 - i * 0.004, 0.026), 'logam', TEMBAGA, [0, 0.68 + i * 0.06, 0], [HP, 0, 0]);
    // pengukur tekanan, pipa, gir
    P(body, B.tabung(0.14, 0.14, 0.06, 24), 'logam', TEMBAGA, [0, 0.38, 0.32], [HP, 0, 0]); P(body, B.tabung(0.115, 0.115, 0.065, 24), 'kain', '#fff6dc', [0, 0.38, 0.325], [HP, 0, 0]); P(body, B.balok(0.014, 0.09, 0.01, 0.003), 'kain', '#d8262f', [0.02, 0.405, 0.36], [0, 0, -0.6]); for (let i = 0; i < 7; i++) { const a = -0.6 + i * 0.73; P(body, B.balok(0.008, 0.025, 0.01, 0.002), 'kain', '#2a2420', [Math.cos(a) * 0.092, 0.38 + Math.sin(a) * 0.092, 0.358], [0, 0, a - HP]); }
    for (const s of [-1, 1]) { P(body, B.tali([[s * 0.3, 0.15, -0.2], [s * 0.52, 0.3, -0.24], [s * 0.5, 0.9, -0.2], [s * 0.22, 1.1, -0.06]], 0.045), 'logam', TEMBAGA); P(body, B.tabung(0.065, 0.065, 0.06, 12), 'logam', EMAS, [s * 0.505, 0.6, -0.22]); }
    for (const [x, y, z, r, n, v] of [[-0.44, 0.45, 0.24, 0.24, 10, 1], [-0.2, 0.86, 0.3, 0.15, 8, -1.6], [0.42, 0.62, 0.24, 0.2, 9, -1.2]]) { const g = gerak(body, [x, y, z]); P(g, B.cincin(r * 0.8, r * 0.17, PI * 2, 6, 24), 'logam', x > 0 ? TEMBAGA : EMAS, [0, 0, 0], [0, 0, 0], [1, 1, 0.8]); for (let i = 0; i < n; i++) { const a = i / n * PI * 2; P(g, B.balok(r * 0.26, r * 0.26, 0.05, 0.008), 'logam', x > 0 ? TEMBAGA : EMAS, [Math.cos(a) * r * 1.03, Math.sin(a) * r * 1.03, 0], [0, 0, a]); } for (let i = 0; i < 3; i++) P(g, B.balok(r * 1.5, r * 0.16, 0.035, 0.008), 'logam', x > 0 ? TEMBAGA : EMAS, [0, 0, 0], [0, 0, i / 3 * PI]); P(g, B.tabung(r * 0.24, r * 0.24, 0.08, 12), 'logam', GELAP, [0, 0, 0], [HP, 0, 0]); gir.push([g, v]); }
    P(orb, B.bola(0.24), 'kaca', '#ffe9b0'); P(orb, B.bola(0.12), 'nyala', '#fff0b0'); P(orb, B.tali([[-0.05, -0.1, 0], [-0.04, 0.05, 0], [0, 0.0, 0], [0.04, 0.05, 0], [0.05, -0.1, 0]], 0.012), 'nyala', '#ff9a2a'); for (let i = 0; i < 3; i++) P(orb, B.cincin(0.255, 0.016), 'logam', EMAS, [0, 0, 0], [0, i / 3 * PI, 0]); P(orb, B.tabung(0.05, 0.09, 0.09, 12), 'logam', TEMBAGA, [0, 0.27, 0]); P(orb, B.tabung(0.1, 0.13, 0.1, 14), 'logam', TEMBAGA, [0, -0.25, 0]);
    for (let i = 0; i < 4; i++) { const u = gerak(root); P(u, B.bola(0.09, 9, 7), 'kaca', '#ffffff'); uap.push(u); }
  } else if (sk === 'robot') {        // robot listrik
    c = '#5affe0'; const M = '#4f7fe8', D = '#2a3350', W = '#eef3ff';
    for (const s of [-1, 1]) { P(body, B.balok(0.24, 0.14, 0.38, 0.05), 'kilap', D, [s * 0.2, 0.07, 0.04]); P(body, B.tabung(0.075, 0.085, 0.24, 12), 'logam', BAJA, [s * 0.2, 0.24, 0]); P(body, B.bola(0.1), 'kilap', M, [s * 0.2, 0.34, 0.02]); }
    P(body, B.balok(0.72, 0.52, 0.5, 0.12), 'kilap', M, [0, 0.66, 0]); P(body, B.balok(0.42, 0.3, 0.06, 0.05), 'kilap', D, [0, 0.68, 0.25]); zigzag(body, '#ffe85a', [0, 0.68, 0.29], [0, 0, 0], 0.62); P(body, B.balok(0.5, 0.08, 0.52, 0.03), 'kilap', W, [0, 0.43, 0]);
    for (const s of [-1, 1]) { P(body, B.bola(0.15), 'kilap', W, [s * 0.44, 0.82, 0]); P(body, B.tali([[s * 0.46, 0.8, 0], [s * 0.6, 0.62, 0.08], [s * 0.54, 0.5, 0.3]], 0.05), 'logam', GELAP); P(body, B.bola(0.12), 'kilap', M, [s * 0.54, 0.5, 0.34]); for (const q of [-1, 1]) P(body, B.helai([[s * 0.54 + q * 0.05, 0.5, 0.4], [s * 0.54 + q * 0.12, 0.52, 0.5], [s * 0.54 + q * 0.03, 0.52, 0.6]], 0.04, 0.5), 'logam', BAJA); P(body, B.bola(0.05, 8, 6), 'nyala', c, [s * 0.54, 0.5, 0.48]); }
    P(body, B.tabung(0.12, 0.15, 0.1, 16), 'logam', GELAP, [0, 0.96, 0]);
    const hd = grup(body, [0, 1.2, 0]); P(hd, B.balok(0.62, 0.42, 0.46, 0.13), 'kilap', W); P(hd, B.balok(0.5, 0.26, 0.05, 0.05), 'kilap', '#141a2c', [0, 0, 0.23]); for (const s of [-1, 1]) { P(hd, B.kapsul(0.04, 0.05), 'nyala', c, [s * 0.12, 0.02, 0.258]); P(hd, B.tabung(0.1, 0.1, 0.08, 16), 'kilap', M, [s * 0.34, 0, 0], [0, 0, HP]); P(hd, B.cincin(0.06, 0.016), 'nyala', c, [s * 0.385, 0, 0], [0, HP, 0]); } P(hd, B.cincin(0.05, 0.012, PI), 'nyala', c, [0, -0.05, 0.262], [0, 0, PI]);
    for (let i = 0; i < 3 + lvl; i++) P(body, B.cincin(0.13 - i * 0.008, 0.024), 'logam', TEMBAGA, [0, 1.43 + i * 0.05, 0], [HP, 0, 0]);
    const oy = 0.34 + 1.62 + lvl * 0.05; orb.position.y = putar.position.y = oy; P(orb, B.bola(0.13), 'nyala', c); P(orb, B.bola(0.18), 'kaca', '#d8fff8');
  } else if (sk === 'badai') {        // awan badai di atas batu bertulis
    c = '#ffe85a'; const bt = motif('bata', '#6a6488', '#8f88b0');
    P(body, B.putar([[0.5, 0], [0.46, 0.14], [0.32, 0.24], [0.26, 0.6], [0.3, H - 0.32], [0.38, H - 0.2], [0.36, H - 0.12], [0, H - 0.1]], 8), bt, null, [0, 0, 0], [0, 0.39, 0], 1, [3, 3]);
    for (let i = 0; i < 4; i++) { const a = i * HP; zigzag(body, '#8fdcff', [Math.sin(a) * 0.3, 0.62, Math.cos(a) * 0.3], [0, a, 0], 0.9); P(body, B.kristal(0.07, 0.34), 'kilap', i % 2 ? '#b08cff' : '#7fd0ff', [Math.sin(a + 0.8) * 0.56, 0, Math.cos(a + 0.8) * 0.56], [Math.cos(a) * 0.2, 0, 0.2]); }
    P(body, B.tabung(0.2, 0.2, 0.02, 20), 'nyala', '#8fdcff', [0, H - 0.09, 0]);
    for (const [x, y, z, r] of [[0, 0, 0, 0.3], [0.3, -0.04, 0.05, 0.23], [-0.31, -0.03, 0.02, 0.24], [0.12, 0.14, -0.05, 0.25], [-0.14, 0.15, 0.03, 0.23], [0.1, -0.03, 0.24, 0.2], [-0.12, -0.04, -0.23, 0.2], [0.48, -0.08, 0, 0.14], [-0.5, -0.07, 0, 0.14]]) P(orb, B.bola(r, 14, 11), 'kain', y > 0.05 ? '#e6e9ff' : '#a9acd8', [x, y, z]);
    zigzag(putar, c, [0.24, -0.34, 0.12], [0, 0.4, 0.1], 1.1); zigzag(putar, c, [-0.26, -0.32, -0.08], [0, 2.4, -0.1], 1); zigzag(putar, c, [0.02, -0.36, -0.2], [0, 1.3, 0], 0.9);
  } else if (sk === 'permen') {       // lolipop listrik
    c = '#ff8fe0';
    P(body, B.tabung(0.09, 0.11, H, 18), motif('belang', '#ffffff', '#ff4d8d'), null, [0, H / 2, 0], [0, 0, 0], 1, [1, 2.2]);
    P(body, B.putar([[0.44, 0], [0.48, 0.1], [0.4, 0.24], [0.2, 0.32], [0, 0.34]], 26), 'kain', '#8a5534'); P(body, B.putar([[0.42, 0.14], [0.45, 0.2], [0.34, 0.31], [0.16, 0.37], [0, 0.38]], 26), 'kilap', '#ffd8ee'); for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; P(body, B.kapsul(0.05, 0.05 + (i % 3) * 0.04), 'kilap', '#ffd8ee', [Math.cos(a) * 0.41, 0.15 - (i % 3) * 0.02, Math.sin(a) * 0.41]); P(body, B.kapsul(0.013, 0.05), 'kilap', ['#5ad8ff', '#ffe04a', '#7ce05a'][i % 3], [Math.cos(a * 1.4) * 0.26, 0.335, Math.sin(a * 1.4) * 0.26], [HP, a, 0]); }
    // cakram spiral
    P(orb, B.tabung(0.42, 0.42, 0.13, 36), 'kilap', '#fff4fb', [0, 0.08, 0], [HP, 0, 0]); P(orb, B.cincin(0.42, 0.065), 'kilap', '#ff4d8d', [0, 0.08, 0]);
    const sp = (t0, z) => { const q = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = t0 + u * PI * 3.2; q.push([+(Math.cos(a) * (0.03 + u * 0.36)).toFixed(3), +(0.08 + Math.sin(a) * (0.03 + u * 0.36)).toFixed(3), z]); } return q; };
    for (const z of [0.068, -0.068]) { P(orb, B.tali(sp(0, z), 0.034, 70), 'kilap', '#ff4d8d'); P(orb, B.tali(sp(PI, z), 0.034, 70), 'nyala', '#7fe8ff'); }
    pita(body, [0, H - 0.1, 0.1], '#7f5cff', 0.17); for (const [a, k] of [[0.7, '#7be0ff'], [2.8, '#fff27a'], [4.9, '#b58cff']]) { P(body, B.bola(0.13), 'kilap', k, [Math.cos(a) * 0.68, 0.13, Math.sin(a) * 0.68]); for (const s of [-1, 1]) P(body, B.kerucut(0.09, 0.13, 10), 'kilap', k, [Math.cos(a) * 0.68 + s * 0.17, 0.13, Math.sin(a) * 0.68], [0, 0, s * HP]); }
  } else {                            // klasik: kumparan Tesla
    P(body, B.putar([[0.5, 0], [0.5, 0.08], [0.36, 0.16], [0.24, 0.24], [0.2, 0.3]], 28), 'logam', '#8fa0c0'); P(body, B.tabung(0.14, 0.18, H - 0.2, 20), 'kilap', '#f2f5ff', [0, H / 2 + 0.1, 0]);
    for (let i = 0; i < 9 + lvl; i++) P(body, B.cincin(0.19 - i * 0.004, 0.026), 'logam', TEMBAGA, [0, 0.36 + i * (H - 0.45) / (9 + lvl), 0], [HP, 0, 0]);
    for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2; P(body, B.helai([[Math.cos(a) * 0.46, 0.05, Math.sin(a) * 0.46], [Math.cos(a) * 0.5, 0.5, Math.sin(a) * 0.5], [Math.cos(a) * 0.3, H * 0.9, Math.sin(a) * 0.3]], 0.05, 0.4), 'kilap', '#ffd23f'); P(body, B.bola(0.05, 8, 6), 'nyala', c, [Math.cos(a) * 0.3, H * 0.9, Math.sin(a) * 0.3]); }
    P(orb, B.cincin(0.27, 0.1, PI * 2, 14, 34), 'logam', '#dfe7f5', [0, -0.24, 0], [HP, 0, 0]); P(orb, B.bola(0.2), 'nyala', c, [0, 0, 0]); P(orb, B.bola(0.27), 'kaca', '#d8f6ff', [0, 0, 0]);
  }
  if (sk !== 'badai') for (let i = 0; i < 3 + lvl; i++) { const a = i / (3 + lvl) * PI * 2; zigzag(putar, i % 2 ? '#ffffff' : c, [Math.cos(a) * 0.56, Math.sin(i * 2.1) * 0.14, Math.sin(a) * 0.56], [0, -a, 0.4], 0.55); }
  if (lvl >= 2 && sk !== 'permen' && sk !== 'badai') P(putar, B.cincin(0.62, 0.016), 'nyala', c, [0, 0, 0], [HP - 0.25, 0, 0]);
  const y0 = orb.position.y;
  return rangka(root, { mundur: 4, putarV: 6, napas: 0, muzzle: moncong(orb, 0, 0.05, 0),
    tick(dt) { putar.rotation.y += dt * (1.3 + this.flash * 14); putar.scale.setScalar(1 + this.flash * 0.35); orb.position.y = y0 + Math.sin(this.time * 2.4) * (sk === 'badai' ? 0.05 : 0.012); orb.scale.setScalar(1 + this.flash * 0.22); for (const [g, v] of gir) g.rotation.z += dt * v * (1 + this.flash * 5); uap.forEach((u, i) => { const t = (this.time * 0.45 + i / 4) % 1; u.position.set((i % 2 ? 0.5 : -0.5) + Math.sin(t * 5 + i) * 0.06, 1.3 + t * 0.9, -0.24); u.scale.setScalar(0.4 + t * 1.6); }); } });
}

/* =============================== penembak jitu =============================== */
// Tiarap di tanah: badan menempel di alas, dada terangkat, laras bertumpu bipod.
function jitu(root, lvl, sk) {
  const body = gerak(root);
  const D = {
    klasik: { tk: 'ghillie', bj: motif('tambal', '#5b7a35', '#3f5a26', '#87a04e', '#7a6a3a'), sp: '#3a2e20', sj: ['#5a4a30', '#3a3f34'] },
    tentara: { tk: 'tentara', v: 'gurun', bj: motif('camo', '#d8bd88', '#b08d55', '#efdcb0', '#8a6a3f'), sp: '#7a5a34', sj: ['#c9a868', '#8a7348'] },
    salju: { tk: 'arktik', bj: motif('camo', '#f4f8fb', '#c3d0da', '#dfe8ee', '#9fb0bd'), sp: '#dfe6ec', sj: ['#f2f6fa', '#b8c6d2'] },
    agen: { tk: 'agen', bj: '#23252e', sp: '#15161b', sj: ['#23252e', '#3a3d4a'] },
    anime: { tk: 'siber', bj: '#2c2f4a', sp: '#f4f6ff', sj: ['#f4f6ff', '#ff5fd0'] }
  }[sk];
  const [bm, bc] = typeof D.bj === 'string' ? ['kain', D.bj] : [D.bj, null];
  // tokoh penuh hanya dipakai kepalanya; badan tiarap dibuat sendiri
  const tb2 = grup(body, [0, 0, 0]);
  let head;
  if (TOKOH[D.tk]) { const f = TOKOH[D.tk](tb2, 0, 0, D.v); head = f.head; tb2.remove(f.g); }
  else {
    const f = figur(tb2, { kulit: sk === 'salju' ? '#f0c4a0' : '#e0ab7c', tanpaHidung: sk === 'salju' ? 1 : 0, wajah: sk === 'agen' ? { mulut: 'datar', brow: '#1f1712', marah: 1, brewok: '#3a2a20' } : { iris: sk === 'salju' ? '#3a7ab8' : '#4a5a24', marah: 1, sipit: 1, mulut: 'datar', brow: sk === 'salju' ? '#d8c08a' : '#2c1c10', loreng: sk === 'klasik' ? ['#4a6a2a', '#2f4a1c'] : null } }); head = f.head; tb2.remove(f.g);
    if (sk === 'klasik') {            // tudung ghillie: rumbai rumput dan daun
      P(head, B.kubah(0.36, 2.0, 24), D.bj, null, [0, 0.02, -0.03], [-0.62, 0, 0], 1, [4, 2]);
      for (let i = 0; i < 40; i++) { const a = i * 2.4, t = 0.12 + (i / 40) * 1.45, r = 0.36, x = Math.sin(t) * Math.cos(a) * r, y = Math.cos(t) * r, z = Math.sin(t) * Math.sin(a) * r; if (z > 0.17 && y < 0.24) continue; P(head, B.helai([[0, 0, 0], [0.02, 0.09, 0], [0.09, 0.14, 0.02]], 0.035, 0.05, 5, 5), 'kain', ['#6f9a3c', '#4d7a2c', '#a3b45a', '#8a7440'][i % 4], [x, y + 0.02, z - 0.03], [z * 2.4, a, -x * 2.4], 1.15); }
    } else if (sk === 'salju') {      // tudung bulu putih dan kacamata ski
      P(head, B.kubah(0.37, 2.1, 26), 'kain', '#f4f8fb', [0, 0.02, -0.035], [-0.62, 0, 0]);
      for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; P(head, B.bola(0.07, 8, 6), 'kain', i % 2 ? '#ffffff' : '#e3ebf1', [Math.cos(a) * 0.325, Math.sin(a) * 0.33, 0.11 - Math.sin(a) * 0.1]); }
      P(head, B.balok(0.46, 0.17, 0.1, 0.05), 'kilap', '#2f6fd8', [0, 0.02, 0.29]); P(head, B.balok(0.4, 0.12, 0.05, 0.04), 'kilap', '#ffb13a', [0, 0.02, 0.335]); P(head, B.putar([[0.12, -0.3], [0.27, -0.2], [0.325, -0.1], [0.31, -0.09]], 24), 'kain', '#d8303c', [0, 0, 0.015]);
    } else {                          // agen: rambut klimis, kacamata hitam, topi fedora
      rambut(head, '#1f1814', { turun: 1.9 });
      for (const s of [-1, 1]) P(head, B.balok(0.18, 0.12, 0.05, 0.03), 'kilap', '#0f1014', [s * 0.115, 0.015, 0.31], [0, s * 0.28, 0]); P(head, B.balok(0.08, 0.025, 0.03), 'kilap', '#0f1014', [0, 0.04, 0.335]);
      P(head, B.putar([[0.32, 0.02], [0.5, 0.0], [0.5, 0.025], [0.32, 0.05]], 30), 'kain', '#2a2c36', [0, 0.13, -0.01], [-0.1, 0, 0], [0.92, 1, 1.05]); P(head, B.putar([[0.33, 0], [0.31, 0.2], [0.22, 0.27], [0.08, 0.22], [0, 0.21]]), 'kain', '#2a2c36', [0, 0.14, -0.015], [-0.1, 0, 0], [0.93, 1, 1.05]); P(head, B.tabung(0.33, 0.336, 0.06, 26), 'kain', '#c9283a', [0, 0.19, -0.02], [-0.1, 0, 0], [0.94, 1, 1.06]);
    }
  }
  body.remove(tb2);
  const Y = 0.34;
  // badan dan kaki rebah ke belakang
  const bd = grup(body, [0, Y + 0.17, -0.16], [HP - 0.3, 0, 0]);
  P(bd, B.putar([[0.1, -0.36], [0.21, -0.3], [0.2, -0.1], [0.245, 0.16], [0.22, 0.26], [0.1, 0.34]], 22), bm, bc, [0, 0, 0], [0, 0, 0], [1, 1, 0.72], [4, 3]);
  for (const s of [-1, 1]) {
    P(body, B.helai([[s * 0.1, Y + 0.12, -0.38], [s * 0.2, Y + 0.1, -0.62], [s * 0.27, Y + 0.08, -0.9]], 0.125, 0.75, 9, 10), bm, bc, [0, 0, 0], [0, 0, 0], 1, [2, 3]);
    P(body, B.bola(0.1), 'kilap', D.sp, [s * 0.285, Y + 0.09, -0.97], [0.5, s * 0.4, 0], [0.9, 0.8, 1.45]);
    // lengan bertumpu siku
    P(body, B.helai([[s * 0.2, Y + 0.3, 0.02], [s * 0.3, Y + 0.1, 0.26], [s * 0.06, Y + 0.28, s < 0 ? 0.62 : 0.36]], 0.085, 0.8, 10, 9), bm, bc, [0, 0, 0], [0, 0, 0], 1, [2, 2]); P(body, B.bola(0.075, 12, 9), 'kain', sk === 'agen' ? '#15161b' : sk === 'salju' ? '#d8303c' : sk === 'anime' ? '#ff5fd0' : '#5a4a34', [s * 0.05, Y + 0.3, s < 0 ? 0.62 : 0.36]);
  }
  body.add(head); head.position.set(-0.04, Y + 0.62, 0.13); head.rotation.set(0.04, 0, 0.06); head.scale.setScalar(0.94);
  if (sk === 'klasik') for (let i = 0; i < 46; i++) { const u = (i % 23) / 22, a = (i * 1.7) % 2.4 - 1.2, z = 0.02 - u * 0.86, w = 0.24 - u * 0.04; P(body, B.helai([[0, 0, 0], [0.03, 0.1, 0], [0.12, 0.15, 0.02]], 0.04, 0.05, 5, 5), 'kain', ['#6f9a3c', '#4d7a2c', '#a3b45a', '#8a7440'][i % 4], [Math.sin(a) * w, Y + 0.12 + Math.cos(a) * (0.22 - u * 0.12), z], [-0.3, i, -Math.sin(a) * 0.8], 1.15); }
  if (sk === 'salju') { P(bd, B.putar([[0.36, -0.42], [0.34, -0.2], [0.29, 0.1], [0.2, 0.32]], 22), 'kain', '#f4f8fb', [0, 0, -0.03], [0, 0, 0], [1, 1, 0.72]); }
  if (sk === 'agen') { P(bd, B.lempeng([[-0.05, 0.2], [0.05, 0.2], [0.06, -0.12], [0, -0.2], [-0.06, -0.12]], 0.02), 'kain', '#c9283a', [0, 0, 0.18]); P(body, B.balok(0.46, 0.32, 0.12, 0.03), 'kain', '#3a2a22', [0.62, Y + 0.17, -0.35], [0, 0.6, 0]); P(body, B.cincin(0.06, 0.016, PI), 'logam', EMAS, [0.62, Y + 0.33, -0.35], [0, 0.6, 0]); for (const s of [-1, 1]) P(body, B.balok(0.05, 0.05, 0.13), 'logam', EMAS, [0.62 + s * 0.12, Y + 0.3, -0.35 - s * 0.085], [0, 0.6, 0]); }
  if (sk === 'tentara') { P(bd, B.balok(0.32, 0.4, 0.16, 0.05), 'kain', '#b8965f', [0, 0.0, -0.22]); P(bd, B.kapsul(0.07, 0.26), 'kain', '#8a6a3f', [0, 0.26, -0.22], [0, 0, HP]); }
  if (sk === 'anime') { P(bd, B.putar([[0.27, -0.12], [0.27, 0.05], [0.24, 0.28]], 22), 'kain', '#ffcf33', [0, 0, -0.02], [0, 0, 0], [1, 1, 0.78]); P(bd, B.lempeng(bintang5(0.13), 0.03), 'nyala', '#ff5fd0', [0, 0.06, -0.22]); }
  // tumpuan di depan
  const kr = { klasik: '#8a7a50', tentara: '#d8bd88', salju: '#eef6fb', agen: '#7a8090', anime: '#33366a' }[sk];
  for (const [x, y, r] of [[-0.3, 0.07, 0.2], [0.02, 0.07, -0.1], [0.33, 0.07, 0.15], [0.17, 0.19, 0]]) if (sk === 'agen' || sk === 'anime') P(body, B.balok(0.3, 0.12, 0.16, 0.02), 'kilap', kr, [x, Y + y, 0.76], [0, r * 0.4, 0]); else P(body, B.bola(0.16, 14, 10), 'kain', kr, [x, Y + y, 0.76], [0, r, 0], [1.05, 0.5, 0.65]);
  // senapan
  const g = gerak(body, [0.05, Y + 0.38, 0.4]), kk = 1 + lvl * 0.06; g.scale.setScalar(kk);
  const [a, b] = D.sj; let ujung = 1.25;
  if (sk === 'anime') {               // senapan rel
    P(g, B.balok(0.12, 0.17, 0.62, 0.04), 'kilap', a, [0, 0, 0.05]); P(g, B.balok(0.125, 0.05, 0.5), 'kilap', b, [0, 0.05, 0.05]); for (const s of [-1, 1]) P(g, B.balok(0.04, 0.09, 0.85, 0.015), 'kilap', a, [s * 0.055, 0.02, 0.74]); P(g, B.balok(0.05, 0.03, 0.84, 0.01), 'nyala', '#38e8ff', [0, 0.02, 0.74]); for (let i = 0; i < 4; i++) P(g, B.balok(0.17, 0.12, 0.045, 0.015), 'kilap', b, [0, 0.02, 0.46 + i * 0.19]); ujung = 1.18;
  } else {
    P(g, B.balok(0.085, 0.13, 0.34, 0.03), 'kilap', a, [0, -0.03, -0.24]); P(g, B.balok(0.09, 0.045, 0.2, 0.02), 'kilap', b, [0, 0.055, -0.22]); P(g, B.balok(0.095, 0.12, 0.6, 0.03), 'kilap', a, [0, 0, 0.18]); P(g, B.balok(0.06, 0.15, 0.08, 0.02), 'kilap', b, [0, -0.1, -0.03], [-0.35, 0, 0]);
    tb(g, 0.024, 0.032, 0.86, 'logam', GELAP, 0, 0.03, 0.72); tb(g, 0.045, 0.045, sk === 'agen' ? 0.34 : 0.13, 'logam', GELAP, 0, 0.03, 1.16); P(g, B.balok(0.06, 0.1, 0.1), 'kilap', b, [0, -0.1, 0.12]); P(g, B.tabung(0.013, 0.013, 0.1, 6), 'logam', BAJA, [0.09, 0.04, 0.02], [0, 0, HP]); P(g, B.bola(0.024, 8, 6), 'logam', BAJA, [0.14, 0.035, 0.02]);
    if (sk === 'klasik') for (let i = 0; i < 6; i++) P(g, B.helai([[0, 0, 0], [0.02, 0.05, 0], [0.07, 0.03, 0.02]], 0.028, 0.05, 5, 5), 'kain', i % 2 ? '#6f9a3c' : '#8a7440', [0, 0.05, 0.35 + i * 0.09], [0, i * 1.9, 0]);
    if (sk === 'agen') ujung = 1.36;
  }
  tb(g, 0.04, 0.04, 0.26, 'kilap', '#1c1e25', 0, 0.15, 0.1); tb(g, 0.058, 0.042, 0.09, 'kilap', '#1c1e25', 0, 0.15, 0.27); tb(g, 0.05, 0.04, 0.05, 'kilap', '#1c1e25', 0, 0.15, -0.05); P(g, B.bola(0.05), 'nyala', '#7dff9a', [0, 0.15, 0.315], [0, 0, 0], [1, 1, 0.3]); for (const z of [0.03, 0.17]) P(g, B.balok(0.04, 0.05, 0.03), 'kilap', '#1c1e25', [0, 0.1, z]);
  for (const s of [-1, 1]) P(g, B.tabung(0.013, 0.016, 0.24, 6), 'logam', GELAP, [s * 0.075, -0.13, 0.5], [0, 0, s * 0.55]);
  if (lvl >= 2) { P(g, B.kapsul(0.026, 0.18), 'nyala', '#ff4a5a', [0.075, 0.04, 0.4], [HP, 0, 0]); }
  if (lvl >= 1) { P(body, B.balok(0.3, 0.18, 0.2, 0.02), 'kain', b, [-0.62, Y + 0.09, 0.15], [0, 0.4, 0]); for (let i = 0; i < 3; i++) { P(body, B.tabung(0.024, 0.024, 0.13, 8), 'logam', EMAS, [-0.7 + i * 0.075, Y + 0.23, 0.18 - i * 0.03]); P(body, B.kerucut(0.024, 0.06, 8), 'logam', TEMBAGA, [-0.7 + i * 0.075, Y + 0.325, 0.18 - i * 0.03]); } }
  return rangka(root, { body, mundur: 5, putarV: 8, napas: 0.004, kilat: kilatan(g, ujung + 0.03, 0.2, sk === 'anime' ? '#7ff5ff' : undefined), muzzle: moncong(g, 0, 0.03, ujung + 0.05),
    tick() { g.position.z = 0.4 - this.recoil * 0.1; g.rotation.x = -this.recoil * 0.05; } });
}

/* =============================== perakitan =============================== */
const RAKIT = { archer: pemanah, gunner: penembak, shotgun: pelontar, mortar: meriam, mage: penyihir, alchemist: alkemis, tesla: petir, sniper: jitu };
export function buildTower(type, lvl, skinId = 'klasik') {
  const T = TOWERS[type], skin = getSkin(type, skinId), root = new THREE.Group();
  alas(root, skin.alas, T.accent);
  // tanda tingkat: cincin luar dan bintang di tepi alas
  if (lvl > 0) {
    const w = ['', '#dfe8f5', '#ffcf3a', '#5ff0ff', '#ff7af0'][lvl];
    P(root, B.cincin(1.09, 0.04, PI * 2, 8, 48), lvl >= 3 ? 'nyala' : 'logam', w, [0, 0.1, 0], [HP, 0, 0]);
    // level 5: cincin ganda dan kristal bercahaya di sekeliling alas
    if (lvl === 4) { P(root, B.cincin(1.2, 0.025, PI * 2, 8, 48), 'nyala', '#ffe27a', [0, 0.06, 0], [HP, 0, 0]); for (let i = 0; i < 6; i++) { const a = -HP + (i - 2.5) * 0.52; P(root, B.permata(0.15), 'nyala', i % 2 ? '#ffe27a' : w, [Math.cos(a) * 1.06, 0.36, Math.sin(a) * 1.06], [0, a, 0], [0.7, 1.7, 0.7]); } }
    for (let i = 0; i < lvl; i++) { const a = HP + (i - (lvl - 1) / 2) * 0.36; P(root, B.lempeng(bintang5(0.12), 0.05), 'nyala', w, [Math.cos(a) * 1.04, 0.2, Math.sin(a) * 1.04], [-0.35, HP - a, 0]); }
  }
  const rig = RAKIT[T.char](root, lvl, skin.id);
  rig.type = type; rig.lvl = lvl; rig.skin = skin.id;
  gabung(root, type + '|' + lvl + '|' + skin.id);
  rig.update(0.001, null, 0.1);
  return rig;
}
// dipakai tools/poster.html untuk memotret tokoh tanpa alas
export { RAKIT, gabung };
