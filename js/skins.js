// Katalog skin tower dan dompet koin.
// Koin memakai SDK portal (window.amajing, localStorage yang sama di github.io).
// Jika portal tidak ada (uji lokal), dipakai dompet lokal sendiri.
import { TOWERS, TOWER_KEYS } from './data.js';

// gaya dekorasi tambahan di pedestal (lihat models.js addStyle)
const THEMES = {
  lucu:   { name: 'Lucu',   mult: 0.6, color: '#ffb3d1', accent: '#8ff0d0', style: 'pompom' },
  galak:  { name: 'Galak',  mult: 1.0, color: '#2a2a33', accent: '#ff3b3b', style: 'spiky' },
  estetik:{ name: 'Estetik',mult: 1.3, color: '#f7f2e6', accent: '#d4af37', style: 'gold' },
  neon:   { name: 'Neon',   mult: 1.5, color: '#1b2140', accent: '#00f0ff', style: 'neon' }
};

// Setiap tower punya skin Klasik (gratis) + 4 skin berbayar.
export const SKIN_CATALOG = {};
for (const k of TOWER_KEYS) {
  const T = TOWERS[k];
  const list = [{ id: 'klasik', name: 'Klasik', price: 0, pal: { color: T.color, accent: T.accent }, style: 'none' }];
  for (const tid of Object.keys(THEMES)) {
    const th = THEMES[tid];
    list.push({
      id: tid, name: th.name, price: Math.max(20, Math.round(T.cost * th.mult / 5) * 5),
      pal: { color: th.color, accent: th.accent }, style: th.style
    });
  }
  // skin ke-5: varian cerah untuk tiap tower (warna dari tower sendiri)
  list.push({ id: 'pelangi', name: 'Pelangi', price: Math.round(T.cost * 1.1 / 5) * 5, pal: { color: T.color, accent: '#ff5fd2' }, style: 'pompom' });
  SKIN_CATALOG[k] = list;
}

export function getSkin(type, id) {
  const list = SKIN_CATALOG[type] || [];
  return list.find(s => s.id === id) || list[0];
}

// ---------- dompet ----------
const LOCAL_KEY = 'td_wallet';
function localWallet() {
  try {
    const w = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
    if (w && typeof w.coins === 'number') return w;
  } catch (e) { /* abaikan */ }
  return { coins: 400, owned: [] };
}
function saveLocal(w) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(w)); } catch (e) { /* abaikan */ } }

export function hasPortal() { return !!(window.amajing && window.amajing.ubah); }

export function coins() {
  if (hasPortal()) return Math.floor(window.amajing.koin());
  return localWallet().coins;
}

function skinKey(type, id) { return 'td-skin-' + type + '-' + id; }

export function owned(type, id) {
  if (id === 'klasik') return true;
  if (hasPortal()) {
    const d = window.amajing.baca();
    return !!(d.punya && d.punya.indexOf(skinKey(type, id)) > -1);
  }
  return localWallet().owned.indexOf(skinKey(type, id)) > -1;
}

// membeli skin: koin dikurangi, kepemilikan dicatat. Mengembalikan true jika berhasil.
export function buy(type, id) {
  const s = getSkin(type, id);
  if (!s || owned(type, id)) return false;
  const key = skinKey(type, id);
  if (hasPortal()) {
    return !!window.amajing.ubah(d => {
      if (d.koin < s.price) return false;
      d.koin -= s.price;
      d.punya = d.punya || [];
      d.punya.push(key);
      d.riwayat = d.riwayat || [];
      d.riwayat.unshift({ t: Date.now(), n: -s.price, s: 'Beli skin ' + s.name });
      return true;
    });
  }
  const w = localWallet();
  if (w.coins < s.price) return false;
  w.coins -= s.price;
  w.owned.push(key);
  saveLocal(w);
  return true;
}

// skin yang dipakai (per tipe tower)
const EQUIP_KEY = 'td_equip';
export function equipped(type) {
  try {
    const e = JSON.parse(localStorage.getItem(EQUIP_KEY) || '{}');
    const id = e[type];
    if (id && owned(type, id)) return id;
  } catch (e) { /* abaikan */ }
  return 'klasik';
}
export function equip(type, id) {
  if (!owned(type, id)) return false;
  let e = {};
  try { e = JSON.parse(localStorage.getItem(EQUIP_KEY) || '{}'); } catch (err) { e = {}; }
  e[type] = id;
  try { localStorage.setItem(EQUIP_KEY, JSON.stringify(e)); } catch (err) { /* abaikan */ }
  return true;
}
