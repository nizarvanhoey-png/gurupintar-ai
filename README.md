# SiPerangkat AI — Guru Pintar

Aplikasi penyusun perangkat ajar Kurikulum Merdeka berbasis AI (TP, ATP, KKTP, dan Modul Ajar / RPM) dengan dukungan Login Google (Gmail), penyimpanan Cloud Firestore, pembaca kerangka baku `.docx`/`.pdf`, serta ekspor ke Microsoft Word dan PDF.

## Cara Deploy Gratis ke Vercel (Tanpa Coding)

1. Buat akun gratis di [GitHub](https://github.com) dan buat **New Repository** (misal: `siperangkat-guru-pintar`).
2. Ekstrak file `.zip` ini, lalu klik **uploading an existing file** di GitHub dan seret semua file/folder di dalam paket ini, lalu klik **Commit changes**.
3. Buka [Vercel](https://vercel.com), login menggunakan akun GitHub Anda, klik **Add New Project**, pilih repository `siperangkat-guru-pintar`, lalu klik **Deploy**.
4. Setelah website aktif dan Anda mendapatkan link domain (misal: `siperangkat-guru-pintar.vercel.app`), buka **Firebase Console** -> **Authentication** -> **Settings** -> **Authorized domains** -> klik **Add domain** dan masukkan domain Vercel Anda agar tombol **Login dengan Google** berfungsi.
