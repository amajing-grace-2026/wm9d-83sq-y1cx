// Model 3D: tower karakter (bisa bergerak, menembak), musuh, dan peluru.
// Gaya kartun: MeshToonMaterial dengan 4 tingkat cahaya.
import * as THREE from '../vendor/three.module.min.js';
import { TOWERS } from './data.js';
import { getSkin } from './skins.js';

const GRAD = new THREE.DataTexture(new Uint8Array([70, 130, 200, 255]), 4, 1, THREE.RedFormat);
GRAD.minFilter = THREE.NearestFilter;
GRAD.magFilter = THREE.NearestFilter;
GRAD.needsUpdate = true;

// mode realistis (PBR) dipakai untuk tower; monster tetap kartun
let REAL = false;
const matCache = new Map();
export function mat(color, em = 0, emCol) {
  const key = (REAL ? 'R' : 'T') + color + '|' + em + '|' + (emCol || '');
  if (matCache.has(key)) return matCache.get(key);
  let m;
  if (REAL) {
    const c = new THREE.Color(color);
    const lum = 0.3 * c.r + 0.59 * c.g + 0.11 * c.b;
    const metal = lum < 0.28 ? 0.55 : 0.08;
    m = new THREE.MeshStandardMaterial({ color, roughness: lum < 0.28 ? 0.42 : 0.62, metalness: metal });
  } else {
    m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD });
  }
  if (em > 0) { m.emissive = new THREE.Color(emCol || color); m.emissiveIntensity = em; }
  matCache.set(key, m);
  return m;
}
// material unik per musuh (supaya bisa berkedip saat kena)
export function ownMat(color) {
  return new THREE.MeshToonMaterial({ color, gradientMap: GRAD });
}

const SH = true;
function M(geo, color, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], opt = {}) {
  const m = new THREE.Mesh(geo, opt.own ? ownMat(color) : mat(color, opt.em || 0, opt.emCol));
  m.position.set(pos[0], pos[1], pos[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.scale.set(scale[0], scale[1], scale[2]);
  m.castShadow = SH;
  m.receiveShadow = true;
  return m;
}
const G = {
  box: (x, y, z) => new THREE.BoxGeometry(x, y, z),
  cyl: (rt, rb, h, s = 14) => new THREE.CylinderGeometry(rt, rb, h, s),
  cone: (r, h, s = 12) => new THREE.ConeGeometry(r, h, s),
  sph: (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h),
  cap: (r, l) => new THREE.CapsuleGeometry(r, l, 4, 10),
  tor: (R, r, s = 12, t = 24, a = Math.PI * 2) => new THREE.TorusGeometry(R, r, s, t, a),
  ico: (r) => new THREE.IcosahedronGeometry(r, 1)
};

// ---------- figur manusia kartun (dipakai tower karakter) ----------
export function human({ skin = '#ffd1a6', cloth = '#4a6cf7', trim = '#ffffff', hair = '#3a2a22', hat = null, scale = 1 } = {}) {
  const g = new THREE.Group();
  const hips = new THREE.Group(); hips.position.y = 0.75 * scale; g.add(hips);
  const torso = M(G.cap(0.2, 0.36), cloth, [0, 1.05 * scale, 0], [0, 0, 0], [1, 1, 1]);
  g.add(torso);
  g.add(M(G.box(0.36, 0.1, 0.26), trim, [0, 0.8 * scale, 0]));
  const head = new THREE.Group(); head.position.set(0, 1.48 * scale, 0); g.add(head);
  head.add(M(G.sph(0.21, 18, 14), skin, [0, 0, 0]));
  const hc = M(new THREE.SphereGeometry(0.225, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, [0, 0.04, 0]);
  head.add(hc);
  for (const x of [-0.07, 0.07]) head.add(M(G.sph(0.035, 8, 6), '#222', [x, 0.02, 0.19]));
  head.add(M(G.sph(0.045, 8, 6), '#ff9fb0', [-0.12, -0.06, 0.16]));
  head.add(M(G.sph(0.045, 8, 6), '#ff9fb0', [0.12, -0.06, 0.16]));
  if (hat) {
    head.add(M(G.cone(0.26, 0.34, 14), hat, [0, 0.27, 0], [0, 0, 0]));
    head.add(M(G.cyl(0.3, 0.3, 0.05, 14), hat, [0, 0.12, 0]));
  }
  const arms = {};
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.27, 1.22 * scale, 0); g.add(pivot);
    pivot.add(M(G.cap(0.07, 0.36), cloth, [0, -0.2, 0]));
    pivot.add(M(G.sph(0.09, 8, 6), skin, [0, -0.45, 0]));
    arms[side < 0 ? 'L' : 'R'] = pivot;
  }
  const legs = {};
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.12, 0.75 * scale, 0); g.add(pivot);
    pivot.add(M(G.cap(0.09, 0.3), '#6b5a8f', [0, -0.2, 0]));
    pivot.add(M(G.box(0.2, 0.1, 0.28), '#7a4e2e', [0, -0.42, 0.05]));
    legs[side < 0 ? 'L' : 'R'] = pivot;
  }
  return { g, head, torso, arms, legs, hips };
  // (celana dan sepatu: warna lebih hangat, bukan hitam)
}

// ---------- alas tower ----------
function pedestal(color, accent) {
  const g = new THREE.Group();
  g.add(M(G.cyl(0.95, 1.0, 0.26, 24), '#e9e2d0', [0, 0.13, 0], [0, 0, 0]));
  g.add(M(G.cyl(0.82, 0.86, 0.08, 24), '#fff7e3', [0, 0.3, 0]));
  const ring = M(G.tor(0.9, 0.07, 10, 40), accent, [0, 0.3, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 1.0 });
  g.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    g.add(M(G.sph(0.07, 8, 6), accent, [Math.cos(a) * 0.9, 0.34, Math.sin(a) * 0.9], [0, 0, 0], [1, 1, 1], { em: 1.2 }));
  }
  return g;
}

// ---------- kostum figur: bentuk badan dan kepala berubah, bukan sekadar warna ----------
const WHITE = '#ffffff';
const COSTUME_BASE = {
  tentara: { skin: '#d9a878', cloth: '#55613a', trim: '#2e3522', hair: '#1e1b14', hat: null },
  badut: { skin: '#fff6ee', cloth: '#e83a6a', trim: '#ffd23f', hair: '#ff4d6d', hat: null },
  anime: { skin: '#ffe0cc', cloth: '#2b2d5c', trim: '#ffffff', hair: '#3a7bff', hat: null },
  dokter: { skin: '#f0c49c', cloth: '#f4f7fb', trim: '#7fb6ff', hair: '#3a2a22', hat: null },
  merlin: { skin: '#ffd1a6', cloth: '#3d2a7a', trim: '#ffd447', hair: '#f4f4f4', hat: null }
};
const isCostume = (c) => !!COSTUME_BASE[c.skinId];
// figur manusia: pakai kostum tema bila ada, kalau tidak pakai figur klasik
function humanFor(c, base, lvl = 0) {
  if (!isCostume(c)) return human(base);
  const h = human(COSTUME_BASE[c.skinId]);
  COSTUME_DRESS[c.skinId](h, c, lvl);
  return h;
}
function removeEyes(head) {
  for (const o of [...head.children]) {
    if (o.isMesh && o.geometry.parameters && o.geometry.parameters.radius === 0.035) head.remove(o);
  }
}
// helm kubah di atas kepala (tidak menutupi wajah)
function helmetOn(head, col, r = 0.24) {
  head.add(M(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), col, [0, 0.06, 0]));
  head.add(M(G.tor(r, 0.03, 6, 24), '#2a331f', [0, 0.06, 0], [Math.PI / 2, 0, 0]));
}
// mata besar ala anime + rambut runcing. 'g' = grup dengan pusat kepala di (0,0,0)
function animeFace(g, hairCol) {
  for (let i = 0; i < 7; i++) {
    const t = i / 6, x = (t - 0.5) * 0.4, z = -0.02 - Math.sin(t * Math.PI) * 0.1;
    const y = 0.2 - Math.abs(t - 0.5) * 0.14;
    g.add(M(G.cone(0.055, 0.36, 6), hairCol, [x, y + 0.14, z], [z * 2.0, 0, -x * 2.2]));
  }
  for (const s of [-1, 1]) {
    const x = s * 0.075;
    g.add(M(G.sph(0.065, 12, 10), WHITE, [x, 0, 0.17], [0, 0, 0], [1, 1.2, 0.5]));
    g.add(M(G.sph(0.04, 10, 8), '#2a6bff', [x, -0.01, 0.19], [0, 0, 0], [1, 1, 0.5]));
    g.add(M(G.sph(0.02, 8, 6), '#111111', [x, -0.01, 0.21]));
    g.add(M(G.sph(0.012, 6, 5), WHITE, [x + 0.012 * s, 0.015, 0.225], [0, 0, 0], [1, 1, 1], { em: 1.5 }));
  }
}

// Tentara: seragam loreng, helm, rompi taktis, tas punggung, sepatu boot
function dressTentara(h, c, lvl) {
  helmetOn(h.head, '#3d4a2c');
  const camo = ['#6f6a3e', '#3b3f25', '#8c7b4f'];
  const spots = [[-0.1, 1.1, 0.19], [0.09, 1.2, 0.18], [0.02, 0.98, 0.2], [-0.08, 0.92, 0.19], [0.12, 1.02, 0.15], [-0.13, 1.17, 0.15], [0.05, 0.8, 0.17]];
  spots.forEach((p, i) => h.g.add(M(G.sph(0.08, 8, 6), camo[i % 3], p, [0, 0, 0], [1.3, 0.9, 0.35])));
  h.g.add(M(G.box(0.42, 0.36, 0.3), '#2a3020', [0, 1.08, 0.02]));                   // rompi taktis
  h.g.add(M(G.box(0.12, 0.12, 0.08), '#1f2418', [-0.12, 1.0, 0.2]));                // kantong
  h.g.add(M(G.box(0.12, 0.12, 0.08), '#1f2418', [0.12, 1.0, 0.2]));
  if (lvl >= 2) h.g.add(M(G.box(0.36, 0.42, 0.18), '#2a3020', [0, 1.1, -0.24]));   // tas punggung
  for (const L of [h.legs.L, h.legs.R]) L.add(M(G.box(0.23, 0.14, 0.32), '#1c1c1c', [0, -0.42, 0.05]));
}

// Badut sirkus: wig pelangi keriting, hidung merah, senyum, kerah renda, baju belang, sepatu besar
function dressBadut(h) {
  const wig = ['#ff4d6d', '#ffd23f', '#3ad0ff', '#7bff6a'];
  const curls = [[-0.2, 0.1, -0.02], [0.2, 0.1, -0.02], [-0.13, 0.25, 0.03], [0.13, 0.25, 0.03], [0, 0.3, -0.04], [-0.2, -0.04, -0.12], [0.2, -0.04, -0.12], [0, 0.12, -0.22]];
  curls.forEach((p, i) => h.head.add(M(G.sph(0.1, 10, 8), wig[i % 4], p)));
  h.head.add(M(G.sph(0.075, 10, 8), '#ff2a2a', [0, -0.03, 0.22], [0, 0, 0], [1, 1, 1], { em: 0.5 }));
  h.head.add(M(G.tor(0.08, 0.016, 6, 14, Math.PI), '#e0184a', [0, -0.1, 0.19], [0, 0, Math.PI]));
  h.g.add(M(G.tor(0.21, 0.05, 8, 24), WHITE, [0, 1.37, 0], [Math.PI / 2, 0, 0]));
  for (const y of [0.86, 1.0, 1.14]) h.g.add(M(G.cyl(0.206, 0.206, 0.07, 16), '#ffd23f', [0, y, 0]));
  for (const L of [h.legs.L, h.legs.R]) L.add(M(G.box(0.27, 0.16, 0.52), '#ffd23f', [0, -0.42, 0.12]));
}

// Pemuda anime: rambut biru runcing, mata besar, syal merah, rok lipit, kemeja putih
function dressAnime(h) {
  removeEyes(h.head);
  animeFace(h.head, '#3a7bff');
  h.g.add(M(G.tor(0.2, 0.045, 8, 24), '#ff3d6e', [0, 1.4, 0], [Math.PI / 2, 0, 0]));
  h.g.add(M(G.box(0.09, 0.32, 0.04), '#ff3d6e', [0.11, 1.2, 0.25], [0.15, 0, 0.15]));
  h.g.add(M(G.box(0.14, 0.32, 0.05), WHITE, [0, 1.05, 0.19]));
  h.g.add(M(G.cyl(0.19, 0.27, 0.28, 14), '#2b2d5c', [0, 0.7, 0]));
}

// Dokter laboratorium: jas lab putih, kacamata, stetoskop, pulpen, papan catatan
function dressDokter(h) {
  for (const s of [-1, 1]) h.head.add(M(G.tor(0.055, 0.012, 6, 16), '#2b2f36', [s * 0.07, 0.03, 0.21]));
  h.g.add(M(G.cyl(0.215, 0.26, 0.36, 14), '#f4f7fb', [0, 0.7, 0]));
  h.g.add(M(G.box(0.06, 0.34, 0.05), '#dfe7f2', [-0.09, 1.04, 0.2]));
  h.g.add(M(G.box(0.06, 0.34, 0.05), '#dfe7f2', [0.09, 1.04, 0.2]));
  h.g.add(M(G.tor(0.2, 0.014, 5, 20, Math.PI), '#2b2f36', [0, 1.36, 0], [Math.PI / 2, 0, 0]));
  h.g.add(M(G.cyl(0.04, 0.04, 0.02, 12), '#9aa8b8', [0.14, 0.98, 0.22], [Math.PI / 2, 0, 0]));
  h.g.add(M(G.cyl(0.013, 0.013, 0.13, 6), '#2e6bd6', [-0.11, 1.0, 0.21], [0.2, 0, 0]));
  h.arms.R.add(M(G.box(0.2, 0.26, 0.02), '#c9a46a', [0, -0.52, 0.12]));              // papan catatan
}

// Merlin: jenggot putih panjang, topi biru berbintang, jubah ungu bertepi emas
function dressMerlin(h) {
  h.g.add(M(G.cyl(0.22, 0.34, 0.72, 16), '#3d2a7a', [0, 0.5, 0]));                  // jubah panjang
  h.g.add(M(G.cyl(0.345, 0.345, 0.05, 16), '#ffd447', [0, 0.15, 0], [0, 0, 0], [1, 1, 1], { em: 0.3 }));
  h.head.add(M(G.cone(0.14, 0.62, 12), '#f4f4f4', [0, -0.34, 0.06], [Math.PI, 0, 0]));   // jenggot
  h.head.add(M(G.box(0.2, 0.04, 0.05), '#f4f4f4', [0, -0.13, 0.2]));                   // kumis
  for (const s of [-1, 1]) h.head.add(M(G.box(0.1, 0.035, 0.035), '#f4f4f4', [s * 0.08, 0.1, 0.2]));
  h.head.add(M(G.cyl(0.3, 0.3, 0.04, 18), '#2a3fa8', [0, 0.23, 0]));                   // pinggiran topi
  h.head.add(M(G.cone(0.23, 0.9, 14), '#2a3fa8', [0, 0.66, 0], [0.12, 0, -0.14]));     // topi penyihir
  for (const p of [[0.08, 0.55, 0.1], [-0.06, 0.82, 0.1], [0.02, 0.4, 0.2], [-0.1, 0.5, 0.05]]) {
    h.head.add(M(G.ico(0.035), '#ffd447', p, [0, 0, 0], [1, 1, 1], { em: 1.6 }));
  }
}

const COSTUME_DRESS = { tentara: dressTentara, badut: dressBadut, anime: dressAnime, dokter: dressDokter, merlin: dressMerlin };

// rig: objek yang dianimasikan tiap frame
function makeRig(root, extra = {}) {
  return Object.assign({
    root, yaw: 0, recoil: 0, flash: 0, spin: 0, pull: 0, fireT: 0,
    fire() { this.recoil = 1; this.flash = 1; this.fireT = 0.25; },
    update(dt, aim) {
      this.recoil = Math.max(0, this.recoil - dt * 7);
      this.flash = Math.max(0, this.flash - dt * 9);
      this.fireT = Math.max(0, this.fireT - dt);
      if (aim !== undefined && aim !== null) {
        let d = aim - this.yaw;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        this.yaw += d * Math.min(1, dt * 10);
        this.root.rotation.y = -this.yaw + Math.PI / 2;
      }
    }
  }, extra);
}

// ---------- karakter tiap tower ----------
const builders = {};

// IK dua segmen (bahu → siku → tangan). Siku mengikuti arah 'pole' supaya lengan tidak terpelintir.
const _ikDown = new THREE.Vector3(0, -1, 0);
const _ikS = new THREE.Vector3(), _ikT = new THREE.Vector3(), _ikDir = new THREE.Vector3();
const _ikP = new THREE.Vector3(), _ikE = new THREE.Vector3(), _ikF = new THREE.Vector3();
const _ikQ = new THREE.Quaternion();
const _tgtR = new THREE.Vector3(), _tgtL = new THREE.Vector3();
const _poleR = new THREE.Vector3(1, -0.3, 0), _poleL = new THREE.Vector3(-1, -0.4, 0);   // siku ke samping & sedikit ke bawah
function armIK(shoulder, elbow, L1, L2, target, pole) {
  _ikS.copy(shoulder.position);
  _ikT.copy(target).sub(_ikS);
  const maxD = (L1 + L2) * 0.999;
  let D = _ikT.length();
  if (D > maxD) { _ikT.multiplyScalar(maxD / D); D = maxD; }
  if (D < 1e-6) D = 1e-6;
  _ikDir.copy(_ikT).divideScalar(D);
  const a = (L1 * L1 - L2 * L2 + D * D) / (2 * D);
  const h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  _ikP.copy(pole).addScaledVector(_ikDir, -pole.dot(_ikDir)).normalize();
  _ikE.copy(_ikS).addScaledVector(_ikDir, a).addScaledVector(_ikP, h);   // posisi siku
  shoulder.quaternion.setFromUnitVectors(_ikDown, _ikF.copy(_ikE).sub(_ikS).normalize());
  elbow.position.set(0, -L1, 0);
  // siku → tangan, relatif ke orientasi bahu
  const fore = _ikF.copy(_ikS).add(_ikT).sub(_ikE).normalize();
  _ikQ.setFromUnitVectors(_ikDown, fore);
  elbow.quaternion.copy(shoulder.quaternion).invert().multiply(_ikQ);
}

builders.archer = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = humanFor(c, { cloth: c.color, trim: c.accent, hat: lvl >= 1 ? '#5c3b1e' : null, hair: '#5b3a1e' }, lvl);
  body.add(h.g);
  // busur di tangan kiri
  const BZ = 0.34;   // jarak busur dari badan (z); tali di posisi ini saat tidak ditarik
  const bow = new THREE.Group(); bow.position.set(0, 1.2, BZ); body.add(bow);
  const bowCol = lvl >= 3 ? '#ffd45a' : '#8b5a2b';
  // setengah lingkaran tegak: ujung atas/bawah di (0, ±0.62, 0), lengkung menghadap +z (arah tembak)
  const arc = M(G.tor(0.62, 0.04, 6, 24, Math.PI), bowCol, [0, 0, 0], [0, Math.PI / 2, Math.PI / 2]);
  bow.add(arc);
  // tali busur
  const strGeo = new THREE.BufferGeometry();
  const strPos = new Float32Array(9);
  strGeo.setAttribute('position', new THREE.BufferAttribute(strPos, 3));
  const string = new THREE.Line(strGeo, new THREE.LineBasicMaterial({ color: '#fff3cf' }));
  bow.add(string);
  // lengan kanan menarik tali (pivot)
  // lengan dibuat ulang dengan siku (dua segmen) agar bisa diatur IK
  const ARM1 = 0.23, ARM2 = 0.23;
  const rebuildArm = (sh) => {
    sh.clear();
    sh.add(M(G.cap(0.065, ARM1 - 0.13), c.color, [0, -ARM1 / 2, 0]));
    const el = new THREE.Group(); el.position.set(0, -ARM1, 0); sh.add(el);
    el.add(M(G.cap(0.06, ARM2 - 0.12), c.color, [0, -ARM2 / 2, 0]));
    el.add(M(G.sph(0.09, 8, 6), '#ffd1a6', [0, -ARM2, 0]));
    return el;
  };
  const rArm = h.arms.R, lArm = h.arms.L;
  const rElbow = rebuildArm(rArm), lElbow = rebuildArm(lArm);
  // anak panah di tali
  // panah: pangkal di tali (nock), badan ke depan saja (tidak masuk ke badan)
  const nock = new THREE.Group(); body.add(nock);
  nock.add(M(G.cyl(0.02, 0.02, 0.9, 6), '#e6c48a', [0, 0, 0.45], [Math.PI / 2, 0, 0]));
  nock.add(M(G.cone(0.05, 0.14, 6), '#cfd6e0', [0, 0, 0.95], [Math.PI / 2, 0, 0]));
  // quiver dan sayap tingkat tinggi
  if (lvl >= 1) {
    const q = M(G.cyl(0.13, 0.11, 0.7, 10), '#8b5a2b', [-0.25, 1.15, -0.25], [0.3, 0, 0.2]);
    body.add(q);
    for (let i = 0; i < 3; i++) body.add(M(G.cyl(0.012, 0.012, 0.5, 4), '#fff', [-0.25 + i * 0.05 - 0.05, 1.6, -0.3], [0.3, 0, 0.2]));
  }
  let archers = [h];
  if (lvl >= 2) {
    const h2 = human({ cloth: c.accent, trim: '#fff', hat: '#3f7a3f', hair: '#2c1d14', scale: 0.92 });
    h2.g.position.x = -0.9; h2.g.position.z = 0.25; body.add(h2.g);
    archers.push(h2);
  }
  if (lvl >= 3) {
    body.add(M(G.box(0.6, 0.95, 0.04), c.accent, [0, 1.1, -0.28], [0, 0, 0], [1, 1, 1], { em: 0.25 }));
    const aura = M(G.tor(1.05, 0.03, 6, 40), '#ffd45a', [0, 0.32, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 2 });
    root.add(aura);
    root.userData.aura = aura;
  }
  const rig = makeRig(root, { body, h, rArm, lArm, rElbow, lElbow, ARM1, ARM2, BZ, string, strPos, nock, bow, archers, drawT: 0 });
  // cool01: sisa cooldown 0..1 (1 = baru menembak). Busur ditarik saat cooldown hampir habis, lalu dilepas.
  rig.update = function (dt, aim, cool01 = 1) {
    this.recoil = Math.max(0, this.recoil - dt * 6);
    this.fireT = Math.max(0, this.fireT - dt);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 10);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    let pull = cool01 < 0.45 ? 1 - cool01 / 0.45 : 0;
    if (this.fireT > 0) pull = 0;
    pull = Math.min(1, pull);
    this.pull = pull;
    // tali di tengah busur (x 0.1, ditarik ke belakang saat pull); tangan kanan memegang tali, kiri memegang busur
    const hz = this.BZ - pull * 0.45;
    _tgtR.set(0.1, 1.2, hz);
    _tgtL.set(0, 1.2, this.BZ);
    armIK(this.rArm, this.rElbow, this.ARM1, this.ARM2, _tgtR, _poleR);
    armIK(this.lArm, this.lElbow, this.ARM1, this.ARM2, _tgtL, _poleL);
    this.nock.position.set(0.1, 1.2, hz);
    this.nock.visible = pull > 0.05 || this.fireT <= 0;
    this.body.position.y = Math.sin((this.time = (this.time || 0) + dt * 2)) * 0.01;
    // tali: ujung atas, tangan (di tengah), ujung bawah (relatif ke busur)
    const pos = this.strPos;
    pos[0] = 0; pos[1] = 0.62; pos[2] = 0;
    pos[3] = 0.1; pos[4] = 0; pos[5] = hz - this.BZ;
    pos[6] = 0; pos[7] = -0.62; pos[8] = 0;
    this.string.geometry.attributes.position.needsUpdate = true;
    if (this.root.userData.aura) this.root.userData.aura.rotation.z += dt * 1.2;
  };
  return rig;
};

builders.gunner = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = humanFor(c, { cloth: c.color, trim: c.accent, hair: '#2a2a2a', hat: lvl >= 2 ? '#2d3a5c' : null }, lvl);
  body.add(h.g);
  const gun = new THREE.Group(); gun.position.set(0.12, 1.12, 0.22); body.add(gun);
  let spinner = null;
  const metal = '#3b4352';
  if (lvl === 0) {
    gun.add(M(G.box(0.14, 0.16, 0.55), metal, [0, 0, 0.25]));
    gun.add(M(G.box(0.1, 0.22, 0.12), '#222', [0, -0.18, 0.02]));
  } else if (lvl === 1) {
    gun.add(M(G.box(0.16, 0.18, 0.95), metal, [0, 0, 0.42]));
    gun.add(M(G.box(0.12, 0.26, 0.18), '#8a5a2a', [0, -0.05, -0.2]));
    gun.add(M(G.box(0.1, 0.22, 0.12), '#222', [0, -0.2, 0.05]));
  } else if (lvl === 2) {
    gun.add(M(G.box(0.22, 0.2, 1.1), metal, [0, 0, 0.5]));
    for (const x of [-0.06, 0.06]) gun.add(M(G.cyl(0.05, 0.05, 1.0, 8), '#ffb020', [x, 0.02, 0.9], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.5 }));
    gun.add(M(G.box(0.14, 0.26, 0.2), '#8a5a2a', [0, -0.06, -0.25]));
  } else {
    spinner = new THREE.Group(); spinner.position.set(0, 0, 1.0); gun.add(spinner);
    spinner.add(M(G.cyl(0.2, 0.2, 0.2, 14), '#ffb020', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.3 }));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      spinner.add(M(G.cyl(0.035, 0.035, 0.9, 6), '#2a2f3a', [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.45], [Math.PI / 2, 0, 0]));
    }
    gun.add(M(G.box(0.2, 0.22, 0.4), metal, [0, 0, -0.05]));
    gun.add(M(G.box(0.12, 0.3, 0.16), '#8a5a2a', [0, -0.1, -0.28]));
  }
  const muzzle = M(G.sph(0.16, 10, 8), '#fff2a8', [0, 0, 1.5], [0, 0, 0], [1, 1, 1], { em: 3 });
  muzzle.visible = false; gun.add(muzzle);
  const rig = makeRig(root, { body, h, gun, spinner, muzzle, gunZ: 0.22 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 12);
    this.flash = Math.max(0, this.flash - dt * 14);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 12);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.gun.position.z = this.gunZ - this.recoil * 0.12;
    if (this.spinner) this.spinner.rotation.z += dt * (this.fireT > 0 ? 28 : 1.2);
    this.fireT = Math.max(0, this.fireT - dt);
    this.muzzle.visible = this.flash > 0.05;
    this.muzzle.scale.setScalar(0.6 + this.flash * 0.8);
    this.body.position.y = Math.abs(Math.sin((this.time = (this.time || 0) + dt * 3))) * 0.02;
  };
  return rig;
};

builders.shotgun = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = human({ cloth: c.color, trim: c.accent, hair: '#7a2a4a' });
  body.add(h.g);
  const tube = new THREE.Group(); tube.position.set(0.1, 1.12, 0.2); body.add(tube);
  const n = [2, 3, 5, 5][lvl];
  for (let i = 0; i < n; i++) {
    const a = n === 2 ? (i - 0.5) * 0.25 : (i - (n - 1) / 2) * 0.18;
    const b = new THREE.Group(); b.rotation.y = a; tube.add(b);
    b.add(M(G.cyl(0.09, 0.1, 0.9, 10), '#3b4352', [0, 0, 0.5], [Math.PI / 2, 0, 0]));
    b.add(M(G.cyl(0.12, 0.09, 0.14, 10), c.accent, [0, 0, 0.98], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.6 }));
  }
  if (lvl >= 3) tube.add(M(G.sph(0.14, 10, 8), c.accent, [0, 0, 0.2], [0, 0, 0], [1, 1, 1], { em: 2 }));
  const rig = makeRig(root, { body, h, tube, gunZ: 0.2 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 8);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 10);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.tube.position.z = this.gunZ - this.recoil * 0.25;
    this.body.position.y = Math.sin((this.time = (this.time || 0) + dt * 2)) * 0.015;
  };
  return rig;
};

builders.mortar = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const cart = new THREE.Group(); cart.position.y = 0.3; root.add(cart);
  cart.add(M(G.box(1.0, 0.22, 0.9), '#8a5a2a', [0, 0.25, 0]));
  cart.add(M(G.box(0.9, 0.08, 0.8), '#c6894b', [0, 0.38, 0]));
  const wheels = [];
  for (const x of [-0.6, 0.6]) {
    const w = new THREE.Group(); w.position.set(x, 0.3, 0); cart.add(w);
    w.add(M(G.cyl(0.32, 0.32, 0.12, 14), '#5a3a1e', [0, 0, 0], [0, 0, Math.PI / 2]));
    w.add(M(G.box(0.3, 0.06, 0.06), '#c6894b', [0, 0, 0]));
    wheels.push(w);
  }
  const tubeG = new THREE.Group(); tubeG.position.set(0, 0.6, 0); cart.add(tubeG);
  tubeG.rotation.x = -1.0;
  const tubeCol = lvl >= 3 ? '#ffb020' : c.color;
  tubeG.add(M(G.cyl(0.26, 0.34, 1.1, 14), tubeCol, [0, 0.45, 0], [0, 0, 0], [1, 1, 1], { em: lvl >= 3 ? 0.4 : 0 }));
  tubeG.add(M(G.tor(0.3, 0.05, 6, 16), c.accent, [0, 1.0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.8 }));
  const fuse = M(G.sph(0.07, 8, 6), '#ffdf6b', [0, 1.14, 0], [0, 0, 0], [1, 1, 1], { em: 3 });
  tubeG.add(fuse);
  if (lvl >= 1) tubeG.add(M(G.box(0.1, 0.3, 0.1), c.accent, [0.26, 0.2, 0]));
  if (lvl >= 2) {
    const t2 = M(G.cyl(0.18, 0.24, 0.8, 12), c.color, [-0.45, 0.5, 0.25], [0, 0, 0]);
    cart.add(t2);
  }
  const rig = makeRig(root, { cart, wheels, tubeG, fuse, base: 0 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 4);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 6);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.tubeG.rotation.x = -1.0 + this.recoil * 0.35;
    this.fuse.scale.setScalar(0.8 + Math.sin(performance.now() * 0.02) * 0.2);
    for (const w of this.wheels) w.rotation.z += dt * 0.2;
  };
  return rig;
};

builders.mage = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const SKN = c.skinId;
  // jubah: badut = putih belang merah; anime dan klasik = warna tower
  body.add(M(G.cone(0.42, 1.0, 16), SKN === 'badut' ? '#ffffff' : c.color, [0, 0.95, 0]));
  if (SKN === 'badut') {
    for (const [y, r] of [[0.6, 0.365], [0.9, 0.24]]) body.add(M(G.cyl(r, r, 0.08, 16), '#ff4d6d', [0, y, 0]));
  }
  body.add(M(G.sph(0.2, 16, 12), SKN === 'badut' ? '#fff6ee' : SKN === 'anime' ? '#ffe0cc' : '#ffd1a6', [0, 1.52, 0]));
  if (SKN === 'badut') {
    body.add(M(G.cone(0.3, 0.55, 14), '#ff4d6d', [0, 1.9, 0], [0, 0, 0.2]));          // topi badut
    body.add(M(G.sph(0.07, 8, 6), '#ffd23f', [0.1, 2.2, 0]));
    body.add(M(G.sph(0.06, 8, 6), '#ff2a2a', [0, 1.5, 0.2]));                          // hidung badut
    body.add(M(G.tor(0.22, 0.05, 8, 24), WHITE, [0, 1.36, 0], [Math.PI / 2, 0, 0]));   // kerah renda
  } else if (SKN !== 'anime') {
    body.add(M(G.cone(0.3, 0.42, 14), c.accent, [0, 1.8, 0], [0, 0, 0.12]));
  }
  const headG = new THREE.Group(); headG.position.set(0, 1.52, 0); body.add(headG);
  if (SKN === 'anime') animeFace(headG, '#3a7bff');
  else {
    headG.add(M(G.sph(0.06, 8, 6), '#222', [0.08, -0.02, 0.18]));
    headG.add(M(G.sph(0.06, 8, 6), '#222', [-0.08, -0.02, 0.18]));
  }
  const staff = new THREE.Group(); staff.position.set(0.42, 0.7, 0.1); body.add(staff);
  staff.add(M(G.cyl(0.035, 0.04, 1.7, 8), '#6b4a2a', [0, 0.8, 0]));
  const orb = M(G.ico(0.2), c.accent, [0, 1.85, 0], [0, 0, 0], [1, 1, 1], { em: 1.8 });
  staff.add(orb);
  const shards = [];
  if (lvl >= 1) {
    for (let i = 0; i < 3; i++) { const s = M(G.cone(0.05, 0.28, 6), c.accent, [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 1 }); shards.push(s); staff.add(s); }
  }
  const halo = lvl >= 2 ? M(G.tor(0.45, 0.025, 6, 32), c.accent, [0, 1.8, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 1.5 }) : null;
  if (halo) root.add(halo);
  if (lvl >= 3) root.add(M(G.ico(0.12), '#ffffff', [0, 2.35, 0], [0, 0, 0], [1, 1, 1], { em: 2.5 }));
  const rig = makeRig(root, { body, orb, shards, halo, staff, pulse: 0 });
  rig.fire = function () { this.recoil = 1; this.flash = 1; this.fireT = 0.25; this.pulse = 1; };
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 6);
    this.pulse = Math.max(0, this.pulse - dt * 5);
    this.time = (this.time || 0) + dt;
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 8);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.orb.position.y = 1.85 + Math.sin(this.time * 2.2) * 0.06;
    this.orb.scale.setScalar(1 + this.pulse * 0.6);
    this.orb.rotation.y += dt * 1.5;
    shardsSpin(this.shards, this.time);
    if (this.halo) this.halo.rotation.z += dt * 0.8;
    this.body.position.y = Math.sin(this.time * 1.5) * 0.02;
  };
  return rig;
};
function shardsSpin(shards, t) {
  shards.forEach((s, i) => {
    const a = t * 1.4 + i * (Math.PI * 2 / 3);
    s.position.set(Math.cos(a) * 0.42, 1.85 + Math.sin(t * 2 + i) * 0.1, Math.sin(a) * 0.42);
    s.rotation.set(0, -a, Math.PI / 2);
    s.visible = true;
  });
}

// Alkemis klasik: apron kulit, kacamata pelindung, dan botol kecil di saku apron
function dressAlkemis(h, c) {
  h.g.add(M(G.box(0.36, 0.44, 0.05), '#6b4426', [0, 0.92, 0.2]));
  h.g.add(M(G.box(0.36, 0.05, 0.07), '#4b2e18', [0, 1.14, 0.2]));
  for (const s of [-1, 1]) h.head.add(M(G.tor(0.06, 0.014, 6, 16), '#9aa8b8', [s * 0.07, 0.04, 0.2]));
  h.head.add(M(G.box(0.05, 0.012, 0.012), '#9aa8b8', [0, 0.04, 0.2]));
  for (const x of [-0.1, 0.1]) h.g.add(M(G.cyl(0.03, 0.03, 0.12, 8), c.accent, [x, 0.84, 0.25], [0, 0, 0], [1, 1, 1], { em: 1.0 }));
}

builders.alchemist = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = isCostume(c) ? humanFor(c, {}, lvl) : human({ cloth: '#4b5a3c', trim: '#2e3a24', hair: '#5a4030', hat: null });
  if (!isCostume(c)) dressAlkemis(h, c);
  body.add(h.g);
  const flask = new THREE.Group(); flask.position.set(0.25, 1.1, 0.4); body.add(flask);
  flask.add(M(G.sph(0.16, 14, 10), '#dff7ff', [0, 0, 0]));
  flask.add(M(G.sph(0.12, 12, 8), c.accent, [0, -0.02, 0], [0, 0, 0], [1, 1, 1], { em: 1.4 }));
  flask.add(M(G.cyl(0.05, 0.05, 0.12, 8), '#dff7ff', [0, 0.17, 0]));
  const bubbles = [];
  for (let i = 0; i < 8; i++) {
    const b = M(G.sph(0.035, 6, 5), c.accent, [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 2 });
    b.visible = false; root.add(b); bubbles.push({ m: b, t: 1 + i * 0.2, life: 0 });
  }
  if (lvl >= 1) body.add(M(G.cyl(0.3, 0.36, 0.3, 14), '#5a4a6a', [-0.45, 0.5, -0.2], [0, 0, 0]));
  if (lvl >= 2) {
    const f2 = M(G.sph(0.13, 12, 8), c.accent, [-0.45, 1.05, 0.3], [0, 0, 0], [1, 1, 1], { em: 1.2 });
    body.add(f2);
  }
  if (lvl >= 3) {
    const cauldron = M(G.cyl(0.42, 0.34, 0.4, 16), '#3a3a4a', [0, 0.25, -0.9]);
    root.add(cauldron);
    root.add(M(G.sph(0.36, 14, 10), c.accent, [0, 0.42, -0.9], [0, 0, 0], [1, 0.25, 1], { em: 1.5 }));
  }
  const rig = makeRig(root, { body, flask, bubbles, spawnT: 0 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 6);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 10);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.flask.rotation.x = -this.recoil * 0.9;
    this.body.position.y = Math.abs(Math.sin((this.time = (this.time || 0) + dt * 2))) * 0.015;
    for (const b of this.bubbles) {
      b.t -= dt;
      if (b.t <= 0) { b.t = 0.9 + Math.random() * 0.6; b.life = 0; b.m.visible = true; b.bx = (Math.random() - 0.5) * 0.3; b.bz = (Math.random() - 0.5) * 0.3; }
      if (b.m.visible) {
        b.life += dt;
        b.m.position.set(0.25 + b.bx, 1.2 + b.life * 0.7, 0.4 + b.bz);
        b.m.scale.setScalar(Math.max(0.01, 1 - b.life * 0.9));
        if (b.life > 1.1) b.m.visible = false;
      }
    }
  };
  return rig;
};

builders.tesla = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  // skin 'steampunk' (tema mesin uap): tiang besi, kumparan tembaga, bola kaca kuning
  const SP = c.skinId === 'steampunk';
  const pillar = M(G.cyl(0.22, 0.3, 1.5 + 0.2 * lvl, 16), SP ? '#3b3228' : '#d8dce6', [0, 0.95 + 0.1 * lvl, 0], [0, 0, 0], [1, 1, 1], { em: 0.1 });
  root.add(pillar);
  const coils = new THREE.Group(); root.add(coils);
  const n = 3 + lvl;
  for (let i = 0; i < n; i++) coils.add(M(G.tor(0.36 - i * 0.02, 0.04, 6, 20), SP ? '#b8673a' : c.accent, [0, 0.55 + i * 0.27, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: SP ? 0.2 : 1.0 }));
  const orbY = 1.95 + 0.2 * lvl;
  const orb = M(G.sph(0.36, 16, 12), SP ? '#ffe2a0' : c.accent, [0, orbY, 0], [0, 0, 0], [1, 1, 1], { em: SP ? 1.2 : 1.8 });
  root.add(orb);
  const gears = [], puffs = [];
  if (SP) {
    for (let i = 0; i < 3; i++) root.add(M(G.cyl(0.27, 0.27, 0.07, 16), '#c8913a', [0, 0.7 + i * 0.5, 0]));   // cincin kuningan
    for (const [r, x, y] of [[0.22, -0.42, 1.25 + 0.1 * lvl], [0.15, 0.4, 0.75]]) {
      const g = new THREE.Group(); g.position.set(x, y, 0.2); root.add(g);
      g.add(M(G.cyl(r, r, 0.08, 12), '#c8913a', [0, 0, 0], [Math.PI / 2, 0, 0]));
      for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; g.add(M(G.box(0.07, 0.07, 0.09), '#c8913a', [Math.cos(a) * r, Math.sin(a) * r, 0])); }
      g.add(M(G.cyl(r * 0.35, r * 0.35, 0.1, 8), '#3b3228', [0, 0, 0.02], [Math.PI / 2, 0, 0]));
      gears.push(g);
    }
    for (let i = 0; i < 4; i++) {
      const p = M(G.sph(0.14, 10, 8), '#f4f7ff', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 0.3 });
      p.visible = false; root.add(p); puffs.push({ m: p, t: i * 0.7, life: -1 });
    }
  }
  const rings = [];
  if (lvl >= 1) { const r = M(G.tor(0.6, 0.04, 6, 36), '#7fe0ff', [0, orbY, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 2 }); root.add(r); rings.push(r); }
  if (lvl >= 2) { const r = M(G.tor(0.6, 0.04, 6, 36), '#7fe0ff', [0, orbY, 0], [0, 0, 0], [1, 1, 1], { em: 2 }); root.add(r); rings.push(r); }
  if (lvl >= 3) for (let i = 0; i < 4; i++) root.add(M(G.sph(0.1, 8, 6), '#bff3ff', [Math.cos(i * 1.57) * 0.9, orbY, Math.sin(i * 1.57) * 0.9], [0, 0, 0], [1, 1, 1], { em: 3 }));
  const rig = makeRig(root, { coils, orb, rings, orbY, t: 0, gears, puffs });
  rig.fire = function () { this.recoil = 1; this.flash = 1; this.fireT = 0.25; };
  rig.update = function (dt, aim) {
    this.t += dt;
    this.recoil = Math.max(0, this.recoil - dt * 4);
    this.flash = Math.max(0, this.flash - dt * 6);
    this.coils.rotation.y += dt * (1.0 + this.flash * 8);
    this.orb.position.y = this.orbY + Math.sin(this.t * 3) * 0.05;
    this.orb.scale.setScalar(1 + this.flash * 0.4);
    for (const r of this.rings) r.rotation.y += dt * 2;
    for (const g of this.gears) g.rotation.z += dt * (1.2 + this.flash * 6);
    for (const p of this.puffs) {
      if (p.life < 0) {
        p.t -= dt;
        if (p.t <= 0) { p.life = 0; p.m.visible = true; }
        continue;
      }
      p.life += dt;
      p.m.position.set(0.25 * Math.sin(p.life * 3), 2.4 + p.life * 0.9, 0.1);
      p.m.scale.setScalar(0.5 + p.life * 1.1);
      if (p.life > 1.5) { p.life = -1; p.t = 0.6 + Math.random() * 0.5; p.m.visible = false; }
    }
    if (aim !== undefined && aim !== null) this.root.rotation.y = -aim + Math.PI / 2;
  };
  return rig;
};

export function buildTower(type, lvl, skinId = 'klasik') {
  const base = TOWERS[type];
  const skin = getSkin(type, skinId);
  const c = Object.assign({}, base, { color: skin.pal.color, accent: skin.pal.accent, skinId: skin.id });
  REAL = true;
  let rig;
  try { rig = builders[base.char](lvl, c); } finally { REAL = false; }
  rig.type = type; rig.lvl = lvl; rig.skin = skin.id;
  // titik moncong: penanda di ujung laras / bagian yang menembak (ikut berputar dan membesar bersama tower)
  const MZ = {
    arrow: ['bow', [0.1, 0, 0.62]], rapid: ['gun', [0, 0.02, 1.12]], spread: ['tube', [0, 0, 1.08]],
    bomb: ['tubeG', [0, 1.6, 0]], frost: ['orb', [0, 0, 0]], venom: ['flask', [0, 0.05, 0.25]],
    bolt: ['orb', [0, 0, 0]], sniper: ['rifle', [0, 0.02, 1.26]]
  };
  const anchor = new THREE.Object3D();
  const spec = MZ[type];
  const parent = spec && rig[spec[0]];
  if (parent && parent.add) { parent.add(anchor); anchor.position.set(spec[1][0], spec[1][1], spec[1][2]); }
  else { rig.root.add(anchor); anchor.position.set(0, 1.2, 0.6); }
  rig.muzzle = anchor;
  addStyle(rig.root, skin.style, c);
  addTier(rig.root, lvl, c);
  rig.root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return rig;
}

// dekorasi gaya skin (di sekitar pedestal dan di atas menara)
function addStyle(root, style, c) {
  if (!style || style === 'none') return;
  if (style === 'pompom') {
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + 0.3;
      root.add(M(G.sph(0.11, 10, 8), i % 2 ? c.accent : '#fff5fb', [Math.cos(a) * 1.02, 0.42, Math.sin(a) * 1.02], [0, 0, 0], [1, 1, 1], { em: 0.4 }));
    }
    root.add(M(G.sph(0.22, 12, 10), c.accent, [0, 3.0, 0], [0, 0, 0], [1, 1, 1], { em: 0.7 }));
  } else if (style === 'spiky') {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      root.add(M(G.cone(0.1, 0.36, 6), c.accent, [Math.cos(a) * 1.0, 0.45, Math.sin(a) * 1.0], [-Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9], [1, 1, 1], { em: 0.3 }));
    }
    root.add(M(G.cone(0.2, 0.7, 8), c.accent, [0, 3.0, 0], [0, 0, 0], [1, 1, 1], { em: 0.4 }));
  } else if (style === 'gold') {
    root.add(M(G.tor(1.02, 0.05, 8, 40), '#d4af37', [0, 0.5, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.5 }));
    root.add(M(G.sph(0.18, 12, 10), '#d4af37', [0, 3.05, 0], [0, 0, 0], [1, 1, 1], { em: 0.6 }));
    root.add(M(G.cone(0.2, 0.18, 6), '#d4af37', [0, 2.75, 0], [0, 0, 0], [1, 1, 1], { em: 0.4 }));
  } else if (style === 'neon') {
    root.add(M(G.tor(1.0, 0.04, 8, 48), c.accent, [0, 0.5, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 2.4 }));
    for (let i = 0; i < 4; i++) {
      const a = i / 4 * Math.PI * 2 + 0.78;
      root.add(M(G.cyl(0.04, 0.04, 1.4, 6), c.accent, [Math.cos(a) * 1.0, 1.2, Math.sin(a) * 1.0], [0, 0, 0], [1, 1, 1], { em: 2.2 }));
    }
  }
}

// tanda level: cincin dasar makin mewah dan bintang melayang bertambah tiap naik level
function addTier(root, lvl, c) {
  if (lvl <= 0) return;
  const ringCol = lvl === 1 ? '#c9d3e6' : lvl === 2 ? '#ffd34d' : '#5ff0ff';
  root.add(M(G.tor(1.12, 0.045, 8, 44), ringCol, [0, 0.12, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: lvl === 3 ? 2.2 : 0.9 }));
  for (let i = 0; i < lvl; i++) {
    const a = (i - (lvl - 1) / 2) * 0.32;
    const star = M(G.ico(0.13), ringCol, [Math.sin(a) * 0.55, 3.55 + (lvl === 3 ? 0.1 : 0), Math.cos(a) * 0.55], [0, 0, 0], [1, 1, 1], { em: 1.6 });
    star.userData.tierStar = true;
    root.add(star);
  }
}

// ---------- musuh ----------
export function buildEnemy(kind) {
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);
  const legs = [];
  const eyes = [];
  const bodyMat = null;
  let bodyMesh, col;
  if (kind === 'grunt') {
    col = '#ff5a4d';
    bodyMesh = M(G.sph(0.42, 18, 14), col, [0, 0.62, 0], [0, 0, 0], [1, 0.9, 1], { own: true });
    body.add(bodyMesh);
    for (const x of [-0.2, 0.2]) body.add(M(G.cone(0.07, 0.26, 6), '#ffe16b', [x, 1.0, -0.02], [0, 0, x > 0 ? -0.4 : 0.4]));
    for (const x of [-0.16, 0.16]) {
      const e = new THREE.Group(); e.position.set(x, 0.72, 0.36); body.add(e);
      e.add(M(G.sph(0.12, 10, 8), '#ffffff', [0, 0, 0]));
      e.add(M(G.sph(0.06, 8, 6), '#1a1a1a', [0, 0, 0.07]));
      eyes.push(e);
    }
    body.add(M(G.sph(0.07, 8, 6), '#ff9fb0', [-0.27, 0.5, 0.3]));
    body.add(M(G.sph(0.07, 8, 6), '#ff9fb0', [0.27, 0.5, 0.3]));
    for (const [x, z] of [[-0.2, 0.12], [0.2, 0.12], [-0.2, -0.12], [0.2, -0.12]]) {
      const p = new THREE.Group(); p.position.set(x, 0.35, z); root.add(p);
      p.add(M(G.cap(0.06, 0.22), '#ff7a6a', [0, -0.12, 0]));
      legs.push(p);
    }
  } else if (kind === 'runner') {
    col = '#b5ff40';
    bodyMesh = M(G.sph(0.4, 18, 14), col, [0, 0.55, 0], [0, 0, 0], [0.8, 0.7, 1.25], { own: true });
    body.add(bodyMesh);
    body.add(M(G.cone(0.12, 0.6, 6), '#7bd62a', [0, 0.8, -0.35], [-1.2, 0, 0]));
    for (let i = 0; i < 3; i++) body.add(M(G.cone(0.06, 0.25, 5), '#ffffff', [0, 0.92 - i * 0.02, -0.1 + i * 0.12], [-0.4, 0, 0]));
    for (const x of [-0.14, 0.14]) {
      const e = new THREE.Group(); e.position.set(x, 0.66, 0.42); body.add(e);
      e.add(M(G.sph(0.1, 10, 8), '#ffffff', [0, 0, 0]));
      e.add(M(G.sph(0.05, 8, 6), '#1a1a1a', [0, 0, 0.06]));
      eyes.push(e);
    }
    for (const [x, z] of [[-0.18, 0.1], [0.18, 0.1], [-0.18, -0.1], [0.18, -0.1]]) {
      const p = new THREE.Group(); p.position.set(x, 0.35, z); root.add(p);
      p.add(M(G.cap(0.045, 0.4), '#8ad62a', [0, -0.2, 0]));
      legs.push(p);
    }
  } else if (kind === 'tank') {
    col = '#9a4dff';
    bodyMesh = M(G.box(0.8, 0.5, 1.1), col, [0, 0.55, 0], [0, 0, 0], [1, 1, 1], { own: true });
    body.add(bodyMesh);
    body.add(M(G.box(0.7, 0.14, 0.9), '#c9a6ff', [0, 0.84, 0]));
    body.add(M(G.cyl(0.2, 0.24, 0.2, 12), '#e8d05a', [0, 0.98, 0.02]));
    body.add(M(G.cyl(0.06, 0.06, 0.6, 8), '#333', [0, 0.98, 0.4], [Math.PI / 2, 0, 0]));
    for (const x of [-0.22, 0.22]) {
      const e = new THREE.Group(); e.position.set(x, 0.7, 0.56); body.add(e);
      e.add(M(G.sph(0.09, 10, 8), '#ff5a5a', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 1.2 }));
      eyes.push(e);
    }
    for (const [x, z] of [[-0.42, 0.35], [0.42, 0.35], [-0.42, -0.35], [0.42, -0.35]]) {
      const p = new THREE.Group(); p.position.set(x, 0.25, z); root.add(p);
      p.add(M(G.cap(0.08, 0.2), '#6a2ac8', [x > 0 ? 0.04 : -0.04, -0.1, 0]));
      legs.push(p);
    }
  } else {
    col = '#ff3d8b';
    bodyMesh = M(G.sph(0.72, 22, 16), col, [0, 0.95, 0], [0, 0, 0], [1, 0.9, 1], { own: true });
    body.add(bodyMesh);
    const spikes = new THREE.Group(); spikes.position.y = 0.95; body.add(spikes);
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      spikes.add(M(G.cone(0.11, 0.42, 6), '#ffd86b', [Math.cos(a) * 0.72, 0.1, Math.sin(a) * 0.72], [Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]));
    }
    body.userData.spikes = spikes;
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      body.add(M(G.cone(0.13, 0.4, 5), '#ffe16b', [Math.cos(a) * 0.3, 1.72, Math.sin(a) * 0.3], [0, 0, 0], [1, 1, 1], { em: 0.6 }));
    }
    for (const x of [-0.28, 0.28]) {
      const e = new THREE.Group(); e.position.set(x, 1.0, 0.62); body.add(e);
      e.add(M(G.sph(0.16, 10, 8), '#ffffff', [0, 0, 0]));
      e.add(M(G.sph(0.09, 8, 6), '#c0003a', [0, 0, 0.1]));
      eyes.push(e);
    }
    body.add(M(G.box(0.4, 0.07, 0.07), '#2a0010', [-0.28, 1.2, 0.6], [0, 0, 0.5]));
    body.add(M(G.box(0.4, 0.07, 0.07), '#2a0010', [0.28, 1.2, 0.6], [0, 0, -0.5]));
    for (const [x, z] of [[-0.45, 0.35], [0.45, 0.35], [-0.45, -0.35], [0.45, -0.35]]) {
      const p = new THREE.Group(); p.position.set(x, 0.3, z); root.add(p);
      p.add(M(G.cap(0.12, 0.35), '#c4206a', [0, -0.2, 0]));
      legs.push(p);
    }
  }
  const hpBar = makeHpBar();
  hpBar.position.y = kind === 'boss' ? 2.1 : kind === 'tank' ? 1.45 : 1.25;
  root.add(hpBar);
  // bayangan untuk badan musuh saja. Life bar TIDAK boleh membuat bayangan:
  // bayangan bar yang melayang jatuh di jalur dan tampak seperti bar yang tertinggal.
  root.traverse(o => { if (o.isMesh && !(o.parent && o.parent.userData.isBar)) { o.castShadow = true; o.receiveShadow = true; } });
  hpBar.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
  return { root, body, legs, eyes, bodyMesh, hpBar, col, kind, walk: Math.random() * 6,
    squash: 0, flash: 0, baseY: 0 };
}

function makeHpBar() {
  const g = new THREE.Group();
  const bg = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.13), new THREE.MeshBasicMaterial({ color: '#2a0a0a', depthTest: false, transparent: true, opacity: 0.8 }));
  const fg = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.09), new THREE.MeshBasicMaterial({ color: '#6fff7a', depthTest: false, transparent: true }));
  fg.position.z = 0.001;
  g.add(bg); g.add(fg);
  g.userData.fg = fg;
  g.renderOrder = 10;
  g.userData.isBar = true;
  return g;
}

// ---------- peluru ----------
export function buildProjectile(tower) {
  const g = new THREE.Group();
  if (tower === 'arrow') {
    g.add(M(G.cyl(0.02, 0.02, 0.8, 6), '#e6c48a', [0, 0, -0.1], [Math.PI / 2, 0, 0]));
    g.add(M(G.cone(0.05, 0.16, 6), '#cfd6e0', [0, 0, 0.36], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.6 }));
    g.add(M(G.box(0.12, 0.02, 0.14), '#ff5a5a', [0, 0, -0.45]));
  } else if (tower === 'rapid') {
    g.add(M(G.sph(0.09, 8, 6), '#fff2a8', [0, 0, 0], [0, 0, 0], [1, 1, 2.2], { em: 3 }));
  } else if (tower === 'spread') {
    g.add(M(G.sph(0.14, 10, 8), '#ffb070', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 3.2 }));
    g.add(M(G.cap(0.05, 0.35), '#ff5fa2', [0, 0, -0.2], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 2.5 }));
  } else if (tower === 'bomb') {
    g.add(M(G.sph(0.22, 12, 10), '#2a2a30', [0, 0, 0]));
    g.add(M(G.sph(0.07, 8, 6), '#ffb020', [0, 0.22, 0], [0, 0, 0], [1, 1, 1], { em: 3 }));
  } else if (tower === 'frost') {
    g.add(M(G.ico(0.17), '#bfeeff', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 2.4, emCol: '#7fd8ff' }));
  } else if (tower === 'venom') {
    g.add(M(G.sph(0.2, 12, 10), '#8dff4d', [0, 0, 0], [0, 0, 0], [1, 0.9, 1], { em: 1.4 }));
  } else if (tower === 'sniper') {
    g.add(M(G.cyl(0.035, 0.035, 1.2, 6), '#d58bff', [0, 0, -0.4], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 3 }));
  } else {
    g.add(M(G.sph(0.1, 8, 6), '#ffe85a', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 2 }));
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  return g;
}

// ======================= versi realistis (menimpa builder lama) =======================

// Penembak: prajurit dengan senapan serbu, rompi, helm. Makin tinggi tingkat, makin lengkap.
builders.gunner = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = humanFor(c, { cloth: '#2f6f9a', trim: '#f2e3c4', hair: '#4a2f1d', hat: '#d9b77a' }, lvl);
  body.add(h.g);
  // rompi taktis (biru baja) dan kantong magazin krem (kostum tema sudah punya rompi sendiri)
  if (!isCostume(c)) {
    body.add(M(G.box(0.44, 0.46, 0.32), '#3d86b8', [0, 1.06, 0.02]));
    body.add(M(G.box(0.1, 0.14, 0.06), '#f2e3c4', [0.2, 1.0, 0.2]));
    body.add(M(G.box(0.1, 0.14, 0.06), '#f2e3c4', [-0.2, 1.0, 0.2]));
  }
  // ransel untuk tingkat tinggi
  if (lvl >= 2) body.add(M(G.box(0.42, 0.5, 0.18), '#b8862a', [0, 1.1, -0.26]));

  const gun = new THREE.Group(); gun.position.set(0.08, 1.14, 0.26); body.add(gun);
  const dark = '#3c4a5c', metal = '#b9c4d2', wood = '#9a6a3a';
  // rangka senapan serbu
  gun.add(M(G.box(0.13, 0.15, 0.52), dark, [0, 0, 0.22]));
  gun.add(M(G.cyl(0.032, 0.032, 0.56, 8), '#2a2f3a', [0, 0.02, 0.72], [Math.PI / 2, 0, 0]));
  gun.add(M(G.box(0.12, 0.12, 0.32), dark, [0, -0.01, 0.56]));          // handguard
  gun.add(M(G.cyl(0.045, 0.04, 0.1, 8), dark, [0, 0.02, 1.02], [Math.PI / 2, 0, 0])); // peredam
  gun.add(M(G.box(0.08, 0.3, 0.1), metal, [0, -0.2, 0.2], [0.25, 0, 0]));           // magazin
  gun.add(M(G.box(0.07, 0.2, 0.08), dark, [0, -0.17, -0.03], [-0.32, 0, 0]));       // pegangan
  gun.add(M(G.box(0.1, 0.16, 0.4), wood, [0, -0.01, -0.4]));                        // kunci belakang
  gun.add(M(G.box(0.02, 0.08, 0.02), dark, [0, 0.11, 0.98]));                       // front sight
  if (lvl >= 1) {
    gun.add(M(G.cyl(0.05, 0.05, 0.24, 10), '#1b1f27', [0, 0.14, 0.2]));            // teleskop
    gun.add(M(G.sph(0.045, 8, 6), '#7fd8ff', [0, 0.14, 0.33], [0, 0, 0], [1, 1, 1], { em: 1.6 }));
  }
  if (lvl >= 2) {
    gun.add(M(G.cyl(0.018, 0.018, 0.42, 6), metal, [-0.1, -0.16, 0.7], [0.15, 0, 0.3]));
    gun.add(M(G.cyl(0.018, 0.018, 0.42, 6), metal, [0.1, -0.16, 0.7], [0.15, 0, -0.3]));
  }
  // tingkat 3: gatling 6 laras yang berputar saat menembak
  let spinner = null;
  if (lvl >= 3) {
    gun.children.forEach(ch => { if (ch.isMesh) ch.visible = ch.geometry.type !== 'CylinderGeometry' || true; });
    spinner = new THREE.Group(); spinner.position.set(0, 0.02, 0.62); gun.add(spinner);
    spinner.add(M(G.cyl(0.19, 0.19, 0.22, 16), '#b8862a', [0, 0, 0], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.2 }));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      spinner.add(M(G.cyl(0.03, 0.03, 0.5, 6), '#2a2f3a', [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0.25], [Math.PI / 2, 0, 0]));
    }
  }
  const muzzle = M(G.sph(0.15, 10, 8), '#fff2a8', [0, 0.02, 1.1], [0, 0, 0], [1, 1, 1], { em: 3 });
  muzzle.visible = false; gun.add(muzzle);
  const rig = makeRig(root, { body, h, gun, spinner, muzzle, gunZ: 0.26 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 12);
    this.flash = Math.max(0, this.flash - dt * 14);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 12);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.gun.position.z = this.gunZ - this.recoil * 0.1;
    this.gun.rotation.x = -this.recoil * 0.08;
    if (this.spinner) this.spinner.rotation.z += dt * (this.fireT > 0 ? 30 : 1.5);
    this.fireT = Math.max(0, this.fireT - dt);
    this.muzzle.visible = this.flash > 0.05;
    this.muzzle.scale.setScalar(0.6 + this.flash * 0.8);
    this.body.position.y = Math.abs(Math.sin((this.time = (this.time || 0) + dt * 3))) * 0.02;
  };
  return rig;
};

// Penembak Jitu: tiarap di tanah di balik karung pasir, berbalut kain ghillie (atau seragam gurun).
// Senapan laras panjang bertumpu bipod, bukan di atas menara.
builders.sniper = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const desert = c.skinId === 'tentara';
  const coat = desert ? '#b8995e' : '#4a5e2c';
  const suit = desert ? ['#c9b07a', '#9a7a48', '#6b5632', '#d8c393'] : ['#4f6b33', '#6b5b2e', '#3b4a28', '#8a7a4a'];
  const body = new THREE.Group(); root.add(body);
  // badan tiarap (kapsul di sepanjang sumbu z = arah tembak)
  body.add(M(G.cap(0.2, 0.9), coat, [0, 0.26, 0.05], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 18; i++) {           // jumbai kain ghillie
    const z = -0.5 + i * 0.07;
    const x = Math.sin(i * 2.3) * 0.13;
    const y = 0.4 + Math.abs(Math.cos(i * 1.7)) * 0.06;
    body.add(M(G.sph(0.075, 6, 5), suit[i % suit.length], [x, y, z], [0, 0, 0], [1, 0.5, 1.4]));
  }
  // kaki lurus ke belakang dan sepatu
  for (const s of [-1, 1]) {
    body.add(M(G.cap(0.12, 0.5), coat, [s * 0.1, 0.22, -0.6], [Math.PI / 2, 0, 0]));
    body.add(M(G.box(0.16, 0.12, 0.22), '#2a2016', [s * 0.1, 0.2, -0.98]));
  }
  // kepala dengan tudung (atau helm gurun)
  const head = new THREE.Group(); head.position.set(0, 0.36, 0.84); body.add(head);
  head.add(M(G.sph(0.12, 14, 10), '#d9a878', [0, 0, 0]));
  if (desert) {
    head.add(M(new THREE.SphereGeometry(0.145, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), '#6b5632', [0, 0.03, -0.01]));
    head.add(M(G.tor(0.145, 0.018, 6, 20), '#3f3320', [0, 0.03, -0.01], [Math.PI / 2, 0, 0]));
  } else {
    head.add(M(new THREE.SphereGeometry(0.15, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), coat, [0, 0.02, -0.02]));
  }
  // lengan ke depan, memegang senapan
  for (const s of [-1, 1]) {
    body.add(M(G.cap(0.05, 0.38), coat, [s * 0.1, 0.33, 0.6], [Math.PI / 2, 0, 0]));
    body.add(M(G.sph(0.05, 8, 6), '#d9a878', [s * 0.05, 0.31, 0.86]));
  }
  // karung pasir di depan (parapet)
  for (const x of [-0.3, -0.1, 0.1, 0.3]) body.add(M(G.box(0.22, 0.14, 0.22), '#d8c18a', [x, 0.07, 1.05]));
  if (lvl >= 2) for (const x of [-0.2, 0, 0.2]) body.add(M(G.box(0.22, 0.14, 0.22), '#cdb47a', [x, 0.21, 1.1]));
  // senapan bolt-action: popor, rumah baut, laras, peredam, teleskop, dan bipod
  const rifle = new THREE.Group(); rifle.position.set(0, 0.42, 0.42); body.add(rifle);
  rifle.add(M(G.box(0.12, 0.16, 0.6), '#5c4327', [0, 0, -0.35]));
  rifle.add(M(G.box(0.1, 0.12, 0.26), '#2a2f3a', [0, 0.02, 0.1]));
  rifle.add(M(G.cyl(0.022, 0.022, 0.95, 8), '#15181f', [0, 0.02, 0.7], [Math.PI / 2, 0, 0]));
  rifle.add(M(G.cyl(0.035, 0.035, 0.12, 8), '#1f232b', [0, 0.02, 1.2], [Math.PI / 2, 0, 0]));
  rifle.add(M(G.cyl(0.035, 0.035, 0.28, 10), '#15181f', [0, 0.12, 0.05], [Math.PI / 2, 0, 0]));   // teleskop
  rifle.add(M(G.sph(0.03, 8, 6), c.accent, [0, 0.12, 0.19], [0, 0, 0], [1, 1, 1], { em: 2 }));     // lensa
  for (const s of [-1, 1]) rifle.add(M(G.cyl(0.01, 0.01, 0.42, 6), '#2a2f3a', [s * 0.05, -0.2, 0.5], [0, 0, s * 0.12]));   // bipod
  if (lvl >= 1) body.add(M(G.box(0.3, 0.2, 0.22), '#3a3f4a', [0.55, 0.1, -0.2]));   // kotak amunisi cadangan
  const rig = makeRig(root, { body, rifle, rifleZ: 0.42, recoilZ: 0 });
  rig.update = function (dt, yaw) {
    this.recoil = Math.max(0, this.recoil - dt * 6);
    if (yaw !== undefined && yaw !== null) {
      let d = yaw - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 8);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.rifle.position.z = this.rifleZ - this.recoil * 0.12;
    this.rifle.rotation.x = -this.recoil * 0.05;
  };
  return rig;
};

// Meriam: mortir pada kereta roda berjari-jari, tabung bercincin, peti amunisi
builders.mortar = (lvl, c) => {
  // palet tiap kostum: loreng hutan, atau konfeti sirkus
  const K = c.skinId === 'tentara' ? { cart: '#4b5a33', wood: '#55613a', tube: '#5e6b3e', ring: '#2e3522', crate: '#3a4426' }
    : c.skinId === 'badut' ? { cart: '#ffd23f', wood: '#ff4d6d', tube: '#ff4d6d', ring: '#ffffff', crate: '#3ad0ff' }
    : { cart: '#6b4a2a', wood: '#8a5f35', tube: '#3a414d', ring: '#5b6475', crate: '#5a4a2a' };
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const cart = new THREE.Group(); cart.position.y = 0.3; root.add(cart);
  // pelat dasar dan kereta
  cart.add(M(G.cyl(0.62, 0.62, 0.08, 20), '#4a4f58', [0, 0.06, 0]));
  cart.add(M(G.box(1.5, 0.12, 0.7), K.cart, [0, 0.5, 0]));
  cart.add(M(G.box(1.5, 0.05, 0.8), K.wood, [0, 0.58, 0]));
  cart.add(M(G.cyl(0.05, 0.05, 1.7, 8), '#2a2f38', [0, 0.36, 0], [0, 0, Math.PI / 2]));
  // roda berjari-jari
  const wheels = [];
  for (const x of [-0.78, 0.78]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, 0); cart.add(w);
    w.add(M(G.cyl(0.36, 0.36, 0.14, 20), '#1f2228', [0, 0, 0], [0, 0, Math.PI / 2]));
    w.add(M(G.cyl(0.26, 0.26, 0.15, 20), '#4a4f58', [0, 0, 0], [0, 0, Math.PI / 2]));
    w.add(M(G.cyl(0.09, 0.09, 0.18, 10), '#8a7a4a', [0, 0, 0], [0, 0, Math.PI / 2]));
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      w.add(M(G.box(0.02, 0.5, 0.03), '#3a3f48', [0, Math.cos(a) * 0.17, Math.sin(a) * 0.17], [a, 0, 0]));
    }
    wheels.push(w);
  }
  // tabung mortir dengan cincin dan moncong
  const tubeG = new THREE.Group(); tubeG.position.set(0, 0.62, 0); cart.add(tubeG);
  // tabung condong ke +z (arah tembak). Positif = moncong ke depan
  tubeG.rotation.x = 1.05;
  const tubeCol = lvl >= 3 ? '#c9982f' : K.tube;
  tubeG.add(M(G.cyl(0.2, 0.24, 1.5, 18), tubeCol, [0, 0.75, 0], [0, 0, 0], [1, 1, 1], { em: lvl >= 3 ? 0.15 : 0 }));
  for (let i = 0; i < 4; i++) tubeG.add(M(G.tor(0.23, 0.022, 6, 22), K.ring, [0, 0.25 + i * 0.32, 0], [Math.PI / 2, 0, 0]));
  // kamuflase loreng di tabung (tentara) atau mulut terompet konfeti (badut)
  if (c.skinId === 'tentara') {
    for (const [x, y, z, col] of [[0.2, 0.6, 0.1, '#3b3f25'], [-0.18, 1.0, 0.15, '#6f6a3e'], [0.15, 1.2, -0.1, '#8c7b4f'], [-0.2, 0.3, -0.12, '#6f6a3e']]) {
      tubeG.add(M(G.sph(0.12, 8, 6), col, [x, y, z], [0, 0, 0], [1, 0.5, 1]));
    }
  } else if (c.skinId === 'badut') {
    tubeG.add(M(G.cyl(0.27, 0.18, 0.3, 16), '#3ad0ff', [0, 1.72, 0]));
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2;
      tubeG.add(M(G.sph(0.05, 6, 5), ['#ffd23f', '#7bff6a', '#3ad0ff', '#ff4d6d'][i % 4], [Math.cos(a) * 0.45, 1.95 + (i % 3) * 0.12, Math.sin(a) * 0.45]));
    }
  }
  tubeG.add(M(G.cyl(0.27, 0.27, 0.14, 18), '#2a2f38', [0, 1.5, 0]));
  // sirip stabilisator di moncong
  for (let i = 0; i < 3; i++) {
    const a = i / 3 * Math.PI * 2;
    tubeG.add(M(G.box(0.03, 0.2, 0.2), '#2a2f38', [Math.cos(a) * 0.1, 1.6, Math.sin(a) * 0.1], [0, 0, 0]));
  }
  const fuse = M(G.sph(0.07, 8, 6), '#ffdf6b', [0, 1.6, 0], [0, 0, 0], [1, 1, 1], { em: 3 });
  tubeG.add(fuse);
  // peti amunisi
  cart.add(M(G.box(0.6, 0.32, 0.46), K.crate, [-0.1, 0.7, -0.55]));
  cart.add(M(G.box(0.62, 0.05, 0.48), c.accent, [-0.1, 0.87, -0.55], [0, 0, 0], [1, 1, 1], { em: 0.2 }));
  if (lvl >= 1) {
    cart.add(M(G.box(0.6, 0.32, 0.46), K.crate, [0.45, 0.7, -0.55]));
    cart.add(M(G.box(0.55, 0.25, 0.4), '#3a414d', [0.5, 0.86, -0.1]));
  }
  if (lvl >= 2) cart.add(M(G.box(1.3, 0.9, 0.06), '#5b6475', [0, 1.0, 0.5], [0, 0, 0], [1, 1, 1], { em: 0.1 }));
  const rig = makeRig(root, { cart, wheels, tubeG, fuse, base: 0 });
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 4);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 6);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.tubeG.rotation.x = 1.05 - this.recoil * 0.35;
    this.fuse.scale.setScalar(0.8 + Math.sin(performance.now() * 0.02) * 0.2);
    for (const w of this.wheels) w.rotation.x += dt * 0.15;
  };
  return rig;
};

// Pelontar: tiga-lima laras dengan kilatan moncong yang terlihat saat menembak
builders.shotgun = (lvl, c) => {
  const root = new THREE.Group();
  root.add(pedestal(c.color, c.accent));
  const body = new THREE.Group(); root.add(body);
  const h = humanFor(c, { cloth: '#8a4a6a', trim: '#f6d6e6', hair: '#4a2a3a', hat: '#c46a8a' }, lvl);
  body.add(h.g);
  if (!isCostume(c)) body.add(M(G.box(0.44, 0.46, 0.32), '#9c5a7c', [0, 1.06, 0.02]));
  const tube = new THREE.Group(); tube.position.set(0.1, 1.12, 0.2); body.add(tube);
  const n = [2, 3, 5, 5][lvl];
  for (let i = 0; i < n; i++) {
    const a = n === 2 ? (i - 0.5) * 0.25 : (i - (n - 1) / 2) * 0.18;
    const b = new THREE.Group(); b.rotation.y = a; tube.add(b);
    b.add(M(G.cyl(0.09, 0.1, 0.9, 10), '#b9c4d2', [0, 0, 0.5], [Math.PI / 2, 0, 0]));
    b.add(M(G.cyl(0.12, 0.09, 0.14, 10), c.accent, [0, 0, 0.98], [Math.PI / 2, 0, 0], [1, 1, 1], { em: 0.6 }));
  }
  if (lvl >= 3) tube.add(M(G.sph(0.14, 10, 8), c.accent, [0, 0, 0.2], [0, 0, 0], [1, 1, 1], { em: 2 }));
  // kilatan moncong (muncul saat menembak)
  const flash = new THREE.Group(); flash.position.set(0, 0, 1.12); tube.add(flash);
  const flashM = M(G.sph(0.32, 10, 8), '#ffe9a0', [0, 0, 0], [0, 0, 0], [1, 1, 1], { em: 3.5 });
  flash.add(flashM);
  flash.visible = false;
  const rig = makeRig(root, { body, h, tube, gunZ: 0.2, flash: 0, flashGroup: flash });
  rig.fire = function () { this.recoil = 1; this.flash = 1; this.fireT = 0.25; };
  rig.update = function (dt, aim) {
    this.recoil = Math.max(0, this.recoil - dt * 8);
    this.flash = Math.max(0, this.flash - dt * 12);
    if (aim !== undefined && aim !== null) {
      let d = aim - this.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      this.yaw += d * Math.min(1, dt * 10);
      this.root.rotation.y = -this.yaw + Math.PI / 2;
    }
    this.tube.position.z = this.gunZ - this.recoil * 0.25;
    this.flashGroup.visible = this.flash > 0.05;
    this.flashGroup.scale.setScalar(0.5 + this.flash * 0.9);
    this.body.position.y = Math.sin((this.time = (this.time || 0) + dt * 2)) * 0.015;
  };
  return rig;
};

export { THREE };
