// Alat pembuat figur: material, kain bermotif, wajah yang dilukis, rambut, tubuh, dan alas.
// Semua gambar motif dan wajah dibuat dengan canvas sendiri (tidak memakai aset dari luar).
import * as THREE from '../vendor/three.module.min.js';

const PI = Math.PI;

/* =============================== material =============================== */
// cahaya tepi tipis supaya figur lepas dari latar, seperti figurin
function rimLight(m) {
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>',
      'float rimF = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 3.0);\n'
      + 'outgoingLight += (diffuseColor.rgb * 0.7 + vec3(0.12, 0.15, 0.2)) * rimF * 0.55;\n#include <opaque_fragment>');
  };
  return m;
}
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
// bola pantul untuk logam: langit terang, garis cakrawala gelap, pantulan tanah hangat
const metalCap = () => canvasTex(128, 128, (x) => {
  let g = x.createLinearGradient(0, 0, 0, 128);
  for (const [p, c] of [[0, '#ffffff'], [0.3, '#dfe6ef'], [0.47, '#9aa3b0'], [0.54, '#4c525e'], [0.66, '#8b8a8c'], [1, '#c9c0b4']]) g.addColorStop(p, c);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  g = x.createRadialGradient(44, 34, 1, 44, 34, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
const MATS = {
  kain: rimLight(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide })),
  kilap: rimLight(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28 })),
  logam: new THREE.MeshMatcapMaterial({ vertexColors: true, matcap: metalCap() }),
  nyala: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
  kaca: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.42, depthWrite: false })
};

/* =============================== motif kain =============================== */
const S = 128;
const seeded = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function blob(x, cx, cy, r, rnd) {
  x.beginPath();
  for (let i = 0; i <= 9; i++) {
    const a = i / 9 * PI * 2, q = r * (0.6 + rnd() * 0.7);
    x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * q * 1.4, cy + Math.sin(a) * q);
  }
  x.fill();
}
const DRAW = {
  camo(x, c) {
    const rnd = seeded(77);
    for (let i = 0; i < 30; i++) {
      x.fillStyle = c[1 + i % (c.length - 1)];
      const px = rnd() * S, py = rnd() * S, r = 9 + rnd() * 12, st = Math.floor(rnd() * 1e6) + 1;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) blob(x, px + dx, py + dy, r, seeded(st));
    }
  },
  belang(x, c) { x.fillStyle = c[1]; for (let i = 0; i < 4; i++) x.fillRect(0, i * 32, S, 16); },
  garis(x, c) { x.fillStyle = c[1]; for (let i = 0; i < 4; i++) x.fillRect(i * 32, 0, 16, S); },
  wajik(x, c) {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      x.fillStyle = c[1 + (i + j) % (c.length - 1)];
      const a = i * 64 + 32, b = j * 64 + 32;
      x.beginPath(); x.moveTo(a, b - 32); x.lineTo(a + 32, b); x.lineTo(a, b + 32); x.lineTo(a - 32, b); x.fill();
      x.fillStyle = '#ffffff'; x.beginPath(); x.arc(a, b - 32, 4, 0, 7); x.fill();
    }
  },
  bintik(x, c) {
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      x.fillStyle = c[1 + (i + j) % (c.length - 1)];
      x.beginPath(); x.arc(i * 32 + (j % 2 ? 24 : 8), j * 32 + 16, 8, 0, 7); x.fill();
    }
  },
  batik(x, c) {   // kawung: empat kelopak oval
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const a = i * 32 + 16, b = j * 32 + 16;
      for (const [dx, dy, r] of [[8, 8, 0.785], [-8, 8, -0.785], [8, -8, -0.785], [-8, -8, 0.785]]) {
        x.fillStyle = c[1]; x.beginPath(); x.ellipse(a + dx, b + dy, 10, 5.5, r, 0, 7); x.fill();
        x.fillStyle = c[0]; x.beginPath(); x.ellipse(a + dx, b + dy, 4, 1.5, r, 0, 7); x.fill();
      }
      x.fillStyle = c[2]; x.beginPath(); x.arc(a, b, 2.6, 0, 7); x.fill();
    }
  },
  ombak(x, c) {   // seigaiha
    for (let j = 0; j < 10; j++) for (let i = -1; i < 5; i++) {
      const a = i * 32 + (j % 2 ? 16 : 0), b = j * 16;
      for (const [r, k] of [[16, 1], [12, 0], [8, 1], [4, 0]]) { x.fillStyle = c[k]; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
    }
  },
  lamel(x, c) {   // baju zirah lempeng dan tali
    for (let j = 0; j < 4; j++) {
      const g = x.createLinearGradient(0, j * 32, 0, j * 32 + 32);
      g.addColorStop(0, c[0]); g.addColorStop(1, c[2]); x.fillStyle = g; x.fillRect(0, j * 32, S, 32);
      x.fillStyle = c[1];
      for (let i = 0; i < 8; i++) { x.fillRect(i * 16 + 5, j * 32 + 4, 5, 16); }
      x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(0, j * 32 + 29, S, 3);
    }
  },
  rajut(x, c) {
    x.lineWidth = 3; x.strokeStyle = c[1];
    for (let j = 0; j < 9; j++) for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 16, j * 16 - 8); x.lineTo(i * 16 + 8, j * 16); x.lineTo(i * 16 + 16, j * 16 - 8); x.stroke(); }
  },
  sisik(x, c) {
    for (let j = 9; j >= 0; j--) for (let i = -1; i < 5; i++) {
      const a = i * 32 + (j % 2 ? 16 : 0), b = j * 16 - 8;
      x.fillStyle = c[2]; x.beginPath(); x.arc(a, b, 17, 0, 7); x.fill();
      x.fillStyle = c[1]; x.beginPath(); x.arc(a, b - 2, 14, 0, 7); x.fill();
      x.fillStyle = c[0]; x.beginPath(); x.arc(a - 2, b - 5, 9, 0, 7); x.fill();
    }
  },
  kotak(x, c) {
    x.fillStyle = c[1]; x.globalAlpha = 0.6;
    for (let i = 0; i < 2; i++) { x.fillRect(i * 64, 0, 28, S); x.fillRect(0, i * 64, S, 28); }
    x.globalAlpha = 1; x.fillStyle = c[2];
    for (let i = 0; i < 2; i++) { x.fillRect(i * 64 + 44, 0, 4, S); x.fillRect(0, i * 64 + 44, S, 4); }
  },
  catur(x, c) { x.fillStyle = c[1]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 32, j * 32, 32, 32); },
  kayu(x, c) {
    const rnd = seeded(5);
    for (let i = 0; i < 4; i++) {
      x.globalAlpha = 0.35; x.fillStyle = c[1];
      for (let k = 0; k < 7; k++) x.fillRect(i * 32 + rnd() * 30, 0, 1.5, S);
      x.globalAlpha = 1; x.fillStyle = c[2]; x.fillRect(i * 32, 0, 3, S);
    }
  },
  bata(x, c) {
    const rnd = seeded(12);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) {
      x.globalAlpha = 0.5 + rnd() * 0.5; x.fillStyle = c[1];
      x.fillRect(i * 64 + (j % 2 ? 32 : 0) + 2, j * 32 + 2, 60, 28);
    }
    x.globalAlpha = 1;
  },
  bintang(x, c) {
    for (const [a, b, r] of [[28, 30, 14], [92, 44, 9], [54, 88, 10], [108, 104, 14]]) {
      x.fillStyle = c[1]; x.beginPath();
      for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, t = i / 10 * PI * 2 - PI / 2; x.lineTo(a + Math.cos(t) * q, b + Math.sin(t) * q); }
      x.fill();
    }
  },
  tambal(x, c) {
    const rnd = seeded(31);
    for (let i = 0; i < 260; i++) { x.fillStyle = c[1 + i % (c.length - 1)]; x.globalAlpha = 0.55; x.fillRect(rnd() * S, rnd() * S, 3 + rnd() * 6, 3 + rnd() * 5); }
    x.globalAlpha = 1;
  }
};
const patCache = new Map();
export function motif(name, ...cols) {
  const key = name + cols.join();
  if (!patCache.has(key)) {
    const map = canvasTex(S, S, (x) => { x.fillStyle = cols[0]; x.fillRect(0, 0, S, S); DRAW[name](x, cols); }, true);
    patCache.set(key, rimLight(new THREE.MeshStandardMaterial({ map, roughness: 0.8, side: THREE.DoubleSide })));
  }
  return patCache.get(key);
}

/* =============================== bentuk dasar =============================== */
const geoCache = new Map();
const memo = (k, f) => { if (!geoCache.has(k)) geoCache.set(k, f()); return geoCache.get(k); };
const V = (p) => new THREE.Vector3(p[0], p[1], p[2]);
export const B = {
  bola: (r, w = 18, h = 13) => memo('s' + [r, w, h], () => new THREE.SphereGeometry(r, w, h)),
  // potongan bola dari puncak sampai sudut t (radian)
  kubah: (r, t = PI / 2, w = 22) => memo('d' + [r, t, w], () => new THREE.SphereGeometry(r, w, 12, 0, PI * 2, 0, t)),
  tabung: (a, b, h, s = 16, open = false) => memo('c' + [a, b, h, s, open], () => new THREE.CylinderGeometry(a, b, h, s, 1, open)),
  kerucut: (r, h, s = 14) => memo('k' + [r, h, s], () => new THREE.ConeGeometry(r, h, s)),
  kapsul: (r, l) => memo('p' + [r, l], () => new THREE.CapsuleGeometry(r, l, 5, 12)),
  cincin: (R, r, a = PI * 2, s = 8, t = 28) => memo('t' + [R, r, a, s, t], () => new THREE.TorusGeometry(R, r, s, t, a)),
  permata: (r, d = 0) => memo('o' + [r, d], () => new THREE.OctahedronGeometry(r, d)),
  kristal: (r, h) => memo('x' + [r, h], () => new THREE.LatheGeometry([[0, -h * 0.3], [r, 0], [r * 0.85, h * 0.45], [0, h]].map(p => new THREE.Vector2(p[0], p[1])), 6)),
  // balok bersudut tumpul
  balok: (x, y, z, r = 0.02) => memo('b' + [x, y, z, r], () => {
    r = Math.min(r, x / 2.1, y / 2.1, z / 2.1);
    const a = x / 2 - r, b = y / 2 - r, s = new THREE.Shape([[-a, -b], [a, -b], [a, b], [-a, b]].map(p => new THREE.Vector2(p[0], p[1])));
    const g = new THREE.ExtrudeGeometry(s, { depth: z - r * 2, bevelEnabled: true, bevelThickness: r, bevelSize: r, bevelSegments: 2, steps: 1 });
    g.translate(0, 0, -(z - r * 2) / 2);
    return g;
  }),
  // benda putar dari profil [[jari2, tinggi], ...] bawah ke atas
  putar: (pts, s = 24) => memo('l' + JSON.stringify(pts) + s, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s)),
  // lempeng dari titik-titik, tebal d
  lempeng: (pts, d = 0.03, halus = false) => memo('e' + JSON.stringify(pts) + d + halus, () => {
    const v = pts.map(p => new THREE.Vector2(p[0], p[1]));
    let s;
    if (halus) { s = new THREE.Shape(); s.moveTo(v[0].x, v[0].y); s.splineThru([...v.slice(1), v[0]]); } else s = new THREE.Shape(v);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 1, curveSegments: 5 });
    g.translate(0, 0, -d / 2);
    return g;
  }),
  // helai lengkung yang meruncing: rambut, tanduk, jenggot, ekor
  helai: (pts, r, ujung = 0.04, seg = 9, sisi = 7) => memo('h' + JSON.stringify(pts) + [r, ujung, seg, sisi], () => {
    const cv = new THREE.CatmullRomCurve3(pts.map(V));
    const g = new THREE.TubeGeometry(cv, seg, r, sisi, false);
    const p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
    for (let i = 0; i <= seg; i++) {
      const t = i / seg; cv.getPointAt(t, c);
      const k = ujung + (1 - ujung) * Math.pow(1 - t, 0.7) * Math.min(1, 0.72 + t * 1.6);
      for (let j = 0; j <= sisi; j++) { const n = i * (sisi + 1) + j; v.fromBufferAttribute(p, n).sub(c).multiplyScalar(k).add(c); p.setXYZ(n, v.x, v.y, v.z); }
    }
    g.computeVertexNormals();
    return g;
  }),
  tali: (pts, r, seg = 20) => memo('w' + JSON.stringify(pts) + [r, seg], () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), seg, r, 6, false))
};

// tambah satu bagian. mat: 'kain' | 'kilap' | 'logam' | 'nyala' | 'kaca', atau hasil motif()
export function P(parent, geo, mat, col, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1, uv = null) {
  const m = new THREE.Mesh(geo, typeof mat === 'string' ? MATS[mat] : mat);
  m.position.set(...pos); m.rotation.set(...rot);
  if (typeof scale === 'number') m.scale.setScalar(scale); else m.scale.set(...scale);
  m.userData.bagian = { col: new THREE.Color(col || '#ffffff'), uv };
  parent.add(m);
  return m;
}
// grup diam (akan digabung) dan grup yang bergerak sendiri
export function grup(parent, pos = [0, 0, 0], rot = [0, 0, 0], scale = 1) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.set(...rot); g.scale.setScalar(scale);
  parent.add(g); return g;
}
export function gerak(parent, pos, rot) { const g = grup(parent, pos, rot); g.userData.gerak = true; return g; }

/* =============================== penggabung =============================== */
// Bagian diam dengan material sama digabung jadi satu, supaya ringan di HP. Hasil disimpan per kunci.
const bakeCache = new Map();
export function gabung(root, key) {
  const saved = bakeCache.get(key), out = saved || [];
  let n = 0;
  const one = (node) => {
    const parts = new Map(), subs = [], kill = [];
    (function walk(o, mx) {
      for (const c of o.children) {
        c.updateMatrix();
        const m = mx.clone().multiply(c.matrix);
        if (c.userData.gerak) { subs.push(c); continue; }
        if (c.userData.bagian) {
          if (!parts.has(c.material)) parts.set(c.material, []);
          parts.get(c.material).push([c, m]); kill.push(c);
        }
        walk(c, m);
      }
    })(node, new THREE.Matrix4());
    const geos = saved ? out[n] : [...parts].map(([mat, list]) => [mat, mergeParts(list, !!mat.vertexColors)]);
    if (!saved) out.push(geos);
    n++;
    for (const c of kill) c.parent.remove(c);
    for (const [mat, geo] of geos) {
      const m = new THREE.Mesh(geo, mat);
      const solid = mat !== MATS.nyala && mat !== MATS.kaca && !mat.userData.wajah;
      m.castShadow = solid; m.receiveShadow = solid;
      if (mat.userData.wajah) m.renderOrder = 1;
      node.add(m);
    }
    subs.forEach(one);
  };
  one(root);
  if (!saved) bakeCache.set(key, out);
}
function mergeParts(list, colored) {
  let nv = 0, ni = 0;
  for (const [c] of list) { const g = c.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = colored ? new Float32Array(nv * 3) : null;
  const idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
  const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  let a = 0, b = 0;
  for (const [c, m] of list) {
    const g = c.geometry, gp = g.attributes.position, gn = g.attributes.normal, gu = g.attributes.uv, d = c.userData.bagian;
    nm.getNormalMatrix(m);
    for (let i = 0; i < gp.count; i++) {
      const k = a + i;
      v.fromBufferAttribute(gp, i).applyMatrix4(m); pos[k * 3] = v.x; pos[k * 3 + 1] = v.y; pos[k * 3 + 2] = v.z;
      v.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); nor[k * 3] = v.x; nor[k * 3 + 1] = v.y; nor[k * 3 + 2] = v.z;
      if (gu) { uv[k * 2] = gu.getX(i) * (d.uv ? d.uv[0] : 1); uv[k * 2 + 1] = gu.getY(i) * (d.uv ? d.uv[1] : 1); }
      if (col) { col[k * 3] = d.col.r; col[k * 3 + 1] = d.col.g; col[k * 3 + 2] = d.col.b; }
    }
    const cnt = g.index ? g.index.count : gp.count;
    for (let i = 0; i < cnt; i++) idx[b + i] = a + (g.index ? g.index.getX(i) : i);
    a += gp.count; b += cnt;
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  o.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  o.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  if (col) o.setAttribute('color', new THREE.BufferAttribute(col, 3));
  o.setIndex(new THREE.BufferAttribute(idx, 1));
  return o;
}

/* =============================== wajah =============================== */
// Wajah dilukis di kanvas 256x256 lalu ditempel di depan kepala.
const faceCache = new Map();
const FA = 1.12, FT = 0.72, FH = 1.62;
export const R_KEPALA = 0.32;
function faceMat(f) {
  const key = JSON.stringify(f);
  if (faceCache.has(key)) return faceCache.get(key);
  const map = canvasTex(256, 256, (x) => paintFace(x, f));
  const m = new THREE.MeshStandardMaterial({ map, transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  m.userData.wajah = true;
  faceCache.set(key, m);
  return m;
}
function paintFace(x, f) {
  const el = (a, b, rx, ry, c, r = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, r, 0, 7); x.fill(); };
  const line = (pts, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(...pts[0]); if (pts.length === 3) x.quadraticCurveTo(...pts[1], ...pts[2]); else x.lineTo(...pts[1]); x.stroke(); };
  const EY = 122, EX = 43, brow = f.brow || '#3a2a20';
  if (f.dasar) f.dasar === 'badut' ? (() => {
    // bedak putih, wajik biru di mata, mulut merah lebar
    el(128, 128, 112, 116, '#ffffff');
    for (const s of [-1, 1]) { x.fillStyle = f.warna || '#2aa7ff'; x.beginPath(); x.moveTo(128 + s * EX, 66); x.lineTo(128 + s * EX + 24, EY); x.lineTo(128 + s * EX, 176); x.lineTo(128 + s * EX - 24, EY); x.fill(); }
    x.fillStyle = '#e3183c'; x.beginPath(); x.moveTo(62, 164); x.quadraticCurveTo(128, 196, 194, 164); x.quadraticCurveTo(186, 232, 128, 234); x.quadraticCurveTo(70, 232, 62, 164); x.fill();
  })() : 0;
  if (f.loreng) {
    const rnd = seeded(9);
    for (let i = 0; i < 9; i++) { x.fillStyle = f.loreng[i % f.loreng.length]; x.globalAlpha = 0.75; x.save(); x.translate(rnd() * 256, 30 + rnd() * 210); x.rotate(-0.5); blob(x, 0, 0, 20 + rnd() * 12, rnd); x.restore(); }
    x.globalAlpha = 1;
  }
  if (f.pipi) for (const s of [-1, 1]) { const g = x.createRadialGradient(128 + s * 72, 162, 2, 128 + s * 72, 162, 24); g.addColorStop(0, f.pipi); g.addColorStop(1, 'rgba(255,120,120,0)'); x.fillStyle = g; x.fillRect(128 + s * 72 - 26, 136, 52, 52); }
  if (f.brewok) { x.fillStyle = f.brewok; x.globalAlpha = 0.4; x.beginPath(); x.ellipse(128, 196, 88, 56, 0, 0, 7); x.fill(); x.globalAlpha = 1; }
  for (const s of [-1, 1]) {
    const a = 128 + s * EX;
    if (f.tutupMata === s) {
      line([[20, 70], [236, 104]], '#15151a', 9); el(a, EY, 32, 30, '#15151a'); el(a - 6, EY - 8, 12, 8, '#34343e'); continue;
    }
    if (f.mata === 'anime') {
      el(a, EY + 4, 27, 34, '#ffffff');
      const g = x.createLinearGradient(0, EY - 28, 0, EY + 36);
      g.addColorStop(0, f.gelap || '#1a2a6b'); g.addColorStop(0.55, f.iris || '#3f8cff'); g.addColorStop(1, f.terang || '#a9e4ff');
      el(a - s * 2, EY + 6, 21, 30, g); el(a - s * 2, EY + 2, 9, 14, '#10101c');
      el(a - s * 2 - 8, EY - 9, 8, 10, '#ffffff'); el(a - s * 2 + 8, EY + 20, 5, 6, 'rgba(255,255,255,.9)');
      line([[a - 28, EY - 14 + (s > 0 ? 0 : 6)], [a, EY - 42], [a + 28, EY - 14 + (s > 0 ? 6 : 0)]], '#1a1420', 9);
      line([[a + s * 26, EY - 14], [a + s * 37, EY - 22]], '#1a1420', 6);
    } else if (f.mata === 'pejam') {
      line([[a - 20, EY + 4], [a, EY - 14], [a + 20, EY + 4]], '#2a2028', 7);
    } else if (f.mata === 'kancing') {
      el(a, EY, 19, 21, '#17171d'); el(a - 6, EY - 7, 6, 6, '#8d93a5');
    } else {
      const ry = f.sipit ? 15 : 22;
      el(a, EY + 2, 23, ry + 3, '#ffffff'); el(a - s * 3, EY + 3, 14, ry - 2, f.iris || '#4a2f1c'); el(a - s * 3, EY + 3, 8, ry * 0.52, '#100c0c'); el(a - s * 3 - 5, EY - 4, 5, 5, '#ffffff');
      line([[a - 24, EY - 4], [a, EY - ry - 9], [a + 24, EY - 4]], '#2a1c18', f.lentik ? 8 : 5);
      if (f.lentik) for (const k of [0, 1]) line([[a + s * (20 + k * 5), EY - 8 + k * 6], [a + s * (33 + k * 3), EY - 18 + k * 9]], '#2a1c18', 4);
    }
    if (f.kelopak) { x.globalAlpha = 0.55; el(a, EY - 27, 26, 9, f.kelopak); x.globalAlpha = 1; }
    if (!f.tanpaAlis) { const d = f.marah ? 14 : -2; line([[a - s * 24, EY - 42 + d], [a, EY - 50 + d * 0.3], [a + s * 26, EY - 44 - d * 0.3]], brow, f.alis || 8); }
  }
  const mo = f.mulut || 'senyum', MY = 186;
  if (mo === 'senyum') line([[108, MY], [128, MY + 16], [148, MY]], '#8a3b34', 6);
  else if (mo === 'datar') line([[110, MY + 5], [146, MY + 5]], '#7a3b34', 6);
  else if (mo === 'kecut') line([[108, MY + 10], [128, MY], [148, MY + 10]], '#7a3b34', 6);
  else if (mo === 'tawa') { x.fillStyle = '#7a1f2a'; x.beginPath(); x.moveTo(100, MY - 6); x.quadraticCurveTo(128, MY + 2, 156, MY - 6); x.quadraticCurveTo(150, MY + 32, 128, MY + 32); x.quadraticCurveTo(106, MY + 32, 100, MY - 6); x.fill(); el(128, MY + 24, 13, 7, '#ff7f8c'); x.fillStyle = '#fff'; x.fillRect(110, MY - 3, 36, 7); }
  else if (mo === 'gigi') { x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(78, 182); x.quadraticCurveTo(128, 204, 178, 182); x.quadraticCurveTo(168, 218, 128, 220); x.quadraticCurveTo(88, 218, 78, 182); x.fill(); x.strokeStyle = '#c9b6b6'; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(94 + i * 14, 188); x.lineTo(96 + i * 13, 217); x.stroke(); } }
  else if (mo === 'bibir') { el(128, MY + 4, 17, 8, f.bibir || '#d9345c'); line([[111, MY + 3], [128, MY + 7], [145, MY + 3]], '#7a1230', 3); }
  else if (mo === 'arang') for (let i = 0; i < 6; i++) el(82 + i * 18.5, 178 + Math.sin((i + 0.5) / 6 * PI) * 22, 7, 7, '#17171d');
  if (f.luka) { line([[186, 134], [204, 190]], '#b0584a', 5); for (const k of [148, 166]) line([[186 + (k - 134) * 0.32 - 8, k + 3], [186 + (k - 134) * 0.32 + 8, k - 3]], '#b0584a', 3); }
}

/* =============================== tubuh =============================== */
export const LENGAN = 0.26;
const Y0 = 0.34;    // permukaan alas
// o: { kulit, wajah, baju, celana, sepatu, tangan, lengan, putar }. baju/celana/lengan = warna atau motif()
export function kain(v) { return typeof v === 'string' ? ['kain', v] : [v, null]; }
export function figur(parent, o) {
  const g = grup(parent, [0, 0, 0], [0, o.putar || 0, 0]);
  const cl = kain(o.celana || '#3b4256'), bj = kain(o.baju || '#4a6cf7');
  // kaki dan sepatu
  for (const s of [-1, 1]) {
    P(g, B.tabung(0.105, 0.085, 0.36, 12), cl[0], cl[1], [s * 0.115, Y0 + 0.27, 0], [0, 0, s * 0.05], 1, [2, 2]);
    P(g, B.bola(0.1), 'kilap', o.sepatu || '#3a2a20', [s * 0.13, Y0 + 0.065, 0.045], [0, 0, 0], [0.95 * (o.besar || 1), 0.72 * (o.besar || 1), 1.45 * (o.besar || 1)]);
    P(g, B.tabung(0.098, 0.1, 0.12, 12), 'kilap', o.sepatu || '#3a2a20', [s * 0.127, Y0 + 0.13, 0]);
  }
  P(g, B.bola(0.2), cl[0], cl[1], [0, Y0 + 0.44, 0], [0, 0, 0], [1.04, 0.6, 0.86], [4, 2]);
  // badan
  P(g, B.putar([[0.19, 0.75], [0.205, 0.84], [0.195, 0.98], [0.232, 1.14], [0.215, 1.23], [0.13, 1.3], [0.07, 1.32]]), bj[0], bj[1], [0, 0, 0], [0, 0, 0], [1, 1, 0.8], [4, 2]);
  if (o.sabuk) { P(g, B.tabung(0.214, 0.21, 0.06, 20), 'kain', o.sabuk, [0, 0.82, 0], [0, 0, 0], [1, 1, 0.84]); P(g, B.balok(0.09, 0.07, 0.03), 'logam', o.gesper || '#f2c14e', [0, 0.82, 0.18]); }
  P(g, B.tabung(0.07, 0.08, 0.1, 10), 'kain', o.kulit || '#f1c096', [0, 1.33, 0]);
  // kepala
  const head = grup(g, [0, 1.6, 0], [0, -(o.putar || 0), 0]);
  if (!o.tanpaKepala) {
    P(head, B.bola(R_KEPALA, 26, 18), 'kain', o.kulit || '#f1c096', [0, 0, 0], [0, 0, 0], [1, 0.95, 0.94]);
    if (o.wajah) P(head, memo('muka', () => new THREE.SphereGeometry(R_KEPALA * 1.004, 22, 18, PI / 2 - FA, FA * 2, FT, FH)), faceMat(o.wajah), null, [0, 0, 0], [0, 0, 0], [1, 0.95, 0.94]);
    if (!o.tanpaTelinga) for (const s of [-1, 1]) P(head, B.bola(0.062, 10, 8), 'kain', o.kulit || '#f1c096', [s * 0.31, -0.03, 0], [0, 0, 0], [0.55, 1, 0.8]);
    if (!o.tanpaHidung) P(head, B.bola(0.036, 10, 8), 'kain', o.kulit || '#f1c096', [0, -0.045, 0.302]);
  }
  const lengan = {};
  const ln = kain(o.lengan || o.baju || '#4a6cf7');
  for (const s of [-1, 1]) {
    const sh = gerak(g, [s * 0.235, 1.2, 0]);
    P(sh, B.bola(0.088, 12, 9), ln[0], ln[1]);
    P(sh, B.tabung(0.08, 0.066, LENGAN, 12), ln[0], ln[1], [0, -LENGAN / 2, 0], [0, 0, 0], 1, [2, 1]);
    const el = gerak(sh, [0, -LENGAN, 0]);
    P(el, B.bola(0.067, 10, 8), ln[0], ln[1]);
    P(el, B.tabung(0.066, o.manset ? 0.1 : 0.058, LENGAN - 0.05, 12), ln[0], ln[1], [0, -(LENGAN - 0.05) / 2, 0], [0, 0, 0], 1, [2, 1]);
    if (o.manset) P(el, B.cincin(0.092, 0.018), 'kain', o.manset, [0, -LENGAN + 0.055, 0], [PI / 2, 0, 0]);
    P(el, B.bola(0.076, 12, 9), 'kain', o.tangan || o.kulit || '#f1c096', [0, -LENGAN, 0]);
    lengan[s < 0 ? 'L' : 'R'] = { sh, el };
  }
  return { g, head, lengan };
}

// IK dua ruas: bahu -> siku -> tangan. target dalam ruang induk figur
const UP = new THREE.Vector3(0, -1, 0), S1 = new THREE.Vector3(), T1 = new THREE.Vector3(), D1 = new THREE.Vector3(), P1 = new THREE.Vector3(), E1 = new THREE.Vector3(), F1 = new THREE.Vector3();
const Q1 = new THREE.Quaternion(), M1 = new THREE.Matrix4();
const POLE = { L: new THREE.Vector3(-0.8, -0.75, -0.25), R: new THREE.Vector3(0.8, -0.75, -0.25) };
export function raih(fig, sisi, target) {
  const { sh, el } = fig.lengan[sisi], L = LENGAN;
  fig.g.updateMatrix();
  S1.copy(sh.position); T1.copy(target).applyMatrix4(M1.copy(fig.g.matrix).invert()).sub(S1);
  const D = Math.max(0.05, Math.min(T1.length(), L * 1.995));
  D1.copy(T1).normalize();
  const h = Math.sqrt(Math.max(0, L * L - D * D / 4));
  P1.copy(POLE[sisi]).addScaledVector(D1, -POLE[sisi].dot(D1)).normalize();
  E1.copy(D1).multiplyScalar(D / 2).addScaledVector(P1, h);
  sh.quaternion.setFromUnitVectors(UP, F1.copy(E1).normalize());
  Q1.setFromUnitVectors(UP, F1.copy(D1).multiplyScalar(D).sub(E1).normalize());
  el.quaternion.copy(sh.quaternion).invert().multiply(Q1);
}

/* =============================== rambut dan pelengkap =============================== */
// tempurung rambut: menutup atas dan belakang, dahi tetap terbuka
export function rambut(head, col, { mundur = 0.55, turun = 1.75, r = 0.338 } = {}) {
  P(head, B.kubah(r, turun, 26), 'kain', col, [0, 0.012, -0.012], [-mundur, 0, 0], [1, 0.97, 0.96]);
}
// poni: helai dari ubun-ubun ke dahi
export function poni(head, col, n = 5, panjang = 1) {
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? i / (n - 1) * 2 - 1 : 0, a = t * 0.95;
    const sx = Math.sin(a), cz = Math.cos(a);
    P(head, B.helai([[sx * 0.1, 0.31, cz * 0.1], [sx * 0.27, 0.24, cz * 0.27], [sx * 0.335 + 0.02, 0.24 - 0.17 * panjang - Math.abs(t) * 0.1, cz * 0.325]], 0.085, 0.05), 'kain', col);
  }
}
export function jubah(g, v, { pjg = 0.62, lebar = 1 } = {}) {
  const k = kain(v), n = 7;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1) * 2 - 1;
    P(g, B.helai([[t * 0.17, 1.27, -0.14], [t * 0.24 * lebar, 1.0, -0.26 + Math.abs(t) * 0.04], [t * 0.33 * lebar, 1.27 - pjg, -0.36 + (i % 2) * 0.05]], 0.075, 0.9, 7, 6), k[0], k[1], [0, 0, 0], [0, 0, 0], 1, [1, 2]);
  }
  P(g, B.cincin(0.15, 0.04), k[0], k[1], [0, 1.28, 0], [PI / 2, 0, 0], [1.1, 0.95, 1]);
}
export function rok(g, v, { atas = 0.2, bawah = 0.34, y1 = 0.88, y0 = 0.52, lipit = 0 } = {}) {
  const k = kain(v);
  const pr = [[bawah - 0.02, y0], [bawah, y0 + 0.02], [(atas + bawah) / 2 - 0.015, (y0 + y1) / 2], [atas, y1]];
  // rok lipit: jari-jari berombak, makin ke bawah makin dalam lipatannya
  const bentuk = lipit ? memo('r' + JSON.stringify(pr) + lipit, () => {
    const g = new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(p[0], p[1])), lipit * 6), q = g.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), z = q.getZ(i), f = 1 + 0.085 * Math.cos(Math.atan2(z, x) * lipit) * Math.min(1, (y1 - q.getY(i)) / (y1 - y0) + 0.15); q.setX(i, x * f); q.setZ(i, z * f); }
    g.computeVertexNormals(); return g;
  }) : B.putar(pr, 28);
  P(g, bentuk, k[0], k[1], [0, 0, 0], [0, 0, 0], [1, 1, 0.88], [6, 2]);
  P(g, B.tabung(bawah - 0.03, bawah - 0.03, 0.01, 24), 'kain', '#2a2230', [0, y0 + 0.025, 0], [0, 0, 0], [1, 1, 0.88]);
}
export function bintang5(r) { const p = []; for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.45 : r, a = i / 10 * PI * 2 + PI / 2; p.push([+(Math.cos(a) * q).toFixed(3), +(Math.sin(a) * q).toFixed(3)]); } return p; }

/* =============================== alas bertema =============================== */
const ALAS = {
  batu: [() => motif('bata', '#a79c88', '#d9cfb9'), '#ece4d0'],
  rumput: [() => motif('tambal', '#6d5233', '#5a4228', '#84663f'), '#6aa84a'],
  sirkus: [() => motif('garis', '#e8304c', '#fff6e6'), '#ffd667'],
  kayu: [() => motif('kayu', '#a87443', '#7a4e28', '#5a3818'), '#c08a52'],
  salju: [() => motif('tambal', '#bfe3f5', '#e8f7ff', '#98cdea'), '#f7fcff'],
  lab: [() => motif('catur', '#f4f7fa', '#7cc7c9'), '#eef4f6'],
  malam: [() => motif('bintang', '#2c2a5e', '#ffd86b'), '#413d86'],
  emas: [() => motif('batik', '#5b3216', '#e0a63c', '#fff0c0'), '#d9a441'],
  baja: [() => motif('garis', '#39404c', '#ffcc33'), '#77808e'],
  pasir: [() => motif('tambal', '#d2ad6c', '#b98f50', '#e8cb91'), '#ecd092'],
  neon: [() => motif('kotak', '#191a3a', '#23245a', '#3df0ff'), '#2a2b5c'],
  jepang: [() => motif('ombak', '#25407c', '#f1f5ff'), '#c9d3a0'],
  permen: [() => motif('garis', '#ff8fc4', '#ffffff'), '#ffd3ea'],
  labu: [() => motif('tambal', '#4b3a5e', '#37294a', '#63507a'), '#6e5a8a']
};
export function alas(root, jenis, accent) {
  const [sisi, atas] = ALAS[jenis] || ALAS.batu;
  P(root, B.tabung(0.94, 1.02, 0.3, 36, true), sisi(), null, [0, 0.15, 0], [0, 0, 0], 1, [10, 1]);
  P(root, B.putar([[0.94, 0.28], [0.95, 0.32], [0.9, 0.345], [0, 0.345]], 36), 'kain', atas);
  P(root, B.cincin(0.9, 0.035, PI * 2, 8, 44), 'nyala', accent, [0, 0.34, 0], [PI / 2, 0, 0]);
  // hiasan kecil sesuai tema
  const di = (a, r) => [Math.cos(a) * r, 0.35, Math.sin(a) * r];
  const rnd = seeded(jenis.length * 97 + 3);
  if (jenis === 'rumput') for (let i = 0; i < 16; i++) { const p = di(rnd() * 7, 0.5 + rnd() * 0.32); P(root, B.kerucut(0.03, 0.13 + rnd() * 0.08, 5), 'kain', i % 2 ? '#4d8a34' : '#8cc75c', [p[0], 0.4, p[2]], [rnd() * 0.5 - 0.25, 0, rnd() * 0.5 - 0.25]); }
  if (jenis === 'salju') for (let i = 0; i < 7; i++) { const p = di(i * 0.9 + 0.4, 0.74); P(root, B.kristal(0.05, 0.2 + rnd() * 0.14), 'kilap', i % 2 ? '#a5e2ff' : '#dff6ff', p, [rnd() * 0.5 - 0.25, rnd(), rnd() * 0.5 - 0.25]); }
  if (jenis === 'pasir') for (let i = 0; i < 5; i++) P(root, B.bola(0.09, 8, 6), 'kain', '#c9a467', di(i * 1.3 + 2, 0.76), [0, 0, 0], [1.2, 0.6, 1]);
  if (jenis === 'sirkus') for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; P(root, B.bola(0.055, 10, 8), 'kilap', ['#ff4d6d', '#3ad0ff', '#7ce05a', '#b06bff'][i % 4], di(a, 0.78)); }
  if (jenis === 'permen') for (let i = 0; i < 6; i++) P(root, B.bola(0.08, 10, 8), 'kilap', ['#7be0ff', '#fff27a', '#ff7ab8'][i % 3], di(i * 1.05, 0.74), [0, 0, 0], [1, 0.7, 1]);
  if (jenis === 'jepang') for (let i = 0; i < 9; i++) P(root, B.bola(0.045, 8, 5), 'kain', i % 2 ? '#ffb3cf' : '#ff8fb8', di(rnd() * 7, 0.4 + rnd() * 0.4), [0, 0, 0], [1.2, 0.25, 0.8]);
  if (jenis === 'baja') for (let i = 0; i < 8; i++) P(root, B.tabung(0.035, 0.035, 0.03, 6), 'logam', '#dfe5ee', di(i / 8 * PI * 2, 0.78));
}

export { THREE, MATS };
