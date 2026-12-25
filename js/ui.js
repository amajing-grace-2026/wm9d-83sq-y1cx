// Antarmuka DOM: HUD, menu melingkar di titik bangun, tooltip, popup angka, banner, layar awal.
import { TOWERS, ELEM, LEVELS, TEMA, DIFF, TANPA, labelLevel } from './data.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

let anchorFn = null;      // () => {x,y} posisi layar menu aktif
let radialOpen = false;
let radialKeys = null;    // callback tombol angka

export function initUI() {
  $('radial').addEventListener('pointerdown', e => e.stopPropagation());
}

export function setHud(G) {
  const inMenu = G.phase === 'menu' || G.phase === 'won' || G.phase === 'gameWon' || G.phase === 'over';
  $('hud').style.display = inMenu ? 'none' : 'flex';
  $('bottom').style.display = inMenu ? 'none' : 'flex';
  document.body.classList.toggle('bermain', !inMenu);
  const lv = G.level;
  $('hLevel').textContent = lv ? labelLevel(G.levelIdx) : '-';
  $('hName').textContent = lv ? lv.name : '';
  $('hGold').textContent = Math.floor(G.gold);
  $('hLives').textContent = Math.max(0, G.lives);
  $('hWave').textContent = G.waveNo;
  $('hWaves').textContent = G.tanpa ? '∞' : G.totalWaves || 0;
  $('hSkorK').style.display = G.tanpa ? '' : 'none';
  if (G.tanpa) $('hSkor').textContent = Math.round(G.campScore || 0).toLocaleString('id-ID');
  $('hDiff').textContent = G.diffKey && !G.tanpa ? DIFF[G.diffKey].name : '';
  $('btnPause').textContent = G.phase === 'paused' ? '▶' : '❚❚';
  $('btnSpeed').textContent = 'x' + G.speed;
  const next = G.waveNo + 1;
  const left = G.spawnQ.length + G.enemies.length;
  const done = G.waveTotal > 0 && G.waveActive ? Math.max(0, Math.min(1, 1 - left / G.waveTotal)) : 0;
  $('waveFill').style.width = (done * 100).toFixed(1) + '%';
  $('waveLeft').textContent = G.waveActive ? 'Musuh tersisa: ' + left : '';
  $('bottom').classList.toggle('jalan', !!G.waveActive);
  const btn = $('btnStart');
  btn.disabled = G.waveActive || G.waveNo >= G.totalWaves || G.phase !== 'play';
  btn.textContent = G.waveActive ? 'Gelombang berjalan…' : G.waveNo >= G.totalWaves ? 'Semua gelombang selesai' : '▶ Mulai Gelombang ' + next;
  const jeda = G.phase === 'paused', awal = G.phase === 'play' && G.towers.length === 0 && G.waveNo === 0;
  $('hint').textContent = jeda ? '❚❚ Jeda. Ketuk ▶ untuk lanjut' : 'Ketuk lingkaran di peta untuk membangun menara';
  $('hint').style.display = jeda || awal ? 'block' : 'none';
}

export function setSoundIcon(muted) { $('btnSound').textContent = muted ? '🔇' : '🔊'; }

// ---------- menu melingkar ----------
let radialR = 96;
export function openRadial(anchor, items, title, keys = true) {
  const r = $('radial');
  r.innerHTML = '';
  r.classList.add('show');
  radialOpen = true;
  anchorFn = anchor;
  const n = items.length;
  const hp = window.innerWidth < 500 || window.innerHeight < 500;   // layar sempit: lingkaran menu lebih rapat
  r.classList.toggle('kecil', hp);
  const R = hp ? (n > 4 ? 106 : 82) : n > 4 ? 124 : 96;
  radialR = R;
  radialEntries = [];
  const isDis = (it) => (it.isDisabled ? it.isDisabled() : !!it.disabled);
  items.forEach((it, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const b = el('button', 'ro' + (isDis(it) ? ' dis' : '') + (it.warn ? ' warn' : ''));
    radialEntries.push({ b, it });
    b.style.setProperty('--ang', a + 'rad');
    b.style.setProperty('--r', R + 'px');
    b.style.setProperty('--col', it.color || '#fff');
    b.style.animationDelay = (i * 22) + 'ms';
    b.innerHTML = (it.thumb ? '<img src="' + it.thumb + '" alt="">' : '<span class="ico">' + (it.icon || '•') + '</span>')
      + '<span class="lbl">' + it.label + '</span>'
      + (it.cost !== undefined ? '<span class="cost' + (it.disabled ? ' no' : '') + '">' + it.cost + '</span>' : '')
      + (it.key ? '<span class="key">' + it.key + '</span>' : '');
    b.addEventListener('pointerenter', () => { showTip(it.tip || '', b); if (it.onEnter) it.onEnter(); });
    b.addEventListener('pointerleave', () => { hideTip(); if (it.onLeave) it.onLeave(); });
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isDis(it)) { if (it.onDeny) it.onDeny(); return; }
      it.onClick && it.onClick(b);
    });
    r.appendChild(b);
  });
  r.prepend(el('div', 'rgaris'), el('div', 'rtitik'));
  const c = el('div', 'rcenter', title || '');
  r.appendChild(c);
  radialKeys = keys ? items.map(it => it.key).filter(Boolean) : null;
  positionRadial();
}

let radialEntries = [];
// dipanggil tiap frame: tombol ikut menyala/mati begitu gold berubah (tanpa perlu klik ulang)
export function refreshRadial() {
  if (!radialOpen) return;
  for (const { b, it } of radialEntries) {
    const dis = it.isDisabled ? it.isDisabled() : !!it.disabled;
    b.classList.toggle('dis', dis);
    const c = b.querySelector('.cost');
    if (c) c.classList.toggle('no', dis);
  }
}

export function positionRadial() {
  if (!radialOpen || !anchorFn) return;
  const p = anchorFn();
  if (!p) { closeRadial(); return; }
  // jaga lingkaran tombol tetap di dalam layar (penting di HP)
  const kecil = $('radial').classList.contains('kecil'), m = radialR + (kecil ? 34 : 44);
  // di bawah HUD (HUD satu baris saat layar pendek boleh tertutup sedikit)
  const atas = kecil && window.innerHeight > 500 ? $('hud').offsetHeight + radialR + 38 : m;
  const x = Math.min(window.innerWidth - m, Math.max(m, p.x));
  const y = Math.min(window.innerHeight - m - (kecil ? 14 : 0), Math.max(atas, p.y));
  // menu terdorong oleh tepi layar: garis dan titik tetap menunjuk ke lingkaran yang dipilih
  const dx = p.x - x, dy = p.y - y, jauh = Math.hypot(dx, dy), g = $('radial').querySelector('.rgaris'), t = $('radial').querySelector('.rtitik');
  g.style.display = t.style.display = jauh > 14 ? 'block' : 'none';
  g.style.width = jauh + 'px'; g.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)';
  t.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  $('radial').style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
}

let closeHook = null;
export function setCloseHook(fn) { closeHook = fn; }
export function closeRadial() {
  const was = radialOpen;
  radialOpen = false;
  anchorFn = null;
  radialKeys = null;
  $('radial').classList.remove('show');
  hideTip();
  if (was && closeHook) closeHook();
}
export function isRadialOpen() { return radialOpen; }

export function showTip(html, anchorEl) {
  const t = $('tip');
  t.innerHTML = html;
  t.classList.add('show');
  const r = anchorEl.getBoundingClientRect();
  const x = Math.min(window.innerWidth - 240, Math.max(8, r.left + r.width / 2 - 110));
  const y = Math.max(8, r.top - t.offsetHeight - 10);
  t.style.left = x + 'px';
  t.style.top = (y < 8 ? r.bottom + 10 : y) + 'px';
}
export function hideTip() { $('tip').classList.remove('show'); }

export function towerTip(type, lvl, G) {
  const T = TOWERS[type];
  const s = G ? G.stats({ type, lvl }) : null;
  let h = '<div class="tt"><b style="color:' + T.color + '">' + T.name + '</b> <span class="badge">' + ELEM[T.elem].name + '</span></div>';
  h += '<div class="tdesc">' + T.desc + '</div>';
  if (s) {
    h += '<div class="tst">Damage <b>' + Math.round(s.dmg) + '</b> · Tembak tiap <b>' + s.cd.toFixed(2) + 's</b> · Jarak <b>' + s.range + '</b>';
    if (s.shots > 1) h += ' · Peluru <b>' + s.shots + '</b>';
    if (s.splash) h += ' · Ledakan <b>' + s.splash + '</b>';
    if (s.chain) h += ' · Rantai <b>' + s.chain + '</b>';
    if (s.pierce) h += ' · Tembus <b>' + s.pierce + '</b>';
    if (s.slow) h += ' · Melambat <b>' + Math.round(s.slow * 100) + '%</b>';
    if (s.poison) h += ' · Racun <b>' + s.poison + '/dtk</b>';
    h += '</div>';
  }
  return h;
}

// ---------- popup angka / teks melayang ----------
const popupLayer = $('popups');
export function popup(text, x, y, color = '#fff', big = false) {
  const d = el('div', 'pop' + (big ? ' big' : ''), text);
  d.style.color = color;
  popupLayer.appendChild(d);
  d._x = x; d._y = y; d._t = 0;
  setTimeout(() => d.remove(), 1100);
  return d;
}
export function placePopups(project) {
  for (const d of popupLayer.children) {
    d._t = (d._t || 0);
    const p = project(d._x, d._y + (d._t || 0) * 0);
    if (!p) continue;
    d.style.transform = 'translate(' + Math.round(p.x) + 'px,' + Math.round(p.y) + 'px)';
    d._y += 0.6;
  }
}

// ---------- banner besar ----------
export function banner(text, color = '#ffe066') {
  const b = $('banner');
  b.textContent = text;
  b.style.color = color;
  b.classList.remove('go');
  void b.offsetWidth;
  b.classList.add('go');
}

// ---------- info gelombang: teks terbang yang membesar ----------
let wiT = 0;
export function waveInfo(no, total, jumlah, jenis, boss) {
  const b = $('waveInfo');
  b.innerHTML = '<div class="wj">GELOMBANG ' + no + (total === Infinity ? '' : '<small>/' + total + '</small>') + '</div>'
    + '<div class="wt">' + jumlah + ' monster datang!</div>'
    + '<div class="wk">' + jenis.map((j, i) => '<span style="--c:' + j.col + ';animation-delay:' + (0.35 + i * 0.13) + 's"><b>' + j.n + '</b> ' + j.nama + '<i>' + j.sifat + '</i></span>').join('') + '</div>'
    + (boss ? '<div class="wb">⚠ ' + String(boss).toUpperCase() + ' DATANG!</div>' : '');
  b.classList.remove('go'); void b.offsetWidth; b.classList.add('go');
  clearTimeout(wiT); wiT = setTimeout(() => b.classList.remove('go'), 3700);
}
export function hideWaveInfo() { $('waveInfo').classList.remove('go'); $('banner').classList.remove('go'); }

// ---------- layar awal & akhir ----------
export function overlay(title, text, buttons, extraEl) {
  $('ovT').textContent = title;
  $('ovP').textContent = text; $('ovP').style.display = text ? '' : 'none';
  const x = $('ovX');
  x.innerHTML = '';
  if (extraEl) x.appendChild(extraEl);
  const box = $('ovB');
  box.innerHTML = '';
  for (const b of buttons) {
    const e = el('button', b.primary ? 'pri' : b.kelas || '', b.label);
    e.onclick = b.fn;
    box.appendChild(e);
  }
  $('overlay').style.display = 'flex';
}
export function hideOverlay() { $('overlay').style.display = 'none'; }

// pilih dunia (panah kiri-kanan) lalu petanya; kunci() dan bintang() datang dari progres pemain
export function startMenu({ awal, diff, terbuka, bintang, onStart, onTanpa, onPreviewLevel, extraButtons = [] }) {
  const wrap = el('div', 'menuform');
  let pilih = awal, t = Math.floor(awal / 10);
  const dunia = el('div', 'dunia'), kiri = el('button', 'pn', '‹'), kanan = el('button', 'pn', '›'), nama = el('div', 'dn'), titik = el('div', 'dt'), petak = el('div', 'petak');
  kiri.setAttribute('aria-label', 'Dunia sebelumnya'); kanan.setAttribute('aria-label', 'Dunia berikutnya');
  dunia.append(kiri, nama, kanan);
  const gambar = () => {
    const T = TEMA[t], buka = terbuka(t * 10);
    wrap.style.setProperty('--dc', T.col);
    let b = 0; for (let n = 0; n < 10; n++) b += bintang(t * 10 + n);
    nama.innerHTML = '<b>' + T.ikon + ' ' + T.nama + '</b><small>Dunia ' + (t + 1) + '/10 · ' + T.tingkat + ' · ★ ' + b + '/30</small>';
    titik.innerHTML = TEMA.map((_, i) => '<i class="' + (i === t ? 'ini' : '') + (terbuka(i * 10) ? '' : ' kunci') + '"></i>').join('');
    petak.innerHTML = '';
    for (let n = 0; n < 10; n++) {
      const i = t * 10 + n, ok = terbuka(i), s = bintang(i);
      const e = el('button', 'pt' + (ok ? '' : ' kunci') + (i === pilih ? ' ini' : '') + (n === 9 ? ' raja' : ''), ok ? '<b>' + (n + 1) + '</b><span>' + '★'.repeat(s) + '<em>' + '★'.repeat(3 - s) + '</em></span>' : '<b>🔒</b><span>' + (n + 1) + '</span>');
      e.setAttribute('aria-label', 'Peta ' + labelLevel(i) + (ok ? '' : ' terkunci'));
      e.disabled = !ok;
      e.onclick = () => { pilih = i; gambar(); if (onPreviewLevel) onPreviewLevel(i); };
      petak.appendChild(e);
    }
    ket.textContent = buka ? (n9(t) ? '' : 'Peta 10 dijaga raja. Dunia berikutnya terbuka setelah peta 5.') : 'Selesaikan peta 5 di ' + TEMA[t - 1].nama + ' untuk membuka dunia ini.';
    kiri.disabled = t === 0; kanan.disabled = t === 9;
    const mulai = document.querySelector('#ovB .pri');
    if (mulai && wrap.isConnected) { mulai.disabled = !buka; mulai.textContent = buka ? 'Main ' + labelLevel(pilih) : 'Masih terkunci'; }
  };
  const n9 = (x) => x === 9;
  const ket = el('div', 'sub');
  const geser = (d) => { t = Math.max(0, Math.min(9, t + d));
    // pilih peta terbuka paling jauh di dunia ini
    if (terbuka(t * 10)) { pilih = t * 10; for (let n = 1; n < 10; n++) if (terbuka(t * 10 + n)) pilih = t * 10 + n; }
    gambar(); if (onPreviewLevel) onPreviewLevel(terbuka(t * 10) ? pilih : t * 10);
  };
  kiri.onclick = () => geser(-1); kanan.onclick = () => geser(1);
  // geser jari kiri-kanan juga bisa
  let sx = null;
  wrap.addEventListener('pointerdown', e => { sx = e.clientX; });
  wrap.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 60) geser(e.clientX < sx ? 1 : -1); sx = null; });
  gambar();
  wrap.append(dunia, titik, petak, ket);
  const row = el('div', 'opt');
  for (const k of Object.keys(DIFF)) row.appendChild(el('label', '', '<input type="radio" name="diff" value="' + k + '"' + (k === diff ? ' checked' : '') + '>' + DIFF[k].name));
  wrap.appendChild(row);
  overlay('Amajing Defender', '', [
    { label: 'Mulai bermain', primary: true, fn: () => onStart(pilih, (document.querySelector('input[name=diff]:checked') || { value: 'normal' }).value) },
    { label: '♾️ Tanpa Batas', kelas: 'tanpa', fn: onTanpa },
    ...extraButtons
  ], wrap);
  gambar();
}

export function setStartEnabled() {}

export function flashCoin() {
  const c = $('hGold');
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
export function flashLives() {
  const c = $('hLives');
  c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
}
