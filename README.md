# SIKAFUS — Sistem Informasi Keluhan dan Aduan Fasilitas Kampus

Aplikasi web responsif siap publikasi (*production-ready*) untuk pelaporan kerusakan fasilitas kampus, tindak lanjut teknisi, serta pengawasan dan manajemen akun terdaftar oleh Admin.

## Struktur Folder
```text
SIKAFUS/
├── index.html    # Struktur halaman utama & metadata PWA/Favicon
├── style.css     # Sistem desain warna, tipografi, dark mode & layout responsif (Mobile, Tablet, Desktop)
├── script.js     # Logika aplikasi produksi, manajemen akun terdaftar, unggah foto & penyimpanan lokal
└── README.md     # Panduan penggunaan & deployment
```

## Cara Menjalankan & Deploy
1. **Lokal**: Ekstrak folder `SIKAFUS` dan buka `index.html` langsung di browser, atau jalankan menggunakan *Live Server* di VS Code.
2. **Deploy Hosting Statis**: Unggah isi folder `SIKAFUS` ke **Vercel**, **Netlify**, **GitHub Pages**, atau **cPanel/File Manager** tanpa perlu proses build tambahan.

## Panduan Awal Setelah Publikasi
1. **Aktivasi Admin Utama**: Saat web pertama kali dibuka dalam kondisi bersih (belum ada akun contoh), klik tombol **Daftarkan Admin Utama** pada halaman masuk untuk membuat akun Admin pengelola resmi kampus.
2. **Manajemen Akun Terdaftar**: Masuk sebagai Admin, lalu buka menu **Akun / Manajemen Akun Terdaftar** untuk menambahkan akun **Teknisi** maupun **Admin** tambahan, mengubah peran, menonaktifkan, atau menghapus akun.
3. **Registrasi Pelapor**: Mahasiswa, dosen, dan staf civitas kampus dapat mendaftar secara mandiri melalui tombol **Daftar akun civitas** di halaman masuk (otomatis terdaftar sebagai **Pelapor**).
# SIKAFUS
