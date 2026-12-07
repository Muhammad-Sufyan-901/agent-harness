# Brief — `skills-report` untuk daftar skill global

## Tujuan
Satu perintah kecil untuk melihat semua skill global: nama, deskripsi satu baris, dan asal (git/local).

## Pemahaman saya
Kamu punya harness di `~/.agents`: 57 skill kanonik di `skills/`, provenance di `.skill-lock.json` (v3): 36 `local`, 21 `github` dengan `source` (`owner/repo`), `sourceUrl`, `skillPath`, kadang `pluginName`/`commit`. Saat ini belum ada cara cepat melihat isi katalog; informasi tersebar antara folder skill dan lock, dan `validate.mjs` hanya menghitung byte listing (bukan menampilkan). Deskripsi frontmatter tidak seragam: 24 di antaranya berkutip satu baris, 9 memakai folded `>`/`|`, dan 2 (`vercel-composition-patterns`, `vercel-react-native-skills`) memakai scalar multiline polos — pola yang justru belum ditangani parser di `validate.mjs`, jadi listing-nya terhitung kosong. Ada juga 2 skill `hide: true` dan 1 `disable-model-invocation: true` (unslop), sehingga listing yang benar-benar terlihat 54. Lock dan folder saat ini sinkron (tidak ada ghost/extra), tetapi script harus tahan kalau nanti drift. CWD `/tmp/flow-test` kosong dan `~/.agents` bukan git repo, jadi artefak masuk global `~/.agents/work/`. Di repo ini belum ada dependency eksternal: semua script Node ESM, parsing manual, tanpa `yaml`. Output yang paling berguna untuk kerja harian: tabel rata di stdout, opsi `--json` untuk dipakai script lain. Koreksi yang salah, tambahkan yang kurang.

## Asumsi
1. Script standalone Node ESM di `~/.agents/scripts/skills-report.mjs`, tanpa dependency baru — risiko: parser manual harus menangani 3 gaya scalar YAML.
2. Deskripsi selalu diratakan jadi satu baris dan dipotong di lebar terminal bila perlu — risiko: informasi hilang; mitigasi `--json` menyimpan teks penuh.
3. Sumber `git` ditampilkan sebagai `owner/repo` (opsional `skillPath`); `local` disingkat `~/.agents/skills` — risiko: dua skill dari repo sama tampak identik; hash/skillPath bisa jadi pembeda.
4. Lock adalah sumber kebenaran provenance; folder adalah sumber kebenaran daftar skill — risiko: skill tanpa entri lock tampil `unknown`.
5. Skill `hide: true` disembunyikan dari listing default — risiko: user bingung skill "hilang"; sediakan `--all`.

## Pertanyaan
1. Perlu flag filter/sort (`--source git|local`, `--sort name|source`)? — penting karena menentukan bentuk argumen — default: ya, `--json` + `--source` + `--all`.
2. Deskripsi dipotong pada lebar default 100 kolom atau selalu penuh? — penting karena menentukan keterbacaan tabel — default: penuh di `--json`, potong 100 + `…` di tabel.
3. Cukup standalone, atau sekalian dipanggil `doctor.mjs`/README? — penting karena menentukan file yang disentuh — default: standalone + satu baris di README.

## Opsi
- A: `scripts/skills-report.mjs` membaca `skills/*/SKILL.md` + `.skill-lock.json` — tradeoff: parser frontmatter manual (~60 baris), tapi konsisten dengan gaya script yang ada dan bisa dipakai ulang.
- B: Tambah mode `--list` ke `validate.mjs`/`doctor.mjs` — tradeoff: tidak ada file baru, tapi mencampur "cek kesehatan" dengan "laporan" dan memperbesar script yang sudah punya batas output.
- C: One-liner `jq` + `awk` di shell/alias — tradeoff: tercepat ditulis, tapi rapuh untuk deskripsi folded/multiline dan sulit diuji.
Rekomendasi: **A**, karena satu tujuan, aman diulang, mudah diuji, dan tidak menambah dependency.

## Non-goals
- Tidak mengubah isi skill, lock, atau symlink adapter.
- Tidak memasang/menghapus skill.
- Tidak menghitung hash ulang (itu tugas `reconcile-lock.mjs`).
- Tidak membuat TUI/HTML interaktif.

## Konteks dibaca
- `~/.agents/AGENTS.md`, `manifest.json`, `README.md`, `commands/flow.md`
- `scripts/validate.mjs` (parser listing), `scripts/doctor.mjs`, `scripts/reconcile-lock.mjs`
- `~/.agents/skills/*/SKILL.md` (57), `.skill-lock.json` (57 entri)
- `~/.agents/memory/taste.md`, `mistakes.md`, `preferences/stack.md`
