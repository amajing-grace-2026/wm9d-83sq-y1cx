// Statistik permainan: level berapa pemain kalah, berapa lama, dan gold yang dibelanjakan per jenis menara.
// Tanpa nama dan tanpa data pribadi. Tersimpan di perangkat; ikut terkirim ke Sheet pemilik game hanya jika SCORE_URL diisi.
import { SCORE_URL, kirim } from './scores.js';
const KEY = 'td_stat';
export function semua() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
// d: { mode: 'level'|'tanpa', level: 0..99, diff, hasil: 'menang'|'kalah'|'berhenti', wave, detik, belanja: {jenis: gold}, dibangun: {jenis: jumlah} }
export function catat(d) {
  const l = semua(); l.push(d);
  try { localStorage.setItem(KEY, JSON.stringify(l.slice(-300))); } catch (e) { /* abaikan */ }
  if (SCORE_URL) kirim({ jenis: 'stat', ...d }).catch(() => { /* tidak penting */ });
}
export function ringkas(l) {
  const rata = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  const kalah = l.filter(d => d.mode === 'level' && d.hasil === 'kalah'), tanpa = l.filter(d => d.mode === 'tanpa' && d.hasil !== 'berhenti');
  const belanja = {};
  for (const d of l) for (const k in d.belanja) belanja[k] = (belanja[k] || 0) + d.belanja[k];
  for (const k in belanja) belanja[k] = Math.round(belanja[k] / l.length);
  return { main: l.length, menang: l.filter(d => d.hasil === 'menang').length, kalah: kalah.length, levelKalah: rata(kalah.map(d => d.level + 1)), waveKalah: rata(kalah.map(d => d.wave)), detikKalah: rata(kalah.map(d => d.detik)),
    tanpa: tanpa.length, waveTanpa: rata(tanpa.map(d => d.wave)), detikTanpa: rata(tanpa.map(d => d.detik)), belanja };
}
// ringkasan dari server (semua pemain) kalau terpasang, kalau tidak dari perangkat ini
export async function ambil() {
  if (SCORE_URL) try { const j = await (await fetch(SCORE_URL + '?action=stat')).json(); if (j && j.main !== undefined) return { ...j, server: true }; } catch (e) { /* pakai data lokal */ }
  return ringkas(semua());
}
