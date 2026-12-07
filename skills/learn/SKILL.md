---
name: learn
description: "Fase 7: menyimpan pelajaran sesi ke memori agar tidak mengulang kesalahan dan preferensi makin tepat. Dipakai di akhir sesi, setelah koreksi user, saat error diperbaiki, atau saat user bilang 'ingat', 'catat', 'jangan diulang', 'pelajari sesi ini'. Menulis ke taste/mistakes/wins dengan confidence dan dedupe."
argument-hint: "[fokus pelajaran]"
---

# Learn

Ubah sinyal sesi menjadi catatan kecil yang mengubah perilaku sesi berikutnya.

## 1. Baca yang sudah ada
```bash
node ~/.agents/scripts/memory.mjs list --min 0.3
```
Kalau project punya `.agents/memory/`, baca juga. Tujuannya menghindari duplikat dan mengetahui id untuk reinforce/contradict.

## 2. Kumpulkan sinyal
Dari sesi ini, cari:
- Koreksi user ("bukan itu", "jangan begitu", "seharusnya ...").
- Error/gagal test yang diperbaiki → aturan pencegahan.
- Aksi yang ditolak atau dibatalkan user.
- Pendekatan non-obvious yang disetujui dan lolos verifikasi.
- Pengulangan: hal yang sudah tercatat lalu terjadi lagi.
- Langkah manual yang sama muncul ≥2× → kandidat otomasi.

Abaikan: preferensi sekali pakai, detail task, dan hal yang bisa dibaca dari repo.

## 3. Tulis
Gunakan engine. Satu entri per perintah:
```bash
node ~/.agents/scripts/memory.mjs add --kind mistake --text "<apa yang salah>" --rule "<aturan konkret>"
node ~/.agents/scripts/memory.mjs add --kind preference --text "<preferensi>"
node ~/.agents/scripts/memory.mjs add --kind win --text "<approach>" --evidence "<bukti>" --ref "<file>"
node ~/.agents/scripts/memory.mjs reinforce <id>
```
`add` menolak entri yang mirip (>75% kata sama) dan mengembalikan id entri lama; gunakan `reinforce` untuk yang itu.

Aturan:
- `mistake` wajib punya `rule` yang bisa dijalankan/diperiksa.
- `preference` hanya untuk hal yang berulang atau eksplisit dari user.
- `win` wajib punya bukti; `ref` file contoh kalau ada.
- Jangan menyimpan secret, PII, transkrip, diff, atau status sementara.

## 3b. Repetisi → otomasi
Kalau sinyalnya langkah manual berulang, gunakan skill `malas`: pilih bentuk terkecil (script → command → hook), buat, jalankan check, lalu catat sebagai `win` dengan `ref` path. Jangan mencatat "harus otomatis" tanpa otomasinya benar-benar dibuat.

## 4. Naik pangkat
- `mistake` dengan `seen ≥ 2` → tambahkan invariant ke `~/.agents/AGENTS.md` (atau project `AGENTS.md`).
- Masih berulang setelah jadi invariant → usulkan hook/lint; jangan langsung menulis hook.
- `preference` dengan confidence `≥ 0.8` → L0.
- `win` → biarkan di `wins.md` sebagai referensi.

Jangan menaikkan pangkat tanpa bukti berulang; L0 yang gemuk melemahkan aturan lain.

## 5. Rapikan
```bash
node ~/.agents/scripts/memory.mjs lint
node ~/.agents/scripts/memory.mjs prune --dry-run
```
Tunjukkan hasil prune; jalankan `prune` hanya kalau user setuju atau sudah rutin.

## 6. Laporan
2–5 baris:
```text
Ditambahkan: <N mistake, N preference, N win>
Diperkuat: <id>
Naik ke L0: <...>
Perlu keputusan: <konflik/duplikat>
```

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Simpan semua yang terjadi" | Memori jadi transkrip; simpan pelajaran saja. |
| "Catat sebagai preferensi" | Kalau itu koreksi, masuk `mistake` + rule. |
| "Langsung jadikan aturan global" | Tunggu bukti berulang atau permintaan eksplisit. |
| "Nanti saja di akhir project" | Sesi bisa hilang; catat saat sinyal muncul. |
