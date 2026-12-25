// Semua model monster, dan Pasukan: penggambar massal. Tiap jenis cukup beberapa kali gambar, berapa pun jumlahnya.
import { THREE, bagian as M, bentuk as G, GRAD, lebur, rakitMusuh } from './models.js';

const PI = Math.PI;
/* ---------- alat rakit ----------
   badan = bagian utama (berkedip saat kena), sisa = hiasan, anggota = kaki/sayap/tangan yang bergerak.
   Semua monster menghadap +z. */
function wadah() {
  const body = new THREE.Group(), anggota = [];
  const w = {
    body, anggota, badan: null,
    b(geo, col, pos, skala = [1, 1, 1], rot = [0, 0, 0]) { w.badan = M(geo, col, pos, rot, skala, { own: true }); body.add(w.badan); return w; },
    s(geo, col, pos = [0, 0, 0], skala = [1, 1, 1], rot = [0, 0, 0], em = 0) { body.add(M(geo, col, pos, rot, skala, { em })); return w; },
    lr(geo, col, [x, y, z], skala, rot = [0, 0, 0], em = 0) { for (const k of [-1, 1]) w.s(geo, col, [x * k, y, z], skala, [rot[0], rot[1] * k, rot[2] * k], em); return w; },
    mata(x, y, z, r = 0.1, biji = '#1a1a1a', putih = '#ffffff', em = 0) { return w.lr(G.sph(r, 10, 8), putih, [x, y, z], undefined, undefined, em).lr(G.sph(r * 0.52, 8, 6), biji, [x, y, z + r * 0.62]); },
    alis(x, y, z, p, miring, col = '#20101a') { return w.lr(G.box(p, p * 0.24, p * 0.24), col, [x, y, z], undefined, [0, 0, miring]); },
    // anggota: daftar posisi memakai satu bentuk yang sama
    a(nama, buat, posisi, opt = {}) {
      const g = new THREE.Group(); buat((geo, col, pos, skala = [1, 1, 1], rot = [0, 0, 0], em = 0) => g.add(M(geo, col, pos, rot, skala, { em })));
      anggota.push({ nama, g, posisi: posisi.map((p, i) => ({ x: p[0], y: p[1], z: p[2], yaw: p[3] || 0, fase: p[4] ?? i % 2 })), sumbu: opt.sumbu || 'x', ayun: opt.ayun ?? 0.55, laju: opt.laju || 1, badan: !!opt.badan });
      return w;
    },
    kaki(posisi, r, p, col, opt) { return w.a('kaki', add => add(G.cap(r, p), col, [0, -p * 0.55, 0]), posisi, opt); }
  };
  return w;
}
const empat = (x, y, z) => [[-x, y, z, 0, 0], [x, y, z, 0, 1], [-x, y, -z, 0, 1], [x, y, -z, 0, 0]];
const sayap = (w, y, z, pj, lb, col, tulang, opt = {}) => w.a('sayap', add => {
  add(G.box(pj, 0.035, lb), col, [pj / 2, 0, 0]); add(G.box(pj * 0.5, 0.03, lb * 0.7), col, [pj * 1.12, 0, -lb * 0.12], [1, 1, 1], [0, 0.35, 0]); add(G.cap(0.035, pj * 1.1), tulang, [pj * 0.6, 0.03, lb * 0.45], [1, 1, 1], [0, 0, PI / 2]);
}, [[0.18, y, z, 0, 0], [-0.18, y, z, PI, 0]], { sumbu: 'z', ayun: 0.75, laju: 2.2, badan: true, ...opt });
const kakiSerangga = (w, col, zs, y, x, sk = 1) => w.a('serangga', add => {
  add(G.cap(0.035 * sk, 0.32 * sk), col, [0.16 * sk, 0.1 * sk, 0], [1, 1, 1], [0, 0, -0.95]); add(G.cap(0.028 * sk, 0.42 * sk), col, [0.4 * sk, -0.06 * sk, 0], [1, 1, 1], [0, 0, 0.42]);
}, zs.flatMap((z, i) => [[x, y, z, -z * 1.2, i % 2], [-x, y, z, PI + z * 1.2, (i + 1) % 2]]), { sumbu: 'y', ayun: 0.38, laju: 1.3 });

/* ---------- 13 monster biasa ---------- */
const RAKIT = {
  lendir(w) {
    w.b(G.sph(0.5, 20, 14), '#37d6c0', [0, 0.36, 0], [1.08, 0.78, 1.08]).s(G.sph(0.3, 12, 8), '#37d6c0', [0, 0.66, -0.05], [1, 0.8, 1]).s(G.sph(0.1, 8, 6), '#a9fff2', [-0.16, 0.76, 0.14], [1.3, 0.7, 0.6])
      .mata(0.17, 0.46, 0.44, 0.12).s(G.sph(0.13, 10, 6), '#0f6a60', [0, 0.27, 0.5], [1.3, 0.5, 0.4]);
    for (const [x, z, r] of [[0.46, 0.2, 0.13], [-0.45, -0.18, 0.15], [0.1, -0.5, 0.14], [-0.36, 0.38, 0.1]]) w.s(G.sph(r, 10, 6), '#23b8a4', [x, 0.08, z], [1.2, 0.6, 1.2]);
  },
  laba(w) {
    w.b(G.sph(0.3, 16, 12), '#7a4bd0', [0, 0.4, 0.16], [1, 0.85, 1.05]).s(G.sph(0.38, 14, 10), '#4d2f96', [0, 0.5, -0.4], [1, 0.95, 1.15])
      .s(G.sph(0.12, 8, 6), '#ffd34d', [0, 0.82, -0.42], [0.8, 0.5, 1.4]).s(G.sph(0.09, 8, 6), '#ffd34d', [0, 0.72, -0.68], [0.8, 0.6, 1])
      .mata(0.12, 0.5, 0.4, 0.09, '#c4002f').lr(G.sph(0.045, 6, 5), '#ff5a6a', [0.23, 0.58, 0.32]).lr(G.cone(0.04, 0.16, 6), '#ffffff', [0.07, 0.27, 0.44], undefined, [PI, 0, 0]);
    kakiSerangga(w, '#2c1c57', [0.24, 0.08, -0.08, -0.24], 0.42, 0.2);
  },
  jamur(w) {
    w.s(G.cyl(0.25, 0.32, 0.5, 14), '#f6e7c8', [0, 0.42, 0]).b(G.sph(0.56, 20, 14), '#f0484f', [0, 0.72, 0], [1, 0.72, 1]).s(G.cyl(0.52, 0.4, 0.1, 18), '#ffd9b0', [0, 0.62, 0]);
    for (const [a, h, r] of [[0.3, 1.04, 0.1], [1.7, 0.95, 0.12], [2.9, 1.05, 0.08], [4.1, 0.93, 0.12], [5.3, 1.0, 0.09], [0, 1.13, 0.1]]) { const d = Math.sqrt(Math.max(0, 1 - ((h - 0.72) / 0.42) ** 2)) * 0.52; w.s(G.sph(r, 8, 6), '#ffffff', [Math.sin(a) * d, h, Math.cos(a) * d], [1, 0.6, 1]); }
    w.mata(0.11, 0.42, 0.27, 0.075).s(G.box(0.14, 0.035, 0.03), '#7a3b2a', [0, 0.28, 0.31]).kaki([[-0.14, 0.2, 0], [0.14, 0.2, 0]], 0.08, 0.1, '#e3cfa5');
  },
  kelelawar(w) {
    w.b(G.sph(0.32, 16, 12), '#7d6bd6', [0, 1.15, 0], [1, 1, 0.95]).lr(G.cone(0.12, 0.34, 6), '#4a3b96', [0.17, 1.5, 0], undefined, [0, 0, -0.25]).lr(G.cone(0.06, 0.2, 6), '#ff9ad5', [0.17, 1.48, 0.05], undefined, [0, 0, -0.25])
      .mata(0.12, 1.2, 0.27, 0.09, '#1a1a1a', '#ffe066').lr(G.cone(0.035, 0.12, 5), '#ffffff', [0.07, 1.0, 0.29], undefined, [PI, 0, 0]).s(G.sph(0.18, 10, 8), '#b7abf5', [0, 1.02, 0.14], [1, 0.9, 0.9]).lr(G.cap(0.03, 0.1), '#4a3b96', [0.1, 0.82, 0]);
    sayap(w, 1.22, 0, 0.55, 0.46, '#5a49b0', '#3b2d80', { ayun: 0.8, laju: 3 });
  },
  kumbang(w) {
    w.b(G.sph(0.46, 20, 14), '#2f8df0', [0, 0.5, -0.08], [1, 0.78, 1.18]).s(G.box(0.035, 0.42, 1.0), '#123a75', [0, 0.68, -0.1]).lr(G.sph(0.1, 8, 6), '#bfe2ff', [0.22, 0.76, 0.05], [1, 0.5, 1.3]).lr(G.sph(0.08, 8, 6), '#123a75', [0.26, 0.7, -0.34], [1, 0.6, 1])
      .s(G.sph(0.25, 14, 10), '#1d2740', [0, 0.45, 0.46]).s(G.cone(0.08, 0.46, 8), '#ffd34d', [0, 0.72, 0.62], [1, 1, 1], [0.65, 0, 0]).mata(0.13, 0.5, 0.64, 0.075);
    kakiSerangga(w, '#1d2740', [0.26, 0, -0.26], 0.36, 0.3, 0.85);
  },
  dukun(w) {
    w.b(G.cone(0.46, 0.95, 16), '#2fbf7f', [0, 0.52, 0]).s(G.tor(0.42, 0.05, 8, 20), '#ffd34d', [0, 0.1, 0], [1, 1, 1], [PI / 2, 0, 0]).s(G.sph(0.27, 14, 10), '#8fdc6a', [0, 0.98, 0.02])
      .s(G.cyl(0.3, 0.3, 0.06, 16), '#7a3fd0', [0, 1.16, 0]).s(G.cone(0.24, 0.5, 14), '#7a3fd0', [0.03, 1.42, -0.03], [1, 1, 1], [-0.12, 0, -0.12]).s(G.sph(0.07, 8, 6), '#ffe066', [0.08, 1.67, -0.06], [1, 1, 1], [0, 0, 0], 1)
      .mata(0.1, 1.0, 0.23, 0.075).s(G.cone(0.05, 0.16, 6), '#6cb84c', [0, 0.92, 0.32], [1, 1, 1], [PI / 2, 0, 0]).lr(G.sph(0.09, 8, 6), '#8fdc6a', [0.36, 0.66, 0.2])
      .s(G.cyl(0.035, 0.035, 1.3, 6), '#8a5a2c', [0.4, 0.72, 0.26]).s(G.ico(0.14), '#7dffb8', [0.4, 1.45, 0.26], [1, 1, 1], [0, 0, 0], 1);
  },
  robot(w) {
    w.b(G.box(0.66, 0.56, 0.5), '#c3ccd8', [0, 0.62, 0]).s(G.box(0.5, 0.36, 0.42), '#8c97a8', [0, 1.1, 0]).s(G.box(0.42, 0.15, 0.04), '#101820', [0, 1.12, 0.22]).lr(G.sph(0.055, 8, 6), '#38f2ff', [0.1, 1.12, 0.24], undefined, undefined, 1)
      .s(G.cyl(0.02, 0.02, 0.24, 6), '#5a6472', [0, 1.38, 0]).s(G.sph(0.07, 8, 6), '#ff4040', [0, 1.52, 0], [1, 1, 1], [0, 0, 0], 1).s(G.box(0.3, 0.2, 0.03), '#ffb020', [0, 0.64, 0.26]).s(G.box(0.24, 0.05, 0.035), '#2a2f38', [0, 0.68, 0.27]).s(G.box(0.24, 0.05, 0.035), '#2a2f38', [0, 0.59, 0.27])
      .a('lengan', add => { add(G.cap(0.075, 0.3), '#8c97a8', [0, -0.16, 0]); add(G.box(0.17, 0.14, 0.17), '#ffb020', [0, -0.4, 0]); }, [[-0.43, 0.8, 0, 0, 0], [0.43, 0.8, 0, 0, 1]], { badan: true, ayun: 0.7 })
      .a('kaki', add => { add(G.box(0.17, 0.26, 0.18), '#5a6472', [0, -0.12, 0]); add(G.box(0.22, 0.1, 0.32), '#3a414d', [0, -0.27, 0.05]); }, [[-0.18, 0.34, 0, 0, 1], [0.18, 0.34, 0, 0, 0]]);
  },
  golem(w) {
    w.b(G.ico(0.5), '#9a9fac', [0, 0.78, 0], [1.1, 0.95, 0.85]).s(G.ico(0.26), '#b6bbc7', [0, 1.28, 0.12]).lr(G.box(0.1, 0.06, 0.05), '#ffb020', [0.1, 1.3, 0.35], undefined, [0, 0, 0.3], 1).s(G.ico(0.2), '#5fbf5a', [-0.3, 1.16, -0.1], [1.3, 0.5, 1.2]).s(G.ico(0.13), '#5fbf5a', [0.34, 1.1, 0.05], [1.3, 0.5, 1.2])
      .s(G.box(0.05, 0.3, 0.05), '#5d6270', [0.12, 0.8, 0.44], [1, 1, 1], [0, 0, 0.5]).s(G.box(0.05, 0.22, 0.05), '#5d6270', [0.03, 0.66, 0.46], [1, 1, 1], [0, 0, -0.6])
      .a('lengan', add => { add(G.ico(0.17), '#8a8f9c', [0, -0.1, 0]); add(G.ico(0.25), '#777c8a', [0, -0.42, 0.04]); }, [[-0.62, 1.0, 0, 0, 0], [0.62, 1.0, 0, 0, 1]], { badan: true, ayun: 0.5 })
      .a('kaki', add => add(G.ico(0.2), '#777c8a', [0, -0.12, 0], [1, 1.2, 1.1]), [[-0.24, 0.32, 0, 0, 1], [0.24, 0.32, 0, 0, 0]]);
  },
  kepiting(w) {
    w.b(G.sph(0.46, 20, 14), '#ff7a45', [0, 0.42, 0], [1.25, 0.62, 0.95]).lr(G.cyl(0.035, 0.035, 0.26, 6), '#ff7a45', [0.17, 0.76, 0.2]).mata(0.17, 0.92, 0.2, 0.1).s(G.box(0.24, 0.04, 0.03), '#7a2410', [0, 0.38, 0.44]).lr(G.sph(0.07, 8, 6), '#ffc09a', [0.3, 0.6, 0.12], [1.2, 0.5, 1]).s(G.sph(0.06, 8, 6), '#ffc09a', [0, 0.69, -0.1], [1.4, 0.5, 1])
      .a('capit', add => { add(G.cap(0.06, 0.22), '#e85a28', [0, 0, 0.12], [1, 1, 1], [PI / 2, 0, 0]); add(G.sph(0.17, 12, 8), '#ff5a2a', [0, 0.04, 0.36], [0.8, 0.8, 1.1]); add(G.cone(0.07, 0.24, 6), '#ffd2b0', [-0.07, 0.06, 0.56], [1, 1, 1], [PI / 2, 0, 0.2]); add(G.cone(0.07, 0.24, 6), '#ffd2b0', [0.07, 0.06, 0.56], [1, 1, 1], [PI / 2, 0, -0.2]); }, [[-0.52, 0.46, 0.18, 0.25, 0], [0.52, 0.46, 0.18, -0.25, 1]], { badan: true, ayun: 0.35 });
    kakiSerangga(w, '#d94a1c', [0.16, -0.04, -0.24], 0.32, 0.4, 0.85);
  },
  yeti(w) {
    w.b(G.cap(0.42, 0.34), '#eaf6ff', [0, 0.78, 0], [1.05, 1, 0.9]).s(G.sph(0.27, 14, 10), '#7db4e8', [0, 1.0, 0.24], [1, 0.9, 0.6]).mata(0.1, 1.05, 0.38, 0.075).alis(0.11, 1.16, 0.4, 0.16, -0.3, '#ffffff').s(G.box(0.2, 0.06, 0.03), '#1b3554', [0, 0.88, 0.41]).lr(G.cone(0.03, 0.09, 5), '#ffffff', [0.06, 0.89, 0.43]).lr(G.cone(0.08, 0.32, 8), '#8a7a66', [0.3, 1.4, 0], undefined, [0, 0, -0.7]).s(G.sph(0.24, 12, 8), '#cfe6f7', [0, 0.62, 0.25], [1, 1.1, 0.6])
      .a('lengan', add => { add(G.cap(0.13, 0.36), '#d7ebfa', [0, -0.2, 0]); add(G.sph(0.14, 10, 8), '#7db4e8', [0, -0.48, 0.02]); }, [[-0.52, 0.98, 0.02, 0, 0], [0.52, 0.98, 0.02, 0, 1]], { badan: true, ayun: 0.7 })
      .kaki([[-0.2, 0.32, 0, 0, 1], [0.2, 0.32, 0, 0, 0]], 0.14, 0.12, '#cfe6f7');
  },
  hantu(w) {
    w.b(G.cap(0.38, 0.36), '#cdd8ff', [0, 0.95, 0]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; w.s(G.cone(0.15, 0.4, 7), '#aebcf5', [Math.cos(a) * 0.26, 0.48, Math.sin(a) * 0.26], [1, 1, 1], [PI, 0, 0]); }
    w.lr(G.sph(0.1, 10, 8), '#1c1f45', [0.14, 1.08, 0.33], [1, 1.35, 0.6]).lr(G.sph(0.03, 6, 5), '#ffffff', [0.17, 1.13, 0.39]).s(G.sph(0.1, 10, 8), '#1c1f45', [0, 0.84, 0.36], [0.9, 1.2, 0.5]).lr(G.sph(0.06, 8, 6), '#ffb3e0', [0.25, 0.95, 0.29], [1, 0.7, 0.5])
      .a('lengan', add => add(G.cap(0.08, 0.26), '#cdd8ff', [0, -0.05, 0.14], [1, 1, 1], [1.1, 0, 0]), [[-0.4, 0.95, 0.1, 0, 0], [0.4, 0.95, 0.1, 0, 1]], { badan: true, ayun: 0.4 });
  },
  bara(w) {
    w.b(G.ico(0.42), '#ff6a1f', [0, 0.6, 0]).s(G.cone(0.26, 0.6, 9), '#ffb020', [0, 1.12, -0.04], [1, 1, 1], [-0.15, 0, 0], 0.8).s(G.cone(0.14, 0.42, 8), '#fff0a0', [0, 1.08, 0.08], [1, 1, 1], [0, 0, 0], 0.8).lr(G.cone(0.14, 0.4, 7), '#ff8a1f', [0.26, 0.98, -0.02], undefined, [0, 0, -0.5], 0.8);
    for (const [x, y, z, r] of [[0.36, 0.5, 0.12, 0.16], [-0.38, 0.62, 0, 0.17], [0.05, 0.3, 0.3, 0.14], [0.1, 0.62, -0.38, 0.18], [-0.2, 0.34, -0.22, 0.15]]) w.s(G.ico(r), '#4a2a26', [x, y, z], [1, 0.8, 1]);
    w.mata(0.15, 0.68, 0.34, 0.1, '#7a1500', '#fff4a8').alis(0.16, 0.82, 0.38, 0.2, -0.45, '#4a2a26').kaki([[-0.18, 0.28, 0], [0.18, 0.28, 0]], 0.08, 0.14, '#4a2a26');
  },
  kesatria(w) {
    w.b(G.box(0.52, 0.52, 0.34), '#dfe4ee', [0, 0.72, 0]).s(G.box(0.4, 0.05, 0.03), '#4a5266', [0, 0.82, 0.18]).s(G.box(0.36, 0.05, 0.03), '#4a5266', [0, 0.7, 0.18]).s(G.box(0.3, 0.05, 0.03), '#4a5266', [0, 0.58, 0.18]).s(G.sph(0.24, 14, 10), '#fbf6e6', [0, 1.18, 0.02]).lr(G.sph(0.065, 8, 6), '#1a1020', [0.09, 1.2, 0.2]).lr(G.sph(0.028, 6, 5), '#ff3b3b', [0.09, 1.2, 0.26], undefined, undefined, 1).s(G.box(0.16, 0.07, 0.06), '#fbf6e6', [0, 1.0, 0.13])
      .s(G.sph(0.27, 14, 8), '#7a86a0', [0, 1.27, -0.02], [1, 0.75, 1]).s(G.cone(0.07, 0.3, 6), '#c0283c', [0, 1.55, -0.05]).lr(G.sph(0.15, 10, 8), '#7a86a0', [0.34, 0.94, 0]).s(G.cyl(0.26, 0.26, 0.07, 18), '#8a2f3c', [-0.42, 0.66, 0.26], [1, 1, 1], [PI / 2, 0, 0]).s(G.sph(0.08, 8, 6), '#ffd34d', [-0.42, 0.66, 0.31], [1, 1, 0.6])
      .a('pedang', add => { add(G.cap(0.05, 0.24), '#fbf6e6', [0, -0.12, 0.06]); add(G.box(0.07, 0.78, 0.03), '#e8f0fa', [0, 0.16, 0.24]); add(G.box(0.26, 0.05, 0.07), '#ffd34d', [0, -0.24, 0.24]); }, [[0.42, 0.88, 0, 0, 0]], { badan: true, ayun: 0.6 })
      .a('kaki', add => { add(G.cap(0.05, 0.2), '#fbf6e6', [0, -0.12, 0]); add(G.box(0.15, 0.09, 0.26), '#4a5266', [0, -0.32, 0.05]); }, [[-0.14, 0.42, 0, 0, 1], [0.14, 0.42, 0, 0, 0]]);
  },

  /* ---------- boss tiap dunia ---------- */
  bosJamur(w) {
    w.s(G.cyl(0.42, 0.56, 0.8, 18), '#f3dfbb', [0, 0.62, 0]).b(G.sph(0.92, 26, 18), '#e23b5a', [0, 1.12, 0], [1, 0.72, 1]).s(G.cyl(0.86, 0.6, 0.14, 22), '#ffcf9a', [0, 0.98, 0]);
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + 0.3, h = i % 2 ? 1.52 : 1.3, d = Math.sqrt(Math.max(0, 1 - ((h - 1.12) / 0.67) ** 2)) * 0.88; w.s(G.sph(i % 2 ? 0.13 : 0.17, 8, 6), '#fff6e0', [Math.sin(a) * d, h, Math.cos(a) * d], [1, 0.6, 1]); }
    mahkota(w, 1.76, 0.32);
    w.mata(0.19, 0.72, 0.44, 0.13, '#7a0020', '#fff4a8').alis(0.2, 0.9, 0.5, 0.26, -0.4).s(G.box(0.34, 0.1, 0.05), '#5a1020', [0, 0.46, 0.52]).lr(G.cone(0.05, 0.12, 5), '#ffffff', [0.1, 0.47, 0.55], undefined, [PI, 0, 0])
      .a('lengan', add => { add(G.cap(0.12, 0.3), '#e8cf9f', [0, -0.18, 0]); add(G.sph(0.19, 10, 8), '#f3dfbb', [0, -0.44, 0.02]); }, [[-0.62, 0.78, 0.1, 0, 0], [0.62, 0.78, 0.1, 0, 1]], { badan: true, ayun: 0.6 }).kaki([[-0.26, 0.26, 0.05], [0.26, 0.26, 0.05]], 0.16, 0.1, '#d9bd88');
  },
  bosKala(w) {
    w.b(G.sph(0.6, 22, 14), '#d98324', [0, 0.6, 0], [1.05, 0.62, 1.3]);
    for (let i = 0; i < 3; i++) w.s(G.tor(0.56 - i * 0.06, 0.05, 8, 20, PI), '#8a4a10', [0, 0.6, -0.1 - i * 0.28], [1.05, 0.72, 1]);
    // ekor melengkung ke depan dengan sengat
    for (let i = 0; i < 7; i++) { const a = i / 6 * 2.5; w.s(G.sph(0.24 - i * 0.018, 12, 8), i % 2 ? '#b86a18' : '#e8963a', [0, 0.75 + Math.sin(a) * 0.92 + i * 0.05, -0.8 - Math.sin(a * 0.9) * 0.35 + (1 - Math.cos(a)) * 0.34]); }
    w.s(G.cone(0.13, 0.42, 8), '#c0ff4a', [0, 1.38, 0.18], [1, 1, 1], [2.2, 0, 0], 0.7).mata(0.2, 0.78, 0.68, 0.13, '#8a0010', '#ffe066').alis(0.21, 0.94, 0.72, 0.26, -0.45).lr(G.cone(0.07, 0.22, 6), '#fff0d0', [0.12, 0.42, 0.78], undefined, [2.6, 0, 0]);
    mahkota(w, 0.98, 0.22, 0.35);
    w.a('capit', add => { add(G.cap(0.1, 0.4), '#b86a18', [0, 0, 0.2], [1, 1, 1], [PI / 2, 0, 0]); add(G.sph(0.28, 14, 10), '#e8963a', [0, 0.04, 0.62], [0.85, 0.75, 1.15]); add(G.cone(0.1, 0.42, 7), '#5a2c08', [-0.13, 0.06, 0.98], [1, 1, 1], [PI / 2, 0, 0.18]); add(G.cone(0.1, 0.42, 7), '#5a2c08', [0.13, 0.06, 0.98], [1, 1, 1], [PI / 2, 0, -0.18]); }, [[-0.6, 0.62, 0.4, 0.3, 0], [0.6, 0.62, 0.4, -0.3, 1]], { badan: true, ayun: 0.35 });
    kakiSerangga(w, '#8a4a10', [0.45, 0.15, -0.15, -0.45], 0.5, 0.5, 1.3);
  },
  bosGorila(w) {
    w.b(G.sph(0.66, 22, 16), '#5b4b6e', [0, 1.02, 0], [1.1, 1, 0.9]).s(G.sph(0.46, 16, 12), '#b9a3b0', [0, 0.98, 0.3], [1, 0.95, 0.75]).s(G.sph(0.36, 16, 12), '#4b3d5c', [0, 1.62, 0.18]).s(G.sph(0.27, 14, 10), '#c9b3bd', [0, 1.54, 0.38], [1, 0.8, 0.6])
      .mata(0.13, 1.68, 0.46, 0.08, '#c0001a', '#fff0b0').alis(0.13, 1.78, 0.5, 0.2, -0.4).s(G.box(0.26, 0.08, 0.04), '#3a0a18', [0, 1.44, 0.54]).lr(G.cone(0.035, 0.1, 5), '#ffffff', [0.08, 1.46, 0.56])
      .s(G.sph(0.37, 16, 10), '#ffc21a', [0, 1.8, 0.12], [1, 0.62, 1]).s(G.cyl(0.42, 0.42, 0.05, 18), '#ffc21a', [0, 1.76, 0.18]).s(G.box(0.08, 0.06, 0.5), '#e08a00', [0, 2.02, 0.12]).s(G.box(0.12, 0.5, 0.05), '#e0263a', [0, 1.02, 0.66])
      .a('lengan', add => { add(G.cap(0.2, 0.46), '#4b3d5c', [0, -0.24, 0]); add(G.cap(0.18, 0.3), '#5b4b6e', [0, -0.62, 0.08]); add(G.sph(0.24, 12, 10), '#2f2540', [0, -0.92, 0.1]); }, [[-0.82, 1.26, 0.06, 0, 0], [0.82, 1.26, 0.06, 0, 1]], { badan: true, ayun: 0.7 }).kaki([[-0.3, 0.42, 0, 0, 1], [0.3, 0.42, 0, 0, 0]], 0.2, 0.18, '#4b3d5c');
  },
  bosGolem(w) {
    w.b(G.ico(0.74), '#7f8798', [0, 1.05, 0], [1.15, 0.95, 0.9]).s(G.ico(0.36), '#a5adbd', [0, 1.78, 0.16]).lr(G.box(0.15, 0.09, 0.06), '#38e6ff', [0.15, 1.8, 0.48], undefined, [0, 0, 0.35], 1).s(G.box(0.26, 0.06, 0.05), '#2c3340', [0, 1.6, 0.46]).s(G.ico(0.2), '#38e6ff', [0, 1.1, 0.6], [1, 1.2, 0.7], [0, 0, 0], 1);
    for (const [x, y, z, h, rx, rz] of [[-0.6, 1.7, -0.1, 0.8, -0.2, 0.5], [0.6, 1.7, -0.1, 0.8, -0.2, -0.5], [-0.3, 1.9, -0.36, 0.7, -0.5, 0.2], [0.3, 1.9, -0.36, 0.7, -0.5, -0.2], [0, 2.2, 0, 0.5, 0, 0]]) w.s(G.cone(0.13, h, 5), '#5fd9ff', [x, y, z], [1, 1, 1], [rx, 0, rz], 0.6);
    w.a('lengan', add => { add(G.ico(0.26), '#6d7486', [0, -0.14, 0]); add(G.ico(0.4), '#8d95a7', [0, -0.66, 0.05]); add(G.cone(0.08, 0.26, 5), '#5fd9ff', [0, -0.5, 0.4], [1, 1, 1], [1.2, 0, 0], 0.6); }, [[-0.96, 1.4, 0, 0, 0], [0.96, 1.4, 0, 0, 1]], { badan: true, ayun: 0.5 })
      .a('kaki', add => add(G.ico(0.32), '#6d7486', [0, -0.18, 0], [1, 1.2, 1.15]), [[-0.38, 0.46, 0, 0, 1], [0.38, 0.46, 0, 0, 0]]);
  },
  bosGurita(w) {
    w.b(G.sph(0.72, 24, 18), '#b04be0', [0, 1.2, -0.05], [1, 1.12, 1]).s(G.sph(0.5, 16, 10), '#8a2fc0', [0, 0.62, 0], [1.2, 0.6, 1.2]).mata(0.26, 1.12, 0.6, 0.19, '#2a0040', '#fff27a').alis(0.27, 1.36, 0.66, 0.36, -0.4).s(G.sph(0.16, 10, 8), '#5a1080', [0, 0.78, 0.64], [1.3, 0.8, 0.5]);
    for (const [x, y, z, r] of [[-0.4, 1.7, 0.2, 0.12], [0.45, 1.62, 0.1, 0.15], [0.1, 1.95, -0.1, 0.12], [-0.5, 1.4, -0.4, 0.16], [0.4, 1.5, -0.5, 0.13]]) w.s(G.sph(r, 8, 6), '#e0a0ff', [x, y, z], [1, 1, 0.8]);
    w.s(G.cyl(0.56, 0.62, 0.1, 20), '#1c1430', [0, 1.72, -0.02], [1, 1, 1], [0.08, 0, 0]).s(G.sph(0.46, 16, 10), '#1c1430', [0, 1.82, -0.05], [1.1, 0.8, 0.8]).s(G.sph(0.12, 10, 8), '#ffffff', [0, 1.94, 0.33], [1, 1, 0.5]).lr(G.sph(0.03, 6, 5), '#1c1430', [0.045, 1.96, 0.39]);
    w.a('lengan', add => { add(G.cap(0.15, 0.4), '#a040d0', [0.24, 0, 0], [1, 1, 1], [0, 0, 1.2]); add(G.cap(0.11, 0.36), '#b04be0', [0.62, -0.18, 0], [1, 1, 1], [0, 0, 1.0]); add(G.cap(0.07, 0.24), '#e0a0ff', [0.92, -0.2, 0], [1, 1, 1], [0, 0, 1.9]); add(G.sph(0.07, 6, 5), '#ffd0ff', [0.5, -0.02, 0.12]); }, Array.from({ length: 8 }, (_, i) => [0, 0.5, 0, i * PI / 4 + 0.39, i % 2]), { sumbu: 'y', ayun: 0.3 });
  },
  bosMesin(w) {
    w.b(G.box(1.3, 0.72, 1.3), '#d2742e', [0, 0.86, 0]).s(G.box(1.36, 0.14, 1.36), '#3a4150', [0, 0.52, 0]).s(G.box(0.86, 0.5, 0.8), '#59637a', [0, 1.44, 0.06]).s(G.sph(0.24, 16, 12), '#ff2a2a', [0, 1.46, 0.46], [1, 1, 0.5], [0, 0, 0], 1).s(G.sph(0.1, 10, 8), '#ffe0a0', [0, 1.46, 0.57], [1, 1, 0.5], [0, 0, 0], 1).s(G.tor(0.26, 0.05, 8, 20), '#20242e', [0, 1.46, 0.48])
      .lr(G.cyl(0.12, 0.15, 0.7, 12), '#3a4150', [0.36, 1.86, -0.36]).lr(G.cyl(0.13, 0.13, 0.07, 12), '#ffb020', [0.36, 2.16, -0.36]).lr(G.cyl(0.13, 0.16, 0.8, 12), '#59637a', [0.76, 1.12, 0.42], undefined, [PI / 2, 0, 0]).lr(G.tor(0.13, 0.04, 6, 14), '#ffb020', [0.76, 1.12, 0.82]);
    for (const x of [-0.45, -0.15, 0.15, 0.45]) w.s(G.box(0.14, 0.2, 0.05), x % 0.3 ? '#ffd34d' : '#ffd34d', [x, 0.84, 0.67], [1, 1, 1], [0, 0, 0.5]);
    for (const x of [-0.72, 0.72]) w.s(G.box(0.3, 0.42, 1.5), '#262b36', [x, 0.24, 0]);
    w.a('roda', add => { add(G.cyl(0.2, 0.2, 0.34, 12), '#6d7486', [0, 0, 0], [1, 1, 1], [0, 0, PI / 2]); add(G.box(0.36, 0.08, 0.3), '#ffb020', [0, 0, 0]); }, [-0.72, 0.72].flatMap(x => [-0.5, 0, 0.5].map(z => [x, 0.24, z, 0, 0])), { ayun: 3.1, laju: 0.5 });
  },
  bosYeti(w) {
    w.b(G.cap(0.7, 0.4), '#bfe6ff', [0, 1.2, 0], [1.08, 1, 0.88]).s(G.sph(0.46, 16, 12), '#ffffff', [0, 0.98, 0.34], [1, 1.05, 0.7]).s(G.sph(0.4, 16, 12), '#3f7fc4', [0, 1.6, 0.4], [1.05, 0.85, 0.6]).mata(0.15, 1.68, 0.6, 0.11, '#c0001a', '#eaffff').alis(0.17, 1.84, 0.62, 0.26, -0.4, '#ffffff').s(G.box(0.34, 0.12, 0.04), '#10284a', [0, 1.42, 0.62]).lr(G.cone(0.05, 0.16, 5), '#ffffff', [0.11, 1.42, 0.65]).lr(G.cone(0.05, 0.12, 5), '#ffffff', [0.05, 1.46, 0.65], undefined, [PI, 0, 0]).lr(G.cone(0.15, 0.62, 9), '#7a6a58', [0.56, 2.0, 0], undefined, [0, 0, -0.8]);
    for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; w.s(G.cone(0.1, i % 2 ? 0.34 : 0.54, 5), '#8ff0ff', [Math.cos(a) * 0.36, 2.2, Math.sin(a) * 0.36], [1, 1, 1], [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3], 0.6); }
    w.a('lengan', add => { add(G.cap(0.24, 0.52), '#a8d8f8', [0, -0.3, 0]); add(G.sph(0.28, 12, 10), '#3f7fc4', [0, -0.78, 0.04]); add(G.cone(0.05, 0.18, 5), '#ffffff', [0.1, -1.0, 0.12], [1, 1, 1], [PI, 0, 0]); add(G.cone(0.05, 0.18, 5), '#ffffff', [-0.1, -1.0, 0.12], [1, 1, 1], [PI, 0, 0]); }, [[-0.88, 1.5, 0.04, 0, 0], [0.88, 1.5, 0.04, 0, 1]], { badan: true, ayun: 0.75 }).kaki([[-0.32, 0.46, 0, 0, 1], [0.32, 0.46, 0, 0, 0]], 0.23, 0.16, '#a8d8f8');
  },
  bosNaga(w) {
    w.b(G.sph(0.6, 22, 16), '#e2362a', [0, 1.3, 0], [0.95, 0.85, 1.35]).s(G.sph(0.44, 16, 10), '#ffc46a', [0, 1.14, 0.2], [0.9, 0.75, 1.3]);
    for (let i = 0; i < 4; i++) w.s(G.sph(0.3 - i * 0.02, 12, 10), '#e2362a', [0, 1.5 + i * 0.17, 0.62 + i * 0.13]);
    w.s(G.sph(0.33, 16, 12), '#e2362a', [0, 2.12, 1.12], [1, 0.85, 1.1]).s(G.box(0.36, 0.2, 0.42), '#c42418', [0, 2.02, 1.46]).s(G.box(0.3, 0.05, 0.36), '#ffb020', [0, 1.9, 1.46], [1, 1, 1], [0, 0, 0], 0.8).lr(G.sph(0.045, 6, 5), '#3a0800', [0.09, 2.1, 1.68]).lr(G.cone(0.04, 0.13, 5), '#ffffff', [0.13, 1.9, 1.62], undefined, [PI, 0, 0]).mata(0.19, 2.26, 1.32, 0.09, '#3a0800', '#ffe640').alis(0.19, 2.37, 1.36, 0.2, -0.4, '#7a1208').lr(G.cone(0.09, 0.5, 8), '#ffe0a0', [0.2, 2.46, 0.92], undefined, [-0.7, 0, -0.25]);
    for (let i = 0; i < 6; i++) { w.s(G.sph(0.32 - i * 0.045, 12, 8), i % 2 ? '#c42418' : '#e2362a', [Math.sin(i * 0.7) * 0.12, 1.2 - i * 0.06, -0.78 - i * 0.26]); w.s(G.cone(0.09, 0.26, 4), '#ffb020', [0, 1.86 - i * 0.11, 0.35 - i * 0.36], [1, 1, 1], [-0.3, 0, 0]); }
    w.s(G.cone(0.2, 0.36, 4), '#ffb020', [0.02, 0.9, -2.2], [1, 1, 0.4], [-PI / 2, 0, 0]).lr(G.cap(0.1, 0.22), '#c42418', [0.32, 0.78, 0.3]).lr(G.cap(0.12, 0.22), '#c42418', [0.34, 0.76, -0.4]);
    sayap(w, 1.62, -0.05, 1.15, 0.95, '#ff8a3a', '#a01c10', { ayun: 0.6, laju: 1.6 });
  },
  bosGelap(w) {
    w.b(G.cone(0.82, 1.7, 20), '#4b2f86', [0, 0.95, 0]).s(G.cone(0.95, 1.6, 18), '#1d1236', [0, 0.92, -0.16]).s(G.tor(0.7, 0.07, 8, 26), '#ffd34d', [0, 0.18, 0], [1, 1, 1], [PI / 2, 0, 0]).lr(G.sph(0.34, 14, 10), '#2a1c4c', [0.52, 1.42, 0], [1.1, 0.8, 1]).lr(G.cone(0.1, 0.4, 6), '#ffd34d', [0.68, 1.72, 0], undefined, [0, 0, -0.5])
      .s(G.sph(0.36, 18, 14), '#2a1c4c', [0, 1.86, 0.04]).s(G.box(0.46, 0.13, 0.1), '#0a0514', [0, 1.88, 0.33]).lr(G.sph(0.075, 8, 6), '#ff2a4a', [0.12, 1.89, 0.39], [1.4, 0.8, 0.6], [0, 0, 0.4], 1).s(G.cone(0.05, 0.34, 4), '#ffd34d', [0, 1.72, 0.4], [1, 1, 0.5], [PI, 0, 0]).lr(G.cone(0.12, 0.72, 9), '#e8dcc0', [0.42, 2.22, 0], undefined, [0, 0, -0.55]).s(G.ico(0.13), '#c04aff', [0, 1.24, 0.5], [1, 1.2, 0.7], [0, 0, 0], 1);
    mahkota(w, 2.2, 0.24);
    w.a('pedang', add => { add(G.cap(0.13, 0.34), '#2a1c4c', [0, -0.2, 0.08]); add(G.sph(0.15, 10, 8), '#0f0820', [0, -0.46, 0.16]); add(G.box(0.16, 1.5, 0.05), '#c04aff', [0, 0.36, 0.42], [1, 1, 1], [0.12, 0, 0], 0.6); add(G.box(0.5, 0.1, 0.12), '#ffd34d', [0, -0.4, 0.34]); }, [[0.78, 1.34, 0.12, 0, 0]], { badan: true, ayun: 0.55 })
      .a('tangan', add => { add(G.cap(0.13, 0.34), '#2a1c4c', [0, -0.2, 0.08]); add(G.sph(0.15, 10, 8), '#0f0820', [0, -0.46, 0.16]); add(G.ico(0.17), '#c04aff', [0, -0.46, 0.42], [1, 1, 1], [0, 0, 0], 1); }, [[-0.78, 1.34, 0.12, 0, 1]], { badan: true, ayun: 0.3 });
  }
};
function mahkota(w, y, r, z = 0) {
  w.s(G.cyl(r, r * 0.92, r * 0.5, 14), '#ffd34d', [0, y, z]);
  for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; w.s(G.cone(r * 0.26, r * 0.8, 5), '#ffe88a', [Math.cos(a) * r * 0.85, y + r * 0.55, z + Math.sin(a) * r * 0.85]); }
}
RAKIT.mini = RAKIT.lendir;
const TERBANG = { kelelawar: 0.1, hantu: 0.09, dukun: 0.05, bosNaga: 0.12, bosGelap: 0.06 };   // melayang naik turun
const LOMPAT = { lendir: 0.32, mini: 0.4, grunt: 0.1 };

function bahan(kind) {
  if (RAKIT[kind]) { const w = wadah(); RAKIT[kind](w); return w; }
  const e = rakitMusuh(kind);
  e.root.remove(e.hpBar);
  // empat monster pertama: kaki memakai bentuk yang sama
  return { body: e.body, badan: e.bodyMesh, anggota: [{ g: e.legs[0], posisi: e.legs.map((l, i) => ({ x: l.position.x, y: l.position.y, z: l.position.z, yaw: 0, fase: i % 2 })), sumbu: 'x', ayun: 0.55, laju: 1, badan: false }] };
}
function satu(grup) {   // semua mesh di grup jadi satu bentuk berwarna titik
  grup.position.set(0, 0, 0); grup.rotation.set(0, 0, 0);
  const h = lebur(grup, () => false, true, true);
  return h[0] ? h[0].geometry : null;
}

/* ---------- penggambar massal ---------- */
const _r = new THREE.Matrix4(), _b = new THREE.Matrix4(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _e = new THREE.Euler(), _c = new THREE.Color(), _x = new THREE.Vector3();
const PUTIH = new THREE.Color('#ffffff'), ES = new THREE.Color('#9fe6ff'), RACUN = new THREE.Color('#9dff5a');
export class Pasukan {
  constructor(scene) {
    this.scene = scene; this.jenis = new Map();
    this.matBadan = new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: GRAD });
    this.matSisa = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD });
    const bar = (w, h, u) => { const m = this.im(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: '#ffffff', depthTest: false, transparent: true, opacity: u ? 1 : 0.8, toneMapped: false }), 240, true); m.renderOrder = 10 + u; return m; };
    this.barB = bar(0.9, 0.14, 0); this.barA = bar(0.86, 0.09, 1); this.barP = bar(0.86, 0.05, 1);
    this.perisai = this.im(new THREE.SphereGeometry(0.72, 18, 12), new THREE.MeshBasicMaterial({ color: '#7fd0ff', transparent: true, opacity: 0.3, depthWrite: false }), 60, false);
  }
  im(geo, mat, n, warna, bayang = false) {
    const m = new THREE.InstancedMesh(geo, mat, n);
    m.count = 0; m.frustumCulled = false; m.castShadow = bayang; m.receiveShadow = false;
    if (warna) for (let i = 0; i < n; i++) m.setColorAt(i, PUTIH);
    this.scene.add(m);
    return m;
  }
  ambil(kind, bos) {
    let J = this.jenis.get(kind);
    if (J) return J;
    const w = bahan(kind), n = bos ? 6 : 130;
    const gb = w.badan.geometry.clone(); w.badan.updateMatrix(); gb.applyMatrix4(w.badan.matrix);
    J = { col: w.badan.material.color.clone(), badan: this.im(gb, this.matBadan, n, true, true), n };
    w.body.remove(w.badan);
    const gs = satu(w.body);
    J.sisa = gs && this.im(gs, this.matSisa, n, false);
    J.anggota = w.anggota.map(a => ({ ...a, mesh: this.im(satu(a.g), this.matSisa, n * a.posisi.length, false) }));
    this.jenis.set(kind, J);
    return J;
  }
  // o: { kind, bos, x, y, z, yaw, sx, sy, sq, walk, beku, racun, flash, frac, sh, bar, barY, uk }
  gambar(daftar, kam, t) {
    for (const J of this.jenis.values()) { J.badan.count = 0; if (J.sisa) J.sisa.count = 0; for (const a of J.anggota) a.mesh.count = 0; }
    let nb = 0, np = 0, ns = 0;
    const lebih = 1;
    for (const o of daftar) {
      const J = this.ambil(o.kind, o.bos), i = J.badan.count;
      if (i >= J.n) continue;
      const jalan = o.beku ? 0 : 1, f = o.walk * 6;
      _r.compose(_p.set(o.x, o.y, o.z), _q.setFromAxisAngle(_x.set(0, 1, 0), o.yaw), _s.set(o.sx, o.sy, o.sx));
      const melayang = TERBANG[o.kind], by = melayang ? Math.sin(t * 4 + o.fase) * melayang : Math.abs(Math.sin(f * (LOMPAT[o.kind] ? 0.55 : 1))) * (LOMPAT[o.kind] || 0.06) * jalan;
      _b.multiplyMatrices(_r, _m.compose(_p.set(0, by, 0), _q.identity(), _s.set(1 + o.sq * 0.25, 1 - o.sq * 0.22, 1 + o.sq * 0.25)));
      J.badan.setMatrixAt(i, _b); J.badan.count = i + 1;
      _c.copy(J.col);
      if (o.beku) _c.lerp(ES, 0.75); else if (o.racun) _c.lerp(RACUN, 0.5);
      if (o.flash > 0) { _c.lerp(PUTIH, o.flash * 0.8); _c.multiplyScalar(1 + o.flash * 0.9); }
      J.badan.setColorAt(i, _c);
      if (J.sisa) { J.sisa.setMatrixAt(i, _b); J.sisa.count = i + 1; }
      for (const a of J.anggota) for (const p of a.posisi) {
        const s = Math.sin((o.walk * 6 + (melayang ? t * 5 : 0)) * a.laju + p.fase * PI) * a.ayun * jalan;
        _e.set(a.sumbu === 'x' ? (a.ayun > 3 ? o.walk * 6 : s) : 0, p.yaw + (a.sumbu === 'y' ? s : 0), a.sumbu === 'z' ? s : 0, 'YXZ');
        _m.compose(_p.set(p.x, p.y, p.z), _q.setFromEuler(_e), _s.set(1, 1, 1));
        a.mesh.setMatrixAt(a.mesh.count, _m.premultiply(a.badan ? _b : _r)); a.mesh.count++;
      }
      if (o.sh > 0 && ns < 60) { const d = 1 + 0.04 * Math.sin(t * 6 + o.fase), k = o.uk * (o.bos ? 1.75 : 1) * d; this.perisai.setMatrixAt(ns++, _m.compose(_p.set(o.x, o.y + 0.55 * o.uk * (o.bos ? 1.7 : 1), o.z), _q.identity(), _s.set(k, k, k))); }
      if (o.bar && nb < 240) {
        const k = o.bos ? 2.1 : 0.85 * lebih, fr = Math.max(0.001, o.frac);
        this.barB.setMatrixAt(nb, _m.compose(_p.set(o.x, o.barY, o.z), kam.quaternion, _s.set(k, o.bos ? 1.5 : 1, 1))); this.barB.setColorAt(nb, _c.set('#2a0a0a'));
        _p.set(-0.43 * (1 - fr) * k, 0, 0.002).applyQuaternion(kam.quaternion); _p.x += o.x; _p.y += o.barY; _p.z += o.z;
        this.barA.setMatrixAt(nb, _m.compose(_p, kam.quaternion, _s.set(fr * k, o.bos ? 1.5 : 1, 1)));
        this.barA.setColorAt(nb++, _c.set(o.frac > 0.5 ? '#6fff7a' : o.frac > 0.25 ? '#ffd34d' : '#ff5a4d'));
        if (o.sh > 0) { _p.set(-0.43 * (1 - o.sh) * k, 0.12, 0.002).applyQuaternion(kam.quaternion); _p.x += o.x; _p.y += o.barY; _p.z += o.z; this.barP.setMatrixAt(np, _m.compose(_p, kam.quaternion, _s.set(o.sh * k, 1, 1))); this.barP.setColorAt(np++, _c.set('#6fc8ff')); }
      }
    }
    this.barB.count = this.barA.count = nb; this.barP.count = np; this.perisai.count = ns;
    for (const m of [this.barB, this.barA, this.barP, this.perisai]) segarkan(m);
    for (const J of this.jenis.values()) { segarkan(J.badan); if (J.sisa) segarkan(J.sisa); for (const a of J.anggota) segarkan(a.mesh); }
  }
}
function segarkan(m) { m.visible = m.count > 0; if (!m.count) return; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
export const JENIS_MODEL = ['grunt', 'runner', 'tank', 'boss', ...Object.keys(RAKIT)];
