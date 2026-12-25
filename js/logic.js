// Logika game: aturan, gelombang, tembakan, kerusakan, kombinasi elemen, banyak jalur.
// Tidak tahu apa-apa soal tampilan. Mengirim event lewat objek `ev` supaya renderer bisa bereaksi.
import { TOWERS, ENEMY, DIFF, LEVELS } from './data.js';

export function createGame(ev) {
  const emit = (name, data) => { if (ev && ev[name]) ev[name](data); };
  const G = {
    levelIdx: 0, level: null, diffKey: 'normal',
    gold: 0, lives: 0, waveNo: 0, totalWaves: 0, waveTotal: 0,
    towers: [], enemies: [], projs: [], spawnQ: [], spawnT: 0, waveActive: false,
    phase: 'menu', speed: 1, time: 0, lastBuild: null, ids: 1,
    paths: [], segs: [], spots: [], pathLen: 0, simMode: false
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

  // titik bangun dibuat otomatis dari peta: kisi dengan sedikit acak (tetap per level)
  function genSpots(idx, paths) {
    let seed = idx * 131 + 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cand = [];
    for (let y = 46; y <= 600; y += 74) {
      for (let x = 46; x <= 914; x += 74) {
        const px = x + (rnd() - 0.5) * 30, py = y + (rnd() - 0.5) * 30;
        if (distToPath(px, py) < 62) continue;
        if (paths.some(p => dist(px, py, p.pts[0][0], p.pts[0][1]) < 96)) continue;
        cand.push([Math.round(px), Math.round(py)]);
      }
    }
    const out = [];
    for (const c of cand) {
      if (out.every(o => dist(o[0], o[1], c[0], c[1]) >= 96)) out.push(c);
      if (out.length >= 22) break;
    }
    return out;
  }

  // Siapkan level (jalur dan titik) tanpa mengubah fase permainan
  G.setup = (idx) => {
    G.levelIdx = idx;
    G.level = LEVELS[idx];
    buildPaths(G.level.paths);
    G.spots = genSpots(idx, G.paths);
  };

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
  function makeWave(w) {
    const L = G.levelIdx, dk = DIFF[G.diffKey], lv = G.level;
    const n = Math.round((5 + 1.8 * w) * dk.mult) + Math.floor(L / 2) + (lv.extra || 0);
    const hpBase = (20 + 7 * w) * (1 + 0.07 * L) * dk.hp * (lv.hpMul || 1);
    const lanes = G.paths.length;
    const list = [];
    let at = 1.0;
    for (let i = 0; i < n; i++) {
      let kind = 'grunt';
      if (w >= 2 && i % 3 === 1) kind = 'runner';
      if (w >= 3 && i % 5 === 4) kind = 'tank';
      if (w === G.totalWaves && i === n - 1) kind = 'boss';
      const E = ENEMY[kind];
      list.push({
        kind, hp: Math.round(hpBase * E.hp), spd: E.spd * (1 + 0.01 * Math.min(w, 15)),
        reward: E.reward + Math.floor(w / 3), at, lane: (i + w) % lanes
      });
      at += (kind === 'runner' ? 0.6 : 0.9) * (lanes > 1 ? 1.25 : 1);
    }
    return list;
  }
  G.makeWave = makeWave;

  G.loadLevel = (idx, dk) => {
    G.setup(idx);
    G.diffKey = dk || G.diffKey;
    G.totalWaves = G.level.waves;
    G.gold = Math.round((160 + 12 * idx) * DIFF[G.diffKey].gold);
    G.lives = G.level.lives + DIFF[G.diffKey].lives;
    G.waveNo = 0; G.waveTotal = 0; G.leaks = {};
    G.towers = []; G.enemies = []; G.projs = []; G.spawnQ = []; G.spawnT = 0;
    G.waveActive = false; G.phase = 'play'; G.lastBuild = null;
    emit('level', { idx });
  };

  G.startWave = () => {
    if (G.phase !== 'play' || G.waveActive || G.waveNo >= G.totalWaves) return false;
    G.waveNo++;
    G.waveActive = true;
    G.spawnQ = makeWave(G.waveNo);
    G.waveTotal = G.spawnQ.length;
    G.spawnT = 0;
    G.lastBuild = null;
    emit('waveStart', { wave: G.waveNo, boss: G.spawnQ.some(s => s.kind === 'boss') });
    return true;
  };

  // ---------- bangun / upgrade / jual ----------
  G.build = (type, spot) => {
    if (G.phase !== 'play' && G.phase !== 'paused') return false;
    if (spot === null || spot === undefined) return false;
    if (G.towers.some(t => t.spot === spot)) return false;
    const cost = TOWERS[type].cost;
    if (G.gold < cost) { emit('deny', { spot, why: 'gold' }); return false; }
    G.gold -= cost;
    const [x, y] = G.spots[spot];
    const t = { id: G.ids++, type, lvl: 0, x, y, spot, cool: 0, aim: 0 };
    G.towers.push(t);
    G.lastBuild = { tower: t, cost };
    emit('build', { tower: t, cost });
    return true;
  };

  const boleh = (t) => !!t && G.towers.includes(t) && (G.phase === 'play' || G.phase === 'paused');
  G.upgrade = (t) => {
    if (!boleh(t) || t.lvl >= 3) return false;
    const cost = TOWERS[t.type].upg[t.lvl].cost;
    if (G.gold < cost) { emit('deny', { spot: t.spot, why: 'gold' }); return false; }
    G.gold -= cost;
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
    G.gold += G.lastBuild.cost;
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
    e.hp -= d;
    e.hitCount = (e.hitCount || 0) + 1;
    emit('hit', { enemy: e, dmg: d, elem, combo, src });

    if (fx.slow) { e.slowT = Math.max(e.slowT, fx.slowT || 2); e.slowA = Math.max(e.slowA, fx.slow); }
    if (fx.freeze && Math.random() < fx.freeze) { e.frozenT = Math.max(e.frozenT, 1.0); emit('freeze', { enemy: e }); }
    if (fx.poison) { e.poison.push({ dps: fx.poison, t: fx.poisonT || 3, spread: !!fx.spread }); if (e.poison.length > 8) e.poison.shift(); }
    if (fx.burn) { e.burnT = Math.max(e.burnT, 2); e.burnDps = Math.max(e.burnDps, fx.burn); }
    if (e.hp <= 0) killEnemy(e);
  }
  G.applyHit = applyHit;

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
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
      if (pd > 0) e.hp -= pd * (ENEMY[e.kind].res.poison || 1) * dt;   // boss tahan racun, termasuk racun yang terus melukai
      if (e.hp <= 0) { killEnemy(e); continue; }
      let mult = 1;
      if (e.frozenT > 0) mult = 0;
      else if (e.slowT > 0) mult = 1 - e.slowA;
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
      const s = G.spawnQ.shift();
      const E = ENEMY[s.kind];
      const p0 = G.paths[s.lane].pts[0];
      const e = {
        id: G.ids++, kind: s.kind, hp: s.hp, maxHp: s.hp, spd: s.spd, reward: s.reward, r: E.r,
        lane: s.lane, d: 0, x: p0[0], y: p0[1], dirX: 1, dirY: 0,
        slowT: 0, slowA: 0, frozenT: 0, poison: [], burnT: 0, burnDps: 0, dead: false, age: 0
      };
      G.enemies.push(e);
      emit('spawn', { enemy: e });
    }
    updateEnemies(dt);
    if (G.phase !== 'play') return;
    updateTowers(dt);
    updateProjs(dt);
    if (G.waveActive && G.spawnQ.length === 0 && G.enemies.length === 0) {
      G.waveActive = false;
      const bonus = 25 + 8 * G.waveNo;
      G.gold += bonus;
      emit('waveEnd', { wave: G.waveNo, bonus });
      if (G.waveNo >= G.totalWaves) levelWon();
    }
  };

  G.step = (sec) => { for (let i = 0; i < Math.round(sec * 30); i++) G.update(1 / 30); };

  // Bot sederhana untuk uji keseimbangan (tanpa tampilan)
  G.simRun = (idx, dk) => {
    G.simMode = true;
    G.loadLevel(idx, dk);
    const order = ['arrow', 'rapid', 'frost', 'bolt', 'venom', 'spread', 'bomb', 'sniper'];
    const target = Math.min(G.spots.length, 7 + Math.floor(idx / 2));
    let t = 0, dt = 1 / 30, lastAct = -9, lastWave = -9, nextType = 0, guard = 0;
    const log = [];
    while (G.phase === 'play' && guard++ < 40000) {
      t += dt;
      if (!G.waveActive && G.waveNo < G.totalWaves && t - lastWave > 3) { G.startWave(); lastWave = t; log.push('w' + G.waveNo + ':' + G.lives + ':' + G.towers.length + ':' + Math.round(G.gold)); }
      if (t - lastAct >= 0.5) {
        lastAct = t;
        if (G.towers.length < target) {
          let type = null;
          for (let k = 0; k < order.length; k++) {
            const c = order[(nextType + k) % order.length];
            if (G.gold >= TOWERS[c].cost) { type = c; break; }
          }
          let free = -1, bestCov = -1;
          G.spots.forEach((sp, i) => {
            if (G.towers.some(tw => tw.spot === i)) return;
            let c = 0;
            for (const s of G.segs) {
              const n = Math.ceil(s.len / 8);
              for (let k = 0; k <= n; k++) {
                const x = s.x1 + (s.x2 - s.x1) * k / n, y = s.y1 + (s.y2 - s.y1) * k / n;
                if (dist(sp[0], sp[1], x, y) <= 130) c++;
              }
            }
            if (c > bestCov) { bestCov = c; free = i; }
          });
          if (type && free >= 0) { G.build(type, free); nextType++; }
        } else {
          let best = null, bc = Infinity;
          for (const tw of G.towers) {
            if (tw.lvl >= 3) continue;
            const c = TOWERS[tw.type].upg[tw.lvl].cost;
            if (c < bc) { bc = c; best = tw; }
          }
          if (best && G.gold >= bc) G.upgrade(best);
        }
      }
      G.update(dt);
    }
    const menang = G.phase === 'won' || G.phase === 'gameWon';
    return { lvl: idx + 1, diff: dk, hasil: menang ? 'MENANG' : G.phase === 'over' ? 'KALAH' : 'TIDAK SELESAI', nyawaSisa: G.lives, wave: G.waveNo + '/' + G.totalWaves, tower: G.towers.length, spots: G.spots.length, log: log.join(' '), bocor: JSON.stringify(G.leaks || {}) };
  };

  return G;
}
