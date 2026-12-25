// Efek visual: partikel, gelombang kejut, kilat, jejak tembakan, asap, serpihan konfeti.
import { THREE } from './models.js';

export function createFx(scene) {
  const pGeoBox = new THREE.BoxGeometry(0.09, 0.09, 0.09);
  const pGeoSph = new THREE.SphereGeometry(0.06, 6, 5);
  // semua partikel sejenis digambar dalam satu panggilan (penting untuk HP)
  const kolam = (geo, n, opt) => {
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#ffffff', ...opt }), n);
    im.frustumCulled = false; im.count = 0; im.maks = n;
    im.setColorAt(0, new THREE.Color('#ffffff'));
    scene.add(im);
    return im;
  };
  const imKotak = kolam(pGeoBox, 700), imBola = kolam(pGeoSph, 700), imAsap = kolam(pGeoSph, 300, { transparent: true, opacity: 0.5, depthWrite: false });
  const warna = new Map();
  const pCol = (c) => { if (!warna.has(c)) warna.set(c, new THREE.Color(c)); return warna.get(c); };
  const benda = (im, col) => { const o = new THREE.Object3D(); o.im = im; o.col = pCol(col); return o; };
  function tulis(im, daftar) {
    let n = 0;
    for (const p of daftar) {
      if (p.m.im !== im || n >= im.maks) continue;
      p.m.updateMatrix(); im.setMatrixAt(n, p.m.matrix); im.setColorAt(n, p.m.col); n++;
    }
    im.count = n; im.visible = n > 0;
    if (n) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
  }
  const parts = [];   // { m, v, life, max, g, spin, grow }
  const rings = [];   // { m, life, max, r0, r1 }
  const beams = [];   // { line, life, max }
  const puffs = [];   // asap

  const ringGeo = new THREE.RingGeometry(0.85, 1, 40);
  const ringMat = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });

  function burst(x, y, z, colors, n = 14, speed = 4, life = 0.7, size = 1, gravity = 9) {
    for (let i = 0; i < n; i++) {
      const cs = colors[(Math.random() * colors.length) | 0];
      const boxy = Math.random() < 0.5;
      const m = benda(boxy ? imKotak : imBola, cs);
      const s = size * (0.6 + Math.random() * 0.8);
      m.scale.setScalar(s);
      m.position.set(x, y, z);
      m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      const a = Math.random() * Math.PI * 2;
      const up = 0.4 + Math.random() * 0.9;
      const sp = speed * (0.45 + Math.random() * 0.75);
      parts.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, sp * up, Math.sin(a) * sp), life: life * (0.7 + Math.random() * 0.5), max: life, g: gravity, spin: (Math.random() - 0.5) * 12 });
    }
  }

  function ring(x, y, z, color, r1 = 2.2, life = 0.45, lift = 0) {
    const m = new THREE.Mesh(ringGeo, ringMat());
    m.material.color.set(color);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y + 0.05, z);
    m.scale.setScalar(0.2);
    scene.add(m);
    rings.push({ m, life, max: life, r1, lift });
  }

  function puff(x, y, z, n = 5, col = '#ffffff', size = 0.35) {
    for (let i = 0; i < n; i++) {
      const m = benda(imAsap, col);
      m.position.set(x + (Math.random() - 0.5) * 0.5, y + Math.random() * 0.3, z + (Math.random() - 0.5) * 0.5);
      const s0 = size * (0.6 + Math.random());
      puffs.push({ m, s0, v: new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.9 + Math.random() * 0.6, (Math.random() - 0.5) * 0.6), life: 0.9 + Math.random() * 0.5, max: 1.4 });
    }
  }

  // petir zig-zag dari titik ke titik
  function lightning(points, color = '#ffe85a', life = 0.22) {
    const pts = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const steps = 6;
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const jx = k === 0 || k === steps ? 0 : (Math.random() - 0.5) * 0.5;
        const jz = k === 0 || k === steps ? 0 : (Math.random() - 0.5) * 0.5;
        pts.push(new THREE.Vector3(a.x + (b.x - a.x) * t + jx, 1.4 + (Math.random() - 0.5) * 0.4, a.z + (b.z - a.z) * t + jz));
      }
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1 });
    const line = new THREE.Line(geo, mat);
    scene.add(line);
    beams.push({ line, life, max: life, kind: 'bolt' });
    // lapisan cahaya tebal
    const glow = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 }));
    scene.add(glow);
    beams.push({ line: glow, life, max: life, kind: 'bolt' });
  }

  function tracer(a, b, color = '#d58bff', life = 0.14) {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 1 }));
    scene.add(line);
    beams.push({ line, life, max: life, kind: 'tracer' });
  }

  function update(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      p.v.y -= p.g * dt;
      p.m.position.addScaledVector(p.v, dt);
      if (p.m.position.y < 0.05) { p.m.position.y = 0.05; p.v.y *= -0.35; p.v.x *= 0.6; p.v.z *= 0.6; }
      p.m.rotation.x += p.spin * dt;
      const k = Math.max(0, p.life / p.max);
      p.m.scale.multiplyScalar(0.98 + k * 0.01);
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life -= dt;
      if (r.life <= 0) { scene.remove(r.m); r.m.material.dispose(); rings.splice(i, 1); continue; }
      const k = 1 - r.life / r.max;
      r.m.scale.setScalar(0.2 + (r.r1 - 0.2) * (1 - Math.pow(1 - k, 3)));
      r.m.material.opacity = 0.9 * (1 - k);
      r.m.position.y += r.lift * dt;
    }
    for (let i = beams.length - 1; i >= 0; i--) {
      const b = beams[i];
      b.life -= dt;
      if (b.life <= 0) { scene.remove(b.line); b.line.geometry.dispose(); b.line.material.dispose(); beams.splice(i, 1); continue; }
      b.line.material.opacity = Math.max(0, b.life / b.max);
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i];
      p.life -= dt;
      if (p.life <= 0) { puffs.splice(i, 1); continue; }
      p.m.position.addScaledVector(p.v, dt);
      p.v.multiplyScalar(0.96);
      // mengembang lalu mengecil habis
      const k = Math.max(0, p.life / p.max);
      p.m.scale.setScalar(p.s0 * (1 + (1 - k) * 0.9) * Math.min(1, k * 2.5) + 0.001);
    }
    tulis(imKotak, parts); tulis(imBola, parts); tulis(imAsap, puffs);
  }

  return { burst, ring, puff, lightning, tracer, update, counts: () => ({ parts: parts.length, rings: rings.length, beams: beams.length }) };
}
