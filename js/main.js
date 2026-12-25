// Amajing Defender: penghubung semua modul (3D, logika, efek, suara, antarmuka).
import * as THREE from '../vendor/three.module.min.js';
import { TOWERS, TOWER_KEYS, LEVELS, TEMA, TANPA, LV_MAX, labelLevel, DIFF, ELEM, ENEMY, COMBO_INFO } from './data.js';
import { createGame } from './logic.js';
import { buildProjectile } from './models.js';
import { Pasukan } from './monster.js';
import { buildTower } from './menara.js';
import { buildWorld, buangDunia, toW, animateWorld } from './world.js';
import { createFx } from './fx.js';
import * as UI from './ui.js';
import * as AU from './audio.js';
import * as MU from './musik.js';
import { equipped, SKIN_CATALOG, getSkin, owned, buy, equip, coins, hasPortal } from './skins.js';
import * as SC from './scores.js';
import * as ST from './statistik.js';

/* =============================== renderer & scene =============================== */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false });
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, 1, 0.5, 300);
const hemi = new THREE.HemisphereLight('#e4f7ff', '#4f7a3c', 1.15);
scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0d4', 2.3);
sun.position.set(-9, 18, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 14, bottom: -14, near: 1, far: 70 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight('#9fd8ff', 0.7);
rim.position.set(12, 9, -10);
scene.add(rim);

const fx = createFx(scene);
const pasukan = new Pasukan(scene);   // semua monster digambar massal
let world = null;
const towerRoots = new Map();   // tower id -> rig
const enemyObjs = new Map();    // enemy id -> obj
const projObjs = new Map();     // proj id -> {m, d0, tx, ty, kind}
const dying = [];               // animasi mati
const shrinking = [];           // menara yang dijual

/* =============================== game =============================== */
let G = null;
const EVT = {
  level: () => onLevelLoaded(),
  build: ({ tower, cost }) => onBuild(tower, cost),
  upgrade: ({ tower }) => onUpgrade(tower),
  sell: ({ tower, value }) => onSell(tower, value),
  undo: ({ tower }) => onSell(tower, 0, true),
  fire: ({ tower, target, ang, stats }) => onFire(tower, target, ang, stats),
  impact: ({ x, y, tower, elem }) => onImpact(x, y, elem, tower),
  hit: ({ enemy, dmg, elem, combo }) => onHit(enemy, dmg, elem, combo),
  freeze: ({ enemy }) => onFreeze(enemy),
  kill: ({ enemy, reward }) => onKill(enemy, reward),
  leak: ({ enemy, pen }) => onLeak(enemy, pen),
  spawn: ({ enemy }) => onSpawn(enemy),
  chain: ({ pts }) => onChain(pts),
  boom: ({ x, y, r }) => onBoom(x, y, r),
  miss: () => {},
  sembuh: ({ enemy, r }) => { const w = worldOf(enemy.x, enemy.y); fx.ring(w.x, 0.08, w.z, '#7dffb8', r / 40, 0.6); },
  pecah: ({ enemy }) => { const w = worldOf(enemy.x, enemy.y); fx.burst(w.x, 0.9, w.z, ['#7fd0ff', '#ffffff'], 12, 4, 0.6, 0.8, 6); popAt(w.x, 1.9, w.z, 'Perisai pecah!', '#7fd0ff', true); },
  bangkit: ({ enemy }) => { const w = worldOf(enemy.x, enemy.y); fx.ring(w.x, 0.08, w.z, '#c9a0ff', 1.8, 0.5); popAt(w.x, 1.9, w.z, 'Bangkit lagi!', '#d9b8ff', true); },
  amuk: ({ enemy }) => { const w = worldOf(enemy.x, enemy.y); fx.ring(w.x, 0.08, w.z, '#ff4a3a', 3, 0.6); popAt(w.x, 3, w.z, 'MENGAMUK!', '#ff6a5a', true); shake = Math.max(shake, 0.3); },
  panggil: ({ enemy }) => { const w = worldOf(enemy.x, enemy.y); fx.ring(w.x, 0.08, w.z, '#ffd34d', 2.4, 0.5); },

  waveStart: ({ wave, boss }) => onWaveStart(wave, boss),
  waveEnd: ({ wave, bonus }) => onWaveEnd(wave, bonus),
  won: ({ idx, last }) => onWon(idx, last),
  over: () => onOver(),
  deny: ({ spot, why }) => onDeny(spot, why)
};
G = createGame(EVT);

/* =============================== kamera =============================== */
const camBase = new THREE.Vector3(0, 21, 15.5);
const camLook = new THREE.Vector3(0, 0, 0.6);
let zoomK = 1, zoomUser = 1, parX = 0, parZ = 0, parTX = 0, parTZ = 0;
let shake = 0, flyT = 1;
const flyFrom = new THREE.Vector3(0, 70, 58);
let orbit = 0;

// ukuran kanvas yang benar-benar tampil. Di HP, tinggi 100vh lebih besar dari innerHeight saat bilah alamat terlihat;
// kalau dicampur, titik sentuh bergeser dari gambarnya. Semua hitungan layar wajib memakai LAYAR.
const LAYAR = { x: 0, y: 0, w: 1, h: 1 };
function fitCamera() {
  const q = canvas.getBoundingClientRect();
  LAYAR.x = q.left; LAYAR.y = q.top; LAYAR.w = q.width || window.innerWidth; LAYAR.h = q.height || window.innerHeight;
  const aspect = LAYAR.w / LAYAR.h;
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  zoomK = Math.min(2.1, Math.max(1, 1.3 / aspect));
  hitungBingkai();
  renderer.setSize(LAYAR.w, LAYAR.h, false);
}
/* Layar tegak (HP): peta melebar tidak muat, jadi kamera melihat dari samping sehingga sisi panjang peta
   mengikuti tinggi layar, dan jaraknya dihitung supaya semua lingkaran terlihat di antara HUD atas dan tombol bawah. */
const RUMAH = { tegak: false, yaw: 0, h: 21, x: 0, z: 0 };
function hitungBingkai() {
  const tegak = LAYAR.w < LAYAR.h * 0.8, ganti = tegak !== RUMAH.tegak;
  Object.assign(RUMAH, { tegak, yaw: 0, h: 21, x: 0, z: 0 });
  CAM_H_MAX = 30;
  if (tegak && world) {
    const el = 1.08, kam = camera.clone(), v = new THREE.Vector3(), arah = new THREE.Vector3(Math.cos(el), Math.sin(el), 0);
    const atas = 1 - 2 * 66 / LAYAR.h, bawah = -1 + 2 * 50 / LAYAR.h;
    const xs = world.spots.map(s => s.x), zs = world.spots.map(s => s.z);
    let cx = (Math.min(...xs) + Math.max(...xs)) / 2; const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    let d = 20;
    for (; d < 80; d += 0.5) {
      let kiri = 9, kanan = -9, y0 = 9, y1 = -9;
      // dua putaran: geser pusat supaya jarak atas dan bawah seimbang, lalu ukur
      for (let i = 0; i < 3; i++) {
        kam.position.set(cx, 0.6, cz).addScaledVector(arah, d); kam.lookAt(cx, 0.6, cz); kam.updateMatrixWorld();
        kiri = 9; kanan = -9; y0 = 9; y1 = -9;
        for (const s of world.spots) for (const [dx, y, dz] of [[1.1, 0, 0], [-1.1, 0, 0], [0, 0, 1.1], [0, 0, -1.1], [0, 2, 0]]) {
          v.set(s.x + dx, y, s.z + dz).project(kam);
          kiri = Math.min(kiri, v.x); kanan = Math.max(kanan, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
        }
        if (i < 2) cx -= ((y0 + y1) / 2 - (atas + bawah) / 2) * d * Math.tan(camera.fov * Math.PI / 360) / Math.sin(el);
      }
      if (kiri > -0.98 && kanan < 0.98 && y1 - y0 <= atas - bawah) break;
    }
    Object.assign(RUMAH, { yaw: Math.PI / 2, h: 0.6 + Math.sin(el) * d, x: cx, z: cz });
    zoomK = Math.cos(el) * d / 14.9;
    CAM_H_MAX = RUMAH.h + 8;
  }
  if (ganti) resetCam();
}
window.addEventListener('resize', fitCamera);
if (window.ResizeObserver) new ResizeObserver(fitCamera).observe(canvas);

function updateCamera(dt) {
  if (phase === 'celebrate') {
    celebOrbit += dt * 0.32;
    const r = 15 + Math.sin(celebOrbit * 0.6) * 2;
    camera.position.set(Math.sin(celebOrbit) * r, 9.5 + Math.sin(celebOrbit * 0.5) * 1.2, Math.cos(celebOrbit) * r + 2);
    camera.lookAt(0, 1.1, 0);
    return;
  }
  // gerak halus: putar (yaw), tinggi kamera, dan geser titik pandang (pan)
  const ease = Math.min(1, dt * 9);
  camYaw += (camYawT - camYaw) * ease;
  camH += (camHT - camH) * ease;
  camTx += (camTxT - camTx) * ease;
  camTz += (camTzT - camTz) * ease;
  // jarak horizontal dari titik pandang ikut zoom; tinggi kamera diatur sendiri
  const D = 14.9 * zoomK * zoomUser;
  // batas bawah: tidak boleh lebih rendah dari puncak pohon (CAM_MIN_H), sehingga tanah tidak tertembus
  const H = Math.min(CAM_H_MAX, Math.max(CAM_MIN_H, camH));
  let pos = new THREE.Vector3(camTx + Math.sin(camYaw) * D * zoomJari, 0.6 + (H - 0.6) * zoomJari, camTz + Math.cos(camYaw) * D * zoomJari);
  if (pos.y < CAM_MIN_H) pos.y = CAM_MIN_H;
  camLook.set(camTx, 0.6, camTz);
  if (phase === 'menu') {
    orbit += dt * 0.12;
    pos = new THREE.Vector3(Math.sin(orbit) * 9, 17 + Math.sin(orbit * 0.7) * 1.2, Math.cos(orbit) * 9 + 8);
    camera.position.copy(pos);
    camera.lookAt(0, 0.6, 0.6);
    return;
  }
  if (flyT < 1) {
    flyT = Math.min(1, flyT + dt / 2.4);
    const e = 1 - Math.pow(1 - flyT, 3);
    pos = flyFrom.clone().lerp(pos, e);
  }
  parX += (parTX - parX) * Math.min(1, dt * 4);
  parZ += (parTZ - parZ) * Math.min(1, dt * 4);
  const sx = (Math.random() - 0.5) * shake * 0.6, sz = (Math.random() - 0.5) * shake * 0.6;
  shake = Math.max(0, shake - dt * 1.8);
  camera.position.set(pos.x + parX + sx, pos.y, pos.z + parZ + sz);
  camera.lookAt(camLook);
}

window.addEventListener('wheel', (e) => {
  zoomUser = Math.min(1.6, Math.max(0.4, zoomUser + e.deltaY * 0.0012));
}, { passive: true });
// rotasi kamera: geser layar, tombol Q/E, atau slider di HUD
let camYaw = 0, camYawT = 0;
// sudut atas-bawah: sekitar 55 derajat (default), 14 derajat (samping), 84 derajat (atas)
// tinggi kamera (satuan dunia): 21 = pandangan atas default, 2.6 = sejajar puncak pohon
let camH = 21, camHT = 21;
const CAM_MIN_H = 2.6;   // batas bawah: puncak pohon, tanah tidak tertembus
let CAM_H_MAX = 30;
// pusat pandang yang bisa digeser (pan), dibatasi di dalam peta
let camTx = 0, camTz = 0, camTxT = 0, camTzT = 0;
let zoomJari = 1;   // cubit dua jari: mendekat (<1) atau menjauh, sambil menggeser peta
const PAN_X = 11, PAN_Z = 7;
const camDrag = { down: false, moved: false, x: 0, y: 0, sx: 0, sy: 0 };
window.addEventListener('keydown', (e) => {
  if (document.getElementById('overlay').style.display === 'flex') return;
  if (e.key === 'q' || e.key === 'Q') camYawT -= 0.5;
  if (e.key === 'e' || e.key === 'E') camYawT += 0.5;
  if (e.key === 'r' || e.key === 'R') resetCam();
  if (e.key === 'w' || e.key === 'W' || e.key === 'ArrowUp') camHT = Math.min(CAM_H_MAX, camHT + 1.5);
  if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') camHT = Math.max(CAM_MIN_H, camHT - 1.5);
  if (e.key === 'f' || e.key === 'F') { camTxT = RUMAH.x; camTzT = RUMAH.z; }   // pusat ke tengah peta
});
// geser pusat pandang searah layar (seperti menggeser peta)
function geserPeta(dx, dy) {
  const s = 0.022 * zoomK * zoomUser * zoomJari * (RUMAH.tegak ? 1.6 : 1);
  const cs = Math.cos(camYaw), sn = Math.sin(camYaw);
  const rx = cs, rz = -sn;        // arah kanan layar di tanah
  const fx = -sn, fz = -cs;       // arah depan layar di tanah
  camTxT = Math.max(-PAN_X, Math.min(PAN_X, camTxT - rx * dx * s + fx * dy * s));
  camTzT = Math.max(-PAN_Z, Math.min(PAN_Z, camTzT - rz * dx * s + fz * dy * s));
}
const jari = new Map();
function cubit(e) {
  const ukur = () => { const [a, b] = [...jari.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  if (jari.size !== 2) { jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); return; }
  const a = ukur(); jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); const b = ukur();
  zoomJari = Math.max(0.35, Math.min(1.3, zoomJari * a.d / b.d));
  geserPeta(b.x - a.x, b.y - a.y);
  camDrag.moved = true;
}
canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') jari.set(e.pointerId, { x: e.clientX, y: e.clientY }); }, true);
for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => { jari.delete(e.pointerId); });
window.addEventListener('pointermove', (e) => {
  if (jari.has(e.pointerId)) cubit(e);
  if (!camDrag.down || jari.size > 1) return;
  const dx = e.clientX - camDrag.x;
  // jari selalu sedikit bergoyang saat mengetuk, jadi batas gesernya lebih longgar daripada tetikus
  if (Math.hypot(e.clientX - camDrag.sx, e.clientY - camDrag.sy) > (e.pointerType === 'touch' ? 14 : 5)) camDrag.moved = true;
  const dy = e.clientY - camDrag.y;
  if (camDrag.moved && camDrag.pan) {
    geserPeta(dx, dy);
  } else if (camDrag.moved) {
    // putar horizontal, dan naik-turun tinggi kamera (geser ke atas = kamera naik)
    camYawT -= dx * 0.008;
    camHT = Math.max(CAM_MIN_H, Math.min(CAM_H_MAX, camHT - dy * 0.12));
  }
  camDrag.x = e.clientX; camDrag.y = e.clientY;
});
window.addEventListener('pointerup', () => { camDrag.down = false; });
window.addEventListener('pointercancel', () => { camDrag.down = false; camDrag.moved = true; });
// klik kanan atau Shift+geser = geser pusat pandang; klik kanan tidak memunculkan menu browser
window.addEventListener('contextmenu', (e) => { if (e.target === canvas) e.preventDefault(); });
function resetCam() { camYawT = RUMAH.yaw; camHT = RUMAH.h; camTxT = RUMAH.x; camTzT = RUMAH.z; zoomUser = 1; zoomJari = 1; }

/* =============================== dunia & level =============================== */
let phase = 'menu';   // 'menu' | 'play' | 'paused' | 'over' | 'won' | 'gameWon'
const GROUND_TINT = {   // cahaya langit, pantulan tanah, warna latar
  grass: ['#e4f7ff', '#4f7a3c', '#bfe8ff'], forest: ['#d6f2e0', '#2f5a33', '#8fc9c0'], sand: ['#fff3d6', '#8a6a30', '#ffe2b0'], kota: ['#e8f1ff', '#5d6a62', '#b4d2f0'], rock: ['#e6ecf4', '#4f5a4c', '#c3d6ea'],
  pantai: ['#f2fbff', '#9a8a5a', '#8fe0f2'], industri: ['#f0e6da', '#4a4f58', '#d8b792'], snow: ['#ffffff', '#9fb8c8', '#dff0ff'], lava: ['#ffd9c4', '#6a2a1a', '#5a2420'], kastil: ['#ded2ff', '#3a3058', '#3a2f5c']
};

function buildLevelWorld(idx) {
  if (world) buangDunia(world);
  petaIdx = idx;
  const L = G.setup(idx) || G.level;
  world = buildWorld(scene, L, G);
  fitCamera();
  const tint = GROUND_TINT[L.ground] || GROUND_TINT.grass;
  hemi.color.set(tint[0]); hemi.groundColor.set(tint[1]);
  scene.background = new THREE.Color(tint[2]);
  scene.fog = new THREE.Fog(tint[2], 60, 140);
  for (const r of towerRoots.values()) scene.remove(r.root);
  towerRoots.clear();
  enemyObjs.clear();
  dying.length = 0;
  for (const s of shrinking) scene.remove(s.root);
  shrinking.length = 0;
  for (const p of projObjs.values()) scene.remove(p.m);
  projObjs.clear();
}

fitCamera();
let petaIdx = -1;
function onPreview(idx) {
  if (phase !== 'menu') return;
  if (world && petaIdx === idx && !towerRoots.size && !enemyObjs.size) return;   // peta yang sama tidak dibangun ulang
  buildLevelWorld(idx);
}

// skor saat level dimulai: mengulang level mengembalikan skor ke titik ini, jadi skor tidak bisa ditimbun
let skorAwal = 0, runId = Date.now(), durasi = 0, dicatat = true;
function ulangiLevel() { catatMain('berhenti'); UI.hideOverlay(); if (G.tanpa) { mulaiTanpa(); return; } G.campScore = skorAwal; G.loadLevel(G.levelIdx, G.diffKey); }
function mulaiTanpa() { UI.hideOverlay(); G.campScore = 0; runId = Date.now(); G.loadLevel(TANPA, 'normal'); }
// satu baris statistik per permainan; yang ditinggalkan sebelum gelombang pertama tidak dihitung
function catatMain(hasil) {
  if (dicatat || !G.waveNo) return;
  dicatat = true;
  const belanja = {}; for (const k in G.belanja) if (G.belanja[k] > 0) belanja[k] = G.belanja[k];
  ST.catat({ mode: G.tanpa ? 'tanpa' : 'level', level: G.levelIdx, diff: G.diffKey, hasil, wave: G.waveNo, detik: Math.round(durasi), belanja, dibangun: { ...G.dibangun }, t: Date.now() });
}
function onLevelLoaded() {
  phase = 'play';
  skorAwal = G.campScore || 0; durasi = 0; dicatat = false;
  UI.closeRadial(); UI.hideWaveInfo();
  for (const f of floaters) if (f.el) f.el.remove();
  floaters.length = 0;
  buildLevelWorld(G.levelIdx);
  flyT = 0;
  resetCam();
  UI.setHud(G);
  AU.play('click');
  UI.banner(G.tanpa ? 'Tanpa Batas' : G.level.name + ' ' + labelLevel(G.levelIdx), G.tanpa ? '#d9b8ff' : TEMA[G.level.tema].col);
  if (!G.tanpa) saveDiff();
}

/* =============================== interaksi =============================== */
const ray = new THREE.Raycaster();
const ptr = new THREE.Vector2();
let hoverSpot = null;

function pointerNDC(e) {
  ptr.x = ((e.clientX - LAYAR.x) / LAYAR.w) * 2 - 1;
  ptr.y = -((e.clientY - LAYAR.y) / LAYAR.h) * 2 + 1;
  ray.setFromCamera(ptr, camera);
}

function spotAt() {
  if (!world) return null;
  const hits = ray.intersectObjects(world.spots.map(s => s.hit), false);
  return hits.length ? hits[0].object.userData.spot : null;
}
// lingkaran terdekat dari titik ketuk, dihitung di layar: seluruh lingkaran (minimal selebar jari) bisa diketuk
function spotNear(cx, cy) {
  if (!world) return null;
  let best = null, bd = 1e9;
  const kn = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
  for (const s of world.spots) {
    const c = projectToScreen(s.x, 0.1, s.z);
    if (c.behind) continue;
    const t = projectToScreen(s.x + kn.x * 0.95, 0.1, s.z + kn.z * 0.95);
    const d = Math.hypot(c.x - cx, c.y - cy);
    if (d <= Math.max(26, Math.hypot(t.x - c.x, t.y - c.y) * 1.1) && d < bd) { bd = d; best = s.i; }
  }
  return best;
}
function towerAt() {
  const roots = [...towerRoots.values()].map(r => r.root);
  const hits = ray.intersectObjects(roots, true);
  if (!hits.length) return null;
  let o = hits[0].object;
  while (o && o.userData.towerId === undefined) o = o.parent;
  if (!o) return null;
  return G.towers.find(t => t.id === o.userData.towerId) || null;
}

canvas.addEventListener('pointermove', (e) => {
  if (phase === 'menu') return;
  pointerNDC(e);
  hoverSpot = world && !UI.isRadialOpen() ? spotAt() : null;
  if (hoverSpot !== null && G.towers.some(t => t.spot === hoverSpot)) hoverSpot = null;
  canvas.style.cursor = hoverSpot !== null || towerAt() ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  AU.unlock();
  if (jari.size > 1) { camDrag.moved = true; return; }
  camDrag.down = true; camDrag.moved = false; camDrag.pan = e.shiftKey || e.button === 2;
  camDrag.x = camDrag.sx = e.clientX; camDrag.y = camDrag.sy = e.clientY;
});
// pilih hanya jika bukan geseran (klik biasa)
canvas.addEventListener('pointerup', (e) => {
  if (camDrag.moved) return;
  if (phase === 'menu' || phase === 'over' || phase === 'won' || phase === 'gameWon' || phase === 'celebrate') return;
  pointerNDC(e);
  let t = towerAt(), s = null;
  if (!t) { s = spotAt(); if (s === null) s = spotNear(e.clientX, e.clientY); }
  if (s !== null) t = G.towers.find(tw => tw.spot === s) || null;
  if (t) { UI.closeRadial(); openUpgradeMenu(t); return; }
  if (s !== null) { UI.closeRadial(); openBuildMenu(s); return; }
  UI.closeRadial();
});

function spotScreen(i) {
  const s = world.spots[i];
  return () => {
    // titik di permukaan tanah, supaya menu bangun tidak melayang
    const v = new THREE.Vector3(s.x, 0.05, s.z).project(camera);
    return { x: LAYAR.x + (v.x + 1) / 2 * LAYAR.w, y: LAYAR.y + (-v.y + 1) / 2 * LAYAR.h };
  };
}
function towerScreen(t) {
  return () => {
    const v = new THREE.Vector3(toW(t.x, t.y).x, 2.4, toW(t.x, t.y).z).project(camera);
    return { x: LAYAR.x + (v.x + 1) / 2 * LAYAR.w, y: LAYAR.y + (-v.y + 1) / 2 * LAYAR.h };
  };
}

// ---------- area tembak: lingkaran yang menunjukkan jangkauan tower ----------
const rangeGroup = new THREE.Group();
rangeGroup.visible = false;
scene.add(rangeGroup);
const rRing = new THREE.Mesh(new THREE.RingGeometry(0.955, 1, 160), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
rRing.rotation.x = -Math.PI / 2;
const rDisc = new THREE.Mesh(new THREE.CircleGeometry(1, 120), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.14, depthWrite: false, side: THREE.DoubleSide }));
rDisc.rotation.x = -Math.PI / 2;
rDisc.position.y = -0.01;
rangeGroup.add(rDisc, rRing);
function showRange(wx, wz, rangePx, color = '#ffffff') {
  rangeGroup.visible = true;
  rangeGroup.position.set(wx, 0.16, wz);
  const R = rangePx / 40;             // 40 piksel logika = 1 satuan dunia
  rangeGroup.scale.set(R, 1, R);
  rRing.material.color.set(color);
  rDisc.material.color.set(color);
}
function hideRange() { rangeGroup.visible = false; }
let radialSpot = null, radialTower = null;
// menu ditutup = tidak ada lagi yang dipilih, supaya tombol X/U/angka tidak mengenai menara sebelumnya
UI.setCloseHook(() => { hideRange(); radialSpot = null; radialTower = null; });
function openBuildMenu(spot) {
  if (G.phase !== 'play' && G.phase !== 'paused') return;
  radialSpot = spot; radialTower = null;
  const items = TOWER_KEYS.map((k, i) => {
    const T = TOWERS[k];
    const cost = T.cost;
    return {
      label: T.name, cost, thumb: THUMBS[k] && THUMBS[k][0], color: T.color, key: String(i + 1),
      disabled: G.gold < cost, warn: G.gold < cost,
      isDisabled: () => G.gold < cost,
      tip: UI.towerTip(k, 0, G) + '<div class="tst" style="margin-top:4px">Biaya <b>' + cost + '</b> gold' + (G.gold < cost ? ' · <span style="color:#ff8a8a">kurang ' + (cost - Math.floor(G.gold)) + '</span>' : '') + '</div>',
      onClick: () => { if (G.build(k, spot)) UI.closeRadial(); },
      onEnter: () => { const s = world.spots[spot]; showRange(s.x, s.z, T.range, T.color); },
      onLeave: () => { const s = world.spots[spot]; showRange(s.x, s.z, 130, '#ffffff'); },
      onDeny: () => { AU.play('deny'); const s = world.spots[spot]; if (s) popAt(s.x, 1.6, s.z, 'Gold kurang', '#ff8a8a'); }
    };
  });
  const sp = world.spots[spot];
  showRange(sp.x, sp.z, 130, '#ffffff');
  UI.openRadial(spotScreen(spot), items, 'Pilih', true);
  AU.play('click');
}

function openUpgradeMenu(t) {
  radialTower = t; radialSpot = null;
  const T = TOWERS[t.type];
  const canUp = t.lvl < LV_MAX;
  const nextCost = canUp ? T.upg[t.lvl].cost : 0;
  const items = [
    {
      label: canUp ? 'Upgrade' : 'Maks', cost: canUp ? nextCost : undefined,
      thumb: THUMBS[t.type] && THUMBS[t.type][Math.min(LV_MAX, t.lvl + (canUp ? 1 : 0))],
      color: '#7fffd4', key: 'U', disabled: !canUp || G.gold < nextCost,
      isDisabled: () => t.lvl >= LV_MAX || G.gold < TOWERS[t.type].upg[t.lvl].cost,
      tip: canUp ? UI.towerTip(t.type, t.lvl + 1, G) + '<div class="tst">Biaya <b>' + nextCost + '</b> gold</div>' : '<div class="tst">Sudah level maksimum.</div>',
      onClick: () => { if (G.upgrade(t)) UI.closeRadial(); },
      onEnter: () => { if (canUp) { const w = worldOf(t.x, t.y); showRange(w.x, w.z, G.stats({ type: t.type, lvl: t.lvl + 1 }).range, T.color); } },
      onLeave: () => { const w = worldOf(t.x, t.y); showRange(w.x, w.z, G.stats(t).range, T.color); },
      onDeny: () => { AU.play('deny'); }
    },
    G.bisaBatal(t) ? {
      label: 'Batal', cost: '+' + T.cost, icon: '↩', color: '#ffe066', key: 'X',
      tip: '<div class="tst">Batalkan. Gold kembali penuh selama gelombang belum dimulai.</div>',
      onClick: () => { G.bisaBatal(t) ? G.undo() : G.sell(t); UI.closeRadial(); }
    } : {
      label: 'Jual', cost: '+' + G.sellValue(t), icon: '💰', color: '#ffe066', key: 'X',
      tip: '<div class="tst">Jual menara. Dapat <b>50%</b> dari harga beli (' + T.cost + ').</div>',
      onClick: () => { G.sell(t); UI.closeRadial(); }
    },
    {
      label: 'Info', icon: 'ℹ', color: '#7fd8ff',
      tip: UI.towerTip(t.type, t.lvl, G),
      onClick: (b) => UI.showTip(UI.towerTip(t.type, t.lvl, G), b)   // di HP: tetap terbuka setelah jari diangkat
    }
  ];
  const wt = worldOf(t.x, t.y);
  showRange(wt.x, wt.z, G.stats(t).range, T.color);
  UI.openRadial(towerScreen(t), items, T.name + ' · Lv ' + (t.lvl + 1) + (canUp ? '' : ' MAKS'), true);
  AU.play('click');
}

window.addEventListener('keydown', (e) => {
  if (e.target && e.target.tagName === 'SELECT') return;
  const k = e.key;
  if ($ov().style.display === 'flex') return;
  if (k === ' ') { e.preventDefault(); togglePause(); return; }
  if (k === 'Enter') { startWave(); return; }
  if (k === 'Escape') { UI.closeRadial(); return; }
  if (k === 'k' || k === 'K') { cycleSpeed(); return; }
  if (k === 'm' || k === 'M') { toggleMute(); return; }
  if (k === 'z' || k === 'Z') { G.undo(); return; }
  if (radialSpot !== null && /^[1-8]$/.test(k)) {
    const T = TOWER_KEYS[parseInt(k, 10) - 1];
    if (G.build(T, radialSpot)) UI.closeRadial();
    else { AU.play('deny'); }
  }
  if (radialTower && (k === 'u' || k === 'U')) { if (G.upgrade(radialTower)) UI.closeRadial(); }
  if (radialTower && (k === 'x' || k === 'X')) { if (G.bisaBatal(radialTower)) G.undo(); else G.sell(radialTower); UI.closeRadial(); }
});
function $ov() { return document.getElementById('overlay'); }

/* =============================== tombol HUD =============================== */
function startWave() {
  if (phase !== 'play') return;
  G.startWave();
  UI.setHud(G);
}
function togglePause() {
  if (phase === 'play') { phase = 'paused'; G.phase = 'paused'; }
  else if (phase === 'paused') { phase = 'play'; G.phase = 'play'; }
  UI.setHud(G);
}
function cycleSpeed() {
  G.speed = G.speed === 1 ? 2 : G.speed === 2 ? 3 : 1;
  UI.setHud(G);
}
function toggleMute() { AU.setMuted(!AU.isMuted()); UI.setSoundIcon(AU.isMuted()); }

// kontrol kamera dari layar
const camSl = document.getElementById('camSl');
camSl.addEventListener('input', () => { camYawT = parseFloat(camSl.value) * Math.PI / 180; });
const camPit = document.getElementById('camPit');
camPit.addEventListener('input', () => { camHT = CAM_MIN_H + (CAM_H_MAX - CAM_MIN_H) * parseFloat(camPit.value) / 100; });
document.getElementById('camL').onclick = () => { camYawT -= Math.PI / 6; };
document.getElementById('camR').onclick = () => { camYawT += Math.PI / 6; };
document.getElementById('camReset').onclick = () => resetCam();
function syncCamSlider() {
  let deg = Math.round(((camYawT * 180 / Math.PI) % 360 + 540) % 360 - 180);
  if (document.activeElement !== camSl) camSl.value = String(deg);
  const v = Math.round((camHT - CAM_MIN_H) / (CAM_H_MAX - CAM_MIN_H) * 100);
  if (document.activeElement !== camPit) camPit.value = String(Math.max(0, Math.min(100, v)));
}

// tombol yang baru diklik tidak menahan fokus: Spasi/Enter tetap jadi pintasan permainan
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('#hud button, #bottom button, #camPanel button'); if (b) b.blur(); });
// pindah aplikasi atau kunci layar: permainan otomatis jeda
document.addEventListener('visibilitychange', () => { if (document.hidden && phase === 'play' && G.waveActive) togglePause(); });
document.getElementById('btnStart').onclick = () => { AU.unlock(); startWave(); };
document.getElementById('btnPause').onclick = togglePause;
document.getElementById('btnSpeed').onclick = cycleSpeed;
document.getElementById('btnSound').onclick = toggleMute;
document.getElementById('btnMenu').onclick = () => {
  if (phase === 'play') { phase = 'paused'; G.phase = 'paused'; }
  UI.closeRadial();
  UI.overlay('Jeda', 'Permainan dijeda. Lanjutkan, ulangi level ini, atau kembali ke menu.', [
    { label: 'Lanjutkan', primary: true, fn: () => { UI.hideOverlay(); if (phase === 'paused') togglePause(); } },
    ...(G.tanpa && G.waveNo ? [{ label: 'Akhiri & simpan skor', fn: () => { G.phase = 'over'; onOver(); } }] : [{ label: 'Ulangi level', fn: ulangiLevel }]),
    ...(getComputedStyle(document.getElementById('camPanel')).display === 'none' ? [{ label: 'Kembalikan kamera', fn: () => { resetCam(); UI.hideOverlay(); if (phase === 'paused') togglePause(); } }] : []),
    tombolMusik(),
    { label: 'Menu awal', fn: () => showStartMenu() }
  ]);
};

/* =============================== event -> efek =============================== */
const PAL = {
  phys: ['#ffffff', '#ffd34d', '#e8e8f0'], fire: ['#ff7a33', '#ffd34d', '#ff4d2a'], ice: ['#bfeeff', '#7fd8ff', '#ffffff'],
  poison: ['#8dff4d', '#c6ff9a', '#5ad83a'], light: ['#ffe85a', '#ffffff', '#5ad8ff']
};
const SFX_FOR = { arrow: 'bow', rapid: 'gun', spread: 'shotgun', bomb: 'mortar', frost: 'frost', venom: 'slime', bolt: 'zap', sniper: 'sniper' };
const lastSfx = {};
function sfxThrottle(name, gap = 0.06) {
  const now = performance.now() / 1000;
  if (lastSfx[name] && now - lastSfx[name] < gap) return;
  lastSfx[name] = now;
  AU.play(name);
}
function worldOf(x, y) { return toW(x, y); }

function onBuild(t, cost) {
  const w = worldOf(t.x, t.y);
  const rig = buildTower(t.type, 0, equipped(t.type));
  rig.root.position.set(w.x, 0, w.z);
  rig.root.userData.towerId = t.id;
  rig.root.scale.setScalar(0.01);
  rig.popT = 0;
  scene.add(rig.root);
  towerRoots.set(t.id, rig);
  const c = TOWERS[t.type].color;
  fx.burst(w.x, 0.5, w.z, [c, '#ffffff', '#ffe066'], 16, 4, 0.7, 1, 9);
  fx.ring(w.x, 0.05, w.z, '#ffffff', 2.2, 0.5);
  fx.puff(w.x, 0.1, w.z, 6, '#f5efe0', 0.35);
  AU.play('build');
  placeTowerPopup(t, '-' + cost, '#ffe066');
  UI.setHud(G);
}
function placeTowerPopup(t, text, color) {
  const w = worldOf(t.x, t.y);
  popAt(w.x, 2.0, w.z, text, color, true);
}
function popAt(x, y, z, text, color = '#fff', big = false) {
  const d = { x, y, z, text, color, big, t: 0 };
  if (!big && floaters.length > 40) return d;   // terlalu ramai: angka kerusakan kecil dilewati
  floaters.push(d);
  return d;
}
const floaters = [];
function projectToScreen(x, y, z) {
  const v = new THREE.Vector3(x, y, z).project(camera);
  return { x: LAYAR.x + (v.x + 1) / 2 * LAYAR.w, y: LAYAR.y + (-v.y + 1) / 2 * LAYAR.h, behind: v.z > 1 };
}
function updateFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.t += dt;
    if (f.t > 1.0) { if (f.el) f.el.remove(); floaters.splice(i, 1); continue; }
    if (!f.el) {
      const el = document.createElement('div');
      el.className = 'pop' + (f.big ? ' big' : '');
      el.textContent = f.text;
      el.style.color = f.color;
      document.getElementById('popups').appendChild(el);
      f.el = el;
    }
    const p = projectToScreen(f.x, f.y + f.t * 0.9, f.z);
    f.el.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px)';
  }
}

function onUpgrade(t) {
  const old = towerRoots.get(t.id);
  const w = worldOf(t.x, t.y);
  if (old) scene.remove(old.root);
  const rig = buildTower(t.type, t.lvl, equipped(t.type));
  rig.root.position.set(w.x, 0, w.z);
  rig.root.userData.towerId = t.id;
  rig.root.rotation.y = old ? old.root.rotation.y : 0;
  rig.yaw = old ? old.yaw : 0;
  rig.root.scale.setScalar(0.01);
  rig.popT = 0;
  scene.add(rig.root);
  towerRoots.set(t.id, rig);
  const c = TOWERS[t.type].color;
  fx.burst(w.x, 1.2, w.z, [c, '#ffe066', '#ffffff'], 26, 5, 0.9, 1.1, 6);
  fx.ring(w.x, 0.05, w.z, '#ffe066', 3.2, 0.6);
  fx.ring(w.x, 0.05, w.z, c, 2.0, 0.45);
  AU.play('upgrade');
  popAt(w.x, 2.2, w.z, 'LV ' + (t.lvl + 1) + '!', '#7fffd4', true);
  UI.setHud(G);
}

function onSell(t, value, undo) {
  const r = towerRoots.get(t.id);
  if (r) { shrinking.push({ root: r.root, t: 0, s: towerScale(t.type) }); towerRoots.delete(t.id); }
  const w = worldOf(t.x, t.y);
  fx.burst(w.x, 0.6, w.z, ['#ffe066', '#ffffff'], 14, 4, 0.6, 0.9, 8);
  if (undo) { AU.play('undo'); popAt(w.x, 1.8, w.z, 'Dibatalkan', '#cfe6d6'); }
  else { AU.play('sell'); popAt(w.x, 1.8, w.z, '+' + value, '#ffe066', true); }
  UI.setHud(G);
}

function onFire(t, target, ang, s) {
  const r = towerRoots.get(t.id);
  if (r) r.fire();
  const type = t.type;
  sfxThrottle(SFX_FOR[type] || 'click', 0.04);
  const w = worldOf(t.x, t.y);
  const mx = w.x + Math.cos(ang) * 0.8, mz = w.z + Math.sin(ang) * 0.8;
  fx.burst(mx, 1.3, mz, [TOWERS[type].accent || '#ffffff', '#ffffff'], 4, 2, 0.25, 0.6, 2);
  if (type === 'sniper') {
    const tw = worldOf(target.x, target.y);
    const ml = new THREE.Vector3(w.x, 1.2, w.z);
    if (r && r.muzzle) r.muzzle.getWorldPosition(ml);
    fx.tracer(ml, new THREE.Vector3(tw.x, 1.2, tw.z), TOWERS[type].accent);
  }
}

function onImpact(x, y, elem, tower) {
  const w = worldOf(x, y);
  fx.burst(w.x, 0.8, w.z, PAL[elem] || PAL.phys, 6, 3, 0.4, 0.8, 8);
}

function onHit(e, dmg, elem, combo) {
  const o = enemyObjs.get(e.id);
  if (o) { o.flash = 1; o.sq = 1; }
  sfxThrottle('hit', 0.05);
  const w = worldOf(e.x, e.y);
  if (combo) {
    popAt(w.x, 1.5, w.z, combo + '!', ELEM[elem].col, G.enemies.length < 30);
  } else {
    popAt(w.x + (Math.random() - 0.5) * 0.4, 1.4, w.z, String(Math.round(dmg)), elem === 'phys' ? '#ffffff' : ELEM[elem].col, false);
  }
}

function onFreeze(e) {
  const w = worldOf(e.x, e.y);
  fx.burst(w.x, 0.8, w.z, PAL.ice, 14, 3, 0.6, 0.9, 4);
  AU.play('freeze');
}

function onKill(e, reward) {
  const o = enemyObjs.get(e.id);
  const w = worldOf(e.x, e.y);
  if (o) {
    enemyObjs.delete(e.id);
    dying.push({ o, t: 0, x: w.x, z: w.z });
  }
  const E = ENEMY[e.kind], col = E.col;
  fx.burst(w.x, 0.9, w.z, [col, '#ffd34d', '#ffffff', '#ff9ad5', '#7fffd4'], E.bos ? 60 : G.enemies.length > 25 ? 11 : 24, 5.5, 0.9, 1, 9);
  fx.ring(w.x, 0.05, w.z, col, 2.6, 0.45);
  fx.puff(w.x, 0.8, w.z, 4, '#ffffff', 0.4);
  sfxThrottle(Math.random() < 0.6 ? 'balloon' : 'bubblePop', 0.07);
  if (E.bos) { shake = 0.6; fx.ring(w.x, 0.06, w.z, '#ffe066', 5, 0.8); AU.play('firework'); popAt(w.x, 3.4, w.z, E.nama + ' tumbang!', '#ffe066', true); }
  popAt(w.x, 2.0, w.z, '+' + reward, '#ffe066', true);
  UI.setHud(G);
}

function onLeak(e, pen) {
  enemyObjs.delete(e.id);
  shake = 0.5;
  AU.play('leak');
  const x = worldOf(e.x, e.y);
  popAt(x.x, 2, x.z, '-' + pen + ' nyawa', '#ff6b7a', true);
  UI.flashLives();
  UI.setHud(G);
}

function onSpawn(e) {
  const E = ENEMY[e.kind];
  // berjalan dua baris (kiri dan kanan jalan), jadi gerombolan terlihat ramai tapi tidak saling menembus
  enemyObjs.set(e.id, { kind: e.kind, bos: !!E.bos, uk: E.size * (E.bos ? 1 : 0.94 + Math.random() * 0.12), geser: E.bos ? 0 : (e.id % 2 ? 1 : -1) * (0.17 + Math.random() * 0.2), gx: 0, gz: 0,
    x: 0, y: 0, z: 0, yaw: Math.atan2(e.dirX, e.dirY), sx: 0.01, sy: 0.01, sq: 0, walk: Math.random() * 6, fase: Math.random() * 6, flash: 0, frac: 1, sh: 0, bar: false, barY: 0, beku: false, racun: false, spawnT: 0 });
}

function onChain(pts) {
  const v = pts.map(p => { const w = worldOf(p.x, p.y); return new THREE.Vector3(w.x, 1.0, w.z); });
  fx.lightning(v, '#ffe85a', 0.22);
  AU.play('zap');
}

function onBoom(x, y, r) {
  const w = worldOf(x, y);
  fx.ring(w.x, 0.05, w.z, '#ffb020', r / 30, 0.5);
  fx.burst(w.x, 0.6, w.z, ['#ff7a33', '#ffd34d', '#ff4d2a', '#2a2a30'], 22, 5, 0.8, 1.2, 7);
  fx.puff(w.x, 0.5, w.z, 6, '#3a3a40', 0.5);
  shake = Math.max(shake, 0.25);
  sfxThrottle('boom', 0.08);
}

function onWaveStart(wave, boss) {
  AU.play('wave');
  if (boss) setTimeout(() => AU.play('boss'), 350);
  const n = {};
  for (const q of G.spawnQ) n[q.kind] = (n[q.kind] || 0) + 1;
  // tanpa batas: teks besar hanya di awal dan saat boss, supaya layar tidak tertutup terus
  if (G.tanpa && wave > 1 && !boss) UI.banner('Gelombang ' + wave, '#ffe066');
  else UI.waveInfo(wave, G.totalWaves, G.spawnQ.length, Object.keys(ENEMY).filter(k => n[k] && !ENEMY[k].bos).map(k => ({ n: n[k], nama: ENEMY[k].nama, sifat: ENEMY[k].sifat, col: ENEMY[k].col })), Object.keys(n).filter(k => ENEMY[k].bos).map(k => ENEMY[k].nama).join(' & '));
  UI.setHud(G);
}
function onWaveEnd(wave, bonus) {
  AU.play('coin');
  if (!G.tanpa) UI.banner('Gelombang bersih!', '#7fffd4');
  popAt(0, 2.4, 0, '+' + bonus + ' bonus', '#ffe066', true);
  UI.setHud(G);
}

// Kemenangan: 3.8-5.5 detik perayaan dulu (kamera berputar, kembang api, konfeti, tower melompat)
function onWon(idx, last) {
  catatMain('menang');
  celeb = { t: 0, max: last ? 5.5 : 3.8, idx, last, nextFw: 0, nextConf: 0, sfxT: 0 };
  phase = 'celebrate';
  UI.closeRadial();
  AU.play('victory');
  UI.banner(last ? 'SELESAI SEMUA!' : 'MENANG!', '#ffe066');
  $hudOff(true);
}
let celeb = null;
let celebOrbit = 0;
// posisi moncong tiap tower: jarak ke depan (d) dan tinggi (h), dalam satuan dunia sebelum skala
const MUZZLE = {
  arrow: { d: 0.7, h: 1.25 }, rapid: { d: 1.05, h: 1.2 }, spread: { d: 1.1, h: 1.15 },
  bomb: { d: 0.9, h: 1.9 }, frost: { d: 0.6, h: 1.9 }, venom: { d: 0.5, h: 1.3 },
  bolt: { d: 0.4, h: 2.2 }, sniper: { d: 1.5, h: 2.1 }, default: { d: 0.6, h: 1.2 }
};
const TOWER_SCALE = 1.1;    // ukuran tower di peta
const TYPE_SCALE = { bomb: 0.7, sniper: 0.95 };   // meriam dibuat lebih kecil agar tidak mendominasi
function towerScale(type) { return TOWER_SCALE * (TYPE_SCALE[type] || 1); }
function $hudOff(off) {
  document.body.classList.toggle('bermain', !off);
  document.getElementById('hud').style.display = off ? 'none' : 'flex';
  document.getElementById('bottom').style.display = off ? 'none' : 'flex';
}
const FW_COLS = [['#ffe066', '#ffffff', '#ffb020'], ['#7fffd4', '#ffffff', '#4fc3f7'], ['#ff7ab0', '#ffe066', '#ffffff'], ['#b98cff', '#7fd8ff', '#ffffff']];
function updateCelebrate(dt) {
  celeb.t += dt;
  celeb.nextFw -= dt;
  celeb.nextConf -= dt;
  celeb.sfxT -= dt;
  if (celeb.nextFw <= 0) {
    celeb.nextFw = 0.22 + Math.random() * 0.35;
    const x = (Math.random() - 0.5) * 18, z = (Math.random() - 0.5) * 11, y = 4.2 + Math.random() * 2.2;
    const cols = FW_COLS[(Math.random() * FW_COLS.length) | 0];
    fx.burst(x, y, z, cols, 44, 6.5, 1.3, 1.5, 4.5);
    fx.ring(x, y, z, cols[0], 4.5, 0.7);
    fx.burst(x, y, z, [cols[1]], 10, 2, 0.5, 0.8, 1);
    if (celeb.sfxT <= 0) { celeb.sfxT = 0.45; AU.play('firework'); }
  }
  if (celeb.nextConf <= 0) {
    celeb.nextConf = 0.05;
    for (let i = 0; i < 3; i++) {
      const cols = FW_COLS[(Math.random() * FW_COLS.length) | 0];
      fx.burst((Math.random() - 0.5) * 22, 10, (Math.random() - 0.5) * 14, cols, 1, 0.8, 2.8, 1.1, 2.2);
    }
  }
  if (celeb.t >= celeb.max) {
    const c = celeb;
    celeb = null;
    phase = 'won';
    finishWin(c.idx, c.last);
  }
}

function finishWin(idx, last) {
  phase = last ? 'gameWon' : 'won';
  const p = loadProgress(), penuh = G.level.lives + DIFF[G.diffKey].lives, s = G.lives >= penuh * 0.9 ? 3 : G.lives >= penuh * 0.5 ? 2 : 1;
  const duniaBaru = idx % 10 === 4 && idx < 90 && !terbuka(p, idx + 6);
  p.bintang[idx] = Math.max(p.bintang[idx] || 0, s);
  p.akhir = Math.min(LEVELS.length - 1, idx + 1);
  saveProgress(p);
  const n = Object.keys(p.bintang).length;
  if (window.amajing) amajing.skor(n, 'Selesai ' + n + ' level');
  const x = document.createElement('div');
  x.className = 'scoreBox';
  x.innerHTML = '<div class="bintang">' + [1, 2, 3].map(i => '<i class="' + (i <= s ? 'ada' : '') + '" style="animation-delay:' + i * 0.18 + 's">★</i>').join('') + '</div><div class="sub">' + (s === 3 ? 'Sempurna!' : 'Sisa nyawa ' + Math.max(0, G.lives) + ' dari ' + penuh + '. Jaga minimal ' + Math.ceil(penuh * 0.9) + ' untuk 3 bintang.') + '</div>' + (duniaBaru ? '<div class="baru">Dunia baru terbuka: ' + TEMA[Math.floor(idx / 10) + 1].ikon + ' ' + TEMA[Math.floor(idx / 10) + 1].nama + '!</div>' : '');
  if (last) UI.overlay('Tamat!', 'Semua dunia sudah kamu taklukkan. Sekarang coba mode Tanpa Batas!', [{ label: '♾️ Tanpa Batas', primary: true, fn: mulaiTanpa }, { label: 'Menu', fn: showStartMenu }], x);
  else UI.overlay(G.level.name + ' ' + labelLevel(idx) + ' selesai', '', [
    { label: 'Lanjut ke ' + labelLevel(idx + 1), primary: true, fn: () => { UI.hideOverlay(); G.loadLevel(idx + 1, G.diffKey); } },
    ...(s < 3 ? [{ label: 'Ulangi', fn: ulangiLevel }] : []),
    { label: 'Menu', fn: showStartMenu }
  ], x);
  UI.setHud(G);
}
const jam = (d) => Math.floor(d / 60) + ' menit ' + String(Math.round(d % 60)).padStart(2, '0') + ' detik';
function onOver() {
  phase = 'over';
  catatMain('kalah');
  UI.closeRadial(); UI.hideWaveInfo();
  AU.play('lose');
  if (G.tanpa) UI.overlay('Gelombang ' + G.waveNo, 'Bertahan ' + jam(durasi) + ' dan mengalahkan ' + G.kalahkan + ' monster.', [
    { label: 'Main lagi', primary: true, fn: mulaiTanpa },
    { label: 'Menu', fn: showStartMenu }
  ], scoreBlock());
  else UI.overlay('Kalah', 'Kamu bertahan sampai gelombang ' + G.waveNo + ' dari ' + G.totalWaves + '. Coba susunan menara yang berbeda.', [
    { label: 'Ulangi level', primary: true, fn: ulangiLevel },
    { label: 'Menu', fn: showStartMenu }
  ]);
  UI.setHud(G);
}
function onDeny(spot, why) {
  AU.play('deny');
  if (spot !== undefined && spot !== null && world) {
    const s = world.spots[spot];
    if (s) popAt(s.x, 1.6, s.z, why === 'gold' ? 'Gold kurang' : 'Tidak bisa', '#ff8a8a', false);
  }
}

/* =============================== toko skin & papan skor =============================== */
const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function openShop() {
  const box = document.createElement('div');
  box.className = 'shop';
  const head = document.createElement('div');
  head.className = 'shopHead';
  const confirmEl = document.createElement('div');
  confirmEl.className = 'confirm';
  confirmEl.style.display = 'none';
  const body = document.createElement('div');
  body.className = 'shopBody';
  box.appendChild(head);
  box.appendChild(confirmEl);
  box.appendChild(body);
  // konfirmasi pembelian: gambar besar di samping (laptop) atau di atas (HP)
  const showConfirm = (k, s, render) => {
    const T = TOWERS[k];
    const have = coins();
    const can = have >= s.price;
    confirmEl.style.display = 'flex';
    confirmEl.innerHTML = '<div class="cBig" id="cBigBox"></div>'
      + '<div class="cInfo"><div class="cTitle">' + esc(T.name) + ' · ' + esc(s.name) + '</div>'
      + '<div class="cDesc"><b>' + esc(s.name) + '</b>. ' + esc(s.desc || '') + ' Setelah dibeli, skin langsung dipakai.</div>'
      + '<div class="cPrice">Harga <b>' + s.price + ' 🪙</b> · Koinmu <b>' + have + ' 🪙</b></div>'
      + (can ? '' : '<div class="cWarn">Koin kamu kurang ' + (s.price - have) + ' 🪙</div>')
      + '<div class="cQ">Apakah kamu yakin ingin membeli skin ini?</div>'
      + '<div class="cBtns"><button class="pri2" id="cBuy"' + (can ? '' : ' disabled') + '>Ya, beli</button><button id="cNo">Batal</button></div></div>';
    confirmEl.querySelector('#cBigBox').appendChild(spinPreview(k, s.id));
    confirmEl.querySelector('#cNo').onclick = () => { confirmEl.style.display = 'none'; AU.play('click'); };
    const buyBtn = confirmEl.querySelector('#cBuy');
    if (buyBtn) buyBtn.onclick = () => {
      if (buy(k, s.id)) { equip(k, s.id); refreshThumbs(); AU.play('coin'); confirmEl.style.display = 'none'; render(); }
      else { AU.play('deny'); }
    };
  };
  const render = () => {
    head.innerHTML = '<b>Koin kamu: <span class="coinNum">' + coins() + '</span> 🪙</b>' + (hasPortal() ? '' : ' <span class="sub">(koin lokal, belum terhubung portal)</span>');
    body.innerHTML = '';
    for (const k of TOWER_KEYS) {
      const T = TOWERS[k];
      const row = document.createElement('div');
      row.className = 'shopRow';
      row.innerHTML = '<div class="shopName" style="color:' + T.color + '">' + esc(T.name) + '</div>';
      const cards = document.createElement('div');
      cards.className = 'cards';
      for (const s of SKIN_CATALOG[k]) {
        const own = owned(k, s.id);
        const eq = equipped(k) === s.id;
        const card = document.createElement('button');
        card.className = 'card' + (eq ? ' eq' : '');
        card.innerHTML = '<img src="' + (pvCache[k + '|1|' + s.id] || KOSONG) + '" alt=""><div class="cn">' + esc(s.name) + '</div><div class="cp">'
          + (own ? (eq ? 'Dipakai' : 'Dimiliki') : s.price + ' 🪙') + '</div>';
        card.onclick = () => {
          if (own) { equip(k, s.id); refreshThumbs(); AU.play('click'); confirmEl.style.display = 'none'; render(); return; }
          AU.play('click');
          showConfirm(k, s, render);
        };
        fotoNanti(card.firstChild, k, s.id);
        cards.appendChild(card);
      }
      row.appendChild(cards);
      body.appendChild(row);
    }
  };
  UI.overlay('Toko Skin', 'Skin mengubah tampilan semua tower sejenis. Beli dengan koin portal, lalu skin langsung dipakai.', [
    { label: 'Kembali', primary: true, fn: showStartMenu }
  ], box);
  render();
}

// cara main: kontrol, sifat monster, dan kombinasi elemen
function openHelp() {
  const box = document.createElement('div');
  box.className = 'bantuan';
  const hp = matchMedia('(pointer: coarse)').matches;
  const res = (E) => Object.keys(E.res).map(k => (E.res[k] > 1 ? 'lemah ' : 'tahan ') + '<b style="color:' + ELEM[k].col + '">' + ELEM[k].name + '</b>').join(', ') || 'tidak punya kelemahan khusus';
  box.innerHTML = '<h3>Dasar</h3><ul><li>Ketuk lingkaran kosong untuk membangun, ketuk menara untuk upgrade atau jual.</li>'
    + '<li>' + (hp ? 'Tahan jari di gambar menara' : 'Arahkan kursor ke gambar menara') + ' untuk melihat kekuatannya.</li>'
    + '<li>' + (hp ? 'Cubit dua jari untuk memperbesar dan menggeser peta. Geser satu jari untuk memutar.' : 'Geser untuk memutar, roda tetikus untuk memperbesar, Shift + geser untuk memindahkan peta.') + '</li>'
    + '<li>Menara yang baru dibangun bisa dibatalkan dengan gold kembali penuh, selama gelombang belum dimulai.</li><li>Tiap menara bisa di-upgrade sampai level 5.</li><li>Dunia berikutnya terbuka setelah kamu menyelesaikan peta 5.</li></ul>'
    + '<h3>Tanpa Batas</h3><ul><li>Monster datang terus dan makin kuat. Raja muncul tiap 5 gelombang. Skornya masuk papan 5 teratas.</li></ul>'
    + '<h3>Monster</h3><ul>' + Object.values(ENEMY).filter(E => !E.anak).map(E => '<li><b style="color:' + E.col + '">' + E.nama + '</b> (' + E.sifat + '): ' + res(E) + (E.lives > 1 ? ', mengurangi ' + E.lives + ' nyawa' : '') + '.</li>').join('') + '</ul>'
    + '<h3>Kombinasi elemen</h3><ul>' + COMBO_INFO.map(c => '<li>' + esc(c) + '</li>').join('') + '</ul>';
  UI.overlay('Cara Main', '', [{ label: 'Kembali', primary: true, fn: showStartMenu }], box);
}

async function openBoard() {
  const box = document.createElement('div');
  box.className = 'board';
  box.innerHTML = '<div class="sub">Memuat papan skor…</div>';
  UI.overlay('5 Teratas', SC.SCORE_URL ? 'Mode Tanpa Batas, semua pemain.' : 'Mode Tanpa Batas, skor di perangkat ini.', [
    { label: '♾️ Main Tanpa Batas', primary: true, fn: mulaiTanpa },
    { label: '📊 Statistik', fn: openStat },
    { label: 'Kembali', fn: showStartMenu }
  ], box);
  box.innerHTML = boardHtml(await SC.top(5));
}
function boardHtml(list, run) {
  if (!list || !list.length) return '<div class="sub">Belum ada skor. Jadilah yang pertama!</div>';
  return '<ol class="boardList">' + list.map((x, i) => '<li' + (run && String(x.run) === String(run) ? ' class="aku"' : '') + '><i>' + (['🥇', '🥈', '🥉'][i] || i + 1) + '</i><b>' + esc(x.name) + '</b><span>' + Math.round(+x.score || 0).toLocaleString('id-ID')
    + '</span><small>Gel. ' + Math.round(+x.wave || 0) + '</small></li>').join('') + '</ol>';
}

// kotak skor di akhir mode Tanpa Batas: nama, simpan, dan 5 teratas
function scoreBlock() {
  const wrap = document.createElement('div');
  wrap.className = 'scoreBox';
  const sc = Math.round(G.campScore || 0), data = { score: sc, wave: G.waveNo, detik: Math.round(durasi), run: runId };
  let saved = '';
  try { saved = localStorage.getItem('td_name') || ''; } catch (e) { saved = ''; }
  wrap.innerHTML = '<div class="bigScore">' + sc.toLocaleString('id-ID') + '<small> poin</small></div>'
    + '<input class="scName" maxlength="16" placeholder="Nama kamu" value="' + esc(saved) + '">'
    + '<button class="pri2">Simpan ke papan skor</button><div class="sub scMsg"></div><div class="scList"></div>';
  const btn = wrap.querySelector('button'), daftar = wrap.querySelector('.scList');
  SC.top(5).then(l => { if (!btn.disabled) daftar.innerHTML = boardHtml(l); });
  btn.onclick = async () => {
    const name = (wrap.querySelector('.scName').value.trim() || 'Pemain').slice(0, 16);
    try { localStorage.setItem('td_name', name); } catch (e) { /* abaikan */ }
    btn.disabled = true;
    const r = await SC.submit({ name, t: Date.now(), ...data });
    wrap.querySelector('.scMsg').textContent = r.ok ? (r.remote ? 'Skor terkirim ke papan skor.' : 'Skor disimpan di perangkat ini.') : 'Gagal mengirim. Skor tetap tersimpan di perangkat ini.';
    daftar.innerHTML = boardHtml(await SC.top(5), data.run);
  };
  return wrap;
}

// statistik: rata-rata level kalah, lama main, dan gold per jenis menara
async function openStat() {
  const box = document.createElement('div');
  box.className = 'bantuan';
  const R = await ST.ambil(), mt = (d) => d ? (d / 60).toFixed(1).replace('.', ',') + ' mnt' : '-', mx = Math.max(1, ...TOWER_KEYS.map(k => R.belanja[k] || 0));
  const kotak = (b, t) => '<div><b>' + b + '</b>' + t + '</div>';
  box.innerHTML = R.main ? '<div class="statG">' + kotak(R.main, 'permainan, ' + R.menang + ' menang') + kotak(R.kalah ? 'Level ' + labelLevel(Math.max(0, Math.round(R.levelKalah) - 1)) : '-', 'rata-rata kalah') + kotak(mt(R.detikKalah), 'main sampai kalah') + kotak(R.kalah ? R.waveKalah.toFixed(1).replace('.', ',') : '-', 'gelombang saat kalah')
    + kotak(R.tanpa ? Math.round(R.waveTanpa) : '-', 'gelombang di Tanpa Batas') + kotak(mt(R.detikTanpa), 'bertahan di Tanpa Batas') + '</div><h3>Rata-rata gold per permainan</h3>'
    + TOWER_KEYS.map(k => '<div class="statB"><span>' + TOWERS[k].name + '</span><i style="--c:' + TOWERS[k].color + ';width:' + (R.belanja[k] || 0) / mx * 100 + '%"></i><span>' + (R.belanja[k] || 0).toLocaleString('id-ID') + '</span></div>').join('')
    : '<div class="sub">Belum ada data. Mainkan satu level dulu.</div>';
  UI.overlay('Statistik', R.server ? 'Dari semua pemain.' : 'Dari permainan di perangkat ini.', [{ label: 'Kembali', primary: true, fn: openBoard }], box);
}

/* =============================== progres & menu =============================== */
const PROG_KEY = 'td_progress';
// { bintang: {idx: 1..3}, akhir: peta terakhir, tema: dunia yang sudah terbuka dari versi lama, diff }
function loadProgress() {
  let p = null;
  try { p = JSON.parse(localStorage.getItem(PROG_KEY) || 'null'); } catch (e) { /* abaikan */ }
  p = Object.assign({ bintang: {}, akhir: 0, tema: 0, diff: 'normal' }, p);
  // versi lama punya 10 level, satu per dunia: dunia yang sudah dicapai tetap terbuka
  if (typeof p.unlocked === 'number') { p.tema = Math.max(p.tema, Math.min(9, p.unlocked)); p.akhir = p.tema * 10; delete p.unlocked; }
  return p;
}
function terbuka(p, i) {
  const t = Math.floor(i / 10);
  if (i % 10) return !!p.bintang[i - 1];
  return t === 0 || t <= p.tema || !!p.bintang[i - 6];
}
function saveProgress(p) { try { localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch (e) { /* abaikan */ } }
function saveDiff() { const p = loadProgress(); p.diff = G.diffKey; saveProgress(p); }

function showStartMenu() {
  catatMain('berhenti');
  phase = 'menu';
  G.phase = 'menu';
  UI.closeRadial();
  const p = loadProgress();
  UI.startMenu({
    awal: terbuka(p, p.akhir) ? p.akhir : 0, diff: DIFF[p.diff] ? p.diff : 'normal', terbuka: (i) => terbuka(p, i), bintang: (i) => p.bintang[i] || 0,
    onTanpa: mulaiTanpa,
    onStart: (idx, dk) => {
      UI.hideOverlay();
      G.campScore = 0; runId = Date.now();
      G.loadLevel(idx, dk);
    },
    onPreviewLevel: (idx) => onPreview(idx),
    extraButtons: [
      { label: '🛍️ Toko skin', fn: openShop },
      { label: '🏆 Papan skor', fn: openBoard },
      { label: '❔ Cara main', fn: openHelp },
      tombolMusik()
    ]
  });
  onPreview(terbuka(p, p.akhir) ? p.akhir : 0);
  UI.setHud(G);
}

// lampu dan kamera untuk foto tower (menu bangun, kartu toko, pratinjau putar)
const POSE_FOTO = 0.55;
function panggungFoto(sc) {
  sc.add(new THREE.HemisphereLight('#ffffff', '#b9a9a4', 1.8));
  const a = new THREE.DirectionalLight('#fff4e0', 2.4); a.position.set(-3, 6, 5); sc.add(a);
  const b = new THREE.DirectionalLight('#9fd0ff', 1.3); b.position.set(4, 3, -4); sc.add(b);
  const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  return cam;
}
// atur jarak kamera supaya tower pas di bingkai, dari yang tiarap sampai yang bertopi tinggi
function bidik(cam, root) {
  const b = new THREE.Box3().setFromObject(root), t = b.max.y - b.min.y;
  const jarak = Math.max(t * 1.12, 2.45) / 2 / Math.tan(cam.fov * Math.PI / 360) + 0.95, y = b.min.y + t * 0.47;
  cam.position.set(0, y + jarak * 0.26, jarak * 0.966); cam.lookAt(0, y, 0);
}
/* =============================== thumbnail tower (2D untuk menu) =============================== */
const THUMBS = {};
function makeThumbs() {
  for (const k of TOWER_KEYS) THUMBS[k] = [0, 1, 2, 3, 4].map(l => renderPreview(k, l, equipped(k)));
}

// pratinjau satu tower dengan skin tertentu (dipakai di toko skin)
let pvR = null, pvS = null, pvCam = null, pvC = null;
const pvCache = {};
// foto kartu dibuat satu per frame supaya toko langsung terbuka di HP
const KOSONG = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
const antrean = [];
let fotoJalan = false;
function fotoNanti(img, type, skinId) {
  if (pvCache[type + '|1|' + skinId]) return;
  antrean.push([img, type, skinId]);
  if (!fotoJalan) { fotoJalan = true; requestAnimationFrame(fotoSatu); }
}
function fotoSatu() {
  while (antrean.length && !antrean[0][0].isConnected) antrean.shift();   // kartu lama yang sudah diganti
  if (antrean.length) { const [img, type, skinId] = antrean.shift(); img.src = renderPreview(type, 1, skinId); }
  fotoJalan = antrean.length > 0;
  if (fotoJalan) requestAnimationFrame(fotoSatu);
}
function renderPreview(type, lvl, skinId) {
  const key = type + '|' + lvl + '|' + skinId;
  if (pvCache[key]) return pvCache[key];
  if (!pvR) {
    pvC = document.createElement('canvas');
    pvC.width = 320; pvC.height = 320;
    pvR = new THREE.WebGLRenderer({ canvas: pvC, antialias: true, alpha: true, preserveDrawingBuffer: true });
    pvR.setPixelRatio(1); pvR.setSize(320, 320, false);
    pvR.toneMapping = THREE.ACESFilmicToneMapping;
    pvS = new THREE.Scene();
    pvCam = panggungFoto(pvS);
  }
  const rig = buildTower(type, lvl, skinId);
  rig.root.rotation.y = POSE_FOTO;
  pvS.add(rig.root); bidik(pvCam, rig.root);
  pvR.render(pvS, pvCam);
  const url = pvC.toDataURL('image/png');
  pvS.remove(rig.root);
  pvCache[key] = url;
  return url;
}
// pratinjau 3D yang bisa diputar 360° (dipakai di konfirmasi beli skin): geser untuk memutar, berputar sendiri saat dibuka
function spinPreview(type, skinId) {
  const wrap = document.createElement('div');
  wrap.className = 'spinWrap';
  const cv = document.createElement('canvas');
  cv.className = 'spinCv';
  const R = 340;
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  r.setSize(R, R, false);
  r.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene();
  const cam = panggungFoto(sc);
  const pivot = new THREE.Group(); sc.add(pivot);
  const rig = buildTower(type, 1, skinId);   // ikut bergerak dan menembak sesekali
  pivot.add(rig.root); bidik(cam, rig.root);
  let isi = 1;

  let yaw = POSE_FOTO, vel = 0, auto = true, drag = null, lastStep = 0;
  const hint = document.createElement('div');
  hint.className = 'spinHint';
  hint.textContent = 'Geser untuk memutar 360°';
  const btn = document.createElement('button');
  btn.className = 'spinAuto';
  btn.textContent = 'Berhenti putar';
  btn.onclick = () => { auto = !auto; vel = 0; btn.textContent = auto ? 'Berhenti putar' : 'Putar otomatis'; };

  cv.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX }; lastStep = 0; vel = 0;
    cv.setPointerCapture(e.pointerId);
    auto = false; btn.textContent = 'Putar otomatis';
  });
  cv.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const step = (e.clientX - drag.x) * 0.012;
    drag.x = e.clientX; yaw += step; lastStep = step;
  });
  const endDrag = () => { if (!drag) return; drag = null; vel = Math.max(-0.2, Math.min(0.2, lastStep)); };
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  let last = performance.now();
  const frame = (now) => {
    if (!cv.isConnected) { r.dispose(); r.forceContextLoss(); return; }   // berhenti saat pop-up ditutup
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!drag) {
      if (auto) yaw += dt * 0.6;
      else { yaw += vel; vel *= 0.93; }
    }
    isi -= dt / 1.8; if (isi <= 0) { isi = 1; rig.fire(); }
    rig.update(dt, null, isi);
    pivot.rotation.y = yaw;
    r.render(sc, cam);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  const row = document.createElement('div');
  row.className = 'spinRow';
  row.appendChild(hint); row.appendChild(btn);
  wrap.appendChild(cv); wrap.appendChild(row);
  return wrap;
}

// setelah skin diganti: thumbnail menu dibuat ulang
function refreshThumbs() { makeThumbs(); }

/* =============================== intro =============================== */
// poster aksi mendekat, judul menghantam layar, bara api beterbangan
function runIntro(onDone) {
  const el = document.getElementById('intro');
  const cv = document.getElementById('introCv');
  const img = document.getElementById('introImg');
  const g = cv.getContext('2d');
  const DUR = 5, IMPACT = 1.5;
  let w = 0, h = 0, k = 1, done = false, impacted = false, t0 = 0, last = 0;
  const bara = [], sparks = [];
  const resize = () => { k = Math.min(1.5, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * k; cv.height = h * k; };
  resize();
  addEventListener('resize', resize);
  const finish = () => {
    if (done) return;
    done = true;
    removeEventListener('resize', resize);
    document.removeEventListener('keydown', tekan);
    el.classList.add('out');
    setTimeout(() => { el.remove(); onDone(); }, 800);
  };
  const tekan = (ev) => { if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Escape') finish(); };
  el.addEventListener('click', finish);
  document.addEventListener('keydown', tekan);
  const baru = (b, awal) => { b.x = Math.random() * w; b.y = awal ? Math.random() * h : h + 10; b.v = 40 + Math.random() * 130; b.g = Math.random() * 6; b.r = 0.8 + Math.random() * 2.2; return b; };
  for (let i = 0; i < 60; i++) bara.push(baru({}, true));
  function burst() {
    impacted = true;
    el.classList.add('impact');
    AU.play('boom');
    const q = document.getElementById('logoWrap').getBoundingClientRect(), cy = q.top + q.height * 0.4;
    for (let i = 0; i < 130; i++) {
      const a = Math.random() * Math.PI * 2, s = 150 + Math.random() * 800, p = Math.random();
      sparks.push({ x: w / 2 + (Math.random() - 0.5) * q.width * 0.6, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 200, life: 1, r: 1 + Math.random() * 2, col: p < 0.45 ? '#ffd34d' : p < 0.7 ? '#fff6dc' : '#ff8a2a' });
    }
  }
  function frame(now) {
    if (done) return;
    const t = (now - t0) / 1000;
    if (t >= DUR) return finish();
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, w, h);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const b of bara) {
      b.y -= b.v * dt; b.g += dt * 3; b.x += Math.sin(b.g) * 26 * dt;
      if (b.y < -10) baru(b);
      g.globalAlpha = 0.45 + 0.4 * Math.sin(b.g * 2);
      g.fillStyle = '#ff9a30';
      g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill();
    }
    if (!impacted && t >= IMPACT) burst();
    const rem = Math.pow(0.12, dt);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.vx *= rem; p.vy = p.vy * rem + 420 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.8;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      g.globalAlpha = p.life; g.strokeStyle = p.col; g.lineWidth = p.r * (0.5 + p.life);
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); g.stroke();
    }
    g.globalAlpha = 1;
    requestAnimationFrame(frame);
  }
  // mulai setelah gambar siap; jaringan lambat tidak menahan lebih dari 2 detik
  let mulai = false;
  const go = () => { if (mulai || done) return; mulai = true; el.classList.add('siap'); t0 = last = performance.now(); requestAnimationFrame(frame); };
  img.decode().then(go, go);
  setTimeout(go, 2000);
}

/* =============================== loop utama =============================== */
let last = performance.now();
let frameKe = 0;
// musik mengikuti keadaan: tenang saat membangun, perang saat gelombang, boss selama boss masih hidup
function aturSuasana() {
  if (!introDone || phase === 'celebrate' || phase === 'over') return MU.suasana(null);
  const main = phase === 'play' || phase === 'paused';
  const nama = !main || !G.waveActive ? 'tenang' : G.enemies.some(e => ENEMY[e.kind].bos && !e.dead) ? 'boss' : 'perang';
  MU.suasana(nama, phase === 'paused');
}
// browser baru mengizinkan suara setelah sentuhan pertama
for (const n of ['pointerup', 'keydown']) document.addEventListener(n, () => AU.unlock(), { capture: true });
const labelMusik = () => '🎵 Musik: ' + (MU.musikNyala() ? 'nyala' : 'mati');
function tombolMusik() { return { label: labelMusik(), fn: (e) => { MU.aturMusik(!MU.musikNyala()); e.currentTarget.textContent = labelMusik(); AU.play('click'); } }; }

renderer.shadowMap.autoUpdate = false;
/* Penjaga kelancaran: kalau permainan tersendat (di bawah sekitar 40 fps) selama beberapa detik,
   ketajaman gambar diturunkan bertahap. HP kencang tetap tajam. */
const TAJAM = [Math.min(2, window.devicePixelRatio || 1), 1.5, 1.2, 1].filter((v, i, a) => i === 0 || v < a[0]);
const lancar = { i: 0, n: 0, t: 0, buruk: 0, prev: 0 };
function jagaLancar(now) {
  const d = now - lancar.prev; lancar.prev = now;
  if (phase !== 'play' || d > 250 || document.hidden) return;
  lancar.n++; lancar.t += d;
  if (lancar.t < 1500) return;
  lancar.buruk = lancar.t / lancar.n > 25 ? lancar.buruk + 1 : 0;
  lancar.n = lancar.t = 0;
  if (lancar.buruk >= 2 && lancar.i < TAJAM.length - 1) { lancar.buruk = 0; renderer.setPixelRatio(TAJAM[++lancar.i]); fitCamera(); }
}

function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (phase !== 'menu' && (phase === 'play' || phase === 'paused' || phase === 'won' || phase === 'over' || phase === 'gameWon')) {
    const sim = phase === 'play' ? dt * G.speed : 0;
    const n = Math.max(1, Math.ceil(sim / (1 / 30)));
    for (let i = 0; i < n; i++) G.update(sim / n);
    if (phase === 'play' && G.waveNo) durasi += dt;
  }
  if (celeb) updateCelebrate(dt);
  syncWorld(dt);
  updateCamera(dt);
  fx.update(dt);
  updateFloaters(dt);
  // bayangan diperbarui tiap dua frame: separuh beban, mata tidak melihat bedanya
  renderer.shadowMap.needsUpdate = (++frameKe & 1) === 0;
  renderer.render(scene, camera);
  jagaLancar(now);
  if ((frameKe & 7) === 0) aturSuasana();
  if (phase === 'play' || phase === 'paused') {
    if (now - (loop.uiT || 0) > 180) { loop.uiT = now; UI.setHud(G); }
  }
  UI.positionRadial();
  UI.refreshRadial();
  syncCamSlider();
  requestAnimationFrame(loop);
}

function syncWorld(dt) {
  if (!world) return;
  animateWorld(world, performance.now() / 1000);
  // spot berdenyut dan sorot saat disentuh
  const tm = performance.now() / 1000;
  world.spots.forEach((s, i) => {
    const hover = hoverSpot === i && !UI.isRadialOpen();
    const occupied = G.towers.some(t => t.spot === i);
    s.ring.material.color.set(occupied ? '#ffffff' : hover ? '#ffffff' : '#ffe066');
    s.ring.material.opacity = occupied ? 0 : 0.7 + 0.3 * Math.sin(tm * 3 + i);
    s.disc.material.color.set(hover ? '#fff7b0' : '#f4efe0');
    s.beam.visible = s.ring.visible = !occupied;
    s.beam.material.opacity = occupied ? 0 : hover ? 0.22 : 0.07 + 0.03 * Math.sin(tm * 2 + i);
    s.group.position.y = hover ? 0.12 : 0;
  });

  // menara: animasi muncul, bergerak, dan menembak
  for (const t of G.towers) {
    const r = towerRoots.get(t.id);
    if (!r) continue;
    if (r.popT < 1) {
      r.popT = Math.min(1, r.popT + dt / 0.45);
      const e = 1 - Math.pow(1 - r.popT, 3) + Math.sin(r.popT * Math.PI) * 0.12 * (1 - r.popT);
      r.root.scale.setScalar(Math.max(0.01, e) * towerScale(t.type));
    }
    const s = G.stats(t);
    const cool01 = Math.max(0, Math.min(1, (t.cool || 0) / s.cd));
    r.update(dt, t.aim, cool01);
    if (celeb) {
      // tower melompat dan berputar saat merayakan kemenangan
      r.celebT = (r.celebT || 0) + dt;
      r.root.position.y = Math.abs(Math.sin(r.celebT * 7 + t.x * 0.3)) * 0.55;
      r.root.rotation.y += dt * 2.4;
    } else if (r.root.position.y !== 0) {
      r.root.position.y = 0;
    }
  }
  for (let i = shrinking.length - 1; i >= 0; i--) {
    const sh = shrinking[i];
    sh.t += dt;
    const k = Math.max(0, 1 - sh.t / 0.3);
    sh.root.scale.setScalar(Math.max(0.001, k) * (sh.s || TOWER_SCALE));
    if (k <= 0) { scene.remove(sh.root); shrinking.splice(i, 1); }
  }

  // musuh
  // musuh yang sudah mati tidak boleh dibuat ulang (penyebab life bar tertinggal)
  const aliveIds = new Set(), daftar = [];
  for (const e of G.enemies) {
    if (e.dead) continue;
    aliveIds.add(e.id);
    let o = enemyObjs.get(e.id);
    if (!o) { onSpawn(e); o = enemyObjs.get(e.id); }
    const w = worldOf(e.x, e.y), k = Math.min(1, dt * 7);
    o.gx += (-e.dirY * o.geser - o.gx) * k; o.gz += (e.dirX * o.geser - o.gz) * k;
    o.x = w.x + o.gx; o.z = w.z + o.gz; o.y = 0.1;
    o.spawnT += dt;
    const pop = 1 - Math.pow(1 - Math.min(1, o.spawnT / 0.35), 3);
    o.sx = o.sy = Math.max(0.01, pop * o.uk);
    let d = Math.atan2(e.dirX || 0, e.dirY || 0) - o.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    o.yaw += d * Math.min(1, dt * 10);
    o.beku = e.frozenT > 0; o.racun = e.poison.length > 0;
    o.walk += (o.beku ? 0 : e.spd * (e.slowT > 0 ? 1 - e.slowA : 1)) * dt * 0.09 / (o.bos ? 1.8 : 1);
    o.flash = Math.max(0, o.flash - dt * 5); o.sq = Math.max(0, o.sq - dt * 6);
    o.frac = Math.max(0, e.hp / e.maxHp); o.sh = e.sh > 0 ? e.sh / (e.maxHp * ENEMY[e.kind].perisai) : 0;
    o.barY = o.uk * (o.bos ? 2.75 : 1.25) + 0.6; o.bar = o.bos || o.frac < 1 || e.sh > 0;
    daftar.push(o);
  }
  for (const id of enemyObjs.keys()) if (!aliveIds.has(id)) enemyObjs.delete(id);
  // animasi mati: membesar sekejap lalu meletus
  for (let i = dying.length - 1; i >= 0; i--) {
    const { o } = dying[i], k = (dying[i].t += dt) / 0.14;
    if (k >= 1) { dying.splice(i, 1); continue; }
    const s = (1 + k * 0.5) * o.uk;
    o.sx = s * (1 - k * 0.1); o.sy = s * (1 + k * 0.2); o.flash = k; o.bar = false; o.sh = 0;
    daftar.push(o);
  }
  pasukan.gambar(daftar, camera, tm);

  // peluru
  const liveIds = new Set();
  for (const p of G.projs) {
    liveIds.add(p.id);
    let po = projObjs.get(p.id);
    if (!po) {
      const m = buildProjectile(p.tower);
      scene.add(m);
      const tgt = p.target || null;
      const d0 = p.kind === 'homing' ? Math.max(1, Math.hypot((p.tx ?? p.x) - p.x, (p.ty ?? p.y) - p.y)) : 1;
      // peluru lahir dari moncong: posisi awal digeser ke depan moncong lalu memudar ke posisi logika
      const ang = p.kind === 'homing' ? Math.atan2((p.ty ?? p.y) - p.y, (p.tx ?? p.x) - p.x) : Math.atan2(p.vy, p.vx);
      // posisi moncong yang sebenarnya (penanda di ujung laras), dalam koordinat dunia
      const rigSrc = p.src ? towerRoots.get(p.src.id) : null;
      let mzPos = null;
      if (rigSrc && rigSrc.muzzle) {
        mzPos = new THREE.Vector3();
        rigSrc.muzzle.getWorldPosition(mzPos);
      }
      if (mzPos) {
        const ww = worldOf(p.x, p.y);
        po = { m, d0, kind: p.kind, tower: p.tower, age: 0,
          ox: mzPos.x - ww.x, oz: mzPos.z - ww.z, oy: mzPos.y };
      } else {
        const mz = MUZZLE[p.tower] || MUZZLE.default;
        const sc = towerScale(p.tower);
        po = { m, d0, kind: p.kind, tower: p.tower, age: 0,
          ox: Math.cos(ang) * mz.d * sc, oz: Math.sin(ang) * mz.d * sc, oy: mz.h * sc };
      }
      projObjs.set(p.id, po);
      po.spawnOnly = true;
      projObjs.set(p.id, po);
    }
    const w = worldOf(p.x, p.y);
    let y = 0.9;
    if (p.tower === 'bomb' && p.kind === 'homing') {
      const rem = Math.hypot((p.tx ?? p.x) - p.x, (p.ty ?? p.y) - p.y);
      const prog = Math.max(0, Math.min(1, 1 - rem / po.d0));
      y = 0.7 + 3.2 * 4 * prog * (1 - prog);
    }
    // dari moncong ke posisi logika dalam 0.12 detik
    po.age += dt;
    const f = Math.max(0, 1 - po.age / 0.12);
    po.m.position.set(w.x + po.ox * f, y + (po.oy - y) * f, w.z + po.oz * f);
    if (p.kind === 'homing') {
      const tw = worldOf(p.tx ?? p.x, p.ty ?? p.y);
      po.m.lookAt(tw.x, y, tw.z);
    } else {
      const dl = Math.hypot(p.vx, p.vy) || 1;
      po.m.lookAt(w.x + p.vx / dl, y, w.z + p.vy / dl);
    }
    if (p.tower === 'spread' && Math.random() < 0.7) fx.puff(w.x, y, w.z, 1, '#ffc27a', 0.14);
    if (p.tower === 'frost' || p.tower === 'venom' || p.tower === 'bomb') {
      if (Math.random() < 0.5) fx.puff(w.x, y, w.z, 1, p.tower === 'frost' ? '#d8f6ff' : p.tower === 'venom' ? '#b6ff8a' : '#666', 0.16);
    }
  }
  for (const [id, po] of projObjs) {
    if (!liveIds.has(id)) { scene.remove(po.m); projObjs.delete(id); }
  }

}

/* =============================== start =============================== */
UI.initUI();
UI.setSoundIcon(AU.isMuted());
G.phase = 'menu';
phase = 'menu';
let introDone = false;
runIntro(() => {
  introDone = true;
  flyT = 1;
  showStartMenu();
});
// generate thumbnails setelah frame pertama agar intro tidak tersendat
setTimeout(() => { try { makeThumbs(); } catch (e) { console.warn('thumb gagal', e); } }, 120);
requestAnimationFrame(loop);
// lagu dirender di latar, satu per satu, setelah permainan siap
setTimeout(async () => { for (const n of ['tenang', 'perang', 'boss']) { try { await MU.siapkan(n); } catch (e) { return; } } }, 2500);

// hook untuk uji
window.TD = {
  gambar: () => renderer.info.render, G, simRun: (i, d) => G.simRun(i, d), step: (s) => G.step(s), THUMBS,
  camYaw: () => camYaw, setCam: (r) => { camYawT = r; }, openShop, openBoard,
  muzzleOf: (id) => { const r = towerRoots.get(id); if (!r || !r.muzzle) return null; const v = new THREE.Vector3(); r.muzzle.getWorldPosition(v); return v.toArray().map(n => +n.toFixed(2)); },
  camH: () => camH, setH: (v) => { camHT = v; }, setPan: (x, z) => { camTxT = x; camTzT = z; }, camPos: () => camera.position.toArray(),
  musik: MU, mulaiTanpa, openStat, statistik: ST, loadProgress, durasi: () => durasi,
  memori: () => ({ ...renderer.info.memory, mutu: renderer.getPixelRatio() }), openHelp,
  dipilih: () => UI.isRadialOpen() ? radialSpot : null, spotNear,
  enemyObjs: () => enemyObjs.size, dyingCount: () => dying.length,
  testWin: () => { G.phase = 'won'; onWon(G.levelIdx, false); }, celebrating: () => !!celeb,
  spotXY: (i) => spotScreen(i)(), towerXY: (id) => { const t = G.towers.find(x => x.id === id); return t ? towerScreen(t)() : null; },
  get phase() { return phase; }, state: () => ({ gold: G.gold, lives: G.lives, phase, towers: G.towers.length, enemies: G.enemies.length, fx: fx.counts() })
};
