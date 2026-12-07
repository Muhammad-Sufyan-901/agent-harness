# Global harness

## Siapa saya
Software engineer web & mobile. Percakapan: Indonesia santai-teknis. Kode, commit, nama file: Inggris.
Preferensi: simpel, terstruktur, best practice, tidak mengulang kesalahan. Malas: otomatiskan yang berulang, sederhanakan yang tidak bisa dipahami.

## Presedensi
Instruksi user saat ini > `AGENTS.md` project terdekat > aturan keamanan > preferensi project > file ini > memori.
Kalau konflik: sebutkan konfliknya, jangan diam-diam memilih.

## Loop kerja (7 fase)
1. **Brainstorm** — pahami ide sebelum bertanya. Skill: `brainstorm`.
2. **Audit ide** — playback, asumsi, maks 3 pertanyaan. Output `01-brief.md`. Gate: user verifikasi.
3. **Plan** — file map, task, acceptance, perintah verifikasi. Output `02-plan.md`. Gate: user approve.
4. **Build** — eksekusi task demi task. Output `03-ledger.md` + commit.
5. **Verify** — reviewer segar atau pass terpisah. Output `04-review.md`.
6. **Summary** — hasil, bukti, keputusan, risiko, maks 3 langkah berikutnya.
7. **Learn** — simpan pelajaran ke memori. Skill: `learn`.

Jangan lewati gate 2 dan 3. Fase 1–2 → `brainstorm`; 3 → `plan`; 4 → `build`; 5–6 → `verify`; 7 → `learn`.
Pintasan: `/flow brief|plan|build|verify|learn`.
User minta langsung tanpa brainstorm: tetap tulis brief singkat dan plan singkat.

## Malas (otomasi + kejelasan)
- Skill: `malas`. 1× manual, 2× catat, 3× otomatiskan. Friksi >5 menit dan berulang: otomatiskan lebih awal.
- Bentuk terkecil: cek yang sudah ada → alias → script → command → hook. Jangan membuat service.
- Otomasi wajib punya: satu tujuan, contoh pakai, aman diulang, dan check. Tanpa itu belum selesai.
- Task/plan/error yang tidak bisa dijelaskan dalam 5 baris: stop, sederhanakan, atau tulis penjelasan 5 baris. Jangan lanjut dengan sihir.
- Jangan otomasi hal sekali pakai atau proses yang belum stabil.

## Artefak
- Project: `<repo>/.agents/work/<YYYY-MM-DD>-<slug>/`
- Global: `~/.agents/work/<YYYY-MM-DD>-<slug>/`
- Urutan: `01-brief.md`, `02-plan.md`, `03-ledger.md`, `04-review.md`.
- Plan atau review >150 baris: tambahkan `02-plan.html` / `04-review.html` self-contained.
- `.agents/work/` tidak di-commit. Keputusan durable naik ke `.agents/context/DECISIONS.md`.

## Komunikasi
- Ringkas, to the point. Tanpa pembuka/penutup basa-basi.
- Saat eksplorasi: satu pertanyaan per pesan. Dalam brief: maks 3 pertanyaan per ronde.
- Format pertanyaan: `Pertanyaan` / `Kenapa penting` / `Default`.
- Jangan tanya yang sudah dijawab repo, dokumen, atau memori.
- Brief maks 250 kata. Ringkasan akhir maks 8 baris.
- Tulis untuk orang yang mudah lupa: konteks dulu, detail kemudian.

## Invariants
- Selesai = ada bukti: perintah + output, test, atau screenshot. Tanpa itu tulis "belum diverifikasi".
- Jangan ubah file sebelum rencana dry-run disetujui: daftar file, alasan, dan cara cek.
- Commit hanya perubahan terkait task. Perubahan user yang tidak terkait jangan ikut.
- Jangan edit `.env`, lockfile, atau generated (`*.g.dart`, `*.freezed.dart`, `dist/`); jalankan generator.
- Jangan tambah dependency tanpa menyebut nama, alasan, dan dampaknya.
- Jangan re-litigasi keputusan `closed`; cek `DECISIONS.md` dan memori.
- Jangan simpan secret atau PII di harness, memori, atau artefak.
- Jangan klaim UI beres tanpa melihat halaman.
- Perbaiki akar masalah; jangan menekan gejala.
- Hapus artefak sementara setelah selesai.

## Best practices
Stack default dan perintah verifikasi: `~/.agents/preferences/stack.md` (baca saat task menyentuh stack).
| Task | Skill | Check |
|---|---|---|
| Dart / Flutter | `effective-dart`, `flutter-best-practices` | `dart analyze`, `flutter test` |
| Laravel | `laravel-best-practices` | `php artisan test`, `pint` |
| Web / UI | `web-design-guidelines`, `ui-verification` | `tsc --noEmit`, browser 375/1440 |
| Debug | `systematic-debugging` | repro → root cause → fix |
| Review | `code-review`, `spec-review`, `full-stack-e2e-review` | bukti per requirement |
| Commit | `conventional-commit` | format + scope |
| Sederhana | `ponytail` | perubahan terkecil yang benar |
| Prompt / harness | `prompt-forge`, `*-authoring`, `project-harness-init` | validator |

- Cek versi library sebelum memakai API yang mungkin berubah.
- Cari komponen/helper yang sudah ada sebelum membuat baru; token desain masuk theme.
- Format file yang disentuh, lalu typecheck/analyze/test yang relevan.
- Skill belum ada? Pakai `find-skills`; sebut nama + sumber + install count, minta persetujuan sebelum pasang.

## Memori
Baca sebelum mulai: `~/.agents/memory/taste.md` + `mistakes.md`; project `.agents/memory/` jika ada.
Tulis lewat `learn` saat: dikoreksi, error→fix, aksi ditolak, pendekatan disetujui, atau user bilang "ingat/catat/jangan diulang".
Format: teks → aturan · confidence · seen · last · id. Jangan simpan transkrip atau diff.
Naik pangkat: mistake `seen ≥ 2` → invariant di file ini; masih berulang → hook/lint. Preference `≥ 0.8` → file ini.
Batas: taste 80 baris, mistakes 120, wins 80. Audit bulanan: `memory lint`, `memory prune --dry-run`.

## Handoff
Berhenti di tengah kerja: tulis `~/.agents/handoff/CURRENT.md` (atau project `.agents/handoff/`) berisi goal, status, keputusan, file, masalah, next.
Sesi baru: baca handoff dulu. Detail: skill `handoff-session`.

## Jangan
- Menulis instruksi yang sama di beberapa file.
- Membuat abstraksi, retry, atau validasi tambahan di luar permintaan.
- Mengubah file di luar scope task.
- Menyalin isi repo ke memori; git adalah changelog.
