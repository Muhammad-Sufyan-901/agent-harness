# Approach yang berhasil: referensi
<!-- Format: - teks [→ aturan]. Confidence: 0.x · seen N · last YYYY-MM-DD · id xxxxxx. Entri tanpa Confidence dianggap manual (0.80). Engine: scripts/memory.mjs -->

## general
Belum ada catatan.

## workflow
- Satu perintah untuk kesehatan harness dan satu command untuk fase kerja (bukti: doctor PASS; command flow terdaftar) [ref: `~/.agents/scripts/doctor.mjs`, `~/.agents/commands/flow.md`]. Confidence: 0.70 · seen 1 · last 2026-12-07 · id gejr5q
- Post-update trim hook mempertahankan deskripsi ringkas setelah skills update mingguan (bukti: simulasi drift multiline RED→GREEN; doctor PASS trims) [ref: `~/.agents/scripts/apply-skill-trims.mjs`, `~/.agents/scripts/post-update.sh`]. Confidence: 0.70 · seen 1 · last 2026-12-07 · id 1p5elx
- Flow end-to-end (brief-plan-build-verify) berhasil untuk task nyata work-status tanpa intervensi manual (bukti: brief/plan/build artifacts; independent acceptance PASS; wstatus 0.04s) [ref: `~/.agents/scripts/work-status.mjs`, `~/.agents/work/2026-12-07-work-status/03-ledger.md`]. Confidence: 0.80 · seen 2 · last 2026-12-07 · id 1whj9u
- Fase flow panjang terpotong timeout 600s dua kali, artefak tetap utuh karena ditulis per task (bukti: 01-brief/02-plan/03-ledger/04-review lengkap di work dir; dua cut tanpa kehilangan progres; lanjut dari artefak terakhi…) [ref: `~/.agents/work/2026-12-07-work-status/03-ledger.md`]. Confidence: 0.50 · seen 1 · last 2026-12-07 · id 4dbg72
