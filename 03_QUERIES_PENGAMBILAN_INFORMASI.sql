USE playdisc_store;

SELECT e.edition_id, e.sku, g.title, p.publisher_name, pl.platform_name, e.media_type, e.price, e.stock
FROM game_editions e
JOIN games g ON e.game_id = g.game_id
JOIN publishers p ON g.publisher_id = p.publisher_id
JOIN platforms pl ON e.platform_id = pl.platform_id
WHERE e.stock > 0
ORDER BY e.price ASC, g.title ASC;

SELECT g.game_id, g.title, g.age_rating, gen.genre_name
FROM games g
JOIN game_genres gg ON g.game_id = gg.game_id
JOIN genres gen ON gg.genre_id = gen.genre_id
ORDER BY g.title ASC, gen.genre_name ASC;

SELECT e.media_type, COUNT(e.edition_id) AS jumlah_varian, SUM(e.stock) AS total_stok,
       MIN(e.price) AS harga_terendah, MAX(e.price) AS harga_tertinggi, ROUND(AVG(e.price), 2) AS rata_harga
FROM game_editions e
GROUP BY e.media_type
ORDER BY total_stok DESC;

SELECT p.publisher_id, p.publisher_name, COUNT(DISTINCT g.game_id) AS jumlah_game,
       COALESCE(SUM(e.stock), 0) AS total_stok
FROM publishers p
LEFT JOIN games g ON p.publisher_id = g.publisher_id
LEFT JOIN game_editions e ON g.game_id = e.game_id
GROUP BY p.publisher_id, p.publisher_name
ORDER BY total_stok DESC, p.publisher_name ASC;

SELECT e.edition_id, e.sku, e.media_type, e.price, e.stock
FROM game_editions e
WHERE e.price > (SELECT AVG(price) FROM game_editions)
ORDER BY e.price DESC;

SELECT e.edition_id, e.sku, e.media_type, e.price, e.stock
FROM game_editions e
WHERE e.edition_id NOT IN (SELECT DISTINCT edition_id FROM order_items)
ORDER BY e.edition_id ASC;

SELECT r.review_id, c.full_name AS pelanggan, c.city, g.title, r.rating, r.comment, r.review_date
FROM reviews r
JOIN customers c ON r.customer_id = c.customer_id
JOIN games g ON r.game_id = g.game_id
ORDER BY r.rating DESC, r.review_date DESC;

SELECT c.customer_id, c.full_name, c.city, o.order_code, o.order_status, o.order_date
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
ORDER BY c.customer_id ASC, o.order_date DESC;

SELECT g.game_id, g.title, COUNT(r.review_id) AS jumlah_ulasan,
       COALESCE(ROUND(AVG(r.rating), 2), 0) AS rata_rating
FROM games g
LEFT JOIN reviews r ON g.game_id = r.game_id
GROUP BY g.game_id, g.title
ORDER BY rata_rating DESC, jumlah_ulasan DESC;

SELECT c.city, COUNT(DISTINCT c.customer_id) AS jumlah_pelanggan,
       COUNT(DISTINCT o.order_id) AS jumlah_pesanan
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
GROUP BY c.city
ORDER BY jumlah_pesanan DESC, c.city ASC;

SELECT c.customer_id, c.full_name, c.email, c.city
FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)
ORDER BY c.customer_id ASC;

SELECT g.game_id, g.title, g.age_rating, g.release_date
FROM games g
WHERE g.game_id IN (SELECT DISTINCT game_id FROM reviews)
ORDER BY g.game_id ASC;

SELECT o.order_code, c.full_name AS pelanggan, e.sku, g.title, oi.quantity, oi.unit_price,
       (oi.quantity * oi.unit_price) AS subtotal_item
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
JOIN game_editions e ON oi.edition_id = e.edition_id
JOIN games g ON e.game_id = g.game_id
ORDER BY o.order_id ASC, e.sku ASC;

SELECT o.order_id, o.order_code, c.full_name AS pelanggan, o.order_status,
       pay.payment_method, pay.payment_status, pay.amount_paid, adm.full_name AS staf_pemroses
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
LEFT JOIN payments pay ON o.order_id = pay.order_id
LEFT JOIN admins adm ON o.admin_id = adm.admin_id
ORDER BY o.order_id ASC;

SELECT c.city, COUNT(DISTINCT o.order_id) AS jumlah_transaksi, SUM(oi.quantity) AS unit_terjual,
       SUM(oi.quantity * oi.unit_price) AS omzet_produk
FROM customers c
JOIN orders o ON c.customer_id = o.customer_id
JOIN order_items oi ON o.order_id = oi.order_id
WHERE o.order_status <> 'CANCELLED'
GROUP BY c.city
ORDER BY omzet_produk DESC;

SELECT pay.payment_method, pay.payment_status, COUNT(pay.payment_id) AS jumlah_transaksi,
       SUM(pay.amount_paid) AS total_nominal
FROM payments pay
GROUP BY pay.payment_method, pay.payment_status
ORDER BY total_nominal DESC;

SELECT o.order_code, c.full_name, pay.payment_method, pay.amount_paid, pay.payment_status
FROM orders o
JOIN customers c ON o.customer_id = c.customer_id
JOIN payments pay ON o.order_id = pay.order_id
WHERE pay.amount_paid > (SELECT AVG(amount_paid) FROM payments)
ORDER BY pay.amount_paid DESC;

SELECT o.order_id, o.order_code, o.customer_id, o.shipping_cost, o.order_status
FROM orders o
WHERE o.order_id NOT IN (SELECT order_id FROM payments)
ORDER BY o.order_id ASC;

SELECT pl.platform_name, g.title, e.sku, e.media_type, oi.quantity, oi.unit_price, o.order_status
FROM order_items oi
JOIN orders o ON oi.order_id = o.order_id
JOIN game_editions e ON oi.edition_id = e.edition_id
JOIN games g ON e.game_id = g.game_id
JOIN platforms pl ON e.platform_id = pl.platform_id
WHERE o.order_status <> 'CANCELLED'
ORDER BY pl.platform_name ASC, oi.quantity DESC;

SELECT a.admin_id, a.full_name AS nama_admin, a.role, o.order_code, c.full_name AS pelanggan, o.order_status
FROM admins a
JOIN orders o ON a.admin_id = o.admin_id
JOIN customers c ON o.customer_id = c.customer_id
ORDER BY a.admin_id ASC, o.order_id ASC;

SELECT pl.platform_id, pl.platform_name, COALESCE(SUM(oi.quantity), 0) AS total_unit_terjual,
       COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total_omzet
FROM platforms pl
LEFT JOIN game_editions e ON pl.platform_id = e.platform_id
LEFT JOIN order_items oi ON e.edition_id = oi.edition_id
LEFT JOIN orders o ON oi.order_id = o.order_id
WHERE o.order_status IS NULL OR o.order_status <> 'CANCELLED'
GROUP BY pl.platform_id, pl.platform_name
ORDER BY total_omzet DESC;

SELECT a.admin_id, a.full_name, a.role, COUNT(o.order_id) AS jumlah_pesanan_ditangani
FROM admins a
LEFT JOIN orders o ON a.admin_id = o.admin_id
GROUP BY a.admin_id, a.full_name, a.role
ORDER BY jumlah_pesanan_ditangani DESC, a.admin_id ASC;

SELECT g.game_id, g.title, g.release_date, g.age_rating
FROM games g
WHERE g.publisher_id IN (SELECT publisher_id FROM publishers WHERE country = 'Japan')
ORDER BY g.release_date DESC;

SELECT g.game_id, g.title, g.age_rating, g.release_date
FROM games g
WHERE g.game_id IN (
    SELECT game_id FROM game_editions WHERE price = (SELECT MAX(price) FROM game_editions)
);
