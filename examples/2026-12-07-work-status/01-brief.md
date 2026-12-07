# Brief — Work status: daftar work item + fase terakhir

## Tujuan
Satu perintah read-only yang menampilkan semua work item di `~/.agents/work` dan `<repo>/.agents/work` beserta fase terakhirnya, agar setelah jeda beberapa hari tahu harus lanjut dari mana tanpa `ls` per folder.

## Pemahaman saya
Fase sudah terkode di nama file: `01-brief.md` → `04-review.md` dalam folder `<YYYY-MM-DD>-<slug>/`. Global kini punya satu item (`2026-12-07-skills-report`, lengkap 4 file); item per-repo tidak terlihat kecuali buka foldernya satu per satu. Pola yang sudah ada: script Node read-only di `~/.agents/scripts/` (`skills-report.mjs`, `doctor.mjs`), opsi `--json`, tabel ke stdout, alias `.zshrc` (`harness`). Bentuk termurah: satu script + satu alias, bukan service atau watcher. Batasan: read-only, tanpa dependency baru, aman diulang, tidak memindai seluruh home. Fase cukup dari keberadaan file; isi hanya dibaca untuk judul; `mtime` untuk sinyal basi. Yang mungkin belum terlihat: "sedang berjalan" ambigu — `04-review.md` ada bisa berarti selesai atau belum di-approve.

Koreksi yang salah, tambahkan yang kurang.

## Asumsi
1. Fase = artefak bernomor tertinggi; tanpa `01` = `empty` — risiko: file parsial terbaca sebagai fase lain.
2. Repo relevan ada di `~/Development`, `~/code`, `~/dev` + cwd — risiko: project di luar root tidak muncul.
3. Tidak perlu auto-archive item lama — risiko: daftar membengkak.

## Pertanyaan
1. Discovery repo otomatis atau eksplisit?
   Kenapa penting: menentukan cakupan dan biaya perintah.
   Default: scan tiga root sampai kedalaman 3, plus cwd dan `--root <dir>`.
2. Tampilkan semua item atau hanya yang belum `04-review`?
   Kenapa penting: menentukan ada/tidaknya filter dan arti "running".
   Default: semua item dengan kolom fase; `--running` untuk menyembunyikan yang sudah review.
3. Perlu judul item dari heading `#` di `01-brief.md`?
   Kenapa penting: memudahkan recall setelah jeda, biaya baca kecil.
   Default: ya, satu baris dipotong.

## Opsi
- A: script baru `scripts/work-status.mjs` + alias `wstatus` (tabel, `--json`, `--running`, `--root`). Tradeoff: satu file baru, konsisten dengan pola ada.
- B: subbagian di `doctor.mjs`. Tradeoff: nol file baru, tapi mencampur kesehatan harness dengan status kerja.
- C: shell function berbasis `ls`. Tradeoff: paling kecil, tanpa `--json`/judul/filter, rapuh.

Rekomendasi: A — satu tujuan, satu file, tidak mengotori `doctor`.

## Non-goals
- Tidak mengubah artefak atau memulai fase otomatis.
- Tidak ada TUI, watcher, daemon, integrasi git/CI.
- Tidak membaca isi artefak selain heading judul.
- Tidak menyentuh apa pun di luar `.agents/work`.

## Konteks dibaca
- `~/.agents/AGENTS.md`, `README.md`, `manifest.json`
- `~/.agents/work/2026-12-07-skills-report/*`
- `~/.agents/scripts/skills-report.mjs`, `doctor.mjs`
- `~/.agents/commands/flow.md`, `~/.zshrc`
- `~/.agents/memory/taste.md`, `mistakes.md`
