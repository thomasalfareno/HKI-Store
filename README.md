<p align="left">
  <img src="assets/logo-full.svg" alt="PlayDisc Store" height="44">
</p>

# PlayDisc Store

Aplikasi web toko game untuk edisi fisik (DVD/disc) dan kode lisensi digital (PlayStation, Nintendo Switch, Xbox, dan PC). Dibangun menggunakan PHP native (`mysqli`), MySQL/MariaDB, HTML, CSS, dan Vanilla JavaScript tanpa framework atau tahap build.

## Fitur

- **Katalog & Filter**: Pencarian judul game serta filter berdasarkan platform, genre, dan penerbit, lengkap dengan varian edisi fisik (`DVD_FISIK`) dan digital.
- **Keranjang & Checkout Transaksional**: Proses checkout berjalan dalam transaksi MySQL untuk validasi stok, perhitungan ongkos kirim edisi fisik, serta opsi pembayaran langsung atau menyusul.
- **Akun Pelanggan & Ulasan**: Pendaftaran akun, pembaruan profil, riwayat pesanan, pengiriman bukti pembayaran, dan ulasan game (dibatasi satu ulasan per pelanggan per game dengan rating 1-5).
- **Panel Admin**: Pengelolaan data master (penerbit, genre, platform), katalog game, varian SKU, harga dan stok, staf admin, verifikasi pembayaran, pembaruan status pesanan (dengan pengembalian stok otomatis saat dibatalkan), serta rekap penjualan.
- **Simulasi SQL Interaktif**: Panel panduan di antarmuka web untuk menguji operasi CRUD dan constraint database (`UNIQUE`, `CHECK`, `ON DELETE RESTRICT`), dilengkapi kontrol Undo, Redo, dan Reset Database.
- **Installer Web (`install.php`)**: Pengaturan koneksi MySQL, pembuatan file `config/koneksi.php`, serta eksekusi otomatis skema tabel dan data awal dari browser.

## Prasyarat

- PHP 8.0+ dengan ekstensi `mysqli` aktif
- MySQL 8.0+ atau MariaDB 10.4+
- Web server lokal seperti XAMPP, Laragon, atau Apache dengan `mod_mime` dan `mod_dir`

## Instalasi & Menjalankan (XAMPP)

1. Ekstrak folder proyek ke direktori web server, misalnya:
   ```text
   C:\xampp\htdocs\playdisc_store
   ```
2. Jalankan layanan **Apache** dan **MySQL** melalui XAMPP Control Panel.
3. Buka browser dan akses:
   ```text
   http://localhost/playdisc_store/
   ```
   Jika `config/koneksi.php` belum tersedia, aplikasi akan mengarahkan otomatis ke `install.php`.
4. Isi konfigurasi koneksi MySQL pada halaman instalasi:
   - **Host**: `localhost`
   - **Port**: `3306`
   - **Username**: `root`
   - **Password**: kosongkan jika memakai konfigurasi bawaan XAMPP
   - **Nama Database**: `playdisc_store`
5. Klik **Instal & Hubungkan Database MySQL**. Proses ini akan membuat database, menjalankan `database/01_DDL.sql` serta `database/02_DML.sql`, lalu menghasilkan `config/koneksi.php`.
6. Setelah instalasi selesai, klik **Masuk ke PlayDisc Store**.

### Konfigurasi Manual (Opsional)

Jika ingin mengatur koneksi tanpa `install.php`:

1. Buat database `playdisc_store` di MySQL/phpMyAdmin.
2. Impor `database/01_DDL.sql` lalu `database/02_DML.sql`.
3. Salin `config/koneksi.example.php` menjadi `config/koneksi.php` dan sesuaikan kredensial database.

## Struktur Proyek

```text
playdisc_store/
├── index.php                  # Halaman utama aplikasi
├── install.php                # Halaman instalasi koneksi & inisialisasi database
├── api.php                    # Endpoint JSON untuk seluruh operasi CRUD & transaksi
├── .htaccess                  # Konfigurasi Apache (DirectoryIndex & MIME types)
├── site.webmanifest           # Web app manifest
├── favicon.ico                # Ikon browser
├── assets/
│   ├── app.js                 # Logika SPA, interaksi UI, dan panel simulasi SQL
│   ├── style.css              # Stylesheet antarmuka responsif
│   ├── logo.svg               # Logo simbol vektor
│   ├── logo-full.svg          # Logo horizontal dengan wordmark
│   ├── favicon.svg            # Favicon vektor
│   ├── apple-touch-icon.png   # Ikon Apple Touch
│   ├── icon-192.png           # Ikon manifest 192x192
│   ├── icon-512.png           # Ikon manifest 512x512
│   └── og-image.png           # Gambar pratinjau Open Graph
├── config/
│   ├── koneksi.example.php    # Template konfigurasi koneksi MySQL
│   └── helper_db.php          # Helper pengambilan tabel & eksekusi skrip SQL
└── database/
    ├── 01_DDL.sql             # Definisi 12 tabel, relasi, dan constraint
    ├── 02_DML.sql             # Data awal katalog, pelanggan, pesanan, dan ulasan
    ├── 03_QUERIES_PENGAMBILAN_INFORMASI.sql
    └── 04_PENGUJIAN_CONSTRAINT_TRANSAKSI.sql
```

## Skema Database

Database `playdisc_store` terdiri dari 12 tabel berelasi:

| Tabel | Fungsi |
| :--- | :--- |
| `publishers` | Data penerbit game beserta negara asal dan situs web |
| `genres` | Daftar kategori genre game |
| `platforms` | Daftar platform konsol dan PC |
| `games` | Katalog judul game yang terhubung ke penerbit |
| `game_genres` | Tabel asosiatif relasi M:N antara `games` dan `genres` |
| `game_editions` | Varian produk per platform/media (SKU unik, harga, stok) |
| `customers` | Data pelanggan dengan email unik |
| `admins` | Data staf admin dan peran pengelola pesanan |
| `orders` | Header pesanan, alamat pengiriman, ongkos kirim, dan status |
| `order_items` | Rincian item per pesanan beserta harga satuan saat transaksi |
| `payments` | Catatan pembayaran pesanan (relasi 1 : 0..1 terhadap `orders`) |
| `reviews` | Ulasan dan rating (1-5) pelanggan terhadap judul game |

## Catatan Keamanan

File `config/koneksi.php` dibuat secara lokal saat instalasi dan menyimpan kredensial database. Pastikan file tersebut tidak ikut terpublikasi ke repositori publik (tambahkan ke `.gitignore` jika menggunakan Git).
