// 10 dunia x 10 peta = 100 level. Jalur dibuat dari benih yang sudah dipilih (tools/kalibrasi.js), jadi selalu sama di semua perangkat.
// Kekuatan monster tiap level (KUAT) diukur dengan pemain otomatis, bukan dikira-kira.

// monster: urutan kemunculan; peta awal hanya memakai beberapa jenis pertama
export const TEMA = [
  { nama: 'Lembah', tingkat: 'Sangat mudah', ground: 'grass', pc: '#a88b63', col: '#8fe07a', ikon: '🌿', sudut: 'siku', monster: ['grunt', 'runner', 'lendir', 'tank', 'kumbang'], boss: 'boss' },
  { nama: 'Hutan', tingkat: 'Mudah', ground: 'forest', pc: '#8c6e4a', col: '#4fc46a', ikon: '🌲', sudut: 'lengkung', monster: ['laba', 'grunt', 'jamur', 'runner', 'kelelawar', 'tank'], boss: 'bosJamur' },
  { nama: 'Gurun', tingkat: 'Mudah', ground: 'sand', pc: '#c79a5c', col: '#ffcf6a', ikon: '🌵', sudut: 'serong', monster: ['runner', 'kumbang', 'grunt', 'laba', 'tank', 'dukun'], boss: 'bosKala' },
  { nama: 'Kota', tingkat: 'Sedang', ground: 'kota', pc: '#4a4d55', col: '#9fc4ff', ikon: '🏙️', sudut: 'siku', monster: ['grunt', 'robot', 'runner', 'kelelawar', 'tank', 'kumbang'], boss: 'bosGorila' },
  { nama: 'Gunung', tingkat: 'Sedang', ground: 'rock', pc: '#a59a86', col: '#c4cbd8', ikon: '⛰️', sudut: 'serong', monster: ['kelelawar', 'golem', 'grunt', 'dukun', 'runner', 'tank'], boss: 'bosGolem' },
  { nama: 'Pantai', tingkat: 'Menantang', ground: 'pantai', pc: '#d9a86a', col: '#5fe0e6', ikon: '🏖️', sudut: 'lengkung', monster: ['kepiting', 'lendir', 'runner', 'kumbang', 'dukun', 'tank'], boss: 'bosGurita' },
  { nama: 'Industri', tingkat: 'Menantang', ground: 'industri', pc: '#8b8f99', col: '#ffa64d', ikon: '🏭', sudut: 'siku', monster: ['robot', 'laba', 'tank', 'kumbang', 'dukun', 'bara'], boss: 'bosMesin' },
  { nama: 'Salju', tingkat: 'Sulit', ground: 'snow', pc: '#9db6c6', col: '#d8f3ff', ikon: '❄️', sudut: 'lengkung', monster: ['yeti', 'runner', 'hantu', 'lendir', 'kelelawar', 'dukun'], boss: 'bosYeti' },
  { nama: 'Gunung Api', tingkat: 'Sangat sulit', ground: 'lava', pc: '#6b5a58', col: '#ff6a3a', ikon: '🌋', sudut: 'serong', monster: ['bara', 'kelelawar', 'golem', 'lendir', 'dukun', 'tank'], boss: 'bosNaga' },
  { nama: 'Kastil Kegelapan', tingkat: 'Ekstrem', ground: 'kastil', pc: '#77718a', col: '#b48cff', ikon: '🏰', sudut: 'siku', monster: ['kesatria', 'laba', 'hantu', 'kelelawar', 'dukun', 'golem', 'kumbang'], boss: 'bosGelap' }
];

// hasil tools/kalibrasi.js
export const BENIH = [1,5018,10034,15017,20004,25039,30025,35031,40040,45026,50022,55036,60004,65025,70008,75032,80023,85028,90035,95026,
  100008,105035,110012,115002,120038,125012,130012,135013,140013,145008,150036,155037,160006,165023,170042,175021,180014,185030,190042,195031,
  200004,205001,210038,215024,220020,225041,230011,235022,240006,245010,250029,255002,260001,265008,270002,275064,280002,285015,290029,295027,
  300017,305008,310003,315024,320033,325055,330035,335044,340029,345005,350014,355005,360030,365012,370014,375057,380039,385048,390019,395031,
  400002,405039,410019,415019,420027,425074,430009,435008,440001,445090,450005,455036,460027,465006,470032,475013,480047,485047,490001,495071];
export const KUAT = [1.31,0.74,1.17,0.9,0.92,0.72,0.76,1.03,0.75,1.05,2.62,1.32,2.46,1.57,1.76,1.81,1.29,1.88,1.92,1.72,1.73,1.58,2.22,2.24,1.52,1.77,1.47,1.65,1.85,1.79,3.06,1.77,3.09,2.26,1.22,1.66,1.67,1.79,1.24,1.69,3.03,1.2,2.05,1.45,1.71,1.45,1.76,1.35,1.66,0.9,
  2.57,1.21,2.42,1.47,2.15,1.24,1.88,1,2.33,1.26,3.21,1.52,3.49,2.45,2.52,1.94,1.9,1.4,2.77,1.41,2.2,1.3,2.97,1.66,1.73,2.1,1.39,1.3,1.58,1.87,2.89,1.71,2.92,1.72,1.62,1,1.65,1.37,1.57,1.21,2.36,3.04,3.34,2.12,2.15,1.98,2.39,1.2,2.19,1.8];

const KOL = 6, BAR = 4, LEBAR = 960, TINGGI = 640;
const JALUR = [1, 2, 1, 2, 2, 3, 2, 3, 2, 3];

export function acak(benih) {
  let s = (benih * 48271 + 11) % 2147483647 || 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5; i++) r();
  return r;
}

export function banyakJalur(t, n) { return t === 0 ? Math.min(JALUR[n], 2) : Math.min(4, JALUR[n] + (t >= 5 && n >= 5 && n % 2 ? 1 : 0)); }

// satu percobaan membuat peta; null kalau benihnya tidak cocok
export function buatJalur(benih, lajur, sudut) {
  const r = acak(benih), pilih = (a) => a[Math.floor(r() * a.length)];
  const X = [...Array(KOL)].map((_, c) => Math.round(90 + 156 * c + (r() - 0.5) * 24)), Y = [...Array(BAR)].map((_, b) => Math.round(88 + 154 * b + (r() - 0.5) * 24));
  const id = (c, b) => b * KOL + c, kol = (k) => k % KOL, bar = (k) => Math.floor(k / KOL);
  const tepi = [];
  for (let b = 0; b < BAR; b++) { tepi.push([id(0, b), 0, Y[b], 'kiri']); tepi.push([id(KOL - 1, b), LEBAR, Y[b], 'kanan']); }
  for (let c = 0; c < KOL; c++) { tepi.push([id(c, 0), X[c], 0, 'atas']); tepi.push([id(c, BAR - 1), X[c], TINGGI, 'bawah']); }
  const tetangga = (k) => { const c = kol(k), b = bar(k), o = []; if (c > 0) o.push(k - 1); if (c < KOL - 1) o.push(k + 1); if (b > 0) o.push(k - KOL); if (b < BAR - 1) o.push(k + KOL); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  const jauh = (a, b) => Math.hypot(a[1] - b[1], a[2] - b[2]);
  const keluar = pilih(tepi.filter(e => e[3] === (r() < 0.62 ? 'kanan' : r() < 0.6 ? 'bawah' : 'atas')));
  if (!keluar) return null;
  const masuk = pilih(tepi.filter(e => e[3] !== keluar[3] && e[0] !== keluar[0] && jauh(e, keluar) > 420));
  if (!masuk) return null;
  const lo = lajur === 1 ? 13 : lajur === 2 ? 10 : 8, hi = lajur === 1 ? 19 : lajur === 2 ? 15 : 13;
  const jalan = [masuk[0]], ada = new Set(jalan);
  let langkah = 0;
  const cari = () => {
    const k = jalan[jalan.length - 1];
    if (k === keluar[0]) return jalan.length >= lo;
    if (jalan.length >= hi || langkah++ > 3000) return false;
    for (const t of tetangga(k)) {
      if (ada.has(t)) continue;
      jalan.push(t); ada.add(t);
      if (cari()) return true;
      jalan.pop(); ada.delete(t);
    }
    return false;
  };
  if (!cari()) return null;
  const titik = (k) => [X[kol(k)], Y[bar(k)]], utama = [[masuk[1], masuk[2]], ...jalan.map(titik), [keluar[1], keluar[2]]];
  const hasil = [utama], pintu = [masuk, keluar];
  for (let l = 1; l < lajur; l++) {
    let ok = false;
    for (let coba = 0; coba < 14 && !ok; coba++) {
      const m = pilih(tepi);
      if (ada.has(m[0]) || pintu.some(p => jauh(p, m) < 200)) continue;
      const cab = [m[0]], baru = new Set(cab);
      for (let i = 0; i < 7 && !ok; i++) {
        const t = tetangga(cab[cab.length - 1]);
        const temu = t.find(k => { const q = jalan.indexOf(k); return q >= 1 && q <= jalan.length * 0.62; });
        if (temu !== undefined && (cab.length >= 2 || i > 0)) {
          hasil.push([[m[1], m[2]], ...cab.map(titik), ...jalan.slice(jalan.indexOf(temu)).map(titik), [keluar[1], keluar[2]]]);
          for (const k of cab) ada.add(k);
          pintu.push(m); ok = true;
          break;
        }
        const n = t.find(k => !ada.has(k) && !baru.has(k));
        if (n === undefined) { if (temu !== undefined) { cab.push(-1); cab.pop(); } break; }
        cab.push(n); baru.add(n);
      }
    }
    if (!ok) return null;
  }
  return hasil.map(p => belok(lurus(p), sudut));
}
function lurus(p) { return p.filter((q, i) => i === 0 || i === p.length - 1 || (q[0] - p[i - 1][0]) * (p[i + 1][1] - q[1]) !== (q[1] - p[i - 1][1]) * (p[i + 1][0] - q[0])); }
// gaya tikungan: siku, serong 45 derajat, atau melengkung
function belok(p, sudut) {
  if (sudut === 'siku') return p;
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const a = p[i - 1], b = p[i], c = p[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), R = Math.min(sudut === 'serong' ? 40 : 58, la / 2.1, lc / 2.1);
    const m = [b[0] + (a[0] - b[0]) / la * R, b[1] + (a[1] - b[1]) / la * R], k = [b[0] + (c[0] - b[0]) / lc * R, b[1] + (c[1] - b[1]) / lc * R], n = sudut === 'serong' ? 1 : 4;
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; o.push([Math.round(u * u * m[0] + 2 * u * t * b[0] + t * t * k[0]), Math.round(u * u * m[1] + 2 * u * t * b[1] + t * t * k[1])]); }
  }
  o.push(p[p.length - 1]);
  return o;
}

export const LEVELS = [];
TEMA.forEach((T, t) => {
  for (let n = 0; n < 10; n++) {
    const i = t * 10 + n;
    let jalur = null;
    LEVELS.push({
      tema: t, no: n, name: T.nama, ground: T.ground, pc: T.pc, waves: 5 + Math.floor(t / 3) + Math.floor(n / 3), lives: t < 5 ? 20 : t < 8 ? 18 : 15,
      jenis: T.monster.slice(0, Math.min(T.monster.length, 3 + Math.floor(n / 2))), boss: T.boss, raja: n === 9,
      get kuat() { return KUAT[i]; },
      get paths() { if (!jalur) for (let b = BENIH[i]; !jalur; b += 1009) jalur = buatJalur(b, banyakJalur(t, n), T.sudut); return jalur; }
    });
  }
});
// mode tanpa batas: satu peta yang sama untuk semua pemain, supaya papan skornya adil
export const TANPA = 100;
let jalurArena = null;
export const ARENA = {
  tema: 5, no: 0, name: 'Tanpa Batas', ground: 'grass', pc: '#a88b63', waves: Infinity, lives: 25, kuat: 0.6, tanpa: true,
  jenis: ['grunt', 'runner', 'laba', 'lendir', 'kelelawar', 'tank', 'kepiting', 'kumbang', 'jamur', 'robot', 'dukun', 'bara', 'hantu', 'yeti', 'golem', 'kesatria'],
  get paths() { if (!jalurArena) for (let b = 777001; !jalurArena; b++) jalurArena = buatJalur(b, 3, 'lengkung'); return jalurArena; }
};
export const labelLevel = (i) => i >= TANPA ? '∞' : (Math.floor(i / 10) + 1) + '-' + (i % 10 + 1);
