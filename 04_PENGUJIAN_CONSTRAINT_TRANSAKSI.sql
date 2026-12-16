USE playdisc_store;

START TRANSACTION;
INSERT INTO orders (order_code, customer_id, shipping_address, shipping_cost, order_status)
VALUES ('PD-UJI-TX', 5, 'Jl. Kaliurang Km 5, Yogyakarta', 20000.00, 'PENDING');
SET @tx_order_id = LAST_INSERT_ID();
INSERT INTO order_items (order_id, edition_id, quantity, unit_price)
VALUES (@tx_order_id, 5, 1, 199000.00);
UPDATE game_editions SET stock = stock - 1 WHERE edition_id = 5 AND stock >= 1;
INSERT INTO payments (order_id, payment_method, amount_paid, payment_status, reference_number)
VALUES (@tx_order_id, 'E_WALLET', 219000.00, 'PENDING', 'REF-UJI-TX01');
SELECT edition_id, sku, stock AS stok_sementara FROM game_editions WHERE edition_id = 5;
ROLLBACK;

SELECT edition_id, sku, stock AS stok_setelah_rollback FROM game_editions WHERE edition_id = 5;
SELECT COUNT(*) AS sisa_pesanan_uji FROM orders WHERE order_code = 'PD-UJI-TX';
