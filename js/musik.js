// Pemutar musik latar. Lagunya digubah di musik-kerja.js (Web Worker) sekali saja, lalu diputar berulang.
import { sambungan } from './audio.js';

const jadi = {}, tunggu = {};
let kerja = null;
export function siapkan(nama) {
  if (jadi[nama]) return Promise.resolve(jadi[nama]);
  if (!tunggu[nama]) {
    const T = tunggu[nama] = {};
    T.janji = new Promise((ok, gagal) => { T.ok = ok; T.gagal = gagal; });
    if (!kerja) {
      kerja = new Worker(new URL('./musik-kerja.js', import.meta.url));
      kerja.onmessage = ({ data: d }) => { jadi[d.nama] = d; tunggu[d.nama].ok(d); };
      kerja.onerror = () => { for (const k in tunggu) tunggu[k].gagal(new Error('musik')); };
    }
    kerja.postMessage(nama);
  }
  return tunggu[nama].janji;
}
function keBuffer(ac, d) {
  if (!d.buf) { d.buf = ac.createBuffer(2, d.L.length, d.hz); d.buf.getChannelData(0).set(d.L); d.buf.getChannelData(1).set(d.R); d.L = d.R = null; }
  return d.buf;
}

// ---------- pemutar ----------
let nyala = true, kini = null, minta = null, pelan = false, ruang = null;
try { nyala = localStorage.getItem('td_musik') !== '0'; } catch (e) { /* abaikan */ }
const KERAS = 0.85;

function padamkan(p, ac, lama) {
  p.g.gain.cancelScheduledValues(ac.currentTime);
  p.g.gain.setTargetAtTime(0, ac.currentTime, lama / 4);
  p.s.stop(ac.currentTime + lama * 1.6);
}
// dipanggil berkala: nama lagu (atau null untuk diam) dan apakah sedang jeda
export function suasana(nama, jeda = false) {
  const mau = nyala ? nama : null, S = sambungan();
  if (!S || S.ac.state !== 'running') return;
  const { ac, keluar } = S;
  if (!ruang) { ruang = ac.createGain(); ruang.gain.value = KERAS; ruang.connect(keluar); }
  if (jeda !== pelan) { pelan = jeda; ruang.gain.setTargetAtTime(jeda ? KERAS * 0.35 : KERAS, ac.currentTime, 0.25); }
  if (mau === minta) return;
  minta = mau;
  if (!mau) { if (kini) padamkan(kini, ac, 0.9); kini = null; return; }
  siapkan(mau).then(d => {
    if (minta !== mau || (kini && kini.nama === mau)) return;
    if (kini) padamkan(kini, ac, mau === 'tenang' ? 2 : 0.7);
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = keBuffer(ac, d); s.loop = true;
    g.gain.setValueAtTime(0, ac.currentTime);
    g.gain.linearRampToValueAtTime(1, ac.currentTime + (mau === 'tenang' ? 1.6 : 0.35));
    s.connect(g); g.connect(ruang); s.start();
    kini = { nama: mau, s, g };
  }).catch(() => { /* perangkat tanpa dukungan: main tanpa musik */ });
}
export function musikNyala() { return nyala; }
export function aturMusik(v) { nyala = v; try { localStorage.setItem('td_musik', v ? '1' : '0'); } catch (e) { /* abaikan */ } }
export const cek = () => ({ kini: kini && kini.nama, minta, pelan, siap: Object.keys(jadi) });
