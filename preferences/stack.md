# Stack & konvensi

Dibaca saat task menyentuh stack terkait. Instruksi project menang atas file ini.

## Default
- **Web**: React + TypeScript + Tailwind CSS + shadcn/ui; data TanStack Query + Axios + Zod; form react-hook-form + Zod; animasi GSAP (+ Lenis, three.js/R3F bila perlu).
- **Mobile**: Flutter (Riverpod + Dio + Freezed + go_router) atau React Native (Expo Router + NativeWind + TanStack Query).
- **Backend**: Laravel (+ Livewire); API via Sanctum.

## Batas project
- Manifest terdekat menang: `package.json`, `pubspec.yaml`, `composer.json`.
- Monorepo: ikuti `AGENTS.md`/`CLAUDE.md` terdekat dengan file yang disentuh.
- Jangan menyeragamkan konvensi unit lain tanpa diminta.

## Perintah verifikasi
- JS/TS: `npm test` / `pnpm test`, `npx tsc --noEmit`, `npm run lint`.
- Flutter: `fvm flutter test`, `fvm flutter analyze`, `dart format` (pakai `fvm` kalau project memakainya).
- Laravel: `php artisan test`, `./vendor/bin/pint --test`.
- UI web: buka halaman; cek console; viewport 375 dan 1440.

## Konvensi
- Cari komponen, helper, dan pola yang sudah ada sebelum membuat baru.
- Token desain masuk theme; jangan hardcode warna, spacing, radius.
- Perubahan kecil dan terkait task; jangan refactor di luar scope.
- Commit: Conventional Commits, bahasa Inggris, satu tujuan per commit.
- Jangan menambah dependency tanpa menyebut nama, alasan, dan ukuran.
- Jangan membaca atau menulis `.env`, keystore, atau kredensial.
