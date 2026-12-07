---
name: plan
description: "Fase 3: mengubah brief yang sudah disetujui menjadi rencana eksekusi yang bisa diverifikasi. Dipakai setelah brainstorm disetujui, atau saat user bilang 'buat plan', 'pecah task', 'rencana eksekusi'. Menghasilkan 02-plan.md berisi file map, task kecil, acceptance, perintah verifikasi, risiko, dan gate approval."
argument-hint: "[path 01-brief.md]"
---

# Plan

Rencana adalah kumpulan keputusan yang tidak bisa ditebak implementer. Bukan transkrip kode.

## 1. Input
Baca `01-brief.md`, `AGENTS.md` project, `.agents/context/`, dan file yang akan tersentuh.
Kalau brief tidak ada atau belum disetujui: kembali ke `brainstorm`.

Kalau deliverable-nya adalah prompt/spec untuk agent atau model lain, jangan buat task kode. Gunakan `prompt-forge` pada brief itu, lalu tugas `plan` hanya: review `PROMPT.md` + `PROMPT.eval.md`, jalankan eval, dan serahkan. Acceptance mengacu ke eval case, bukan test aplikasi.

## 2. Riset singkat
- Cari pola, helper, dan test yang sudah ada; ikuti konvensi project.
- Cek versi library di manifest sebelum memakai API yang mungkin berubah.
- Catat file yang **tidak** boleh disentuh.

## 3. Tulis `02-plan.md`
Lokasi mengikuti brief.
```md
# Plan — <judul>

## Goal
<1 baris>

## Spec
<path 01-brief.md>

## Constraints
<versi, larangan, konvensi — nilai persis>

## Keputusan
<keputusan desain + alasan; yang masih terbuka ditandai>

## File map
| File | Aksi | Tanggung jawab |
|---|---|---|

## Tasks

### Task 1 — <nama>
**Files:** create/modify/test: <path persis>
**Interfaces:** consumes <...>; produces <nama, parameter, return>
**Steps:**
- [ ] <aksi> — cek: `<perintah>` → expected `<...>`
- [ ] <aksi> — cek: ...
**Acceptance:** <kondisi yang bisa dibuktikan>
**Commit:** `<type(scope): ...>`

### Task 2 — ...

## Risks
- <risiko> → mitigasi <...>

## Rollback
<cara membatalkan>
```

## 4. Aturan task
- Satu task = satu deliverable yang bisa diverifikasi sendiri dan muat dalam satu sesi.
- Setiap task punya minimal satu perintah/aksi pengecekan dengan hasil yang diharapkan.
- Gabungkan setup/scaffold ke task yang membutuhkannya; jangan buat task "setup" terpisah.
- Untuk non-kode (riset, dokumen, desain): acceptance berupa checklist yang bisa dibuktikan.
- Jangan menulis "TBD", "handle edge cases", atau "tambahkan validasi" tanpa detail.
- Jika ada langkah manual yang berulang ≥2, tambahkan satu task otomasi (script/command) beserta check.
- Jika plan tidak bisa dijelaskan dalam 5 baris, pecah atau sederhanakan sebelum gate.

## 5. Self-review sebelum gate
1. **Coverage:** setiap bagian brief punya task.
2. **Konsistensi:** nama, tipe, signature antar-task cocok.
3. **Granularity:** setiap langkah hanya punya satu tindakan yang wajar.
4. **Proporsi:** kalau plan jauh lebih panjang dari kode yang akan ditulis, ganti body kode dengan signature + test.
5. **Risk:** input/edge case yang paling mungkin merusak punya test atau check.

Perbaiki langsung; tidak perlu re-review.

## 6. HTML untuk plan panjang
Kalau `02-plan.md` >150 baris, buat `02-plan.html` self-contained (inline CSS, tanpa script) dengan bagian: goal, constraints, tabel task, acceptance, risks. Tujuannya agar mudah dibaca dan diverifikasi, bukan dekorasi.

## 7. Gate
Tunjukkan plan dan tanya:
"Plan ini sudah sesuai? Setelah disetujui saya mulai build dengan checkpoint per task."

Sebutkan cara eksekusi yang disarankan:
- **Checkpoint** (default): satu task, laporan 2 baris, lanjut otomatis.
- **Satu per satu**: berhenti setelah tiap task menunggu review.

Jangan mulai build sebelum user menyetujui.

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Detailnya nanti saja" | Detail yang hilang jadi rework. |
| "Saya tulis kode lengkap di plan" | Itu bukan plan; tulis signature + test. |
| "Task-nya jelas di kepala saya" | Implementer tidak bisa membaca kepala Anda. |
| "Tidak perlu check, nanti dites" | Tanpa check, "selesai" tidak bisa dibuktikan. |
