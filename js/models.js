// Model 3D: musuh dan peluru. Tower dan skin ada di menara.js (alatnya di figur.js).
// Gaya kartun: MeshToonMaterial dengan 4 tingkat cahaya.
import * as THREE from '../vendor/three.module.min.js';

const GRAD = new THREE.DataTexture(new Uint8Array([70, 130, 200, 255]), 4, 1, THREE.RedFormat);
GRAD.minFilter = THREE.NearestFilter;
GRAD.magFilter = THREE.NearestFilter;
GRAD.needsUpdate = true;

const matCache = new Map();
export function mat(color, em = 0, emCol) {
  const key = color + '|' + em + '|' + (emCol || '');
  if (matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: GRAD });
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

export { THREE };
