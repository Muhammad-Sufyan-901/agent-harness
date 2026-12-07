# agent-harness

A small, file-based harness for coding agents: one source of instructions, one work loop, bounded memory, and a few scripts that keep it honest.

Built for omp, Claude Code, Codex, Gemini CLI, and Command Code. No service, no database, no vector store.

```
~/.agents/
├── AGENTS.md              L0 contract, loaded every session
├── manifest.json          adapters, limits, checks
├── preferences/stack.md   default stack + verification commands
├── memory/                preferences, mistakes, wins (bounded)
├── handoff/CURRENT.md     where the last session stopped
├── work/<date>-<slug>/    01-brief → 02-plan → 03-ledger → 04-review
├── commands/flow.md       /flow brief|plan|build|verify|learn
├── skills/                brainstorm, plan, build, verify, learn, malas
└── scripts/               doctor, sync, validate, work-status, …
```

## Why

Most agent setups drift: instructions get copied into four tool folders, skills pile up, and nobody notices when a rule stops matching reality. This harness treats agent context like code.

| Principle | Implementation |
|---|---|
| One source | `~/.agents`; every tool folder is a symlink or an import |
| Thin always-on layer | L0 under 120 lines; detail loads on demand |
| Evidence over claims | done = command + output, test, or screenshot |
| Bounded memory | preferences 80 lines, mistakes 120, wins 80 |
| Learn from repetition | correction → mistake → L0 rule → hook |
| Laziness | automate the third repetition; explain in 5 lines or simplify |

## Work loop

```mermaid
flowchart LR
  A["Idea"] --> B["/flow brief"]
  B --> C{"You verify<br/>01-brief.md"}
  C -->|correct| B
  C -->|ok| D["/flow plan"]
  D --> E{"You approve<br/>02-plan.md"}
  E -->|revise| D
  E -->|ok| F["/flow build"]
  F --> G["/flow verify"]
  G -->|Critical/Important| F
  G --> H["/flow learn"]
  H -. memory .-> A
```

| Phase | Skill | Artifact | Gate |
|---|---|---|---|
| 1–2 Understand + audit the idea | `brainstorm` | `01-brief.md` | user verifies |
| 3 Plan | `plan` | `02-plan.md` | user approves |
| 4 Build | `build` | `03-ledger.md` | check per task |
| 5–6 Verify + summary | `verify` | `04-review.md` | Critical/Important fixed |
| 7 Learn | `learn` | `memory/*` | user can veto |

If the deliverable is a prompt or spec for another agent, `brainstorm` routes to `prompt-forge` instead of `plan`.

## Install

```bash
git clone <this-repo> ~/.agents
cd ~/.agents
node scripts/sync.mjs      # symlink AGENTS.md + skills + commands into tool homes
node scripts/doctor.mjs    # validate, duplicates, memory, trims
```

`sync.mjs` links into `~/.claude` and `~/.commandcode`, and points `~/.codex/AGENTS.md` and `~/.gemini/GEMINI.md` at the canonical file. It never deletes real directories; it reports them instead.

Add to `~/.zshrc`:

```bash
alias harness='node "$HOME/.agents/scripts/doctor.mjs"'
alias wstatus='node "$HOME/.agents/scripts/work-status.mjs"'
```

## Scripts

| Script | Purpose |
|---|---|
| `doctor.mjs` | one command for health: validate, duplicates, memory, trims (`--fix` repairs) |
| `sync.mjs` | idempotent symlinks for instructions, skills, commands |
| `validate.mjs` | L0 size, adapters, lock, memory caps, listing budget, literal secrets |
| `work-status.mjs` | every work item with its latest phase (`--json`, `--running`, `--root`) |
| `skills-report.mjs` | skill catalog: name, source, one-line description |
| `audit-duplicates.mjs` | canonical skills vs active plugin copies |
| `reconcile-lock.mjs` | rebuild `.skill-lock.json` from `skills/` |
| `apply-skill-trims.mjs` | restore trimmed descriptions after `skills update` |
| `memory.mjs` | memory engine: add, reinforce, weaken, remove, lint, prune |
| `post-update.sh` | weekly wrapper: update skills, then re-apply trims |

Example:

```bash
$ node scripts/work-status.mjs
PHASE   WORK ITEM                    TITLE                                     AGE
review  ~/2026-12-07-work-status     Brief — Work status: work items by phase   0h
review  ~/2026-12-07-skills-report   Brief — skills-report catalog              3h
```

## Memory

Three files, each with a hard line budget. Entries carry confidence, `seen`, and a date.

| File | Holds | Promotion |
|---|---|---|
| `taste.md` | working preferences | confidence ≥ 0.8 → `AGENTS.md` |
| `mistakes.md` | what went wrong → prevention rule | `seen ≥ 2` → `AGENTS.md` invariant |
| `wins.md` | approaches that passed verification | reference for similar tasks |

If a mistake keeps happening after it becomes an invariant, the next step is a hook or a lint, not louder wording.

## Safety

- No secrets in the harness. Tool configs hold `${VAR}` references; the values live outside the tree.
- `validate.mjs` fails on literal tokens in `settings.json`, `mcp.json`, or `config.toml`.
- Strategies are read-only by default. Scripts that write are explicit and idempotent.

## Repo contents

This repository publishes the harness core and the skills written for it: `brainstorm`, `plan`, `build`, `verify`, `learn`, `malas`.

Third-party skills are **not** vendored. `external-skills.txt` lists their upstream repos so you can install them yourself with `npx skills add`. That keeps licensing with the authors.

`examples/` contains two complete work items produced by this loop, including a review that found real defects.

## License

MIT for the harness code and the authored skills. See `LICENSE` and `NOTICE`.
