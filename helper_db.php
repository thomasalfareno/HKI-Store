<?php

function ambilSemuaTabel(mysqli $conn): array {
    $queries = [
        'publishers'    => 'SELECT * FROM publishers ORDER BY publisher_id ASC',
        'genres'        => 'SELECT * FROM genres ORDER BY genre_id ASC',
        'platforms'     => 'SELECT * FROM platforms ORDER BY platform_id ASC',
        'games'         => 'SELECT * FROM games ORDER BY game_id ASC',
        'game_genres'   => 'SELECT * FROM game_genres ORDER BY game_id ASC, genre_id ASC',
        'game_editions' => 'SELECT * FROM game_editions ORDER BY edition_id ASC',
        'customers'     => 'SELECT * FROM customers ORDER BY customer_id ASC',
        'admins'        => 'SELECT * FROM admins ORDER BY admin_id ASC',
        'orders'        => 'SELECT * FROM orders ORDER BY order_id ASC',
        'order_items'   => 'SELECT * FROM order_items ORDER BY order_id ASC, edition_id ASC',
        'payments'      => 'SELECT * FROM payments ORDER BY payment_id ASC',
        'reviews'       => 'SELECT * FROM reviews ORDER BY review_id ASC',
    ];

    $decimal_cols = ['price', 'shipping_cost', 'unit_price', 'amount_paid'];
    $data = [];

    foreach ($queries as $table => $sql) {
        $res = mysqli_query($conn, $sql);
        $rows = mysqli_fetch_all($res, MYSQLI_ASSOC);
        foreach ($rows as &$row) {
            foreach ($decimal_cols as $col) {
                if (array_key_exists($col, $row) && $row[$col] !== null) {
                    $row[$col] = (float) $row[$col];
                }
            }
        }
        unset($row);
        $data[$table] = $rows;
    }

    return $data;
}

function eksekusiFileSql(mysqli $conn, string $filepath): void {
    $sql = file_get_contents($filepath);
    $sql = preg_replace('/^\s*(DROP\s+DATABASE|CREATE\s+DATABASE|USE)\b[^;]*;/mi', '', $sql);

    if (!mysqli_multi_query($conn, $sql)) {
        throw new Exception(mysqli_error($conn));
    }
    do {
        if ($res = mysqli_store_result($conn)) {
            mysqli_free_result($res);
        }
    } while (mysqli_more_results($conn) && mysqli_next_result($conn));

    if (mysqli_errno($conn)) {
        throw new Exception(mysqli_error($conn));
    }
}
