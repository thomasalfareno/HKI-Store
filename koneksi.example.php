<?php

$db_host = 'localhost';
$db_port = 3306;
$db_user = 'root';
$db_pass = '';
$db_name = 'playdisc_store';

$conn = mysqli_init();
mysqli_options($conn, MYSQLI_OPT_INT_AND_FLOAT_NATIVE, 1);
mysqli_real_connect($conn, $db_host, $db_user, $db_pass, $db_name, $db_port);
mysqli_set_charset($conn, 'utf8mb4');
