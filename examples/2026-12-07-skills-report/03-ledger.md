# Ledger — skills-report
Plan: `~/.agents/work/2026-12-07-skills-report/02-plan.md`
Mode: checkpoint. Repo `~/.agents` bukan git → tanpa commit.

## Task 1 — `scripts/skills-report.mjs`
- [x] Script ESM with HOME/AGENTS/SKILLS/LOCK/WIDTH constants.
- [x] `parseArgs` + usage; invalid values/unknown args exit 2.
  - `--sort nope` → `unknown sort: nope` + usage, exit `2`
  - `--source nope` → exit `2`; `--source` (no value) → exit `2`; `--bogus` → exit `2`
- [x] `scalar` handles quoted, block (`>`), `description:` + indented, plain one-line.
  - `vercel-composition-patterns` → `React composition pa…` (plain multiline)
  - `caveman` → `Terse caveman voice:…` (folded `>`)
  - `unslop` → `Cut AI tells from an…` (plain)
- [x] `load()` over `skills/*/SKILL.md` + `.skill-lock.json`.
  - `--json --all | jq length` → `57`
  - `[.[]|select(.description=="")]|length` → `0`
- [x] Filter/sort.
  - `--json | jq length` → `55`
  - `--json --all | jq length` → `57`
  - `--json --source git | jq length` → `21`
  - `--json --source local | jq length` → `34` (plan said 36; see Ruling 1)
  - `--json --all --source local | jq length` → `36`
  - `ponytail-gain` in `--all` → `1`
  - `unslop` row → `hidden:false disabled:true`
- [x] `renderTable` + truncation.
  - max line length (code points) → `100`, `over100=0`
  - trailing-space lines → `0`
  - `--sort source` unique contiguous source groups → `11`
  - default table omits `ponytail-gain`/`ponytail-help` (`grep -c` → `0`), includes `unslop` → `1`
- [x] Full JSON description preserved.
  - `ui-slicing` description: `wc -l` → `1`, `wc -c` → `413` (>100)
  - Fields present: `name, description, sourceType, source, sourceUrl, skillPath, hidden, disabled`
  - `--json --all --sort source --source git | jq length` → `21` (valid JSON with combined flags)

**Ruling 1:** plan expected `--source local` → 36; actual default `34`, because 2 local skills (`ponytail-gain`, `ponytail-help`) are `hide:true` and Decision 2 hides them by default. `--all --source local` → 36. Check is arithmetically inconsistent with Decision 2; code follows the decision. Cost if wrong: one filter count differs; no data loss.

Task 1: complete (no commit, check: commands above → outputs above).

## Task 2 — README + end-to-end
- [x] README `Perawatan` block, after `audit-duplicates.mjs`:
  `node ~/.agents/scripts/skills-report.mjs   # katalog skill: nama, sumber, deskripsi`
- [x] Re-ran checks from `~` (absolute path):
  - table renders, `max cols: 100`, rows `56` (55 + header)
  - `--json --all` → `57`, `--json` → `55`, `--source git` → `21`, `--all --source local` → `36`
  - `--sort nope` → exit `2`
- [x] Only 2 files changed since plan:
  `find ~/.agents -newer 02-plan.md -type f -not -path './work/*'` →
  `./README.md`, `./scripts/skills-report.mjs`

Task 2: complete (no commit).

## Sample output (first 10 lines)
```
NAME                            SOURCE                           DESCRIPTION
api-integration                 ~/.agents/skills                 Wire a sliced UI to a REST API wit…
brainstorm                      ~/.agents/skills                 Fase 1–2: mengubah ide menjadi bri…
build                           ~/.agents/skills                 Fase 4: mengeksekusi plan yang sud…
caveman                         JuliusBrussee/caveman            Terse caveman voice: answer first,…
caveman-commit                  JuliusBrussee/caveman            Write a Conventional Commits messa…
caveman-review                  JuliusBrussee/caveman            Compressed code review - one line …
code-format                     ~/.agents/skills                 Format and lint code with the proj…
code-review                     ~/.agents/skills                 Code review skill: staged, evidenc…
command-authoring               ~/.agents/skills                 Authoring, editing, or debugging o…
```

## Status
Semua task selesai. Sisa: `verify` (belum dijalankan, sesuai instruksi).
