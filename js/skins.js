// Katalog skin tower dan dompet koin.
// Koin memakai SDK portal (window.amajing, localStorage yang sama di github.io).
// Jika portal tidak ada (uji lokal), dipakai dompet lokal sendiri.
// Skin BUKAN sekadar ganti warna: tiap id punya model 3D sendiri (lihat menara.js).
import { TOWERS, TOWER_KEYS } from './data.js';

// skin tema per tower. 'mult' mengatur harga (harga = biaya tower x mult), 'alas' = alas bertema (figur.js).
// id lama (tentara, badut, anime, dokter, merlin, steampunk) dipertahankan agar pembelian lama tetap berlaku.
const KLASIK_ALAS = { arrow: 'rumput', rapid: 'baja', spread: 'kayu', bomb: 'batu', frost: 'salju', venom: 'malam', bolt: 'batu', sniper: 'rumput' };
const SKIN_LIST = {
  arrow: [
    { id: 'tentara', alas: 'rumput', name: 'Ranger Rimba', mult: 1.0, desc: 'Pasukan rimba berseragam loreng: helm, kacamata debu, dan ransel radio berantena.' },
    { id: 'badut', alas: 'sirkus', name: 'Badut Bidik Jitu', mult: 1.1, desc: 'Badut bertopi tinggi, rambut oranye keriting, sepatu kebesaran. Lucu, tapi tidak pernah meleset.' },
    { id: 'anime', alas: 'jepang', name: 'Sakura Senja', mult: 1.4, desc: 'Gadis pemanah kuil berambut merah muda panjang, hakama merah, dan pita besar.' },
    { id: 'samurai', alas: 'jepang', name: 'Ronin Tanduk Emas', mult: 1.6, desc: 'Samurai berzirah merah, helm kabuto bertanduk emas, topeng rahang, dan busur panjang.' },
    { id: 'arjuna', alas: 'emas', name: 'Arjuna Sang Pemanah', mult: 1.8, desc: 'Ksatria pewayangan dengan mahkota emas, kain batik kawung, dan busur pusaka.' }
  ],
  rapid: [
    { id: 'tentara', alas: 'baja', name: 'Komando Baja', mult: 1.2, desc: 'Prajurit garis depan: loreng, rompi penuh magazin, dan senapan serbu.' },
    { id: 'badut', alas: 'sirkus', name: 'Si Tukang Semprot', mult: 1.1, desc: 'Badut hijau-ungu dengan pistol air raksasa. Basah semua!' },
    { id: 'koboi', alas: 'pasir', name: 'Koboi Gatling', mult: 1.4, desc: 'Koboi berponco dan berkumis tebal, menenteng gatling kuningan yang berputar.' },
    { id: 'anime', alas: 'neon', name: 'Neko Siber', mult: 1.5, desc: 'Idola masa depan: rambut ungu, headphone telinga kucing menyala, dan blaster neon.' },
    { id: 'astronot', alas: 'malam', name: 'Kapten Orbit', mult: 1.7, desc: 'Astronot berhelm kaca dengan ransel oksigen dan senapan laser.' }
  ],
  spread: [
    { id: 'tentara', alas: 'rumput', name: 'Grenadir Hutan', mult: 1.1, desc: 'Pasukan pelontar granat berseragam loreng lengkap.' },
    { id: 'badut', alas: 'sirkus', name: 'Badut Konfeti', mult: 1.1, desc: 'Badut merah muda bertopi bowler, menembakkan terompet belang-belang.' },
    { id: 'koki', alas: 'lab', name: 'Chef Cabai Setan', mult: 1.3, desc: 'Koki galak berkumis lancip. Pelurunya cabai paling pedas di dapur.' },
    { id: 'anime', alas: 'jepang', name: 'Kapten Rambut Api', mult: 1.5, desc: 'Petualang berambut api jabrik, kacamata penerbang, dan syal kuning berkibar.' },
    { id: 'bajak', alas: 'kayu', name: 'Kapten Janggut Hitam', mult: 1.6, desc: 'Bajak laut bertopi tiga sudut, penutup mata, janggut lebat, dan senapan corong emas.' }
  ],
  bomb: [
    { id: 'tentara', alas: 'rumput', name: 'Howitzer Rimba', mult: 1.1, desc: 'Meriam lapangan loreng dengan perisai baja, roda karet, dan peluru tajam.' },
    { id: 'badut', alas: 'sirkus', name: 'Meriam Sirkus', mult: 1.1, desc: 'Meriam belang merah-putih berlampu, lengkap dengan balon dan bola sirkus.' },
    { id: 'bajak', alas: 'kayu', name: 'Meriam Kapal Hantu', mult: 1.3, desc: 'Meriam besi kapal bajak laut, tong mesiu, dan bendera tengkorak.' },
    { id: 'roket', alas: 'neon', name: 'Peluncur Komet', mult: 1.5, desc: 'Peluncur empat roket masa depan dengan radar dan cincin energi.' },
    { id: 'naga', alas: 'emas', name: 'Naga Murka', mult: 1.8, desc: 'Meriam berkepala naga hijau bertanduk emas. Apinya keluar dari mulut!' }
  ],
  frost: [
    { id: 'badut', alas: 'permen', name: 'Pesulap Kelap-Kelip', mult: 1.1, desc: 'Badut pesulap berambut biru dengan tongkat bintang.' },
    { id: 'salju', alas: 'salju', name: 'Si Bola Salju', mult: 1.3, desc: 'Manusia salju bertopi tinggi, hidung wortel, dan syal belang. Tongkatnya kepingan salju.' },
    { id: 'anime', alas: 'malam', name: 'Bintang Lavender', mult: 1.5, desc: 'Gadis ajaib berambut lavender panjang dengan tongkat bintang bersayap.' },
    { id: 'ratu', alas: 'salju', name: 'Ratu Kristal Abadi', mult: 1.8, desc: 'Ratu es bermahkota kristal, kepang platina, dan gaun bersisik es.' }
  ],
  venom: [
    { id: 'dokter', alas: 'lab', name: 'Dokter Dosis Tinggi', mult: 1.2, desc: 'Dokter berjas putih, masker bedah, cermin kepala, stetoskop, dan suntikan.' },
    { id: 'labu', alas: 'labu', name: 'Raja Labu Malam', mult: 1.4, desc: 'Kepala labu menyala dengan jubah compang-camping dan ramuan oranye.' },
    { id: 'merlin', alas: 'malam', name: 'Merlin Sang Mahaguru', mult: 1.5, desc: 'Penyihir tua berjenggot putih sampai pinggang, topi bintang, dan tongkat kayu.' },
    { id: 'wabah', alas: 'batu', name: 'Dokter Wabah', mult: 1.7, desc: 'Topeng paruh burung, kacamata merah menyala, topi lebar, dan lentera racun.' }
  ],
  bolt: [
    { id: 'steampunk', alas: 'kayu', name: 'Mesin Uap Tesla', mult: 1.3, desc: 'Kuningan dan tembaga, gir berputar, pengukur tekanan, dan kepulan uap.' },
    { id: 'permen', alas: 'permen', name: 'Lolipop Setrum', mult: 1.2, desc: 'Lolipop spiral raksasa di atas kue cokelat. Manis di mata, menyengat di badan.' },
    { id: 'robot', alas: 'baja', name: 'Robo Volt', mult: 1.5, desc: 'Robot biru berwajah layar dengan kumparan listrik di kepala.' },
    { id: 'badai', alas: 'malam', name: 'Awan Dewa Petir', mult: 1.7, desc: 'Awan badai melayang di atas batu bertulis, petir menyambar tanpa henti.' }
  ],
  sniper: [
    { id: 'tentara', alas: 'pasir', name: 'Elang Gurun', mult: 1.1, desc: 'Penembak jitu gurun: loreng pasir, helm, dan ransel, tiarap di balik karung pasir.' },
    { id: 'salju', alas: 'salju', name: 'Hantu Arktik', mult: 1.2, desc: 'Jubah salju putih, tudung bulu, dan kacamata ski. Hampir tidak terlihat.' },
    { id: 'agen', alas: 'baja', name: 'Agen Fedora', mult: 1.4, desc: 'Agen rahasia berjas hitam dan fedora, senapan berperedam, dan koper misterius.' },
    { id: 'anime', alas: 'neon', name: 'Neko Railgun', mult: 1.6, desc: 'Idola siber tiarap dengan senapan rel elektromagnetik.' }
  ]
};

// Setiap tower punya skin Klasik (gratis) + skin tema di SKIN_LIST.
export const SKIN_CATALOG = {};
for (const k of TOWER_KEYS) {
  const T = TOWERS[k];
  SKIN_CATALOG[k] = [{ id: 'klasik', name: 'Klasik', price: 0, alas: KLASIK_ALAS[k], desc: 'Tampilan asli tower.' }];
  for (const s of SKIN_LIST[k]) {
    SKIN_CATALOG[k].push({ id: s.id, name: s.name, desc: s.desc, alas: s.alas, price: Math.max(20, Math.round(T.cost * s.mult / 5) * 5) });
  }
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
