// Dunia 3D: lantai, banyak jalur, gerbang masuk monster, dekorasi, dan titik bangun.
import { THREE, lebur } from './models.js';

// piksel logika (960x640) -> dunia 3D
export const toW = (px, py) => ({ x: (px - 480) / 40, z: (py - 320) / 40 });

const GROUNDS = {
  grass: { base: '#5fae55', alt: '#4f9c48', dot: '#8fd36a', fog: '#b9e6c5', sky: '#bfe8ff' },
  forest: { base: '#3f7d43', alt: '#34703a', dot: '#6fb35a', fog: '#8fc09a', sky: '#9fd3e6' },
  sand: { base: '#e2c27a', alt: '#d6b26a', dot: '#f4dca0', fog: '#f2dfb5', sky: '#ffe2b0' },
  rock: { base: '#7c8290', alt: '#6c7280', dot: '#b0b6c4', fog: '#b9bfcb', sky: '#c7d4e6' },
  snow: { base: '#e7f1f7', alt: '#d6e6f0', dot: '#ffffff', fog: '#eef6fb', sky: '#dff0ff' }
};

function groundTexture(kind) {
  const g = GROUNDS[kind] || GROUNDS.grass;
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 700;
  const x = c.getContext('2d');
  x.fillStyle = g.base; x.fillRect(0, 0, c.width, c.height);
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) {
    x.fillStyle = g.alt;
    x.globalAlpha = 0.35 + rnd() * 0.25;
    x.beginPath(); x.ellipse(rnd() * 1024, rnd() * 700, 40 + rnd() * 120, 20 + rnd() * 60, rnd() * 3, 0, Math.PI * 2); x.fill();
  }
  x.globalAlpha = 1;
  for (let i = 0; i < 2600; i++) {
    x.fillStyle = g.dot;
    x.globalAlpha = 0.25 + rnd() * 0.35;
    x.fillRect(rnd() * 1024, rnd() * 700, 2 + rnd() * 2, 2 + rnd() * 2);
  }
  x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// Bangun seluruh dunia untuk level. G = logika (sudah setup), spots = G.spots
export function buildWorld(scene, level, G) {
  const group = new THREE.Group();
  scene.add(group);
  const ground = GROUNDS[level.ground] || GROUNDS.grass;

  // lantai besar + tanah di sekelilingnya
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 28),
    new THREE.MeshStandardMaterial({ map: groundTexture(level.ground), roughness: 0.95, metalness: 0 })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  group.add(plane);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 32), new THREE.MeshToonMaterial({ color: ground.alt }));
  rim.position.y = -0.72;
  rim.receiveShadow = true;
  group.add(rim);

  // jalur: setiap lane dibuat dengan tepi batu
  const pathMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(level.pc), roughness: 0.9 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(level.pc).multiplyScalar(1.18), roughness: 0.8 });
  const W_PATH = 1.3;
  const laneCurves = [];
  const jalan = new THREE.Group(); group.add(jalan);
  const semuaRuas = G.paths.flatMap(P => { const q = P.pts.map(([x, y]) => toW(x, y)); return q.slice(1).map((b, i) => [q[i], b]); });
  for (const P of G.paths) {
    const pts = P.pts.map(([x, y]) => toW(x, y));
    laneCurves.push(pts);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.z - a.z);
      const ang = Math.atan2(b.z - a.z, b.x - a.x);
      const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.12, W_PATH), pathMat);
      seg.position.set(mx, 0.06, mz);
      seg.rotation.y = -ang;
      seg.receiveShadow = true; seg.castShadow = true;
      jalan.add(seg);
      for (const side of [-1, 1]) {
        const off = W_PATH / 2 + 0.06;
        const nx = -Math.sin(ang) * off * side, nz = Math.cos(ang) * off * side;
        // tepi batu diputus di persimpangan supaya tidak melintang di atas jalan
        const c = Math.cos(ang), s = Math.sin(ang), n = Math.max(1, Math.round(len / 0.12)), d = len / n;
        for (let k = 0, dari = -1; k <= n; k++) {
          const t = -len / 2 + (k + 0.5) * d, ex = mx + nx + c * t, ez = mz + nz + s * t;
          const bebas = k < n && semuaRuas.every(([p, q]) => jarakRuas(ex, ez, p, q) > W_PATH / 2 + 0.02);
          if (bebas) { if (dari < 0) dari = k; continue; }
          if (dari < 0) continue;
          const pj = (k - dari) * d, tt = -len / 2 + dari * d + pj / 2;
          const edge = new THREE.Mesh(new THREE.BoxGeometry(pj, 0.16, 0.16), edgeMat);
          edge.position.set(mx + nx + c * tt, 0.09, mz + nz + s * tt);
          edge.rotation.y = -ang;
          edge.castShadow = true; edge.receiveShadow = true;
          jalan.add(edge);
          dari = -1;
        }
      }
    }
    for (const p of pts) {
      const j = new THREE.Mesh(new THREE.CylinderGeometry(W_PATH / 2, W_PATH / 2, 0.12, 16), pathMat);
      j.position.set(p.x, 0.06, p.z);
      j.receiveShadow = true;
      jalan.add(j);
    }
  }
  lebur(jalan, undefined, false);   // ratusan potongan jalan jadi dua mesh

  // gerbang masuk di awal setiap lane: cincin portal bercahaya + panah arah
  const gates = [], pilar = new THREE.Group(); group.add(pilar);
  const matPilar = new THREE.MeshStandardMaterial({ color: '#d8cfbb', roughness: 0.8 }), matAtap = new THREE.MeshStandardMaterial({ color: '#c46b3a', roughness: 0.7 });
  G.paths.forEach((P, li) => {
    const s = toW(P.pts[0][0], P.pts[0][1]);
    const n = toW(P.pts[1][0], P.pts[1][1]);
    const ang = Math.atan2(n.z - s.z, n.x - s.x);
    const g = new THREE.Group();
    g.position.set(s.x, 0, s.z);
    g.rotation.y = -ang;
    const gp = new THREE.Group(); gp.position.copy(g.position); gp.rotation.copy(g.rotation); pilar.add(gp);
    // pilar batu kiri-kanan
    for (const side of [-1, 1]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.4, 0.34), matPilar);
      pillar.position.set(0.1, 0.7, side * 0.9);
      pillar.castShadow = true;
      gp.add(pillar);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.4, 6), matAtap);
      cap.position.set(0.1, 1.6, side * 0.9);
      cap.castShadow = true;
      gp.add(cap);
    }
    const portal = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.07, 10, 40, Math.PI), new THREE.MeshBasicMaterial({ color: '#ff5a7a' }));
    portal.rotation.set(0, Math.PI / 2, 0);
    portal.position.set(0.1, 0.1, 0);
    g.add(portal);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.9, 32), new THREE.MeshBasicMaterial({ color: '#ff8fb0', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false }));
    glow.rotation.set(0, Math.PI / 2, 0);
    glow.position.set(0.1, 0.85, 0);
    g.add(glow);
    // panah berkedip menunjuk arah jalan
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 4), new THREE.MeshBasicMaterial({ color: '#ffe066' }));
    arrow.rotation.z = -Math.PI / 2;
    arrow.position.set(-0.7, 2.0, 0);
    g.add(arrow);
    group.add(g);
    gates.push({ g, arrow, glow, portal, li });
  });
  lebur(pilar, undefined, false);

  // panah berjalan di setiap jalur (memberi arah aliran monster)
  // Rebah di permukaan jalan: kuning terang dengan bingkai hitam, seperti rambu, supaya jelas di semua warna jalan.
  const chevGeo = chevronGeo();
  const chevMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false, side: THREE.DoubleSide });
  const chevrons = [];
  laneCurves.forEach((pts, li) => {
    const total = pts.reduce((acc, p, i) => (i ? acc + Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z) : 0), 0);
    // jarak antar panah dua kali lipat: jumlah panah dikurangi 50%
    const count = Math.max(1, Math.round(total / 3));
    // ruas yang sudah punya panah dari jalur lain dilewati, supaya panah tidak bertumpuk
    const tampil = ruasSendiri(pts, total, laneCurves.slice(0, li));
    const mesh = new THREE.InstancedMesh(chevGeo, chevMat, count);
    mesh.frustumCulled = false;
    group.add(mesh);
    chevrons.push({ mesh, tampil, pts, total, count, li });
  });

  // dekorasi: pohon, batu, bunga (menghindari jalur dan titik bangun)
  const trees = [], rocks = [], flowers = [], bushes = [];
  const onPath = (x, y) => G.distToPath(x, y) > 42 && G.spots.every(([sx, sy]) => Math.hypot(x - sx, y - sy) > 40);
  // pohon tidak tumbuh tepat di depan titik bangun, supaya tower dan skin-nya terlihat
  const menutupi = (x, y) => G.spots.some(([sx, sy]) => (Math.abs(x - sx) < 52 && y > sy - 10 && y < sy + 85) || (Math.abs(y - sy) < 50 && x > sx - 10 && x < sx + 75));
  let seed = levelSeed(level);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 1000; i++) {
    const px = rnd() * 960, py = rnd() * 640;
    if (!onPath(px, py)) continue;
    const w = toW(px, py);
    const r = rnd();
    const s = 0.5 + rnd() * 0.4;
    if (level.ground === 'snow' || level.ground === 'sand' || level.ground === 'rock') {
      if (r < 0.5) rocks.push({ x: w.x, z: w.z, s: s * 0.8 });
      else if (r < 0.85) flowers.push({ x: w.x, z: w.z });
      else if (!menutupi(px, py)) trees.push({ x: w.x, z: w.z, s: s * 0.8 });
    } else {
      if (r < 0.25) { if (!menutupi(px, py)) trees.push({ x: w.x, z: w.z, s }); }
      else if (r < 0.42) bushes.push({ x: w.x, z: w.z, s });
      else if (r < 0.6) rocks.push({ x: w.x, z: w.z, s: s * 0.7 });
      else flowers.push({ x: w.x, z: w.z });
    }
  }
  const pal = ['#ff7aa2', '#ffd34d', '#ffffff', '#b98cff', '#ff9a3c', '#7fd8ff'];
  addInstanced(group, new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6), new THREE.MeshToonMaterial({ color: '#7a4f2b' }), trees.map(t => ({ ...t, y: 0.35 * t.s, sc: t.s })), null, true);
  addInstanced(group, new THREE.ConeGeometry(0.6, 1.5, 8), new THREE.MeshToonMaterial({ color: '#ffffff' }), trees.map(t => ({ ...t, y: 1.2 * t.s, sc: t.s })), '#2f9a4a', true, true);
  addInstanced(group, new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshToonMaterial({ color: '#ffffff' }), bushes.map(t => ({ ...t, y: 0.3 * t.s, sc: t.s })), '#3fae5a', true, true);
  addInstanced(group, new THREE.DodecahedronGeometry(0.3, 0), new THREE.MeshToonMaterial({ color: '#ffffff' }), rocks.map(t => ({ ...t, y: 0.15 * t.s, sc: t.s })), '#9aa0a8', true, true, true);
  addInstanced(group, new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshToonMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 }), flowers.map(t => ({ ...t, y: 0.1, sc: 1 })), pal, false, true);

  // titik bangun: piringan bercahaya yang berdenyut
  const spots = [];
  const geoDisc = new THREE.CylinderGeometry(0.85, 0.9, 0.12, 28), geoRing = new THREE.TorusGeometry(0.82, 0.06, 8, 40), geoBeam = new THREE.CylinderGeometry(0.5, 0.85, 2.6, 24, 1, true), geoHit = new THREE.CylinderGeometry(0.9, 0.9, 0.4, 16), matHit = new THREE.MeshBasicMaterial();
  G.spots.forEach(([px, py], i) => {
    const w = toW(px, py);
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    const disc = new THREE.Mesh(geoDisc, new THREE.MeshToonMaterial({ color: '#f4efe0' }));
    disc.position.y = 0.06; disc.receiveShadow = true;
    g.add(disc);
    const ring = new THREE.Mesh(geoRing, new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.95 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.14;
    g.add(ring);
    const beam = new THREE.Mesh(geoBeam,
      new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 1.3;
    g.add(beam);
    const hit = new THREE.Mesh(geoHit, matHit);
    hit.visible = false;   // hanya untuk sentuhan, tidak digambar
    hit.position.y = 0.2;
    hit.userData.spot = i;
    g.add(hit);
    group.add(g);
    spots.push({ i, group: g, disc, ring, beam, hit, x: w.x, z: w.z });
  });

  return { group, spots, gates, chevrons, laneCurves };
}

// buang dunia lama dari memori kartu grafis
export function buangDunia(world) {
  world.group.parent && world.group.parent.remove(world.group);
  world.group.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
    if (o.isInstancedMesh) o.dispose();
  });
}

// animasi dunia: gerbang berdenyut, panah berjalan
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3();
export function animateWorld(world, t) {
  if (!world) return;
  for (const g of world.gates) {
    g.portal.material.color.setHSL(0.95 + Math.sin(t * 2) * 0.02, 0.9, 0.6);
    g.glow.material.opacity = 0.25 + 0.15 * Math.sin(t * 4 + g.li);
    g.arrow.position.x = -0.7 + Math.sin(t * 5 + g.li) * 0.15;
  }
  for (const c of world.chevrons) {
    const pts = c.pts;
    for (let k = 0; k < c.count; k++) {
      const u = ((k / c.count) + t * 0.09) % 1;
      const target = u * c.total;
      let acc = 0, px = pts[0].x, pz = pts[0].z, dx = 1, dz = 0;
      for (let i = 1; i < pts.length; i++) {
        const seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
        if (acc + seg >= target) {
          const f = (target - acc) / seg;
          px = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f;
          pz = pts[i - 1].z + (pts[i].z - pts[i - 1].z) * f;
          dx = (pts[i].x - pts[i - 1].x) / seg; dz = (pts[i].z - pts[i - 1].z) / seg;
          break;
        }
        acc += seg;
      }
      _q.setFromAxisAngle(_atas, Math.atan2(-dz, dx));
      _p.set(px, 0.14, pz);
      // mengecil di ujung jalur supaya tidak muncul dan hilang tiba-tiba
      _s.setScalar(Math.max(0.001, Math.min(1, u * c.total / 0.6, (1 - u) * c.total / 0.6, c.tampil[Math.min(c.tampil.length - 1, Math.round(target / 0.1))])));
      _m.compose(_p, _q, _s);
      c.mesh.setMatrixAt(k, _m);
    }
    c.mesh.instanceMatrix.needsUpdate = true;
  }
}

const _atas = new THREE.Vector3(0, 1, 0);
// panah siku rebah menghadap +x: lapisan bawah hitam (bingkai), lapisan atas kuning
function chevronGeo() {
  const siku = (t, w, l, y, col) => {   // t = tebal lengan, w = setengah lebar, l = maju ujung
    const s = [[l, 0], [l - w, w], [l - w - t, w], [l - t, 0], [l - w - t, -w], [l - w, -w]];
    const p = [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]].flat().map(i => s[i]);
    const c = new THREE.Color(col);
    return { pos: p.flatMap(([x, z]) => [x, y, z]), col: p.flatMap(() => [c.r, c.g, c.b]) };
  };
  const bawah = siku(0.5, 0.52, 0.45, 0, '#1a1208'), atas = siku(0.27, 0.42, 0.34, 0.012, '#ffe11a');
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...bawah.pos, ...atas.pos], 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute([...bawah.col, ...atas.col], 3));
  return g;
}
function jarakRuas(x, z, a, b) {
  const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
}
// ukuran panah (0..1) tiap 0,1 satuan sepanjang jalur: 0 di ruas yang sudah dipakai jalur lain
function ruasSendiri(pts, total, lain) {
  const n = Math.ceil(total / 0.1) + 1, pakai = [], out = [];
  let i = 1, awal = 0;
  for (let k = 0; k < n; k++) {
    const d = Math.min(total, k * 0.1);
    let seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
    while (d > awal + seg && i < pts.length - 1) { awal += seg; i++; seg = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z); }
    const f = (d - awal) / seg, x = pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f, z = pts[i - 1].z + (pts[i].z - pts[i - 1].z) * f;
    pakai.push(lain.some(q => q.slice(1).some((b, j) => jarakRuas(x, z, q[j], b) < 0.3)));
  }
  for (let k = 0; k < n; k++) {
    let s = 99;
    for (let j = Math.max(0, k - 14); j <= Math.min(n - 1, k + 14); j++) if (pakai[j]) s = Math.min(s, Math.abs(j - k) * 0.1);
    out.push(Math.max(0, Math.min(1, (s - 0.7) / 0.6)));
  }
  return out;
}

function levelSeed(level) { return (level.name.length * 7919 + level.paths.length * 31) % 2147483647 || 17; }

function addInstanced(parent, geo, mat, items, colorHex, shadowsOn, jitterColor = false, rot = false) {
  if (!items.length) return;
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const pal = Array.isArray(colorHex) ? colorHex : null;
  items.forEach((it, i) => {
    const s = it.sc !== undefined ? it.sc : 1;
    const yaw = (i * 2.399) % (Math.PI * 2);
    q.setFromEuler(new THREE.Euler(rot ? i * 0.7 : 0, yaw, 0));
    m4.compose(new THREE.Vector3(it.x, it.y, it.z), q, new THREE.Vector3(s, s * (0.9 + (i % 3) * 0.1), s));
    im.setMatrixAt(i, m4);
    if (pal) c.set(pal[i % pal.length]);
    else if (colorHex) c.set(colorHex);
    else c.set('#ffffff');
    if (jitterColor && !pal) c.offsetHSL(0, 0, ((i * 37) % 10) / 100 - 0.05);
    im.setColorAt(i, c);
  });
  im.instanceMatrix.needsUpdate = true;
  if (im.instanceColor) im.instanceColor.needsUpdate = true;
  im.castShadow = shadowsOn;
  im.receiveShadow = true;
  parent.add(im);
  return im;
}
