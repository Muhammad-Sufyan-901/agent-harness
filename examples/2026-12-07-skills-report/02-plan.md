# Plan — skills-report

## Goal
Satu script standalone untuk melihat katalog 57 skill global: nama, sumber, deskripsi satu baris.

## Spec
- Brief: `~/.agents/work/2026-12-07-skills-report/01-brief.md` (disetujui)
- Keputusan user: flag `--source`, `--sort`, `--json`, `--all`; tabel potong 100 kolom; deskripsi penuh di JSON; standalone + satu baris README.

## Constraints
- Node ESM, tanpa dependency baru; gaya script `scripts/*.mjs` yang ada.
- Tidak menyentuh `skills/`, `.skill-lock.json`, symlink, `validate.mjs`, `doctor.mjs`.
- `~/.agents` bukan git repo → tidak ada commit; Task 2 = bukti akhir.
- Terminal width tidak dideteksi; 100 kolom fixed.
- Emoji/unicode: hitung dan potong per code point (`Array.from`), elipsis `…`.

## Keputusan
1. **Sumber tabel**: `local` → `~/.agents/skills`; `github` → `owner/repo` (`entry.source`); tanpa entri lock → `unknown`. `skillPath`/hash hanya di JSON.
2. **Default sembunyikan hanya `hide: true`** (2 skill: `ponytail-gain`, `ponytail-help`). `disable-model-invocation: true` (`unslop`) tetap tampil; hanya ditandai `disabled` di JSON. `--all` menampilkan semua.
3. **`--source git`** memfilter `sourceType === 'github'`; `--source local` memfilter `local`; `unknown` tidak ikut filter mana pun.
4. **Sort default `name`** (`localeCompare('en')`, case-insensitive). `--sort source`: grup `local` dulu, lalu `owner/repo` alfabetis, `unknown` terakhir; di dalam grup urut nama.
5. **JSON** = array objek, `JSON.stringify(..., null, 2)`, field:
   `{ name, description, sourceType, source, sourceUrl, skillPath, hidden, disabled }`
   Tanpa lock: `sourceType:"unknown"`, tiga field path `null`. `description` penuh (tidak dipotong), string kosong jika parser gagal.
6. **Parser frontmatter** satu helper `scalar(fm, key)` menangani 4 bentuk yang ada:
   - quoted satu baris (`"..."` atau `'...'`) → buang kutip, unescape `\\`/`\"`;
   - block `>`/`|` + chomping (`>-`, `|-`) → kumpulkan baris terindentasi, join spasi;
   - `description:` kosong lalu baris terindentasi (2 skill vercel) → join spasi;
   - plain scalar satu baris → apa adanya.
   Normalisasi `\s+` → satu spasi, `trim()`. Flag `hide`/`disable-model-invocation` dibaca dengan `^\s*true\s*$` di dalam frontmatter.
7. **Tabel**: header `NAME  SOURCE  DESCRIPTION`; lebar = max isi; `descW = max(10, 100 - nameW - sourceW - 4)`; deskripsi > `descW` dipotong `slice(0, descW-1) + '…'`. Baris tidak di-pad di kolom terakhir (tanpa trailing space). Deskripsi kosong di tabel → `(no description)`.
8. **Argumen salah** (`--sort x`, `--source x`, `--source` tanpa nilai) → usage ke stderr, `process.exit(2)`. Argumen tak dikenal juga exit 2.

## File map
| File | Aksi | Tanggung jawab |
|---|---|---|
| `scripts/skills-report.mjs` | create | baca folder + lock, parse frontmatter, filter/sort, render tabel/JSON, argumen |
| `README.md` | modify (1 baris) | dokumentasi cara pakai |

## Tasks

### Task 1 — `scripts/skills-report.mjs`
**Files:** create `~/.agents/scripts/skills-report.mjs`
**Interfaces:**
- `parseArgs(argv)` → `{ source: 'git'|'local'|null, sort: 'name'|'source', json: boolean, all: boolean }`; throw/usage → exit 2.
- `scalar(fm, key)` → string.
- `load()` → array `{ name, description, sourceType, source, sourceUrl, skillPath, hidden, disabled }` dari `skills/*/SKILL.md` + `.skill-lock.json`.
- `renderTable(rows)` → string ≤ 100 kolom/baris.
- stdout hanya tabel/JSON; exit 0 sukses.

**Steps:**
- [ ] Buat script ESM dengan header komentar 1 baris + konstanta `HOME`, `AGENTS`, `SKILLS`, `LOCK`, `WIDTH = 100`.
- [ ] Implement `parseArgs` + usage. Cek: `node scripts/skills-report.mjs --sort nope; echo $?` → `2`; `--source nope` → `2`.
- [ ] Implement `scalar` sesuai Keputusan 6. Cek: `for n in vercel-composition-patterns caveman unslop; do node scripts/skills-report.mjs --json --all | jq -r --arg n "$n" '.[]|select(.name==$n)|.description' | cut -c1-20; done` → `React composition pa`, `Terse caveman voice:`, `Cut AI tells from an` (bentuk multiline polos, folded, plain).
- [ ] Implement `load()`: folder = daftar skill; lock = provenance; hitung flag. Cek: `--json --all | jq 'length'` → `57` dan `[.[]|select(.description=="")]|length` → `0`.
- [ ] Implement filter/sort. Cek: `--json | jq length` → `55`; `--json --all | jq length` → `57`; `--json --source git | jq length` → `21`; `--json --source local | jq length` → `36`; `--json --all | jq '[.[]|select(.name=="ponytail-gain")]|length'` → `1`.
- [ ] Implement `renderTable` + truncation. Cek: `node scripts/skills-report.mjs | awk '{if(length>m)m=length}END{print m}'` → `≤ 100`; `--sort source | tail -n +2 | awk '{print $2}' | uniq | wc -l` → `11` (grup kontigu).
- [ ] Verifikasi JSON penuh: `--json --all | jq -r '.[]|select(.name=="ui-slicing")|.description' | wc -l` → `1` dan panjangnya > 100.

**Acceptance:**
- `node scripts/skills-report.mjs` menampilkan 55 baris data + header, kolom rapi, tanpa baris > 100 kolom.
- `--all` → 57; filter sumber 21/36; `--json` memuat deskripsi penuh dan field lengkap.
- Semua 57 deskripsi non-kosong (termasuk 2 multiline vercel dan 9 block scalar).
- Exit 2 untuk argumen tidak valid; `--json` tetap JSON valid saat digabung flag lain.

**Commit:** n/a (bukan git repo).

### Task 2 — README + bukti end-to-end
**Files:** modify `~/.agents/README.md` (blok Perawatan, setelah baris `audit-duplicates.mjs`)
**Steps:**
- [ ] Tambah satu baris:
  `node ~/.agents/scripts/skills-report.mjs   # katalog skill: nama, sumber, deskripsi`
- [ ] Jalankan seluruh cek Task 1 sekali lagi dari `~` (bukan dari `~/.agents`) untuk memastikan path absolut bekerja.
- [ ] Cek tidak ada file lain berubah: `find ~/.agents -newer ~/.agents/work/2026-12-07-skills-report/02-plan.md -type f -not -path '*/work/*'` → hanya `scripts/skills-report.mjs` dan `README.md`.
- [ ] Simpan output contoh (10 baris) di `03-ledger.md` saat build.

**Acceptance:** perintah README bisa di-copy-paste dan menghasilkan tabel; hanya 2 file berubah.

**Commit:** n/a.

## Risks
- Parser YAML manual salah untuk bentuk baru → mitigasi: 4 bentuk aktual diuji eksplisit; deskripsi kosong terlihat sebagai `(no description)` dan JSON `""`.
- Lebar tabel meleset karena karakter unicode → mitigasi: hitung per code point + cek `awk` baris maksimum.
- Skill tanpa lock tampil `unknown` → sengaja; bukan error. `reconcile-lock.mjs` tetap alat perbaikannya.
- `--sort source` tidak stabil antar-locale → mitigasi: `localeCompare('en')` + tie-break nama; cek jumlah grup unik.

## Rollback
Hapus `scripts/skills-report.mjs` dan satu baris README. Tidak ada state lain yang berubah.
