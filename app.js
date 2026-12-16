const AGE_RATINGS = ['E', 'E10+', 'T', 'M', 'AO'];
const MEDIA_TYPES = ['DVD_FISIK', 'DIGITAL_KEY'];
const ADMIN_ROLES = ['SUPER_ADMIN', 'STAFF_CATALOG', 'STAFF_ORDER'];
const ORDER_STATUSES = ['PENDING', 'PAID', 'SHIPPED', 'COMPLETED', 'CANCELLED'];
const PAYMENT_METHODS = ['TRANSFER_BANK', 'E_WALLET', 'KARTU_KREDIT', 'COD'];
const PAYMENT_STATUSES = ['PENDING', 'VERIFIED', 'FAILED', 'REFUNDED'];

const COVER_BY_GAME = {
  1: 'https://assets.nintendo.com/image/upload/ar_3:4,c_fill,g_auto,w_600/q_auto:best/f_auto/ncom/software/switch/70010000000153/de697f487a36d802dd9a5ff0341f717c8486221f2f1219b675af37aca63bc453',
  2: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900.jpg',
  3: 'https://cdn.cloudflare.steamstatic.com/steam/apps/413150/library_600x900.jpg',
  4: 'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/library_600x900.jpg',
  5: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2651280/library_600x900.jpg',
  6: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/library_600x900.jpg'
};

const TILE_BY_GAME = {
  1: 'https://assets.nintendo.com/image/upload/ar_1:1,c_fill,g_auto,w_512/q_auto:best/f_auto/ncom/software/switch/70010000000153/de697f487a36d802dd9a5ff0341f717c8486221f2f1219b675af37aca63bc453',
  2: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_600x900.jpg',
  3: 'https://cdn.cloudflare.steamstatic.com/steam/apps/413150/library_600x900.jpg',
  4: 'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/library_600x900.jpg',
  5: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2651280/library_600x900.jpg',
  6: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/library_600x900.jpg'
};

const HERO_BY_GAME = {
  1: 'https://assets.nintendo.com/image/upload/ar_16:9,c_fill,g_auto,w_1280/q_auto:best/f_auto/ncom/software/switch/70010000000153/de697f487a36d802dd9a5ff0341f717c8486221f2f1219b675af37aca63bc453',
  2: 'https://cdn.cloudflare.steamstatic.com/steam/apps/1551360/library_hero.jpg',
  3: 'https://cdn.cloudflare.steamstatic.com/steam/apps/413150/library_hero.jpg',
  4: 'https://cdn.cloudflare.steamstatic.com/steam/apps/367520/library_hero.jpg',
  5: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2651280/library_hero.jpg',
  6: 'https://cdn.cloudflare.steamstatic.com/steam/apps/2050650/library_hero.jpg'
};

let db = window.__INITIAL_DB__ || {
  publishers: [], genres: [], platforms: [], games: [], game_genres: [], game_editions: [],
  customers: [], admins: [], orders: [], order_items: [], payments: [], reviews: []
};

let state = {
  page: 'shop',
  selectedGameId: null,
  activeCustomerId: (db.customers[0] && db.customers[0].customer_id) || 1,
  activeAdminId: (db.admins[0] && db.admins[0].admin_id) || 1,
  adminTab: 'orders',
  rawTableName: 'game_editions',
  flash: null,
  shopFilter: {
    q: '',
    media: '',
    platformId: '',
    genreId: '',
    publisherId: '',
    minPrice: '',
    maxPrice: '',
    sort: 'default'
  },
  orderFilter: {
    orderStatus: '',
    paymentStatus: '',
    dateFrom: '',
    dateTo: ''
  },
  cart: {},
  payNow: true,
  lobbyGameId: 5,
  editGameId: null,
  editPublisherId: null,
  editGenreId: null,
  editPlatformId: null
};

const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const FINE = !!(window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches);
const FX = { prevViewKey: null, toastTimer: null, lobbyElapsed: 0, lobbyHover: false, io: null, warpBoost: 0, warpDir: 1 };

const mainEl = document.getElementById('main');
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

const ICO = {
  star: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  starOff: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
  close: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
  chevL: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  chevR: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
  arrowL: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  arrowD: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>',
  undo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/></svg>',
  redo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 14 20 9 15 4"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/></svg>'
};

const PSAudio = (() => {
  let ctx = null;
  let muted = false;
  let bootPlayed = false;
  try { muted = localStorage.getItem('playdisc_muted') === '1'; } catch (_e) {}

  function ensureCtx(allowCreate = false, allowResume = allowCreate) {
    if (muted) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    const activated = !!(navigator.userActivation && navigator.userActivation.isActive);
    if (!ctx) {
      if (!allowCreate && !activated) return null;
      try { ctx = new AC(); } catch (_e) { return null; }
    }
    if (ctx.state === 'suspended' && (allowResume || activated)) {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function syncMuteBtn() {
    const btn = document.getElementById('sound-toggle');
    if (!btn) return;
    btn.classList.toggle('muted', muted);
    btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
    btn.title = muted ? 'Aktifkan efek suara' : 'Bisukan efek suara';
  }

  function markIntroAudioActive() {
    const intro = document.getElementById('ps-intro');
    if (intro) intro.classList.add('audio-active');
  }

  function synthBootChord(ac) {
    if (!ac || ac.state !== 'running' || bootPlayed || muted) return false;
    bootPlayed = true;
    markIntroAudioActive();

    const now = ac.currentTime + 0.02;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4;
    comp.attack.value = 0.01;
    comp.release.value = 0.25;

    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, now);
    master.gain.linearRampToValueAtTime(0.32, now + 0.42);
    master.gain.linearRampToValueAtTime(0.24, now + 1.35);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 2.95);

    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(260, now);
    filter.frequency.exponentialRampToValueAtTime(3100, now + 0.56);
    filter.frequency.exponentialRampToValueAtTime(920, now + 2.7);
    filter.Q.value = 1.25;

    const delay = ac.createDelay(1.0);
    delay.delayTime.value = 0.22;
    const fb = ac.createGain();
    fb.gain.value = 0.36;
    delay.connect(fb);
    fb.connect(delay);

    filter.connect(master);
    filter.connect(delay);
    delay.connect(master);
    master.connect(comp);
    comp.connect(ac.destination);

    const padVoices = [
      { freq: 73.42, type: 'sine', gain: 0.46, delay: 0 },
      { freq: 110.00, type: 'sine', gain: 0.32, delay: 0.02 },
      { freq: 146.83, type: 'sine', gain: 0.36, delay: 0.04 },
      { freq: 220.00, type: 'triangle', gain: 0.22, delay: 0.08 },
      { freq: 329.63, type: 'sine', gain: 0.19, delay: 0.12 },
      { freq: 369.99, type: 'sine', gain: 0.18, delay: 0.18 },
      { freq: 440.00, type: 'sine', gain: 0.20, delay: 0.24 }
    ];

    padVoices.forEach(v => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = v.type;
      o.frequency.setValueAtTime(v.freq * 0.988, now + v.delay);
      o.frequency.exponentialRampToValueAtTime(v.freq, now + v.delay + 0.46);
      g.gain.setValueAtTime(0.0001, now + v.delay);
      g.gain.linearRampToValueAtTime(v.gain, now + v.delay + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 2.85);
      o.connect(g);
      g.connect(filter);
      o.start(now + v.delay);
      o.stop(now + 2.95);
    });

    const bellNotes = [
      { freq: 587.33, t: 0.14, gain: 0.14 },
      { freq: 739.99, t: 0.25, gain: 0.11 },
      { freq: 880.00, t: 0.36, gain: 0.11 },
      { freq: 1174.66, t: 0.50, gain: 0.08 }
    ];
    bellNotes.forEach(b => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(b.freq, now + b.t);
      g.gain.setValueAtTime(0.0001, now + b.t);
      g.gain.exponentialRampToValueAtTime(b.gain, now + b.t + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0001, now + b.t + 1.65);
      o.connect(g);
      g.connect(filter);
      o.start(now + b.t);
      o.stop(now + b.t + 1.75);
    });
    return true;
  }

  function toggleMute() {
    muted = !muted;
    try { localStorage.setItem('playdisc_muted', muted ? '1' : '0'); } catch (_e) {}
    syncMuteBtn();
    if (!muted) {
      const ac = ensureCtx(true, true);
      if (ac && ac.state === 'suspended') {
        ac.resume().then(() => playNavSfx()).catch(() => {});
      } else {
        playNavSfx();
      }
    }
  }

  function playBootChime(forceUnlock = false) {
    if (muted || bootPlayed) return false;
    const ac = ensureCtx(forceUnlock, forceUnlock);
    if (!ac) return false;
    if (ac.state === 'running') {
      return synthBootChord(ac);
    }
    if (forceUnlock) {
      ac.resume().then(() => {
        if (!bootPlayed && !muted && ac.state === 'running') {
          synthBootChord(ac);
        }
      }).catch(() => {});
    }
    return false;
  }

  function tryAutoBoot() {
    if (muted || bootPlayed) return false;
    const ac = ensureCtx(true, false);
    if (!ac) return false;
    if (ac.state === 'running') {
      return synthBootChord(ac);
    }
    ac.addEventListener('statechange', () => {
      if (ac.state === 'running' && !bootPlayed && !muted && (!introClosed || introBootTapped)) {
        synthBootChord(ac);
      }
    }, { once: true });
    return false;
  }

  function playNavSfx() {
    if (muted) return;
    const ac = ensureCtx(false);
    if (!ac || ac.state !== 'running') return;
    const now = ac.currentTime;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(520, now);
    o.frequency.exponentialRampToValueAtTime(790, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.036, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    o.connect(g);
    g.connect(ac.destination);
    o.start(now);
    o.stop(now + 0.08);
  }

  function playCartAddSfx() {
    if (muted) return;
    const ac = ensureCtx(true);
    if (!ac) return;
    if (ac.state === 'suspended') {
      ac.resume().then(() => { if (!muted && ac.state === 'running') playCartAddSfx(); }).catch(() => {});
      return;
    }
    if (ac.state !== 'running') return;
    const now = ac.currentTime;
    const seq = [
      { f: 659.25, t: 0, d: 0.18, gain: 0.08 },
      { f: 987.77, t: 0.09, d: 0.26, gain: 0.095 },
      { f: 1318.51, t: 0.20, d: 0.36, gain: 0.075 }
    ];
    seq.forEach(n => {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(n.f, now + n.t);
      g.gain.setValueAtTime(0.0001, now + n.t);
      g.gain.exponentialRampToValueAtTime(n.gain, now + n.t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
      o.connect(g);
      g.connect(ac.destination);
      o.start(now + n.t);
      o.stop(now + n.t + n.d + 0.02);
    });
  }

  function playCancelSfx() {
    if (muted) return;
    const ac = ensureCtx(true);
    if (!ac) return;
    if (ac.state === 'suspended') {
      ac.resume().then(() => { if (!muted && ac.state === 'running') playCancelSfx(); }).catch(() => {});
      return;
    }
    if (ac.state !== 'running') return;
    const now = ac.currentTime;
    const o1 = ac.createOscillator();
    const g1 = ac.createGain();
    o1.type = 'triangle';
    o1.frequency.setValueAtTime(420, now);
    o1.frequency.exponentialRampToValueAtTime(165, now + 0.34);
    g1.gain.setValueAtTime(0.0001, now);
    g1.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
    g1.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    o1.connect(g1);
    g1.connect(ac.destination);
    o1.start(now);
    o1.stop(now + 0.4);

    const o2 = ac.createOscillator();
    const g2 = ac.createGain();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(280, now + 0.06);
    o2.frequency.exponentialRampToValueAtTime(110, now + 0.42);
    g2.gain.setValueAtTime(0.0001, now + 0.06);
    g2.gain.exponentialRampToValueAtTime(0.085, now + 0.1);
    g2.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
    o2.connect(g2);
    g2.connect(ac.destination);
    o2.start(now + 0.06);
    o2.stop(now + 0.48);
  }

  function setupUnlock() {
    syncMuteBtn();
    const unlock = () => {
      if (!muted) {
        const ac = ensureCtx(true, true);
        const allowIntroSound = !introClosed || introBootTapped;
        if (ac && ac.state === 'suspended') {
          ac.resume().then(() => {
            if (!bootPlayed && allowIntroSound) synthBootChord(ac);
          }).catch(() => {});
        } else if (ac && !bootPlayed && allowIntroSound) {
          synthBootChord(ac);
        }
      }
      removeEventListener('pointerdown', unlock, true);
      removeEventListener('touchstart', unlock, true);
      removeEventListener('keydown', unlock, true);
    };
    addEventListener('pointerdown', unlock, true);
    addEventListener('touchstart', unlock, true);
    addEventListener('keydown', unlock, true);
  }

  return {
    get bootPlayed() { return bootPlayed; },
    get isMuted() { return muted; },
    syncMuteBtn,
    toggleMute,
    tryAutoBoot,
    playBootChime,
    playNavSfx,
    playCartAddSfx,
    playCancelSfx,
    setupUnlock
  };
})();

function toggleAudioMute() {
  PSAudio.toggleMute();
}

async function callApi(action, payload = {}) {
  try {
    const res = await fetch(`api.php?action=${encodeURIComponent(action)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (json && json.need_install) {
      window.location.href = 'install.php';
      return { ok: false };
    }
    if (json && json.db) {
      db = json.db;
    }
    if (action !== 'run_sql' || json.mutated) {
      if (json && json.ok) {
        setFlash(json.message || 'Berhasil disimpan ke MySQL.', false);
      } else {
        setFlash((json && json.message) || 'Terjadi kesalahan pada query MySQL.', true);
      }
    }
    if (!['state', 'reset_db', 'restore_snapshot', 'run_sql'].includes(action)) {
      setTimeout(() => notifySimAction(action, payload, json), 30);
    }
    return json;
  } catch (err) {
    setFlash('Gagal menghubungi server PHP/MySQL: ' + err.message, true);
    return { ok: false };
  }
}

function esc(v) {
  if (v === null || v === undefined) return '';
  return String(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setFlash(text, isError = false) {
  state.flash = { text, isError };
}

function renderFlash() {
  if (!state.flash) return '';
  const f = state.flash;
  return `<div class="flash ${f.isError ? 'error' : ''}" role="status">
    <span>${esc(f.text)}</span>
    <button class="btn-sm" onclick="state.flash=null;render()" aria-label="Tutup notifikasi">${ICO.close}</button>
  </div>`;
}

function updateCartBadge() {
  const totalQty = Object.values(state.cart).reduce((a, b) => a + b, 0);
  const badge = document.getElementById('count');
  if (badge) {
    badge.textContent = totalQty;
    badge.classList.toggle('has-items', totalQty > 0);
  }
  requestAnimationFrame(() => syncNavGlider(false));
}

function getPublisher(id) { return db.publishers.find(x => x.publisher_id === Number(id)); }
function getPlatform(id) { return db.platforms.find(x => x.platform_id === Number(id)); }
function getGenre(id) { return db.genres.find(x => x.genre_id === Number(id)); }
function getGame(id) { return db.games.find(x => x.game_id === Number(id)); }
function getEdition(id) { return db.game_editions.find(x => x.edition_id === Number(id)); }
function getCustomer(id) { return db.customers.find(x => x.customer_id === Number(id)); }
function getAdmin(id) { return id ? db.admins.find(x => x.admin_id === Number(id)) : null; }
function getPaymentByOrder(orderId) { return db.payments.find(x => x.order_id === Number(orderId)) || null; }

function getGameGenres(gameId) {
  return db.game_genres
    .filter(gg => gg.game_id === Number(gameId))
    .map(gg => getGenre(gg.genre_id))
    .filter(Boolean);
}

function getGameRatingStats(gameId) {
  const list = db.reviews.filter(r => r.game_id === Number(gameId));
  if (!list.length) return { avg: null, count: 0 };
  const sum = list.reduce((s, r) => s + Number(r.rating), 0);
  return { avg: sum / list.length, count: list.length };
}

function getEnrichedEdition(ed) {
  const game = getGame(ed.game_id) || {};
  const pub = getPublisher(game.publisher_id) || {};
  const plat = getPlatform(ed.platform_id) || {};
  const genres = getGameGenres(ed.game_id);
  const rating = getGameRatingStats(ed.game_id);
  return {
    ...ed,
    title: game.title || '-',
    release_date: game.release_date || '-',
    age_rating: game.age_rating || '-',
    description: game.description || '',
    publisher_id: game.publisher_id,
    publisher_name: pub.publisher_name || '-',
    platform_name: plat.platform_name || '-',
    genres,
    avg_rating: rating.avg,
    review_count: rating.count
  };
}

function getOrderItemsDetailed(orderId) {
  return db.order_items
    .filter(oi => oi.order_id === Number(orderId))
    .map(oi => {
      const ed = getEdition(oi.edition_id);
      const info = ed ? getEnrichedEdition(ed) : { title: 'Produk', platform_name: '-', sku: '-', media_type: '-' };
      return {
        ...oi,
        title: info.title,
        platform_name: info.platform_name,
        sku: info.sku,
        media_type: info.media_type,
        line_total: oi.quantity * oi.unit_price
      };
    });
}

function getOrderSubtotal(orderId) {
  return db.order_items
    .filter(oi => oi.order_id === Number(orderId))
    .reduce((s, oi) => s + oi.quantity * oi.unit_price, 0);
}

function statusBadge(status) {
  if (['COMPLETED', 'PAID', 'VERIFIED'].includes(status)) return `<span class="badge badge-ok">${esc(status)}</span>`;
  if (['PENDING', 'SHIPPED'].includes(status)) return `<span class="badge badge-warn">${esc(status)}</span>`;
  if (['CANCELLED', 'FAILED', 'REFUNDED'].includes(status)) return `<span class="badge badge-err">${esc(status)}</span>`;
  return `<span class="badge">${esc(status || 'BELUM BAYAR')}</span>`;
}

function initials(name) {
  return String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || '?';
}

function heroArt(gameId) {
  return HERO_BY_GAME[gameId] || COVER_BY_GAME[gameId] || '';
}

function starText(rating) {
  const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return ICO.star.repeat(r) + ICO.starOff.repeat(5 - r);
}

async function resetAllData(silent = false) {
  if (!silent && !confirm('Reset seluruh tabel di MySQL kembali ke data awal (01_DDL.sql & 02_DML.sql)?')) return;
  const res = await callApi('reset_db', {});
  state.cart = {};
  state.activeCustomerId = 1;
  state.activeAdminId = 1;
  if (silent) state.flash = null;
  updateCartBadge();
  render();
  return res;
}

let gliderTimer = null;

function syncNavGlider(animatePulse = false) {
  const nav = document.getElementById('main-nav');
  const glider = document.getElementById('nav-glider');
  if (!nav || !glider) return;
  const activeBtn = nav.querySelector('button.active');
  if (!activeBtn) return;
  const x = activeBtn.offsetLeft;
  const w = activeBtn.offsetWidth;
  if (w <= 0) return;
  nav.classList.add('glider-on');
  glider.classList.add('ready');
  glider.style.width = `${w}px`;
  glider.style.transform = `translate3d(${x}px, 0, 0)`;
  if (animatePulse && !REDUCED) {
    glider.classList.add('moving');
    clearTimeout(gliderTimer);
    gliderTimer = setTimeout(() => glider.classList.remove('moving'), 380);
  }
}

addEventListener('resize', () => syncNavGlider(false), { passive: true });

const DOCK = {
  timer: null,
  hovering: false,
  lastScrollY: 0,
  wakeTimer: null,
  IDLE_MS: 4200
};

function hideDock() {
  if (DOCK.hovering) return;
  document.body.classList.add('dock-hidden');
}

function startDockIdleTimer() {
  clearTimeout(DOCK.timer);
  if (DOCK.hovering) return;
  DOCK.timer = setTimeout(() => {
    const ae = document.activeElement;
    if (ae && ae.closest && ae.closest('#sim-panel')) {
      startDockIdleTimer();
      return;
    }
    hideDock();
  }, DOCK.IDLE_MS);
}

function revealDock(withPulse = false) {
  const wasHidden = document.body.classList.contains('dock-hidden');
  document.body.classList.remove('dock-hidden');
  const nav = document.getElementById('main-nav');
  if (nav && (withPulse || wasHidden) && !REDUCED) {
    nav.classList.remove('dock-waking');
    void nav.offsetWidth;
    nav.classList.add('dock-waking');
    clearTimeout(DOCK.wakeTimer);
    DOCK.wakeTimer = setTimeout(() => nav.classList.remove('dock-waking'), 920);
  }
  requestAnimationFrame(() => syncNavGlider(false));
  startDockIdleTimer();
}

function initDockAutoHide() {
  const nav = document.getElementById('main-nav');
  const peek = document.getElementById('dock-peek-handle');
  if (nav) {
    nav.addEventListener('pointerenter', () => {
      DOCK.hovering = true;
      clearTimeout(DOCK.timer);
      document.body.classList.remove('dock-hidden');
    }, { passive: true });
    nav.addEventListener('pointerleave', () => {
      DOCK.hovering = false;
      startDockIdleTimer();
    }, { passive: true });
    nav.addEventListener('pointerdown', () => revealDock(false), { passive: true });
  }
  if (peek) {
    peek.addEventListener('pointerenter', () => revealDock(true), { passive: true });
  }

  let wakeMoveThrottle = 0;
  addEventListener('pointermove', e => {
    const now = performance.now();
    if (now - wakeMoveThrottle < 160) return;
    wakeMoveThrottle = now;
    if (e.clientY >= window.innerHeight - 92) {
      revealDock(document.body.classList.contains('dock-hidden'));
    }
  }, { passive: true });

  addEventListener('touchstart', e => {
    const t = e.touches && e.touches[0];
    if (t && t.clientY >= window.innerHeight - 105) {
      revealDock(true);
    }
  }, { passive: true });

  addEventListener('scroll', () => {
    const y = window.scrollY;
    const dy = y - DOCK.lastScrollY;
    DOCK.lastScrollY = y;
    if (y <= 32 || dy < -14) {
      revealDock(false);
    } else if (!document.body.classList.contains('dock-hidden')) {
      startDockIdleTimer();
    }
  }, { passive: true });

  startDockIdleTimer();
}

const PAGE_IDX = { shop: 0, cart: 1, orders: 2, admin: 3 };
let txCleanupTimer = null;
let ghostCleanupTimer = null;

function spawnOutGhost(outClass, snapHtml, prevScrollY) {
  const prevGhost = document.getElementById('tx-ghost');
  if (prevGhost) prevGhost.remove();
  clearTimeout(ghostCleanupTimer);
  if (!snapHtml || REDUCED) return;

  const ghost = document.createElement('div');
  ghost.id = 'tx-ghost';
  ghost.className = outClass;
  ghost.setAttribute('aria-hidden', 'true');
  if ('inert' in ghost) ghost.inert = true;

  const inner = document.createElement('div');
  inner.className = 'tx-ghost-inner';
  inner.style.marginTop = `-${prevScrollY}px`;
  inner.innerHTML = snapHtml;
  inner.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
  ghost.appendChild(inner);

  document.body.insertBefore(ghost, document.getElementById('page-fx'));
  ghostCleanupTimer = setTimeout(() => {
    if (ghost.isConnected) ghost.remove();
  }, 600);
}

function trigger3DTransition(txClass, sweepClass, dir = 1, outClass = '', snapHtml = '', prevScrollY = 0) {
  if (REDUCED) return;
  FX.warpBoost = 1.0;
  FX.warpDir = dir;

  if (outClass && snapHtml) {
    spawnOutGhost(outClass, snapHtml, prevScrollY);
  }

  const fxEl = document.getElementById('page-fx');
  if (fxEl && sweepClass) {
    fxEl.className = '';
    void fxEl.offsetWidth;
    fxEl.className = sweepClass;
  }

  mainEl.classList.remove('tx-right', 'tx-left', 'tx-dive', 'tx-back');
  void mainEl.offsetWidth;
  mainEl.classList.add(txClass);
  clearTimeout(txCleanupTimer);
  txCleanupTimer = setTimeout(() => {
    mainEl.classList.remove('tx-right', 'tx-left', 'tx-dive', 'tx-back');
    if (fxEl) fxEl.className = '';
    if (SIM.activeEl) positionSimTag(SIM.activeEl, SIM.activeLabel);
  }, 660);
}

function showPage(page, gameId = null) {
  const prevPage = state.page;
  const prevGame = state.selectedGameId;
  const pageSwitched = prevPage !== page;
  const gameSwitched = prevGame !== gameId;
  const changed = pageSwitched || gameSwitched;
  const shouldTx = changed && FX.prevViewKey !== null && !REDUCED;
  const snapHtml = shouldTx ? mainEl.innerHTML : '';
  const prevScrollY = shouldTx ? window.scrollY : 0;

  if (changed && FX.prevViewKey !== null) {
    PSAudio.playNavSfx();
  }
  revealDock(false);

  state.page = page;
  state.selectedGameId = gameId;
  document.querySelectorAll('nav button').forEach(b => {
    b.classList.toggle('active', b.dataset.page === page);
  });
  syncNavGlider(pageSwitched);
  if (changed) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }
  render();

  if (shouldTx) {
    if (pageSwitched) {
      const dir = (PAGE_IDX[page] ?? 0) >= (PAGE_IDX[prevPage] ?? 0) ? 1 : -1;
      trigger3DTransition(
        dir > 0 ? 'tx-right' : 'tx-left',
        dir > 0 ? 'sweep-right' : 'sweep-left',
        dir,
        dir > 0 ? 'tx-out-right' : 'tx-out-left',
        snapHtml,
        prevScrollY
      );
    } else if (gameId !== null && prevGame === null) {
      trigger3DTransition('tx-dive', 'sweep-dive', 1, 'tx-out-dive', snapHtml, prevScrollY);
    } else {
      trigger3DTransition('tx-back', 'sweep-left', -1, 'tx-out-back', snapHtml, prevScrollY);
    }
  }
}

function render() {
  updateCartBadge();
  const key = [state.page, state.selectedGameId, state.adminTab, state.rawTableName].join('|');
  const animate = key !== FX.prevViewKey;
  FX.prevViewKey = key;
  document.body.classList.toggle('instant', !animate);
  document.body.dataset.page = state.page;

  if (state.page === 'shop') renderShop();
  else if (state.page === 'cart') renderCart();
  else if (state.page === 'orders') renderCustomerPortal();
  else if (state.page === 'admin') renderAdmin();

  afterRender(animate);
}

function setMediaFilter(media) {
  state.shopFilter.media = media;
  state.selectedGameId = null;
  render();
  if (media !== '') notifySimAction('filter_catalog', { key: 'media', val: media }, { ok: true });
}

function updateShopFilter(key, val) {
  state.shopFilter[key] = val;
  renderShopGridOnly();
  if (key === 'q' ? String(val).trim().length >= 2 : String(val) !== '') {
    notifySimAction('filter_catalog', { key, val }, { ok: true });
  }
}

function getFilteredEditions() {
  const f = state.shopFilter;
  const q = f.q.trim().toLowerCase();
  const minP = f.minPrice !== '' ? Number(f.minPrice) : null;
  const maxP = f.maxPrice !== '' ? Number(f.maxPrice) : null;

  let list = db.game_editions.map(getEnrichedEdition).filter(p => {
    if (q && !p.title.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
    if (f.media && p.media_type !== f.media) return false;
    if (f.platformId && p.platform_id !== Number(f.platformId)) return false;
    if (f.publisherId && p.publisher_id !== Number(f.publisherId)) return false;
    if (f.genreId && !p.genres.some(g => g.genre_id === Number(f.genreId))) return false;
    if (minP !== null && !Number.isNaN(minP) && p.price < minP) return false;
    if (maxP !== null && !Number.isNaN(maxP) && p.price > maxP) return false;
    return true;
  });

  if (f.sort === 'rating_desc') list.sort((a, b) => (b.avg_rating || 0) - (a.avg_rating || 0));
  else if (f.sort === 'price_asc') list.sort((a, b) => a.price - b.price);
  else if (f.sort === 'price_desc') list.sort((a, b) => b.price - a.price);
  else if (f.sort === 'newest') list.sort((a, b) => b.release_date.localeCompare(a.release_date));
  else list.sort((a, b) => a.edition_id - b.edition_id);

  return list;
}

function shortPlatformName(name) {
  const n = String(name || '');
  if (/switch/i.test(n)) return 'SWITCH';
  if (/xbox/i.test(n)) return 'XBOX';
  if (/ps5|playstation/i.test(n)) return 'PS5';
  if (/pc/i.test(n)) return 'PC';
  return n.toUpperCase();
}

function renderLobby() {
  if (!db.games.length) return '';
  if (!getGame(state.lobbyGameId)) state.lobbyGameId = db.games[0].game_id;
  const gid = state.lobbyGameId;
  return `
    <section class="lobby" id="lobby">
      <div class="lobby-backdrop">
        ${db.games.map(g => {
          const dSrc = heroArt(g.game_id);
          const onCls = g.game_id === gid ? 'on' : '';
          return `
            ${dSrc ? `<img data-gid="${g.game_id}" class="desk-art ${onCls}" src="${esc(dSrc)}" alt="" onerror="this.remove()">` : ''}
            ${dSrc ? `<img data-gid="${g.game_id}" class="mob-art ${onCls}" src="${esc(dSrc)}" alt="" onerror="this.remove()">` : ''}
          `;
        }).join('')}
      </div>
      <div class="wrap">
        <div>
          <div class="lobby-bar reveal">
            <span class="kicker">Featured Library</span>
            <div class="lobby-arrows">
              <button onclick="lobbyStep(-1)" aria-label="Game sebelumnya">${ICO.chevL}</button>
              <button onclick="lobbyStep(1)" aria-label="Game berikutnya">${ICO.chevR}</button>
            </div>
          </div>
          <div class="lobby-tiles reveal" id="lobby-tiles" style="--d:.08s">
            ${db.games.map(g => {
              const tSrc = TILE_BY_GAME[g.game_id] || COVER_BY_GAME[g.game_id] || '';
              return `
              <button class="tile ${g.game_id === gid ? 'active' : ''}" data-gid="${g.game_id}" onclick="setLobbyGame(${g.game_id})" title="${esc(g.title)}">
                <span class="tile-fallback">${esc(initials(g.title))}</span>
                ${tSrc ? `<img src="${esc(tSrc)}" alt="" onload="this.parentElement.classList.add('has-art')" onerror="this.remove()">` : ''}
                <span class="tile-label">${esc(g.title)}</span>
                <span class="tile-progress"></span>
              </button>
            `;
            }).join('')}
          </div>
        </div>

        <div id="lobby-info">${renderLobbyInfo(gid)}</div>

        <button class="scroll-down-btn" onclick="document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' })">
          Jelajahi Seluruh Katalog ${ICO.arrowD}
        </button>
      </div>
    </section>
  `;
}

function renderLobbyInfo(gameId) {
  const game = getGame(gameId);
  if (!game) return '';
  const pub = getPublisher(game.publisher_id);
  const genres = getGameGenres(game.game_id);
  const stats = getGameRatingStats(game.game_id);
  const editions = db.game_editions.filter(e => e.game_id === game.game_id).map(getEnrichedEdition);
  const hasPhysical = editions.some(e => e.media_type === 'DVD_FISIK');
  const primaryPlat = editions[0] ? shortPlatformName(editions[0].platform_name) : 'PLAYDISC';
  const coverSrc = COVER_BY_GAME[game.game_id] || '';

  return `
    <div class="lobby-stage">
      <div class="lobby-Showcase">
        <span class="kicker">${esc(pub ? pub.publisher_name : '-')} · ${esc(String(game.release_date).slice(0, 4))}</span>
        <h1>${esc(game.title)}</h1>
        <div class="chips">
          <span class="chip">ESRB ${esc(game.age_rating)}</span>
          ${genres.map(g => `<span class="chip">${esc(g.genre_name)}</span>`).join('')}
          <span class="chip rating">${stats.avg !== null ? `${ICO.star} ${stats.avg.toFixed(1)} (${stats.count})` : 'Belum diulas'}</span>
        </div>
        <p>${esc(game.description || '')}</p>
        <div class="edition-strip">
          ${editions.map(e => `
            <div class="edition-pill" data-edition-pill="${e.edition_id}">
              <div>
                <b>${esc(e.platform_name)}</b>
                <small>${e.media_type === 'DVD_FISIK' ? 'Physical Disc' : 'Digital Key'} · ${esc(e.sku)} · Stok ${e.stock}</small>
              </div>
              <strong>${rp(e.price)}</strong>
              <button class="buy btn-sm" ${e.stock <= (state.cart[e.edition_id] || 0) ? 'disabled' : ''} onclick="addToCart(${e.edition_id}, this)">+ Keranjang</button>
            </div>
          `).join('') || '<small>Belum ada edisi tersedia.</small>'}
        </div>
        <div class="lobby-cta-row">
          <button onclick="showPage('shop', ${game.game_id})">Detail &amp; Ulasan</button>
        </div>
      </div>

      <div class="ps-stage-3d" onclick="showPage('shop', ${game.game_id})" title="Buka detail ${esc(game.title)}">
        <div class="ps-case-rig" id="lobby-case-rig">
          ${hasPhysical
            ? `<div class="disc-3d" aria-hidden="true"></div>`
            : `<div class="keycard-3d" aria-hidden="true"><span class="keycard-chip"></span><span class="keycard-badge">KEY</span></div>`}
          <div class="case-back" aria-hidden="true"></div>
          <div class="case-spine" aria-hidden="true"></div>
          <div class="case-front">
            <div class="case-header-strip">
              <span>${esc(primaryPlat)}</span>
              <span>${hasPhysical ? 'DISC' : 'KEY'}</span>
            </div>
            <div class="case-art">
              <span class="case-art-fallback">${esc(initials(game.title))}</span>
              ${coverSrc ? `<img src="${esc(coverSrc)}" alt="${esc(game.title)}" onerror="this.remove()">` : ''}
              <div class="case-gloss"></div>
            </div>
          </div>
          <div class="ps-stage-floor" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  `;
}

function renderShop() {
  const f = state.shopFilter;
  const activeCust = getCustomer(state.activeCustomerId);

  mainEl.innerHTML = `
    ${renderFlash()}
    ${state.selectedGameId ? renderGameDetailBox(state.selectedGameId) : renderLobby()}

    <section class="section" id="catalog">
      <div class="wrap">
        <div class="section-head reveal">
          <div>
            <span class="kicker">Storefront</span>
            <h2>Katalog Game</h2>
          </div>
          <small>Edisi fisik bergaransi resmi &amp; kode lisensi digital instan</small>
        </div>

        <div class="storebar reveal">
          <button id="filter-media-all" class="${f.media === '' ? 'selected' : ''}" onclick="setMediaFilter('')">Semua Edisi (${db.game_editions.length})</button>
          <button id="filter-media-dvd" class="${f.media === 'DVD_FISIK' ? 'selected' : ''}" onclick="setMediaFilter('DVD_FISIK')">Physical Disc</button>
          <button id="filter-media-dig" class="${f.media === 'DIGITAL_KEY' ? 'selected' : ''}" onclick="setMediaFilter('DIGITAL_KEY')">Digital Key</button>
          <span class="right-note">Akun aktif: <strong>${esc(activeCust ? activeCust.full_name : '-')}</strong></span>
        </div>

        <div class="tools reveal" id="catalog-tools">
          <input id="shop-q" placeholder="Cari judul game atau SKU..." value="${esc(f.q)}" oninput="updateShopFilter('q', this.value)">
          <select id="shop-platform" onchange="updateShopFilter('platformId', this.value)">
            <option value="">Semua Platform</option>
            ${db.platforms.map(pl => `<option value="${pl.platform_id}" ${String(f.platformId) === String(pl.platform_id) ? 'selected' : ''}>${esc(pl.platform_name)}</option>`).join('')}
          </select>
          <select id="shop-genre" onchange="updateShopFilter('genreId', this.value)">
            <option value="">Semua Genre</option>
            ${db.genres.map(g => `<option value="${g.genre_id}" ${String(f.genreId) === String(g.genre_id) ? 'selected' : ''}>${esc(g.genre_name)}</option>`).join('')}
          </select>
          <select id="shop-publisher" onchange="updateShopFilter('publisherId', this.value)">
            <option value="">Semua Penerbit</option>
            ${db.publishers.map(p => `<option value="${p.publisher_id}" ${String(f.publisherId) === String(p.publisher_id) ? 'selected' : ''}>${esc(p.publisher_name)}</option>`).join('')}
          </select>
          <input type="number" min="0" placeholder="Harga Min" value="${esc(f.minPrice)}" oninput="updateShopFilter('minPrice', this.value)">
          <input type="number" min="0" placeholder="Harga Max" value="${esc(f.maxPrice)}" oninput="updateShopFilter('maxPrice', this.value)">
          <select id="shop-sort" onchange="updateShopFilter('sort', this.value)">
            <option value="default" ${f.sort === 'default' ? 'selected' : ''}>Urutan Standar</option>
            <option value="rating_desc" ${f.sort === 'rating_desc' ? 'selected' : ''}>Rating Tertinggi</option>
            <option value="price_asc" ${f.sort === 'price_asc' ? 'selected' : ''}>Harga Terendah</option>
            <option value="price_desc" ${f.sort === 'price_desc' ? 'selected' : ''}>Harga Tertinggi</option>
            <option value="newest" ${f.sort === 'newest' ? 'selected' : ''}>Rilis Terbaru</option>
          </select>
        </div>

        <div class="grid" id="grid"></div>
      </div>
    </section>
  `;

  renderShopGridOnly();
}

function renderShopGridOnly() {
  const grid = document.getElementById('grid');
  if (!grid) return;
  const list = getFilteredEditions();

  if (!list.length) {
    grid.innerHTML = `<div class="panel-box empty" style="grid-column:1/-1"><p style="margin:0">Tidak ada produk yang sesuai dengan filter pencarian.</p></div>`;
    return;
  }

  const maxStock = Math.max(1, ...db.game_editions.map(e => e.stock));

  grid.innerHTML = list.map((p, idx) => {
    const coverUrl = COVER_BY_GAME[p.game_id] || '';
    const genreText = p.genres.map(g => g.genre_name).join(', ') || '-';
    const ratingHtml = p.avg_rating !== null ? `${ICO.star} ${p.avg_rating.toFixed(1)} (${p.review_count})` : 'Belum diulas';
    const inCart = state.cart[p.edition_id] || 0;
    const sisaStok = p.stock - inCart;
    const stockPct = Math.max(0, Math.min(100, (p.stock / maxStock) * 100)).toFixed(1);
    return `
      <article class="product tilt reveal" data-edition-card="${p.edition_id}" style="--d:${((idx % 4) * 0.05).toFixed(2)}s">
        <div class="cover" onclick="showPage('shop', ${p.game_id})">
          ${coverUrl ? `<img alt="${esc(p.title)}" src="${esc(coverUrl)}" loading="lazy" onload="this.parentElement.classList.add('has-art')" onerror="this.remove()">` : ''}
          <span class="esrb-badge">ESRB ${esc(p.age_rating)}</span>
          <span class="format">${p.media_type === 'DVD_FISIK' ? 'PHYSICAL DISC' : 'DIGITAL KEY'}</span>
          <span class="cover-title">${esc(p.title)}</span>
        </div>
        <div class="card-body">
          <h3>${esc(p.title)}</h3>
          <small>${esc(p.platform_name)} · ${esc(p.publisher_name)}</small>
          <small>${esc(genreText)} · <code>${esc(p.sku)}</code></small>
          <p class="card-meta"><span class="stars">${ratingHtml}</span> · Stok <strong>${p.stock}</strong>${inCart ? ` (${inCart} di keranjang)` : ''}</p>
          <div class="stock-bar"><i style="width:${stockPct}%"></i></div>
          <div class="price">${rp(p.price)}</div>
          <div class="card-actions">
            <button class="buy" data-add-edition="${p.edition_id}" ${sisaStok <= 0 ? 'disabled' : ''} onclick="addToCart(${p.edition_id}, this)">
              ${p.stock <= 0 ? 'Stok Habis' : (sisaStok <= 0 ? 'Maksimal' : '+ Keranjang')}
            </button>
            <button class="btn-sm" data-detail-game="${p.game_id}" onclick="showPage('shop', ${p.game_id})">Detail</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  observeReveals(grid, true);
}

function renderGameDetailBox(gameId) {
  const game = getGame(gameId);
  if (!game) return '';
  const pub = getPublisher(game.publisher_id);
  const genres = getGameGenres(game.game_id);
  const editions = db.game_editions.filter(e => e.game_id === game.game_id).map(getEnrichedEdition);
  const reviews = db.reviews.filter(r => r.game_id === game.game_id).slice().reverse();
  const ratingStats = getGameRatingStats(game.game_id);
  const existingReview = db.reviews.find(r => r.game_id === game.game_id && r.customer_id === Number(state.activeCustomerId));
  const art = heroArt(game.game_id);

  return `
    <section class="hub">
      <div class="lobby-backdrop">
        ${art ? `<img class="desk-art on" src="${esc(art)}" alt="" onerror="this.remove()">` : ''}
        ${art ? `<img class="mob-art on" src="${esc(art)}" alt="" onerror="this.remove()">` : ''}
      </div>
      <div class="wrap">
        <button class="btn-sm" style="margin-bottom:18px;display:inline-flex;align-items:center;gap:6px" onclick="showPage('shop', null)">${ICO.arrowL}<span>Kembali ke Lobby</span></button>
        <div><span class="kicker">${esc(pub ? pub.publisher_name : '-')}</span></div>
        <h1 class="hub-title">${esc(game.title)}</h1>
        <div class="chips">
          <span class="chip">ESRB ${esc(game.age_rating)}</span>
          ${genres.map(g => `<span class="chip">${esc(g.genre_name)}</span>`).join('')}
        </div>
        <p class="hub-desc">${esc(game.description || 'Belum ada sinopsis.')}</p>
        <div class="hub-meta">
          <div>
            <small>Penerbit</small>
            <strong>${esc(pub ? pub.publisher_name : '-')}</strong>
            <span>${esc(pub ? pub.country : '-')}${pub && pub.website ? ` · ${esc(pub.website)}` : ''}</span>
          </div>
          <div><small>Tanggal Rilis</small><strong>${esc(game.release_date)}</strong></div>
          <div><small>Genre</small><strong>${esc(genres.map(g => g.genre_name).join(', ') || '-')}</strong></div>
          <div><small>Penilaian Pembeli</small><strong>${ratingStats.avg !== null ? `${ICO.star} ${ratingStats.avg.toFixed(2)} / 5 (${ratingStats.count} ulasan)` : 'Belum diulas'}</strong></div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="two-col">
          <div>
            <h4>Pilihan Edisi (${editions.length})</h4>
            <div class="table-wrap">
              <table>
                <tr><th>SKU</th><th>Platform</th><th>Format</th><th>Harga</th><th>Stok</th><th></th></tr>
                ${editions.map(e => `
                  <tr>
                    <td><code>${esc(e.sku)}</code></td>
                    <td>${esc(e.platform_name)}</td>
                    <td><span class="badge">${e.media_type === 'DVD_FISIK' ? 'Physical Disc' : 'Digital Key'}</span></td>
                    <td>${rp(e.price)}</td>
                    <td>${e.stock}</td>
                    <td><button class="btn-sm buy" ${e.stock <= (state.cart[e.edition_id] || 0) ? 'disabled' : ''} onclick="addToCart(${e.edition_id}, this)">+ Keranjang</button></td>
                  </tr>
                `).join('') || '<tr><td colspan="6">Belum ada edisi tersedia.</td></tr>'}
              </table>
            </div>

            <h4>Ulasan Pembeli (${reviews.length})</h4>
            ${reviews.map(r => {
              const c = getCustomer(r.customer_id);
              return `<div class="review">
                <div class="av">${esc(initials(c ? c.full_name : 'U'))}</div>
                <div class="review-body">
                  <div class="review-head">
                    <div><strong>${esc(c ? c.full_name : 'Pelanggan')}</strong> · <span class="stars">${starText(r.rating)}</span> <small>${r.rating}/5</small></div>
                    <small>${esc(r.review_date)}</small>
                  </div>
                  <p>${r.comment ? esc(r.comment) : '<em>(Memberi rating tanpa komentar)</em>'}</p>
                </div>
              </div>`;
            }).join('') || '<p>Belum ada ulasan untuk judul ini.</p>'}
          </div>

          <div class="panel-box sticky" id="review-panel">
            <h3>Tulis Ulasan</h3>
            <div class="field">
              <label>Sebagai Pelanggan</label>
              <select id="review-customer-select" onchange="state.activeCustomerId=Number(this.value);render()">
                ${db.customers.map(c => `<option value="${c.customer_id}" ${c.customer_id === state.activeCustomerId ? 'selected' : ''}>${esc(c.full_name)} (${esc(c.email)})</option>`).join('')}
              </select>
            </div>
            ${existingReview ? `
              <div class="panel-inset" data-duplicate-review-notice="1">
                <small>Akun ini sudah memberikan ulasan untuk <strong>${esc(game.title)}</strong> dengan rating <strong><span class="stars">${ICO.star}</span> ${existingReview.rating}/5</strong> (maksimal 1 ulasan per akun di setiap judul game).</small>
              </div>
            ` : `
              <form id="review-form" onsubmit="submitReview(event, ${game.game_id})">
                <div class="field">
                  <label>Rating</label>
                  <select name="rating" required>
                    <option value="5">5 - Luar Biasa</option>
                    <option value="4">4 - Bagus</option>
                    <option value="3">3 - Cukup</option>
                    <option value="2">2 - Kurang</option>
                    <option value="1">1 - Buruk</option>
                  </select>
                </div>
                <div class="field">
                  <label>Komentar (Opsional)</label>
                  <textarea name="comment" placeholder="Bagikan pendapatmu mengenai game ini..."></textarea>
                </div>
                <button type="submit" class="buy">Kirim Ulasan</button>
              </form>
            `}
          </div>
        </div>
      </div>
    </section>
  `;
}

async function submitReview(ev, gameId) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('submit_review', {
    customer_id: Number(state.activeCustomerId),
    game_id: Number(gameId),
    rating: Number(fd.get('rating')),
    comment: (fd.get('comment') || '').trim()
  });
  render();
  return res;
}

function spawnCartSpark(x, y, vx, vy, isCancel = false) {
  const layer = document.getElementById('cart-fx-layer');
  if (!layer || REDUCED) return;
  const sp = document.createElement('i');
  sp.className = isCancel ? 'cancel-ember' : 'fly-spark';
  sp.style.left = x + 'px';
  sp.style.top = y + 'px';
  layer.appendChild(sp);

  const start = performance.now();
  const dur = 360 + Math.random() * 240;
  function tick(now) {
    const p = Math.min(1, (now - start) / dur);
    const tx = vx * p;
    const ty = vy * p + (isCancel ? 28 * p * p : -12 * p);
    sp.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${(1 - p * 0.72).toFixed(2)})`;
    sp.style.opacity = String((1 - p).toFixed(2));
    if (p < 1 && sp.isConnected) requestAnimationFrame(tick);
    else if (sp.isConnected) sp.remove();
  }
  requestAnimationFrame(tick);
}

function triggerDockHitFX(targetSelector, ringClass, btnClass) {
  const layer = document.getElementById('cart-fx-layer');
  const btn = document.querySelector(targetSelector);
  if (!btn) return;
  const br = btn.getBoundingClientRect();
  const bx = br.left + br.width * 0.5;
  const by = br.top + br.height * 0.5;

  if (layer && !REDUCED) {
    const ring = document.createElement('div');
    ring.className = ringClass;
    ring.style.left = bx + 'px';
    ring.style.top = by + 'px';
    layer.appendChild(ring);
    setTimeout(() => { if (ring.isConnected) ring.remove(); }, 760);

    const r2 = document.createElement('div');
    r2.className = ringClass;
    r2.style.left = bx + 'px';
    r2.style.top = by + 'px';
    r2.style.animationDelay = '90ms';
    layer.appendChild(r2);
    setTimeout(() => { if (r2.isConnected) r2.remove(); }, 860);
  }

  btn.classList.remove(btnClass);
  void btn.offsetWidth;
  btn.classList.add(btnClass);
  setTimeout(() => btn.classList.remove(btnClass), 600);

  const badge = document.getElementById('count');
  if (badge && ringClass === 'dock-impact-ring') {
    badge.classList.remove('badge-pop');
    void badge.offsetWidth;
    badge.classList.add('badge-pop');
    setTimeout(() => badge.classList.remove('badge-pop'), 560);
  }
}

function triggerCartAdd3DFX(originRect, coverUrl) {
  PSAudio.playCartAddSfx();
  revealDock(true);
  if (REDUCED) {
    triggerDockHitFX('nav#main-nav button[data-page="cart"]', 'dock-impact-ring', 'cart-hit');
    return;
  }
  const layer = document.getElementById('cart-fx-layer');
  const cartBtn = document.querySelector('nav#main-nav button[data-page="cart"]');
  if (!layer || !cartBtn) return;

  const endRect = cartBtn.getBoundingClientRect();
  const sx = originRect ? (originRect.left + originRect.width * 0.5) : (innerWidth * 0.5);
  const sy = originRect ? (originRect.top + originRect.height * 0.4) : (innerHeight * 0.45);
  const ex = endRect.left + endRect.width * 0.5;
  const ey = endRect.top + endRect.height * 0.45;
  const cx = (sx + ex) * 0.5 + (ex >= sx ? -40 : 40);
  const cy = Math.min(sy, ey) - Math.min(180, Math.max(95, Math.abs(ey - sy) * 0.42));

  const flyer = document.createElement('div');
  flyer.className = 'fly-disc-card';
  flyer.style.left = '0px';
  flyer.style.top = '0px';
  flyer.innerHTML = `<div class="fly-mini-disc"></div><div class="fly-case-cover">${coverUrl ? `<img src="${esc(coverUrl)}" alt="">` : ''}</div>`;
  layer.appendChild(flyer);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    spawnCartSpark(sx, sy, Math.cos(a) * 34, Math.sin(a) * 34 - 10, false);
  }

  const start = performance.now();
  const dur = 640;
  let lastSpark = 0;

  function step(now) {
    const raw = Math.min(1, (now - start) / dur);
    const t = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
    const inv = 1 - t;
    const x = inv * inv * sx + 2 * inv * t * cx + t * t * ex;
    const y = inv * inv * sy + 2 * inv * t * cy + t * t * ey;
    const sc = raw < 0.18 ? (0.65 + (raw / 0.18) * 0.62) : (1.27 - Math.pow((raw - 0.18) / 0.82, 1.35) * 0.92);
    const ry = t * 540 - 22;
    const rx = Math.sin(t * Math.PI) * 28;
    const rz = (ex >= sx ? 1 : -1) * Math.sin(t * Math.PI) * 22;

    flyer.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${(Math.sin(t * Math.PI) * 140).toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) scale(${Math.max(0.28, sc).toFixed(3)})`;
    flyer.style.opacity = raw > 0.86 ? String(((1 - raw) / 0.14).toFixed(2)) : '1';

    if (now - lastSpark > 42 && raw < 0.92) {
      lastSpark = now;
      spawnCartSpark(x, y, (Math.random() - 0.5) * 44, (Math.random() - 0.5) * 44, false);
    }

    if (raw < 1 && flyer.isConnected) {
      requestAnimationFrame(step);
    } else {
      if (flyer.isConnected) flyer.remove();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const spd = 28 + Math.random() * 44;
        spawnCartSpark(ex, ey, Math.cos(a) * spd, Math.sin(a) * spd - 14, false);
      }
      triggerDockHitFX('nav#main-nav button[data-page="cart"]', 'dock-impact-ring', 'cart-hit');
    }
  }
  requestAnimationFrame(step);
}

function triggerCancelItem3DFX(originRect, title, sku) {
  PSAudio.playCancelSfx();
  revealDock(true);
  triggerDockHitFX('nav#main-nav button[data-page="cart"]', 'cancel-seal-wave', 'cart-cancel-hit');
  if (REDUCED) return;

  const layer = document.getElementById('cart-fx-layer');
  if (!layer) return;

  const cx = originRect ? (originRect.left + originRect.width * 0.5) : (innerWidth * 0.5);
  const cy = originRect ? (originRect.top + originRect.height * 0.5) : (innerHeight * 0.45);

  if (originRect && originRect.width > 20) {
    const ghost = document.createElement('div');
    ghost.className = 'cancel-ghost-card';
    ghost.style.left = originRect.left + 'px';
    ghost.style.top = originRect.top + 'px';
    ghost.style.width = originRect.width + 'px';
    ghost.style.minHeight = Math.max(54, originRect.height) + 'px';
    ghost.innerHTML = `<span>${esc(title || 'Produk Dihapus')}</span><small>DIKELUARKAN &middot; ${esc(sku || '')}</small>`;
    layer.appendChild(ghost);
    setTimeout(() => { if (ghost.isConnected) ghost.remove(); }, 800);
  }

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + Math.random() * 0.35;
    const spd = 34 + Math.random() * 72;
    spawnCartSpark(cx, cy, Math.cos(a) * spd, Math.sin(a) * spd - 12, true);
  }
}

function triggerCancelOrder3DFX(originRect, orderId) {
  PSAudio.playCancelSfx();
  revealDock(true);
  triggerDockHitFX('nav#main-nav button[data-page="orders"]', 'cancel-seal-wave', 'cart-cancel-hit');
  if (REDUCED) return;

  const layer = document.getElementById('cart-fx-layer');
  if (!layer) return;
  const cx = originRect ? (originRect.left + originRect.width * 0.5) : (innerWidth * 0.5);
  const cy = originRect ? (originRect.top + originRect.height * 0.5) : (innerHeight * 0.42);

  if (originRect && originRect.width > 40) {
    const ghost = document.createElement('div');
    ghost.className = 'cancel-ghost-card';
    ghost.style.left = originRect.left + 'px';
    ghost.style.top = originRect.top + 'px';
    ghost.style.width = originRect.width + 'px';
    ghost.style.minHeight = Math.max(56, originRect.height) + 'px';
    ghost.innerHTML = `<span>Pesanan #${esc(orderId)} Dibatalkan</span><small>CANCELLED &middot; STOK DIPULIHKAN</small>`;
    layer.appendChild(ghost);
    setTimeout(() => { if (ghost.isConnected) ghost.remove(); }, 820);
  }

  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + Math.random() * 0.3;
    const spd = 42 + Math.random() * 88;
    spawnCartSpark(cx, cy, Math.cos(a) * spd, Math.sin(a) * spd - 16, true);
  }
}

function addToCart(editionId, triggerEl = null) {
  const ed = getEdition(editionId);
  if (!ed) return;
  const cur = state.cart[editionId] || 0;
  if (cur >= ed.stock) {
    setFlash('Jumlah di keranjang sudah mencapai batas stok tersedia.', true);
    return render();
  }
  const srcEl = triggerEl || document.querySelector(`[data-add-edition="${editionId}"]`) || document.querySelector(`[data-edition-pill="${editionId}"] button`);
  const originRect = srcEl && srcEl.getBoundingClientRect ? srcEl.getBoundingClientRect() : null;
  const coverUrl = COVER_BY_GAME[ed.game_id] || '';

  state.cart[editionId] = cur + 1;
  updateCartBadge();
  if (state.page === 'shop' && !state.selectedGameId) {
    renderShopGridOnly();
  } else {
    render();
  }
  triggerCartAdd3DFX(originRect, coverUrl);
  notifySimAction('add_to_cart', { edition_id: Number(editionId) }, { ok: true });
}

function setCartQty(editionId, qty, triggerEl = null) {
  const ed = getEdition(editionId);
  const n = Number(qty);
  const isRemoval = !ed || !Number.isInteger(n) || n <= 0;
  let cancelRect = null;
  if (isRemoval) {
    const rowEl = (triggerEl && triggerEl.closest ? triggerEl.closest('tr') : null) || document.querySelector(`[data-cart-row="${editionId}"]`);
    cancelRect = rowEl && rowEl.getBoundingClientRect ? rowEl.getBoundingClientRect() : null;
    delete state.cart[editionId];
  } else {
    state.cart[editionId] = Math.min(n, ed.stock);
  }
  render();
  if (isRemoval) {
    triggerCancelItem3DFX(cancelRect, ed ? getGame(ed.game_id)?.title : 'Item', ed ? ed.sku : '');
  }
}

function renderCart() {
  const items = Object.entries(state.cart)
    .map(([id, qty]) => {
      const ed = getEdition(Number(id));
      if (!ed || qty <= 0) return null;
      return { ...getEnrichedEdition(ed), quantity: Math.min(qty, ed.stock) };
    })
    .filter(Boolean);

  const hasPhysical = items.some(i => i.media_type === 'DVD_FISIK');
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const defaultShipping = hasPhysical ? 20000 : 0;
  const cust = getCustomer(state.activeCustomerId);

  mainEl.innerHTML = `
    ${renderFlash()}
    <section class="page-head">
      <div class="wrap page-head-row">
        <div>
          <span class="kicker">Checkout</span>
          <h1>Keranjang Belanja</h1>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        ${!items.length ? `
          <div class="panel-box empty">
            <p style="margin-top:0">Keranjang belanjamu masih kosong.</p>
            <button class="buy" onclick="showPage('shop')">Mulai Belanja</button>
          </div>
        ` : `
          <div class="two-col">
            <div>
              <div class="table-wrap">
                <table>
                  <tr><th>Produk</th><th>Format &amp; SKU</th><th>Harga</th><th>Jumlah</th><th>Subtotal</th><th></th></tr>
                  ${items.map(i => `
                    <tr data-cart-row="${i.edition_id}">
                      <td>
                        <strong>${esc(i.title)}</strong><br>
                        <small>${esc(i.platform_name)} · Sisa stok ${i.stock}</small>
                      </td>
                      <td><span class="badge">${i.media_type === 'DVD_FISIK' ? 'Physical Disc' : 'Digital Key'}</span><br><small><code>${esc(i.sku)}</code></small></td>
                      <td>${rp(i.price)}</td>
                      <td>
                        <input type="number" min="1" max="${i.stock}" value="${i.quantity}" style="width:76px"
                          onchange="setCartQty(${i.edition_id}, this.value)">
                      </td>
                      <td><strong>${rp(i.price * i.quantity)}</strong></td>
                      <td><button class="btn-sm btn-danger" onclick="setCartQty(${i.edition_id}, 0, this)">Hapus</button></td>
                    </tr>
                  `).join('')}
                </table>
              </div>
            </div>

            <form class="panel-box sticky" id="checkout-form" onsubmit="processCheckout(event)">
              <h3>Ringkasan Pengiriman &amp; Pembayaran</h3>

              <div class="field">
                <label>Akun Pemesan</label>
                <select name="customer_id" onchange="state.activeCustomerId=Number(this.value);render()">
                  ${db.customers.map(c => `<option value="${c.customer_id}" ${c.customer_id === state.activeCustomerId ? 'selected' : ''}>${esc(c.full_name)} - ${esc(c.city)}</option>`).join('')}
                </select>
              </div>

              ${hasPhysical ? `
                <div class="field">
                  <label>Alamat Tujuan Pengiriman</label>
                  <textarea name="shipping_address" required>${esc(cust ? cust.address : '')}</textarea>
                </div>
                <div class="field">
                  <label>Biaya Pengiriman</label>
                  <input type="number" name="shipping_cost" min="0" step="1000" value="${defaultShipping}" required
                    oninput="document.getElementById('grand-total-preview').textContent = rp(${subtotal} + Math.max(0, Number(this.value || 0)))">
                </div>
              ` : `
                <div class="panel-inset">
                  <small>Pesanan khusus produk digital: pengiriman instan tanpa alamat fisik dan bebas ongkos kirim.</small>
                </div>
              `}

              <div class="field">
                <label>Waktu Pembayaran</label>
                <select name="pay_mode" onchange="state.payNow = (this.value === 'now'); render()">
                  <option value="now" ${state.payNow ? 'selected' : ''}>Bayar Sekarang</option>
                  <option value="later" ${!state.payNow ? 'selected' : ''}>Bayar Nanti</option>
                </select>
              </div>

              ${state.payNow ? `
                <div class="form-grid">
                  <div class="field">
                    <label>Metode Pembayaran</label>
                    <select name="payment_method" required>
                      ${PAYMENT_METHODS.map(pm => `<option value="${pm}">${pm}</option>`).join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label>Nomor Referensi (Opsional)</label>
                    <input name="reference_number" placeholder="Contoh: REF-007">
                  </div>
                </div>
              ` : ''}

              <div style="border-top:1px solid var(--rim);padding-top:14px;margin-top:6px">
                <p style="margin:0 0 4px">Subtotal Produk: <strong>${rp(subtotal)}</strong></p>
                <p style="margin:0 0 14px">Total Tagihan: <strong id="grand-total-preview" style="font-size:22px;color:#fff">${rp(subtotal + defaultShipping)}</strong></p>
                <button type="submit" class="buy" id="btn-submit-checkout" style="width:100%;padding:13px">Buat Pesanan Sekarang</button>
              </div>
            </form>
          </div>
        `}
      </div>
    </section>
  `;
}

async function processCheckout(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const customerId = Number(fd.get('customer_id') || state.activeCustomerId);
  const items = Object.entries(state.cart)
    .map(([id, qty]) => ({ edition_id: Number(id), quantity: Number(qty) }))
    .filter(x => x.quantity > 0);

  const res = await callApi('checkout', {
    customer_id: customerId,
    items,
    shipping_address: fd.get('shipping_address') || '',
    shipping_cost: Number(fd.get('shipping_cost') || 0),
    pay_mode: fd.get('pay_mode') || 'now',
    payment_method: fd.get('payment_method') || 'TRANSFER_BANK',
    reference_number: fd.get('reference_number') || ''
  });

  if (res && res.ok) {
    state.cart = {};
    state.activeCustomerId = customerId;
    showPage('orders');
  } else {
    render();
  }
  return res;
}

function orderStepper(status) {
  const steps = ['PENDING', 'PAID', 'SHIPPED', 'COMPLETED'];
  const idx = steps.indexOf(status);
  const cancelled = status === 'CANCELLED';
  return `<div class="stepper ${cancelled ? 'cancelled' : ''}">
    ${steps.map((s, i) => `<div class="step ${!cancelled && i <= idx ? 'done' : ''}"><i></i><span>${s}</span></div>`).join('')}
  </div>`;
}

function renderCustomerPortal() {
  const cust = getCustomer(state.activeCustomerId) || db.customers[0];
  if (cust) state.activeCustomerId = cust.customer_id;

  const myOrders = db.orders
    .filter(o => o.customer_id === state.activeCustomerId)
    .slice()
    .sort((a, b) => b.order_id - a.order_id);

  mainEl.innerHTML = `
    ${renderFlash()}
    <section class="page-head">
      <div class="wrap page-head-row">
        <div>
          <span class="kicker">Member Area</span>
          <h1>Pesanan &amp; Profil Akun</h1>
        </div>
        <div class="head-controls">
          <small>Akun Pelanggan:</small>
          <select id="switch-customer-select" onchange="state.activeCustomerId=Number(this.value);render()">
            ${db.customers.map(c => `<option value="${c.customer_id}" ${c.customer_id === state.activeCustomerId ? 'selected' : ''}>${esc(c.full_name)} (${esc(c.email)})</option>`).join('')}
          </select>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="two-col">
          <div>
            <h4>Riwayat Transaksi (${myOrders.length})</h4>
            ${myOrders.map(o => {
              const items = getOrderItemsDetailed(o.order_id);
              const sub = getOrderSubtotal(o.order_id);
              const total = sub + o.shipping_cost;
              const pay = getPaymentByOrder(o.order_id);
              const adm = getAdmin(o.admin_id);
              return `
                <div class="panel-box" data-order-card="${o.order_id}">
                  <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:center">
                    <div><strong>${esc(o.order_code)}</strong> · <small>${esc(o.order_date)}</small></div>
                    <div>
                      Pesanan: ${statusBadge(o.order_status)}
                      · Pembayaran: ${pay ? statusBadge(pay.payment_status) : '<span class="badge">MENUNGGU PEMBAYARAN</span>'}
                    </div>
                  </div>
                  ${orderStepper(o.order_status)}
                  <small>
                    Tujuan: <strong>${o.shipping_address ? esc(o.shipping_address) : 'Pengiriman Digital Instan'}</strong>
                    · Diproses oleh: <strong>${adm ? esc(adm.full_name) : 'Menunggu Verifikasi'}</strong>
                  </small>
                  <div class="table-wrap" style="margin:12px 0">
                    <table>
                      <tr><th>Produk</th><th>SKU</th><th>Qty</th><th>Harga Satuan</th><th>Subtotal</th></tr>
                      ${items.map(it => `
                        <tr>
                          <td>${esc(it.title)} (${esc(it.platform_name)})</td>
                          <td><code>${esc(it.sku)}</code></td>
                          <td>${it.quantity}</td>
                          <td>${rp(it.unit_price)}</td>
                          <td>${rp(it.line_total)}</td>
                        </tr>
                      `).join('')}
                    </table>
                  </div>
                  <div>
                    <small>
                      Subtotal ${rp(sub)} + Ongkir ${rp(o.shipping_cost)} = <strong style="color:#fff">${rp(total)}</strong>
                      ${pay ? ` · ${esc(pay.payment_method)}${pay.reference_number ? ` · Ref <code>${esc(pay.reference_number)}</code>` : ''}` : ''}
                    </small>
                  </div>
                  ${(!pay && o.order_status !== 'CANCELLED') ? `
                    <form class="inline-form" onsubmit="submitLatePayment(event, ${o.order_id}, ${total})">
                      <select name="payment_method" required>
                        ${PAYMENT_METHODS.map(pm => `<option value="${pm}">${pm}</option>`).join('')}
                      </select>
                      <input name="reference_number" placeholder="No. Referensi (opsional)">
                      <button type="submit" class="btn-sm buy">Bayar Sekarang (${rp(total)})</button>
                    </form>
                  ` : ''}
                </div>
              `;
            }).join('') || '<div class="panel-box empty"><p style="margin:0">Belum ada riwayat transaksi pada akun ini.</p></div>'}
          </div>

          <div>
            ${cust ? `
              <form class="panel-box" id="profile-form" onsubmit="updateActiveCustomer(event)">
                <h3>Edit Profil &amp; Alamat</h3>
                <div class="form-grid">
                  <div class="field"><label>Nama Lengkap</label><input name="full_name" value="${esc(cust.full_name)}" required></div>
                  <div class="field"><label>Email</label><input type="email" name="email" value="${esc(cust.email)}" required></div>
                  <div class="field"><label>No. Telepon</label><input name="phone" value="${esc(cust.phone)}" required></div>
                  <div class="field"><label>Kota</label><input name="city" value="${esc(cust.city)}" required></div>
                </div>
                <div class="field">
                  <label>Alamat Utama</label>
                  <textarea name="address" required>${esc(cust.address)}</textarea>
                </div>
                <button type="submit" class="buy btn-sm">Simpan Profil</button>
              </form>
            ` : ''}

            <form class="panel-box" id="register-form" onsubmit="registerCustomer(event)">
              <h3>Daftar Akun Baru</h3>
              <div class="form-grid">
                <div class="field"><label>Nama Lengkap</label><input name="full_name" required></div>
                <div class="field"><label>Email</label><input type="email" name="email" required></div>
                <div class="field"><label>Password</label><input name="password_hash" value="hash_baru123" required></div>
                <div class="field"><label>No. Telepon</label><input name="phone" required></div>
                <div class="field"><label>Kota</label><input name="city" required></div>
              </div>
              <div class="field">
                <label>Alamat Lengkap</label>
                <textarea name="address" required></textarea>
              </div>
              <button type="submit" class="btn-sm">Buat Akun Pelanggan</button>
            </form>
          </div>
        </div>
      </div>
    </section>
  `;
}

async function submitLatePayment(ev, orderId, totalAmount) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('submit_payment', {
    order_id: Number(orderId),
    payment_method: fd.get('payment_method'),
    amount_paid: Number(totalAmount),
    reference_number: fd.get('reference_number') || ''
  });
  render();
  return res;
}

async function updateActiveCustomer(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('update_customer', {
    customer_id: Number(state.activeCustomerId),
    full_name: fd.get('full_name'),
    email: fd.get('email'),
    phone: fd.get('phone'),
    city: fd.get('city'),
    address: fd.get('address')
  });
  render();
  return res;
}

async function registerCustomer(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('register_customer', {
    full_name: fd.get('full_name'),
    email: fd.get('email'),
    password_hash: fd.get('password_hash'),
    phone: fd.get('phone'),
    city: fd.get('city'),
    address: fd.get('address')
  });
  if (res && res.ok && res.new_customer_id) {
    state.activeCustomerId = Number(res.new_customer_id);
  }
  render();
  return res;
}

const ADMIN_TAB_IDX = { orders: 0, editions: 1, games: 2, masters: 3, users: 4, reports: 5, schema: 6 };

function switchAdminTab(tab) {
  const prev = state.adminTab;
  const shouldTx = prev !== tab && !REDUCED;
  const snapHtml = shouldTx ? mainEl.innerHTML : '';
  const prevScrollY = shouldTx ? window.scrollY : 0;
  state.adminTab = tab;
  render();
  const bar = document.getElementById('admin-tabs');
  const btn = bar && bar.querySelector(`[data-admin-tab="${tab}"]`);
  if (bar && btn && bar.scrollWidth > bar.clientWidth) {
    bar.scrollTo({ left: Math.max(0, btn.offsetLeft - (bar.clientWidth - btn.offsetWidth) / 2), behavior: 'smooth' });
  }
  if (shouldTx) {
    const dir = (ADMIN_TAB_IDX[tab] ?? 0) >= (ADMIN_TAB_IDX[prev] ?? 0) ? 1 : -1;
    trigger3DTransition(
      dir > 0 ? 'tx-right' : 'tx-left',
      dir > 0 ? 'sweep-right' : 'sweep-left',
      dir,
      dir > 0 ? 'tx-out-right' : 'tx-out-left',
      snapHtml,
      prevScrollY
    );
  }
}

function renderAdmin() {
  const adm = getAdmin(state.activeAdminId) || db.admins[0];
  if (adm) state.activeAdminId = adm.admin_id;

  mainEl.innerHTML = `
    ${renderFlash()}
    <section class="page-head">
      <div class="wrap page-head-row">
        <div>
          <span class="kicker">Store Management</span>
          <h1>Dashboard Admin</h1>
        </div>
        <div class="head-controls">
          <small>Staf Aktif:</small>
          <select id="admin-staff-select" onchange="state.activeAdminId=Number(this.value);render()">
            ${db.admins.map(a => `<option value="${a.admin_id}" ${a.admin_id === state.activeAdminId ? 'selected' : ''}>${esc(a.full_name)} (${esc(a.role)})</option>`).join('')}
          </select>
          <button class="btn-sm btn-danger" onclick="resetAllData()">Reset Data Awal</button>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="wrap">
        <div class="storebar tabs" id="admin-tabs">
          <button data-admin-tab="orders" class="${state.adminTab === 'orders' ? 'selected' : ''}" onclick="switchAdminTab('orders')">Pesanan (${db.orders.length})</button>
          <button data-admin-tab="editions" class="${state.adminTab === 'editions' ? 'selected' : ''}" onclick="switchAdminTab('editions')">Varian Edisi (${db.game_editions.length})</button>
          <button data-admin-tab="games" class="${state.adminTab === 'games' ? 'selected' : ''}" onclick="switchAdminTab('games')">Judul Game (${db.games.length})</button>
          <button data-admin-tab="masters" class="${state.adminTab === 'masters' ? 'selected' : ''}" onclick="switchAdminTab('masters')">Data Master</button>
          <button data-admin-tab="users" class="${state.adminTab === 'users' ? 'selected' : ''}" onclick="switchAdminTab('users')">Pengguna &amp; Ulasan</button>
          <button data-admin-tab="reports" class="${state.adminTab === 'reports' ? 'selected' : ''}" onclick="switchAdminTab('reports')">Laporan Penjualan</button>
          <button data-admin-tab="schema" class="${state.adminTab === 'schema' ? 'selected' : ''}" onclick="switchAdminTab('schema')">Database Explorer</button>
        </div>

        <div id="admin-body"></div>
      </div>
    </section>
  `;

  const body = document.getElementById('admin-body');
  if (state.adminTab === 'orders') body.innerHTML = renderAdminOrders();
  else if (state.adminTab === 'editions') body.innerHTML = renderAdminEditions();
  else if (state.adminTab === 'games') body.innerHTML = renderAdminGames();
  else if (state.adminTab === 'masters') body.innerHTML = renderAdminMasters();
  else if (state.adminTab === 'users') body.innerHTML = renderAdminUsers();
  else if (state.adminTab === 'reports') body.innerHTML = renderAdminReports();
  else if (state.adminTab === 'schema') body.innerHTML = renderAdminSchemaInspector();
}

function renderAdminOrders() {
  const f = state.orderFilter;
  const filtered = db.orders.filter(o => {
    const pay = getPaymentByOrder(o.order_id);
    if (f.orderStatus && o.order_status !== f.orderStatus) return false;
    if (f.paymentStatus === 'UNPAID' && pay) return false;
    if (f.paymentStatus && f.paymentStatus !== 'UNPAID' && (!pay || pay.payment_status !== f.paymentStatus)) return false;
    const dOnly = o.order_date.slice(0, 10);
    if (f.dateFrom && dOnly < f.dateFrom) return false;
    if (f.dateTo && dOnly > f.dateTo) return false;
    return true;
  }).slice().sort((a, b) => b.order_id - a.order_id);

  return `
    <div class="tools order-tools">
      <select onchange="state.orderFilter.orderStatus=this.value;render()">
        <option value="">Semua Status Pesanan</option>
        ${ORDER_STATUSES.map(s => `<option value="${s}" ${f.orderStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
      </select>
      <select onchange="state.orderFilter.paymentStatus=this.value;render()">
        <option value="">Semua Status Pembayaran</option>
        ${PAYMENT_STATUSES.map(s => `<option value="${s}" ${f.paymentStatus === s ? 'selected' : ''}>${s}</option>`).join('')}
        <option value="UNPAID" ${f.paymentStatus === 'UNPAID' ? 'selected' : ''}>BELUM BAYAR</option>
      </select>
      <input type="date" value="${esc(f.dateFrom)}" onchange="state.orderFilter.dateFrom=this.value;render()" title="Dari Tanggal">
      <input type="date" value="${esc(f.dateTo)}" onchange="state.orderFilter.dateTo=this.value;render()" title="Sampai Tanggal">
      <button class="btn-sm" onclick="state.orderFilter={orderStatus:'',paymentStatus:'',dateFrom:'',dateTo:''};render()">Reset</button>
    </div>

    <div class="table-wrap">
      <table>
        <tr>
          <th>Faktur &amp; Tanggal</th>
          <th>Pelanggan</th>
          <th>Rincian Item</th>
          <th>Total Tagihan</th>
          <th>Verifikasi Pembayaran</th>
          <th>Status Pesanan</th>
        </tr>
        ${filtered.map(o => {
          const cust = getCustomer(o.customer_id);
          const adm = getAdmin(o.admin_id);
          const items = getOrderItemsDetailed(o.order_id);
          const sub = getOrderSubtotal(o.order_id);
          const pay = getPaymentByOrder(o.order_id);
          return `
            <tr data-admin-order-row="${o.order_id}">
              <td><strong>${esc(o.order_code)}</strong><br><small>${esc(o.order_date)}</small></td>
              <td>
                ${esc(cust ? cust.full_name : '-')}<br>
                <small>${o.shipping_address ? esc(o.shipping_address) : '<em>Pengiriman Digital</em>'}</small>
              </td>
              <td>
                ${items.map(i => `<div>${i.quantity}× ${esc(i.title)} (<code>${esc(i.sku)}</code>) @ ${rp(i.unit_price)}</div>`).join('')}
              </td>
              <td>
                <strong>${rp(sub + o.shipping_cost)}</strong><br>
                <small>Ongkir ${rp(o.shipping_cost)}</small>
              </td>
              <td>
                ${pay ? `
                  <div>${statusBadge(pay.payment_status)} · <small>${esc(pay.payment_method)}</small></div>
                  <small>Ref: <code>${esc(pay.reference_number || '-')}</code></small>
                  <div style="margin-top:6px">
                    <select data-pay-select="${pay.payment_id}" onchange="adminUpdatePaymentStatus(${pay.payment_id}, this.value)">
                      ${PAYMENT_STATUSES.map(ps => `<option value="${ps}" ${pay.payment_status === ps ? 'selected' : ''}>${ps}</option>`).join('')}
                    </select>
                  </div>
                ` : `<span class="badge">Belum Dibayar</span>`}
              </td>
              <td>
                <div style="margin-bottom:6px">${statusBadge(o.order_status)}</div>
                <select data-ord-select="${o.order_id}" onchange="adminUpdateOrderStatus(${o.order_id}, this.value)" ${o.order_status === 'CANCELLED' ? 'disabled' : ''}>
                  ${ORDER_STATUSES.map(os => `<option value="${os}" ${o.order_status === os ? 'selected' : ''}>${os}</option>`).join('')}
                </select>
                <div style="margin-top:4px"><small>Staf: ${adm ? esc(adm.full_name) : '<em>Belum ada</em>'}</small></div>
              </td>
            </tr>
          `;
        }).join('') || '<tr><td colspan="6">Tidak ada pesanan yang sesuai filter.</td></tr>'}
      </table>
    </div>
  `;
}

async function adminUpdatePaymentStatus(paymentId, newStatus) {
  const res = await callApi('update_payment_status', {
    payment_id: Number(paymentId),
    payment_status: newStatus,
    admin_id: Number(state.activeAdminId)
  });
  render();
  return res;
}

async function adminUpdateOrderStatus(orderId, newStatus) {
  const rowEl = document.querySelector(`[data-admin-order-row="${orderId}"]`);
  const rowRect = rowEl && rowEl.getBoundingClientRect ? rowEl.getBoundingClientRect() : null;
  const res = await callApi('update_order_status', {
    order_id: Number(orderId),
    order_status: newStatus,
    admin_id: Number(state.activeAdminId)
  });
  render();
  if (newStatus === 'CANCELLED' && res && res.ok) {
    triggerCancelOrder3DFX(rowRect, orderId);
  }
  return res;
}

function renderAdminEditions() {
  const list = db.game_editions.map(getEnrichedEdition);
  return `
    <form class="panel-box" id="form-add-edition" onsubmit="adminAddEdition(event)">
      <h3>Tambah Varian Edisi Baru</h3>
      <div class="form-grid">
        <div class="field">
          <label>Judul Game</label>
          <select name="game_id" required>
            ${db.games.map(g => `<option value="${g.game_id}">${esc(g.title)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Platform</label>
          <select name="platform_id" required>
            ${db.platforms.map(pl => `<option value="${pl.platform_id}">${esc(pl.platform_name)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label>Format Media</label>
          <select name="media_type" required>
            ${MEDIA_TYPES.map(m => `<option value="${m}">${m}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Kode SKU</label><input name="sku" maxlength="50" placeholder="Contoh: ER-PS5-F" required></div>
        <div class="field"><label>Harga Jual (Rp)</label><input type="number" name="price" min="1" value="599000" required></div>
        <div class="field"><label>Stok Awal</label><input type="number" name="stock" min="0" value="10" required></div>
      </div>
      <button type="submit" class="buy btn-sm">+ Simpan Varian</button>
    </form>

    <div class="table-wrap">
      <table>
        <tr><th>ID</th><th>SKU</th><th>Judul Game</th><th>Platform</th><th>Media</th><th>Harga Katalog</th><th>Stok</th><th></th></tr>
        ${list.map(e => `
          <tr data-edition-row="${e.edition_id}">
            <td>#${e.edition_id}</td>
            <td><code>${esc(e.sku)}</code></td>
            <td>${esc(e.title)}</td>
            <td>${esc(e.platform_name)}</td>
            <td><span class="badge">${esc(e.media_type)}</span></td>
            <td><input data-price-input="${e.edition_id}" type="number" min="1" value="${e.price}" style="width:130px" onchange="adminEditEdition(${e.edition_id}, 'price', this)"></td>
            <td><input data-stock-input="${e.edition_id}" type="number" min="0" value="${e.stock}" style="width:92px" onchange="adminEditEdition(${e.edition_id}, 'stock', this)"></td>
            <td><button class="btn-sm btn-danger" data-del-edition="${e.edition_id}" onclick="adminDeleteEdition(${e.edition_id})">Hapus</button></td>
          </tr>
        `).join('')}
      </table>
    </div>
  `;
}

async function adminAddEdition(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('add_edition', {
    game_id: Number(fd.get('game_id')),
    platform_id: Number(fd.get('platform_id')),
    media_type: fd.get('media_type'),
    sku: fd.get('sku'),
    price: Number(fd.get('price')),
    stock: Number(fd.get('stock'))
  });
  render();
  return res;
}

async function adminEditEdition(editionId, field, inputEl) {
  const res = await callApi('edit_edition', {
    edition_id: Number(editionId),
    field,
    value: Number(inputEl.value)
  });
  const ed = getEdition(editionId);
  if (ed && field === 'stock' && (state.cart[editionId] || 0) > ed.stock) {
    if (ed.stock <= 0) delete state.cart[editionId];
    else state.cart[editionId] = ed.stock;
  }
  render();
  return res;
}

async function adminDeleteEdition(editionId) {
  const res = await callApi('delete_edition', { edition_id: Number(editionId) });
  if (res && res.ok) delete state.cart[editionId];
  render();
  return res;
}

function renderAdminGames() {
  const editGame = state.editGameId ? getGame(state.editGameId) : null;
  if (state.editGameId && !editGame) state.editGameId = null;
  const editGenreIds = new Set(editGame ? getGameGenres(editGame.game_id).map(g => g.genre_id) : []);

  return `
    <form class="panel-box" id="form-add-game" onsubmit="adminAddGame(event)">
      <h3>${editGame ? `Ubah Judul Game (#${editGame.game_id})` : 'Tambah Judul Game Baru'}</h3>
      <div class="form-grid">
        <div class="field"><label>Judul Game</label><input name="title" maxlength="150" value="${editGame ? esc(editGame.title) : ''}" required></div>
        <div class="field">
          <label>Penerbit</label>
          <select name="publisher_id" required>
            ${db.publishers.map(p => `<option value="${p.publisher_id}" ${editGame && Number(editGame.publisher_id) === Number(p.publisher_id) ? 'selected' : ''}>${esc(p.publisher_name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label>Tanggal Rilis</label><input type="date" name="release_date" value="${editGame ? esc(editGame.release_date) : '2026-02-20'}" required></div>
        <div class="field">
          <label>Rating Usia (ESRB)</label>
          <select name="age_rating" required>
            ${AGE_RATINGS.map(r => `<option value="${r}" ${editGame && editGame.age_rating === r ? 'selected' : ''}>${r}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label>Kategori Genre</label>
        <div class="check-group">
          ${db.genres.map(g => `<label><input type="checkbox" name="genre_ids" value="${g.genre_id}" ${editGenreIds.has(g.genre_id) ? 'checked' : ''}> ${esc(g.genre_name)}</label>`).join('')}
        </div>
      </div>
      <div class="field">
        <label>Sinopsis (Opsional)</label>
        <textarea name="description">${editGame && editGame.description ? esc(editGame.description) : ''}</textarea>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button type="submit" class="buy btn-sm">${editGame ? 'Simpan Perubahan Game' : '+ Simpan Judul Game'}</button>
        ${editGame ? `<button type="button" class="btn-sm" onclick="state.editGameId=null;render()">Batal</button>` : ''}
      </div>
    </form>

    <div class="table-wrap">
      <table>
        <tr><th>ID</th><th>Judul Game</th><th>Penerbit</th><th>Rilis</th><th>ESRB</th><th>Genre</th><th></th></tr>
        ${db.games.map(g => {
          const pub = getPublisher(g.publisher_id);
          const gGenres = getGameGenres(g.game_id);
          return `
            <tr data-game-row="${g.game_id}">
              <td>#${g.game_id}</td>
              <td><strong>${esc(g.title)}</strong><br><small>${esc(g.description || '-')}</small></td>
              <td>${esc(pub ? pub.publisher_name : '-')}</td>
              <td>${esc(g.release_date)}</td>
              <td><span class="badge">${esc(g.age_rating)}</span></td>
              <td>${esc(gGenres.map(x => x.genre_name).join(', ') || '-')}</td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:nowrap">
                  <button class="btn-sm" data-edit-game="${g.game_id}" onclick="startEditGame(${g.game_id})">Edit</button>
                  <button class="btn-sm btn-danger" data-del-game="${g.game_id}" onclick="adminDeleteGame(${g.game_id})">Hapus</button>
                </div>
              </td>
            </tr>
          `;
        }).join('')}
      </table>
    </div>
  `;
}

function startEditGame(gameId) {
  state.editGameId = Number(gameId);
  render();
  const f = document.getElementById('form-add-game');
  if (f) f.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
}

async function adminAddGame(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const payload = {
    publisher_id: Number(fd.get('publisher_id')),
    title: fd.get('title'),
    release_date: fd.get('release_date'),
    age_rating: fd.get('age_rating'),
    description: fd.get('description') || '',
    genre_ids: fd.getAll('genre_ids').map(Number)
  };
  let res;
  if (state.editGameId) {
    payload.game_id = Number(state.editGameId);
    res = await callApi('update_game', payload);
    if (res && res.ok) state.editGameId = null;
  } else {
    res = await callApi('add_game', payload);
  }
  render();
  return res;
}

async function adminDeleteGame(gameId) {
  const res = await callApi('delete_game', { game_id: Number(gameId) });
  if (res && res.ok && state.editGameId === Number(gameId)) state.editGameId = null;
  render();
  return res;
}

function renderAdminMasters() {
  const editPub = state.editPublisherId ? getPublisher(state.editPublisherId) : null;
  if (state.editPublisherId && !editPub) state.editPublisherId = null;
  const editGen = state.editGenreId ? getGenre(state.editGenreId) : null;
  if (state.editGenreId && !editGen) state.editGenreId = null;
  const editPlat = state.editPlatformId ? getPlatform(state.editPlatformId) : null;
  if (state.editPlatformId && !editPlat) state.editPlatformId = null;

  return `
    <div class="two-col">
      <div>
        <form class="panel-box" id="form-add-publisher" onsubmit="adminAddPublisher(event)">
          <h3>${editPub ? `Ubah Penerbit (#${editPub.publisher_id})` : 'Penerbit (Publishers)'}</h3>
          <div class="form-grid">
            <div class="field"><label>Nama Penerbit</label><input name="publisher_name" value="${editPub ? esc(editPub.publisher_name) : ''}" required></div>
            <div class="field"><label>Negara</label><input name="country" value="${editPub ? esc(editPub.country) : ''}" required></div>
            <div class="field"><label>Situs Resmi (Opsional)</label><input name="website" value="${editPub && editPub.website ? esc(editPub.website) : ''}" placeholder="https://..."></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="submit" class="btn-sm buy">${editPub ? 'Simpan Perubahan' : '+ Tambah Penerbit'}</button>
            ${editPub ? `<button type="button" class="btn-sm" onclick="state.editPublisherId=null;render()">Batal</button>` : ''}
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <tr><th>ID</th><th>Penerbit</th><th>Negara</th><th>Website</th><th></th></tr>
            ${db.publishers.map(p => `
              <tr>
                <td>#${p.publisher_id}</td>
                <td>${esc(p.publisher_name)}</td>
                <td>${esc(p.country)}</td>
                <td><small>${esc(p.website || '-')}</small></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:nowrap">
                    <button class="btn-sm" data-edit-pub="${p.publisher_id}" onclick="startEditPublisher(${p.publisher_id})">Edit</button>
                    <button class="btn-sm btn-danger" data-del-pub="${p.publisher_id}" onclick="adminDeletePublisher(${p.publisher_id})">Hapus</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </table>
        </div>
      </div>

      <div>
        <form class="panel-box" id="form-add-genre" onsubmit="adminAddGenre(event)">
          <h3>${editGen ? `Ubah Genre (#${editGen.genre_id})` : 'Genre Game'}</h3>
          <div class="form-grid">
            <div class="field"><label>Nama Genre</label><input name="genre_name" value="${editGen ? esc(editGen.genre_name) : ''}" required></div>
            <div class="field"><label>Deskripsi (Opsional)</label><input name="description" value="${editGen && editGen.description ? esc(editGen.description) : ''}"></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="submit" class="btn-sm buy">${editGen ? 'Simpan Perubahan' : '+ Tambah Genre'}</button>
            ${editGen ? `<button type="button" class="btn-sm" onclick="state.editGenreId=null;render()">Batal</button>` : ''}
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <tr><th>ID</th><th>Genre</th><th>Deskripsi</th><th></th></tr>
            ${db.genres.map(g => `
              <tr>
                <td>#${g.genre_id}</td>
                <td>${esc(g.genre_name)}</td>
                <td><small>${esc(g.description || '-')}</small></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:nowrap">
                    <button class="btn-sm" data-edit-genre="${g.genre_id}" onclick="startEditGenre(${g.genre_id})">Edit</button>
                    <button class="btn-sm btn-danger" data-del-genre="${g.genre_id}" onclick="adminDeleteGenre(${g.genre_id})">Hapus</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </table>
        </div>

        <form class="panel-box" id="form-add-platform" onsubmit="adminAddPlatform(event)">
          <h3>${editPlat ? `Ubah Platform (#${editPlat.platform_id})` : 'Platform / Konsol'}</h3>
          <div class="form-grid">
            <div class="field"><label>Nama Platform</label><input name="platform_name" value="${editPlat ? esc(editPlat.platform_name) : ''}" required></div>
            <div class="field"><label>Produsen</label><input name="manufacturer" value="${editPlat ? esc(editPlat.manufacturer) : ''}" required></div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="submit" class="btn-sm buy">${editPlat ? 'Simpan Perubahan' : '+ Tambah Platform'}</button>
            ${editPlat ? `<button type="button" class="btn-sm" onclick="state.editPlatformId=null;render()">Batal</button>` : ''}
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <tr><th>ID</th><th>Platform</th><th>Produsen</th><th></th></tr>
            ${db.platforms.map(pl => `
              <tr>
                <td>#${pl.platform_id}</td>
                <td>${esc(pl.platform_name)}</td>
                <td>${esc(pl.manufacturer)}</td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:nowrap">
                    <button class="btn-sm" data-edit-plat="${pl.platform_id}" onclick="startEditPlatform(${pl.platform_id})">Edit</button>
                    <button class="btn-sm btn-danger" data-del-plat="${pl.platform_id}" onclick="adminDeletePlatform(${pl.platform_id})">Hapus</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </table>
        </div>
      </div>
    </div>
  `;
}

function startEditPublisher(id) {
  state.editPublisherId = Number(id);
  render();
  const f = document.getElementById('form-add-publisher');
  if (f) f.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
}

function startEditGenre(id) {
  state.editGenreId = Number(id);
  render();
  const f = document.getElementById('form-add-genre');
  if (f) f.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
}

function startEditPlatform(id) {
  state.editPlatformId = Number(id);
  render();
  const f = document.getElementById('form-add-platform');
  if (f) f.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
}

async function adminAddPublisher(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const payload = {
    publisher_name: fd.get('publisher_name'),
    country: fd.get('country'),
    website: fd.get('website') || ''
  };
  let res;
  if (state.editPublisherId) {
    payload.publisher_id = Number(state.editPublisherId);
    res = await callApi('update_publisher', payload);
    if (res && res.ok) state.editPublisherId = null;
  } else {
    res = await callApi('add_publisher', payload);
  }
  render();
  return res;
}

async function adminDeletePublisher(id) {
  const res = await callApi('delete_publisher', { publisher_id: Number(id) });
  if (res && res.ok && state.editPublisherId === Number(id)) state.editPublisherId = null;
  render();
  return res;
}

async function adminAddGenre(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const payload = {
    genre_name: fd.get('genre_name'),
    description: fd.get('description') || ''
  };
  let res;
  if (state.editGenreId) {
    payload.genre_id = Number(state.editGenreId);
    res = await callApi('update_genre', payload);
    if (res && res.ok) state.editGenreId = null;
  } else {
    res = await callApi('add_genre', payload);
  }
  render();
  return res;
}

async function adminDeleteGenre(id) {
  const res = await callApi('delete_genre', { genre_id: Number(id) });
  if (res && res.ok && state.editGenreId === Number(id)) state.editGenreId = null;
  render();
  return res;
}

async function adminAddPlatform(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const payload = {
    platform_name: fd.get('platform_name'),
    manufacturer: fd.get('manufacturer')
  };
  let res;
  if (state.editPlatformId) {
    payload.platform_id = Number(state.editPlatformId);
    res = await callApi('update_platform', payload);
    if (res && res.ok) state.editPlatformId = null;
  } else {
    res = await callApi('add_platform', payload);
  }
  render();
  return res;
}

async function adminDeletePlatform(id) {
  const res = await callApi('delete_platform', { platform_id: Number(id) });
  if (res && res.ok && state.editPlatformId === Number(id)) state.editPlatformId = null;
  render();
  return res;
}

function renderAdminUsers() {
  const currentAdmin = getAdmin(state.activeAdminId);
  const isSuperAdmin = currentAdmin && currentAdmin.role === 'SUPER_ADMIN';

  return `
    <div class="two-col">
      <div>
        <h4>Daftar Pelanggan (${db.customers.length})</h4>
        <div class="table-wrap">
          <table>
            <tr><th>ID</th><th>Pelanggan</th><th>Kota &amp; Telepon</th><th>Pesanan</th><th></th></tr>
            ${db.customers.map(c => {
              const orderCnt = db.orders.filter(o => o.customer_id === c.customer_id).length;
              return `
                <tr>
                  <td>#${c.customer_id}</td>
                  <td><strong>${esc(c.full_name)}</strong><br><small>${esc(c.email)}</small></td>
                  <td>${esc(c.city)}<br><small>${esc(c.phone)}</small></td>
                  <td>${orderCnt}</td>
                  <td><button class="btn-sm btn-danger" data-del-cust="${c.customer_id}" onclick="adminDeleteCustomer(${c.customer_id})">Hapus</button></td>
                </tr>
              `;
            }).join('')}
          </table>
        </div>

        <h4>Moderasi Ulasan (${db.reviews.length})</h4>
        <div class="table-wrap">
          <table>
            <tr><th>ID</th><th>Pelanggan</th><th>Game</th><th>Rating</th><th>Komentar</th><th></th></tr>
            ${db.reviews.map(r => {
              const c = getCustomer(r.customer_id);
              const g = getGame(r.game_id);
              return `
                <tr>
                  <td>#${r.review_id}</td>
                  <td>${esc(c ? c.full_name : '-')}</td>
                  <td>${esc(g ? g.title : '-')}</td>
                  <td><span class="stars">${ICO.star}</span> ${r.rating}</td>
                  <td><small>${esc(r.comment || '-')}</small></td>
                  <td><button class="btn-sm btn-danger" data-del-rev="${r.review_id}" onclick="adminDeleteReview(${r.review_id})">Hapus</button></td>
                </tr>
              `;
            }).join('')}
          </table>
        </div>
      </div>

      <div>
        <div class="panel-box">
          <h3>Staf Pengelola Toko</h3>
          ${isSuperAdmin ? `
            <form id="form-add-staff" onsubmit="adminAddStaff(event)" style="margin-bottom:16px">
              <div class="form-grid">
                <div class="field"><label>Nama Staf</label><input name="full_name" required></div>
                <div class="field"><label>Email Kerja</label><input type="email" name="email" required></div>
                <div class="field"><label>Password</label><input name="password_hash" value="hash_staff" required></div>
                <div class="field">
                  <label>Hak Akses</label>
                  <select name="role" required>
                    ${ADMIN_ROLES.map(r => `<option value="${r}">${r}</option>`).join('')}
                  </select>
                </div>
              </div>
              <button type="submit" class="btn-sm buy">+ Tambah Staf</button>
            </form>
          ` : `<div class="panel-inset"><small>Penambahan atau penghapusan akun staf hanya dapat dilakukan oleh <strong>SUPER_ADMIN</strong>.</small></div>`}

          <div class="table-wrap" style="margin-bottom:0">
            <table>
              <tr><th>ID</th><th>Nama &amp; Email</th><th>Role</th><th></th></tr>
              ${db.admins.map(a => `
                <tr>
                  <td>#${a.admin_id}</td>
                  <td><strong>${esc(a.full_name)}</strong><br><small>${esc(a.email)}</small></td>
                  <td>
                    ${isSuperAdmin ? `
                      <select data-staff-role="${a.admin_id}" onchange="adminUpdateStaffRole(${a.admin_id}, this.value)">
                        ${ADMIN_ROLES.map(r => `<option value="${r}" ${a.role === r ? 'selected' : ''}>${r}</option>`).join('')}
                      </select>
                    ` : `<span class="badge">${esc(a.role)}</span>`}
                  </td>
                  <td>
                    ${isSuperAdmin && db.admins.length > 1 ? `<button class="btn-sm btn-danger" data-del-staff="${a.admin_id}" onclick="adminDeleteStaff(${a.admin_id})">Hapus</button>` : ''}
                  </td>
                </tr>
              `).join('')}
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function adminDeleteCustomer(customerId) {
  const res = await callApi('delete_customer', { customer_id: Number(customerId) });
  if (state.activeCustomerId === Number(customerId) && db.customers.length) {
    state.activeCustomerId = db.customers[0].customer_id;
  }
  render();
  return res;
}

async function adminDeleteReview(reviewId) {
  const res = await callApi('delete_review', { review_id: Number(reviewId) });
  render();
  return res;
}

async function adminAddStaff(ev) {
  ev.preventDefault();
  const fd = new FormData(ev.target);
  const res = await callApi('add_staff', {
    full_name: fd.get('full_name'),
    email: fd.get('email'),
    password_hash: fd.get('password_hash'),
    role: fd.get('role')
  });
  render();
  return res;
}

async function adminUpdateStaffRole(adminId, role) {
  const res = await callApi('update_staff_role', { admin_id: Number(adminId), role });
  render();
  return res;
}

async function adminDeleteStaff(adminId) {
  const id = Number(adminId);
  const res = await callApi('delete_staff', { admin_id: id });
  if (state.activeAdminId === id && db.admins.length) {
    state.activeAdminId = db.admins[0].admin_id;
  }
  render();
  return res;
}

function renderAdminReports() {
  const validOrders = db.orders.filter(o => o.order_status !== 'CANCELLED');
  const validOrderIds = new Set(validOrders.map(o => o.order_id));
  const validItems = db.order_items.filter(oi => validOrderIds.has(oi.order_id));

  const totalOmzetItem = validItems.reduce((s, oi) => s + oi.quantity * oi.unit_price, 0);
  const totalOngkir = validOrders.reduce((s, o) => s + o.shipping_cost, 0);
  const totalUnit = validItems.reduce((s, oi) => s + oi.quantity, 0);

  const byPlatform = db.platforms.map(pl => {
    let units = 0, rev = 0;
    validItems.forEach(oi => {
      const ed = getEdition(oi.edition_id);
      if (ed && ed.platform_id === pl.platform_id) {
        units += oi.quantity;
        rev += oi.quantity * oi.unit_price;
      }
    });
    return { name: pl.platform_name, units, rev };
  });

  const byMedia = MEDIA_TYPES.map(m => {
    let units = 0, rev = 0;
    validItems.forEach(oi => {
      const ed = getEdition(oi.edition_id);
      if (ed && ed.media_type === m) {
        units += oi.quantity;
        rev += oi.quantity * oi.unit_price;
      }
    });
    return { media: m, units, rev };
  });

  const byGame = db.games.map(g => {
    const pub = getPublisher(g.publisher_id);
    let units = 0, rev = 0;
    validItems.forEach(oi => {
      const ed = getEdition(oi.edition_id);
      if (ed && ed.game_id === g.game_id) {
        units += oi.quantity;
        rev += oi.quantity * oi.unit_price;
      }
    });
    const r = getGameRatingStats(g.game_id);
    return { title: g.title, publisher: pub ? pub.publisher_name : '-', units, rev, avg: r.avg, reviews: r.count };
  }).sort((a, b) => b.rev - a.rev);

  const byCustomer = db.customers.map(c => {
    const ords = validOrders.filter(o => o.customer_id === c.customer_id);
    const spent = ords.reduce((s, o) => s + getOrderSubtotal(o.order_id) + o.shipping_cost, 0);
    return { name: c.full_name, city: c.city, count: ords.length, spent };
  }).sort((a, b) => b.spent - a.spent);

  const byAdmin = db.admins.map(a => ({
    name: a.full_name,
    role: a.role,
    processed: db.orders.filter(o => o.admin_id === a.admin_id).length
  }));

  const monthMap = new Map();
  validOrders.forEach(o => {
    const ym = String(o.order_date || '').slice(0, 7) || '-';
    const cur = monthMap.get(ym) || { month: ym, orders: 0, rev: 0 };
    cur.orders += 1;
    cur.rev += getOrderSubtotal(o.order_id) + o.shipping_cost;
    monthMap.set(ym, cur);
  });
  const byMonth = Array.from(monthMap.values()).sort((a, b) => b.month.localeCompare(a.month));

  const cityMap = new Map();
  validOrders.forEach(o => {
    const cust = getCustomer(o.customer_id);
    const city = cust ? cust.city : '-';
    const cur = cityMap.get(city) || { city, orders: 0, rev: 0 };
    cur.orders += 1;
    cur.rev += getOrderSubtotal(o.order_id) + o.shipping_cost;
    cityMap.set(city, cur);
  });
  const byCity = Array.from(cityMap.values()).sort((a, b) => b.rev - a.rev);

  const byPublisher = db.publishers.map(p => {
    let units = 0, rev = 0;
    validItems.forEach(oi => {
      const ed = getEdition(oi.edition_id);
      const gm = ed ? getGame(ed.game_id) : null;
      if (gm && gm.publisher_id === p.publisher_id) {
        units += oi.quantity;
        rev += oi.quantity * oi.unit_price;
      }
    });
    return { name: p.publisher_name, country: p.country, units, rev };
  }).sort((a, b) => b.rev - a.rev);

  const byGenre = db.genres.map(gr => {
    let units = 0, rev = 0;
    validItems.forEach(oi => {
      const ed = getEdition(oi.edition_id);
      const gg = ed && db.game_genres.some(x => x.game_id === ed.game_id && x.genre_id === gr.genre_id);
      if (gg) {
        units += oi.quantity;
        rev += oi.quantity * oi.unit_price;
      }
    });
    return { name: gr.genre_name, units, rev };
  }).sort((a, b) => b.rev - a.rev);

  const lowStock = db.game_editions.map(getEnrichedEdition).filter(e => e.stock <= 10).sort((a, b) => a.stock - b.stock);

  const pct = (v, max) => (max > 0 ? Math.max(0, Math.min(100, (v / max) * 100)) : 0).toFixed(1);
  const maxGameRev = Math.max(0, ...byGame.map(g => g.rev));
  const maxPlatRev = Math.max(0, ...byPlatform.map(p => p.rev), ...byMedia.map(m => m.rev));
  const maxSpent = Math.max(0, ...byCustomer.map(c => c.spent));
  const maxMonthRev = Math.max(0, ...byMonth.map(m => m.rev));
  const maxCityRev = Math.max(0, ...byCity.map(c => c.rev));
  const maxPubRev = Math.max(0, ...byPublisher.map(p => p.rev));
  const maxGenreRev = Math.max(0, ...byGenre.map(g => g.rev));

  return `
    <div class="stat-cards">
      <div class="stat-card"><small>Total Pendapatan Aktif</small><strong>${rp(totalOmzetItem + totalOngkir)}</strong></div>
      <div class="stat-card"><small>Unit Produk Terjual</small><strong>${totalUnit} Unit</strong></div>
      <div class="stat-card"><small>Transaksi Aktif / Selesai</small><strong>${validOrders.length} Pesanan</strong></div>
      <div class="stat-card"><small>Stok Menipis (&lt;= 10)</small><strong>${lowStock.length} Varian</strong></div>
    </div>

    <div class="two-col">
      <div>
        <h4>Penjualan &amp; Rating per Judul Game</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Judul Game</th><th>Penerbit</th><th>Terjual</th><th>Omzet</th><th>Rating</th></tr>
            ${byGame.map(g => `
              <tr>
                <td><strong>${esc(g.title)}</strong></td>
                <td>${esc(g.publisher)}</td>
                <td>${g.units}</td>
                <td>${rp(g.rev)}<div class="bar"><i style="--w:${pct(g.rev, maxGameRev)}%"></i></div></td>
                <td>${g.avg !== null ? `<span class="stars">${ICO.star}</span> ${g.avg.toFixed(2)} (${g.reviews})` : '-'}</td>
              </tr>
            `).join('')}
          </table>
        </div>

        <h4>Pendapatan per Bulan &amp; Kota Pelanggan</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Periode / Kota</th><th>Pesanan</th><th>Pendapatan</th></tr>
            ${byMonth.map(m => `<tr><td><strong>Bulan ${esc(m.month)}</strong></td><td>${m.orders}</td><td>${rp(m.rev)}<div class="bar"><i style="--w:${pct(m.rev, maxMonthRev)}%"></i></div></td></tr>`).join('')}
            ${byCity.map(c => `<tr><td>Kota ${esc(c.city)}</td><td>${c.orders}</td><td>${rp(c.rev)}<div class="bar"><i style="--w:${pct(c.rev, maxCityRev)}%"></i></div></td></tr>`).join('')}
          </table>
        </div>

        <h4>Pelanggan dengan Belanja Tertinggi</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Pelanggan</th><th>Kota</th><th>Pesanan</th><th>Total Belanja</th></tr>
            ${byCustomer.map(c => `
              <tr>
                <td>${esc(c.name)}</td>
                <td>${esc(c.city)}</td>
                <td>${c.count}</td>
                <td><strong>${rp(c.spent)}</strong><div class="bar"><i style="--w:${pct(c.spent, maxSpent)}%"></i></div></td>
              </tr>
            `).join('')}
          </table>
        </div>
      </div>

      <div>
        <h4>Penjualan per Platform &amp; Format Media</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Kategori</th><th>Unit</th><th>Omzet</th></tr>
            ${byPlatform.map(p => `<tr><td><strong>${esc(p.name)}</strong></td><td>${p.units}</td><td>${rp(p.rev)}<div class="bar"><i style="--w:${pct(p.rev, maxPlatRev)}%"></i></div></td></tr>`).join('')}
            ${byMedia.map(m => `<tr><td><span class="badge">${esc(m.media)}</span></td><td>${m.units}</td><td>${rp(m.rev)}<div class="bar"><i style="--w:${pct(m.rev, maxPlatRev)}%"></i></div></td></tr>`).join('')}
          </table>
        </div>

        <h4>Penjualan per Penerbit &amp; Genre</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Penerbit / Genre</th><th>Unit</th><th>Omzet</th></tr>
            ${byPublisher.map(p => `<tr><td><strong>${esc(p.name)}</strong> <small>(${esc(p.country)})</small></td><td>${p.units}</td><td>${rp(p.rev)}<div class="bar"><i style="--w:${pct(p.rev, maxPubRev)}%"></i></div></td></tr>`).join('')}
            ${byGenre.map(g => `<tr><td><span class="badge">${esc(g.name)}</span></td><td>${g.units}</td><td>${rp(g.rev)}<div class="bar"><i style="--w:${pct(g.rev, maxGenreRev)}%"></i></div></td></tr>`).join('')}
          </table>
        </div>

        <h4>Peringatan Stok Menipis (&lt;= 10)</h4>
        <div class="table-wrap">
          <table>
            <tr><th>SKU</th><th>Judul Game</th><th>Platform</th><th>Stok</th></tr>
            ${lowStock.map(e => `
              <tr>
                <td><code>${esc(e.sku)}</code></td>
                <td>${esc(e.title)}</td>
                <td>${esc(e.platform_name)}</td>
                <td><strong style="color:${e.stock === 0 ? 'var(--err)' : 'var(--warn)'}">${e.stock}</strong></td>
              </tr>
            `).join('') || '<tr><td colspan="4">Seluruh stok berada di atas batas aman.</td></tr>'}
          </table>
        </div>

        <h4>Rekap Pemrosesan Pesanan per Staf</h4>
        <div class="table-wrap">
          <table>
            <tr><th>Staf</th><th>Role</th><th>Pesanan Diproses</th></tr>
            ${byAdmin.map(a => `<tr><td>${esc(a.name)}</td><td><span class="badge">${esc(a.role)}</span></td><td>${a.processed}</td></tr>`).join('')}
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderAdminSchemaInspector() {
  const tableNames = [
    'publishers', 'genres', 'platforms', 'games', 'game_genres', 'game_editions',
    'customers', 'admins', 'orders', 'order_items', 'payments', 'reviews'
  ];
  const rows = db[state.rawTableName] || [];
  const cols = rows.length ? Object.keys(rows[0]) : [];

  return `
    <div class="panel-box" id="schema-inspector-box">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
        <div>
          <h3 style="margin-bottom:2px">Database Explorer (Live MySQL)</h3>
          <small>Menampilkan isi langsung dari 12 tabel pada database <code>${esc(window.__DB_NAME__ || 'playdisc_store')}</code></small>
        </div>
        <select id="raw-table-select" class="auto-select" onchange="state.rawTableName=this.value;render()">
          ${tableNames.map((t, i) => `<option value="${t}" ${state.rawTableName === t ? 'selected' : ''}>${i + 1}. ${t} (${(db[t] || []).length} baris)</option>`).join('')}
        </select>
      </div>

      <div class="table-wrap" style="margin-bottom:0">
        <table>
          <tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>
          ${rows.map(r => `
            <tr>
              ${cols.map(c => `<td>${r[c] === null ? '<em>NULL</em>' : esc(r[c])}</td>`).join('')}
            </tr>
          `).join('') || '<tr><td>Tabel kosong.</td></tr>'}
        </table>
      </div>
    </div>
  `;
}

if ('IntersectionObserver' in window) {
  FX.io = new IntersectionObserver(entries => {
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) {
        entries[i].target.classList.add('in');
        FX.io.unobserve(entries[i].target);
      }
    }
  }, { rootMargin: '40px 0px 0px 0px', threshold: 0.01 });
}

function observeReveals(root, animate) {
  root.querySelectorAll('.reveal').forEach(el => {
    if (!animate || REDUCED || !FX.io) el.classList.add('in');
    else FX.io.observe(el);
  });
}

function afterRender(animate) {
  observeReveals(mainEl, animate);
  const av = document.getElementById('avatar');
  const c = getCustomer(state.activeCustomerId);
  if (av) {
    av.textContent = initials(c ? c.full_name : '?');
    av.title = c ? `Akun aktif: ${c.full_name}` : 'Akun Pelanggan';
  }
  clearTimeout(FX.toastTimer);
  if (state.flash) {
    const ref = state.flash;
    FX.toastTimer = setTimeout(() => {
      if (state.flash === ref) {
        state.flash = null;
        const el = mainEl.querySelector('.flash');
        if (el) el.remove();
      }
    }, 4800);
  }
  bindLobbyHover();
  const tileRow = document.getElementById('lobby-tiles');
  const activeTile = tileRow && tileRow.querySelector('.tile.active');
  if (tileRow && activeTile) {
    tileRow.scrollLeft = Math.max(0, activeTile.offsetLeft - tileRow.clientWidth / 2 + activeTile.clientWidth / 2);
  }
  onScrollFrame();
}

function setLobbyGame(id) {
  state.lobbyGameId = Number(id);
  FX.lobbyElapsed = 0;
  const lobby = document.getElementById('lobby');
  if (!lobby) return;
  lobby.querySelectorAll('.tile').forEach(t => t.classList.toggle('active', Number(t.dataset.gid) === state.lobbyGameId));
  lobby.querySelectorAll('.lobby-backdrop img').forEach(im => im.classList.toggle('on', Number(im.dataset.gid) === state.lobbyGameId));
  const info = document.getElementById('lobby-info');
  if (info) info.innerHTML = renderLobbyInfo(state.lobbyGameId);
  const row = document.getElementById('lobby-tiles');
  const tile = row && row.querySelector('.tile.active');
  if (row && tile) {
    row.style.setProperty('--lp', '0');
    row.scrollTo({ left: tile.offsetLeft - row.clientWidth / 2 + tile.clientWidth / 2, behavior: REDUCED ? 'auto' : 'smooth' });
  }
}

function lobbyStep(dir) {
  const ids = db.games.map(g => g.game_id);
  if (!ids.length) return;
  let i = ids.indexOf(state.lobbyGameId);
  i = (i + dir + ids.length) % ids.length;
  setLobbyGame(ids[i]);
}

function bindLobbyHover() {
  FX.lobbyHover = false;
  ['lobby-tiles', 'lobby-info'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('pointerenter', () => { FX.lobbyHover = true; }, { passive: true });
    el.addEventListener('pointerleave', () => { FX.lobbyHover = false; }, { passive: true });
  });
}

setInterval(() => {
  const lobby = document.getElementById('lobby');
  if (!lobby || REDUCED || FX.lobbyHover || document.hidden || SIM.open) return;
  const r = lobby.getBoundingClientRect();
  if (r.bottom < innerHeight * 0.35 || r.top > innerHeight * 0.65) return;
  FX.lobbyElapsed += 200;
  const row = document.getElementById('lobby-tiles');
  if (row) row.style.setProperty('--lp', Math.min(1, FX.lobbyElapsed / 7000).toFixed(3));
  if (FX.lobbyElapsed >= 7000) lobbyStep(1);
}, 200);

addEventListener('keydown', e => {
  if (state.page !== 'shop' || state.selectedGameId) return;
  const tag = (document.activeElement && document.activeElement.tagName) || '';
  if (/INPUT|SELECT|TEXTAREA/.test(tag)) return;
  if (e.key === 'ArrowRight') lobbyStep(1);
  else if (e.key === 'ArrowLeft') lobbyStep(-1);
});

const headerEl = document.getElementById('site-header');
const progEl = document.getElementById('scroll-progress');
let scrollQueued = false;
let scrollNorm = 0;

function onScrollFrame() {
  scrollQueued = false;
  const y = window.scrollY;
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  scrollNorm = Math.min(1, Math.max(0, y / max));
  progEl.style.transform = `scaleX(${scrollNorm.toFixed(4)})`;
  headerEl.classList.toggle('scrolled', y > 24);
  const lobby = document.getElementById('lobby');
  if (lobby && y < innerHeight * 1.2) {
    lobby.style.setProperty('--hero-shift', `${(y * 0.16).toFixed(1)}px`);
  }
  if (SIM.activeEl) positionSimTag(SIM.activeEl, SIM.activeLabel);
}

addEventListener('scroll', () => {
  if (!scrollQueued) {
    scrollQueued = true;
    requestAnimationFrame(onScrollFrame);
  }
}, { passive: true, capture: true });

let hoverCard = null, tiltQueued = false, ptrX = 0, ptrY = 0, camNX = 0, camNY = 0;
if (FINE && !REDUCED) {
  addEventListener('pointermove', e => {
    ptrX = e.clientX;
    ptrY = e.clientY;
    camNX = (ptrX / innerWidth - 0.5) * 2;
    camNY = (ptrY / innerHeight - 0.5) * 2;
    if (!tiltQueued) {
      tiltQueued = true;
      requestAnimationFrame(() => {
        tiltQueued = false;
        const caseRig = document.getElementById('lobby-case-rig');
        if (caseRig && window.scrollY < innerHeight) {
          caseRig.style.setProperty('--case-ry', `${(-20 + camNX * 8).toFixed(2)}deg`);
          caseRig.style.setProperty('--case-rx', `${(6 - camNY * 5).toFixed(2)}deg`);
        }
        const target = document.elementFromPoint(ptrX, ptrY);
        const card = target && target.closest ? target.closest('.tilt') : null;
        if (hoverCard && hoverCard !== card) {
          hoverCard.classList.remove('tilting');
          hoverCard.style.removeProperty('--rx');
          hoverCard.style.removeProperty('--ry');
        }
        hoverCard = card;
        if (card) {
          const r = card.getBoundingClientRect();
          const px = (ptrX - r.left) / r.width;
          const py = (ptrY - r.top) / r.height;
          card.classList.add('tilting');
          card.style.setProperty('--ry', `${((px - 0.5) * 9).toFixed(2)}deg`);
          card.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
          card.style.setProperty('--mx', `${(px * 100).toFixed(0)}%`);
          card.style.setProperty('--my', `${(py * 100).toFixed(0)}%`);
        }
      });
    }
  }, { passive: true });
}

(function initScene3D() {
  const canvas = document.getElementById('bg');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });

  if (!gl) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let w = 0, h = 0;
    const pts = Array.from({ length: 85 }, () => ({
      x: Math.random(), y: Math.random(), z: 0.3 + Math.random() * 0.7, r: 1 + Math.random() * 2
    }));
    const resize2d = () => { w = canvas.width = innerWidth; h = canvas.height = innerHeight; };
    resize2d();
    addEventListener('resize', resize2d);
    (function draw2d(t) {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          const y = ((p.y - scrollNorm * 0.35 * p.z - t * 0.000015 * p.z) % 1 + 1) % 1;
          ctx.beginPath();
          ctx.arc(p.x * w, y * h, p.r, 0, 6.283);
          ctx.fill();
        }
      }
      if (!REDUCED) requestAnimationFrame(draw2d);
    })(0);
    return;
  }

  const vsSrc = `
    attribute vec3 aPos;
    attribute vec2 aSeed;
    uniform float uTime;
    uniform float uScroll;
    uniform vec2 uMouse;
    uniform vec2 uRes;
    uniform float uDpr;
    uniform float uWarp;
    uniform float uWarpDir;
    varying float vAlpha;
    varying float vTint;

    void main() {
      vec3 p = aPos;
      float angle = uTime * (0.04 + aSeed.x * 0.03) + uScroll * 1.35 + uWarp * uWarpDir * 0.42;
      float c = cos(angle), s = sin(angle);
      vec3 rot = vec3(p.x * c - p.z * s, p.y, p.x * s + p.z * c);
      rot.y += sin(uTime * 0.45 + aSeed.y * 6.2831) * 0.14 + (uScroll - 0.5) * 0.9;
      rot.x += uMouse.x * 0.22 - uWarp * uWarpDir * 0.28;
      rot.y += -uMouse.y * 0.16;

      float z = mod(rot.z + 3.6 - uWarp * 1.55, 5.8) + 0.45;
      float aspect = uRes.x / max(1.0, uRes.y);
      gl_Position = vec4((rot.x / aspect) * 1.45, rot.y * 1.45, 0.0, z);

      float depthScale = clamp(3.2 / max(0.4, z), 0.0, 2.4);
      gl_PointSize = (2.2 + aSeed.x * 5.2 + uWarp * 2.4) * depthScale * uDpr;
      float twinkle = 0.68 + 0.32 * sin(uTime * 1.6 + aSeed.y * 12.0);
      vAlpha = clamp((1.0 - smoothstep(1.2, 6.2, z)) * (0.62 + uWarp * 0.28) * twinkle, 0.0, 0.88);
      vTint = aSeed.x;
    }
  `;

  const fsSrc = `
    precision mediump float;
    varying float vAlpha;
    varying float vTint;
    void main() {
      vec2 uv = gl_PointCoord - 0.5;
      float d = length(uv) * 2.0;
      if (d > 1.0) discard;
      float core = pow(1.0 - d, 2.4);
      vec3 ice = vec3(0.86, 0.93, 1.0);
      vec3 sapphire = vec3(0.32, 0.64, 0.98);
      vec3 warm = vec3(0.96, 0.84, 0.62);
      vec3 col = mix(sapphire, ice, smoothstep(0.15, 0.8, vTint));
      col = mix(col, warm, step(0.92, vTint) * 0.55);
      gl_FragColor = vec4(col * core, vAlpha * core);
    }
  `;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return sh;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const isMobile = innerWidth < 768;
  const count = isMobile ? 220 : 420;
  const data = new Float32Array(count * 5);
  for (let i = 0; i < count; i++) {
    const o = i * 5;
    if (i < count * 0.55) {
      const a = (i / (count * 0.55)) * Math.PI * 2 * 2 + Math.random() * 0.25;
      const r = 1.05 + Math.random() * 1.45;
      data[o] = Math.cos(a) * r;
      data[o + 1] = (Math.random() - 0.5) * 0.42;
      data[o + 2] = Math.sin(a) * r;
    } else {
      data[o] = (Math.random() - 0.5) * 5.2;
      data[o + 1] = (Math.random() - 0.5) * 3.4;
      data[o + 2] = (Math.random() - 0.5) * 4.4;
    }
    data[o + 3] = Math.random();
    data[o + 4] = Math.random();
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const aPos = gl.getAttribLocation(prog, 'aPos');
  const aSeed = gl.getAttribLocation(prog, 'aSeed');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 20, 0);
  gl.enableVertexAttribArray(aSeed);
  gl.vertexAttribPointer(aSeed, 2, gl.FLOAT, false, 20, 12);

  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uScroll = gl.getUniformLocation(prog, 'uScroll');
  const uMouse = gl.getUniformLocation(prog, 'uMouse');
  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uDpr = gl.getUniformLocation(prog, 'uDpr');
  const uWarp = gl.getUniformLocation(prog, 'uWarp');
  const uWarpDir = gl.getUniformLocation(prog, 'uWarpDir');

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

  let dpr = 1, smScroll = 0, smX = 0, smY = 0, smWarp = 0;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uDpr, dpr);
  }
  resize();
  addEventListener('resize', resize);

  function renderGL(now) {
    if (!document.hidden) {
      smScroll += (scrollNorm - smScroll) * 0.06;
      smX += (camNX - smX) * 0.05;
      smY += (camNY - smY) * 0.05;
      FX.warpBoost *= 0.90;
      if (FX.warpBoost < 0.002) FX.warpBoost = 0;
      smWarp += (FX.warpBoost - smWarp) * 0.18;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, now * 0.001);
      gl.uniform1f(uScroll, smScroll);
      gl.uniform2f(uMouse, smX, smY);
      gl.uniform1f(uWarp, smWarp);
      gl.uniform1f(uWarpDir, FX.warpDir || 1);
      gl.drawArrays(gl.POINTS, 0, count);
    }
    if (!REDUCED) requestAnimationFrame(renderGL);
  }
  requestAnimationFrame(renderGL);
})();

const SIM = {
  open: false,
  stepIdx: 0,
  activeEl: null,
  activeLabel: '',
  completedAll: false,
  transitioning: false,
  sqlOpen: innerWidth > 780,
  minimized: false,
  history: [],
  histCursor: -1
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function captureSimSnapshot(stepIdx) {
  return {
    db: cloneData(db),
    stepIdx: Number(stepIdx),
    activeCustomerId: state.activeCustomerId,
    activeAdminId: state.activeAdminId,
    cart: cloneData(state.cart)
  };
}

function pushSimSnapshot(stepIdx) {
  const snap = captureSimSnapshot(stepIdx);
  if (SIM.histCursor < SIM.history.length - 1) {
    SIM.history = SIM.history.slice(0, SIM.histCursor + 1);
  }
  SIM.history.push(snap);
  SIM.histCursor = SIM.history.length - 1;
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  const uBtn = document.getElementById('sim-undo-btn');
  const rBtn = document.getElementById('sim-redo-btn');
  const pBtn = document.getElementById('sim-prev-btn');
  const nBtn = document.getElementById('sim-next-btn');
  const fBtn = document.getElementById('sim-fill-btn');

  if (uBtn) {
    uBtn.disabled = SIM.histCursor <= 0 || SIM.transitioning;
    uBtn.innerHTML = `${ICO.undo}<span>${SIM.histCursor > 0 ? `Undo (${SIM.histCursor})` : 'Undo'}</span>`;
  }
  if (rBtn) {
    const redoCnt = Math.max(0, SIM.history.length - 1 - SIM.histCursor);
    rBtn.disabled = redoCnt <= 0 || SIM.transitioning;
    rBtn.innerHTML = `${ICO.redo}<span>${redoCnt > 0 ? `Redo (${redoCnt})` : 'Redo'}</span>`;
  }
  if (pBtn) pBtn.disabled = SIM.stepIdx <= 0 || SIM.transitioning;
  if (nBtn) nBtn.disabled = SIM.completedAll || SIM.stepIdx >= SIM_STEPS.length - 1 || SIM.transitioning;
  if (fBtn) {
    const step = SIM_STEPS[SIM.stepIdx];
    fBtn.style.display = (!SIM.completedAll && step && typeof step.fillExample === 'function') ? 'inline-flex' : 'none';
  }
}

function clearSimHighlight() {
  document.querySelectorAll('.sim-highlight').forEach(el => el.classList.remove('sim-highlight'));
  SIM.activeEl = null;
  const tag = document.getElementById('sim-tag');
  const spot = document.getElementById('sim-spotlight');
  if (tag) tag.classList.remove('show', 'below');
  if (spot) spot.classList.remove('show');
}

function getSimSafeBounds(targetRect) {
  const hdr = document.getElementById('site-header');
  const nav = document.getElementById('main-nav');
  const panel = document.getElementById('sim-panel');

  const safeTop = (hdr ? hdr.getBoundingClientRect().bottom : 58) + 6;
  let safeBot = innerHeight - 8;

  if (innerWidth <= 780 && nav) {
    safeBot = Math.min(safeBot, nav.getBoundingClientRect().top - 6);
  }
  if (panel && panel.classList.contains('open')) {
    const pr = panel.getBoundingClientRect();
    const hOverlap = !targetRect || (Math.min(targetRect.right, pr.right) - Math.max(targetRect.left, pr.left) > 20);
    if (innerWidth <= 780 || hOverlap) {
      safeBot = Math.min(safeBot, pr.top - 8);
    }
  }
  return { safeTop, safeBot: Math.max(safeTop + 60, safeBot) };
}

function getAbsoluteOffsetTop(el) {
  let y = 0;
  let cur = el;
  while (cur && cur !== document.body) {
    y += cur.offsetTop || 0;
    cur = cur.offsetParent;
  }
  return y;
}

function isMainTransitioning() {
  return mainEl.classList.contains('tx-right') ||
    mainEl.classList.contains('tx-left') ||
    mainEl.classList.contains('tx-dive') ||
    mainEl.classList.contains('tx-back');
}

function positionSimTag(el, label) {
  const tag = document.getElementById('sim-tag');
  const spot = document.getElementById('sim-spotlight');
  if (!el || !el.isConnected || isMainTransitioning()) {
    if (tag) tag.classList.remove('show');
    if (spot) spot.classList.remove('show');
    return;
  }

  const r = el.getBoundingClientRect();
  const { safeTop, safeBot } = getSimSafeBounds(r);

  if (r.width <= 0 || r.height <= 0 || r.bottom < safeTop - 10 || r.top > innerHeight - 16 || r.right < 8 || r.left > innerWidth - 8) {
    if (tag) tag.classList.remove('show');
    if (spot) spot.classList.remove('show');
    return;
  }

  const pad = innerWidth <= 780 ? 3 : 5;
  const sLeft = Math.max(6, Math.min(innerWidth - 32, r.left - pad));
  const sRight = Math.min(innerWidth - 6, Math.max(sLeft + 26, r.right + pad));
  const sTop = Math.max(safeTop, Math.min(safeBot - 30, r.top - pad));
  const sBot = Math.min(safeBot, Math.max(sTop + 30, r.bottom + pad));
  const sW = Math.max(26, sRight - sLeft);
  const sH = Math.max(30, sBot - sTop);

  if (spot) {
    const cs = getComputedStyle(el);
    const rawRad = parseFloat(cs.borderTopLeftRadius) || 12;
    const rad = Math.min(24, Math.max(10, rawRad + 3));
    spot.style.left = `${sLeft.toFixed(1)}px`;
    spot.style.top = `${sTop.toFixed(1)}px`;
    spot.style.width = `${sW.toFixed(1)}px`;
    spot.style.height = `${sH.toFixed(1)}px`;
    spot.style.borderRadius = `${rad}px`;
    spot.classList.add('show');
  }

  if (tag) {
    tag.textContent = label || 'Lakukan aksi di sini';
    tag.style.left = '50%';
    tag.classList.add('show');
    const tw = Math.min(tag.offsetWidth || 220, innerWidth - 24);
    const th = tag.offsetHeight || 28;
    const half = tw / 2 + 10;
    const cx = Math.min(Math.max(half, sLeft + sW / 2), innerWidth - half);

    tag.style.left = `${cx.toFixed(1)}px`;
    if (sTop - 8 - th >= safeTop) {
      tag.classList.remove('below');
      tag.style.top = `${(sTop - 8).toFixed(1)}px`;
    } else if (sBot + 8 + th <= safeBot) {
      tag.classList.add('below');
      tag.style.top = `${(sBot + 8).toFixed(1)}px`;
    } else {

      tag.classList.remove('show', 'below');
    }
  }
}

function scrollTableWrapTo(el) {
  const tw = el && el.closest && el.closest('.table-wrap');
  if (!tw || tw.scrollWidth <= tw.clientWidth) return;
  const er = el.getBoundingClientRect();
  const tr = tw.getBoundingClientRect();
  if (er.width >= tw.clientWidth * 0.9) return;
  const targetLeft = Math.max(0, Math.min(
    tw.scrollWidth - tw.clientWidth,
    tw.scrollLeft + (er.left - tr.left) - (tw.clientWidth - er.width) / 2
  ));
  tw.scrollLeft = targetLeft;
}

function highlightTarget(selector, label) {
  clearSimHighlight();
  const el = typeof selector === 'string' ? document.querySelector(selector) : selector;
  if (!el) return null;
  SIM.activeEl = el;
  SIM.activeLabel = label || 'Lakukan aksi pada bagian ini';
  el.classList.add('sim-highlight');

  const syncLayoutAndSpot = () => {
    if (SIM.activeEl !== el || !el.isConnected) return;
    if (!isMainTransitioning()) {
      scrollTableWrapTo(el);
    }
    const panel = document.getElementById('sim-panel');
    const elH = el.offsetHeight || 120;
    const elLeft = el.offsetLeft || 0;
    const elW = el.offsetWidth || innerWidth;

    let onRightSide = false;
    if (panel && innerWidth > 900) {
      const approxRight = el.getBoundingClientRect().right;
      onRightSide = elW < innerWidth * 0.72 && (isMainTransitioning() ? elLeft > innerWidth * 0.35 : approxRight > innerWidth - 470);
      panel.classList.toggle('dock-left', onRightSide);
    }

    const { safeTop, safeBot } = getSimSafeBounds(isMainTransitioning() ? null : el.getBoundingClientRect());
    const availH = Math.max(140, safeBot - safeTop);
    const desiredTop = elH < availH
      ? safeTop + Math.max(12, (availH - elH) * 0.35)
      : safeTop + 14;
    const absY = getAbsoluteOffsetTop(el);
    const targetY = Math.max(0, absY - desiredTop);
    window.scrollTo({ top: targetY, behavior: 'instant' });
    if (!isMainTransitioning()) {
      scrollTableWrapTo(el);
    }
    positionSimTag(el, SIM.activeLabel);
  };

  requestAnimationFrame(syncLayoutAndSpot);
  setTimeout(syncLayoutAndSpot, 680);
  return el;
}

function toggleSimDock() {
  const panel = document.getElementById('sim-panel');
  if (panel) panel.classList.toggle('dock-left');
}

function toggleSimSql() {
  SIM.sqlOpen = !SIM.sqlOpen;
  const panel = document.getElementById('sim-panel');
  const btn = document.getElementById('sim-sql-toggle');
  if (SIM.sqlOpen && SIM.minimized) {
    SIM.minimized = false;
    if (panel) panel.classList.remove('minimized');
    const minBtn = document.getElementById('sim-min-btn');
    if (minBtn) minBtn.setAttribute('aria-expanded', 'true');
  }
  if (panel) panel.classList.toggle('sql-open', SIM.sqlOpen);
  if (btn) btn.classList.toggle('on', SIM.sqlOpen);
}

function toggleSimMinimize() {
  SIM.minimized = !SIM.minimized;
  const panel = document.getElementById('sim-panel');
  const btn = document.getElementById('sim-min-btn');
  if (panel) panel.classList.toggle('minimized', SIM.minimized);
  if (btn) btn.setAttribute('aria-expanded', SIM.minimized ? 'false' : 'true');
  if (SIM.activeEl) setTimeout(() => positionSimTag(SIM.activeEl, SIM.activeLabel), 60);
}

function focusSimHighlight() {
  if (SIM.completedAll) return;
  const step = SIM_STEPS[SIM.stepIdx];
  if (step && typeof step.setup === 'function') {
    step.setup();
  }
}

function fillField(formSel, name, val) {
  const f = document.querySelector(formSel);
  if (!f) return;
  const inp = f.querySelector(`[name="${name}"]`);
  if (inp) {
    inp.value = val;
    inp.focus();
  }
}

function findDeletableEditionId() {
  const used = new Set(db.order_items.map(oi => Number(oi.edition_id)));
  const candidates = db.game_editions.filter(e => !used.has(Number(e.edition_id)));
  if (!candidates.length) return null;
  return candidates[candidates.length - 1].edition_id;
}

function findUnreviewedGameId(customerId) {
  const reviewed = new Set(db.reviews.filter(r => r.customer_id === Number(customerId)).map(r => r.game_id));
  const g = db.games.find(x => !reviewed.has(x.game_id));
  return g ? g.game_id : (db.games[0] ? db.games[0].game_id : 1);
}

const SIM_SQL_PRESETS = {
  join: "SELECT e.edition_id, e.sku, g.title, p.publisher_name, pl.platform_name, e.media_type, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nJOIN publishers p ON g.publisher_id = p.publisher_id\nJOIN platforms pl ON e.platform_id = pl.platform_id\nORDER BY e.price ASC;",
  city: "SELECT c.city, COUNT(DISTINCT o.order_id) AS total_pesanan, SUM(oi.quantity * oi.unit_price) AS total_nilai\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nJOIN order_items oi ON o.order_id = oi.order_id\nWHERE o.order_status <> 'CANCELLED'\nGROUP BY c.city\nORDER BY total_nilai DESC;",
  stock: "SELECT e.sku, g.title, e.media_type, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nWHERE e.stock < 15\nORDER BY e.stock ASC, e.price DESC;",
  tables: "SHOW TABLES;",
  a1_j1: "SELECT e.edition_id, e.sku, g.title, p.publisher_name, pl.platform_name, e.media_type, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nJOIN publishers p ON g.publisher_id = p.publisher_id\nJOIN platforms pl ON e.platform_id = pl.platform_id\nWHERE e.stock > 0\nORDER BY e.price ASC, g.title ASC;",
  a1_j2: "SELECT g.game_id, g.title, g.age_rating, gen.genre_name\nFROM games g\nJOIN game_genres gg ON g.game_id = gg.game_id\nJOIN genres gen ON gg.genre_id = gen.genre_id\nORDER BY g.title ASC, gen.genre_name ASC;",
  a1_g1: "SELECT e.media_type, COUNT(e.edition_id) AS jumlah_varian, SUM(e.stock) AS total_stok, MIN(e.price) AS harga_terendah, MAX(e.price) AS harga_tertinggi, ROUND(AVG(e.price), 2) AS rata_harga\nFROM game_editions e\nGROUP BY e.media_type\nORDER BY total_stok DESC;",
  a1_g2: "SELECT p.publisher_id, p.publisher_name, COUNT(DISTINCT g.game_id) AS jumlah_game, COALESCE(SUM(e.stock), 0) AS total_stok\nFROM publishers p\nLEFT JOIN games g ON p.publisher_id = g.publisher_id\nLEFT JOIN game_editions e ON g.game_id = e.game_id\nGROUP BY p.publisher_id, p.publisher_name\nORDER BY total_stok DESC, p.publisher_name ASC;",
  a1_s1: "SELECT e.edition_id, e.sku, e.media_type, e.price, e.stock\nFROM game_editions e\nWHERE e.price > (SELECT AVG(price) FROM game_editions)\nORDER BY e.price DESC;",
  a1_s2: "SELECT e.edition_id, e.sku, e.media_type, e.price, e.stock\nFROM game_editions e\nWHERE e.edition_id NOT IN (SELECT DISTINCT edition_id FROM order_items)\nORDER BY e.edition_id ASC;",
  a2_j1: "SELECT r.review_id, c.full_name AS pelanggan, c.city, g.title, r.rating, r.comment, r.review_date\nFROM reviews r\nJOIN customers c ON r.customer_id = c.customer_id\nJOIN games g ON r.game_id = g.game_id\nORDER BY r.rating DESC, r.review_date DESC;",
  a2_j2: "SELECT c.customer_id, c.full_name, c.city, o.order_code, o.order_status, o.order_date\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nORDER BY c.customer_id ASC, o.order_date DESC;",
  a2_g1: "SELECT g.game_id, g.title, COUNT(r.review_id) AS jumlah_ulasan, COALESCE(ROUND(AVG(r.rating), 2), 0) AS rata_rating\nFROM games g\nLEFT JOIN reviews r ON g.game_id = r.game_id\nGROUP BY g.game_id, g.title\nORDER BY rata_rating DESC, jumlah_ulasan DESC;",
  a2_g2: "SELECT c.city, COUNT(DISTINCT c.customer_id) AS jumlah_pelanggan, COUNT(DISTINCT o.order_id) AS jumlah_pesanan\nFROM customers c\nLEFT JOIN orders o ON c.customer_id = o.customer_id\nGROUP BY c.city\nORDER BY jumlah_pesanan DESC, c.city ASC;",
  a2_s1: "SELECT c.customer_id, c.full_name, c.email, c.city\nFROM customers c\nWHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id)\nORDER BY c.customer_id ASC;",
  a2_s2: "SELECT g.game_id, g.title, g.age_rating, g.release_date\nFROM games g\nWHERE g.game_id IN (SELECT DISTINCT game_id FROM reviews)\nORDER BY g.game_id ASC;",
  a3_j1: "SELECT o.order_code, c.full_name AS pelanggan, e.sku, g.title, oi.quantity, oi.unit_price, (oi.quantity * oi.unit_price) AS subtotal_item\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nJOIN order_items oi ON o.order_id = oi.order_id\nJOIN game_editions e ON oi.edition_id = e.edition_id\nJOIN games g ON e.game_id = g.game_id\nORDER BY o.order_id ASC, e.sku ASC;",
  a3_j2: "SELECT o.order_id, o.order_code, c.full_name AS pelanggan, o.order_status, pay.payment_method, pay.payment_status, pay.amount_paid, adm.full_name AS staf_pemroses\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nLEFT JOIN payments pay ON o.order_id = pay.order_id\nLEFT JOIN admins adm ON o.admin_id = adm.admin_id\nORDER BY o.order_id ASC;",
  a3_g1: "SELECT c.city, COUNT(DISTINCT o.order_id) AS jumlah_transaksi, SUM(oi.quantity) AS unit_terjual, SUM(oi.quantity * oi.unit_price) AS omzet_produk\nFROM customers c\nJOIN orders o ON c.customer_id = o.customer_id\nJOIN order_items oi ON o.order_id = oi.order_id\nWHERE o.order_status <> 'CANCELLED'\nGROUP BY c.city\nORDER BY omzet_produk DESC;",
  a3_g2: "SELECT pay.payment_method, pay.payment_status, COUNT(pay.payment_id) AS jumlah_transaksi, SUM(pay.amount_paid) AS total_nominal\nFROM payments pay\nGROUP BY pay.payment_method, pay.payment_status\nORDER BY total_nominal DESC;",
  a3_s1: "SELECT o.order_code, c.full_name, pay.payment_method, pay.amount_paid, pay.payment_status\nFROM orders o\nJOIN customers c ON o.customer_id = c.customer_id\nJOIN payments pay ON o.order_id = pay.order_id\nWHERE pay.amount_paid > (SELECT AVG(amount_paid) FROM payments)\nORDER BY pay.amount_paid DESC;",
  a3_s2: "SELECT o.order_id, o.order_code, o.customer_id, o.shipping_cost, o.order_status\nFROM orders o\nWHERE o.order_id NOT IN (SELECT order_id FROM payments)\nORDER BY o.order_id ASC;",
  a4_j1: "SELECT pl.platform_name, g.title, e.sku, e.media_type, oi.quantity, oi.unit_price, o.order_status\nFROM order_items oi\nJOIN orders o ON oi.order_id = o.order_id\nJOIN game_editions e ON oi.edition_id = e.edition_id\nJOIN games g ON e.game_id = g.game_id\nJOIN platforms pl ON e.platform_id = pl.platform_id\nWHERE o.order_status <> 'CANCELLED'\nORDER BY pl.platform_name ASC, oi.quantity DESC;",
  a4_j2: "SELECT a.admin_id, a.full_name AS nama_admin, a.role, o.order_code, c.full_name AS pelanggan, o.order_status\nFROM admins a\nJOIN orders o ON a.admin_id = o.admin_id\nJOIN customers c ON o.customer_id = c.customer_id\nORDER BY a.admin_id ASC, o.order_id ASC;",
  a4_g1: "SELECT pl.platform_id, pl.platform_name, COALESCE(SUM(oi.quantity), 0) AS total_unit_terjual, COALESCE(SUM(oi.quantity * oi.unit_price), 0) AS total_omzet\nFROM platforms pl\nLEFT JOIN game_editions e ON pl.platform_id = e.platform_id\nLEFT JOIN order_items oi ON e.edition_id = oi.edition_id\nLEFT JOIN orders o ON oi.order_id = o.order_id\nWHERE o.order_status IS NULL OR o.order_status <> 'CANCELLED'\nGROUP BY pl.platform_id, pl.platform_name\nORDER BY total_omzet DESC;",
  a4_g2: "SELECT a.admin_id, a.full_name, a.role, COUNT(o.order_id) AS jumlah_pesanan_ditangani\nFROM admins a\nLEFT JOIN orders o ON a.admin_id = o.admin_id\nGROUP BY a.admin_id, a.full_name, a.role\nORDER BY jumlah_pesanan_ditangani DESC, a.admin_id ASC;",
  a4_s1: "SELECT g.game_id, g.title, g.release_date, g.age_rating\nFROM games g\nWHERE g.publisher_id IN (SELECT publisher_id FROM publishers WHERE country = 'Japan')\nORDER BY g.release_date DESC;",
  a4_s2: "SELECT g.game_id, g.title, g.age_rating, g.release_date\nFROM games g\nWHERE g.game_id IN (\n  SELECT game_id FROM game_editions WHERE price = (SELECT MAX(price) FROM game_editions)\n);",
  test_uk: "INSERT INTO customers (full_name, email, password_hash, phone, city, address)\nVALUES ('Duplikat Raka', 'raka@gmail.com', 'hash123', '08120000111', 'Surabaya', 'Jl. Test');",
  test_chk: "INSERT INTO reviews (customer_id, game_id, rating, comment)\nVALUES (3, 1, 7, 'Rating tidak valid di luar skala 1-5');",
  test_fk: "DELETE FROM game_editions WHERE edition_id = 1;",
  test_tx: "START TRANSACTION;\nINSERT INTO orders (order_code, customer_id, shipping_address, shipping_cost, order_status)\nVALUES ('PD-UJI-TX', 5, 'Jl. Kaliurang Km 5, Yogyakarta', 20000.00, 'PENDING');\nSET @tx_oid = LAST_INSERT_ID();\nINSERT INTO order_items (order_id, edition_id, quantity, unit_price) VALUES (@tx_oid, 5, 1, 199000.00);\nUPDATE game_editions SET stock = stock - 1 WHERE edition_id = 5 AND stock >= 1;\nROLLBACK;\nSELECT edition_id, sku, stock AS stok_setelah_rollback FROM game_editions WHERE edition_id = 5;"
};

function setSimSqlText(val) {
  const el = document.getElementById('sim-sql');
  if (!el) return;
  if ('value' in el) el.value = val;
  else el.textContent = val;
}

function getSimSqlText() {
  const el = document.getElementById('sim-sql');
  if (!el) return '';
  return ('value' in el ? el.value : el.textContent) || '';
}

function clearSimSqlResult() {
  const box = document.getElementById('sim-sql-result');
  if (box) {
    box.classList.remove('show');
    box.innerHTML = '';
  }
}

function renderSimSqlResult(res) {
  const box = document.getElementById('sim-sql-result');
  if (!box) return;
  if (!res) {
    clearSimSqlResult();
    return;
  }
  const ok = !!res.ok;
  let html = `<div class="sim-sql-status ${ok ? '' : 'err'}">${esc(res.message || (ok ? 'Query berhasil.' : 'Query gagal.'))}</div>`;
  if (ok && Array.isArray(res.columns) && res.columns.length) {
    const cols = res.columns;
    const rows = Array.isArray(res.rows) ? res.rows : [];
    if (!rows.length) {
      html += '<div class="sim-sql-status" style="background:transparent;color:var(--muted);border:0">Hasil kosong (0 baris).</div>';
    } else {
      html += '<div class="sim-sql-table-wrap"><table><thead><tr>'
        + cols.map(c => `<th>${esc(c)}</th>`).join('')
        + '</tr></thead><tbody>'
        + rows.map(r => '<tr>' + cols.map(c => {
            const v = r[c];
            return v === null || v === undefined
              ? '<td><span class="sim-sql-null">NULL</span></td>'
              : `<td>${esc(String(v))}</td>`;
          }).join('') + '</tr>').join('')
        + '</tbody></table></div>';
    }
  }
  box.innerHTML = html;
  box.classList.add('show');
}

function applySimSqlPreset(key) {
  if (!key) return;
  if (key === 'step') {
    resetSimSqlToStep();
  } else if (SIM_SQL_PRESETS[key]) {
    setSimSqlText(SIM_SQL_PRESETS[key]);
    clearSimSqlResult();
  }
  const sel = document.getElementById('sim-sql-preset');
  if (sel) sel.value = '';
  const ed = document.getElementById('sim-sql');
  if (ed && ed.focus) ed.focus();
}

function resetSimSqlToStep() {
  const step = !SIM.completedAll ? SIM_STEPS[SIM.stepIdx] : null;
  setSimSqlText(step ? step.sql : SIM_SQL_PRESETS.join);
  clearSimSqlResult();
}

function copySimSql() {
  const txt = getSimSqlText();
  const btn = document.getElementById('sim-sql-copy');
  const markCopied = () => {
    if (!btn) return;
    btn.textContent = 'Tersalin!';
    setTimeout(() => { btn.textContent = 'Salin'; }, 1200);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(markCopied).catch(() => {});
  } else {
    const ed = document.getElementById('sim-sql');
    if (ed && ed.select) {
      ed.select();
      try { document.execCommand('copy'); markCopied(); } catch (_e) {}
    }
  }
}

async function runManualSql() {
  const sql = getSimSqlText().trim();
  const panel = document.getElementById('sim-panel');
  if (!SIM.sqlOpen) {
    SIM.sqlOpen = true;
    if (panel) panel.classList.add('sql-open');
    const sqlBtn = document.getElementById('sim-sql-toggle');
    if (sqlBtn) sqlBtn.classList.add('on');
  }
  if (!sql) {
    renderSimSqlResult({ ok: false, message: 'Masukkan query SQL terlebih dahulu.' });
    return { ok: false };
  }
  const btn = document.getElementById('sim-sql-run');
  if (btn) { btn.disabled = true; btn.textContent = 'Menjalankan...'; }
  const res = await callApi('run_sql', { sql });
  if (btn) { btn.disabled = false; btn.textContent = 'Jalankan'; }
  renderSimSqlResult(res);
  if (res && res.ok && res.mutated) {
    pushSimSnapshot(SIM.stepIdx);
    updateCartBadge();
    render();
  }
  return res;
}

const SIM_STEPS = [
  {
    title: '1. SELECT & Filter Katalog Produk',
    taskHtml: '<strong>Target:</strong> Bar Filter Katalog - pilih <strong>Platform / Genre / Penerbit</strong> atau ketik kata kunci pencarian.',
    tag: 'Pilih Platform / Genre atau ketik pencarian di sini',
    sql: "SELECT e.sku, g.title, p.publisher_name, pl.platform_name, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nJOIN publishers p ON g.publisher_id = p.publisher_id\nJOIN platforms pl ON e.platform_id = pl.platform_id\nWHERE e.platform_id = 4;",
    setup: () => {
      showPage('shop');
      setTimeout(() => highlightTarget('#catalog-tools', 'Pilih Platform / Genre atau ketik pencarian di sini'), 60);
    },
    fillExample: () => {
      const sel = document.querySelector('#shop-platform');
      if (sel) {
        sel.value = '4';
        updateShopFilter('platformId', '4');
      }
    },
    matches: (action) => action === 'filter_catalog',
    formatSql: (p) => {
      const safe = String(p.val || '').replace(/'/g, "''");
      let extraJoin = '';
      let whereClause = '1 = 1';
      let orderClause = 'ORDER BY e.edition_id ASC';
      if (p.key === 'platformId') whereClause = `e.platform_id = ${Number(p.val) || 4}`;
      else if (p.key === 'publisherId') whereClause = `g.publisher_id = ${Number(p.val) || 1}`;
      else if (p.key === 'genreId') {
        extraJoin = '\nJOIN game_genres gg ON g.game_id = gg.game_id';
        whereClause = `gg.genre_id = ${Number(p.val) || 1}`;
      } else if (p.key === 'media') whereClause = `e.media_type = '${safe}'`;
      else if (p.key === 'minPrice') whereClause = `e.price >= ${Number(p.val) || 0}`;
      else if (p.key === 'maxPrice') whereClause = `e.price <= ${Number(p.val) || 0}`;
      else if (p.key === 'q') whereClause = `(g.title LIKE '%${safe}%' OR e.sku LIKE '%${safe}%')`;
      else if (p.key === 'sort') {
        if (p.val === 'price_asc') orderClause = 'ORDER BY e.price ASC';
        else if (p.val === 'price_desc') orderClause = 'ORDER BY e.price DESC';
        else if (p.val === 'title') orderClause = 'ORDER BY g.title ASC';
      }
      return `SELECT e.sku, g.title, p.publisher_name, pl.platform_name, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nJOIN publishers p ON g.publisher_id = p.publisher_id\nJOIN platforms pl ON e.platform_id = pl.platform_id${extraJoin}\nWHERE ${whereClause}\n${orderClause};`;
    }
  },
  {
    title: '2. Uji Constraint UNIQUE Email (Ditolak)',
    taskHtml: '<strong>Target:</strong> Form Daftar Akun Baru - uji email ganda <code>raka@gmail.com</code> (atau klik <strong>Contoh</strong>), lalu submit.',
    tag: 'Coba daftar memakai email duplikat (raka@gmail.com)',
    sql: "INSERT INTO customers (full_name, email, password_hash, phone, city, address)\nVALUES ('Tes Duplikat', 'raka@gmail.com', 'hash123', '08120000', 'Surabaya', 'Jl. Contoh');",
    setup: () => {
      showPage('orders');
      setTimeout(() => highlightTarget('#register-form', 'Coba daftar memakai email duplikat (raka@gmail.com)'), 60);
    },
    fillExample: () => {
      fillField('#register-form', 'full_name', 'Tes Email Duplikat');
      fillField('#register-form', 'email', 'raka@gmail.com');
      fillField('#register-form', 'phone', '081200001111');
      fillField('#register-form', 'city', 'Surabaya');
      fillField('#register-form', 'address', 'Jl. Percobaan No. 1, Surabaya');
    },
    matches: (action, _p, res) => action === 'register_customer' && res && res.ok === false,
    formatSql: (p) => `INSERT INTO customers (full_name, email, password_hash, phone, city, address)\nVALUES ('${p.full_name}', '${p.email}', '${p.password_hash || 'hash123'}', '${p.phone || ''}', '${p.city || ''}', '${p.address || ''}');`
  },
  {
    title: '3. INSERT Akun Pelanggan Baru (Tabel customers)',
    taskHtml: '<strong>Target:</strong> Form Daftar Akun Baru - isi nama &amp; <strong>email unik baru</strong> (atau klik <strong>Contoh</strong>), lalu klik <strong>Buat Akun</strong>.',
    tag: 'Isi data pelanggan baru (email unik) lalu klik Buat Akun',
    sql: "INSERT INTO customers (full_name, email, password_hash, phone, city, address)\nVALUES ('Fajar Nugroho', 'fajar_demo@gmail.com', 'hash_fajar99', '081299887766', 'Surabaya', 'Jl. Tunjungan No. 10, Surabaya');",
    setup: () => {
      showPage('orders');
      setTimeout(() => highlightTarget('#register-form', 'Isi data pelanggan baru (email unik) lalu klik Buat Akun'), 60);
    },
    fillExample: () => {
      const n = db.customers.length + 1;
      fillField('#register-form', 'full_name', 'Fajar Nugroho');
      fillField('#register-form', 'email', `fajar${n}@gmail.com`);
      fillField('#register-form', 'password_hash', 'hash_fajar99');
      fillField('#register-form', 'phone', '081299887766');
      fillField('#register-form', 'city', 'Surabaya');
      fillField('#register-form', 'address', 'Jl. Tunjungan No. 10, Surabaya');
    },
    matches: (action, _p, res) => action === 'register_customer' && res && res.ok === true,
    formatSql: (p) => `INSERT INTO customers (full_name, email, password_hash, phone, city, address)\nVALUES ('${p.full_name}', '${p.email}', '${p.password_hash}', '${p.phone}', '${p.city}', '${p.address}');`
  },
  {
    title: '4. UPDATE Edit Profil Pelanggan (Tabel customers)',
    taskHtml: '<strong>Target:</strong> Form Edit Profil - ubah alamat, telepon, atau kota pelanggan aktif, lalu klik <strong>Simpan Profil</strong>.',
    tag: 'Edit alamat/telepon/kota di sini lalu klik Simpan Profil',
    sql: "UPDATE customers\nSET city = 'Surabaya', address = 'Jl. Tunjungan No. 88, Surabaya'\nWHERE customer_id = 1;",
    setup: () => {
      showPage('orders');
      setTimeout(() => highlightTarget('#profile-form', 'Edit alamat/telepon/kota di sini lalu klik Simpan Profil'), 60);
    },
    fillExample: () => {
      fillField('#profile-form', 'address', 'Jl. Tunjungan No. 88 (Gedung Baru), Surabaya');
    },
    matches: (action, _p, res) => action === 'update_customer' && res && res.ok === true,
    formatSql: (p) => `UPDATE customers\nSET full_name = '${p.full_name}', city = '${p.city}', address = '${p.address}'\nWHERE customer_id = ${p.customer_id};`
  },
  {
    title: '5. Pilih Produk Game ke Keranjang',
    taskHtml: '<strong>Target:</strong> Kartu Produk - klik tombol <strong>+ Keranjang</strong> pada kartu game yang disorot.',
    tag: 'Klik "+ Keranjang" pada salah satu game pilihanmu',
    sql: "SELECT e.edition_id, e.sku, g.title, pl.platform_name, e.media_type, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nJOIN platforms pl ON e.platform_id = pl.platform_id\nWHERE e.stock > 0\nORDER BY e.edition_id ASC;",
    setup: () => {
      state.shopFilter = { q: '', media: '', platformId: '', genreId: '', publisherId: '', minPrice: '', maxPrice: '', sort: 'default' };
      showPage('shop');
      setTimeout(() => {
        const firstBtn = document.querySelector('#grid .product') || '#grid';
        highlightTarget(firstBtn, 'Klik "+ Keranjang" pada salah satu game pilihanmu');
      }, 60);
    },
    matches: (action) => action === 'add_to_cart' && Object.keys(state.cart).length > 0,
    formatSql: (p) => `SELECT e.edition_id, e.sku, g.title, e.price, e.stock\nFROM game_editions e\nJOIN games g ON e.game_id = g.game_id\nWHERE e.edition_id = ${Number(p.edition_id) || 1};`
  },
  {
    title: '6. INSERT Transaksi Checkout (orders, order_items, payments)',
    taskHtml: '<strong>Target:</strong> Form Checkout - periksa alamat &amp; metode pembayaran, lalu klik <strong>Buat Pesanan Sekarang</strong>.',
    tag: 'Lengkapi form ini lalu klik "Buat Pesanan Sekarang"',
    sql: "INSERT INTO orders (order_code, customer_id, shipping_address, shipping_cost, order_status)\nVALUES ('PD-DEMO', 1, 'Jl. Dharmawangsa No. 12, Surabaya', 20000.00, 'PENDING');\nSET @last_oid = LAST_INSERT_ID();\nINSERT INTO order_items (order_id, edition_id, quantity, unit_price)\nVALUES (@last_oid, 1, 1, 699000.00);\nUPDATE game_editions SET stock = stock - 1 WHERE edition_id = 1 AND stock >= 1;\nINSERT INTO payments (order_id, payment_method, amount_paid, payment_status, reference_number)\nVALUES (@last_oid, 'E_WALLET', 719000.00, 'PENDING', 'REF-DEMO-99');",
    setup: () => {
      if (!Object.keys(state.cart).length) {
        const avail = db.game_editions.find(e => e.stock > 0);
        if (avail) state.cart[avail.edition_id] = 1;
      }
      showPage('cart');
      setTimeout(() => highlightTarget('#checkout-form', 'Lengkapi form ini lalu klik "Buat Pesanan Sekarang"'), 60);
    },
    fillExample: () => {
      const refInp = document.querySelector('#checkout-form [name="reference_number"]');
      if (refInp && !refInp.value) refInp.value = 'REF-' + Math.floor(1000 + Math.random() * 9000);
    },
    matches: (action, _p, res) => action === 'checkout' && res && res.ok === true,
    formatSql: (p, res) => {
      const firstItem = (p.items && p.items[0]) || { edition_id: 1, quantity: 1 };
      const ed = getEdition(firstItem.edition_id);
      const up = ed ? ed.price : 699000;
      const oid = res.order_id || 'LAST_INSERT_ID()';
      return `INSERT INTO orders (order_code, customer_id, shipping_cost, order_status) VALUES ('${res.order_code || 'PD-NEW'}', ${p.customer_id}, ${p.shipping_cost || 0}, 'PENDING');\nINSERT INTO order_items (order_id, edition_id, quantity, unit_price) VALUES (${oid}, ${firstItem.edition_id}, ${firstItem.quantity}, ${up});\nUPDATE game_editions SET stock = stock - ${firstItem.quantity} WHERE edition_id = ${firstItem.edition_id};`;
    }
  },
  {
    title: '7. INSERT Rating & Ulasan Game (Tabel reviews)',
    taskHtml: '<strong>Target:</strong> Form Tulis Ulasan - pilih <strong>Rating (1–5)</strong>, ketik komentar, lalu klik <strong>Kirim Ulasan</strong>.',
    tag: 'Pilih Rating 1-5, ketik komentar, lalu klik Kirim Ulasan',
    sql: "INSERT INTO reviews (customer_id, game_id, rating, comment)\nVALUES (2, 1, 5, 'Kualitas game sangat seru dan pengiriman cepat!');",
    setup: () => {
      const targetGid = findUnreviewedGameId(state.activeCustomerId);
      showPage('shop', targetGid);
      setTimeout(() => highlightTarget('#review-panel', 'Pilih Rating 1-5, ketik komentar, lalu klik Kirim Ulasan'), 60);
    },
    fillExample: () => {
      fillField('#review-form', 'rating', '5');
      fillField('#review-form', 'comment', 'Kualitas game sangat seru dan pengiriman cepat!');
    },
    matches: (action, _p, res) => action === 'submit_review' && res && res.ok === true,
    formatSql: (p) => `INSERT INTO reviews (customer_id, game_id, rating, comment)\nVALUES (${p.customer_id}, ${p.game_id}, ${p.rating}, ${p.comment ? `'${p.comment}'` : 'NULL'});`
  },
  {
    title: '8. INSERT Data Master Baru (publishers / genres / platforms)',
    taskHtml: '<strong>Target:</strong> Form Data Master - tambah minimal 1 Penerbit / Genre / Platform baru, lalu klik <strong>+ Tambah</strong>.',
    tag: 'Isi nama Penerbit & Negara lalu klik "+ Tambah Penerbit"',
    sql: "INSERT INTO publishers (publisher_name, country, website)\nVALUES ('FromSoftware', 'Japan', 'https://www.fromsoftware.jp');",
    setup: () => {
      state.adminTab = 'masters';
      showPage('admin');
      setTimeout(() => highlightTarget('#form-add-publisher', 'Isi nama Penerbit & Negara lalu klik "+ Tambah Penerbit"'), 60);
    },
    fillExample: () => {
      const suffix = db.publishers.some(p => p.publisher_name.toLowerCase() === 'fromsoftware') ? ' ' + (db.publishers.length + 1) : '';
      fillField('#form-add-publisher', 'publisher_name', 'FromSoftware' + suffix);
      fillField('#form-add-publisher', 'country', 'Japan');
      fillField('#form-add-publisher', 'website', 'https://www.fromsoftware.jp');
    },
    matches: (action, _p, res) => ['add_publisher', 'add_genre', 'add_platform'].includes(action) && res && res.ok === true,
    formatSql: (p, _r, action) => {
      if (action === 'add_genre') return `INSERT INTO genres (genre_name, description) VALUES ('${p.genre_name}', '${p.description || ''}');`;
      if (action === 'add_platform') return `INSERT INTO platforms (platform_name, manufacturer) VALUES ('${p.platform_name}', '${p.manufacturer}');`;
      return `INSERT INTO publishers (publisher_name, country, website) VALUES ('${p.publisher_name}', '${p.country}', ${p.website ? `'${p.website}'` : 'NULL'});`;
    }
  },
  {
    title: '9. INSERT Judul Game & Relasi Genre M:N (games + game_genres)',
    taskHtml: '<strong>Target:</strong> Form Tambah Game - isi judul, <strong>centang minimal 1 Genre</strong>, lalu klik <strong>+ Simpan</strong>.',
    tag: 'Isi Judul Game, centang minimal 1 Genre, klik Simpan',
    sql: "INSERT INTO games (publisher_id, title, release_date, age_rating, description)\nVALUES (1, 'Metroid Prime Remastered', '2023-02-08', 'T', 'Petualangan sci-fi orang pertama.');\nINSERT INTO game_genres (game_id, genre_id)\nVALUES (LAST_INSERT_ID(), 1), (LAST_INSERT_ID(), 5);",
    setup: () => {
      state.adminTab = 'games';
      showPage('admin');
      setTimeout(() => highlightTarget('#form-add-game', 'Isi Judul Game, centang minimal 1 Genre, klik Simpan'), 60);
    },
    fillExample: () => {
      const lastPub = db.publishers[db.publishers.length - 1];
      fillField('#form-add-game', 'title', 'Elden Ring');
      if (lastPub) fillField('#form-add-game', 'publisher_id', String(lastPub.publisher_id));
      fillField('#form-add-game', 'release_date', '2022-02-25');
      fillField('#form-add-game', 'age_rating', 'M');
      fillField('#form-add-game', 'description', 'Petualangan Action RPG dunia terbuka di Lands Between.');
      const form = document.querySelector('#form-add-game');
      if (form) {
        form.querySelectorAll('input[name="genre_ids"]').forEach((cb, idx) => {
          cb.checked = (idx === 0 || Number(cb.value) === 5 || Number(cb.value) === 6);
        });
      }
    },
    matches: (action, _p, res) => action === 'add_game' && res && res.ok === true,
    formatSql: (p) => `INSERT INTO games (publisher_id, title, release_date, age_rating) VALUES (${p.publisher_id}, '${p.title}', '${p.release_date}', '${p.age_rating}');\nINSERT INTO game_genres (game_id, genre_id) VALUES ${p.genre_ids.map(g => `(LAST_INSERT_ID(), ${g})`).join(', ')};`
  },
  {
    title: '10. INSERT Varian Edisi Produk Baru (Tabel game_editions)',
    taskHtml: '<strong>Target:</strong> Form Varian Edisi - isi <strong>Kode SKU unik</strong>, harga &amp; stok, lalu klik <strong>+ Simpan Varian</strong>.',
    tag: 'Isi SKU unik, harga, & stok lalu klik "+ Simpan Varian"',
    sql: "INSERT INTO game_editions (game_id, platform_id, sku, media_type, price, stock)\nVALUES (1, 2, 'MK8-PC-D', 'DIGITAL_KEY', 699000.00, 15);",
    setup: () => {
      state.adminTab = 'editions';
      showPage('admin');
      setTimeout(() => highlightTarget('#form-add-edition', 'Isi SKU unik, harga, & stok lalu klik "+ Simpan Varian"'), 60);
    },
    fillExample: () => {
      const lastGame = db.games[db.games.length - 1];
      const codeNum = db.game_editions.length + 1;
      if (lastGame) fillField('#form-add-edition', 'game_id', String(lastGame.game_id));
      fillField('#form-add-edition', 'platform_id', '4');
      fillField('#form-add-edition', 'media_type', 'DVD_FISIK');
      fillField('#form-add-edition', 'sku', `PD-SKU-0${codeNum}`);
      fillField('#form-add-edition', 'price', '799000');
      fillField('#form-add-edition', 'stock', '12');
    },
    matches: (action, _p, res) => action === 'add_edition' && res && res.ok === true,
    formatSql: (p) => `INSERT INTO game_editions (game_id, platform_id, sku, media_type, price, stock)\nVALUES (${p.game_id}, ${p.platform_id}, '${String(p.sku).toUpperCase()}', '${p.media_type}', ${p.price}, ${p.stock});`
  },
  {
    title: '11. UPDATE Harga Katalog / Stok (Tabel game_editions)',
    taskHtml: '<strong>Target:</strong> Input Harga / Stok - ubah angkanya lalu tekan <code>Enter</code> (pesanan lama tetap aman).',
    tag: 'Ubah angka Harga Katalog / Stok lalu tekan Enter',
    sql: "UPDATE game_editions\nSET price = 849000.00, stock = 10\nWHERE edition_id = 7;",
    setup: () => {
      state.adminTab = 'editions';
      showPage('admin');
      setTimeout(() => {
        const target = document.querySelector('[data-price-input="7"]') || document.querySelector('[data-price-input]');
        highlightTarget(target, 'Ubah angka Harga Katalog / Stok lalu tekan Enter');
      }, 60);
    },
    fillExample: () => {
      const inp = document.querySelector('[data-price-input="7"]') || document.querySelector('[data-price-input]');
      if (inp) {
        inp.value = String(Number(inp.value) + 50000);
        inp.dispatchEvent(new Event('change', { bubbles: true }));
      }
    },
    matches: (action, _p, res) => action === 'edit_edition' && res && res.ok === true,
    formatSql: (p) => `UPDATE game_editions SET ${p.field} = ${p.value} WHERE edition_id = ${p.edition_id};`
  },
  {
    title: '12. UPDATE Verifikasi Pembayaran / Status Pesanan',
    taskHtml: '<strong>Target:</strong> Baris Pesanan Admin - ubah dropdown <strong>Pembayaran</strong> (ke <code>VERIFIED</code>) atau <strong>Status Pesanan</strong>.',
    tag: 'Ubah dropdown Pembayaran atau Status Pesanan di baris ini',
    sql: "UPDATE payments SET payment_status = 'VERIFIED' WHERE payment_id = 3;\nUPDATE orders SET order_status = 'PAID', admin_id = 1 WHERE order_id = 3;",
    setup: () => {
      state.orderFilter = { orderStatus: '', paymentStatus: '', dateFrom: '', dateTo: '' };
      state.adminTab = 'orders';
      showPage('admin');
      setTimeout(() => {
        const topRow = document.querySelector('[data-admin-order-row]');
        highlightTarget(topRow, 'Ubah dropdown Pembayaran atau Status Pesanan di baris ini');
      }, 60);
    },
    matches: (action, _p, res) => ['update_payment_status', 'update_order_status'].includes(action) && res && res.ok === true,
    formatSql: (p, _r, action) => {
      if (action === 'update_payment_status') {
        const payRow = db.payments.find(x => x.payment_id === Number(p.payment_id));
        const oid = payRow ? payRow.order_id : 3;
        return `UPDATE payments SET payment_status = '${p.payment_status}' WHERE payment_id = ${p.payment_id};\nUPDATE orders SET admin_id = ${p.admin_id} WHERE order_id = ${oid};`;
      }
      return `UPDATE orders SET order_status = '${p.order_status}', admin_id = ${p.admin_id} WHERE order_id = ${p.order_id};`;
    }
  },
  {
    title: '13. Uji Constraint ON DELETE RESTRICT (Ditolak)',
    taskHtml: '<strong>Target:</strong> Tombol Hapus <code>MK8-SW-F</code> - klik untuk menguji proteksi <code>ON DELETE RESTRICT</code>.',
    tag: 'Klik Hapus ini untuk menguji proteksi ON DELETE RESTRICT',
    sql: "DELETE FROM game_editions WHERE edition_id = 1;",
    setup: () => {
      state.adminTab = 'editions';
      showPage('admin');
      setTimeout(() => highlightTarget('[data-del-edition="1"]', 'Klik Hapus ini untuk menguji proteksi ON DELETE RESTRICT'), 60);
    },
    matches: (action, _p, res) => action.startsWith('delete_') && res && res.ok === false,
    formatSql: (p) => `DELETE FROM game_editions WHERE edition_id = ${p.edition_id || 1};`
  },
  {
    title: '14. DELETE Data Tidak Terikat Transaksi (Langkah Penutup)',
    taskHtml: '<strong>Target:</strong> Tombol Hapus varian bebas transaksi - klik untuk menyelesaikan simulasi <code>DELETE</code>.',
    tag: 'Klik Hapus pada varian tanpa riwayat pesanan ini',
    sql: "DELETE FROM game_editions WHERE edition_id = 5;",
    setup: () => {
      state.adminTab = 'editions';
      showPage('admin');
      setTimeout(() => {
        const delId = findDeletableEditionId();
        const btn = delId ? document.querySelector(`[data-del-edition="${delId}"]`) : document.querySelector('[data-del-edition]');
        highlightTarget(btn, 'Klik Hapus pada varian tanpa riwayat pesanan ini');
      }, 60);
    },
    matches: (action, _p, res) => action.startsWith('delete_') && res && res.ok === true,
    formatSql: (p, _r, action) => {
      if (action === 'delete_edition') return `DELETE FROM game_editions WHERE edition_id = ${p.edition_id};`;
      if (action === 'delete_game') return `DELETE FROM games WHERE game_id = ${p.game_id};`;
      return `SELECT * FROM game_editions;`;
    }
  }
];

function renderSimPanel() {
  const badge = document.getElementById('sim-badge');
  const bar = document.getElementById('sim-bar-fill');
  const titleEl = document.getElementById('sim-title');
  const taskEl = document.getElementById('sim-task');

  if (SIM.completedAll) {
    badge.textContent = `Selesai ${SIM_STEPS.length}/${SIM_STEPS.length}`;
    bar.style.width = '100%';
    titleEl.textContent = 'Seluruh 14 Langkah Simulasi Tuntas!';
    taskEl.className = 'sim-task-box done';
    taskEl.innerHTML = 'Semua operasi <strong>SELECT, INSERT, UPDATE, DELETE</strong> serta constraint telah selesai. Gunakan editor <strong>SQL</strong> di bawah untuk menguji query manual langsung ke MySQL.';
    setSimSqlText(SIM_SQL_PRESETS.join);
    clearSimSqlResult();
    updateUndoRedoButtons();
    return;
  }

  const idx = SIM.stepIdx;
  const step = SIM_STEPS[idx];
  badge.textContent = `Langkah ${idx + 1} / ${SIM_STEPS.length}`;
  bar.style.width = `${(((idx) / SIM_STEPS.length) * 100).toFixed(1)}%`;
  titleEl.textContent = step.title;
  taskEl.className = 'sim-task-box';
  taskEl.innerHTML = step.taskHtml;
  setSimSqlText(step.sql);
  clearSimSqlResult();
  updateUndoRedoButtons();
}

function activateSimStep(idx) {
  if (idx >= SIM_STEPS.length) {
    SIM.completedAll = true;
    clearSimHighlight();
    showPage('admin');
    state.adminTab = 'schema';
    render();
    renderSimPanel();
    return;
  }
  SIM.completedAll = false;
  SIM.stepIdx = Math.max(0, idx);
  renderSimPanel();
  const step = SIM_STEPS[SIM.stepIdx];
  if (step && typeof step.setup === 'function') {
    step.setup();
  }
}

function openSimulation() {
  dismissIntro(true);
  SIM.open = true;
  SIM.minimized = false;
  SIM.sqlOpen = innerWidth > 780;
  document.body.classList.add('sim-active');
  document.getElementById('sim-fab').style.display = 'none';
  const panel = document.getElementById('sim-panel');
  panel.classList.add('open');
  panel.classList.remove('minimized');
  panel.classList.toggle('sql-open', SIM.sqlOpen);
  const sqlBtn = document.getElementById('sim-sql-toggle');
  if (sqlBtn) sqlBtn.classList.toggle('on', SIM.sqlOpen);
  const minBtn = document.getElementById('sim-min-btn');
  if (minBtn) minBtn.setAttribute('aria-expanded', 'true');
  if (SIM.history.length === 0) {
    SIM.history = [captureSimSnapshot(0)];
    SIM.histCursor = 0;
  }
  activateSimStep(SIM.stepIdx);
}

function closeSimulation() {
  SIM.open = false;
  document.body.classList.remove('sim-active');
  clearSimHighlight();
  document.getElementById('sim-panel').classList.remove('open');
  document.getElementById('sim-fab').style.display = 'inline-flex';
}

function simGoStep(targetIdx) {
  if (SIM.transitioning) return;
  if (targetIdx < 0 || targetIdx >= SIM_STEPS.length) return;
  activateSimStep(targetIdx);
}

function simFillExample() {
  if (SIM.completedAll || SIM.transitioning) return;
  const step = SIM_STEPS[SIM.stepIdx];
  if (step && typeof step.fillExample === 'function') {
    step.fillExample();
  }
}

function notifySimAction(action, payload, res) {
  if (!SIM.open || SIM.transitioning) return;

  const step = !SIM.completedAll ? SIM_STEPS[SIM.stepIdx] : null;
  const matched = step && typeof step.matches === 'function' && step.matches(action, payload || {}, res || {});

  if (matched) {
    const nextIdx = SIM.stepIdx + 1;
    pushSimSnapshot(Math.min(nextIdx, SIM_STEPS.length));

    const taskEl = document.getElementById('sim-task');
    const bar = document.getElementById('sim-bar-fill');

    if (typeof step.formatSql === 'function') {
      setSimSqlText(step.formatSql(payload || {}, res || {}, action));
    }
    if (bar) {
      bar.style.width = `${(((SIM.stepIdx + 1) / SIM_STEPS.length) * 100).toFixed(1)}%`;
    }
    if (taskEl) {
      taskEl.className = 'sim-task-box done';
      taskEl.innerHTML = '<strong>Berhasil!</strong> Aksi tercatat dan melanjutkan ke langkah berikutnya...';
    }

    SIM.transitioning = true;
    clearSimHighlight();
    updateUndoRedoButtons();

    setTimeout(() => {
      SIM.transitioning = false;
      activateSimStep(nextIdx);
    }, 750);
  } else if (res && res.ok && action !== 'filter_catalog') {

    pushSimSnapshot(SIM.stepIdx);
  }
}

async function simUndo() {
  if (SIM.histCursor <= 0 || SIM.transitioning) return;
  SIM.transitioning = true;
  updateUndoRedoButtons();
  SIM.histCursor--;
  const snap = SIM.history[SIM.histCursor];
  await callApi('restore_snapshot', {
    snapshot: snap.db,
    label: 'Undo berhasil: Data MySQL dikembalikan ke langkah sebelumnya.'
  });
  state.activeCustomerId = snap.activeCustomerId;
  state.activeAdminId = snap.activeAdminId;
  state.cart = cloneData(snap.cart);
  SIM.transitioning = false;
  activateSimStep(snap.stepIdx);
}

async function simRedo() {
  if (SIM.histCursor >= SIM.history.length - 1 || SIM.transitioning) return;
  SIM.transitioning = true;
  updateUndoRedoButtons();
  SIM.histCursor++;
  const snap = SIM.history[SIM.histCursor];
  await callApi('restore_snapshot', {
    snapshot: snap.db,
    label: 'Redo berhasil: Perubahan diterapkan kembali ke MySQL.'
  });
  state.activeCustomerId = snap.activeCustomerId;
  state.activeAdminId = snap.activeAdminId;
  state.cart = cloneData(snap.cart);
  SIM.transitioning = false;
  activateSimStep(snap.stepIdx);
}

async function simResetDefault() {
  if (SIM.transitioning) return;
  if (!confirm('Reset seluruh database MySQL ke data awal (01_DDL.sql & 02_DML.sql) dan ulangi simulasi dari Langkah 1?')) return;
  SIM.transitioning = true;
  updateUndoRedoButtons();
  await resetAllData(true);
  setFlash('Database MySQL dan panduan simulasi berhasil di-reset ke kondisi default.');
  SIM.history = [captureSimSnapshot(0)];
  SIM.histCursor = 0;
  SIM.completedAll = false;
  SIM.transitioning = false;
  activateSimStep(0);
}

let introClosed = false;
let introBootTapped = false;
let introBootTimer = 0;
let introAutoTimer = 0;
let introRaf = 0;

function finalizeIntroClose() {
  if (introClosed) return;
  introClosed = true;
  clearTimeout(introAutoTimer);
  clearTimeout(introBootTimer);
  const el = document.getElementById('ps-intro');
  if (!el) return;
  el.classList.add('out');
  setTimeout(() => {
    cancelAnimationFrame(introRaf);
    if (el.isConnected) el.remove();
  }, 680);
}

function dismissIntro(immediate = false, fromTap = false) {
  if (introClosed) return;
  clearTimeout(introAutoTimer);
  const el = document.getElementById('ps-intro');
  if (!el) {
    introClosed = true;
    return;
  }
  if (immediate || REDUCED) {
    introClosed = true;
    clearTimeout(introBootTimer);
    cancelAnimationFrame(introRaf);
    el.remove();
    return;
  }
  if (fromTap && !introBootTapped && !PSAudio.bootPlayed && !PSAudio.isMuted) {
    introBootTapped = true;
    el.classList.add('audio-active', 'boot-glow');
    PSAudio.playBootChime(true);
    introBootTimer = setTimeout(finalizeIntroClose, 1050);
    return;
  }
  finalizeIntroClose();
}

(function initPsIntro() {
  const wrap = document.getElementById('ps-intro');
  const cvs = document.getElementById('intro-canvas');
  if (!wrap || !cvs) return;
  if (REDUCED) {
    dismissIntro(true);
    return;
  }

  const ctx = cvs.getContext('2d');
  if (!ctx) {
    dismissIntro(true);
    return;
  }

  let w = 0, h = 0, dpr = 1;
  function resizeIntro() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = innerWidth;
    h = innerHeight;
    cvs.width = Math.floor(w * dpr);
    cvs.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeIntro();
  addEventListener('resize', resizeIntro, { passive: true });

  const motes = Array.from({ length: innerWidth < 768 ? 42 : 68 }, (_, i) => ({
    x: (Math.random() - 0.5) * 3.4,
    y: (Math.random() - 0.5) * 2.4,
    z: 0.7 + Math.random() * 2.8,
    vy: 0.12 + Math.random() * 0.24,
    size: 1.2 + Math.random() * 2.8,
    gold: i % 5 === 0,
    phase: Math.random() * Math.PI * 2
  }));

  const glyphs = Array.from({ length: 8 }, (_, i) => ({
    kind: i % 4,
    x: (i % 2 === 0 ? -1 : 1) * (0.65 + (i % 3) * 0.42),
    y: ((i / 7) - 0.5) * 1.45,
    z: 1.7 + (i % 3) * 0.65,
    rx: Math.random() * 3,
    ry: Math.random() * 3,
    rz: Math.random() * 3,
    vrx: (Math.random() - 0.5) * 0.6,
    vry: (Math.random() - 0.5) * 0.7
  }));

  function rot3D(px, py, pz, rx, ry, rz) {
    let y1 = py * Math.cos(rx) - pz * Math.sin(rx);
    let z1 = py * Math.sin(rx) + pz * Math.cos(rx);
    let x2 = px * Math.cos(ry) + z1 * Math.sin(ry);
    let z2 = -px * Math.sin(ry) + z1 * Math.cos(ry);
    let x3 = x2 * Math.cos(rz) - y1 * Math.sin(rz);
    let y3 = x2 * Math.sin(rz) + y1 * Math.cos(rz);
    return [x3, y3, z2];
  }

  const start = performance.now();

  function drawFrame(now) {
    const t = (now - start) * 0.001;
    const prog = Math.min(1, t / 2.0);
    const ease = 1 - Math.pow(1 - prog, 3);
    const fov = Math.min(w, h) * 0.72;
    const cx = w * 0.5;
    const cy = h * 0.5;

    ctx.clearRect(0, 0, w, h);

    const beamGrad = ctx.createRadialGradient(cx, cy * 0.92, 10, cx, cy, Math.max(w, h) * 0.68);
    beamGrad.addColorStop(0, `rgba(59, 130, 246, ${(0.26 * Math.sin(Math.min(1, t * 1.1) * Math.PI * 0.5)).toFixed(3)})`);
    beamGrad.addColorStop(0.42, 'rgba(14, 42, 92, 0.14)');
    beamGrad.addColorStop(1, 'rgba(3, 6, 13, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, w, h);

    const lineAlpha = Math.max(0, 0.42 * (1 - Math.abs(prog - 0.45) * 1.5));
    if (lineAlpha > 0.01) {
      const lg = ctx.createLinearGradient(cx - w * 0.38, cy, cx + w * 0.38, cy);
      lg.addColorStop(0, 'rgba(56, 189, 248, 0)');
      lg.addColorStop(0.5, `rgba(186, 230, 253, ${lineAlpha.toFixed(3)})`);
      lg.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = lg;
      ctx.fillRect(cx - w * 0.38, cy - 0.75, w * 0.76, 1.5);
    }

    const discPitch = 1.16 * (1 - ease * 0.58);
    const discYaw = -0.78 * (1 - ease * 0.75);
    const discRoll = t * 1.65;
    const discZ = 1.75 + ease * 0.65;
    const rings = [
      { r: 0.96, alpha: 0.30, width: 1.8 },
      { r: 0.72, alpha: 0.15, width: 1.0 },
      { r: 0.36, alpha: 0.28, width: 1.4 }
    ];

    rings.forEach((rg, rIdx) => {
      const segs = 64;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2 + discRoll * (rIdx === 1 ? -0.6 : 1);
        const [rx, ry, rz] = rot3D(Math.cos(a) * rg.r, Math.sin(a) * rg.r, 0, discPitch, discYaw, 0);
        const zz = Math.max(0.4, rz + discZ);
        const sx = cx + (rx / zz) * fov;
        const sy = cy + (ry / zz) * fov;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = rIdx === 0 ? `rgba(147, 197, 253, ${rg.alpha})` : `rgba(226, 232, 240, ${rg.alpha})`;
      ctx.lineWidth = rg.width;
      ctx.stroke();
    });

    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      const baseA = discRoll + k * Math.PI;
      for (let i = 0; i <= 18; i++) {
        const a = baseA + (i / 18) * 0.85;
        const [rx, ry, rz] = rot3D(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0, discPitch, discYaw, 0);
        const zz = Math.max(0.4, rz + discZ);
        const sx = cx + (rx / zz) * fov;
        const sy = cy + (ry / zz) * fov;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    glyphs.forEach(g => {
      const rx = g.rx + t * g.vrx;
      const ry = g.ry + t * g.vry;
      const s = 0.085;
      const zzBase = g.z - ease * 0.25;
      if (zzBase < 0.6) return;
      ctx.strokeStyle = `rgba(147, 197, 253, ${(0.18 / (zzBase * 0.65)).toFixed(3)})`;
      ctx.lineWidth = 1.15;

      const projPt = (lx, ly) => {
        const [wx, wy, wz] = rot3D(lx, ly, 0, rx, ry, g.rz);
        const z = Math.max(0.5, zzBase + wz);
        return [cx + ((g.x + wx) / z) * fov, cy + ((g.y + wy) / z) * fov];
      };

      ctx.beginPath();
      if (g.kind === 0) {

        for (let i = 0; i <= 3; i++) {
          const a = -Math.PI / 2 + (i % 3) * ((Math.PI * 2) / 3);
          const [px, py] = projPt(Math.cos(a) * s, Math.sin(a) * s);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
      } else if (g.kind === 1) {

        for (let i = 0; i <= 20; i++) {
          const a = (i / 20) * Math.PI * 2;
          const [px, py] = projPt(Math.cos(a) * s * 0.9, Math.sin(a) * s * 0.9);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
      } else if (g.kind === 2) {

        const [a1x, a1y] = projPt(-s * 0.8, -s * 0.8);
        const [a2x, a2y] = projPt(s * 0.8, s * 0.8);
        const [b1x, b1y] = projPt(s * 0.8, -s * 0.8);
        const [b2x, b2y] = projPt(-s * 0.8, s * 0.8);
        ctx.moveTo(a1x, a1y); ctx.lineTo(a2x, a2y);
        ctx.moveTo(b1x, b1y); ctx.lineTo(b2x, b2y);
      } else {

        const pts = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]];
        pts.forEach(([ux, uy], i) => {
          const [px, py] = projPt(ux * s * 0.8, uy * s * 0.8);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        });
      }
      ctx.stroke();
    });

    motes.forEach(m => {
      const py = m.y - t * m.vy;
      const wrappedY = ((py + 1.4) % 2.8 + 2.8) % 2.8 - 1.4;
      const sx = cx + (m.x / m.z) * fov;
      const sy = cy + (wrappedY / m.z) * fov;
      const r = Math.max(0.8, (m.size / m.z) * 1.5);
      const tw = 0.55 + 0.45 * Math.sin(t * 3.0 + m.phase);
      const alpha = Math.min(0.75, (1.2 / m.z) * 0.48 * tw);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fillStyle = m.gold
        ? `rgba(253, 230, 138, ${alpha.toFixed(3)})`
        : `rgba(147, 197, 253, ${alpha.toFixed(3)})`;
      ctx.fill();
    });

    if (!introClosed) {
      introRaf = requestAnimationFrame(drawFrame);
    }
  }

  introRaf = requestAnimationFrame(drawFrame);
  PSAudio.tryAutoBoot();
  introAutoTimer = setTimeout(() => dismissIntro(false, false), 2450);
  addEventListener('keydown', e => {
    if (e.key === 'Escape') dismissIntro(false, false);
  }, { once: true });
})();

PSAudio.setupUnlock();
showPage('shop');
initDockAutoHide();
requestAnimationFrame(() => syncNavGlider(false));
window.__PLAYDISC_READY__ = true;
