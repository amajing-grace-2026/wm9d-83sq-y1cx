// Dekorasi tiap dunia. Satu benda = satu bentuk berwarna titik, jadi ratusan benda sejenis cukup sekali gambar.
import { THREE, bagian as M, bentuk as G, GRAD, lebur } from './models.js';
const PI = Math.PI, BAHAN = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD });

const B = {
  pohon(a) { a(G.cyl(0.1, 0.15, 0.8, 7), '#7a4f2b', [0, 0.4, 0]); a(G.sph(0.52, 10, 8), '#3f9e45', [0, 1.15, 0]); a(G.sph(0.38, 10, 8), '#58b955', [0.28, 1.42, 0.12]); a(G.sph(0.34, 10, 8), '#4cae4c', [-0.3, 1.38, -0.05]); },
  apel(a) { B.pohon(a); for (const [x, y, z] of [[0.3, 1.1, 0.42], [-0.25, 1.25, 0.42], [0.1, 1.5, 0.42], [0.5, 1.35, 0.3]]) a(G.sph(0.08, 6, 5), '#ff4a4a', [x, y, z]); },
  cemara(a) { a(G.cyl(0.09, 0.13, 0.5, 6), '#5d3b22', [0, 0.25, 0]); [[0.62, 0.8, 0.75, '#1f6b3a'], [0.48, 0.7, 1.2, '#28804a'], [0.32, 0.6, 1.62, '#349a58']].forEach(([r, h, y, c]) => a(G.cone(r, h, 8), c, [0, y, 0])); },
  cemaraSalju(a) { a(G.cyl(0.09, 0.13, 0.5, 6), '#5d4433', [0, 0.25, 0]); [[0.62, 0.8, 0.75], [0.48, 0.7, 1.2], [0.32, 0.6, 1.62]].forEach(([r, h, y]) => { a(G.cone(r, h, 8), '#3d8a78', [0, y, 0]); a(G.cone(r * 0.72, h * 0.62, 8), '#ffffff', [0, y + h * 0.21, 0]); }); },
  palem(a) {
    for (let i = 0; i < 5; i++) a(G.cyl(0.085 - i * 0.006, 0.11 - i * 0.006, 0.36, 7), i % 2 ? '#a9793f' : '#94662f', [i * i * 0.022, 0.16 + i * 0.32, 0], [0, 0, -0.045 * i]);
    for (let i = 0; i < 7; i++) { const t = i / 7 * PI * 2, c = Math.cos(t), s = Math.sin(t); a(G.box(0.62, 0.03, 0.17), i % 2 ? '#3fae4a' : '#2f9340', [0.35 + c * 0.3, 1.72, s * 0.3], [0, -t, 0.12]); a(G.box(0.42, 0.03, 0.12), '#53c25a', [0.35 + c * 0.74, 1.62, s * 0.74], [0, -t, -0.55]); }
    for (const [x, z] of [[0.24, 0.1], [0.42, -0.1], [0.4, 0.13]]) a(G.sph(0.08, 7, 5), '#6b4422', [x, 1.6, z]);
  },
  kaktus(a) { a(G.cap(0.18, 0.95), '#3f9c55', [0, 0.65, 0]); a(G.cap(0.1, 0.22), '#4bb064', [0.3, 0.72, 0], [0, 0, PI / 2]); a(G.cap(0.1, 0.3), '#4bb064', [0.42, 0.92, 0]); a(G.cap(0.09, 0.2), '#4bb064', [-0.27, 0.52, 0], [0, 0, PI / 2]); a(G.cap(0.09, 0.26), '#4bb064', [-0.38, 0.7, 0]); a(G.sph(0.09, 7, 5), '#ff6fa8', [0, 1.34, 0]); },
  tengkorak(a) { a(G.sph(0.24, 10, 8), '#fff4dd', [0, 0.2, 0], [0, 0, 0], [1, 0.85, 1.25]); for (const k of [-1, 1]) { a(G.sph(0.06, 6, 5), '#4a3522', [k * 0.1, 0.24, 0.25]); a(G.cone(0.06, 0.5, 6), '#e8d6b0', [k * 0.36, 0.34, 0.05], [0, 0, -k * 1.1]); } },
  gedung(a) { gedung(a, '#8fa8c8', 1.0, 2.3); }, gedung2(a) { gedung(a, '#c98f6a', 1.2, 1.5); }, gedung3(a) { gedung(a, '#5f7f9a', 0.85, 3.1); },
  lampu(a) { a(G.cyl(0.035, 0.05, 1.3, 6), '#39404d', [0, 0.65, 0]); a(G.box(0.36, 0.05, 0.08), '#39404d', [0.14, 1.3, 0]); a(G.box(0.16, 0.06, 0.12), '#fff2a0', [0.28, 1.25, 0], [0, 0, 0], [1, 1, 1], 1); },
  mobil(a) { a(G.box(0.95, 0.22, 0.46), '#e8e8e8', [0, 0.25, 0]); a(G.box(0.5, 0.2, 0.4), '#8fd0f0', [-0.04, 0.44, 0]); a(G.box(0.46, 0.04, 0.42), '#e8e8e8', [-0.04, 0.55, 0]); for (const [x, z] of [[0.28, 0.22], [-0.28, 0.22], [0.28, -0.22], [-0.28, -0.22]]) a(G.cyl(0.1, 0.1, 0.08, 10), '#20242c', [x, 0.12, z], [PI / 2, 0, 0]); a(G.box(0.04, 0.08, 0.34), '#fff2a0', [0.48, 0.27, 0], [0, 0, 0], [1, 1, 1], 1); },
  hidran(a) { a(G.cyl(0.09, 0.11, 0.3, 8), '#e2342f', [0, 0.15, 0]); a(G.sph(0.1, 8, 6), '#e2342f', [0, 0.32, 0]); a(G.box(0.3, 0.08, 0.08), '#ffd34d', [0, 0.2, 0]); },
  puncak(a) { a(G.cone(1.05, 2.2, 7), '#7f8694', [0, 1.05, 0]); a(G.cone(0.44, 0.9, 7), '#ffffff', [0, 1.74, 0]); a(G.cone(0.6, 1.2, 6), '#959cab', [0.72, 0.56, 0.24]); },
  batu(a) { a(G.ico(0.34), '#9aa0ac', [0, 0.18, 0], [0, 0, 0], [1.1, 0.8, 1]); a(G.ico(0.2), '#b4bac6', [0.3, 0.1, 0.14]); },
  kristal(a) { [[0, 0.8, 0, 0], [0.18, 0.55, 0.08, -0.35], [-0.17, 0.6, -0.05, 0.3], [0.04, 0.42, 0.2, 0.1]].forEach(([x, h, z, r], i) => a(G.cone(0.12, h, 5), i % 2 ? '#b0f0ff' : '#5fd0ff', [x, h / 2, z], [0.1 * i, 0, r], [1, 1, 1], 0.5)); },
  payung(a) { a(G.cyl(0.03, 0.03, 1.2, 6), '#f4efe0', [0, 0.6, 0], [0, 0, 0.12]); a(G.cone(0.66, 0.34, 10), '#ff5a5a', [-0.08, 1.24, 0], [0, 0, 0.12]); a(G.cone(0.4, 0.21, 10), '#ffffff', [-0.09, 1.32, 0], [0, 0, 0.12]); a(G.box(0.36, 0.05, 0.9), '#4fc3f7', [0.5, 0.06, 0]); a(G.box(0.12, 0.055, 0.9), '#ffffff', [0.5, 0.062, 0]); },
  bintangLaut(a) { for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; a(G.cone(0.06, 0.22, 5), '#ff8a5a', [Math.sin(t) * 0.1, 0.05, Math.cos(t) * 0.1], [PI / 2, 0, -t]); } a(G.sph(0.07, 6, 5), '#ffb080', [0, 0.05, 0], [0, 0, 0], [1, 0.6, 1]); },
  istanaPasir(a) { a(G.cyl(0.36, 0.42, 0.3, 12), '#e9c684', [0, 0.15, 0]); for (const [x, z] of [[-0.24, 0], [0.24, 0.05], [0, -0.2]]) { a(G.cyl(0.11, 0.13, 0.36, 8), '#f3d79c', [x, 0.42, z]); a(G.cone(0.13, 0.2, 8), '#d9a95c', [x, 0.7, z]); } a(G.box(0.14, 0.09, 0.01), '#ff5a5a', [0.07, 0.9, -0.2]); },
  cerobong(a) { a(G.box(1.2, 0.7, 0.9), '#8a5a4a', [0, 0.35, 0]); a(G.box(1.26, 0.08, 0.96), '#4a4f5c', [0, 0.72, 0]); for (const x of [-0.32, 0.2]) { a(G.cyl(0.14, 0.2, 1.6, 10), '#a8705c', [x, 1.5, 0]); a(G.cyl(0.155, 0.16, 0.14, 10), '#f0f0f0', [x, 1.95, 0]); a(G.cyl(0.17, 0.17, 0.1, 10), '#e2342f', [x, 2.25, 0]); } for (const x of [-0.36, 0, 0.36]) a(G.box(0.18, 0.2, 0.03), '#ffd86a', [x, 0.38, 0.46], [0, 0, 0], [1, 1, 1], 1); },
  tangki(a) { a(G.cyl(0.5, 0.5, 0.9, 16), '#c8ced8', [0, 0.5, 0]); a(G.sph(0.5, 14, 8), '#dde2ea', [0, 0.95, 0], [0, 0, 0], [1, 0.4, 1]); a(G.cyl(0.515, 0.515, 0.14, 16), '#ffa030', [0, 0.6, 0]); a(G.cyl(0.05, 0.05, 1.1, 6), '#6d7486', [0.6, 0.55, 0]); },
  tong(a) { a(G.cyl(0.17, 0.17, 0.44, 12), '#2f8df0', [0, 0.22, 0]); a(G.cyl(0.18, 0.18, 0.04, 12), '#dfe6f0', [0, 0.14, 0]); a(G.cyl(0.18, 0.18, 0.04, 12), '#dfe6f0', [0, 0.32, 0]); a(G.cyl(0.17, 0.17, 0.36, 12), '#e2542f', [0.3, 0.18, 0.16]); },
  peti(a) { a(G.box(0.46, 0.42, 0.46), '#c08a4a', [0, 0.21, 0]); for (const y of [0.05, 0.37]) a(G.box(0.49, 0.07, 0.49), '#8a5a2c', [0, y, 0]); a(G.box(0.3, 0.28, 0.3), '#d09a58', [0.06, 0.56, 0.02], [0, 0.4, 0]); },
  orangSalju(a) { a(G.sph(0.32, 12, 9), '#ffffff', [0, 0.28, 0]); a(G.sph(0.23, 12, 9), '#ffffff', [0, 0.7, 0]); a(G.sph(0.16, 10, 8), '#ffffff', [0, 1.0, 0]); a(G.cone(0.035, 0.2, 6), '#ff8a2a', [0, 1.0, 0.22], [PI / 2, 0, 0]); a(G.cyl(0.13, 0.13, 0.2, 10), '#2a2f3a', [0, 1.2, 0]); a(G.cyl(0.2, 0.2, 0.03, 12), '#2a2f3a', [0, 1.11, 0]); a(G.tor(0.17, 0.045, 6, 14), '#e2342f', [0, 0.86, 0], [PI / 2, 0, 0]); for (const k of [-1, 1]) { a(G.sph(0.025, 5, 4), '#1a1a1a', [k * 0.06, 1.05, 0.14]); a(G.cyl(0.015, 0.02, 0.4, 5), '#6b4a30', [k * 0.38, 0.78, 0], [0, 0, k * -1.1]); } },
  iglo(a) { a(G.sph(0.62, 14, 10), '#f4fbff', [0, 0.05, 0]); a(G.cyl(0.26, 0.26, 0.36, 12), '#d5e9f5', [0, 0.12, 0.6], [PI / 2, 0, 0]); a(G.cyl(0.17, 0.17, 0.37, 12), '#35506a', [0, 0.11, 0.61], [PI / 2, 0, 0]); },
  es(a) { [[0, 0.7, 0.14], [0.22, 0.46, 0.11], [-0.2, 0.5, 0.12]].forEach(([x, h, r]) => a(G.cone(r, h, 5), '#a6e8ff', [x, h / 2, x * 0.4], [0, 0, -x * 0.6], [1, 1, 1], 0.25)); },
  gunungApi(a) { a(G.cyl(0.4, 1.25, 1.7, 9), '#4a3432', [0, 0.85, 0]); a(G.cyl(0.36, 0.36, 0.08, 9), '#ffb020', [0, 1.71, 0], [0, 0, 0], [1, 1, 1], 1); for (const t of [0.4, 2.3, 4.4]) a(G.box(0.14, 1.5, 0.06), '#ff5a1a', [Math.sin(t) * 0.82, 0.92, Math.cos(t) * 0.82], [-0.48 * Math.cos(t), t, 0.0], [1, 1, 1], 1); },
  batuApi(a) { a(G.ico(0.36), '#3f2c2b', [0, 0.2, 0], [0, 0, 0], [1.1, 0.85, 1]); a(G.ico(0.2), '#55393a', [0.3, 0.12, 0.12]); a(G.box(0.05, 0.3, 0.05), '#ff7a1a', [0.05, 0.26, 0.33], [0, 0, 0.5], [1, 1, 1], 1); },
  lahar(a) { a(G.cyl(0.42, 0.46, 0.04, 12), '#ff5a14', [0, 0.02, 0], [0, 0, 0], [1.2, 1, 0.85], 1); a(G.cyl(0.24, 0.24, 0.05, 10), '#ffc23a', [0.04, 0.03, 0.02], [0, 0, 0], [1.2, 1, 0.85], 1); },
  pohonMati(a) { const c = '#4a3f52'; a(G.cyl(0.07, 0.15, 1.1, 6), c, [0, 0.55, 0]); [[0.24, 1.15, 0.7, 0.7], [-0.26, 1.02, -0.8, 0.62], [0.06, 1.42, 0.12, 0.7]].forEach(([x, y, r, p]) => a(G.cyl(0.025, 0.06, p, 5), c, [x, y, 0], [0, 0, -r])); a(G.cyl(0.02, 0.035, 0.36, 5), c, [0.5, 1.5, 0], [0, 0, -0.1]); a(G.cyl(0.02, 0.035, 0.32, 5), c, [-0.52, 1.36, 0], [0, 0, 0.1]); },
  nisan(a) { a(G.box(0.4, 0.42, 0.12), '#9b97ad', [0, 0.21, 0]); a(G.cyl(0.2, 0.2, 0.12, 14), '#9b97ad', [0, 0.42, 0], [PI / 2, 0, 0]); a(G.box(0.05, 0.24, 0.02), '#5a5670', [0, 0.36, 0.07]); a(G.box(0.17, 0.05, 0.02), '#5a5670', [0, 0.41, 0.07]); a(G.box(0.5, 0.06, 0.6), '#5f5a4a', [0, 0.03, 0.26]); },
  menaraBatu(a) { a(G.cyl(0.5, 0.6, 2.0, 12), '#6f6a86', [0, 1.0, 0]); a(G.cyl(0.62, 0.52, 0.26, 12), '#837d9c', [0, 2.1, 0]); a(G.cone(0.66, 0.95, 12), '#5a2f8a', [0, 2.7, 0]); a(G.box(0.2, 0.36, 0.06), '#ffb84a', [0, 1.35, 0.55], [0, 0, 0], [1, 1, 1], 1); a(G.box(0.18, 0.3, 0.06), '#ffb84a', [0.36, 0.8, 0.46], [0, 0.65, 0], [1, 1, 1], 1); },
  obor(a) { a(G.cyl(0.04, 0.06, 0.8, 6), '#4a3a30', [0, 0.4, 0]); a(G.cyl(0.11, 0.06, 0.12, 8), '#6d7486', [0, 0.84, 0]); a(G.cone(0.1, 0.32, 7), '#b45aff', [0, 1.05, 0], [0, 0, 0], [1, 1, 1], 1); a(G.cone(0.05, 0.2, 6), '#ffe0ff', [0, 1.0, 0.03], [0, 0, 0], [1, 1, 1], 1); },
  jamurHias(a) { [[0, 0.3, 0.2, '#f0484f'], [0.24, 0.18, 0.13, '#ffb040'], [-0.18, 0.15, 0.11, '#c86bff']].forEach(([x, h, r, c]) => { a(G.cyl(r * 0.35, r * 0.45, h, 7), '#fbeed2', [x, h / 2, x * 0.5]); a(G.sph(r, 10, 6), c, [x, h, x * 0.5], [0, 0, 0], [1, 0.65, 1]); }); },
  semak(a) { a(G.sph(0.3, 9, 7), '#3f9e45', [0, 0.18, 0]); a(G.sph(0.22, 9, 7), '#55b552', [0.24, 0.14, 0.08]); a(G.sph(0.2, 9, 7), '#378c40', [-0.22, 0.13, 0.05]); },
  semakBunga(a) { B.semak(a); for (const [x, y, z] of [[0, 0.46, 0.08], [0.26, 0.32, 0.2], [-0.2, 0.3, 0.2], [0.1, 0.34, 0.28]]) a(G.sph(0.06, 6, 5), '#ff9ad5', [x, y, z]); },
  gelondong(a) { a(G.cyl(0.17, 0.17, 0.9, 10), '#7a4f2b', [0, 0.17, 0], [0, 0, PI / 2]); for (const x of [-0.46, 0.46]) a(G.cyl(0.14, 0.14, 0.02, 10), '#e0b47a', [x, 0.17, 0], [0, 0, PI / 2]); a(G.sph(0.1, 7, 5), '#5fbf5a', [0.1, 0.33, 0.02], [0, 0, 0], [1.6, 0.5, 1]); },
  bunga(a) { a(G.cyl(0.015, 0.015, 0.2, 4), '#3f9e45', [0, 0.1, 0]); for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; a(G.sph(0.05, 5, 4), '#ffffff', [Math.cos(t) * 0.07, 0.22, Math.sin(t) * 0.07], [0, 0, 0], [1, 0.6, 1]); } a(G.sph(0.045, 5, 4), '#ffd34d', [0, 0.24, 0]); },
  rumput(a) { for (const [x, r] of [[-0.06, 0.3], [0, 0], [0.06, -0.3]]) a(G.cone(0.03, 0.24, 4), '#6fcf5a', [x, 0.11, 0], [0, 0, r]); },
  kerikil(a) { a(G.ico(0.09), '#ffffff', [0, 0.05, 0]); a(G.ico(0.06), '#e6e6e6', [0.13, 0.03, 0.05]); },
  markas(a) {   // pangkalan yang dijaga, di ujung jalur
    a(G.box(1.5, 0.16, 1.5), '#cfc6b0', [0, 0.08, 0]); a(G.box(1.0, 0.8, 1.0), '#f2ead6', [0, 0.52, 0]); a(G.box(0.4, 0.52, 0.06), '#7a4a2a', [0, 0.38, 0.51]);
    for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { a(G.cyl(0.2, 0.23, 1.25, 10), '#e2d8c0', [x, 0.66, z]); a(G.cone(0.28, 0.46, 10), '#2f8df0', [x, 1.5, z]); }
    a(G.cone(0.72, 0.7, 4), '#2f8df0', [0, 1.26, 0], [0, PI / 4, 0]); a(G.cyl(0.025, 0.025, 0.9, 5), '#6b4a30', [0, 1.95, 0]); a(G.box(0.5, 0.3, 0.03), '#ffd34d', [0.26, 2.2, 0]);
  }
};
function gedung(a, col, w, h) {
  a(G.box(w, h, w * 0.9), col, [0, h / 2, 0]); a(G.box(w * 1.06, 0.1, w * 0.96), '#3d4452', [0, h, 0]); a(G.box(w * 0.3, 0.24, w * 0.3), '#6d7486', [w * 0.18, h + 0.16, 0]);
  const b = Math.floor(h / 0.42); for (let i = 0; i < b; i++) for (const x of [-0.28, 0, 0.28]) { const ny = (i * 7 + Math.round(x * 10)) % 3 ? '#ffe58a' : '#5a6f88'; a(G.box(w * 0.17, 0.2, 0.02), ny, [x * w, 0.32 + i * 0.42, w * 0.455]); a(G.box(0.02, 0.2, w * 0.16), ny, [w * 0.505, 0.32 + i * 0.42, x * w]); }
}

// besar = menjulang (jauh dari titik bangun), sedang, kecil = hiasan tanah
export const HIASAN = {
  grass: { besar: ['pohon', 'pohon', 'apel'], sedang: ['semak', 'semakBunga', 'batu'], kecil: ['bunga', 'bunga', 'rumput', 'kerikil'] },
  forest: { besar: ['cemara', 'cemara', 'pohon'], sedang: ['jamurHias', 'semak', 'gelondong'], kecil: ['rumput', 'bunga', 'rumput'] },
  sand: { besar: ['kaktus', 'kaktus'], sedang: ['tengkorak', 'batu', 'kaktus'], kecil: ['kerikil', 'rumput'] },
  kota: { besar: ['gedung', 'gedung2', 'gedung3'], sedang: ['mobil', 'lampu', 'hidran', 'semak'], kecil: ['kerikil', 'bunga'] },
  rock: { besar: ['puncak', 'cemara'], sedang: ['batu', 'kristal', 'batu'], kecil: ['kerikil', 'rumput'] },
  pantai: { besar: ['palem', 'palem'], sedang: ['payung', 'istanaPasir', 'batu'], kecil: ['bintangLaut', 'kerikil'] },
  industri: { besar: ['cerobong', 'tangki'], sedang: ['tong', 'peti', 'lampu'], kecil: ['kerikil'] },
  snow: { besar: ['cemaraSalju', 'cemaraSalju', 'iglo'], sedang: ['orangSalju', 'es', 'batu'], kecil: ['kerikil'] },
  lava: { besar: ['gunungApi', 'pohonMati'], sedang: ['batuApi', 'lahar', 'batuApi'], kecil: ['kerikil'] },
  kastil: { besar: ['menaraBatu', 'pohonMati', 'pohonMati'], sedang: ['nisan', 'obor', 'nisan', 'kristal'], kecil: ['kerikil', 'rumput'] }
};
const WARNA_KECIL = { bunga: ['#ff9ac0', '#ffe27a', '#ffffff', '#c9a6ff', '#ffb27a'], kerikil: { sand: '#c99a5a', lava: '#5a4040', kastil: '#8d86a8', snow: '#c9dbe8', industri: '#6d7486', kota: '#8d93a0' } };
const simpan = new Map();
function cetak(nama) {
  if (!simpan.has(nama)) { const g = new THREE.Group(); B[nama]((geo, col, pos, rot, skala, em) => g.add(M(geo, col, pos, rot, skala, { em: em || 0 }))); simpan.set(nama, lebur(g, () => false, true, true)[0].geometry); }
  return simpan.get(nama);
}
export function tebar(induk, nama, tempat, ground) {   // tempat: [{x, z, s, yaw}]
  if (!tempat.length) return;
  const m = new THREE.InstancedMesh(cetak(nama), BAHAN, tempat.length), M4 = new THREE.Matrix4(), q = new THREE.Quaternion(), y = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), wk = WARNA_KECIL[nama];
  tempat.forEach((t, i) => {
    m.setMatrixAt(i, M4.compose(new THREE.Vector3(t.x, 0, t.z), q.setFromAxisAngle(y, t.yaw), new THREE.Vector3(t.s, t.s, t.s)));
    c.set(Array.isArray(wk) ? wk[i % wk.length] : wk ? wk[ground] || '#a8aeb8' : nama === 'mobil' ? ['#ff6a5a', '#5ab0ff', '#ffd34d', '#ffffff', '#6fe08a'][i % 5] : '#ffffff');
    if (!wk) c.multiplyScalar(0.92 + (i * 37 % 10) / 55);
    m.setColorAt(i, c);
  });
  m.castShadow = nama !== 'bunga' && nama !== 'kerikil' && nama !== 'rumput' && nama !== 'lahar'; m.receiveShadow = true;
  m.userData.bersama = true;   // bentuk dan bahannya dipakai lagi di peta berikutnya
  induk.add(m);
}
