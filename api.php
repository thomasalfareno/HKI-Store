<?php

header('Content-Type: application/json; charset=utf-8');

$config_file = __DIR__ . '/config/koneksi.php';
if (!file_exists($config_file)) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'need_install' => true, 'message' => 'Database belum diinstal.']);
    exit;
}

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    require_once $config_file;
    require_once __DIR__ . '/config/helper_db.php';
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'need_install' => true, 'message' => 'Koneksi MySQL gagal: ' . $e->getMessage()]);
    exit;
}

function terjemahkanErrorMysql(Throwable $e): string {
    $code = $e instanceof mysqli_sql_exception ? $e->getCode() : 0;
    $msg  = $e->getMessage();

    if ($code === 1062) {
        if (stripos($msg, 'email') !== false) return 'Alamat email sudah terdaftar (ditolak constraint UNIQUE di MySQL).';
        if (stripos($msg, 'sku') !== false)   return 'Kode SKU sudah terdaftar (ditolak constraint UNIQUE di MySQL).';
        if (stripos($msg, 'reference_number') !== false) return 'Nomor referensi pembayaran sudah pernah digunakan (UNIQUE di MySQL).';
        if (stripos($msg, 'customer_id') !== false) return 'Setiap pelanggan hanya dapat mengirim satu ulasan per judul game (UNIQUE di MySQL).';
        if (stripos($msg, 'game_id') !== false) return 'Varian produk dengan kombinasi game, platform, dan media tersebut sudah ada (UNIQUE di MySQL).';
        return 'Data duplikat ditolak oleh constraint UNIQUE MySQL.';
    }
    if ($code === 1451) {
        return 'Tidak dapat dihapus (ON DELETE RESTRICT di MySQL): Data ini masih digunakan pada tabel relasi/transaksi.';
    }
    if ($code === 4025 || $code === 3819) {
        return 'Nilai input tidak memenuhi aturan CHECK constraint pada MySQL.';
    }
    return $msg;
}

$action = $_GET['action'] ?? ($_POST['action'] ?? 'state');
$raw    = file_get_contents('php://input');
$input  = $raw ? (json_decode($raw, true) ?? []) : $_POST;

try {
    $message = 'OK';

    switch ($action) {

        case 'state':
            break;

        case 'reset_db':
            mysqli_query($conn, 'SET FOREIGN_KEY_CHECKS = 0');
            $drop_tables = [
                'reviews', 'payments', 'order_items', 'orders', 'admins', 'customers',
                'game_editions', 'game_genres', 'games', 'platforms', 'genres', 'publishers'
            ];
            foreach ($drop_tables as $t) {
                mysqli_query($conn, "DROP TABLE IF EXISTS `$t`");
            }
            mysqli_query($conn, 'SET FOREIGN_KEY_CHECKS = 1');

            eksekusiFileSql($conn, __DIR__ . '/database/01_DDL.sql');
            eksekusiFileSql($conn, __DIR__ . '/database/02_DML.sql');
            $message = 'Database MySQL berhasil dikembalikan ke data awal (01_DDL.sql & 02_DML.sql).';
            break;

        case 'register_customer':
            $full_name = trim($input['full_name'] ?? '');
            $email     = strtolower(trim($input['email'] ?? ''));
            $pass_hash = trim($input['password_hash'] ?? 'hash_baru123');
            $phone     = trim($input['phone'] ?? '');
            $city      = trim($input['city'] ?? '');
            $address   = trim($input['address'] ?? '');

            $stmt = mysqli_prepare($conn,
                'INSERT INTO customers (full_name, email, password_hash, phone, city, address) VALUES (?, ?, ?, ?, ?, ?)'
            );
            mysqli_stmt_bind_param($stmt, 'ssssss', $full_name, $email, $pass_hash, $phone, $city, $address);
            mysqli_stmt_execute($stmt);
            $new_id  = (int) mysqli_insert_id($conn);
            $message = "Akun pelanggan $full_name berhasil disimpan ke MySQL.";
            echo json_encode(['ok' => true, 'message' => $message, 'new_customer_id' => $new_id, 'db' => ambilSemuaTabel($conn)]);
            exit;

        case 'update_customer':
            $cid       = (int) ($input['customer_id'] ?? 0);
            $full_name = trim($input['full_name'] ?? '');
            $email     = strtolower(trim($input['email'] ?? ''));
            $phone     = trim($input['phone'] ?? '');
            $city      = trim($input['city'] ?? '');
            $address   = trim($input['address'] ?? '');

            $stmt = mysqli_prepare($conn,
                'UPDATE customers SET full_name = ?, email = ?, phone = ?, city = ?, address = ? WHERE customer_id = ?'
            );
            mysqli_stmt_bind_param($stmt, 'sssssi', $full_name, $email, $phone, $city, $address, $cid);
            mysqli_stmt_execute($stmt);
            $message = 'Profil pelanggan berhasil diperbarui di MySQL.';
            break;

        case 'delete_customer':
            $cid  = (int) ($input['customer_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM customers WHERE customer_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $cid);
            mysqli_stmt_execute($stmt);
            $message = 'Akun pelanggan berhasil dihapus dari MySQL.';
            break;

        case 'checkout':
            $customer_id = (int) ($input['customer_id'] ?? 0);
            $items       = $input['items'] ?? [];
            $pay_mode    = $input['pay_mode'] ?? 'now';

            if (empty($items) || !is_array($items)) {
                throw new Exception('Keranjang belanja kosong.');
            }

            mysqli_begin_transaction($conn);
            try {
                $has_physical = false;
                $subtotal     = 0.0;
                $verified_items = [];

                $stmt_ed = mysqli_prepare($conn, 'SELECT edition_id, sku, media_type, price, stock FROM game_editions WHERE edition_id = ? FOR UPDATE');
                foreach ($items as $it) {
                    $eid = (int) ($it['edition_id'] ?? 0);
                    $qty = (int) ($it['quantity'] ?? 0);
                    if ($qty <= 0) {
                        throw new Exception('Jumlah pembelian harus lebih dari 0.');
                    }
                    mysqli_stmt_bind_param($stmt_ed, 'i', $eid);
                    mysqli_stmt_execute($stmt_ed);
                    $res_ed = mysqli_stmt_get_result($stmt_ed);
                    $ed     = mysqli_fetch_assoc($res_ed);

                    if (!$ed) {
                        throw new Exception('Varian produk tidak ditemukan.');
                    }
                    if ((int) $ed['stock'] < $qty) {
                        throw new Exception('Stok ' . $ed['sku'] . ' tidak mencukupi (tersisa ' . $ed['stock'] . ').');
                    }
                    if ($ed['media_type'] === 'DVD_FISIK') {
                        $has_physical = true;
                    }
                    $price = (float) $ed['price'];
                    $subtotal += $price * $qty;
                    $verified_items[] = ['edition_id' => $eid, 'quantity' => $qty, 'unit_price' => $price];
                }

                $shipping_address = $has_physical ? trim($input['shipping_address'] ?? '') : null;
                $shipping_cost    = $has_physical ? (float) ($input['shipping_cost'] ?? 0) : 0.0;

                if ($has_physical && $shipping_address === '') {
                    throw new Exception('Alamat pengiriman wajib diisi untuk pembelian DVD fisik.');
                }
                if ($shipping_cost < 0) {
                    throw new Exception('Biaya pengiriman tidak boleh negatif.');
                }

                $res_max  = mysqli_query($conn, 'SELECT COALESCE(MAX(order_id), 0) + 1 AS next_id FROM orders');
                $next_num = (int) mysqli_fetch_assoc($res_max)['next_id'];
                $temp_code = 'TMP-' . uniqid();

                $stmt_ord = mysqli_prepare($conn,
                    "INSERT INTO orders (order_code, customer_id, admin_id, shipping_address, shipping_cost, order_status) VALUES (?, ?, NULL, ?, ?, 'PENDING')"
                );
                mysqli_stmt_bind_param($stmt_ord, 'sisd', $temp_code, $customer_id, $shipping_address, $shipping_cost);
                mysqli_stmt_execute($stmt_ord);
                $order_id   = (int) mysqli_insert_id($conn);
                $order_code = 'PD-' . str_pad((string) max($next_num, $order_id), 3, '0', STR_PAD_LEFT);

                $stmt_code = mysqli_prepare($conn, 'UPDATE orders SET order_code = ? WHERE order_id = ?');
                mysqli_stmt_bind_param($stmt_code, 'si', $order_code, $order_id);
                mysqli_stmt_execute($stmt_code);

                $stmt_item  = mysqli_prepare($conn, 'INSERT INTO order_items (order_id, edition_id, quantity, unit_price) VALUES (?, ?, ?, ?)');
                $stmt_stock = mysqli_prepare($conn, 'UPDATE game_editions SET stock = stock - ? WHERE edition_id = ?');

                foreach ($verified_items as $vi) {
                    mysqli_stmt_bind_param($stmt_item, 'iiid', $order_id, $vi['edition_id'], $vi['quantity'], $vi['unit_price']);
                    mysqli_stmt_execute($stmt_item);

                    mysqli_stmt_bind_param($stmt_stock, 'ii', $vi['quantity'], $vi['edition_id']);
                    mysqli_stmt_execute($stmt_stock);
                }

                if ($pay_mode === 'now') {
                    $method = trim($input['payment_method'] ?? 'TRANSFER_BANK');
                    $ref    = trim($input['reference_number'] ?? '');
                    $ref    = ($ref === '') ? null : $ref;
                    $total  = $subtotal + $shipping_cost;

                    $stmt_pay = mysqli_prepare($conn,
                        "INSERT INTO payments (order_id, payment_method, amount_paid, payment_status, reference_number) VALUES (?, ?, ?, 'PENDING', ?)"
                    );
                    mysqli_stmt_bind_param($stmt_pay, 'isds', $order_id, $method, $total, $ref);
                    mysqli_stmt_execute($stmt_pay);
                }

                mysqli_commit($conn);
                $message = "Pesanan $order_code berhasil disimpan ke database MySQL.";
                echo json_encode(['ok' => true, 'message' => $message, 'order_id' => $order_id, 'order_code' => $order_code, 'db' => ambilSemuaTabel($conn)]);
                exit;
            } catch (Throwable $txErr) {
                mysqli_rollback($conn);
                throw $txErr;
            }

        case 'submit_payment':
            $order_id = (int) ($input['order_id'] ?? 0);
            $method   = trim($input['payment_method'] ?? 'TRANSFER_BANK');
            $amount   = (float) ($input['amount_paid'] ?? 0);
            $ref      = trim($input['reference_number'] ?? '');
            $ref      = ($ref === '') ? null : $ref;

            $stmt = mysqli_prepare($conn,
                "INSERT INTO payments (order_id, payment_method, amount_paid, payment_status, reference_number) VALUES (?, ?, ?, 'PENDING', ?)"
            );
            mysqli_stmt_bind_param($stmt, 'isds', $order_id, $method, $amount, $ref);
            mysqli_stmt_execute($stmt);
            $message = 'Pembayaran berhasil dicatat ke tabel payments di MySQL.';
            break;

        case 'update_payment_status':
            $payment_id = (int) ($input['payment_id'] ?? 0);
            $new_status = trim($input['payment_status'] ?? '');
            $admin_id   = (int) ($input['admin_id'] ?? 1);

            $stmt = mysqli_prepare($conn, 'UPDATE payments SET payment_status = ? WHERE payment_id = ?');
            mysqli_stmt_bind_param($stmt, 'si', $new_status, $payment_id);
            mysqli_stmt_execute($stmt);

            $stmt_find = mysqli_prepare($conn, 'SELECT order_id FROM payments WHERE payment_id = ?');
            mysqli_stmt_bind_param($stmt_find, 'i', $payment_id);
            mysqli_stmt_execute($stmt_find);
            $row_p = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt_find));

            if ($row_p) {
                $oid = (int) $row_p['order_id'];
                if ($new_status === 'VERIFIED') {
                    $stmt_o = mysqli_prepare($conn, "UPDATE orders SET admin_id = ?, order_status = IF(order_status = 'PENDING', 'PAID', order_status) WHERE order_id = ?");
                    mysqli_stmt_bind_param($stmt_o, 'ii', $admin_id, $oid);
                } else {
                    $stmt_o = mysqli_prepare($conn, 'UPDATE orders SET admin_id = ? WHERE order_id = ?');
                    mysqli_stmt_bind_param($stmt_o, 'ii', $admin_id, $oid);
                }
                mysqli_stmt_execute($stmt_o);
            }
            $message = "Status pembayaran diperbarui ke $new_status di MySQL.";
            break;

        case 'update_order_status':
            $order_id   = (int) ($input['order_id'] ?? 0);
            $new_status = trim($input['order_status'] ?? '');
            $admin_id   = (int) ($input['admin_id'] ?? 1);

            mysqli_begin_transaction($conn);
            try {
                $stmt_cur = mysqli_prepare($conn, 'SELECT order_code, order_status FROM orders WHERE order_id = ? FOR UPDATE');
                mysqli_stmt_bind_param($stmt_cur, 'i', $order_id);
                mysqli_stmt_execute($stmt_cur);
                $cur = mysqli_fetch_assoc(mysqli_stmt_get_result($stmt_cur));

                if (!$cur) {
                    throw new Exception('Pesanan tidak ditemukan.');
                }
                if ($cur['order_status'] === 'CANCELLED') {
                    throw new Exception('Pesanan yang telah dibatalkan tidak dapat diaktifkan kembali.');
                }

                if ($new_status === 'CANCELLED' && $cur['order_status'] !== 'CANCELLED') {
                    $stmt_items = mysqli_prepare($conn, 'SELECT edition_id, quantity FROM order_items WHERE order_id = ?');
                    mysqli_stmt_bind_param($stmt_items, 'i', $order_id);
                    mysqli_stmt_execute($stmt_items);
                    $res_items = mysqli_stmt_get_result($stmt_items);

                    $stmt_restock = mysqli_prepare($conn, 'UPDATE game_editions SET stock = stock + ? WHERE edition_id = ?');
                    while ($it = mysqli_fetch_assoc($res_items)) {
                        $q = (int) $it['quantity'];
                        $e = (int) $it['edition_id'];
                        mysqli_stmt_bind_param($stmt_restock, 'ii', $q, $e);
                        mysqli_stmt_execute($stmt_restock);
                    }
                }

                $stmt_upd = mysqli_prepare($conn, 'UPDATE orders SET order_status = ?, admin_id = ? WHERE order_id = ?');
                mysqli_stmt_bind_param($stmt_upd, 'sii', $new_status, $admin_id, $order_id);
                mysqli_stmt_execute($stmt_upd);

                mysqli_commit($conn);
                $message = 'Status pesanan ' . $cur['order_code'] . " diperbarui ke $new_status di MySQL.";
            } catch (Throwable $txErr) {
                mysqli_rollback($conn);
                throw $txErr;
            }
            break;

        case 'submit_review':
            $cid     = (int) ($input['customer_id'] ?? 0);
            $gid     = (int) ($input['game_id'] ?? 0);
            $rating  = (int) ($input['rating'] ?? 0);
            $comment = trim($input['comment'] ?? '');
            $comment = ($comment === '') ? null : $comment;

            $stmt = mysqli_prepare($conn, 'INSERT INTO reviews (customer_id, game_id, rating, comment) VALUES (?, ?, ?, ?)');
            mysqli_stmt_bind_param($stmt, 'iiis', $cid, $gid, $rating, $comment);
            mysqli_stmt_execute($stmt);
            $message = 'Ulasan berhasil disimpan ke tabel reviews di MySQL.';
            break;

        case 'delete_review':
            $rid  = (int) ($input['review_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM reviews WHERE review_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $rid);
            mysqli_stmt_execute($stmt);
            $message = 'Ulasan dihapus dari MySQL.';
            break;

        case 'add_edition':
            $gid   = (int) ($input['game_id'] ?? 0);
            $pid   = (int) ($input['platform_id'] ?? 0);
            $sku   = strtoupper(trim($input['sku'] ?? ''));
            $media = trim($input['media_type'] ?? '');
            $price = (float) ($input['price'] ?? 0);
            $stock = (int) ($input['stock'] ?? 0);

            $stmt = mysqli_prepare($conn,
                'INSERT INTO game_editions (game_id, platform_id, sku, media_type, price, stock) VALUES (?, ?, ?, ?, ?, ?)'
            );
            mysqli_stmt_bind_param($stmt, 'iissdi', $gid, $pid, $sku, $media, $price, $stock);
            mysqli_stmt_execute($stmt);
            $message = "Varian $sku berhasil ditambahkan ke MySQL.";
            break;

        case 'edit_edition':
            $eid   = (int) ($input['edition_id'] ?? 0);
            $field = $input['field'] ?? '';
            if ($field === 'price') {
                $val  = (float) ($input['value'] ?? 0);
                $stmt = mysqli_prepare($conn, 'UPDATE game_editions SET price = ? WHERE edition_id = ?');
                mysqli_stmt_bind_param($stmt, 'di', $val, $eid);
            } elseif ($field === 'stock') {
                $val  = (int) ($input['value'] ?? 0);
                $stmt = mysqli_prepare($conn, 'UPDATE game_editions SET stock = ? WHERE edition_id = ?');
                mysqli_stmt_bind_param($stmt, 'ii', $val, $eid);
            } else {
                throw new Exception('Kolom perubahan tidak valid.');
            }
            mysqli_stmt_execute($stmt);
            $message = 'Data varian edisi diperbarui di MySQL.';
            break;

        case 'delete_edition':
            $eid  = (int) ($input['edition_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM game_editions WHERE edition_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $eid);
            mysqli_stmt_execute($stmt);
            $message = 'Varian edisi dihapus dari MySQL.';
            break;

        case 'add_game':
            $pub_id    = (int) ($input['publisher_id'] ?? 0);
            $title     = trim($input['title'] ?? '');
            $rel_date  = trim($input['release_date'] ?? '');
            $rating    = trim($input['age_rating'] ?? 'E');
            $desc      = trim($input['description'] ?? '');
            $desc      = ($desc === '') ? null : $desc;
            $genre_ids = $input['genre_ids'] ?? [];

            if (empty($genre_ids) || !is_array($genre_ids)) {
                throw new Exception('Pilih minimal satu kategori genre.');
            }

            mysqli_begin_transaction($conn);
            try {
                $stmt = mysqli_prepare($conn,
                    'INSERT INTO games (publisher_id, title, release_date, age_rating, description) VALUES (?, ?, ?, ?, ?)'
                );
                mysqli_stmt_bind_param($stmt, 'issss', $pub_id, $title, $rel_date, $rating, $desc);
                mysqli_stmt_execute($stmt);
                $game_id = (int) mysqli_insert_id($conn);

                $stmt_gg = mysqli_prepare($conn, 'INSERT INTO game_genres (game_id, genre_id) VALUES (?, ?)');
                foreach (array_unique(array_map('intval', $genre_ids)) as $gid) {
                    mysqli_stmt_bind_param($stmt_gg, 'ii', $game_id, $gid);
                    mysqli_stmt_execute($stmt_gg);
                }
                mysqli_commit($conn);
                $message = "Judul game \"$title\" berhasil disimpan ke MySQL.";
            } catch (Throwable $txErr) {
                mysqli_rollback($conn);
                throw $txErr;
            }
            break;

        case 'update_game':
            $game_id   = (int) ($input['game_id'] ?? 0);
            $pub_id    = (int) ($input['publisher_id'] ?? 0);
            $title     = trim($input['title'] ?? '');
            $rel_date  = trim($input['release_date'] ?? '');
            $rating    = trim($input['age_rating'] ?? 'E');
            $desc      = trim($input['description'] ?? '');
            $desc      = ($desc === '') ? null : $desc;
            $genre_ids = $input['genre_ids'] ?? [];

            if (empty($genre_ids) || !is_array($genre_ids)) {
                throw new Exception('Pilih minimal satu kategori genre.');
            }

            mysqli_begin_transaction($conn);
            try {
                $stmt = mysqli_prepare($conn,
                    'UPDATE games SET publisher_id = ?, title = ?, release_date = ?, age_rating = ?, description = ? WHERE game_id = ?'
                );
                mysqli_stmt_bind_param($stmt, 'issssi', $pub_id, $title, $rel_date, $rating, $desc, $game_id);
                mysqli_stmt_execute($stmt);

                $stmt_del_gg = mysqli_prepare($conn, 'DELETE FROM game_genres WHERE game_id = ?');
                mysqli_stmt_bind_param($stmt_del_gg, 'i', $game_id);
                mysqli_stmt_execute($stmt_del_gg);

                $stmt_gg = mysqli_prepare($conn, 'INSERT INTO game_genres (game_id, genre_id) VALUES (?, ?)');
                foreach (array_unique(array_map('intval', $genre_ids)) as $gid) {
                    mysqli_stmt_bind_param($stmt_gg, 'ii', $game_id, $gid);
                    mysqli_stmt_execute($stmt_gg);
                }
                mysqli_commit($conn);
                $message = "Data judul game \"$title\" berhasil diperbarui di MySQL.";
            } catch (Throwable $txErr) {
                mysqli_rollback($conn);
                throw $txErr;
            }
            break;

        case 'delete_game':
            $gid  = (int) ($input['game_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM games WHERE game_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $gid);
            mysqli_stmt_execute($stmt);
            $message = 'Judul game dihapus dari MySQL.';
            break;

        case 'add_publisher':
            $name    = trim($input['publisher_name'] ?? '');
            $country = trim($input['country'] ?? '');
            $web     = trim($input['website'] ?? '');
            $web     = ($web === '') ? null : $web;

            $stmt = mysqli_prepare($conn, 'INSERT INTO publishers (publisher_name, country, website) VALUES (?, ?, ?)');
            mysqli_stmt_bind_param($stmt, 'sss', $name, $country, $web);
            mysqli_stmt_execute($stmt);
            $message = 'Penerbit baru ditambahkan ke MySQL.';
            break;

        case 'update_publisher':
            $id      = (int) ($input['publisher_id'] ?? 0);
            $name    = trim($input['publisher_name'] ?? '');
            $country = trim($input['country'] ?? '');
            $web     = trim($input['website'] ?? '');
            $web     = ($web === '') ? null : $web;

            $stmt = mysqli_prepare($conn, 'UPDATE publishers SET publisher_name = ?, country = ?, website = ? WHERE publisher_id = ?');
            mysqli_stmt_bind_param($stmt, 'sssi', $name, $country, $web, $id);
            mysqli_stmt_execute($stmt);
            $message = 'Data penerbit diperbarui di MySQL.';
            break;

        case 'delete_publisher':
            $id   = (int) ($input['publisher_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM publishers WHERE publisher_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $id);
            mysqli_stmt_execute($stmt);
            $message = 'Penerbit dihapus dari MySQL.';
            break;

        case 'add_genre':
            $name = trim($input['genre_name'] ?? '');
            $desc = trim($input['description'] ?? '');
            $desc = ($desc === '') ? null : $desc;

            $stmt = mysqli_prepare($conn, 'INSERT INTO genres (genre_name, description) VALUES (?, ?)');
            mysqli_stmt_bind_param($stmt, 'ss', $name, $desc);
            mysqli_stmt_execute($stmt);
            $message = 'Genre baru ditambahkan ke MySQL.';
            break;

        case 'update_genre':
            $id   = (int) ($input['genre_id'] ?? 0);
            $name = trim($input['genre_name'] ?? '');
            $desc = trim($input['description'] ?? '');
            $desc = ($desc === '') ? null : $desc;

            $stmt = mysqli_prepare($conn, 'UPDATE genres SET genre_name = ?, description = ? WHERE genre_id = ?');
            mysqli_stmt_bind_param($stmt, 'ssi', $name, $desc, $id);
            mysqli_stmt_execute($stmt);
            $message = 'Data genre diperbarui di MySQL.';
            break;

        case 'delete_genre':
            $id   = (int) ($input['genre_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM genres WHERE genre_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $id);
            mysqli_stmt_execute($stmt);
            $message = 'Genre dihapus dari MySQL.';
            break;

        case 'add_platform':
            $name = trim($input['platform_name'] ?? '');
            $mfg  = trim($input['manufacturer'] ?? '');

            $stmt = mysqli_prepare($conn, 'INSERT INTO platforms (platform_name, manufacturer) VALUES (?, ?)');
            mysqli_stmt_bind_param($stmt, 'ss', $name, $mfg);
            mysqli_stmt_execute($stmt);
            $message = 'Platform baru ditambahkan ke MySQL.';
            break;

        case 'update_platform':
            $id   = (int) ($input['platform_id'] ?? 0);
            $name = trim($input['platform_name'] ?? '');
            $mfg  = trim($input['manufacturer'] ?? '');

            $stmt = mysqli_prepare($conn, 'UPDATE platforms SET platform_name = ?, manufacturer = ? WHERE platform_id = ?');
            mysqli_stmt_bind_param($stmt, 'ssi', $name, $mfg, $id);
            mysqli_stmt_execute($stmt);
            $message = 'Data platform diperbarui di MySQL.';
            break;

        case 'delete_platform':
            $id   = (int) ($input['platform_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM platforms WHERE platform_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $id);
            mysqli_stmt_execute($stmt);
            $message = 'Platform dihapus dari MySQL.';
            break;

        case 'add_staff':
            $name  = trim($input['full_name'] ?? '');
            $email = strtolower(trim($input['email'] ?? ''));
            $pass  = trim($input['password_hash'] ?? 'hash_staff');
            $role  = trim($input['role'] ?? 'STAFF_ORDER');

            $stmt = mysqli_prepare($conn, 'INSERT INTO admins (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)');
            mysqli_stmt_bind_param($stmt, 'ssss', $name, $email, $pass, $role);
            mysqli_stmt_execute($stmt);
            $message = 'Akun staf baru berhasil disimpan ke MySQL.';
            break;

        case 'update_staff_role':
            $id   = (int) ($input['admin_id'] ?? 0);
            $role = trim($input['role'] ?? 'STAFF_ORDER');

            $stmt = mysqli_prepare($conn, 'UPDATE admins SET role = ? WHERE admin_id = ?');
            mysqli_stmt_bind_param($stmt, 'si', $role, $id);
            mysqli_stmt_execute($stmt);
            $message = 'Role hak akses staf diperbarui di MySQL.';
            break;

        case 'delete_staff':
            $id   = (int) ($input['admin_id'] ?? 0);
            $stmt = mysqli_prepare($conn, 'DELETE FROM admins WHERE admin_id = ?');
            mysqli_stmt_bind_param($stmt, 'i', $id);
            mysqli_stmt_execute($stmt);
            $message = 'Akun staf dihapus dari MySQL (orders.admin_id otomatis diset NULL oleh MySQL).';
            break;

        case 'restore_snapshot':
            $snap = $input['snapshot'] ?? null;
            if (!is_array($snap)) {
                throw new Exception('Data snapshot Undo/Redo tidak valid.');
            }
            $tables_order = [
                'publishers', 'genres', 'platforms', 'games', 'game_genres', 'game_editions',
                'customers', 'admins', 'orders', 'order_items', 'payments', 'reviews'
            ];

            mysqli_begin_transaction($conn);
            try {
                mysqli_query($conn, 'SET FOREIGN_KEY_CHECKS = 0');
                foreach (array_reverse($tables_order) as $t) {
                    mysqli_query($conn, "DELETE FROM `$t`");
                }

                foreach ($tables_order as $t) {
                    $rows = $snap[$t] ?? [];
                    if (empty($rows) || !is_array($rows)) continue;

                    $cols = array_keys($rows[0]);
                    foreach ($cols as $c) {
                        if (!preg_match('/^[a-z_]+$/', $c)) {
                            throw new Exception('Nama kolom tidak valid.');
                        }
                    }
                    $col_sql = implode(', ', array_map(fn($c) => "`$c`", $cols));
                    $ph_sql  = '(' . implode(', ', array_fill(0, count($cols), '?')) . ')';
                    $stmt    = mysqli_prepare($conn, "INSERT INTO `$t` ($col_sql) VALUES $ph_sql");

                    foreach ($rows as $row) {
                        $vals  = [];
                        $types = '';
                        foreach ($cols as $c) {
                            $v = $row[$c] ?? null;
                            $vals[] = $v;
                            if (is_int($v)) $types .= 'i';
                            elseif (is_float($v)) $types .= 'd';
                            else $types .= 's';
                        }
                        mysqli_stmt_bind_param($stmt, $types, ...$vals);
                        mysqli_stmt_execute($stmt);
                    }
                }

                mysqli_query($conn, 'SET FOREIGN_KEY_CHECKS = 1');
                mysqli_commit($conn);
                $message = trim($input['label'] ?? '') ?: 'Status database berhasil dikembalikan (Undo/Redo).';
            } catch (Throwable $txErr) {
                mysqli_rollback($conn);
                mysqli_query($conn, 'SET FOREIGN_KEY_CHECKS = 1');
                throw $txErr;
            }
            break;

        case 'run_sql':
            $sql_raw = trim((string) ($input['sql'] ?? ''));
            if ($sql_raw === '') {
                throw new Exception('Query SQL tidak boleh kosong.');
            }
            if (preg_match('/^\s*(DROP\s+DATABASE|CREATE\s+DATABASE|SHUTDOWN)\b/i', $sql_raw)) {
                throw new Exception('Perintah tingkat server/database tersebut dinonaktifkan pada simulator.');
            }
            $t0 = microtime(true);
            $columns = [];
            $rows = [];
            $total_rows = 0;
            $has_result_set = false;
            $affected_total = 0;
            $statements = 0;
            $is_write = (bool) preg_match('/\b(INSERT|UPDATE|DELETE|REPLACE|CREATE|ALTER|DROP|TRUNCATE|RENAME)\b/i', $sql_raw);

            try {
                if (!mysqli_multi_query($conn, $sql_raw)) {
                    throw new mysqli_sql_exception(mysqli_error($conn), mysqli_errno($conn));
                }
                do {
                    $statements++;
                    if ($res = mysqli_store_result($conn)) {
                        $has_result_set = true;
                        $fields = mysqli_fetch_fields($res);
                        $columns = array_map(fn($f) => $f->name, $fields ?: []);
                        $all = mysqli_fetch_all($res, MYSQLI_ASSOC);
                        $total_rows = count($all);
                        $rows = array_slice($all, 0, 200);
                        mysqli_free_result($res);
                    } else {
                        $aff = mysqli_affected_rows($conn);
                        if ($aff > 0) {
                            $affected_total += $aff;
                        }
                    }
                } while (mysqli_more_results($conn) && mysqli_next_result($conn));

                $elapsed_ms = round((microtime(true) - $t0) * 1000, 2);
                $db_snap = null;
                if ($is_write) {
                    try {
                        $db_snap = ambilSemuaTabel($conn);
                    } catch (Throwable $_syncErr) {
                        $db_snap = null;
                    }
                }
                $msg_out = $has_result_set
                    ? "Query berhasil ($total_rows baris, {$elapsed_ms} ms)."
                    : "Query berhasil ($affected_total baris terpengaruh, {$elapsed_ms} ms).";

                echo json_encode([
                    'ok'             => true,
                    'message'        => $msg_out,
                    'duration_ms'    => $elapsed_ms,
                    'has_result_set' => $has_result_set,
                    'columns'        => $columns,
                    'rows'           => $rows,
                    'total_rows'     => $total_rows,
                    'affected_rows'  => $affected_total,
                    'statements'     => $statements,
                    'mutated'        => $is_write,
                    'db'             => $db_snap,
                ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                exit;
            } catch (Throwable $sqlErr) {
                while (@mysqli_more_results($conn) && @mysqli_next_result($conn)) {
                    if ($r = @mysqli_store_result($conn)) {
                        mysqli_free_result($r);
                    }
                }
                $elapsed_ms = round((microtime(true) - $t0) * 1000, 2);
                $code = $sqlErr instanceof mysqli_sql_exception ? $sqlErr->getCode() : 0;
                $raw_msg = $sqlErr->getMessage();
                $friendly = terjemahkanErrorMysql($sqlErr);
                $err_label = $code > 0 ? "#{$code} - {$raw_msg}" : $raw_msg;
                if ($friendly !== $raw_msg) {
                    $err_label .= " ({$friendly})";
                }
                $db_snap = null;
                try {
                    $db_snap = ambilSemuaTabel($conn);
                } catch (Throwable $_syncErr) {
                    $db_snap = null;
                }
                echo json_encode([
                    'ok'             => false,
                    'message'        => $err_label,
                    'duration_ms'    => $elapsed_ms,
                    'has_result_set' => false,
                    'columns'        => [],
                    'rows'           => [],
                    'total_rows'     => 0,
                    'affected_rows'  => 0,
                    'mutated'        => false,
                    'db'             => $db_snap,
                ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
                exit;
            }

        default:
            throw new Exception("Aksi '$action' tidak dikenali.");
    }

    echo json_encode([
        'ok'      => true,
        'message' => $message,
        'db'      => ambilSemuaTabel($conn),
    ]);
} catch (Throwable $e) {
    echo json_encode([
        'ok'      => false,
        'message' => terjemahkanErrorMysql($e),
        'db'      => ambilSemuaTabel($conn),
    ]);
}
