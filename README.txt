PlayDisc Store - Proyek Website PHP & MySQL (XAMPP / phpMyAdmin)
================================================================

Struktur Folder:
- install.php              : Langkah 1 - Halaman instalasi koneksi MySQL & pembuatan 12 tabel otomatis
- index.php                : Halaman utama toko PlayDisc Store
- api.php                  : Proses query SQL nyata (SELECT, INSERT, UPDATE, DELETE) ke MySQL dengan mysqli
- config/koneksi.php       : Dibuat otomatis saat instalasi selesai
- database/01_DDL.sql      : Skrip pembuatan 12 tabel & constraint
- database/02_DML.sql      : Skrip pengisian data awal
- database/03_QUERIES_PENGAMBILAN_INFORMASI.sql : 24 query Pengambilan Informasi per anggota (8 JOIN, 8 GROUP BY, 8 Subquery)
- database/04_PENGUJIAN_CONSTRAINT_TRANSAKSI.sql : Skenario uji constraint & transaksi ROLLBACK/COMMIT
- favicon.ico & site.webmanifest : Paket ikon browser & web manifest siap hosting
- assets/logo.svg          : Logo simbol vektor murni PlayDisc (transparan, tajam di semua ukuran)
- assets/logo-full.svg     : Logo horizontal lengkap dengan teks PlayDisc
- assets/favicon.svg       : Ikon tab browser vektor + apple-touch-icon.png & og-image.png
- assets/style.css         : Desain antarmuka glass 3D & responsif mobile
- assets/app.js            : Interaksi halaman + panduan Simulasi SQL interaktif manual (Undo, Redo, Reset Default) di pojok kanan bawah

Cara Menjalankan di XAMPP:
1. Salin folder `playdisc_store` ke dalam `C:\xampp\htdocs\playdisc_store`.
2. Buka XAMPP Control Panel, klik Start pada **Apache** dan **MySQL**.
3. Buka browser ke `http://localhost/playdisc_store/` - kamu akan otomatis diarahkan ke halaman Instalasi Database (`install.php`).
4. Isi Host (`localhost`), Port (`3306`), Username (`root`), Password (kosongkan jika default XAMPP), dan Nama Database (`playdisc_store`), lalu klik **Instal & Hubungkan Database MySQL**.
5. Setelah berhasil, klik **Masuk ke PlayDisc Store** (kamu juga bisa mengecek tabelnya langsung di `http://localhost/phpmyadmin`).
