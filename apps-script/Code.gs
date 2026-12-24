// Papan skor Amajing Defender (Google Apps Script + Google Sheet).
// Deploy: lihat README.md di folder ini. Tempel URL Web App ke SCORE_URL di js/scores.js.

const SHEET_NAME = 'Skor';
const MAX_SCORE = 2000000;     // skor di atas ini dianggap tidak wajar dan ditolak
const MAX_NAME = 16;

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(SHEET_NAME);
    sh.appendRow(['waktu', 'nama', 'skor', 'level', 'kesulitan', 'menang']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// POST: simpan satu skor
function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const name = String(d.name || 'Pemain').replace(/[\r\n\t]/g, ' ').trim().slice(0, MAX_NAME) || 'Pemain';
    const score = Math.floor(Number(d.score));
    if (!isFinite(score) || score < 0 || score > MAX_SCORE) return json_({ ok: false, error: 'skor tidak valid' });
    const level = Math.max(0, Math.min(10, Math.floor(Number(d.level) || 0)));
    const diff = String(d.diff || 'normal').slice(0, 10);
    const won = d.won ? 'ya' : 'tidak';
    sheet_().appendRow([new Date(), name, score, level, diff, won]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

// GET ?action=top&n=10 : 10 besar, skor tertinggi di atas
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || 'top';
  const n = Math.max(1, Math.min(50, parseInt((e && e.parameter && e.parameter.n) || '10', 10)));
  if (action !== 'top') return json_({ ok: false, error: 'aksi tidak dikenal' });
  const sh = sheet_();
  const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues() : [];
  const list = rows
    .map(r => ({ name: String(r[1]), score: Number(r[2]), level: Number(r[3]), diff: String(r[4]), won: r[5] === 'ya' }))
    .filter(x => isFinite(x.score))
    .sort((a, b) => b.score - a.score)
    .slice(0, n);
  return json_(list);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
