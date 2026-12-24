// Dunia 3D: lantai, jalur, dekorasi, dan titik bangun.
import { THREE } from './models.js';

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
  // bercak warna besar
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

// bayangan kecil untuk dekorasi
export function buildWorld(scene, level, G, shadowsOn = true) {
  const group = new THREE.Group();
  scene.add(group);
  const ground = GROUNDS[level.ground] || GROUNDS.grass;

  // lantai besar
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 28),
    new THREE.MeshStandardMaterial({ map: groundTexture(level.ground), roughness: 0.95, metalness: 0 })
  );
  plane.rotation.x = -Math.PI / 2;
  plane.receiveShadow = true;
  group.add(plane);

  // tepi lantai yang turun (tanah di sekeliling peta)
  const rim = new THREE.Mesh(new THREE.BoxGeometry(44, 1.4, 32), new THREE.MeshToonMaterial({ color: ground.alt }));
  rim.position.y = -0.72;
  rim.receiveShadow = true;
  group.add(rim);

  // jalur dengan tepi batu
  const pathCol = new THREE.Color(level.pc);
  const pathMat = new THREE.MeshStandardMaterial({ color: pathCol, roughness: 0.9 });
  const edgeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(level.pc).multiplyScalar(1.18), roughness: 0.8 });
  const W_PATH = 1.3;
  const pts = level.path.map(([x, y]) => toW(x, y));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const ang = Math.atan2(b.z - a.z, b.x - a.x);
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    const seg = new THREE.Mesh(new THREE.BoxGeometry(len + 0.02, 0.12, W_PATH), pathMat);
    seg.position.set(mx, 0.06, mz);
    seg.rotation.y = -ang;
    seg.receiveShadow = true; seg.castShadow = true;
    group.add(seg);
    // tepi batu di kiri dan kanan
    for (const side of [-1, 1]) {
      const off = W_PATH / 2 + 0.06;
      const nx = -Math.sin(ang) * off * side, nz = Math.cos(ang) * off * side;
      const edge = new THREE.Mesh(new THREE.BoxGeometry(len + 0.05, 0.16, 0.16), edgeMat);
      edge.position.set(mx + nx, 0.09, mz + nz);
      edge.rotation.y = -ang;
      edge.castShadow = true; edge.receiveShadow = true;
      group.add(edge);
    }
  }
  for (const p of pts) {
    const j = new THREE.Mesh(new THREE.CylinderGeometry(W_PATH / 2, W_PATH / 2, 0.12, 16), pathMat);
    j.position.set(p.x, 0.06, p.z);
    j.receiveShadow = true;
    group.add(j);
  }

  // dekorasi instanced: pohon, batu, bunga, semak
  const onPath = (x, y) => G.distToPath(x, y) > 42 && level.spots.every(([sx, sy]) => Math.hypot(x - sx, y - sy) > 36);
  const trees = [], rocks = [], flowers = [], bushes = [];
  let seed = levelSeed(level);
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 900; i++) {
    const px = rnd() * 960, py = rnd() * 640;
    if (!onPath(px, py)) continue;
    const w = toW(px, py);
    const r = rnd();
    const s = 0.5 + rnd() * 0.4;
    if (level.ground === 'snow' || level.ground === 'sand' || level.ground === 'rock') {
      if (r < 0.5) rocks.push({ x: w.x, z: w.z, s: s * 0.8 });
      else if (r < 0.85) flowers.push({ x: w.x, z: w.z });
      else trees.push({ x: w.x, z: w.z, s: s * 0.8 });
    } else {
      if (r < 0.25) trees.push({ x: w.x, z: w.z, s });
      else if (r < 0.42) bushes.push({ x: w.x, z: w.z, s });
      else if (r < 0.6) rocks.push({ x: w.x, z: w.z, s: s * 0.7 });
      else flowers.push({ x: w.x, z: w.z });
    }
  }
  const pal = ['#ff7aa2', '#ffd34d', '#ffffff', '#b98cff', '#ff9a3c', '#7fd8ff'];
  addInstanced(group, new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6), new THREE.MeshToonMaterial({ color: '#7a4f2b' }), trees.map(t => ({ ...t, y: 0.35 * t.s, sc: t.s })), null, shadowsOn);
  addInstanced(group, new THREE.ConeGeometry(0.6, 1.5, 8), new THREE.MeshToonMaterial({ color: '#ffffff' }), trees.map(t => ({ ...t, y: 1.2 * t.s, sc: t.s })), '#2f9a4a', shadowsOn, true);
  addInstanced(group, new THREE.SphereGeometry(0.4, 8, 6), new THREE.MeshToonMaterial({ color: '#ffffff' }), bushes.map(t => ({ ...t, y: 0.3 * t.s, sc: t.s })), '#3fae5a', shadowsOn, true);
  addInstanced(group, new THREE.DodecahedronGeometry(0.3, 0), new THREE.MeshToonMaterial({ color: '#ffffff' }), rocks.map(t => ({ ...t, y: 0.15 * t.s, sc: t.s })), '#9aa0a8', shadowsOn, true, true);
  addInstanced(group, new THREE.SphereGeometry(0.1, 6, 5), new THREE.MeshToonMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.2 }), flowers.map(t => ({ ...t, y: 0.1, sc: 1 })), pal, false, true);

  // titik bangun: piringan bercahaya yang berdenyut
  const spots = [];
  level.spots.forEach(([px, py], i) => {
    const w = toW(px, py);
    const g = new THREE.Group();
    g.position.set(w.x, 0, w.z);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.12, 28), new THREE.MeshToonMaterial({ color: '#f4efe0' }));
    disc.position.y = 0.06; disc.receiveShadow = true;
    g.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.06, 8, 40), new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.95 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.14;
    g.add(ring);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.85, 2.6, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffe066', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
    beam.position.y = 1.3;
    g.add(beam);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.4, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.y = 0.2;
    hit.userData.spot = i;
    g.add(hit);
    group.add(g);
    spots.push({ i, group: g, disc, ring, beam, hit, x: w.x, z: w.z });
  });

  return { group, spots, pathPts: pts };
}

function levelSeed(level) { return (level.name.length * 7919 + level.path.length * 31) % 2147483647 || 17; }

function addInstanced(parent, geo, mat, items, colorHex, shadowsOn, jitterColor = false, rot = false) {
  if (!items.length) return;
  const im = new THREE.InstancedMesh(geo, mat, items.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
  const pal = Array.isArray(colorHex) ? colorHex : null;
  items.forEach((it, i) => {
    const s = it.sc !== undefined ? it.sc : 1;
    const yaw = (i * 2.399) % (Math.PI * 2);
    q.setFromEuler(new THREE.Euler(rot ? i * 0.7 : 0, yaw, 0));
    m4.compose(new THREE.Vector3(it.x, it.y, it.z !== undefined ? it.z : it.z), q, new THREE.Vector3(s, s * (0.9 + (i % 3) * 0.1), s));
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
