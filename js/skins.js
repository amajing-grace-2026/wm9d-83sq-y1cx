// Katalog skin tower dan dompet koin.
// Koin memakai SDK portal (window.amajing, localStorage yang sama di github.io).
// Jika portal tidak ada (uji lokal), dipakai dompet lokal sendiri.
// Skin BUKAN sekadar ganti warna: tiap id punya model 3D sendiri (lihat models.js, COSTUME_*).
import { TOWERS, TOWER_KEYS } from './data.js';

// skin tema per tower. 'mult' mengatur harga (harga = biaya tower x mult).
const SKIN_LIST = {
  arrow: [
    { id: 'tentara', name: 'Ranger Rimba Loreng', mult: 1.0, desc: 'Pemanah pasukan hutan: seragam loreng, helm, rompi taktis, dan tas punggung.' },
    { id: 'badut', name: 'Panah Badut Sirkus', mult: 1.1, desc: 'Badut pemanah dengan wig pelangi, hidung merah, dan kerah renda. Panahnya tetap tajam.' },
    { id: 'anime', name: 'Pemanah Anime Kaze', mult: 1.4, desc: 'Rambut biru runcing ala anime, mata besar berkilau, dan syal merah yang berkibar.' }
  ],
  rapid: [
    { id: 'tentara', name: 'Komando Baja', mult: 1.2, desc: 'Prajurit komando lengkap: helm, rompi, magazin cadangan, dan senapan serbu.' },
    { id: 'badut', name: 'Badut Penyemprot Dor', mult: 1.1, desc: 'Badut dengan wig kuning-ungu dan senapan semprot air. Dor dor, basah semua!' },
    { id: 'anime', name: 'Penembak Anime Neo', mult: 1.4, desc: 'Gaya anime futuristik: rambut biru runcing, mata besar, dan jaket sekolah.' }
  ],
  spread: [
    { id: 'tentara', name: 'Pasukan Pelontar', mult: 1.2, desc: 'Pelontar pasukan: seragam loreng dengan rompi dan helm baja.' },
    { id: 'badut', name: 'Pelontar Konfeti Sirkus', mult: 1.1, desc: 'Badut pelontar konfeti dengan wig warna-warni dan kerah renda besar.' },
    { id: 'anime', name: 'Pelontar Anime Sakura', mult: 1.4, desc: 'Pelontar gaya anime dengan rambut biru runcing dan rok lipit.' }
  ],
  bomb: [
    { id: 'tentara', name: 'Meriam Loreng Hutan', mult: 1.2, desc: 'Meriam kamuflase hutan. Tabung dan kereta dicat loreng, seperti meriam lapangan sungguhan.' },
    { id: 'badut', name: 'Meriam Konfeti Sirkus', mult: 1.1, desc: 'Meriam konfeti dengan tabung belang merah, mulut terompet biru, dan konfeti beterbangan.' }
  ],
  frost: [
    { id: 'badut', name: 'Penyihir Badut', mult: 1.2, desc: 'Penyihir dengan topi badut merah, hidung bola, dan jubah belang putih.' },
    { id: 'anime', name: 'Penyihir Anime Kristal', mult: 1.4, desc: 'Penyihir gaya anime: rambut biru runcing, mata besar, dan tanpa topi.' }
  ],
  venom: [
    { id: 'dokter', name: 'Dokter Laboratorium', mult: 1.3, desc: 'Dokter ahli kimia: jas lab putih, kacamata, stetoskop, dan papan catatan.' },
    { id: 'merlin', name: 'Merlin Jenggot Panjang', mult: 1.5, desc: 'Penyihir tua berjenggot putih panjang, topi biru berbintang, dan jubah ungu.' }
  ],
  bolt: [
    { id: 'steampunk', name: 'Tesla Steampunk Uap', mult: 1.4, desc: 'Menara listrik bergaya steampunk: kuningan, gir berputar, tabung tembaga, dan uap.' }
  ],
  sniper: [
    { id: 'tentara', name: 'Penembak Jitu Gurun', mult: 1.3, desc: 'Penembak jitu tiarap dengan seragam gurun dan helm. Senapan bipod di atas karung pasir.' }
  ]
};

// Setiap tower punya skin Klasik (gratis) + skin tema di SKIN_LIST.
export const SKIN_CATALOG = {};
for (const k of TOWER_KEYS) {
  const T = TOWERS[k];
  const list = [{ id: 'klasik', name: 'Klasik', price: 0, pal: { color: T.color, accent: T.accent }, style: 'none', desc: 'Tampilan asli tower.' }];
  for (const s of (SKIN_LIST[k] || [])) {
    list.push({
      id: s.id, name: s.name, desc: s.desc,
      price: Math.max(20, Math.round(T.cost * s.mult / 5) * 5),
      pal: { color: T.color, accent: T.accent }, style: 'none'
    });
  }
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
