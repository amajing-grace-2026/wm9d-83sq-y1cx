# Papan 5 teratas dan statistik pemain Amajing Defender

Skor disimpan di Google Sheet milikmu lewat Google Apps Script. Gratis, tanpa server sendiri.

## Pasang (sekali saja)
1. Buka https://sheets.new dan beri nama, misalnya "Amajing Defender - Skor".
2. Menu **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs` yang ada, lalu tempel seluruh isi file `Code.gs` dari folder ini. Simpan.
4. Klik **Terapkan → Deployment baru**. Jenis: **Aplikasi web**.
   - Jalankan sebagai: **Saya**
   - Siapa yang punya akses: **Siapa saja**
5. Klik **Terapkan**, setujui izin, lalu salin **URL Aplikasi web** (berakhiran `/exec`).
6. Buka `js/scores.js`, isi konstanta:
   ```js
   export const SCORE_URL = 'URL_YANG_TADI_DISALIN';
   ```
7. Push ulang game. Papan skor akan memakai server.

Setelah terpasang, Sheet berisi dua lembar:
- **Skor**: skor mode Tanpa Batas (5 teratas tampil di game).
- **Statistik**: satu baris per permainan, tanpa nama. Isinya level, hasil (menang, kalah, berhenti), gelombang, lama main, dan gold per jenis menara. Ringkasannya juga tampil di game: Papan skor → Statistik.

Tanpa langkah 6, papan skor tetap jalan tapi hanya tersimpan di browser masing-masing.

## Catatan keamanan
- Skor dihitung di browser, jadi pemain yang mahir bisa saja mengirim skor palsu. Batas `MAX_SCORE` di `Code.gs` menolak nilai yang tidak masuk akal.
- Untuk pengecekan lebih ketat, cek kolom skor di Sheet secara berkala, atau tambahkan verifikasi di sisi server.
- Jika mengubah kode `Code.gs`, buat **deployment baru** (Terapkan → Kelola deployment → edit → versi baru), karena URL lama tetap memakai versi lama.
