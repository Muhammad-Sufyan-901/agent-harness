# Plan — work-status: daftar work item + fase terakhir

## Goal
Satu perintah read-only (`wstatus`) menampilkan semua work item global + repo beserta fase, judul, dan umur.

## Spec
`~/.agents/work/2026-12-07-work-status/01-brief.md` — opsi A, semua default disetujui user.

## Constraints
- Node ESM, tanpa dependency; pola sama dengan `skills-report.mjs` (parseArgs/fail/USAGE, tabel lebar tetap, `--json`).
- Read-only: tanpa write, tanpa mkdir, tanpa spawn.
- Discovery: `~/.agents/work` (depth 1) + `~/Development`, `~/code`, `~/dev`, cwd (walk depth 3 mencari `.agents/work`), plus `--root <dir>` repeatable.
- Prune walk: `node_modules`, `.git`, `dist`, `build`, `.next`, `.venv`, tidak follow symlink direktori; dedupe via `realpath`.
- Fase: tanpa `01-brief.md` → `empty`; ada `01` → file bernomor tertinggi yang ada (02=`plan`, 03=`build`, 04=`review`).
- `--running` = sembunyikan item ber-`04-review.md`.
- Judul = baris pertama `# ` di `01-brief.md`, di-clip per code point seperti `clip()` di skills-report.
- Item = direktori anak work dir yang cocok `^\d{4}-\d{2}-\d{2}-`.
- Umur = `mtime` terbaru di antara artefak (fallback mtime dir), tampil `Nd`/`Nh`.

## Keputusan
- Kolom: `PHASE | WORK ITEM | TITLE | AGE`. WORK ITEM = `~/<slug>` untuk global, `<repoName>/<slug>` untuk repo; path penuh hanya di `--json`.
- Urut `mtime` desc (paling baru di atas); nama tidak dipakai.
- Width total 100, TITLE mengisi sisa (min 10), `clip()` memotong dengan `…`.
- Exit 0 termasuk daftar kosong; exit 2 hanya argumen salah (via `fail`).
- `--json` mengeluarkan array objek: `{ phase, slug, title, scope, workDir, itemDir, artifacts: {brief,plan,ledger,review}, mtime, running }`.
- Tidak menyentuh `doctor.mjs` (mixing concerns) dan tidak menambah service/watcher.

## File map
| File | Aksi | Tanggung jawab |
|---|---|---|
| `~/.agents/scripts/work-status.mjs` | create | seluruh logika: argumen, discovery, fase, render tabel/JSON |
| `~/.zshrc` | modify (1 baris) | `alias wstatus='node "$HOME/.agents/scripts/work-status.mjs"'` setelah alias `harness` |
| `~/.agents/README.md` | modify (2 baris) | tambah `work-status.mjs` di tree + daftar Perawatan |

Tidak boleh disentuh: `doctor.mjs`, `skills-report.mjs`, artefak work lain, `.skill-lock.json`.

## Tasks

### Task 1 — script `work-status.mjs`
**Files:** create `~/.agents/scripts/work-status.mjs`
**Interfaces:** produces `node work-status.mjs [--json] [--running] [--root <dir>]... [--depth <n>] [--help]`; fungsi internal `parseArgs`, `findWorkDirs`, `loadItems(workDir, scope)`, `phaseOf(itemDir)`, `titleOf(itemDir)`, `renderTable(items)`.
**Steps:**
- [ ] `parseArgs` sesuai pola `skills-report.mjs` (`--root` butuh nilai, tolak nilai diawali `--`; `--depth` integer ≥1, default 3; unknown → `fail`) — cek: `node scripts/work-status.mjs --bogus` → exit 2 + usage.
- [ ] `findWorkDirs`: global work + walk tiap root depth 3, prune daftar di Constraints, dedupe `realpath` — cek: `node scripts/work-status.mjs --json` memuat tepat satu entri `~/.agents/work`.
- [ ] `loadItems`: filter `^\d{4}-\d{2}-\d{2}-`, hitung fase + mtime, ambil judul via `try/catch` (file tanpa `#` → `(untitled)`) — cek fixture: `01-brief.md` saja → `brief`; tanpa 01 + ada `02-plan.md` → `empty`.
- [ ] render tabel 4 kolom + `--json`; `--running` filter `phase !== 'review'` — cek fixture `/tmp` berisi item `review` dan `brief`:
      `node scripts/work-status.mjs --root /tmp/fx --running` → baris `brief` ada, baris `review` tidak.
- [ ] `--help` mencetak USAGE, exit 0 — cek: `node scripts/work-status.mjs --help`.
**Acceptance:** run tanpa argumen menampilkan `~/2026-12-07-skills-report` fase `review` + judul brief; tidak ada file berubah selama run (`find ~/.agents/work -newer <marker>` kosong).
**Commit:** `feat(harness): add work-status listing work items by phase`

### Task 2 — alias + README
**Files:** modify `~/.zshrc`, `~/.agents/README.md`
**Steps:**
- [ ] Tambah alias `wstatus` persis setelah baris `alias harness=...` — cek: `zsh -ic 'alias wstatus'` → path benar.
- [ ] README: tambah `work-status.mjs` di tree scripts + baris `node ~/.agents/scripts/work-status.mjs  # status work: fase, judul, umur` di blok Perawatan — cek: `grep -n work-status ~/.agents/README.md` → 2 baris.
- [ ] `zsh -ic 'wstatus --running'` → daftar tanpa fase `review`, exit 0.
**Acceptance:** `wstatus`, `wstatus --running`, `wstatus --json | jq length` jalan dari shell baru; README memuat perintah.
**Commit:** `docs(harness): document wstatus alias and command`

## Risks
- Walk `~/Development` besar/lambat → depth 3 + prune + tidak follow symlink; ukur `time node scripts/work-status.mjs` < 1s dengan isi saat ini.
- Dua root saling tumpang (cwd di dalam `~/Development`) → dedupe `realpath` work dir.
- Item tanpa `01-brief.md` dianggap `empty` padahal ada plan parsial → sesuai brief (fase butuh brief), ditampilkan bukan disembunyikan.
- Judul panjang/emoji memotong salah → pakai `Array.from` seperti `clip()`.
- `.zshrc` dikelola manual → satu baris tambahan, rollback hapus baris itu.

## Rollback
Hapus `~/.agents/scripts/work-status.mjs`, hapus baris alias `wstatus`, hapus 2 baris README. Tidak ada state lain.

## Verifikasi akhir
`node ~/.agents/scripts/work-status.mjs` + `--running` + `--json | jq length` + fixture `/tmp` (brief/review/empty) + `--help` + `--bogus` exit 2.
