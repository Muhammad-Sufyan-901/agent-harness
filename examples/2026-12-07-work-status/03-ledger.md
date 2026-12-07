# Ledger — work-status

Plan: `~/.agents/work/2026-12-07-work-status/02-plan.md`

## Ruling — commit dilewati
`~/.agents` bukan git repo (`git rev-parse` → `fatal: not a git repository`), sesuai catatan user: langkah commit dilewati, bukti file + check tetap dicatat. Biaya jika salah: tidak ada riwayat git untuk rollback; rollback manual sesuai plan (hapus script, alias, 2 baris README).

## Task 1 — script `work-status.mjs`
- [x] create script (~/.agents/scripts/work-status.mjs, 6009 B, executable)
- [x] `--bogus` → `unknown argument: --bogus` + usage, exit 2
- [x] `--json` → `[.[].workDir] | unique | length` = 1 (global `~/.agents/work`)
- [x] fixture: `01-brief.md` saja → `brief`; tanpa `01` + `02-plan.md` → `empty`; `01`+`04` → `review`
- [x] fixture `/tmp/fx`: `--root /tmp/fx --running` → baris `review` count = 0
- [x] `--help` → USAGE, exit 0
- [x] acceptance: item `2026-12-07-skills-report` tampil `review` + judul `Brief — \`skills-report\` untuk daftar skill global`; `find ~/.agents/work -newer /tmp/wstatus-marker` → 0 baris (read-only)
- [x] perf: `time node …` → real 0.051s

## Task 2 — alias + README
- [x] `.zshrc:91` alias `wstatus` tepat setelah `harness`; `zsh -ic 'alias wstatus'` → `wstatus='node "$HOME/.agents/scripts/work-status.mjs"'`
- [x] README: `:30` tree scripts + `:83` Perawatan; `grep -n work-status` → 2 baris
- [x] `zsh -ic 'wstatus --running'` → hanya item `build`, exit 0

## Bukti akhir
`wstatus` / `wstatus --running` / `wstatus --json | jq length` (=2) / fixture `--root /tmp/fx` / `--help` / `--bogus` exit 2 — semua dijalankan, output sesuai.
Fixture sementara dihapus setelah check. Status: build selesai, belum verify.
