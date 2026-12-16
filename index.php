<?php

if (!empty($_SERVER['PATH_INFO']) && !empty($_SERVER['SCRIPT_NAME'])) {
    header('Location: ' . $_SERVER['SCRIPT_NAME'], true, 302);
    exit;
}

$config_file = __DIR__ . '/config/koneksi.php';
if (!file_exists($config_file)) {
    header('Location: install.php');
    exit;
}

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    require_once $config_file;
    require_once __DIR__ . '/config/helper_db.php';

    $check = mysqli_query($conn, "SHOW TABLES LIKE 'game_editions'");
    if (mysqli_num_rows($check) === 0) {
        header('Location: install.php');
        exit;
    }

    $initial_db = ambilSemuaTabel($conn);
} catch (Throwable $e) {
    header('Location: install.php');
    exit;
}

$v_manifest = @filemtime(__DIR__ . '/site.webmanifest') ?: '1';
$v_css      = @filemtime(__DIR__ . '/assets/style.css') ?: '1';
$v_js       = @filemtime(__DIR__ . '/assets/app.js') ?: '1';
$missing_assets = [];
foreach (['site.webmanifest', 'assets/style.css', 'assets/app.js'] as $req_rel) {
    if (!is_file(__DIR__ . '/' . $req_rel)) {
        $missing_assets[] = $req_rel;
    }
}
?>
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <meta name="theme-color" content="#060911">
  <title>PlayDisc Store - Physical Discs &amp; Digital Keys</title>
  <meta name="description" content="Toko game edisi kaset/disc fisik orisinal dan kode lisensi digital instan untuk PlayStation, Nintendo Switch, Xbox, dan PC.">
  <meta property="og:type" content="website">
  <meta property="og:title" content="PlayDisc Store - Physical Discs &amp; Digital Keys">
  <meta property="og:description" content="Koleksi edisi fisik kaset/disc orisinal &amp; kode lisensi digital instan untuk PlayStation, Nintendo Switch, Xbox, dan PC.">
  <meta property="og:image" content="assets/og-image.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="PlayDisc Store - Physical Discs &amp; Digital Keys">
  <meta name="twitter:image" content="assets/og-image.png">
  <link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
  <link rel="icon" type="image/x-icon" href="favicon.ico">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/apple-touch-icon.png">
  <link rel="manifest" href="site.webmanifest?v=<?= $v_manifest ?>" crossorigin="use-credentials">
  <link rel="stylesheet" href="assets/style.css?v=<?= $v_css ?>">
</head>
<body data-page="shop">
  <div id="ps-intro" onclick="dismissIntro(false, true)" aria-hidden="true">
    <canvas id="intro-canvas"></canvas>
    <div class="intro-center">
      <div class="intro-emblem">
        <svg viewBox="0 0 64 64" fill="none">
          <defs>
            <linearGradient id="in-case" x1="6" y1="9" x2="33" y2="55" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#3B82F6"/>
              <stop offset="100%" stop-color="#1D4ED8"/>
            </linearGradient>
            <linearGradient id="in-disc" x1="36" y1="12" x2="58" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#F8FAFC"/>
              <stop offset="100%" stop-color="#CBD5E1"/>
            </linearGradient>
          </defs>
          <path class="in-disc-part" d="M 36.50 12.49 A 19.60 19.60 0 1 1 36.50 51.51 L 36.50 37.90 A 6.20 6.20 0 1 0 36.50 26.10 Z" fill="url(#in-disc)"/>
          <path class="in-disc-part" d="M 49.92 16.14 A 19.60 19.60 0 0 1 57.70 28.60 L 47.66 30.37 A 9.40 9.40 0 0 0 43.93 24.40 Z" fill="#60A5FA" fill-opacity="0.48"/>
          <path class="in-disc-part" d="M 36.50 22.79 A 9.40 9.40 0 1 1 36.50 41.21 L 36.50 37.90 A 6.20 6.20 0 1 0 36.50 26.10 Z" fill="#64748B" fill-opacity="0.32"/>
          <rect class="in-case-part" x="6" y="9" width="27" height="46" rx="6.5" fill="url(#in-case)"/>
          <path class="in-case-part" d="M 15.40 26.35 Q 15.40 24.60 16.85 25.58 L 24.95 31.02 Q 26.40 32.00 24.95 32.98 L 16.85 38.42 Q 15.40 39.40 15.40 37.65 Z" fill="#FFFFFF"/>
        </svg>
      </div>
      <div class="intro-wordmark">Play<em>Disc</em></div>
      <div class="intro-sub">PHYSICAL EDITIONS <span>&middot;</span> DIGITAL KEYS</div>
      <div class="intro-sound-hint" id="intro-sound-hint">Ketuk untuk mengaktifkan audio &amp; masuk</div>
    </div>
  </div>

  <canvas id="bg" aria-hidden="true"></canvas>
  <div id="scroll-progress" aria-hidden="true"></div>

  <header id="site-header">
    <div class="brand" onclick="showPage('shop')">
      <svg class="brand-logo" viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="hdr-case" x1="6" y1="9" x2="33" y2="55" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#3B82F6"/>
            <stop offset="100%" stop-color="#1D4ED8"/>
          </linearGradient>
          <linearGradient id="hdr-disc" x1="36" y1="12" x2="58" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#F8FAFC"/>
            <stop offset="100%" stop-color="#CBD5E1"/>
          </linearGradient>
        </defs>
        <path d="M 36.50 12.49 A 19.60 19.60 0 1 1 36.50 51.51 L 36.50 37.90 A 6.20 6.20 0 1 0 36.50 26.10 Z" fill="url(#hdr-disc)"/>
        <path d="M 49.92 16.14 A 19.60 19.60 0 0 1 57.70 28.60 L 47.66 30.37 A 9.40 9.40 0 0 0 43.93 24.40 Z" fill="#60A5FA" fill-opacity="0.45"/>
        <path d="M 36.50 22.79 A 9.40 9.40 0 1 1 36.50 41.21 L 36.50 37.90 A 6.20 6.20 0 1 0 36.50 26.10 Z" fill="#64748B" fill-opacity="0.32"/>
        <rect x="6" y="9" width="27" height="46" rx="6.5" fill="url(#hdr-case)"/>
        <path d="M 15.40 26.35 Q 15.40 24.60 16.85 25.58 L 24.95 31.02 Q 26.40 32.00 24.95 32.98 L 16.85 38.42 Q 15.40 39.40 15.40 37.65 Z" fill="#FFFFFF"/>
      </svg>
      <span>Play<em>Disc</em></span>
    </div>
    <div class="header-right">
      <button class="sound-pill" id="sound-toggle" type="button" onclick="toggleAudioMute()" title="Aktifkan atau bisukan efek suara" aria-label="Efek Suara">
        <svg class="ico-sound-on" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>
        <svg class="ico-sound-off" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>
      </button>
      <span class="clock-pill" id="clock" title="Terhubung ke database MySQL: <?= htmlspecialchars($db_name) ?>">DB: <?= htmlspecialchars($db_name) ?></span>
      <div class="avatar" id="avatar" onclick="showPage('orders')" title="Akun Pelanggan">--</div>
    </div>
  </header>

  <div id="page-fx" aria-hidden="true"><div class="fx-portal-ring"></div><div class="fx-prism"></div></div>
  <div id="cart-fx-layer" aria-hidden="true"></div>
  <main id="main"></main>

  <nav id="main-nav" aria-label="Navigasi Utama">
    <span class="nav-glider" id="nav-glider" aria-hidden="true"></span>
    <button data-page="shop" onclick="showPage('shop')" title="Store">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/></svg>
      <span class="nav-label">Store</span>
    </button>
    <button data-page="cart" onclick="showPage('cart')" title="Keranjang">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>
      <span class="nav-label">Keranjang</span> <span id="count">0</span>
    </button>
    <button data-page="orders" onclick="showPage('orders')" title="Pesanan &amp; Akun">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>
      <span class="nav-label">Pesanan</span>
    </button>
    <button data-page="admin" onclick="showPage('admin')" title="Admin">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
      <span class="nav-label">Admin</span>
    </button>
  </nav>

  <button id="dock-peek-handle" type="button" onclick="revealDock(true)" aria-label="Tampilkan navigasi" title="Tampilkan navigasi">
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>
    <span class="peek-pill"></span>
  </button>

  <footer>
    <div class="footer-row">
      <span class="footer-brand">
        <img src="assets/logo.svg" alt="" width="20" height="20">
        <span>&copy; 2026 PlayDisc Store &middot; Terhubung ke MySQL (<code><?= htmlspecialchars($db_name) ?></code>)</span>
      </span>
      <div style="display:flex;gap:8px;align-items:center">
        <a href="install.php" style="text-decoration:none"><button class="btn-sm">Pengaturan Database</button></a>
        <button class="btn-sm btn-top" onclick="window.scrollTo({ top: 0, behavior: 'smooth' })">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
          <span>Ke Atas</span>
        </button>
      </div>
    </div>
  </footer>

  <div id="sim-spotlight" aria-hidden="true">
    <i class="sp-c tl"></i><i class="sp-c tr"></i><i class="sp-c bl"></i><i class="sp-c br"></i>
  </div>
  <div id="sim-tag" class="sim-tag"></div>

  <button id="sim-fab" onclick="openSimulation()" title="Buka panduan simulasi interaktif DDL & DML">
    <span class="play-ico">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="#fff"><polygon points="6,3 20,12 6,21"/></svg>
    </span>
    <span class="fab-text">Simulasi SQL</span>
  </button>

  <aside id="sim-panel" aria-live="polite">
    <div class="sim-top">
      <div class="sim-top-left">
        <span class="sim-step-badge" id="sim-badge">1 / 14</span>
        <button class="sim-chip-btn" id="sim-sql-toggle" onclick="toggleSimSql()" title="Tampilkan / sembunyikan query SQL">SQL</button>
      </div>
      <div class="sim-top-actions">
        <button class="sim-ico-btn desk-only" onclick="toggleSimDock()" title="Pindahkan posisi panel Kiri / Kanan" aria-label="Pindah Posisi Panel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="17 2 21 6 17 10"/><path d="M3 6h18"/><polyline points="7 22 3 18 7 14"/><path d="M21 18H3"/></svg>
        </button>
        <button class="sim-ico-btn" onclick="focusSimHighlight()" title="Arahkan layar ke elemen target" aria-label="Fokus Elemen Target">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>
        </button>
        <button class="sim-ico-btn" onclick="simResetDefault()" title="Reset seluruh data ke awal (01_DDL &amp; 02_DML)" aria-label="Reset Default">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><polyline points="3 3 3 8 8 8"/></svg>
        </button>
        <button class="sim-ico-btn" id="sim-min-btn" onclick="toggleSimMinimize()" title="Kecilkan / perluas panel" aria-label="Kecilkan Panel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </button>
        <button class="sim-ico-btn danger" onclick="closeSimulation()" title="Tutup panel simulasi" aria-label="Tutup Panel">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </div>
    <div class="sim-bar"><i id="sim-bar-fill"></i></div>
    <div class="sim-title" id="sim-title">Panduan Simulasi Interaktif SQL</div>
    <div id="sim-body">
      <div class="sim-task-box" id="sim-task">Ikuti petunjuk pada elemen yang ditandai.</div>
      <div class="sim-sql-wrap" id="sim-sql-wrap">
        <div class="sim-sql-tools">
          <select id="sim-sql-preset" aria-label="Pilih template query SQL" onchange="applySimSqlPreset(this.value)">
            <option value="">Template Query Rubrik SBD (Pilih)...</option>
            <optgroup label="Umum">
              <option value="step">Query Langkah Aktif</option>
              <option value="tables">SHOW TABLES (12 Tabel PDM)</option>
            </optgroup>
            <optgroup label="Anggota 1 - Syauqi (Katalog &amp; Stok)">
              <option value="a1_j1">[JOIN 1] Katalog + Penerbit + Platform</option>
              <option value="a1_j2">[JOIN 2] Pemetaan Game M:N Genre</option>
              <option value="a1_g1">[GROUP BY 1] Statistik Media (DVD vs Digital)</option>
              <option value="a1_g2">[GROUP BY 2] Jumlah Game &amp; Stok per Penerbit</option>
              <option value="a1_s1">[SUBQUERY 1] Harga di Atas Rata-rata Katalog</option>
              <option value="a1_s2">[SUBQUERY 2] Varian Belum Pernah Dibeli</option>
            </optgroup>
            <optgroup label="Anggota 2 - Jawad (Pelanggan &amp; Ulasan)">
              <option value="a2_j1">[JOIN 1] Ulasan Pelanggan + Kota + Game</option>
              <option value="a2_j2">[JOIN 2] Semua Pelanggan &amp; Pesanannya</option>
              <option value="a2_g1">[GROUP BY 1] Rata-rata Rating per Game</option>
              <option value="a2_g2">[GROUP BY 2] Pelanggan &amp; Order per Kota</option>
              <option value="a2_s1">[SUBQUERY 1] Pelanggan Belum Pernah Order</option>
              <option value="a2_s2">[SUBQUERY 2] Game yang Sudah Diulas</option>
            </optgroup>
            <optgroup label="Anggota 3 - Alfareno (Order &amp; Pembayaran)">
              <option value="a3_j1">[JOIN 1] Rincian Item &amp; Subtotal Pesanan</option>
              <option value="a3_j2">[JOIN 2] Status Order, Pembayaran &amp; Staf</option>
              <option value="a3_g1">[GROUP BY 1] Unit Terjual &amp; Omzet per Kota</option>
              <option value="a3_g2">[GROUP BY 2] Rekap Pembayaran per Metode</option>
              <option value="a3_s1">[SUBQUERY 1] Pembayaran di Atas Rata-rata</option>
              <option value="a3_s2">[SUBQUERY 2] Order Belum Dibayar (1:0..1)</option>
            </optgroup>
            <optgroup label="Anggota 4 - Abhista (Platform &amp; Admin)">
              <option value="a4_j1">[JOIN 1] Penjualan Varian per Platform</option>
              <option value="a4_j2">[JOIN 2] Log Penanganan Order oleh Admin</option>
              <option value="a4_g1">[GROUP BY 1] Total Unit &amp; Omzet per Platform</option>
              <option value="a4_g2">[GROUP BY 2] Beban Kerja Staf Admin</option>
              <option value="a4_s1">[SUBQUERY 1] Game dari Penerbit asal Japan</option>
              <option value="a4_s2">[SUBQUERY 2] Game Harga Termahal (Nested MAX)</option>
            </optgroup>
            <optgroup label="Uji Constraint &amp; Transaksi (Tahap E)">
              <option value="test_uk">[TOLAK #1062] Uji UNIQUE Email Ganda</option>
              <option value="test_chk">[TOLAK #4025] Uji CHECK Rating = 7</option>
              <option value="test_fk">[TOLAK #1451] Uji ON DELETE RESTRICT</option>
              <option value="test_tx">[ROLLBACK] Uji Transaksi Atomik</option>
            </optgroup>
          </select>
          <div class="sim-sql-btns">
            <button class="btn-sm" type="button" onclick="resetSimSqlToStep()" title="Kembalikan ke query langkah aktif">Reset</button>
            <button class="btn-sm" type="button" id="sim-sql-copy" onclick="copySimSql()" title="Salin query SQL ke clipboard">Salin</button>
            <button class="btn-sm buy" type="button" id="sim-sql-run" onclick="runManualSql()" title="Jalankan query SQL ke MySQL (Ctrl+Enter)">Jalankan</button>
          </div>
        </div>
        <textarea class="sim-sql-editor" id="sim-sql" rows="4" spellcheck="false" aria-label="Editor Query SQL Manual" placeholder="Tulis atau ubah query SQL di sini (Ctrl+Enter untuk menjalankan)..." onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();runManualSql();}"></textarea>
        <div class="sim-sql-result" id="sim-sql-result"></div>
      </div>
      <div class="sim-controls">
        <div class="btn-row">
          <button class="btn-sm" id="sim-undo-btn" onclick="simUndo()" disabled title="Batalkan aksi terakhir (Undo ke MySQL)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>
            <span>Undo</span>
          </button>
          <button class="btn-sm" id="sim-redo-btn" onclick="simRedo()" disabled title="Ulangi aksi yang dibatalkan (Redo ke MySQL)">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>
            <span>Redo</span>
          </button>
          <button class="btn-sm buy" id="sim-fill-btn" onclick="simFillExample()" title="Isikan contoh data ke form agar tinggal klik submit">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 1 1 3 3L7 19l-4 1 1-4Z"/></svg>
            <span>Contoh</span>
          </button>
        </div>
        <div class="btn-row">
          <button class="btn-sm" id="sim-prev-btn" onclick="simGoStep(SIM.stepIdx - 1)" title="Ke langkah sebelumnya" aria-label="Langkah Sebelumnya">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button class="btn-sm" id="sim-next-btn" onclick="simGoStep(SIM.stepIdx + 1)" title="Lewati ke langkah berikutnya">
            <span>Lewati</span>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </div>
      </div>
    </div>
  </aside>

  <script>
    window.__INITIAL_DB__ = <?= json_encode($initial_db, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP) ?>;
    window.__DB_NAME__ = <?= json_encode($db_name, JSON_HEX_TAG | JSON_HEX_AMP) ?>;
    window.__MISSING_ASSETS__ = <?= json_encode($missing_assets, JSON_UNESCAPED_SLASHES) ?>;
  </script>
  <script src="assets/app.js?v=<?= $v_js ?>"></script>
  <script>
    (function () {
      if (window.__PLAYDISC_READY__) return;
      ['ps-intro', 'dock-peek-handle', 'sim-panel', 'sim-spotlight', 'sim-tag', 'cart-fx-layer', 'page-fx', 'sim-fab'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.display = 'none';
      });
      var box = document.createElement('div');
      box.setAttribute('role', 'alert');
      box.style.cssText = 'position:relative;z-index:9999;max-width:760px;margin:18px auto;padding:18px 20px;border-radius:14px;background:#111827;color:#f8fafc;border:1px solid #ef4444;font:14px/1.6 system-ui,-apple-system,sans-serif;box-shadow:0 16px 40px rgba(0,0,0,0.45)';
      var missing = Array.isArray(window.__MISSING_ASSETS__) && window.__MISSING_ASSETS__.length
        ? '<p style="margin:8px 0 0;color:#fca5a5">File tidak ditemukan di server: <code>' + window.__MISSING_ASSETS__.join('</code>, <code>') + '</code></p>'
        : '';
      box.innerHTML = '<strong style="font-size:15px;color:#fecaca">Aset aplikasi (assets/app.js atau assets/style.css) gagal dimuat</strong>'
        + '<p style="margin:8px 0 0;color:#cbd5e1">Pastikan seluruh isi folder <code>playdisc_store</code> (termasuk folder <code>assets/</code> dan file <code>site.webmanifest</code>) sudah diekstrak sejajar dengan <code>index.php</code> di server/hosting, lalu muat ulang halaman (Ctrl+F5). Cek juga tab <em>Network</em> di DevTools (F12) untuk melihat status file yang gagal.</p>'
        + missing;
      document.body.insertBefore(box, document.body.firstChild);
    })();
  </script>
</body>
</html>
