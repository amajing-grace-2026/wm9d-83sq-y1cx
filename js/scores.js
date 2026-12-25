// Papan 5 teratas mode Tanpa Batas. Disimpan di perangkat, dan jika SCORE_URL diisi juga dikirim ke server (Apps Script).
// Cara memasang server: lihat apps-script/README.md (deploy sekali, lalu tempel URL di bawah).
export const SCORE_URL = '';

const KEY = 'td_tanpa';
function readLocal() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
export function localTop(n = 5) { return readLocal().sort((a, b) => b.score - a.score).slice(0, n); }

export async function kirim(data) {
  const r = await fetch(SCORE_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });   // text/plain agar tidak perlu preflight CORS
  return r.json();
}
// entry: { name, score, wave, detik, t, run }
export async function submit(entry) {
  const list = readLocal().filter(x => x.run !== entry.run);
  list.push(entry);
  list.sort((a, b) => b.score - a.score);
  try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, 30))); } catch (e) { /* abaikan */ }
  if (!SCORE_URL) return { ok: true, remote: false };
  try { return { ok: !!(await kirim({ jenis: 'skor', ...entry })).ok, remote: true }; } catch (e) { return { ok: false, remote: true }; }
}
export async function top(n = 5) {
  if (!SCORE_URL) return localTop(n);
  try { const j = await (await fetch(SCORE_URL + '?action=top&n=' + n)).json(); return Array.isArray(j) ? j : localTop(n); } catch (e) { return localTop(n); }
}
