---
name: verify
description: "Fase 5–6: mengaudit hasil build secara independen, mengecek bukti terhadap brief dan plan, lalu menulis ringkasan akhir dengan saran langkah berikutnya. Dipakai setelah build, atau saat user bilang 'review hasil', 'verifikasi', 'audit eksekusi'. Menghasilkan 04-review.md dan ringkasan maks 8 baris."
argument-hint: "[path 02-plan.md]"
---

# Verify + summary

Review ini mencari **gap terhadap yang diminta**, bukan sekadar bug. Bukan style review.

## 1. Siapkan pass independen
- Kalau ada tool subagent: minta reviewer segar yang tidak melihat percakapan build. Beri path brief, plan, diff, dan ledger.
- Kalau tidak ada: lakukan pass terpisah setelah build selesai; baca diff dan file, jangan mengandalkan ingatan sendiri.
- Baca `01-brief.md`, `02-plan.md`, `03-ledger.md`, dan diff.

### Pilih reviewer

| Situasi | Skill |
|---|---|
| Diff/PR biasa | `code-review` |
| Ada spec atau acceptance criteria | `spec-review` |
| Menilai kualitas/simplisitas perubahan | `ponytail-review` |
| Butuh komentar ringkas per baris | `caveman-review` |
| Multi-role, API, DB, browser end-to-end | `full-stack-e2e-review` |
| Perubahan UI | tambahkan `ui-verification` sebagai gate bukti |

Pilih satu reviewer utama; jangan menjalankan dua untuk hal yang sama. `ui-verification` adalah gate tambahan, bukan pengganti review kode.

## 2. Tabel bukti
Isi per item yang diminta:
```md
| Requirement / acceptance | Bukti (perintah/aksi) | Hasil | Status |
|---|---|---|---|
| ... | `npm test` | 12 passed | PASS |
| ... | buka /settings 375px | screenshot | PASS |
| ... | — | belum dicek | GAP |
```
Status hanya: `PASS`, `FAIL`, `GAP`, `N/A`. Bukti harus bisa dijalankan ulang.

## 3. Cek wajib
- Semua acceptance di plan terpenuhi.
- Edge case yang plan sebut punya test/check.
- Tidak ada regresi di area yang tersentuh.
- Tidak ada file di luar scope, `.env`, lockfile, atau generated yang berubah.
- UI: halaman benar-benar dibuka; console bersih; viewport 375 dan 1440.
- Keamanan: input tidak dipercaya, authorization dicek, secret tidak bocor.
- Klaim "selesai" di ledger cocok dengan output.

## 4. Grade temuan
- **Critical**: data hilang, security, fitur utama rusak, klaim palsu.
- **Important**: requirement tidak terpenuhi, edge case penting, regresi.
- **Minor**: polish, style, saran.

Critical/Important → satu pass perbaikan. Tiap perbaikan: tulis test yang gagal dulu, lalu perbaiki, lalu jalankan suite. Minor → catat sebagai deferred; jangan masuk pass perbaikan.

## 5. Output `04-review.md`
```md
# Review — <judul>

## Verdict
<PASS / PASS dengan catatan / FAIL>

## Bukti
<tabel>

## Temuan
| Grade | Lokasi | Masalah | Perbaikan | Status |
|---|---|---|---|---|

## Perbaikan yang dilakukan
- <temuan> — test <nama> RED→GREEN — suite <N>/<N>

## Deferred minors
- <...>

## Risiko / belum tercakup
- <...>
```
Kalau >150 baris, buat `04-review.html` self-contained.

## 6. Ringkasan akhir (maks 8 baris)
```text
Hasil: <1 baris>
Berubah: <file>
Bukti: <perintah → hasil>
Keputusan: <... + alasan>
Risiko/belum: <...>
Berikutnya: <maks 3>
```
Jangan mengulang tabel di chat; ringkas saja dan tunjuk file.

## 7. Setelah summary
Jalankan `learn` untuk menyimpan pelajaran sesi. Kalau ada pekerjaan tersisa, tulis handoff.

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Test lolos, berarti beres" | Test tidak membuktikan requirement yang tidak dites. |
| "Saya yang menulis, saya tahu ini benar" | Itu alasan butuh pass independen. |
| "Semua temuan harus diperbaiki" | Minor tidak; fokus Critical/Important. |
| "Style review sekalian" | Bukan tujuan; tambah noise. |
