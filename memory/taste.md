# Taste: preferensi & cara kerja
<!-- Format: - teks [→ aturan]. Confidence: 0.x · seen N · last YYYY-MM-DD · id xxxxxx. Entri tanpa Confidence dianggap manual (0.80). Engine: scripts/memory.mjs -->

## workflow
- Untuk perubahan file atau konfigurasi, tampilkan rencana dry-run dulu (daftar file yang akan dibuat/diubah) dan tulis setelah user menyetujui. Confidence: 0.90 · seen 5 · last 2026-10-28 · id e0p5qc
- Setelah persetujuan rencana, kerjakan satu butir tindak lanjut, lalu laporkan hasilnya dan tunggu review sebelum lanjut ke butir berikutnya. Confidence: 0.60 · seen 2 · last 2026-10-27 · id wdmae1
- Malas: otomatiskan langkah berulang (2–3×) dengan bentuk terkecil; jika tidak bisa dijelaskan dalam 5 baris, sederhanakan atau jelaskan dulu. Confidence: 0.70 · seen 1 · last 2026-12-07 · id f832pu
- Deliverable berupa prompt/spec untuk agent lain: brainstorm lalu prompt-forge, bukan plan/build. Confidence: 0.70 · seen 1 · last 2026-12-07 · id r2yjgj

## git
- Nama branch mengikuti SOP: dev-[role]-[nama-fitur]-[ddmmyyyy]. Pesan commit memakai prefix feat: atau type(scope) sesuai aturan project. Confidence: 0.55 · seen 2 · last 2026-10-19 · id 11kzyn
- Commit hanya berisi perubahan yang terkait task. Perubahan lokal milik user yang tidak terkait (mis. file taste/plans) tidak ikut di-commit. Confidence: 0.95 · seen 15 · last 2026-10-29 · id ahnykj

## communication
- Untuk rencana atau planning yang panjang, sajikan dalam satu artifact HTML interaktif yang mudah dibaca dan diverifikasi user, bukan hanya teks di chat. Confidence: 0.95 · seen 6 · last 2026-10-29 · id jahqav
- Saat menyusun docs atau planning, buat bahasa ringkas dan to the point, tetapi tetap pertahankan konteks utuh: roadmap, keputusan, dan saran-saran. Confidence: 0.70 · seen 1 · last 2026-10-27 · id yxh53k
