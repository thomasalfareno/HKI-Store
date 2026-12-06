<?php

if (!empty($_SERVER['PATH_INFO']) && !empty($_SERVER['SCRIPT_NAME'])) {
    header('Location: ' . $_SERVER['SCRIPT_NAME'], true, 302);
    exit;
}

$config_file = __DIR__ . '/config/koneksi.php';

$db_host  = 'localhost';
$db_port  = 3306;
$db_user  = 'root';
$db_pass  = '';
$db_name  = 'playdisc_store';
$seed_dml = true;

if (file_exists($config_file)) {
    $lines = file_get_contents($config_file);
    if (preg_match("/\\\$db_host\s*=\s*'([^']*)'/", $lines, $m)) $db_host = $m[1];
    if (preg_match("/\\\$db_port\s*=\s*(\d+)/", $lines, $m))     $db_port = (int) $m[1];
    if (preg_match("/\\\$db_user\s*=\s*'([^']*)'/", $lines, $m)) $db_user = $m[1];
    if (preg_match("/\\\$db_name\s*=\s*'([^']*)'/", $lines, $m)) $db_name = $m[1];
}

$error_msg   = '';
$success_msg = '';
$tables_made = [];

function jalankanFileSql(mysqli $conn, string $filepath): void {
    if (!file_exists($filepath)) {
        throw new Exception('File SQL tidak ditemukan: ' . basename($filepath));
    }
    $sql = file_get_contents($filepath);

    $sql = preg_replace('/^\s*(DROP\s+DATABASE|CREATE\s+DATABASE|USE)\b[^;]*;/mi', '', $sql);

    if (!mysqli_multi_query($conn, $sql)) {
        throw new Exception('Gagal menjalankan ' . basename($filepath) . ': ' . mysqli_error($conn));
    }
    do {
        if ($res = mysqli_store_result($conn)) {
            mysqli_free_result($res);
        }
    } while (mysqli_more_results($conn) && mysqli_next_result($conn));

    if (mysqli_errno($conn)) {
        throw new Exception('Error pada ' . basename($filepath) . ': ' . mysqli_error($conn));
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $db_host  = trim($_POST['db_host'] ?? 'localhost');
    $db_port  = (int) ($_POST['db_port'] ?? 3306);
    $db_user  = trim($_POST['db_user'] ?? 'root');
    $db_pass  = (string) ($_POST['db_pass'] ?? '');
    $db_name  = trim($_POST['db_name'] ?? 'playdisc_store');
    $seed_dml = isset($_POST['seed_dml']);

    if ($db_host === '' || $db_user === '' || $db_name === '') {
        $error_msg = 'Host, Username, dan Nama Database wajib diisi.';
    } elseif (!preg_match('/^[a-zA-Z0-9_]+$/', $db_name)) {
        $error_msg = 'Nama database hanya boleh berisi huruf, angka, dan garis bawah (_).';
    } elseif ($db_port < 1 || $db_port > 65535) {
        $error_msg = 'Port MySQL tidak valid (gunakan 3306 untuk bawaan XAMPP).';
    } else {
        mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
        try {
            $conn = mysqli_init();
            mysqli_options($conn, MYSQLI_OPT_CONNECT_TIMEOUT, 5);
            mysqli_real_connect($conn, $db_host, $db_user, $db_pass, '', $db_port);
            mysqli_set_charset($conn, 'utf8mb4');

            mysqli_query($conn, "DROP DATABASE IF EXISTS `$db_name`");
            mysqli_query($conn, "CREATE DATABASE `$db_name`");
            mysqli_select_db($conn, $db_name);

            jalankanFileSql($conn, __DIR__ . '/database/01_DDL.sql');

            if ($seed_dml) {
                jalankanFileSql($conn, __DIR__ . '/database/02_DML.sql');
            }

            $res = mysqli_query($conn, 'SHOW TABLES');
            while ($row = mysqli_fetch_row($res)) {
                $tables_made[] = $row[0];
            }

            if (!is_dir(__DIR__ . '/config')) {
                mkdir(__DIR__ . '/config', 0775, true);
            }

            $php_config = "<?php\n"
                . '$db_host = ' . var_export($db_host, true) . ";\n"
                . '$db_port = ' . var_export($db_port, true) . ";\n"
                . '$db_user = ' . var_export($db_user, true) . ";\n"
                . '$db_pass = ' . var_export($db_pass, true) . ";\n"
                . '$db_name = ' . var_export($db_name, true) . ";\n\n"
                . "\$conn = mysqli_init();\n"
                . "mysqli_options(\$conn, MYSQLI_OPT_INT_AND_FLOAT_NATIVE, 1);\n"
                . "mysqli_real_connect(\$conn, \$db_host, \$db_user, \$db_pass, \$db_name, \$db_port);\n"
                . "mysqli_set_charset(\$conn, 'utf8mb4');\n";

            file_put_contents($config_file, $php_config);
            mysqli_close($conn);

            $success_msg = "Database \"$db_name\" berhasil dibuat dan dihubungkan (" . count($tables_made) . " tabel aktif di MySQL/phpMyAdmin).";
        } catch (Throwable $e) {
            $error_msg = 'Gagal terhubung atau menginstal database: ' . $e->getMessage()
                . ' — Pastikan modul MySQL pada XAMPP sudah berstatus Start (Running).';
        }
    }
}
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#060911">
  <title>Instalasi Database — PlayDisc Store</title>
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">
  <link rel="stylesheet" href="assets/style.css?v=<?= @filemtime(__DIR__ . '/assets/style.css') ?: '1' ?>">
  <style>
.setup-shell {
      min-height: 100svh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 36px 16px;
      position: relative;
      z-index: 2;
    }
    .setup-card {
      width: min(580px, 100%);
      min-width: 0;
      max-width: 100%;
      overflow-wrap: anywhere;
      padding: 30px 28px;
      border-radius: 26px;
      background: linear-gradient(165deg, rgba(22, 33, 54, 0.78), rgba(10, 16, 30, 0.84));
      backdrop-filter: blur(22px) saturate(150%);
      -webkit-backdrop-filter: blur(22px) saturate(150%);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.2), 0 28px 70px -20px rgba(0, 0, 0, 0.85);
    }
    .setup-head {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
    }
    .setup-alert {
      padding: 13px 15px;
      border-radius: 14px;
      margin-bottom: 18px;
      font-size: 13.5px;
      line-height: 1.5;
    }
    .setup-alert.err {
      background: rgba(244, 63, 94, 0.14);
      border: 1px solid rgba(251, 113, 133, 0.45);
      color: #ffe4e6;
    }
    .setup-alert.ok {
      background: rgba(16, 185, 129, 0.14);
      border: 1px solid rgba(52, 211, 153, 0.45);
      color: #d1fae5;
    }
    .table-pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 10px 0 16px;
    }
    @media (max-width: 780px) {
      .setup-shell { padding: 18px 14px; }
      .setup-card { padding: 20px 16px; border-radius: 20px; }
      .setup-head h2 { font-size: 20px !important; }
    }
</style>
</head>
<body>
  <div class="setup-shell">
    <div class="setup-card">
      <div class="setup-head">
        <img class="brand-logo" src="assets/logo.svg" alt="PlayDisc" width="42" height="42">
        <div>
          <span class="kicker">Langkah 1 · Integrasi MySQL / phpMyAdmin</span>
          <h2 style="margin:2px 0 0;font-size:24px">Instalasi Database PlayDisc</h2>
        </div>
      </div>

      <p style="margin-top:0;font-size:13.5px">
        Masukkan pengaturan server MySQL lokalmu (standar XAMPP: Host <code>localhost</code>, Port <code>3306</code>, Username <code>root</code>, Password dikosongkan). Sistem akan otomatis membuat database beserta 12 tabel dari <code>01_DDL.sql</code> dan data awal <code>02_DML.sql</code>.
      </p>

      <?php if ($error_msg !== ''): ?>
        <div class="setup-alert err"><?= htmlspecialchars($error_msg) ?></div>
      <?php endif; ?>

      <?php if ($success_msg !== ''): ?>
        <div class="setup-alert ok">
          <strong>Instalasi Berhasil!</strong><br>
          <?= htmlspecialchars($success_msg) ?>
          <div class="table-pills">
            <?php foreach ($tables_made as $t): ?>
              <code><?= htmlspecialchars($t) ?></code>
            <?php endforeach; ?>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
            <a href="index.php" style="text-decoration:none">
              <button type="button" class="buy" style="display:inline-flex;align-items:center;gap:6px">
                <span>Masuk ke PlayDisc Store</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
              </button>
            </a>
          </div>
        </div>
      <?php endif; ?>

      <form method="post" action="install.php">
        <div class="form-grid">
          <div class="field">
            <label>Lokasi / Host Database</label>
            <input type="text" name="db_host" value="<?= htmlspecialchars($db_host) ?>" placeholder="localhost" required>
          </div>
          <div class="field">
            <label>Port MySQL</label>
            <input type="number" name="db_port" value="<?= (int) $db_port ?>" placeholder="3306" required>
          </div>
        </div>

        <div class="form-grid">
          <div class="field">
            <label>Username Database</label>
            <input type="text" name="db_user" value="<?= htmlspecialchars($db_user) ?>" placeholder="root" required>
          </div>
          <div class="field">
            <label>Password Database</label>
            <input type="password" name="db_pass" value="<?= htmlspecialchars($db_pass) ?>" placeholder="(Kosongkan jika XAMPP default)">
          </div>
        </div>

        <div class="field">
          <label>Nama Database (Akan Dibuat di phpMyAdmin)</label>
          <input type="text" name="db_name" value="<?= htmlspecialchars($db_name) ?>" placeholder="playdisc_store" required>
        </div>

        <div class="panel-inset" style="margin-top:12px">
          <label style="display:flex;align-items:center;gap:10px;cursor:pointer;font-size:13px;color:var(--ink)">
            <input type="checkbox" name="seed_dml" value="1" <?= $seed_dml ? 'checked' : '' ?>>
            <span>Jalankan juga pengisian data awal contoh (<code>database/02_DML.sql</code>)</span>
          </label>
        </div>

        <div style="display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:16px">
          <button type="submit" class="buy" id="btn-install-db" style="flex:1;padding:13px">
            Instal &amp; Hubungkan Database MySQL
          </button>
          <?php if (file_exists($config_file) && $success_msg === ''): ?>
            <a href="index.php" style="text-decoration:none"><button type="button" style="display:inline-flex;align-items:center;gap:6px"><span>Ke Toko</span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg></button></a>
          <?php endif; ?>
        </div>
      </form>
    </div>
  </div>
</body>
</html>
