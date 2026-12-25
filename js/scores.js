// Papan skor: simpan lokal (localStorage) dan, jika SCORE_URL diisi, kirim & ambil dari server (Apps Script).
// Cara memasang server: lihat apps-script/README.md (deploy sekali, lalu tempel URL di bawah).
export const SCORE_URL = '';

const KEY = 'td_scores';

function readLocal() {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; }
}
function writeLocal(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* abaikan */ }
}

export function localTop(n = 10) {
  return readLocal().sort((a, b) => b.score - a.score).slice(0, n);
}

// entry: { name, score, level, diff, won, t }
export async function submit(entry) {
  // satu permainan = satu baris: simpan ulang di level berikutnya menggantikan skor lamanya
  const list = readLocal().filter(x => !entry.run || x.run !== entry.run);
  list.push(entry);
  list.sort((a, b) => b.score - a.score);
  writeLocal(list.slice(0, 50));
  if (!SCORE_URL) return { ok: true, remote: false };
  try {
    const r = await fetch(SCORE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // text/plain agar tidak perlu preflight CORS
      body: JSON.stringify(entry)
    });
    const j = await r.json();
    return { ok: !!j.ok, remote: true };
  } catch (e) {
    return { ok: false, remote: true };
  }
}

export async function top(n = 10) {
  if (!SCORE_URL) return localTop(n);
  try {
    const r = await fetch(SCORE_URL + '?action=top&n=' + n);
    const j = await r.json();
    return Array.isArray(j) ? j : localTop(n);
  } catch (e) {
    return localTop(n);
  }
}
