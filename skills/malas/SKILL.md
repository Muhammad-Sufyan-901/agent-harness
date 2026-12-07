---
name: malas
description: "Otomasi langkah berulang dan sederhanakan hal yang tidak bisa dipahami. Gunakan saat user bilang 'malas', 'repetitif', 'berulang', 'otomatiskan', 'bikin script/command/alias', 'terlalu rumit', 'tidak paham', atau saat langkah manual yang sama muncul lagi. Menerapkan rule-of-three, paved road, dan penjelasan 5 baris."
argument-hint: "[langkah repetitif atau hal yang membingungkan]"
---

# Malas

Malas yang benar bukan menunda. Malas yang benar adalah **membayar sekali** supaya langkah yang sama tidak dikerjakan berkali-kali, dan **menolak** hal yang tidak bisa dipahami.

## Prinsip
1. **Rule of three**: 1× manual, 2× catat, 3× otomatiskan. Kalau friksinya tinggi (>5 menit, sering diulang), otomatiskan lebih awal.
2. **Paved road**: sediakan satu jalur pendek yang jelas untuk tugas rutin; jangan paksa ingat urutan panjang.
3. **Cognitive load**: kalau tidak bisa dijelaskan dalam 5 baris, itu tanda perlu disederhanakan, bukan dipaksakan.

## 1. Deteksi
Cari sinyal:
- Perintah/urutan yang sama diketik lagi.
- Langkah manual yang rawan typo atau lupa urutan.
- Pekerjaan yang berhenti karena "cara pakainya apa tadi".
- Penjelasan yang berputar-putar atau error yang tidak dimengerti.

Sebelum membuat baru, cek yang sudah ada:
- `~/.agents/scripts/` dan `~/.agents/commands/`
- `package.json` scripts, `justfile`, `Makefile`
- alias/fungsi di `~/.zshrc`
- hook hanya kalau aturannya tidak boleh pernah gagal

## 2. Pilih bentuk terkecil
| Kebutuhan | Bentuk |
|---|---|
| Satu perintah pendek | alias / shell function |
| Beberapa langkah, argumen, kondisi | script (`scripts/`) |
| Prompt tetap yang user panggil | command (`commands/*.md`) |
| Aturan yang harus selalu jalan | hook / lint / test |
| Prosedur yang butuh judgment | skill |

Jangan naik ke bentuk lebih besar kalau yang kecil cukup. Jangan membuat service atau dependency baru untuk pekerjaan yang bisa diselesaikan satu script Node/sh.

## 3. Kontrak otomasi
Sebuah otomasi belum selesai kalau tidak punya:
- **Nama** yang menjelaskan aksi (`doctor`, `flow brief`), bukan singkatan misterius.
- **Satu tujuan**; jangan mencampur build, deploy, dan cleanup.
- **Contoh pakai** atau `--help`.
- **Aman diulang** (idempotent) dan gagal dengan pesan yang jelas.
- **Check** yang membuktikan hasilnya benar.
- **Tanpa secret** di file yang di-commit.
- **Entry** di README atau memori agar ditemukan lagi.

Untuk aksi destruktif: beri nama berbeda dari versi aman, dan minta konfirmasi.

## 4. Gate pemahaman
Kalau langkah, plan, atau error tidak bisa dijelaskan dalam 5 baris:
1. Tulis 5 baris: **apa**, **kenapa**, **input**, **output**, **mode gagal**.
2. Kalau masih tidak jelas, sederhanakan: pecah, buang bagian yang belum perlu, atau ganti dengan pendekatan yang lebih bodoh.
3. Jangan lanjut mengeksekusi sesuatu yang "katanya jalan" tanpa bisa menjelaskan cara ceknya.

Gunakan progressive disclosure: tampilkan langkah utama dulu; detail hanya saat diminta.

## 5. Alur kerja
1. Sebutkan repetisinya: "langkah X sudah 3×".
2. Usulkan 3 baris: bentuk, nama, check.
3. Kalau reversible dan kecil, kerjakan; kalau menyentuh file user, minta approval.
4. Implementasi, jalankan check, tunjukkan contoh pakai.
5. Catat lewat `learn` sebagai `win` (dengan path) atau `preference`.

## 6. Anti-overengineering
- Jangan otomasi hal sekali pakai atau proses yang belum stabil.
- Jangan menambah dependency kalau shell/Node cukup.
- Jangan menyembunyikan error di balik "biar otomatis".
- Jangan membuat abstraksi yang lebih sulit dipahami daripada langkah manualnya.

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Nanti saya ketik lagi saja" | Itu utang repetisi; bayar sekali. |
| "Bikin framework sekalian" | Bentuk terkecil dulu. |
| "Tidak perlu check, pasti jalan" | Tanpa check, otomasi cuma menambah kecepatan kesalahan. |
| "Rumit tapi jalan" | Kalau tidak bisa dijelaskan, belum selesai. |
| "Otomasi semua hal" | Hanya yang berulang dan stabil. |
