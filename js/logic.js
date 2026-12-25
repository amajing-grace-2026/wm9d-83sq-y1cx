// Logika game: aturan, gelombang, tembakan, kerusakan, kombinasi elemen, banyak jalur.
// Tidak tahu apa-apa soal tampilan. Mengirim event lewat objek `ev` supaya renderer bisa bereaksi.
import { TOWERS, ENEMY, DIFF, LEVELS, ARENA, TANPA, TEMA, LV_MAX } from './data.js';
import { acak } from './peta.js';

export function createGame(ev) {
  const emit = (name, data) => { if (ev && ev[name]) ev[name](data); };
  const G = {
    levelIdx: 0, level: null, diffKey: 'normal',
    gold: 0, lives: 0, waveNo: 0, totalWaves: 0, waveTotal: 0,
    towers: [], enemies: [], projs: [], spawnQ: [], spawnT: 0, waveActive: false,
    phase: 'menu', speed: 1, time: 0, lastBuild: null, ids: 1,
    lahir: [], paths: [], segs: [], spots: [], pathLen: 0, simMode: false
  };

  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

  // ---------- jalur ----------
  function buildPaths(list) {
    G.paths = list.map(pts => {
      const segs = [];
      let len = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const l = dist(x1, y1, x2, y2);
        segs.push({ x1, y1, x2, y2, start: len, len: l });
        len += l;
      }
      return { pts, segs, len };
    });
    G.segs = [].concat(...G.paths.map(p => p.segs));
    G.pathLen = Math.max(...G.paths.map(p => p.len));
  }
  G.buildPaths = buildPaths;

  // posisi di jalur ke-lane pada jarak d
  function posAt(lane, d) {
    const P = G.paths[lane];
    for (const s of P.segs) {
      if (d <= s.start + s.len) {
        const t = (d - s.start) / s.len;
        return { x: s.x1 + (s.x2 - s.x1) * t, y: s.y1 + (s.y2 - s.y1) * t, dx: (s.x2 - s.x1) / s.len, dy: (s.y2 - s.y1) / s.len };
      }
    }
    const l = P.segs[P.segs.length - 1];
    return { x: l.x2, y: l.y2, dx: 1, dy: 0 };
  }
  G.posAt = posAt;

  function distToPath(x, y) {
    let best = Infinity;
    for (const s of G.segs) {
      const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
      const l2 = dx * dx + dy * dy;
      let t = l2 === 0 ? 0 : ((x - s.x1) * dx + (y - s.y1) * dy) / l2;
      t = Math.max(0, Math.min(1, t));
      best = Math.min(best, dist(x, y, s.x1 + dx * t, s.y1 + dy * t));
    }
    return best;
  }
  G.distToPath = distToPath;

  // titik bangun dibuat otomatis dari peta: menyebar rata, dan hanya di tempat yang bisa menjangkau jalur
  function genSpots(idx, paths) {
    const rnd = acak(idx * 131 + 7), cand = [];
    for (let y = 46; y <= 600; y += 22) for (let x = 46; x <= 914; x += 22) {
      const px = Math.round(x + (rnd() - 0.5) * 14), py = Math.round(y + (rnd() - 0.5) * 14), d = distToPath(px, py);
      if (d < 63 || d > 125) continue;
      if (paths.some(p => dist(px, py, p.pts[0][0], p.pts[0][1]) < 96 || dist(px, py, p.pts[p.pts.length - 1][0], p.pts[p.pts.length - 1][1]) < 80)) continue;
      cand.push([px, py, (d > 95 ? 2 : 0) + rnd()]);
    }
    cand.sort((a, b) => a[2] - b[2]);
    const out = [];
    for (const c of cand) if (out.length < 20 && out.every(o => dist(o[0], o[1], c[0], c[1]) >= 98)) out.push([c[0], c[1]]);
    return out.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  }

  // Siapkan level (jalur dan titik) tanpa mengubah fase permainan
  G.setup = (idx) => {
    G.levelIdx = idx;
    G.level = idx === TANPA ? ARENA : LEVELS[idx];
    buildPaths(G.level.paths);
    if (!G.titik) G.titik = {};
    G.spots = G.titik[idx] || (G.titik[idx] = genSpots(idx, G.paths));
  };

  // peta sementara, untuk memilih benih (tools/kalibrasi.js)
  G.setupUji = (idx, paths) => { G.levelIdx = idx; G.level = idx === TANPA ? ARENA : LEVELS[idx]; buildPaths(paths); G.spots = genSpots(idx, G.paths); };

  // Statistik tower = dasar + semua upgrade yang sudah dibeli
  function stats(t) {
    const b = TOWERS[t.type];
    const s = {
      range: b.range, cd: b.cd, dmg: b.dmg, shots: b.shots || 1, spreadA: b.spreadA || 0.3,
      splash: b.splash || 0, slow: b.slow || 0, slowT: b.slowT || 0, freeze: b.freeze || 0,
      poison: b.poison || 0, poisonT: b.poisonT || 0, spread: !!b.spread, burn: b.burn || 0,
      chain: b.chain || 0, pierce: b.pierce || 0, speed: b.speed || 400, proj: b.proj, elem: b.elem
    };
    for (let i = 0; i < t.lvl; i++) {
      const u = b.upg[i];
      for (const k in u) if (k !== 'cost') s[k] = u[k];
    }
    return s;
  }
  G.stats = stats;
  G.sellValue = (t) => Math.floor(TOWERS[t.type].cost * 0.5);

  // ---------- gelombang ----------
  // Monster datang bergerombol. Jumlahnya banyak, tetapi total gold per gelombang tetap supaya ekonomi terkendali.
  function makeWave(w) {
    const lv = G.level, dk = DIFF[G.diffKey], T = lv.tema, lanes = G.paths.length, akhir = w === G.totalWaves;
    const rnd = acak(G.levelIdx * 97 + w * 13 + 5);
    const TB = lv.tanpa;
    const n = TB ? Math.min(130, 20 + 5 * w) : Math.round((11 + 3.2 * w + (1.1 * T + 0.4 * lv.no) * Math.min(1, w / 4)) * dk.mult);
    const hpBase = (15 + 6 * w + 0.55 * w * w) * dk.hp * lv.kuat * (TB ? Math.pow(1.055, Math.max(0, w - 8)) : 1);   // tanpa batas: makin lama makin kuat tanpa henti
    const buka = Math.min(lv.jenis.length, 1 + w), boleh = lv.jenis.slice(TB ? Math.max(0, buka - 7) : 0, buka);
    const list = [];
    const tambah = (kind, at, lane, kali = 1) => { const E = ENEMY[kind]; list.push({ kind, hp: Math.max(1, Math.round(hpBase * E.hp * kali)), spd: E.spd * (1 + 0.01 * Math.min(w, 12)), at, lane }); };
    // tiap jalur punya jam sendiri, jadi gerombolan datang bersamaan dari beberapa arah
    const jam = Array.from({ length: lanes }, (_, i) => 1 + i * 1.6);
    let sisa = n, urut = Math.floor(rnd() * lanes), putar = 0;
    while (sisa > 0) {
      // jenis terbaru selalu ikut, sisanya bergiliran acak
      const kind = putar === 1 ? boleh[boleh.length - 1] : boleh[Math.floor(rnd() * boleh.length)], E = ENEMY[kind];
      const m = Math.min(sisa, Math.max(1, Math.round(E.kawan * (0.8 + rnd() * 0.5) * (1 + w * 0.04)))), l = urut++ % lanes;
      for (let i = 0; i < m; i++) { tambah(kind, jam[l], l); jam[l] += E.jeda; }
      jam[l] += 1.7 * Math.max(0.6, 1.1 - w * 0.05);
      sisa -= m; putar++;
    }
    const ujung = Math.max(...jam);
    if (TB) { if (w % 5 === 0) for (let i = 0; i < 1 + Math.floor(w / 20); i++) tambah(TEMA[(w / 5 - 1 + i) % 10].boss, ujung * (0.6 + i * 0.1), (urut + i) % lanes, 0.9); }
    else if (akhir) tambah(lv.boss, ujung * 0.72, urut % lanes, lv.raja ? 1.5 : 1);
    else if (lv.no >= 5 && w === Math.ceil(G.totalWaves / 2)) tambah(lv.boss, ujung * 0.75, urut % lanes, 0.5);   // boss muncul lebih awal di peta akhir
    list.sort((a, b) => a.at - b.at);
    const gold = (62 + 19 * w + 5 * T) * dk.gold, berat = list.reduce((a, q) => a + ENEMY[q.kind].bobot, 0);
    for (const q of list) q.reward = Math.max(1, Math.round(gold * ENEMY[q.kind].bobot / berat));
    return list;
  }
  G.makeWave = makeWave;

  G.loadLevel = (idx, dk) => {
    G.setup(idx);
    G.diffKey = dk || G.diffKey;
    G.totalWaves = G.level.waves;
    G.gold = Math.round((170 + 14 * G.level.tema) * DIFF[G.diffKey].gold);
    G.tanpa = !!G.level.tanpa; G.antre = 0;
    G.belanja = {}; G.dibangun = {}; G.kalahkan = 0;   // statistik: gold per jenis menara
    G.lives = G.level.lives + DIFF[G.diffKey].lives;
    G.waveNo = 0; G.waveTotal = 0; G.leaks = {};
    G.towers = []; G.enemies = []; G.lahir = []; G.projs = []; G.spawnQ = []; G.spawnT = 0;
    G.waveActive = false; G.phase = 'play'; G.lastBuild = null;
    emit('level', { idx });
  };

  G.startWave = () => {
    if (G.phase !== 'play' || G.waveActive || G.waveNo >= G.totalWaves) return false;
    return mulai();
  };
  function mulai() {
    G.waveNo++;
    G.waveActive = true;
    G.spawnQ = makeWave(G.waveNo);
    G.waveTotal = G.spawnQ.length + G.enemies.length;
    G.spawnT = 0;
    G.lastBuild = null;
    emit('waveStart', { wave: G.waveNo, boss: G.spawnQ.some(s => ENEMY[s.kind].bos) });
    return true;
  }

  // ---------- bangun / upgrade / jual ----------
  const catat = (type, n) => { G.belanja[type] = (G.belanja[type] || 0) + n; };
  G.build = (type, spot) => {
    if (G.phase !== 'play' && G.phase !== 'paused') return false;
    if (spot === null || spot === undefined) return false;
    if (G.towers.some(t => t.spot === spot)) return false;
    const cost = TOWERS[type].cost;
    if (G.gold < cost) { emit('deny', { spot, why: 'gold' }); return false; }
    G.gold -= cost; catat(type, cost); G.dibangun[type] = (G.dibangun[type] || 0) + 1;
    const [x, y] = G.spots[spot];
    const t = { id: G.ids++, type, lvl: 0, x, y, spot, cool: 0, aim: 0 };
    G.towers.push(t);
    G.lastBuild = { tower: t, cost };
    emit('build', { tower: t, cost });
    return true;
  };

  const boleh = (t) => !!t && G.towers.includes(t) && (G.phase === 'play' || G.phase === 'paused');
  G.upgrade = (t) => {
    if (!boleh(t) || t.lvl >= LV_MAX) return false;
    const cost = TOWERS[t.type].upg[t.lvl].cost;
    if (G.gold < cost) { emit('deny', { spot: t.spot, why: 'gold' }); return false; }
    G.gold -= cost; catat(t.type, cost);
    t.lvl++;
    if (G.lastBuild && G.lastBuild.tower === t) G.lastBuild = null;
    emit('upgrade', { tower: t, cost });
    return true;
  };

  G.sell = (t) => {
    if (!boleh(t)) return;   // tower yang sudah terjual tidak bisa dijual lagi
    const v = G.sellValue(t);
    G.gold += v;
    G.towers = G.towers.filter(x => x !== t);
    if (G.lastBuild && G.lastBuild.tower === t) G.lastBuild = null;
    emit('sell', { tower: t, value: v });
  };

  // baru dibangun dan gelombang belum jalan: masih bisa dibatalkan dengan uang kembali penuh
  G.bisaBatal = (t) => !!G.lastBuild && !G.waveActive && G.lastBuild.tower === t;
  G.undo = () => {
    if (!G.lastBuild || G.waveActive || !boleh(G.lastBuild.tower)) { emit('deny', { why: 'undo' }); return; }
    const t = G.lastBuild.tower;
    G.gold += G.lastBuild.cost; catat(t.type, -G.lastBuild.cost); G.dibangun[t.type]--;
    G.towers = G.towers.filter(x => x !== t);
    G.lastBuild = null;
    emit('undo', { tower: t });
  };

  // ---------- kerusakan ----------
  function applyHit(e, dmg, elem, fx, src) {
    if (e.dead) return;
    const E = ENEMY[e.kind];
    let d = dmg * (E.res[elem] !== undefined ? E.res[elem] : 1);
    const slowed = e.slowT > 0 || e.frozenT > 0;
    const frozen = e.frozenT > 0;
    const poisoned = e.poison.length > 0;
    let combo = null;
    if (elem === 'fire' && slowed) { d *= 1.4; combo = 'Uap'; }
    if (elem === 'light' && poisoned) {
      d *= 1.3; combo = combo || 'Konduksi';
      const st = e.poison[e.poison.length - 1];
      let best = null, bd = 80;
      for (const o of G.enemies) {
        if (o === e || o.dead) continue;
        const dd = dist(e.x, e.y, o.x, o.y);
        if (dd < bd) { bd = dd; best = o; }
      }
      if (best) best.poison.push({ dps: st.dps * 0.6, t: st.t, spread: false });
    }
    if (elem === 'fire' && poisoned) { d *= 1.25; combo = combo || 'Api Beracun'; if (!fx.burn) fx = Object.assign({}, fx, { burn: 2 }); }
    if (elem === 'phys' && frozen) { d *= 1.5; combo = combo || 'Pecah Beku'; }

    d = Math.round(d * 10) / 10;
    // perisai menahan kerusakan lebih dulu; petir merusaknya dua kali lebih cepat
    if (e.sh > 0) {
      const pk = elem === 'light' ? 2 : 1, kena = Math.min(e.sh, d * pk);
      e.sh -= kena; e.hp -= Math.max(0, d - kena / pk);
      if (e.sh <= 0) { e.sh = 0; emit('pecah', { enemy: e }); }
    } else e.hp -= d;
    e.hitCount = (e.hitCount || 0) + 1;
    emit('hit', { enemy: e, dmg: d, elem, combo, src });

    if (fx.slow && E.tahanDingin) fx = Object.assign({}, fx, { slow: fx.slow * 0.3, freeze: 0 });
    if (fx.slow) { e.slowT = Math.max(e.slowT, fx.slowT || 2); e.slowA = Math.max(e.slowA, fx.slow); }
    if (fx.freeze && Math.random() < fx.freeze) { e.frozenT = Math.max(e.frozenT, 1.0); emit('freeze', { enemy: e }); }
    if (fx.poison) { e.poison.push({ dps: fx.poison, t: fx.poisonT || 3, spread: !!fx.spread }); if (e.poison.length > 8) e.poison.shift(); }
    if (fx.burn) { e.burnT = Math.max(e.burnT, 2); e.burnDps = Math.max(e.burnDps, fx.burn); }
    if (e.hp <= 0) killEnemy(e);
  }
  G.applyHit = applyHit;

  // monster yang muncul di tengah jalan (pecahan, anak buah boss); masuk setelah semua hitungan putaran ini selesai
  function lahirkan(kind, lane, d, hp) { G.lahir.push(jadikan({ kind, hp: Math.max(1, Math.round(hp)), spd: ENEMY[kind].spd, reward: 1, lane }, d)); G.waveTotal++; }
  function jadikan(s, d = 0) {
    const E = ENEMY[s.kind], p = posAt(s.lane, d);
    return {
      id: G.ids++, kind: s.kind, hp: s.hp, maxHp: s.hp, sh: E.perisai ? s.hp * E.perisai : 0, spd: s.spd, reward: s.reward, r: E.r,
      lane: s.lane, d, x: p.x, y: p.y, dirX: p.dx, dirY: p.dy, sihir: 2,
      slowT: 0, slowA: 0, frozenT: 0, poison: [], burnT: 0, burnDps: 0, dead: false, age: 0
    };
  }
  function killEnemy(e) {

    if (e.dead) return;
    const E = ENEMY[e.kind];
    if (E.bangkit && !e.bangun) {   // hidup lagi sekali
      e.bangun = true; e.hp = e.maxHp * E.bangkit; e.poison = []; e.burnT = 0; e.frozenT = Math.max(e.frozenT, 0.5);
      emit('bangkit', { enemy: e });
      return;
    }
    e.dead = true; G.kalahkan++;
    if (E.belah) for (const k of [-9, 9]) lahirkan(E.belah, e.lane, Math.max(0, e.d + k), e.maxHp * ENEMY[E.belah].hp);
    G.gold += e.reward;
    G.campScore = (G.campScore || 0) + e.reward * 10;   // skor kampanye
    emit('kill', { enemy: e, reward: e.reward });
    for (const st of e.poison) {
      if (!st.spread) continue;
      for (const o of G.enemies) {
        if (o === e || o.dead) continue;
        if (dist(e.x, e.y, o.x, o.y) < 70) o.poison.push({ dps: st.dps * 0.7, t: st.t, spread: false });
      }
    }
  }

  function splashAt(x, y, r, dmg, elem, fx, src) {
    emit('boom', { x, y, r });
    for (const e of G.enemies) {
      if (!e.dead && dist(x, y, e.x, e.y) <= r) applyHit(e, dmg, elem, fx, src);
    }
  }

  function pickTarget(t, s) {
    let best = null, bd = -1;
    for (const e of G.enemies) {
      if (e.dead) continue;
      if (dist(t.x, t.y, e.x, e.y) > s.range) continue;
      if (e.d > bd) { bd = e.d; best = e; }
    }
    return best;
  }

  function fire(t, s, target) {
    const ang = Math.atan2(target.y - t.y, target.x - t.x);
    const fx = { slow: s.slow, slowT: s.slowT, freeze: s.freeze, poison: s.poison, poisonT: s.poisonT, spread: s.spread, burn: s.burn };
    t.aim = ang;
    t.lastTarget = target.id;
    emit('fire', { tower: t, target, ang, stats: s });

    if (s.proj === 'instant') {
      const hit = [target];
      let cur = target;
      for (let i = 0; i < s.chain; i++) {
        let nxt = null, nd = 120;
        for (const e of G.enemies) {
          if (e.dead || hit.includes(e)) continue;
          const dd = dist(cur.x, cur.y, e.x, e.y);
          if (dd < nd) { nd = dd; nxt = e; }
        }
        if (!nxt) break;
        hit.push(nxt); cur = nxt;
      }
      const pts = [{ x: t.x, y: t.y }];
      hit.forEach((e, i) => { pts.push({ x: e.x, y: e.y }); applyHit(e, s.dmg * Math.pow(0.85, i), 'light', fx, t); });
      emit('chain', { tower: t, pts });
      return;
    }

    if (s.proj === 'line' || s.shots > 1) {
      const n = s.shots;
      for (let i = 0; i < n; i++) {
        const off = n > 1 ? (i - (n - 1) / 2) * (s.spreadA * 2 / (n - 1)) : 0;
        const a = ang + off;
        G.projs.push({
          id: G.ids++, kind: 'line', x: t.x, y: t.y, vx: Math.cos(a) * s.speed, vy: Math.sin(a) * s.speed,
          speed: s.speed, dmg: s.dmg, elem: s.elem, fx, pierce: s.pierce || 0, range: s.range + 40,
          travel: 0, hit: new Set(), dead: false, src: t, tower: t.type
        });
      }
      return;
    }

    G.projs.push({
      id: G.ids++, kind: 'homing', x: t.x, y: t.y, target, tx: target.x, ty: target.y, speed: s.speed,
      dmg: s.dmg, elem: s.elem, fx, splash: s.splash || 0, dead: false, src: t, tower: t.type,
      t0: G.time, flight: 0
    });
  }

  function updateTowers(dt) {
    for (const t of G.towers) {
      t.cool = Math.max((t.cool || 0) - dt, -dt);
      if (t.cool > 0) continue;
      const s = stats(t);
      const target = pickTarget(t, s);
      if (!target) continue;
      fire(t, s, target);
      t.cool = s.cd + Math.max(t.cool, -dt);   // sisa waktu ikut dihitung: laju tembak sama di HP lambat dan cepat
    }
  }

  function updateProjs(dt) {
    for (const p of G.projs) {
      if (p.dead) continue;
      if (p.kind === 'homing') {
        p.flight += dt;
        if (p.target && !p.target.dead) { p.tx = p.target.x; p.ty = p.target.y; }
        const dx = p.tx - p.x, dy = p.ty - p.y, dl = Math.hypot(dx, dy);
        const step = p.speed * dt;
        if (dl <= step + 4) {
          if (p.splash) {
            splashAt(p.tx, p.ty, p.splash, p.dmg, p.elem, p.fx, p.src);
          } else if (p.target && !p.target.dead) {
            applyHit(p.target, p.dmg, p.elem, p.fx, p.src);
          } else {
            emit('miss', { x: p.tx, y: p.ty, tower: p.tower });
          }
          p.dead = true;
          emit('impact', { x: p.tx, y: p.ty, tower: p.tower, elem: p.elem });
        } else {
          p.x += dx / dl * step; p.y += dy / dl * step;
        }
      } else {
        p.x += p.vx * dt; p.y += p.vy * dt;
        p.travel += p.speed * dt;
        for (const e of G.enemies) {
          if (e.dead || p.hit.has(e)) continue;
          if (dist(p.x, p.y, e.x, e.y) < e.r + 4) {
            p.hit.add(e);
            applyHit(e, p.dmg, p.elem, p.fx, p.src);
            emit('impact', { x: e.x, y: e.y, tower: p.tower, elem: p.elem });
            if (p.pierce > 0) p.pierce--;
            else { p.dead = true; break; }
          }
        }
        if (p.travel > p.range || p.x < -30 || p.x > 990 || p.y < -30 || p.y > 670) p.dead = true;
      }
    }
    G.projs = G.projs.filter(p => !p.dead);
  }

  function updateEnemies(dt) {
    for (const e of G.enemies) {
      if (e.dead) continue;
      e.age = (e.age || 0) + dt;
      if (e.slowT > 0) e.slowT -= dt; else e.slowA = 0;
      if (e.frozenT > 0) e.frozenT -= dt;
      if (e.burnT > 0) { e.burnT -= dt; e.hp -= e.burnDps * dt; } else e.burnDps = 0;
      let pd = 0;
      for (const st of e.poison) { pd += st.dps; st.t -= dt; }
      e.poison = e.poison.filter(st => st.t > 0);
      if (pd > 0) e.hp -= pd * (ENEMY[e.kind].res.poison ?? 1) * dt;   // boss tahan racun, termasuk racun yang terus melukai
      if (e.hp <= 0) { killEnemy(e); continue; }
      const E = ENEMY[e.kind];
      if ((E.sembuh || E.panggil) && e.frozenT <= 0 && (e.sihir -= dt) <= 0) {
        if (E.sembuh) {
          e.sihir = 2.6;
          for (const o of G.enemies) if (!o.dead && o !== e && dist(e.x, e.y, o.x, o.y) < 95) o.hp = Math.min(o.maxHp, o.hp + o.maxHp * E.sembuh * (ENEMY[o.kind].bos ? 0.2 : 1));
          emit('sembuh', { enemy: e, r: 95 });
        } else {
          e.sihir = 5.5; e.kali = (e.kali || 0) + 1;
          if (e.kali <= 8) { for (const k of [-22, 0, 22]) lahirkan(E.panggil, e.lane, Math.max(0, e.d + k), e.maxHp * 0.022); emit('panggil', { enemy: e }); }
        }
      }
      let mult = 1;
      if (e.frozenT > 0) mult = 0;
      else if (e.slowT > 0) mult = 1 - e.slowA;
      if (E.marah && e.hp < e.maxHp * 0.5) { mult *= E.marah; if (!e.amuk) { e.amuk = true; emit('amuk', { enemy: e }); } }
      e.d += e.spd * mult * dt;
      if (e.d >= G.paths[e.lane].len) {
        e.dead = true;
        const pen = ENEMY[e.kind].lives;
        G.lives -= pen;
        G.leaks = G.leaks || {};
        G.leaks[e.lane] = (G.leaks[e.lane] || 0) + 1;
        emit('leak', { enemy: e, pen });
        if (G.lives <= 0) { gameOver(); return; }
        continue;
      }
      const p = posAt(e.lane, e.d);
      e.x = p.x; e.y = p.y; e.dirX = p.dx; e.dirY = p.dy;
    }
    G.enemies = G.enemies.filter(e => !e.dead);
  }

  function gameOver() {
    G.phase = 'over';
    emit('over', {});
  }

  function levelWon() {
    G.campScore = (G.campScore || 0) + 500 + Math.max(0, G.lives) * 100;   // bonus selesai level
    G.phase = G.levelIdx + 1 >= LEVELS.length ? 'gameWon' : 'won';
    emit('won', { idx: G.levelIdx, last: G.levelIdx + 1 >= LEVELS.length });
  }

  G.update = (dt) => {
    if (G.phase !== 'play') return;
    G.time += dt;
    G.spawnT += dt;
    while (G.spawnQ.length && G.spawnQ[0].at <= G.spawnT) {
      const e = jadikan(G.spawnQ.shift());
      G.enemies.push(e);
      emit('spawn', { enemy: e });
    }
    updateEnemies(dt);
    if (G.phase !== 'play') return;
    updateTowers(dt);
    updateProjs(dt);
    if (G.lahir.length) { for (const e of G.lahir) { G.enemies.push(e); emit('spawn', { enemy: e }); } G.lahir = []; }
    if (G.tanpa) {
      // tanpa batas: rombongan berikutnya datang sendiri, tidak menunggu yang lama habis
      if (G.waveActive && G.spawnQ.length === 0) {
        G.antre += dt * (G.enemies.length ? 1 : 3);
        if (G.antre >= 7) {
          G.antre = 0;
          const bonus = 25 + 8 * Math.min(G.waveNo, 25);
          G.gold += bonus; G.campScore = (G.campScore || 0) + 100 * G.waveNo;
          emit('waveEnd', { wave: G.waveNo, bonus });
          mulai();
        }
      }
      return;
    }
    if (G.waveActive && G.spawnQ.length === 0 && G.enemies.length === 0) {

      G.waveActive = false;
      const bonus = 25 + 8 * G.waveNo;
      G.gold += bonus;
      emit('waveEnd', { wave: G.waveNo, bonus });
      if (G.waveNo >= G.totalWaves) levelWon();
    }
  };

  G.step = (sec) => { for (let i = 0; i < Math.round(sec * 30); i++) G.update(1 / 30); };

  // Pemain otomatis untuk mengukur keseimbangan (tanpa tampilan).
  // 'biasa' = membangun semua jenis bergiliran lalu upgrade termurah; 'pintar' = memilih pembelian yang paling berharga untuk level itu.
  G.simRun = (idx, dk, gaya = 'biasa') => {
    G.simMode = true;
    G.campScore = 0;
    G.loadLevel(idx, dk);
    const cakup = G.spots.map(sp => { const o = {}; for (const R of [110, 130, 150, 260]) { let c = 0; for (const P of G.paths) for (const s of P.segs) { const n = Math.ceil(s.len / 12); for (let k = 0; k < n; k++) if (dist(sp[0], sp[1], s.x1 + (s.x2 - s.x1) * k / n, s.y1 + (s.y2 - s.y1) * k / n) <= R) c++; } o[R] = c; } return o; });
    const dekat = (r) => r < 120 ? 110 : r < 140 ? 130 : r < 200 ? 150 : 260;
    const lemah = (el) => { let a = 0; for (const k of G.level.jenis) a += ENEMY[k].res[el] ?? 1; return a / G.level.jenis.length; };
    const nilai = (type, lvl) => { const s = stats({ type, lvl }); return ((s.dmg * s.shots * (s.shots > 1 ? 0.45 : 1) * (s.splash ? 2.6 : 1) * (1 + s.chain * 0.6) * (1 + s.pierce * 0.45) + s.burn * 2) / s.cd + s.poison * 1.5) * lemah(s.elem) + s.slow * 22; };
    const satu = gaya.startsWith('hanya ') ? gaya.slice(6) : '';   // 'hanya sniper' = mahir tapi satu jenis menara saja, untuk membandingkan kekuatan menara
    if (satu) gaya = 'pintar';
    const order = satu ? [satu] : ['arrow', 'rapid', 'frost', 'bolt', 'venom', 'spread', 'bomb', 'sniper'];
    // 'campur' = seperti orang biasa: punya menara incaran dan menabung untuk itu, jenisnya bergiliran acak, sesekali upgrade menara acak
    let ac = (G.uji || 1) * 7919 + idx * 31; const acakS = () => (ac = (ac * 16807) % 2147483647) / 2147483647; acakS();
    let incar = null;
    const target = Math.min(G.spots.length, 8 + G.level.tema);
    let dt = 1 / 30, t = 0, lastAct = -9, next = 0, guard = 0;
    while (G.phase === 'play' && guard++ < 60000) {
      t += dt;
      if (t - lastAct >= 0.5) {
        lastAct = t;
        const free = (R) => { let f = -1, b = -1; cakup.forEach((c, i) => { if (c[R] > b && !G.towers.some(tw => tw.spot === i)) { b = c[R]; f = i; } }); return [f, b]; };
        for (let ulang = 0; ulang < 6; ulang++) {
          if (gaya === 'pintar') {
            let best = null, bv = 0;
            const coba = (v, cost, fn) => { if (v / cost > bv) { bv = v / cost; best = { cost, fn }; } };
            for (const k of order) { const R = dekat(TOWERS[k].range), [f, c] = free(R); if (f >= 0) coba(nilai(k, 0) * c / (1 + 0.25 * G.towers.filter(x => x.type === k).length), TOWERS[k].cost, () => G.build(k, f)); }
            for (const tw of G.towers) if (tw.lvl < LV_MAX) { const c = cakup[tw.spot][dekat(TOWERS[tw.type].range)]; coba((nilai(tw.type, tw.lvl + 1) - nilai(tw.type, tw.lvl)) * c, TOWERS[tw.type].upg[tw.lvl].cost, () => G.upgrade(tw)); }
            if (best && G.gold < best.cost && G.towers.length < 3) { let m = null, mv = 0; for (const k of order) if (G.gold >= TOWERS[k].cost) { const [f, c] = free(dekat(TOWERS[k].range)); if (f >= 0 && nilai(k, 0) * c / TOWERS[k].cost > mv) { mv = nilai(k, 0) * c / TOWERS[k].cost; m = { cost: 0, fn: () => G.build(k, f) }; } } best = m; }
            if (!best || G.gold < best.cost) break;
            best.fn();
          } else if (gaya === 'campur') {
            if (!incar) {
              const naik = G.towers.filter(x => x.lvl < LV_MAX), penuh = G.towers.length >= target;
              if (!naik.length && penuh) break;
              if (naik.length && (penuh || (G.towers.length > 3 && acakS() < 0.45))) incar = { t: naik[Math.floor(acakS() * naik.length)] };
              else { const bisa = G.towers.length < 2 ? order.filter(k => TOWERS[k].cost <= 80) : order; incar = { k: bisa[Math.floor(acakS() * bisa.length)] }; }
            }
            const harga = incar.t ? TOWERS[incar.t.type].upg[incar.t.lvl].cost : TOWERS[incar.k].cost;
            if (G.gold < harga) break;
            if (incar.t) G.upgrade(incar.t); else { const [f] = free(dekat(TOWERS[incar.k].range)); if (f >= 0) G.build(incar.k, f); }
            incar = null;
          } else if (G.towers.length < target) {
            let type = null;
            for (let k = 0; k < order.length && !type; k++) { const c = order[(next + k) % order.length]; if (G.gold >= TOWERS[c].cost) type = c; }
            const [f] = free(130);
            if (!type || f < 0) break;
            G.build(type, f); next++;
          } else {
            let best = null, bc = Infinity;
            for (const tw of G.towers) if (tw.lvl < LV_MAX) { const c = TOWERS[tw.type].upg[tw.lvl].cost; if (c < bc) { bc = c; best = tw; } }
            if (!best || G.gold < bc) break;
            G.upgrade(best);
          }
        }
        if (!G.waveActive && G.waveNo < G.totalWaves) G.startWave();
      }
      G.update(dt);
    }
    return { menang: G.phase === 'won' || G.phase === 'gameWon', nyawa: G.lives, wave: G.waveNo, detik: Math.round(t), menara: G.towers.length, skor: G.campScore, belanja: { ...G.belanja }, spots: G.spots.length };
  };

  return G;
}
