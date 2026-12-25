// Papan skor dan statistik Amajing Defender (Google Apps Script + Google Sheet).
// Deploy: lihat README.md di folder ini. Tempel URL Web App ke SCORE_URL di js/scores.js.

const MAX_SCORE = 50000000;    // skor di atas ini dianggap tidak wajar dan ditolak
const MAX_NAME = 16;
const MENARA = ['arrow', 'rapid', 'spread', 'bomb', 'frost', 'venom', 'bolt', 'sniper'];
const LEMBAR = {
  Skor: ['waktu', 'nama', 'skor', 'gelombang', 'detik', 'run'],
  Statistik: ['waktu', 'mode', 'level', 'kesulitan', 'hasil', 'gelombang', 'detik'].concat(MENARA.map(m => 'gold_' + m))
};

function sheet_(nama) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(nama);
  if (!sh) { sh = ss.insertSheet(nama); sh.appendRow(LEMBAR[nama]); sh.setFrozenRows(1); }
  return sh;
}
function angka_(v, max) { const n = Math.floor(Number(v)); return isFinite(n) ? Math.max(0, Math.min(max, n)) : 0; }
// teks dari luar tidak boleh terbaca sebagai rumus oleh Sheet
function teks_(v, n) { return String(v == null ? '' : v).replace(/[\r\n\t]/g, ' ').replace(/^[=+\-@\s]+/, '').slice(0, n); }

function doPost(e) {
  const kunci = LockService.getScriptLock();
  try {
    kunci.waitLock(8000);
    const d = JSON.parse(e.postData.contents || '{}');
    if (d.jenis === 'stat') {
      const b = d.belanja || {};
      sheet_('Statistik').appendRow([new Date(), d.mode === 'tanpa' ? 'tanpa' : 'level', angka_(d.level, 100) + 1, teks_(d.diff, 10), teks_(d.hasil, 10), angka_(d.wave, 9999), angka_(d.detik, 86400)].concat(MENARA.map(m => angka_(b[m], 1e7))));
      return json_({ ok: true });
    }
    const skor = Math.floor(Number(d.score));
    if (!isFinite(skor) || skor < 0 || skor > MAX_SCORE) return json_({ ok: false, error: 'skor tidak valid' });
    sheet_('Skor').appendRow([new Date(), teks_(d.name, MAX_NAME) || 'Pemain', skor, angka_(d.wave, 9999), angka_(d.detik, 86400), teks_(d.run, 20)]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally { kunci.releaseLock(); }
}

function isi_(nama) { const sh = sheet_(nama), n = sh.getLastRow() - 1; return n > 0 ? sh.getRange(2, 1, n, LEMBAR[nama].length).getValues() : []; }

// GET ?action=top&n=5 : skor tertinggi mode Tanpa Batas.  GET ?action=stat : ringkasan semua pemain
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (p.action === 'stat') {
    const r = isi_('Statistik'), rata = a => a.length ? a.reduce((x, y) => x + Number(y), 0) / a.length : 0;
    const kalah = r.filter(x => x[1] === 'level' && x[4] === 'kalah'), tanpa = r.filter(x => x[1] === 'tanpa' && x[4] !== 'berhenti'), belanja = {};
    MENARA.forEach((m, i) => { belanja[m] = Math.round(rata(r.map(x => x[7 + i]))); });
    return json_({ main: r.length, menang: r.filter(x => x[4] === 'menang').length, kalah: kalah.length, levelKalah: rata(kalah.map(x => x[2])), waveKalah: rata(kalah.map(x => x[5])), detikKalah: rata(kalah.map(x => x[6])),
      tanpa: tanpa.length, waveTanpa: rata(tanpa.map(x => x[5])), detikTanpa: rata(tanpa.map(x => x[6])), belanja: belanja });
  }
  const n = Math.max(1, Math.min(50, parseInt(p.n || '5', 10) || 5)), ada = {};
  return json_(isi_('Skor').map(r => ({ name: String(r[1]), score: Number(r[2]), wave: Number(r[3]), detik: Number(r[4]), run: String(r[5]) }))
    .sort((a, b) => b.score - a.score).filter(x => !x.run || (!ada[x.run] && (ada[x.run] = true))).slice(0, n));
}

function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
