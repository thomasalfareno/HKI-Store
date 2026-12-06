-- DML PlayDisc Store
-- Kelompok: HKI Store (Kelas SBD C)

USE playdisc_store;

-- 1. Isi tabel publishers
INSERT INTO publishers (publisher_id, publisher_name, country, website) VALUES
(1, 'Nintendo', 'Japan', 'https://www.nintendo.com'),
(2, 'Xbox Game Studios', 'USA', 'https://www.xbox.com/games'),
(3, 'ConcernedApe', 'USA', 'https://www.stardewvalley.net'),
(4, 'Team Cherry', 'Australia', NULL),
(5, 'Sony Interactive Entertainment', 'Japan', 'https://www.playstation.com'),
(6, 'Capcom', 'Japan', 'https://www.capcom.com');

-- 2. Isi tabel genres
INSERT INTO genres (genre_id, genre_name, description) VALUES
(1, 'Adventure', 'Game petualangan dan eksplorasi dunia'),
(2, 'Simulation', 'Game simulasi kehidupan dan manajemen'),
(3, 'Platformer', 'Game tantangan melompat dan rintangan platform'),
(4, 'Racing', 'Game balap kendaraan dan kompetisi kecepatan'),
(5, 'Action', 'Game aksi pertarungan cepat dan refleks'),
(6, 'RPG', 'Role-Playing Game dengan pengembangan karakter dan cerita');

-- 3. Isi tabel platforms
INSERT INTO platforms (platform_id, platform_name, manufacturer) VALUES
(1, 'Nintendo Switch', 'Nintendo'),
(2, 'PC', 'Various'),
(3, 'Xbox Series X', 'Microsoft'),
(4, 'PS5', 'Sony');

-- 4. Isi tabel games
INSERT INTO games (game_id, publisher_id, title, release_date, age_rating, description) VALUES
(1, 1, 'Mario Kart 8 Deluxe', '2017-04-28', 'E', 'Balapan seru bersama karakter ikonik Nintendo.'),
(2, 2, 'Forza Horizon 5', '2021-11-09', 'E', 'Eksplorasi dunia terbuka Meksiko melalui festival balap.'),
(3, 3, 'Stardew Valley', '2016-02-26', 'E10+', 'Membangun pertanian impian dan berinteraksi dengan warga desa.'),
(4, 4, 'Hollow Knight', '2017-02-24', 'E10+', 'Petualangan aksi 2D di kerajaan bawah tanah Hallownest.'),
(5, 5, 'Marvel''s Spider-Man 2', '2023-10-20', 'T', 'Aksi Peter Parker dan Miles Morales melindungi kota New York.'),
(6, 6, 'Resident Evil 4 Remake', '2023-03-24', 'M', 'Survival horror misi penyelamatan Leon S. Kennedy.');

-- 5. Isi tabel game_genres
INSERT INTO game_genres (game_id, genre_id) VALUES
(1, 4),
(2, 1),
(2, 4),
(3, 2),
(3, 6),
(4, 1),
(4, 3),
(5, 1),
(5, 5),
(6, 1),
(6, 5);

-- 6. Isi tabel game_editions (stok awal sebelum dikurangi pesanan)
INSERT INTO game_editions (edition_id, game_id, platform_id, sku, media_type, price, stock) VALUES
(1, 1, 1, 'MK8-SW-F', 'DVD_FISIK', 699000.00, 15),
(2, 2, 2, 'FH5-PC-D', 'DIGITAL_KEY', 499000.00, 20),
(3, 2, 3, 'FH5-XB-F', 'DVD_FISIK', 599000.00, 9),
(4, 3, 2, 'SDV-PC-D', 'DIGITAL_KEY', 115000.00, 35),
(5, 3, 1, 'SDV-SW-D', 'DIGITAL_KEY', 199000.00, 12),
(6, 4, 2, 'HK-PC-D', 'DIGITAL_KEY', 130000.00, 18),
(7, 5, 4, 'SM2-PS5-F', 'DVD_FISIK', 1029000.00, 10),
(8, 6, 4, 'RE4-PS5-F', 'DVD_FISIK', 799000.00, 8),
(9, 6, 2, 'RE4-PC-D', 'DIGITAL_KEY', 599000.00, 25);

-- 7. Isi tabel customers
INSERT INTO customers (customer_id, full_name, email, password_hash, phone, city, address, created_at) VALUES
(1, 'Raka Pratama', 'raka@gmail.com', 'hash_raka123', '081234567801', 'Surabaya', 'Jl. Raya Darmo No. 12, Surabaya', '2026-11-20 09:00:00'),
(2, 'Nadia Putri', 'nadia@gmail.com', 'hash_nadia123', '081234567802', 'Malang', 'Jl. Soekarno Hatta No. 45, Malang', '2026-11-21 10:30:00'),
(3, 'Dimas Putra', 'dimas@gmail.com', 'hash_dimas123', '081234567803', 'Bandung', 'Jl. Ir. H. Juanda No. 88, Bandung', '2026-11-22 13:15:00'),
(4, 'Alya Maharani', 'alya@gmail.com', 'hash_alya123', '081234567804', 'Jakarta', 'Jl. Jend. Sudirman Kav. 21, Jakarta', '2026-11-25 16:40:00'),
(5, 'Bima Prakoso', 'bima@gmail.com', 'hash_bima123', '081234567805', 'Yogyakarta', 'Jl. Kaliurang Km 5, Yogyakarta', '2026-11-28 08:20:00');

-- 8. Isi tabel admins
INSERT INTO admins (admin_id, full_name, email, password_hash, role, created_at) VALUES
(1, 'Admin Utama', 'superadmin@playdisc.com', 'hash_admin01', 'SUPER_ADMIN', '2026-11-01 08:00:00'),
(2, 'Staf Katalog', 'catalog@playdisc.com', 'hash_admin02', 'STAFF_CATALOG', '2026-11-01 08:05:00'),
(3, 'Staf Pesanan', 'order@playdisc.com', 'hash_admin03', 'STAFF_ORDER', '2026-11-01 08:10:00');

-- 9. Isi tabel orders
INSERT INTO orders (order_id, order_code, customer_id, admin_id, order_date, shipping_address, shipping_cost, order_status) VALUES
(1, 'PD-001', 1, 3, '2026-12-01 10:00:00', 'Jl. Raya Darmo No. 12, Surabaya', 20000.00, 'COMPLETED'),
(2, 'PD-002', 2, 3, '2026-12-02 11:00:00', NULL, 0.00, 'PAID'),
(3, 'PD-003', 3, NULL, '2026-12-03 12:00:00', NULL, 0.00, 'PENDING'),
(4, 'PD-004', 4, 3, '2026-12-03 15:30:00', 'Kantor Menara BCA Lt. 15, Jakarta', 25000.00, 'SHIPPED'),
(5, 'PD-005', 1, 3, '2026-12-04 09:15:00', 'Jl. Raya Darmo No. 12, Surabaya', 20000.00, 'CANCELLED'),
(6, 'PD-006', 2, NULL, '2026-12-05 14:20:00', 'Jl. Soekarno Hatta No. 45, Malang', 22000.00, 'PENDING');

-- 10. Isi tabel order_items
INSERT INTO order_items (order_id, edition_id, quantity, unit_price) VALUES
(1, 1, 1, 699000.00),
(1, 4, 1, 115000.00),
(2, 2, 1, 499000.00),
(3, 6, 2, 130000.00),
(4, 7, 1, 1029000.00),
(4, 9, 1, 549000.00),
(5, 7, 2, 1029000.00),
(6, 8, 1, 799000.00);

-- Update stok game_editions sesuai pesanan aktif (pesanan 5 berstatus CANCELLED sehingga stoknya tidak berkurang)
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 1;
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 2;
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 4;
UPDATE game_editions SET stock = stock - 2 WHERE edition_id = 6;
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 7;
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 8;
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 9;

-- 11. Isi tabel payments (pesanan 6 belum memiliki pembayaran untuk contoh relasi 1 : 0..1)
INSERT INTO payments (payment_id, order_id, payment_method, payment_date, amount_paid, payment_status, reference_number) VALUES
(1, 1, 'TRANSFER_BANK', '2026-12-01 10:15:00', 834000.00, 'VERIFIED', 'REF-001'),
(2, 2, 'E_WALLET', '2026-12-02 11:05:00', 499000.00, 'VERIFIED', 'REF-002'),
(3, 3, 'TRANSFER_BANK', '2026-12-03 12:10:00', 260000.00, 'PENDING', NULL),
(4, 4, 'KARTU_KREDIT', '2026-12-03 15:35:00', 1603000.00, 'VERIFIED', 'REF-004'),
(5, 5, 'TRANSFER_BANK', '2026-12-04 09:30:00', 2078000.00, 'FAILED', 'REF-005');

-- 12. Isi tabel reviews
INSERT INTO reviews (review_id, customer_id, game_id, rating, comment, review_date) VALUES
(1, 1, 1, 5, 'Pengiriman DVD Switch cepat dan kemasan aman.', '2026-12-02 19:00:00'),
(2, 1, 3, 5, 'Game simulasi santai dan sangat menyenangkan.', '2026-12-02 19:10:00'),
(3, 2, 2, 4, 'Digital key langsung diterima dan mudah diaktivasi.', '2026-12-02 20:00:00'),
(4, 4, 5, 5, 'Grafis dan performa di PS5 sangat bagus.', '2026-12-04 18:30:00'),
(5, 4, 6, 4, NULL, '2026-12-04 18:45:00');
