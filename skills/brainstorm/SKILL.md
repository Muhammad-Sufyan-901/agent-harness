---
name: brainstorm
description: "Fase 1–2: mengubah ide menjadi brief terverifikasi sebelum coding. Dipakai saat memulai ide baru, fitur, riset, pengembangan project, atau saat user bilang 'brainstorm', 'audit ide', 'rancang dulu', 'jangan coding dulu'. Menghasilkan 01-brief.md berisi playback pemahaman, asumsi, maks 3 pertanyaan, opsi, risiko, dan gate verifikasi user."
argument-hint: "[ide atau path dokumen]"
---

# Brainstorm + audit ide

Tujuan: memahami **apa** dan **kenapa** sebelum memutuskan **bagaimana**. Jangan menulis kode di fase ini.

## 1. Baca dulu, baru tanya
Baca yang sudah ada sebelum bertanya:
- `AGENTS.md` project dan `.agents/context/` (STATUS, architecture, product, DECISIONS).
- `~/.agents/memory/taste.md` + `mistakes.md`; project `.agents/memory/` jika ada.
- File, dokumen, screenshot, atau link yang dirujuk user.

Jangan menanyakan hal yang jawabannya ada di sana.

## 2. Playback pemahaman (150–250 kata)
Tulis dengan kata sendiri:
- Apa yang dibuat, untuk siapa, dan kenapa sekarang.
- Kondisi saat ini: apa yang sudah ada dan apa yang akan tersentuh.
- Batasan yang sudah diketahui.
- Sesuatu yang mungkin belum user sadari: konflik, constraint, atau jalan yang lebih murah.

Akhiri dengan satu baris: "Koreksi yang salah, tambahkan yang kurang."

## 3. Audit ide
Uji ide, jangan hanya merangkum:
- **Asumsi** 3–5 buah, masing-masing dengan risiko jika salah.
- **Kontradiksi** antara tujuan, batasan, atau kondisi project.
- **Non-goals** eksplisit.
- **Pertanyaan** maks 3, hanya yang jawabannya mengubah hasil.

Format tiap pertanyaan:
```text
Pertanyaan: <singkat, dalam bahasa user>
Kenapa penting: <apa yang berubah tergantung jawabannya>
Default: <pilihan yang akan saya ambil jika tidak dijawab>
```

Kalau tidak ada yang terbuka, katakan dan lanjut ke opsi.

## 4. Opsi
Kalau ada lebih dari satu cara yang masuk akal:
- Ajukan 2–3 opsi konkret, masing-masing tradeoff.
- Rekomendasikan satu + alasan.
- Kalau hanya satu yang masuk akal, bilang begitu; jangan membuat opsi palsu.

Untuk riset atau hal baru: cari sumber, catat link + tanggal, dan pisahkan fakta dari dugaan.
Spike boleh, tetapi label `throwaway`; menyimpannya adalah permintaan baru.

## 5. Output `01-brief.md`
Lokasi: `<repo>/.agents/work/<YYYY-MM-DD>-<slug>/01-brief.md`; di luar repo `~/.agents/work/...`.
```md
# Brief — <judul>

## Tujuan
<1–2 baris>

## Pemahaman saya
<playback 150–250 kata>

## Asumsi
1. <asumsi> — risiko: <...>

## Pertanyaan
1. <pertanyaan> — penting karena <...> — default: <...>

## Opsi
- A: <...> — tradeoff <...>
- B: <...> — tradeoff <...>
Rekomendasi: <A/B> karena <...>

## Non-goals
- <...>

## Konteks dibaca
- <file/dokumen/link>
```

## 6. Gate
Tunjukkan ringkasan brief dan minta verifikasi:
"Sudah sesuai? Kalau ada yang salah, koreksi; kalau setuju, saya lanjut ke plan."

Jangan lanjut ke `plan` atau `build` sebelum user menyetujui.
Kalau user bilang "langsung saja": tulis brief singkat (tujuan, asumsi, non-goals) lalu lanjut.

## 7. Deliverable berupa prompt
Kalau yang diminta adalah prompt/spec untuk agent atau model lain (bukan kode, dokumen, atau desain), jangan lanjut ke `plan`. Setelah brief disetujui:
1. Serahkan `01-brief.md` ke `prompt-forge` (`--harness project` untuk deliverable project).
2. `prompt-forge` menulis `PROMPT.md`, `PROMPT.meta.json`, `PROMPT.eval.md` (+ `execution.json` bila diminta) di `.agents/prompts/<slug>/` setelah disetujui.
3. Review prompt itu seperti artefak lain; bila hasilnya perlu dijalankan, itu pekerjaan baru lewat `plan`.
Jangan memakai `prompt-forge` untuk menggali ide — itu tugas bagian 2–4 di sini.

## Red flags
| Pikiran | Kenyataan |
|---|---|
| "Saya beri menu opsi dulu" | Pahami dulu; opsi mengarahkan jawaban. |
| "Asumsi saya wajar" | Ucapkan; asumsi yang tidak diucapkan tidak bisa ditolak. |
| "User setuju idenya" | Itu belum approve brief. |
| "Saya sudah tahu maunya" | Playback dulu; koreksi lebih murah daripada rework. |
| "Pertanyaan bisa dijawab repo" | Baca dulu, jangan menyuruh user mengulang. |
