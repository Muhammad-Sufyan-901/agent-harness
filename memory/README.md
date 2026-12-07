# Memory

Memori lintas sesi. Kanonik di sini.

## File
| File | Isi | Cap |
|---|---|---|
| `taste.md` | preferensi cara kerja | 80 baris |
| `mistakes.md` | kesalahan → aturan pencegahan | 120 baris |
| `wins.md` | approach terbukti + bukti + file ref | 80 baris |
| `history.jsonl` | riwayat perubahan (engine) | — |

## Format entry
`- <teks> → <aturan>. Confidence: 0.x · seen N · last YYYY-MM-DD · id xxxxxx`

- `preference`: cara kerja yang disukai.
- `mistake`: apa yang salah, lalu aturan konkret.
- `win`: pendekatan yang lolos verifikasi, dengan bukti dan file contoh.

## Kapan menulis
Saat dikoreksi, error lalu diperbaiki, aksi ditolak, pendekatan non-obvious disetujui, atau user minta "ingat/catat/jangan diulang".
Jangan menyimpan transkrip, diff, status sementara, secret, atau PII.

## Naik pangkat
1. `mistake` dengan `seen ≥ 2` → invariant di `AGENTS.md`.
2. Masih berulang setelah jadi invariant → hook atau lint.
3. `preference` dengan confidence `≥ 0.8` → `AGENTS.md`.
4. `win` → referensi saat task mirip; bukan aturan.

## Perintah
```bash
node ~/.agents/scripts/memory.mjs status
node ~/.agents/scripts/memory.mjs list --min 0.5
node ~/.agents/scripts/memory.mjs lint
node ~/.agents/scripts/memory.mjs prune --dry-run
```
Audit bulanan: jalankan `lint`, tinjau `prune --dry-run`, lalu `prune`.
