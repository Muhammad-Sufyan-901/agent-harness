---
name: build
description: "Fase 4: mengeksekusi plan yang sudah disetujui, task demi task, dengan bukti per langkah. Dipakai setelah plan disetujui, atau saat user bilang 'eksekusi', 'kerjakan plan', 'build'. Menulis 03-ledger.md, menjalankan check tiap task, dan berhenti hanya untuk risiko atau plan yang rusak."
argument-hint: "[path 02-plan.md] [--pace checkpoint|one-by-one]"
---

# Build

Plan sudah selesai berpikir. Eksekusi persis, buktikan tiap langkah, tinggalkan catatan yang tahan lupa.

## 1. Input dan pre-flight
Baca `02-plan.md` + `01-brief.md`. Kalau plan tidak ada atau belum disetujui: kembali ke `plan`.
- Catat tugas dan urutannya.
- Cek `git status`; jangan mencampur perubahan user yang tidak terkait.
- Baca file yang akan disentuh sebelum mengedit.
- Buat `03-ledger.md` di folder artefak yang sama:
```md
# Ledger — <judul>
Plan: <path>

## Task 1 — <nama>
- [ ] ...
```
Ledger adalah catatan, bukan todo UI. Tulis hasil check, bukan narasi.

## 2. Loop per task
1. Baca task + file terkait.
2. Kerjakan satu langkah.
3. Jalankan check yang ditulis plan; baca outputnya.
4. Cocok dengan expected? Lanjut. Tidak?
   - Kode salah → `systematic-debugging`; cari akar masalah.
   - Plan salah → putuskan perubahan terkecil yang tetap memenuhi brief, catat `Ruling: ... — alasan — biaya jika salah`.
5. Commit sesuai plan, hanya file task itu.
6. Tandai task selesai di ledger dengan bukti:
   `Task N: complete (commit abc1234, check: <perintah> → <hasil>)`.

Jangan menandai selesai tanpa output yang benar-benar dibaca.

## 3. Pace
Default **checkpoint**:
- Setelah satu task selesai: lapor 2 baris (task, hasil check), lalu lanjut otomatis.
- Jangan bertanya "lanjut?" di antara langkah atau task.

Mode **one-by-one** (jika user pilih): berhenti setelah tiap task dan tunggu review.

Berhenti hanya untuk:
- Operasi irreversible/destruktif.
- Tindakan security-sensitive.
- Push, merge, publish, atau side effect di luar workspace.
- Plan yang setiap jalannya hanya menebak.

## 4. Aturan bukti
- Test/check harus dijalankan, bukan diasumsikan.
- Kalau langkah manual yang sama muncul dua kali, berhenti dan buat script/command; jangan ketik ulang.
- Kalau error/output tidak bisa dijelaskan dalam 5 baris, tulis penjelasan singkat atau sederhanakan sebelum lanjut.
- Kalau check tidak ada, buat check terkecil yang relevan (test, script, screenshot) dan catat.
- Jangan memperbaiki gejala agar output cocok.
- Jangan mengubah file di luar task; kalau perlu, catat sebagai temuan dan tanya.

## 5. Selesai
- Semua task punya baris ledger + bukti.
- `git status` bersih dari file tak terkait.
- Ringkas 3 baris: task selesai, check terakhir, sisa.
- Lanjut ke `verify`; jangan mengklaim hasil akhir sebelum review.

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Test pasti lolos" | Jalankan dan baca output. |
| "Sekalian rapikan file ini" | Di luar scope; catat, jangan kerjakan. |
| "Plan sedikit salah, saya improvisasi" | Catat ruling; jangan putuskan diam-diam. |
| "Sisa satu task, skip check" | Task tanpa check belum selesai. |
