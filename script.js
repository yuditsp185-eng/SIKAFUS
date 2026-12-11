/* ==========================================================================
   SIKAFUS — Sistem Informasi Keluhan dan Aduan Fasilitas Kampus
   Aplikasi Web Responsif Siap Pakai & Siap Deploy
   ========================================================================== */

const STORAGE_KEY = 'sikafus_production_state_v2';

// Daftar akun awal kosong untuk lingkungan produksi (dikelola dinamis di localStorage)
const REGISTERED_ACCOUNTS = [];

const BASE_TEAM_OPTIONS = [
  'Tim sarana',
  'Tim sanitasi',
  'Tim kelistrikan'
];

function getTechnicianOptions() {
  const registeredTechs = (state && Array.isArray(state.registeredAccounts) ? state.registeredAccounts : [])
    .filter(acc => acc.role === 'teknisi' && acc.status !== 'Diblokir' && acc.status !== 'Nonaktif')
    .map(acc => acc.name);
  return [...new Set([...registeredTechs, ...BASE_TEAM_OPTIONS])];
}

const FACILITY_OPTIONS = [
  'Proyektor',
  'Kursi',
  'Whiteboard',
  'Kloset',
  'Keran air',
  'Lampu',
  'AC / Pendingin',
  'Lainnya'
];

const LOCATION_OPTIONS = [
  'Lokal 1.1',
  'Lokal 1.2',
  'Lokal 1.3',
  'WC 1',
  'WC 2',
  'Musholla',
  'Lab Komputer',
  'Perpustakaan'
];

// Laporan awal kosong untuk siap publikasi
const INITIAL_REPORTS = [];

const FAQ_DATA = [
  {
    id: 'faq-1',
    category: 'Pelaporan',
    question: 'Bagaimana jika fasilitas sudah dilaporkan?',
    answer: 'Cari fasilitas, lokasi, dan kendala yang sama melalui halaman Status. Gunakan tombol "Ikuti laporan" pada laporan yang sudah ada agar tidak terjadi duplikasi data dan teknisi dapat memprioritaskan berdasarkan jumlah pelapor.'
  },
  {
    id: 'faq-2',
    category: 'Perbaikan',
    question: 'Apa arti tiga status perbaikan?',
    answer: 'Belum diperbaiki: laporan telah diterima dan menunggu penugasan atau mulai pengerjaan teknisi. Sedang diperbaiki: teknisi telah menetapkan estimasi waktu dan sedang menangani kerusakan. Telah diperbaiki: perbaikan selesai dilakukan dan bukti foto hasil telah diunggah.'
  },
  {
    id: 'faq-3',
    category: 'Akun & akses',
    question: 'Mengapa akses Admin atau Teknisi ditolak?',
    answer: 'Email Admin dan Teknisi wajib terdaftar secara resmi sesuai peran oleh pengelola sarana kampus. Memilih peran pada halaman konfirmasi saja tidak memberikan izin akses apabila email belum didaftarkan.'
  },
  {
    id: 'faq-4',
    category: 'Perbaikan',
    question: 'Apa yang wajib diunggah setelah perbaikan?',
    answer: 'Teknisi penanggung jawab wajib mengisi catatan ringkas hasil penanganan dan mengunggah foto bukti fisik terbaru yang menunjukkan fasilitas sudah kembali berfungsi normal sebelum menyimpan status "Telah diperbaiki".'
  },
  {
    id: 'faq-5',
    category: 'Pelaporan',
    question: 'Mengapa foto laporan gagal diunggah?',
    answer: 'Pastikan berkas gambar berformat JPG, PNG, atau WEBP dengan ukuran maksimal 5 MB. Apabila ukuran foto kamera terlalu besar, kompres atau ambil ulang gambar dengan resolusi standar.'
  }
];

// Default Application State
function getDefaultState() {
  return {
    screen: 'A01',
    history: [],
    currentUser: null,
    pendingEmail: '',
    pendingRole: 'pelapor',
    generatedOtp: '',
    otpInput: ['', '', '', '', '', ''],
    otpError: '',

    // Registered Accounts (Production Store)
    registeredAccounts: JSON.parse(JSON.stringify(REGISTERED_ACCOUNTS)),

    // Admin Account Management Filters (AD07)
    adminAccountSearch: '',
    adminAccountRoleFilter: 'Semua',

    // App Preferences
    theme: 'light', // 'light' | 'dark'
    textSize: 'standard', // 'standard' | 'large'
    language: 'Indonesia', // 'Indonesia' | 'English'
    notifications: {
      pelaporProgress: true,
      pelaporEmail: true,
      teknisiTask: true,
      teknisiEmail: true,
      adminFake: true,
      adminOverdue: true,
      adminStale: true
    },

    // Active Sessions
    sessions: [
      { id: 'SES-1', device: 'Perangkat Ini (Browser Aktif)', location: 'Akses Web SIKAFUS', time: 'Aktif sekarang', current: true }
    ],

    // Reports & Tasks
    reports: JSON.parse(JSON.stringify(INITIAL_REPORTS)),

    // Pelapor Create Report Draft (P02 -> P03 -> P04)
    draftReport: {
      photoUrl: '',
      photoName: '',
      facility: '',
      customFacility: '',
      location: '',
      customLocation: '',
      description: '',
      check1: false,
      check2: false,
      check3: false
    },
    lastSubmittedReportId: '',

    // Pelapor Status Filters (P05)
    pelaporSearch: '',
    pelaporLocationFilter: 'Semua lokasi',
    pelaporScope: 'all', // 'all' | 'mine'
    pelaporStatusFilter: 'Semua',

    // Teknisi Filters & Active Task (T01 - T04)
    teknisiFilter: 'all', // 'all' | 'mine' | 'unassigned'
    teknisiSearch: '',
    selectedTaskId: '',
    assignForm: {
      duration: 2,
      startTime: '10.00 WIB',
      planNote: ''
    },
    updateTaskForm: {
      status: 'Sedang diperbaiki',
      note: '',
      proofUrl: '',
      proofName: ''
    },

    // Admin Filters & Moderation (AD01 - AD05)
    adminSearch: '',
    adminFilter: 'Semua laporan',
    reviewReportId: '',
    moderationForm: {
      decision: 'Lanjutkan ke pemblokiran',
      note: '',
      blockReason: 'Laporan palsu berulang terkonfirmasi',
      blockDuration: '7 hari',
      blockMessage: 'Akun Anda diblokir sementara selama 7 hari karena laporan tidak sesuai kondisi nyata di lapangan.'
    },
    blockedAccounts: [],
    adminAuditLogs: [],

    // Help & FAQ (B02 - B03)
    faqSearch: '',
    faqCategory: 'Semua',
    openFaqIds: ['faq-1', 'faq-2'],
    supportForm: {
      topic: '',
      reportId: '',
      message: '',
      attachmentName: ''
    },
    supportTickets: []
  };
}

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    return { ...getDefaultState(), ...parsed };
  } catch (e) {
    return getDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    // Handle storage quota if large image uploaded
    console.warn('Storage save warning:', e);
  }
  applyDocumentPreferences();
}

function applyDocumentPreferences() {
  document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
  document.documentElement.setAttribute('data-text-size', state.textSize === 'large' ? 'large' : 'standard');
}

// Navigation Helper
function navigateTo(screen, pushHistory = true) {
  if (pushHistory && state.screen && state.screen !== screen) {
    state.history.push(state.screen);
    if (state.history.length > 25) state.history.shift();
  }
  state.screen = screen;
  saveState();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goBack() {
  if (state.history.length > 0) {
    const prev = state.history.pop();
    state.screen = prev;
    saveState();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } else if (state.currentUser) {
    const homeMap = { pelapor: 'P01', teknisi: 'T01', admin: 'AD01' };
    navigateTo(homeMap[state.currentUser.role] || 'A01', false);
  } else {
    navigateTo('A01', false);
  }
}

// Toast Notification System
function showToast(message, type = 'default', duration = 3800) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = `toast-item toast-item--${type}`;
  el.innerHTML = `
    <span>${escapeHtml(message)}</span>
    <button type="button" style="color:inherit;font-weight:800;padding:2px 6px;" aria-label="Tutup">×</button>
  `;
  el.querySelector('button').onclick = () => el.remove();
  container.appendChild(el);
  if (duration > 0) {
    setTimeout(() => {
      if (el.parentNode) el.remove();
    }, duration);
  }
}

// Modal Helper
function openModal(htmlContent) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-card">${htmlContent}</div>`;
  root.classList.remove('hidden');
  root.onclick = (e) => {
    if (e.target === root) closeModal();
  };
}

function closeModal() {
  const root = document.getElementById('modal-root');
  root.classList.add('hidden');
  root.innerHTML = '';
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Exact SIKAFUS Logo SVG (Matched to Figma Asset)
function renderBrandLogo(large = false) {
  const uid = 'sikafusGrad_' + Math.random().toString(36).slice(2, 7);
  return `
    <div class="brand-lockup">
      <svg class="brand-icon ${large ? 'brand-icon--lg' : ''}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="${uid}" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#4F46E5"/>
            <stop offset="55%" stop-color="#4674EC"/>
            <stop offset="100%" stop-color="#38BDF8"/>
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#${uid})"/>
        <path d="M14 28L32 16L50 28V48H38V35H26V48H14V28Z" stroke="#FFFFFF" stroke-width="3.6" stroke-linejoin="round"/>
        <line x1="28" y1="25" x2="36" y2="25" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="28" y1="30" x2="36" y2="30" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="32" y1="40" x2="32" y2="48" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="46" cy="46" r="11" fill="#FB923C" stroke="#FFFFFF" stroke-width="2.6"/>
        <path d="M41.5 46L44.5 49L51 42.5" stroke="#1E1B4B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <div class="brand-text">
        <span class="brand-title">SIKAFUS</span>
        <span class="brand-subtitle">Sistem Informasi<br/>Keluhan dan Aduan<br/>Fasilitas Kampus</span>
      </div>
    </div>
  `;
}

// Reusable Icons
const ICONS = {
  home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z"/></svg>`,
  report: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="16" x2="12" y2="16"/></svg>`,
  status: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/></svg>`,
  settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
  user: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  wrench: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
  lock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  image: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
  alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`
};

function getStatusBadgeClass(status) {
  if (status === 'Telah diperbaiki') return 'status-badge--fixed';
  if (status === 'Sedang diperbaiki') return 'status-badge--progress';
  return 'status-badge--unfixed';
}

// Top Header Renderer
function renderTopHeader(options = {}) {
  const { showBack = true, isAuth = false } = options;
  const user = state.currentUser;

  let roleLabel = '';
  let profileBtnLabel = 'Profil saya';
  let profileTarget = 'P06';
  if (user) {
    if (user.role === 'pelapor') {
      roleLabel = 'Pelapor · Civitas akademika';
      profileBtnLabel = 'Profil saya';
      profileTarget = 'P06';
    } else if (user.role === 'teknisi') {
      roleLabel = 'Teknisi · Terverifikasi';
      profileBtnLabel = 'Profil saya';
      profileTarget = 'T05';
    } else if (user.role === 'admin') {
      roleLabel = 'Admin · Terverifikasi';
      profileBtnLabel = 'Akun admin';
      profileTarget = 'AD06';
    }
  }

  return `
    <header class="top-header">
      <div class="top-header-inner">
        <div class="header-main-row">
          <div style="cursor:pointer;" onclick="${user ? `navigateTo('${user.role === 'pelapor' ? 'P01' : user.role === 'teknisi' ? 'T01' : 'AD01'}')` : `navigateTo('A01')`}">
            ${renderBrandLogo(false)}
          </div>
          <div class="header-actions">
            ${user ? `
              <button type="button" class="icon-circle-btn" title="Panduan & Bantuan" onclick="navigateTo('B01')">?</button>
              <button type="button" class="profile-chip-btn" onclick="navigateTo('${profileTarget}')">
                <span style="width:18px;height:18px;display:inline-flex;">${ICONS.user}</span>
                <span>${escapeHtml(profileBtnLabel)}</span>
              </button>
            ` : `
              <button type="button" class="text-link-btn" onclick="openAccountSwitcherModal()">Ganti akun</button>
            `}
          </div>
        </div>

        ${user ? `
          <div class="header-sub-row">
            <span class="role-pill">${escapeHtml(roleLabel)}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              ${showBack ? `<button type="button" class="back-btn" onclick="goBack()">← Kembali</button>` : ''}
              <button type="button" class="text-link-btn" onclick="openAccountSwitcherModal()">Ganti akun</button>
            </div>
          </div>
        ` : (showBack && state.screen !== 'A01' ? `
          <div class="header-sub-row">
            <button type="button" class="back-btn" onclick="goBack()">← Kembali</button>
          </div>
        ` : '')}
      </div>
    </header>
  `;
}

// Role Navigation Items (Exact match to Figma Mobile Bottom Bar & Desktop Sidebar)
function getRoleNavItems(role) {
  if (role === 'teknisi') {
    return [
      { id: 'T01', label: 'Beranda', icon: ICONS.home, activeScreens: ['T01'] },
      { id: 'T02', label: 'Tugas', icon: ICONS.report, activeScreens: ['T02', 'T03', 'T04'] },
      { id: 'P05', label: 'Status', icon: ICONS.status, activeScreens: ['P05'] },
      { id: 'T06', label: 'Pengaturan', icon: ICONS.settings, activeScreens: ['T06', 'T05', 'B01', 'B02', 'B03'] }
    ];
  }
  if (role === 'admin') {
    return [
      { id: 'AD01', label: 'Beranda', icon: ICONS.home, activeScreens: ['AD01'] },
      { id: 'AD02', label: 'Laporan', icon: ICONS.status, activeScreens: ['AD02', 'AD03', 'AD04'] },
      { id: 'AD05', label: 'Teknisi', icon: ICONS.report, activeScreens: ['AD05'] },
      { id: 'AD07', label: 'Akun', icon: ICONS.user, activeScreens: ['AD07'] },
      { id: 'AD06', label: 'Pengaturan', icon: ICONS.settings, activeScreens: ['AD06', 'B01', 'B02', 'B03'] }
    ];
  }
  return [
    { id: 'P01', label: 'Beranda', icon: ICONS.home, activeScreens: ['P01'] },
    { id: 'P02', label: 'Laporan', icon: ICONS.report, activeScreens: ['P02', 'P03', 'P04'] },
    { id: 'P05', label: 'Status', icon: ICONS.status, activeScreens: ['P05'] },
    { id: 'P07', label: 'Pengaturan', icon: ICONS.settings, activeScreens: ['P07', 'P06', 'B01', 'B02', 'B03'] }
  ];
}

function wrapAuthenticatedLayout(innerContent, showBack = true) {
  const user = state.currentUser;
  if (!user) {
    navigateTo('A01', false);
    return '';
  }
  const navItems = getRoleNavItems(user.role);
  const currentScreen = state.screen;

  const sidebarButtons = navItems.map(item => {
    const isActive = item.activeScreens.includes(currentScreen);
    return `
      <button type="button" class="sidebar-nav-btn ${isActive ? 'active' : ''}" onclick="navigateTo('${item.id}')">
        ${item.icon}
        <span>${escapeHtml(item.label)}</span>
      </button>
    `;
  }).join('');

  const bottomButtons = navItems.map(item => {
    const isActive = item.activeScreens.includes(currentScreen);
    return `
      <button type="button" class="nav-item-btn ${isActive ? 'active' : ''}" onclick="navigateTo('${item.id}')">
        ${item.icon}
        <span>${escapeHtml(item.label)}</span>
      </button>
    `;
  }).join('');

  return `
    ${renderTopHeader({ showBack })}
    <div class="workspace-layout">
      <aside class="desktop-sidebar" aria-label="Navigasi Utama">
        <div class="sidebar-card">
          <div style="margin-bottom:14px;">
            <div style="font-size:0.78rem;font-weight:700;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;">Menu Navigasi</div>
            <div style="font-weight:800;font-size:1rem;color:var(--text-main);margin-top:2px;">${escapeHtml(user.name)}</div>
            <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(user.email)}</div>
          </div>
          <nav class="sidebar-nav-list">
            ${sidebarButtons}
          </nav>
        </div>

        <div class="sidebar-card" style="background:var(--bg-soft);border-color:var(--border-color);">
          <div style="font-weight:800;font-size:0.9rem;color:var(--text-main);margin-bottom:4px;">Bantuan Layanan</div>
          <p style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:12px;">Panduan penggunaan, FAQ, atau kirim pertanyaan ke pengelola sarana.</p>
          <div style="display:flex;flex-direction:column;gap:6px;">
            <button type="button" class="btn btn--secondary btn--sm btn--full" onclick="navigateTo('B01')">Panduan Penggunaan</button>
            <button type="button" class="btn btn--soft btn--sm btn--full" onclick="navigateTo('B03')">Pusat Bantuan</button>
          </div>
        </div>
      </aside>

      <main class="main-content-area">
        ${innerContent}
      </main>
    </div>

    <nav class="mobile-bottom-nav" aria-label="Navigasi Bawah">
      ${bottomButtons}
    </nav>
  `;
}

/* ==========================================================================
   SCREEN RENDERERS: 01 — AKSES AKUN (A01 - A05)
   ========================================================================== */
function renderScreenA01() {
  const accounts = state.registeredAccounts || [];
  const hasAdmin = accounts.some(acc => acc.role === 'admin');

  return `
    ${renderTopHeader({ showBack: false, isAuth: true })}
    <div class="auth-wrapper">
      <section class="auth-card">
        <div class="eyebrow-label">01 MASUK / 02 KONFIRMASI PERAN</div>
        <h1 class="page-title">Masuk ke SIKAFUS</h1>
        <p class="page-subtitle">Gunakan email kampus dan kata sandi akun Anda untuk mengakses layanan pelaporan dan perbaikan fasilitas.</p>

        ${!hasAdmin ? `
          <div class="callout-box--warning callout-box" style="margin-top:16px;">
            <div style="font-weight:800;font-size:0.9rem;margin-bottom:4px;">Aktivasi Awal Publikasi</div>
            <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:10px;">Belum ada akun Admin utama yang terdaftar di sistem. Daftarkan akun pengelola resmi terlebih dahulu sebelum membuka layanan untuk publik.</p>
            <button type="button" class="btn btn--primary btn--sm" onclick="openInitialAdminSetupModal()">Daftarkan Admin Utama</button>
          </div>
        ` : ''}

        <form id="login-form" style="margin-top:20px;" onsubmit="handleLoginSubmit(event)">
          <div class="form-group">
            <label class="form-label" for="login-email">Email kampus <span class="req">*</span></label>
            <input class="form-input" id="login-email" type="email" required placeholder="nama@mhs.kampus.ac.id atau petugas@kampus.ac.id" value="${escapeHtml(state.pendingEmail)}" />
          </div>

          <div class="form-group">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <label class="form-label" for="login-password">Kata sandi <span class="req">*</span></label>
              <button type="button" class="text-link-btn" style="padding:2px 6px;font-size:0.82rem;" onclick="openForgotPasswordModal()">Lupa kata sandi?</button>
            </div>
            <input class="form-input" id="login-password" type="password" required minlength="6" placeholder="Masukkan kata sandi akun kampus" />
          </div>

          <button type="submit" class="btn btn--primary btn--full" style="margin-top:6px;">Masuk</button>
        </form>

        <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:0.83rem;">
          <span style="color:var(--text-secondary);">Belum punya akun pelapor?</span>
          <button type="button" class="text-link-btn" style="padding:0;" onclick="openPelaporRegisterModal()">Daftar akun civitas</button>
        </div>

        <div class="callout-box" style="margin-top:18px;">
          <div style="font-weight:800;font-size:0.9rem;margin-bottom:4px;">Khusus akses Admin dan Teknisi</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Admin dan Teknisi wajib menggunakan email resmi yang telah didaftarkan oleh pengelola kampus. Email kampus saja tidak memberi akses khusus.</p>
        </div>

        <div style="margin-top:12px;font-size:0.82rem;color:var(--text-secondary);">
          Peran dikonfirmasi setelah akun berhasil masuk.
          <button type="button" class="text-link-btn" style="padding:0 4px;" onclick="navigateTo('B03')">Kendala akun? Hubungi pengelola kampus.</button>
        </div>
      </section>

      <aside class="auth-showcase">
        <div class="card--soft">
          <h2 class="page-title" style="font-size:1.5rem;">Kampus terawat, bersama kita.</h2>
          <p class="page-subtitle">Laporkan kendalanya. Tindak lanjuti perbaikannya. Jaga kampus bersama.</p>
        </div>

        <div class="role-overview-card">
          <div class="role-overview-icon">${ICONS.user}</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Pelapor</div>
            <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:2px;">Mahasiswa, dosen, dan seluruh civitas akademika yang melaporkan kendala fasilitas.</p>
          </div>
        </div>

        <div class="role-overview-card">
          <div class="role-overview-icon">${ICONS.wrench}</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Teknisi terdaftar</div>
            <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:2px;">Menangani tugas, memperbarui progres, dan menyertakan bukti hasil perbaikan.</p>
          </div>
        </div>

        <div class="role-overview-card">
          <div class="role-overview-icon">${ICONS.lock}</div>
          <div>
            <div style="font-weight:800;font-size:0.96rem;">Admin terdaftar</div>
            <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:2px;">Kelola laporan, akun terdaftar, prioritas, dan penugasan teknisi.</p>
          </div>
        </div>

        <div style="font-size:0.82rem;font-weight:700;color:var(--text-secondary);text-align:center;">Satu layanan · Akses sesuai peran</div>
      </aside>
    </div>
  `;
}

function renderScreenA02() {
  const email = state.pendingEmail;
  if (!email) {
    navigateTo('A01', false);
    return '';
  }
  return `
    ${renderTopHeader({ showBack: true, isAuth: true })}
    <div class="auth-wrapper" style="grid-template-columns:1fr;max-width:680px;">
      <section class="auth-card">
        <div class="eyebrow-label">01 MASUK / 02 KONFIRMASI PERAN</div>
        <h1 class="page-title">Anda masuk sebagai siapa?</h1>
        <p class="page-subtitle">Pilih peran sesuai akun <strong>${escapeHtml(email)}</strong>.</p>

        <div style="display:flex;flex-direction:column;gap:14px;margin-top:20px;">
          <div class="card" style="padding:18px;">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
              <span style="color:var(--primary);width:22px;height:22px;">${ICONS.user}</span>
              <span style="font-weight:800;font-size:1.1rem;">Pelapor</span>
            </div>
            <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Mahasiswa, dosen & civitas. Buat laporan, pantau progres, konfirmasi hasil perbaikan.</p>
            <button type="button" class="btn btn--primary btn--full" onclick="selectConfirmedRole('pelapor')">Lanjut sebagai pelapor</button>
          </div>

          <div class="card" style="padding:18px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="color:var(--primary);width:22px;height:22px;">${ICONS.wrench}</span>
                <span style="font-weight:800;font-size:1.1rem;">Teknisi</span>
              </div>
              <span class="status-badge status-badge--progress">Email terdaftar</span>
            </div>
            <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Email Teknisi terdaftar. Ambil tugas, perbarui progres dan unggah bukti perbaikan.</p>
            <button type="button" class="btn btn--secondary btn--full" onclick="selectConfirmedRole('teknisi')">Verifikasi akses teknisi</button>
          </div>

          <div class="card" style="padding:18px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <div style="display:flex;align-items:center;gap:10px;">
                <span style="color:var(--primary);width:22px;height:22px;">${ICONS.lock}</span>
                <span style="font-weight:800;font-size:1.1rem;">Admin</span>
              </div>
              <span class="status-badge status-badge--progress">Email terdaftar</span>
            </div>
            <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Email Admin terdaftar. Kelola laporan, akun terdaftar, prioritas dan penugasan teknisi.</p>
            <button type="button" class="btn btn--secondary btn--full" onclick="selectConfirmedRole('admin')">Verifikasi akses admin</button>
          </div>
        </div>

        <div class="callout-box" style="margin-top:18px;">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Admin dan Teknisi: email terdaftar.</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);">Izin mengikuti peran yang didaftarkan pengelola. Memilih peran saja tidak memberi akses.</p>
        </div>

        <div style="margin-top:16px;text-align:center;">
          <button type="button" class="text-link-btn" onclick="navigateTo('A01')">Kembali ke login</button>
        </div>
      </section>
    </div>
  `;
}

function renderScreenOtpVerification(targetRole) {
  const isTech = targetRole === 'teknisi';
  const email = state.pendingEmail;
  if (!email) {
    navigateTo('A01', false);
    return '';
  }
  const title = isTech ? 'Verifikasi akun teknisi' : 'Verifikasi akun admin';
  const eyebrow = isTech ? 'AKSES / VERIFIKASI TEKNISI' : 'AKSES / VERIFIKASI ADMIN';
  const roleDesc = isTech ? 'Teknisi · Tim sarana' : 'Admin · Pengelola sarana';
  const btnText = isTech ? 'Verifikasi & lanjut sebagai teknisi' : 'Verifikasi & lanjut sebagai admin';

  return `
    ${renderTopHeader({ showBack: true, isAuth: true })}
    <div class="auth-wrapper" style="grid-template-columns:1fr;max-width:640px;">
      <section class="auth-card">
        <div class="eyebrow-label">${eyebrow}</div>
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">Konfirmasi email terdaftar sebelum mengakses fitur ${isTech ? 'teknisi' : 'admin'}.</p>

        <div class="callout-box" style="margin-top:18px;">
          <div style="font-size:0.78rem;font-weight:700;color:var(--primary);margin-bottom:2px;">Peran yang diverifikasi</div>
          <div style="font-weight:800;font-size:0.98rem;">${roleDesc}</div>
          <div style="font-size:0.88rem;font-weight:700;color:var(--text-main);margin-top:2px;">${escapeHtml(email)}</div>
          <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:4px;">Email dan izin peran harus sesuai data pengelola kampus.</p>
        </div>

        <form style="margin-top:20px;" onsubmit="handleOtpSubmit(event, '${targetRole}')">
          <div class="form-group">
            <label class="form-label">Masukkan kode verifikasi <span class="req">*</span></label>
            <p class="form-hint">Masukkan 6 digit kode yang dikirim ke email terdaftar Anda (Kode aktif sesi ini: <strong>${state.generatedOtp}</strong>).</p>
            <div class="otp-grid" style="margin-top:8px;">
              ${state.otpInput.map((digit, idx) => `
                <input
                  type="text"
                  inputmode="numeric"
                  maxlength="1"
                  class="otp-digit"
                  id="otp-box-${idx}"
                  value="${escapeHtml(digit)}"
                  oninput="handleOtpDigitInput(${idx}, this.value)"
                  onkeydown="handleOtpKeyDown(${idx}, event)"
                  aria-label="Digit kode ${idx + 1}"
                />
              `).join('')}
            </div>
            ${state.otpError ? `<div style="color:#DC2626;font-size:0.83rem;font-weight:700;margin-top:6px;">${escapeHtml(state.otpError)}</div>` : ''}
          </div>

          <div class="btn-group">
            <button type="submit" class="btn btn--primary btn--full">${btnText}</button>
            <button type="button" class="btn btn--secondary btn--full" onclick="resendOtpCode()">Kirim ulang kode</button>
          </div>
        </form>

        <div style="margin-top:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <button type="button" class="text-link-btn" onclick="navigateTo('A02')">Kembali ke pilihan peran</button>
          <button type="button" class="text-link-btn" onclick="autoFillOtp()">Isi otomatis kode</button>
        </div>

        <div class="callout-box" style="margin-top:16px;">
          <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Akses sesuai peran</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);">Verifikasi email tidak membuat izin baru. Sistem tetap memeriksa apakah akun terdaftar sebagai ${isTech ? 'teknisi' : 'admin'}. Jangan bagikan kode verifikasi kepada siapa pun.</p>
        </div>
      </section>
    </div>
  `;
}

function renderScreenA05() {
  return `
    ${renderTopHeader({ showBack: true, isAuth: true })}
    <div class="auth-wrapper" style="grid-template-columns:1fr;max-width:600px;">
      <section class="auth-card">
        <div class="status-badge status-badge--danger" style="margin-bottom:12px;">Akses Ditolak</div>
        <h1 class="page-title">Akses peran belum tersedia</h1>
        <p class="page-subtitle">Email <strong>${escapeHtml(state.pendingEmail || 'akun ini')}</strong> belum terdaftar untuk peran Admin atau Teknisi. Pemilihan peran tidak otomatis memberikan izin akses.</p>

        <div class="callout-box--warning callout-box" style="margin-top:18px;">
          <div style="font-weight:800;font-size:0.9rem;margin-bottom:4px;">Gunakan email terdaftar sesuai peran yang dituju.</div>
          <p style="font-size:0.84rem;color:var(--text-secondary);">Jika Anda petugas resmi, hubungi pengelola kampus untuk pendaftaran email dan pemberian izin. Jangan bagikan kata sandi.</p>
        </div>

        <div class="btn-group" style="margin-top:20px;">
          <button type="button" class="btn btn--primary btn--full" onclick="openAccountSwitcherModal()">Ganti akun</button>
          <button type="button" class="btn btn--secondary btn--full" onclick="selectConfirmedRole('pelapor')">Lanjut sebagai pelapor</button>
        </div>
      </section>
    </div>
  `;
}

/* ==========================================================================
   SCREEN RENDERERS: 02 — PELAPOR (P01 - P07)
   ========================================================================== */
function renderScreenP01() {
  const totalReports = state.reports.length;
  const inProgressCount = state.reports.filter(r => r.status === 'Sedang diperbaiki').length;
  const fixedCount = state.reports.filter(r => r.status === 'Telah diperbaiki').length;

  const content = `
    <div>
      <h1 class="page-title">Selamat datang!</h1>
      <p class="page-subtitle">Untuk mahasiswa, dosen, dan seluruh civitas akademika.</p>
    </div>

    <section class="pelapor-hero">
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="font-size:1.5rem;font-weight:800;letter-spacing:-0.02em;color:var(--text-main);">SIKAFUS</div>
        <h2 style="font-size:1.65rem;font-weight:700;line-height:1.25;color:var(--text-main);">Ada laporan hari ini?</h2>
        <p style="font-size:0.95rem;color:var(--text-secondary);">Sampaikan kendala fasilitas dengan mudah.</p>
        <div class="btn-group btn-group--row" style="margin-top:4px;">
          <button type="button" class="btn btn--primary" onclick="navigateTo('P02')">Buat Laporan</button>
          <button type="button" class="btn btn--secondary" onclick="navigateTo('P05')">Lihat status kampus</button>
        </div>
      </div>

      <div class="pelapor-hero-subcard">
        <div style="width:48px;height:48px;">
          <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="heroMiniGrad" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#4F46E5"/>
                <stop offset="100%" stop-color="#38BDF8"/>
              </linearGradient>
            </defs>
            <rect width="64" height="64" rx="16" fill="url(#heroMiniGrad)"/>
            <path d="M14 28L32 16L50 28V48H38V35H26V48H14V28Z" stroke="#FFFFFF" stroke-width="3.6" stroke-linejoin="round"/>
            <line x1="28" y1="25" x2="36" y2="25" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
            <line x1="28" y1="30" x2="36" y2="30" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round"/>
            <circle cx="46" cy="46" r="11" fill="#FB923C" stroke="#FFFFFF" stroke-width="2.6"/>
            <path d="M41.5 46L44.5 49L51 42.5" stroke="#1E1B4B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <div style="font-weight:800;font-size:1.1rem;color:var(--text-main);">Kampus nyaman,<br/>kita jaga bersama.</div>
        <p style="font-size:0.86rem;color:var(--text-secondary);">Satu laporan kecil darimu bisa membawa perubahan untuk semua.</p>
      </div>
    </section>

    <section class="grid-3">
      <div class="kpi-strip-card kpi-strip-card--unfixed">
        <div class="kpi-number">${totalReports}</div>
        <div>
          <div style="font-weight:800;font-size:0.92rem;">Total Laporan Kampus</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Tercatat aktif di sistem</div>
        </div>
      </div>
      <div class="kpi-strip-card kpi-strip-card--progress">
        <div class="kpi-number" style="color:var(--primary);">${inProgressCount}</div>
        <div>
          <div style="font-weight:800;font-size:0.92rem;color:var(--primary);">Sedang Diperbaiki</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Ditangani tim teknisi</div>
        </div>
      </div>
      <div class="kpi-strip-card kpi-strip-card--fixed">
        <div class="kpi-number">${fixedCount}</div>
        <div>
          <div style="font-weight:800;font-size:0.92rem;">Telah Diperbaiki</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Fasilitas siap digunakan</div>
        </div>
      </div>
    </section>
  `;
  return wrapAuthenticatedLayout(content, false);
}

function renderScreenP02() {
  const d = state.draftReport;
  const resolvedFacility = d.facility === 'Lainnya' ? d.customFacility.trim() : d.facility;
  const resolvedLocation = d.location === 'Lokasi Lainnya' ? d.customLocation.trim() : d.location;
  const isReady = Boolean(d.photoUrl && resolvedFacility && resolvedLocation);

  const content = `
    <div>
      <div class="breadcrumb-text">Laporan / Buat laporan</div>
      <h1 class="page-title">Buat Laporan</h1>
      <p class="page-subtitle">Tambahkan foto, pilih fasilitas, lalu tentukan lokasi kerusakannya.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="form-group">
          <label class="form-label">Foto kerusakan <span class="req">*</span></label>
          <p class="form-hint">Tunjukkan kondisi fasilitas yang rusak secara jelas.</p>

          ${d.photoUrl ? `
            <div class="photo-preview-box">
              <img src="${d.photoUrl}" alt="Pratinjau foto kerusakan fasilitas" />
              <div class="photo-preview-bar">
                <span style="font-size:0.82rem;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(d.photoName || 'foto-kerusakan.jpg')}</span>
                <div style="display:flex;gap:6px;">
                  <label class="btn btn--soft btn--sm" style="cursor:pointer;">
                    Ganti foto
                    <input type="file" accept="image/*" class="hidden" onchange="handleReportPhotoUpload(event)" />
                  </label>
                  <button type="button" class="btn btn--secondary btn--sm" onclick="removeDraftPhoto()">Hapus</button>
                </div>
              </div>
            </div>
          ` : `
            <label class="upload-dropzone" for="report-photo-input">
              <div class="upload-icon-box">${ICONS.image}</div>
              <div style="font-weight:800;font-size:0.95rem;">Unggah Foto Kerusakan</div>
              <div style="font-size:0.83rem;color:var(--text-secondary);">Pilih foto dari galeri atau ambil langsung melalui kamera perangkat</div>
              <span class="btn btn--primary btn--sm" style="margin-top:4px;">Pilih Foto</span>
              <span style="font-size:0.78rem;color:var(--text-muted);">JPG, PNG, atau WEBP · Maks. 5 MB</span>
              <input id="report-photo-input" type="file" accept="image/*" class="hidden" onchange="handleReportPhotoUpload(event)" />
            </label>
          `}
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Cek laporan sebelum mengirim</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-bottom:8px;">Fasilitas sudah dilaporkan? Buka Status untuk mengikuti laporan yang sama agar tidak terjadi duplikasi.</p>
          <button type="button" class="btn btn--secondary btn--sm" onclick="navigateTo('P05')">Buka Status Kampus</button>
        </div>
      </section>

      <section class="card">
        <div class="form-group">
          <label class="form-label">Jenis fasilitas <span class="req">*</span></label>
          <p class="form-hint">Pilih salah satu fasilitas yang mengalami kendala.</p>
          <div class="chip-grid" style="margin-top:4px;">
            ${FACILITY_OPTIONS.map(fac => `
              <button type="button" class="choice-chip ${d.facility === fac ? 'selected' : ''}" onclick="setDraftFacility('${escapeHtml(fac)}')">${escapeHtml(fac)}</button>
            `).join('')}
          </div>
          ${d.facility === 'Lainnya' ? `
            <input class="form-input" style="margin-top:10px;" type="text" placeholder="Tuliskan nama fasilitas..." value="${escapeHtml(d.customFacility)}" oninput="state.draftReport.customFacility = this.value; saveState();" />
          ` : ''}
        </div>

        <div class="form-group">
          <label class="form-label">Tempat kerusakan <span class="req">*</span></label>
          <p class="form-hint">Pilih lokasi ruangan atau area fasilitas berada.</p>
          <div class="chip-grid" style="margin-top:4px;">
            ${LOCATION_OPTIONS.map(loc => `
              <button type="button" class="choice-chip ${d.location === loc ? 'selected' : ''}" onclick="setDraftLocation('${escapeHtml(loc)}')">${escapeHtml(loc)}</button>
            `).join('')}
            <button type="button" class="choice-chip ${d.location === 'Lokasi Lainnya' ? 'selected' : ''}" onclick="setDraftLocation('Lokasi Lainnya')">Lokasi Lainnya</button>
          </div>
          ${d.location === 'Lokasi Lainnya' ? `
            <input class="form-input" style="margin-top:10px;" type="text" placeholder="Tuliskan nama ruang / gedung..." value="${escapeHtml(d.customLocation)}" oninput="state.draftReport.customLocation = this.value; saveState();" />
          ` : ''}
        </div>

        <div class="form-group">
          <label class="form-label" for="draft-desc">Deskripsi kerusakan</label>
          <textarea class="form-textarea" id="draft-desc" placeholder="Jelaskan detail kerusakan yang ditemukan, misalnya kondisi perangkat atau bagian yang rusak..." oninput="state.draftReport.description = this.value; saveState();">${escapeHtml(d.description)}</textarea>
        </div>

        <div class="btn-group btn-group--row">
          <button type="button" class="btn btn--secondary" onclick="navigateTo('P01')">Batal</button>
          <button type="button" class="btn btn--primary" style="flex:1;" onclick="proceedToReviewReport()">Tinjau laporan</button>
        </div>
        ${!isReady ? `<p style="font-size:0.8rem;color:var(--text-secondary);margin-top:8px;">Lengkapi foto kerusakan, jenis fasilitas, dan lokasi sebelum meninjau.</p>` : ''}
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenP03() {
  const d = state.draftReport;
  const resolvedFacility = d.facility === 'Lainnya' ? (d.customFacility.trim() || 'Fasilitas Lainnya') : (d.facility || 'Belum dipilih');
  const resolvedLocation = d.location === 'Lokasi Lainnya' ? (d.customLocation.trim() || 'Lokasi Lainnya') : (d.location || 'Belum dipilih');
  const allChecked = d.check1 && d.check2 && d.check3;

  const content = `
    <div>
      <div class="breadcrumb-text">Laporan / Buat laporan / Konfirmasi</div>
      <h1 class="page-title">Pastikan laporanmu benar</h1>
      <p class="page-subtitle">Periksa foto dan informasi agar teknisi dapat menindaklanjuti kerusakan.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="section-heading" style="margin-bottom:12px;">Ringkasan Laporan</div>
        ${d.photoUrl ? `
          <div class="photo-preview-box" style="margin-bottom:14px;">
            <img src="${d.photoUrl}" alt="Foto bukti laporan" />
          </div>
        ` : ''}
        <div class="kv-table">
          <div class="kv-row">
            <span class="kv-key">Jenis fasilitas</span>
            <span class="kv-val">${escapeHtml(resolvedFacility)}</span>
          </div>
          <div class="kv-row">
            <span class="kv-key">Lokasi kerusakan</span>
            <span class="kv-val">${escapeHtml(resolvedLocation)}</span>
          </div>
          <div class="kv-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
            <span class="kv-key">Deskripsi kerusakan</span>
            <span style="font-weight:600;color:var(--text-main);">${escapeHtml(d.description.trim() || `${resolvedFacility} mengalami kerusakan di ${resolvedLocation}.`)}</span>
          </div>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="callout-box--warning callout-box" style="display:flex;gap:12px;align-items:flex-start;">
          <div style="width:24px;height:24px;color:#D97706;flex-shrink:0;margin-top:2px;">${ICONS.alert}</div>
          <div>
            <div style="font-weight:800;font-size:0.95rem;margin-bottom:4px;">Laporkan kondisi nyata, bukan candaan</div>
            <p style="font-size:0.83rem;color:var(--text-secondary);">Laporan fiktif atau foto rekayasa dapat menghambat penanganan fasilitas yang benar-benar rusak. Pastikan foto menunjukkan kondisi asli dan kerusakan memang terjadi.</p>
          </div>
        </div>

        <div style="font-weight:800;font-size:0.95rem;">Centang ketiga pernyataan untuk melanjutkan:</div>

        <label class="check-card ${d.check1 ? 'checked' : ''}">
          <input type="checkbox" ${d.check1 ? 'checked' : ''} onchange="toggleDraftCheck('check1', this.checked)" />
          <div>
            <div style="font-weight:800;font-size:0.9rem;">Foto sesuai kondisi asli</div>
            <div style="font-size:0.82rem;color:var(--text-secondary);">Foto yang saya unggah menunjukkan fasilitas yang saya laporkan, tanpa rekayasa.</div>
          </div>
        </label>

        <label class="check-card ${d.check2 ? 'checked' : ''}">
          <input type="checkbox" ${d.check2 ? 'checked' : ''} onchange="toggleDraftCheck('check2', this.checked)" />
          <div>
            <div style="font-weight:800;font-size:0.9rem;">Kerusakan benar-benar terjadi</div>
            <div style="font-size:0.82rem;color:var(--text-secondary);">Laporan ini berdasarkan kondisi nyata, bukan fiktif atau candaan iseng.</div>
          </div>
        </label>

        <label class="check-card ${d.check3 ? 'checked' : ''}">
          <input type="checkbox" ${d.check3 ? 'checked' : ''} onchange="toggleDraftCheck('check3', this.checked)" />
          <div>
            <div style="font-weight:800;font-size:0.9rem;">Fasilitas dan lokasi sudah tepat</div>
            <div style="font-size:0.82rem;color:var(--text-secondary);">Jenis fasilitas, tempat, dan deskripsi kerusakan sudah saya periksa kembali.</div>
          </div>
        </label>

        <p style="font-size:0.8rem;color:var(--text-secondary);">Laporan belum dikirim. Teknisi akan memeriksa kondisi sebelum memperbarui progres.</p>

        <div class="btn-group btn-group--row">
          <button type="button" class="btn btn--secondary" onclick="navigateTo('P02')">Periksa kembali</button>
          <button type="button" class="btn btn--primary" style="flex:1;" ${allChecked ? '' : 'disabled'} onclick="submitFinalReport()">Konfirmasi & kirim</button>
        </div>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenP04() {
  const rep = state.reports.find(r => r.id === state.lastSubmittedReportId) || state.reports[0];
  if (!rep) {
    navigateTo('P01', false);
    return '';
  }

  const content = `
    <div style="max-width:640px;margin:0 auto;width:100%;">
      <section class="card" style="padding:26px;">
        <div class="status-badge status-badge--fixed" style="margin-bottom:12px;">Terkirim ke Sistem Kampus</div>
        <h1 class="page-title">Laporan berhasil dikirim!</h1>
        <p class="page-subtitle">Laporan Anda telah tercatat dan masuk ke antrean penanganan tim sarana kampus.</p>

        <div class="callout-box" style="margin-top:18px;">
          <div class="kv-table">
            <div class="kv-row">
              <span class="kv-key">Nomor laporan</span>
              <span class="kv-val" style="color:var(--primary);">#${escapeHtml(rep.id)}</span>
            </div>
            <div class="kv-row">
              <span class="kv-key">Fasilitas</span>
              <span class="kv-val">${escapeHtml(rep.title)}</span>
            </div>
            <div class="kv-row">
              <span class="kv-key">Lokasi</span>
              <span class="kv-val">${escapeHtml(rep.location)}</span>
            </div>
            <div class="kv-row">
              <span class="kv-key">Status saat ini</span>
              <span class="kv-val"><span class="status-badge ${getStatusBadgeClass(rep.status)}">${escapeHtml(rep.status)}</span></span>
            </div>
          </div>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:10px;">Menunggu penugasan teknisi. Pantau progres melalui halaman Status.</p>
        </div>

        <div class="btn-group btn-group--row" style="margin-top:20px;">
          <button type="button" class="btn btn--primary" style="flex:1;" onclick="navigateTo('P01')">Kembali ke beranda</button>
          <button type="button" class="btn btn--secondary" style="flex:1;" onclick="navigateTo('P05')">Lihat status laporan</button>
        </div>

        <p style="font-size:0.8rem;color:var(--text-secondary);margin-top:14px;text-align:center;">Tidak perlu mengirim ulang laporan untuk fasilitas dan kendala yang sama.</p>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, false);
}

function renderScreenP05() {
  const query = state.pelaporSearch.trim().toLowerCase();
  const locFilter = state.pelaporLocationFilter;
  const scope = state.pelaporScope;
  const statusFilter = state.pelaporStatusFilter;

  const scopedReports = state.reports.filter(r => {
    if (scope === 'mine' && !r.isMine) return false;
    if (locFilter !== 'Semua lokasi' && r.location !== locFilter) return false;
    if (query) {
      const hay = `${r.id} ${r.title} ${r.facility} ${r.location} ${r.assignee} ${r.description}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  const countAll = scopedReports.length;
  const countUnfixed = scopedReports.filter(r => r.status === 'Belum diperbaiki').length;
  const countProgress = scopedReports.filter(r => r.status === 'Sedang diperbaiki').length;
  const countFixed = scopedReports.filter(r => r.status === 'Telah diperbaiki').length;

  const visibleReports = scopedReports.filter(r => {
    if (statusFilter === 'Semua') return true;
    return r.status === statusFilter;
  });

  const allLocations = ['Semua lokasi', ...Array.from(new Set(state.reports.map(r => r.location)))];

  const content = `
    <div>
      <h1 class="page-title">Status Laporan</h1>
      <p class="page-subtitle">Lihat laporan seluruh kampus. Cek fasilitas dan lokasi agar tidak membuat laporan yang sama.</p>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:14px;">
      <div class="grid-2">
        <div class="search-box">
          ${ICONS.search}
          <input class="form-input" type="search" placeholder="Cari fasilitas, nomor #SK, atau lokasi..." value="${escapeHtml(state.pelaporSearch)}" oninput="state.pelaporSearch = this.value; saveState(); render();" />
        </div>

        <select class="form-select" aria-label="Filter lokasi" onchange="state.pelaporLocationFilter = this.value; saveState(); render();">
          ${allLocations.map(loc => `<option value="${escapeHtml(loc)}" ${locFilter === loc ? 'selected' : ''}>${escapeHtml(loc)}</option>`).join('')}
        </select>
      </div>

      <div class="segmented-control">
        <button type="button" class="segmented-btn ${scope === 'all' ? 'active' : ''}" onclick="state.pelaporScope = 'all'; saveState(); render();">Semua pengguna</button>
        <button type="button" class="segmented-btn ${scope === 'mine' ? 'active' : ''}" onclick="state.pelaporScope = 'mine'; saveState(); render();">Laporan saya</button>
      </div>

      <div class="filter-pills-row">
        <button type="button" class="filter-pill ${statusFilter === 'Semua' ? 'active' : ''}" onclick="state.pelaporStatusFilter = 'Semua'; saveState(); render();">Semua (${countAll})</button>
        <button type="button" class="filter-pill ${statusFilter === 'Belum diperbaiki' ? 'active' : ''}" onclick="state.pelaporStatusFilter = 'Belum diperbaiki'; saveState(); render();">Belum diperbaiki (${countUnfixed})</button>
        <button type="button" class="filter-pill ${statusFilter === 'Sedang diperbaiki' ? 'active' : ''}" onclick="state.pelaporStatusFilter = 'Sedang diperbaiki'; saveState(); render();">Sedang diperbaiki (${countProgress})</button>
        <button type="button" class="filter-pill ${statusFilter === 'Telah diperbaiki' ? 'active' : ''}" onclick="state.pelaporStatusFilter = 'Telah diperbaiki'; saveState(); render();">Telah diperbaiki (${countFixed})</button>
      </div>

      <div style="font-size:0.84rem;font-weight:700;color:var(--text-secondary);">Hasil ${visibleReports.length} laporan ditampilkan</div>
    </section>

    ${visibleReports.length === 0 ? `
      <section class="card" style="text-align:center;padding:32px 20px;">
        <div style="font-weight:800;font-size:1.05rem;margin-bottom:6px;">Tidak ada laporan yang cocok</div>
        <p style="font-size:0.86rem;color:var(--text-secondary);margin-bottom:14px;">Ubah kata kunci pencarian, lokasi, atau status untuk melihat laporan lainnya.</p>
        <button type="button" class="btn btn--secondary btn--sm" onclick="resetPelaporFilters()">Atur ulang filter</button>
      </section>
    ` : `
      <section class="grid-2">
        ${visibleReports.map(rep => `
          <article class="report-card">
            <div class="report-card-top">
              <div>
                <div class="report-ticket-id">#${escapeHtml(rep.id)} ${rep.assignee ? `· ${escapeHtml(rep.assignee)}` : '· Belum ditugaskan'}</div>
                <h3 class="report-title">${escapeHtml(rep.title)}</h3>
              </div>
              <span class="status-badge ${getStatusBadgeClass(rep.status)}">${escapeHtml(rep.status)}</span>
            </div>

            <div class="report-meta">
              <span>📍 ${escapeHtml(rep.location)}</span>
              <span>👤 ${rep.isMine ? 'Anda' : 'Pengguna lain'}</span>
              <span>🕒 ${escapeHtml(rep.createdAt)}</span>
            </div>

            <div class="report-divider"></div>

            <div class="report-card-footer">
              <button type="button" class="btn btn--soft btn--sm" onclick="toggleFollowReport('${rep.id}')">
                ${rep.followedByMe ? `✓ Diikuti (${rep.followers})` : `+ Ikuti laporan (${rep.followers})`}
              </button>
              <button type="button" class="btn btn--secondary btn--sm" onclick="openReportDetailModal('${rep.id}')">Detail</button>
            </div>
          </article>
        `).join('')}
      </section>
    `}
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenP06() {
  const user = state.currentUser;
  const content = `
    <div>
      <div class="breadcrumb-text">Akun / Profil pelapor</div>
      <h1 class="page-title">Profil Saya</h1>
      <p class="page-subtitle">Kelola informasi pribadi dan keamanan akun pelapor Anda.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
          <div style="width:54px;height:54px;border-radius:50%;background:var(--bg-soft);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.25rem;">
            ${escapeHtml(user.name.charAt(0).toUpperCase())}
          </div>
          <div>
            <div style="font-weight:800;font-size:1.15rem;">${escapeHtml(user.name)}</div>
            <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(user.username || '@civitas')} · ${escapeHtml(user.email)}</div>
            <span class="status-badge status-badge--progress" style="margin-top:6px;">Pelapor</span>
          </div>
        </div>

        <div class="btn-group">
          <button type="button" class="btn btn--primary btn--full" onclick="openEditProfileModal()">Edit profil</button>
          <button type="button" class="btn btn--secondary btn--full" onclick="openChangePasswordModal()">Ubah kata sandi</button>
          <button type="button" class="btn btn--soft btn--full" style="color:#DC2626;" onclick="openLogoutConfirmModal()">Keluar akun</button>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div class="section-heading">Informasi akun</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);">Informasi institusi terhubung dengan akun kampus Anda.</p>
        </div>

        <div class="kv-table">
          <div class="kv-row"><span class="kv-key">Nama lengkap</span><span class="kv-val">${escapeHtml(user.name)}</span></div>
          <div class="kv-row"><span class="kv-key">NIM / NIP</span><span class="kv-val">${escapeHtml(user.nimNip || '-')}</span></div>
          <div class="kv-row"><span class="kv-key">Email kampus</span><span class="kv-val">${escapeHtml(user.email)}</span></div>
          <div class="kv-row"><span class="kv-key">Status civitas</span><span class="kv-val">${escapeHtml(user.civitasStatus || 'Mahasiswa')}</span></div>
          <div class="kv-row"><span class="kv-key">Unit / program studi</span><span class="kv-val">${escapeHtml(user.unit || 'Civitas Kampus')}</span></div>
          <div class="kv-row"><span class="kv-key">Peran akun</span><span class="kv-val">Pelapor</span></div>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Privasi dan keamanan akun</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);margin-bottom:8px;">Profil pribadi tidak ditampilkan di daftar laporan publik. Email kampus dan peran akun hanya dapat diubah melalui pengelola.</p>
          <button type="button" class="text-link-btn" style="padding:0;" onclick="navigateTo('B03')">Hubungi pengelola kampus →</button>
        </div>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenP07() {
  const n = state.notifications;
  const content = `
    <div>
      <h1 class="page-title">Pengaturan</h1>
      <p class="page-subtitle">Atur preferensi aplikasi, keamanan akun, dan akses bantuan dalam satu tempat.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Akun & keamanan</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="navigateTo('P06')">
            <div>
              <div class="settings-row-title">Profil saya</div>
              <div class="settings-row-desc">Lihat identitas civitas dan ubah nama tampilan</div>
            </div>
            <span class="settings-value-pill">Buka</span>
          </button>
          <button type="button" class="settings-row" onclick="openChangePasswordModal()">
            <div>
              <div class="settings-row-title">Ubah kata sandi</div>
              <div class="settings-row-desc">Perbarui kata sandi keamanan akun kampus</div>
            </div>
            <span class="settings-value-pill">Ubah</span>
          </button>
        </div>

        <div class="section-heading" style="margin-top:6px;">Preferensi aplikasi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="toggleNotificationPref('pelaporProgress')">
            <div>
              <div class="settings-row-title">Notifikasi progres</div>
              <div class="settings-row-desc">Pemberitahuan saat status laporan diperbarui teknisi</div>
            </div>
            <span class="settings-value-pill">${n.pelaporProgress ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="toggleNotificationPref('pelaporEmail')">
            <div>
              <div class="settings-row-title">Notifikasi email</div>
              <div class="settings-row-desc">Kirim ringkasan penyelesaian ke email kampus</div>
            </div>
            <span class="settings-value-pill">${n.pelaporEmail ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleThemePref()">
            <div>
              <div class="settings-row-title">Tampilan</div>
              <div class="settings-row-desc">Sesuaikan tema terang atau gelap perangkat</div>
            </div>
            <span class="settings-value-pill">${state.theme === 'dark' ? 'Gelap' : 'Cerah'}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleLanguagePref()">
            <div>
              <div class="settings-row-title">Bahasa aplikasi</div>
              <div class="settings-row-desc">Pilihan bahasa antarmuka layanan</div>
            </div>
            <span class="settings-value-pill">${escapeHtml(state.language)}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleTextSizePref()">
            <div>
              <div class="settings-row-title">Ukuran teks</div>
              <div class="settings-row-desc">Keterbacaan teks di layar desktop & seluler</div>
            </div>
            <span class="settings-value-pill">${state.textSize === 'large' ? 'Besar' : 'Standar'}</span>
          </button>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Bantuan & informasi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="navigateTo('B01')">
            <div>
              <div class="settings-row-title">Panduan penggunaan</div>
              <div class="settings-row-desc">Panduan Pelapor, Admin & Teknisi</div>
            </div>
            <span class="settings-value-pill">Lihat</span>
          </button>
          <button type="button" class="settings-row" onclick="navigateTo('B03')">
            <div>
              <div class="settings-row-title">Pusat bantuan</div>
              <div class="settings-row-desc">Kirim pertanyaan kepada pengelola kampus</div>
            </div>
            <span class="settings-value-pill">Buka</span>
          </button>
          <button type="button" class="settings-row" onclick="navigateTo('B02')">
            <div>
              <div class="settings-row-title">FAQ</div>
              <div class="settings-row-desc">Temukan jawaban pertanyaan yang sering diajukan</div>
            </div>
            <span class="settings-value-pill">Baca</span>
          </button>
          <button type="button" class="settings-row" onclick="openAboutAppModal()">
            <div>
              <div class="settings-row-title">Tentang aplikasi</div>
              <div class="settings-row-desc">Informasi layanan pelaporan fasilitas kampus</div>
            </div>
            <span class="settings-value-pill">Info</span>
          </button>
        </div>

        <div class="section-heading" style="margin-top:6px;">Privasi & sesi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="openPrivacyInfoModal()">
            <div>
              <div class="settings-row-title">Privasi data</div>
              <div class="settings-row-desc">Perlindungan identitas civitas pada daftar publik</div>
            </div>
            <span class="settings-value-pill">Detail</span>
          </button>
          <button type="button" class="settings-row" onclick="openSessionsModal()">
            <div>
              <div class="settings-row-title">Perangkat & sesi</div>
              <div class="settings-row-desc">${state.sessions.length} sesi terhubung</div>
            </div>
            <span class="settings-value-pill">Kelola</span>
          </button>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Informasi akun terkelola</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);">Email dan peran akun hanya dapat diubah melalui pengelola kampus.</p>
        </div>

        <button type="button" class="btn btn--soft btn--full" style="color:#DC2626;" onclick="openLogoutConfirmModal()">Keluar akun</button>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

/* ==========================================================================
   SCREEN RENDERERS: 03 — TEKNISI (T01 - T06)
   ========================================================================== */
function renderScreenT01() {
  const user = state.currentUser;
  const unfixedCount = state.reports.filter(r => r.status === 'Belum diperbaiki').length;
  const progressCount = state.reports.filter(r => r.status === 'Sedang diperbaiki').length;
  const fixedCount = state.reports.filter(r => r.status === 'Telah diperbaiki').length;
  const myActiveCount = state.reports.filter(r => r.assignee === user.name && r.status !== 'Telah diperbaiki').length;

  const q = state.teknisiSearch.trim().toLowerCase();
  const filteredTasks = state.reports.filter(r => {
    if (state.teknisiFilter === 'mine' && r.assignee !== user.name) return false;
    if (state.teknisiFilter === 'unassigned' && r.assignee) return false;
    if (q) {
      const hay = `${r.id} ${r.title} ${r.location} ${r.assignee}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const content = `
    <div>
      <h1 class="page-title">Selamat datang, Teknisi!</h1>
      <p class="page-subtitle">${escapeHtml(user.unit || 'Tim sarana')} · Pantau laporan kampus dan tangani tugas sesuai kewenangan unit Anda.</p>
    </div>

    <section class="grid-3">
      <div class="kpi-strip-card kpi-strip-card--unfixed">
        <div class="kpi-number">${unfixedCount}</div>
        <div>
          <div style="font-weight:800;font-size:0.95rem;">Belum diperbaiki</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Termasuk tugas yang belum dimulai</div>
        </div>
      </div>

      <div class="kpi-strip-card kpi-strip-card--progress">
        <div class="kpi-number" style="color:var(--primary);">${progressCount}</div>
        <div>
          <div style="font-weight:800;font-size:0.95rem;color:var(--primary);">Sedang diperbaiki</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Termasuk ${myActiveCount} tugas yang Anda tangani</div>
        </div>
      </div>

      <div class="kpi-strip-card kpi-strip-card--fixed">
        <div class="kpi-number">${fixedCount}</div>
        <div>
          <div style="font-weight:800;font-size:0.95rem;">Telah diperbaiki</div>
          <div style="font-size:0.8rem;color:var(--text-secondary);">Fasilitas kembali dapat digunakan</div>
        </div>
      </div>
    </section>

    <section class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div class="filter-pills-row">
        <button type="button" class="filter-pill ${state.teknisiFilter === 'all' ? 'active' : ''}" onclick="state.teknisiFilter = 'all'; saveState(); render();">Semua tugas (${state.reports.length})</button>
        <button type="button" class="filter-pill ${state.teknisiFilter === 'mine' ? 'active' : ''}" onclick="state.teknisiFilter = 'mine'; saveState(); render();">Tugas saya</button>
        <button type="button" class="filter-pill ${state.teknisiFilter === 'unassigned' ? 'active' : ''}" onclick="state.teknisiFilter = 'unassigned'; saveState(); render();">Belum ditugaskan</button>
      </div>

      <div class="search-box">
        ${ICONS.search}
        <input class="form-input" type="search" placeholder="Cari tugas berdasarkan #SK, fasilitas, atau lokasi..." value="${escapeHtml(state.teknisiSearch)}" oninput="state.teknisiSearch = this.value; saveState(); render();" />
      </div>
    </section>

    <section class="grid-2">
      ${filteredTasks.map(task => {
        const isUnassigned = !task.assignee;
        const isMyTask = task.assignee === user.name;
        return `
          <article class="report-card">
            <div class="report-card-top">
              <div>
                <div class="report-ticket-id">#${escapeHtml(task.id)}</div>
                <h3 class="report-title">${escapeHtml(task.title)}</h3>
              </div>
              <span class="status-badge ${getStatusBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
            </div>

            <div class="report-meta">
              <span>📍 ${escapeHtml(task.location)}</span>
              <span>👷 ${escapeHtml(task.assignee || 'Belum ditugaskan')}</span>
              ${task.targetTime ? `<span>⏱ Target: ${escapeHtml(task.targetTime)}</span>` : ''}
            </div>

            <div class="report-divider"></div>

            ${isUnassigned ? `
              <div>
                <div style="font-size:0.84rem;font-weight:800;">Estimasi pengerjaan <span style="color:#DC2626;">*</span></div>
                <div style="font-size:0.8rem;color:var(--text-secondary);margin-bottom:10px;">Wajib ditentukan sebelum mengambil tugas.</div>
                <button type="button" class="btn btn--primary btn--full" onclick="openAssignTaskScreen('${task.id}')">Atur estimasi & ambil tugas</button>
              </div>
            ` : `
              <div class="report-card-footer">
                <span style="font-size:0.8rem;color:var(--text-secondary);">${isMyTask ? 'Anda penanggung jawab' : 'Ditangani unit terkait'}</span>
                <div style="display:flex;gap:8px;">
                  ${isMyTask ? `
                    <button type="button" class="btn btn--primary btn--sm" onclick="openUpdateTaskScreen('${task.id}')">Perbarui</button>
                  ` : `
                    <button type="button" class="btn btn--secondary btn--sm" onclick="openUpdateTaskScreen('${task.id}')">Lihat detail</button>
                  `}
                </div>
              </div>
            `}
          </article>
        `;
      }).join('')}
    </section>

    <p style="font-size:0.82rem;color:var(--text-secondary);">Hanya teknisi penanggung jawab yang dapat memperbarui tugasnya. Laporan publik tetap dapat dilihat semua pengguna.</p>
  `;
  return wrapAuthenticatedLayout(content, false);
}

function calculateTargetTime(startTimeStr, durationHours) {
  const match = String(startTimeStr).match(/(\d{1,2})\.(\d{2})/);
  if (!match) return `${durationHours} jam setelah mulai`;
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  hour = (hour + Number(durationHours)) % 24;
  return `${String(hour).padStart(2, '0')}.${minute} WIB`;
}

function renderScreenT02() {
  const task = state.reports.find(r => r.id === state.selectedTaskId) || state.reports.find(r => !r.assignee) || state.reports[0];
  if (!task) {
    return wrapAuthenticatedLayout(`
      <section class="card" style="text-align:center;padding:32px;">
        <h1 class="page-title">Belum ada tugas tersedia</h1>
        <p class="page-subtitle" style="margin:8px 0 16px;">Saat ini belum ada laporan fasilitas yang masuk untuk ditangani.</p>
        <button type="button" class="btn btn--primary" onclick="navigateTo('T01')">Kembali ke beranda teknisi</button>
      </section>
    `, true);
  }
  const f = state.assignForm;
  const computedTarget = calculateTargetTime(f.startTime, f.duration);

  const content = `
    <div>
      <div class="eyebrow-label">TEKNISI / AMBIL TUGAS</div>
      <h1 class="page-title">Tentukan waktu pengerjaan</h1>
      <p class="page-subtitle">Isi estimasi dan target selesai sebelum mengambil tanggung jawab perbaikan.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="report-ticket-id">#${escapeHtml(task.id)}</div>
        <h2 class="page-title" style="font-size:1.35rem;margin-top:4px;">${escapeHtml(task.title)}</h2>
        <div class="report-meta" style="margin-top:6px;margin-bottom:14px;">
          <span>📍 ${escapeHtml(task.location)}</span>
          <span>🕒 Dilaporkan ${escapeHtml(task.createdAt)}</span>
        </div>
        ${task.photoUrl ? `
          <div class="photo-preview-box" style="margin-bottom:12px;">
            <img src="${task.photoUrl}" alt="Lampiran foto kerusakan" />
          </div>
        ` : ''}
        <p style="font-size:0.88rem;color:var(--text-secondary);">${escapeHtml(task.description)}</p>
      </section>

      <section class="card">
        <div class="form-group">
          <label class="form-label">Estimasi durasi pengerjaan <span class="req">*</span></label>
          <div class="chip-grid" style="margin-bottom:8px;">
            ${[1, 2, 3, 4, 6].map(h => `
              <button type="button" class="choice-chip ${Number(f.duration) === h ? 'selected' : ''}" onclick="state.assignForm.duration = ${h}; saveState(); render();">${h} jam</button>
            `).join('')}
          </div>
          <input class="form-input" type="number" min="1" max="48" value="${f.duration}" oninput="state.assignForm.duration = Math.max(1, Number(this.value) || 1); saveState(); render();" />
        </div>

        <div class="form-group">
          <label class="form-label">Rencana mulai <span class="req">*</span></label>
          <div class="chip-grid" style="margin-bottom:8px;">
            ${['08.00 WIB', '10.00 WIB', '11.00 WIB', '13.00 WIB', '15.00 WIB'].map(t => `
              <button type="button" class="choice-chip ${f.startTime === t ? 'selected' : ''}" onclick="state.assignForm.startTime = '${t}'; saveState(); render();">${t}</button>
            `).join('')}
          </div>
          <input class="form-input" type="text" value="${escapeHtml(f.startTime)}" oninput="state.assignForm.startTime = this.value; saveState(); render();" />
        </div>

        <div class="form-group">
          <label class="form-label">Target selesai <span class="req">*</span></label>
          <input class="form-input" type="text" readonly style="background:var(--bg-subtle);font-weight:800;color:var(--primary);" value="${escapeHtml(computedTarget)}" />
          <span class="form-hint">Target dihitung dari rencana mulai + estimasi. Sesuaikan jika ada kebutuhan waktu tambahan.</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="assign-plan-note">Rencana penanganan (opsional)</label>
          <textarea class="form-textarea" id="assign-plan-note" placeholder="Contoh: Pengecekan kabel daya, penggantian komponen, dan uji coba fungsi..." oninput="state.assignForm.planNote = this.value; saveState();">${escapeHtml(f.planNote)}</textarea>
        </div>

        <div class="callout-box--warning callout-box" style="margin-bottom:16px;">
          <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Jika ada kendala</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);">Ajukan perubahan target beserta alasan sebelum jatuh tempo. Tugas lewat target atau tanpa progres akan ditandai untuk admin.</p>
        </div>

        <div class="btn-group btn-group--row">
          <button type="button" class="btn btn--secondary" onclick="navigateTo('T01')">Batal</button>
          <button type="button" class="btn btn--primary" style="flex:1;" onclick="confirmAssignTask('${task.id}')">Ambil tugas sesuai estimasi</button>
        </div>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenT03() {
  const user = state.currentUser;
  const task = state.reports.find(r => r.id === state.selectedTaskId) || state.reports[0];
  if (!task) {
    navigateTo('T01', false);
    return '';
  }
  const isOwner = task.assignee === user.name;
  const u = state.updateTaskForm;

  const content = `
    <div>
      <div class="report-ticket-id">#${escapeHtml(task.id)}</div>
      <h1 class="page-title">Detail & pembaruan tugas</h1>
      <p class="page-subtitle">Perbarui status penanganan, catatan perkembangan, dan unggah foto bukti apabila perbaikan telah selesai.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
          <div>
            <div class="eyebrow-label">INFORMASI LAPORAN</div>
            <h2 style="font-size:1.25rem;font-weight:800;">${escapeHtml(task.title)}</h2>
          </div>
          <span class="status-badge ${getStatusBadgeClass(task.status)}">${escapeHtml(task.status)}</span>
        </div>

        <div class="kv-table">
          <div class="kv-row"><span class="kv-key">Nomor laporan</span><span class="kv-val">#${escapeHtml(task.id)}</span></div>
          <div class="kv-row"><span class="kv-key">Lokasi fasilitas</span><span class="kv-val">${escapeHtml(task.location)}</span></div>
          <div class="kv-row"><span class="kv-key">Pelapor</span><span class="kv-val">Civitas akademika (Identitas dilindungi)</span></div>
          <div class="kv-row"><span class="kv-key">Penanggung jawab</span><span class="kv-val">${escapeHtml(task.assignee || 'Belum ditugaskan')}</span></div>
          ${task.targetTime ? `<div class="kv-row"><span class="kv-key">Target selesai</span><span class="kv-val">${escapeHtml(task.targetTime)}</span></div>` : ''}
        </div>

        <div>
          <div style="font-weight:700;font-size:0.88rem;margin-bottom:6px;">Lampiran foto kerusakan</div>
          ${task.photoUrl ? `
            <div class="photo-preview-box">
              <img src="${task.photoUrl}" alt="Foto kerusakan dari pelapor" />
            </div>
          ` : `<p style="font-size:0.83rem;color:var(--text-secondary);">Tidak ada lampiran gambar.</p>`}
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Perbarui penanganan</div>

        ${!isOwner ? `
          <div class="callout-box--warning callout-box">
            <div style="font-weight:800;font-size:0.9rem;margin-bottom:4px;">Mode Lihat Saja</div>
            <p style="font-size:0.83rem;color:var(--text-secondary);">Tugas ini sedang ditangani oleh <strong>${escapeHtml(task.assignee || 'teknisi lain')}</strong>. Hanya teknisi penanggung jawab yang dapat menyimpan pembaruan status.</p>
          </div>
          <button type="button" class="btn btn--secondary btn--full" onclick="navigateTo('T01')">Kembali ke tugas</button>
        ` : `
          <div class="form-group" style="margin-bottom:4px;">
            <label class="form-label">Pilih status perbaikan <span class="req">*</span></label>
            <div class="chip-grid">
              ${['Belum diperbaiki', 'Sedang diperbaiki', 'Telah diperbaiki'].map(st => `
                <button type="button" class="choice-chip ${u.status === st ? 'selected' : ''}" onclick="state.updateTaskForm.status = '${st}'; saveState(); render();">${st}</button>
              `).join('')}
            </div>
          </div>

          <div class="form-group" style="margin-bottom:4px;">
            <label class="form-label" for="tech-update-note">Catatan pembaruan <span class="req">*</span></label>
            <textarea class="form-textarea" id="tech-update-note" placeholder="Tuliskan perkembangan pemeriksaan atau hasil perbaikan fasilitas..." oninput="state.updateTaskForm.note = this.value; saveState();">${escapeHtml(u.note)}</textarea>
          </div>

          <div class="form-group" style="margin-bottom:4px;">
            <label class="form-label">Bukti hasil perbaikan ${u.status === 'Telah diperbaiki' ? '<span class="req">*</span>' : '(opsional)'}</label>
            <p class="form-hint">Wajib diunggah jika status dipilih "Telah diperbaiki". JPG / PNG · Maks. 5 MB.</p>
            ${u.proofUrl ? `
              <div class="photo-preview-box">
                <img src="${u.proofUrl}" alt="Bukti hasil perbaikan" />
                <div class="photo-preview-bar">
                  <span style="font-size:0.82rem;font-weight:700;">${escapeHtml(u.proofName || 'bukti-perbaikan.jpg')}</span>
                  <button type="button" class="btn btn--secondary btn--sm" onclick="state.updateTaskForm.proofUrl=''; state.updateTaskForm.proofName=''; saveState(); render();">Hapus</button>
                </div>
              </div>
            ` : `
              <label class="upload-dropzone" for="tech-proof-input" style="padding:18px;">
                <div class="upload-icon-box">${ICONS.image}</div>
                <div style="font-weight:700;font-size:0.9rem;">Unggah Foto Bukti Perbaikan</div>
                <span class="btn btn--soft btn--sm">Pilih Berkas Foto</span>
                <input id="tech-proof-input" type="file" accept="image/*" class="hidden" onchange="handleTechProofUpload(event)" />
              </label>
            `}
          </div>

          <div class="btn-group btn-group--row">
            <button type="button" class="btn btn--secondary" onclick="navigateTo('T01')">Kembali ke tugas</button>
            <button type="button" class="btn btn--primary" style="flex:1;" onclick="submitTaskUpdate('${task.id}')">Simpan pembaruan</button>
          </div>
        `}
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenT04() {
  const task = state.reports.find(r => r.id === state.selectedTaskId) || state.reports[0];
  if (!task) {
    navigateTo('T01', false);
    return '';
  }
  const content = `
    <div style="max-width:640px;margin:0 auto;width:100%;">
      <section class="card" style="padding:26px;">
        <div class="status-badge status-badge--fixed" style="margin-bottom:12px;">Pembaruan Tersimpan</div>
        <h1 class="page-title">${task.status === 'Telah diperbaiki' ? 'Perbaikan berhasil disimpan!' : 'Progres tugas berhasil diperbarui!'}</h1>
        <p class="page-subtitle">Status terbaru dan catatan teknis telah dicatat dan dapat dipantau oleh pelapor maupun admin sarana.</p>

        <div class="callout-box" style="margin-top:18px;">
          <div class="kv-table">
            <div class="kv-row"><span class="kv-key">Nomor laporan</span><span class="kv-val" style="color:var(--primary);">#${escapeHtml(task.id)}</span></div>
            <div class="kv-row"><span class="kv-key">Fasilitas</span><span class="kv-val">${escapeHtml(task.title)}</span></div>
            <div class="kv-row"><span class="kv-key">Lokasi</span><span class="kv-val">${escapeHtml(task.location)}</span></div>
            <div class="kv-row"><span class="kv-key">Status terbaru</span><span class="kv-val"><span class="status-badge ${getStatusBadgeClass(task.status)}">${escapeHtml(task.status)}</span></span></div>
          </div>
        </div>

        <div class="btn-group btn-group--row" style="margin-top:20px;">
          <button type="button" class="btn btn--primary" style="flex:1;" onclick="navigateTo('T01')">Kembali ke tugas</button>
          <button type="button" class="btn btn--secondary" style="flex:1;" onclick="openReportDetailModal('${task.id}')">Lihat detail laporan</button>
        </div>

        <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:14px;text-align:center;">Terima kasih. Hasil perbaikan dapat dipantau oleh seluruh pengguna.</p>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, false);
}

function renderScreenT05() {
  const user = state.currentUser;
  const content = `
    <div>
      <div class="breadcrumb-text">Akun / Profil teknisi</div>
      <h1 class="page-title">Profil Saya</h1>
      <p class="page-subtitle">Kelola informasi pribadi dan lihat izin akun teknisi terdaftar Anda.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
          <div style="width:54px;height:54px;border-radius:50%;background:var(--bg-soft);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1.25rem;">
            ${escapeHtml(user.name.charAt(0).toUpperCase())}
          </div>
          <div>
            <div style="font-weight:800;font-size:1.15rem;">${escapeHtml(user.name)}</div>
            <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(user.username || '@teknisi01')} · ${escapeHtml(user.email)}</div>
            <span class="status-badge status-badge--progress" style="margin-top:6px;">Teknisi terverifikasi</span>
          </div>
        </div>

        <div class="btn-group">
          <button type="button" class="btn btn--primary btn--full" onclick="openEditProfileModal()">Edit profil</button>
          <button type="button" class="btn btn--secondary btn--full" onclick="openChangePasswordModal()">Ubah kata sandi</button>
          <button type="button" class="btn btn--soft btn--full" style="color:#DC2626;" onclick="openLogoutConfirmModal()">Keluar akun</button>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <div class="section-heading">Informasi akun</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);">Informasi petugas berasal dari akun teknisi yang terdaftar.</p>
        </div>

        <div class="kv-table">
          <div class="kv-row"><span class="kv-key">Nama lengkap</span><span class="kv-val">${escapeHtml(user.name)}</span></div>
          <div class="kv-row"><span class="kv-key">ID teknisi</span><span class="kv-val">${escapeHtml(user.techId || '-')}</span></div>
          <div class="kv-row"><span class="kv-key">Email kampus</span><span class="kv-val">${escapeHtml(user.email)}</span></div>
          <div class="kv-row"><span class="kv-key">Status akses</span><span class="kv-val">Aktif · Terverifikasi</span></div>
          <div class="kv-row"><span class="kv-key">Unit kerja</span><span class="kv-val">${escapeHtml(user.unit || 'Tim sarana')}</span></div>
          <div class="kv-row"><span class="kv-key">Peran akun</span><span class="kv-val">Teknisi</span></div>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Hak akses teknisi dilindungi</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);margin-bottom:8px;">Email, ID teknisi, dan unit kerja dikelola oleh pengelola kampus. Edit profil tidak dapat mengubah peran atau menambah hak akses.</p>
          <button type="button" class="text-link-btn" style="padding:0;" onclick="navigateTo('B03')">Hubungi pengelola kampus →</button>
        </div>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenT06() {
  const n = state.notifications;
  const content = `
    <div>
      <h1 class="page-title">Pengaturan</h1>
      <p class="page-subtitle">Atur notifikasi tugas, preferensi aplikasi, dan bantuan untuk akun teknisi Anda.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Akun & keamanan</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="navigateTo('T05')">
            <div>
              <div class="settings-row-title">Profil teknisi</div>
              <div class="settings-row-desc">ID teknisi, unit kerja & ubah nama tampilan</div>
            </div>
            <span class="settings-value-pill">Buka</span>
          </button>
          <button type="button" class="settings-row" onclick="openChangePasswordModal()">
            <div>
              <div class="settings-row-title">Ubah kata sandi</div>
              <div class="settings-row-desc">Perbarui kata sandi keamanan akun petugas</div>
            </div>
            <span class="settings-value-pill">Ubah</span>
          </button>
        </div>

        <div class="section-heading" style="margin-top:6px;">Preferensi aplikasi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="toggleNotificationPref('teknisiTask')">
            <div>
              <div class="settings-row-title">Notifikasi tugas</div>
              <div class="settings-row-desc">Peringatan tugas baru dan pengingat target waktu</div>
            </div>
            <span class="settings-value-pill">${n.teknisiTask ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="toggleNotificationPref('teknisiEmail')">
            <div>
              <div class="settings-row-title">Notifikasi email</div>
              <div class="settings-row-desc">Ringkasan penugasan ke email terdaftar</div>
            </div>
            <span class="settings-value-pill">${n.teknisiEmail ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleThemePref()">
            <div>
              <div class="settings-row-title">Tampilan</div>
              <div class="settings-row-desc">Mode layar Cerah atau Gelap</div>
            </div>
            <span class="settings-value-pill">${state.theme === 'dark' ? 'Gelap' : 'Cerah'}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleLanguagePref()">
            <div>
              <div class="settings-row-title">Bahasa aplikasi</div>
              <div class="settings-row-desc">Bahasa tampilan antarmuka</div>
            </div>
            <span class="settings-value-pill">${escapeHtml(state.language)}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleTextSizePref()">
            <div>
              <div class="settings-row-title">Ukuran teks</div>
              <div class="settings-row-desc">Skala keterbacaan teks</div>
            </div>
            <span class="settings-value-pill">${state.textSize === 'large' ? 'Besar' : 'Standar'}</span>
          </button>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Bantuan & informasi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="navigateTo('B01')">
            <div>
              <div class="settings-row-title">Panduan penggunaan</div>
              <div class="settings-row-desc">Panduan Pelapor, Admin & Teknisi</div>
            </div>
            <span class="settings-value-pill">Lihat</span>
          </button>
          <button type="button" class="settings-row" onclick="navigateTo('B03')">
            <div>
              <div class="settings-row-title">Pusat bantuan</div>
              <div class="settings-row-desc">Kirim pertanyaan kepada pengelola kampus</div>
            </div>
            <span class="settings-value-pill">Buka</span>
          </button>
          <button type="button" class="settings-row" onclick="navigateTo('B02')">
            <div>
              <div class="settings-row-title">FAQ</div>
              <div class="settings-row-desc">Jawaban pertanyaan umum operasional</div>
            </div>
            <span class="settings-value-pill">Baca</span>
          </button>
          <button type="button" class="settings-row" onclick="openAboutAppModal()">
            <div>
              <div class="settings-row-title">Tentang aplikasi</div>
              <div class="settings-row-desc">Informasi layanan pelaporan fasilitas kampus</div>
            </div>
            <span class="settings-value-pill">Info</span>
          </button>
        </div>

        <div class="section-heading" style="margin-top:6px;">Privasi & sesi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="openPrivacyInfoModal()">
            <div>
              <div class="settings-row-title">Privasi data</div>
              <div class="settings-row-desc">Ketentuan keamanan akun dan lampiran bukti</div>
            </div>
            <span class="settings-value-pill">Detail</span>
          </button>
          <button type="button" class="settings-row" onclick="openSessionsModal()">
            <div>
              <div class="settings-row-title">Perangkat & sesi</div>
              <div class="settings-row-desc">${state.sessions.length} sesi aktif</div>
            </div>
            <span class="settings-value-pill">Kelola</span>
          </button>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Informasi akun terkelola</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);">Email terdaftar, unit kerja, dan izin teknisi hanya dapat diubah oleh pengelola kampus.</p>
        </div>

        <button type="button" class="btn btn--soft btn--full" style="color:#DC2626;" onclick="openLogoutConfirmModal()">Keluar akun</button>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

/* ==========================================================================
   SCREEN RENDERERS: 04 — ADMIN (AD01 - AD06)
   ========================================================================== */
function renderScreenAD01() {
  const flaggedList = state.reports.filter(r => r.flaggedFake && r.moderationStatus === 'Perlu peninjauan');
  const overdueList = state.reports.filter(r => r.overdue && r.status !== 'Telah diperbaiki');
  const notStartedList = state.reports.filter(r => r.notStarted && r.status === 'Belum diperbaiki');

  const content = `
    <div>
      <div class="eyebrow-label">ADMIN / BERANDA</div>
      <h1 class="page-title">Selamat datang, Admin!</h1>
      <p class="page-subtitle">Pantau laporan, keamanan akun, dan ketepatan waktu perbaikan fasilitas kampus.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="section-heading">Menu admin</div>
        <button type="button" class="btn btn--primary btn--full" onclick="navigateTo('AD07')">Manajemen akun terdaftar (${(state.registeredAccounts || []).length})</button>
        <button type="button" class="btn btn--secondary btn--full" onclick="navigateTo('AD02')">Status laporan</button>
        <button type="button" class="btn btn--secondary btn--full" onclick="navigateTo('AD06')">Pengaturan</button>
      </section>

      <section class="card--soft" style="display:flex;flex-direction:column;gap:12px;">
        <div class="card" style="padding:16px;">
          <div style="font-weight:800;font-size:1.05rem;">${flaggedList.length} laporan perlu ditinjau</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">Indikasi laporan palsu</div>
        </div>
        <div class="card" style="padding:16px;">
          <div style="font-weight:800;font-size:1.05rem;">${overdueList.length} tugas terlambat</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">Melewati target selesai</div>
        </div>
        <div class="card" style="padding:16px;">
          <div style="font-weight:800;font-size:1.05rem;">${notStartedList.length} belum dimulai</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">Perlu tindak lanjut teknisi</div>
        </div>
      </section>
    </div>

    <section class="grid-2">
      ${flaggedList.length > 0 ? flaggedList.map(rep => `
        <article class="report-card">
          <div class="report-card-top">
            <span class="status-badge status-badge--danger">Perlu peninjauan</span>
            <span class="report-ticket-id">#${escapeHtml(rep.id)}</span>
          </div>
          <h3 class="report-title">#${escapeHtml(rep.id)} · ${escapeHtml(rep.title)}</h3>
          <div class="report-meta">
            <span>📍 ${escapeHtml(rep.location)}</span>
            <span>👤 Pelapor: ${escapeHtml(rep.reporterName)}</span>
          </div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Kondisi lapangan berbeda dari laporan.</p>
          <button type="button" class="btn btn--primary btn--full" onclick="openAdminReviewScreen('${rep.id}')">Tinjau laporan</button>
        </article>
      `).join('') : `
        <article class="card">
          <div class="status-badge status-badge--fixed" style="margin-bottom:8px;">Moderasi Bersih</div>
          <div style="font-weight:800;">Tidak ada laporan berindikasi palsu saat ini</div>
          <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">Seluruh laporan aktif telah diverifikasi.</p>
        </article>
      `}

      ${overdueList.length > 0 ? overdueList.map(task => `
        <article class="report-card">
          <div class="report-card-top">
            <span class="status-badge status-badge--unfixed">${escapeHtml(task.overdueText || 'Terlambat')}</span>
            <span class="report-ticket-id">#${escapeHtml(task.id)}</span>
          </div>
          <h3 class="report-title">#${escapeHtml(task.id)} · ${escapeHtml(task.title)}</h3>
          <div class="report-meta">
            <span>👷 ${escapeHtml(task.assignee)}</span>
            <span>⏱ Target ${escapeHtml(task.targetTime)}</span>
          </div>
          <p style="font-size:0.85rem;color:var(--text-secondary);">Pembaruan terakhir: ${escapeHtml(task.updatedAt)}.</p>
          <button type="button" class="btn btn--secondary btn--full" onclick="navigateTo('AD05')">Pantau teknisi</button>
        </article>
      `).join('') : `
        <article class="card">
          <div class="status-badge status-badge--fixed" style="margin-bottom:8px;">Tepat Waktu</div>
          <div style="font-weight:800;">Seluruh tugas teknisi berjalan sesuai target</div>
          <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">Pantau beban kerja tim sarana secara berkala.</p>
        </article>
      `}
    </section>

    <div class="callout-box">
      <div style="font-weight:800;font-size:0.9rem;margin-bottom:4px;">Pemblokiran melalui peninjauan</div>
      <p style="font-size:0.83rem;color:var(--text-secondary);">Periksa bukti dan klarifikasi terlebih dahulu. Akun tidak diblokir hanya karena sebuah laporan ditandai.</p>
    </div>
  `;
  return wrapAuthenticatedLayout(content, false);
}

function renderScreenAD02() {
  const q = state.adminSearch.trim().toLowerCase();
  const f = state.adminFilter;

  const filtered = state.reports.filter(r => {
    if (f === 'Perlu ditinjau' && r.moderationStatus !== 'Perlu peninjauan') return false;
    if (f === 'Belum diperbaiki' && r.status !== 'Belum diperbaiki') return false;
    if (f === 'Sedang diperbaiki' && r.status !== 'Sedang diperbaiki') return false;
    if (f === 'Telah diperbaiki' && r.status !== 'Telah diperbaiki') return false;
    if (f === 'Terlambat' && !r.overdue) return false;
    if (q) {
      const hay = `${r.id} ${r.title} ${r.location} ${r.assignee} ${r.reporterName}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filters = ['Semua laporan', 'Perlu ditinjau', 'Belum diperbaiki', 'Sedang diperbaiki', 'Telah diperbaiki', 'Terlambat'];

  const content = `
    <div>
      <div class="eyebrow-label">ADMIN / STATUS LAPORAN</div>
      <h1 class="page-title">Status Laporan</h1>
      <p class="page-subtitle">Pantau laporan kampus, validitas laporan, dan penanggung jawab perbaikan.</p>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div class="search-box">
        ${ICONS.search}
        <input class="form-input" type="search" placeholder="Cari nomor #SK, fasilitas, lokasi, atau teknisi..." value="${escapeHtml(state.adminSearch)}" oninput="state.adminSearch = this.value; saveState(); render();" />
      </div>

      <div class="filter-pills-row">
        ${filters.map(item => `
          <button type="button" class="filter-pill ${f === item ? 'active' : ''}" onclick="state.adminFilter = '${item}'; saveState(); render();">${item}</button>
        `).join('')}
      </div>
    </section>

    <section class="grid-2">
      ${filtered.map(rep => `
        <article class="report-card">
          <div class="report-card-top">
            <div>
              <div class="report-ticket-id">#${escapeHtml(rep.id)}</div>
              <h3 class="report-title">${escapeHtml(rep.title)}</h3>
            </div>
            <span class="status-badge ${getStatusBadgeClass(rep.status)}">${escapeHtml(rep.status)}</span>
          </div>

          <div class="report-meta">
            <span>📍 ${escapeHtml(rep.location)}</span>
            <span>👷 ${escapeHtml(rep.assignee || 'Belum ditugaskan')}</span>
          </div>

          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${rep.moderationStatus === 'Perlu peninjauan' ? `<span class="status-badge status-badge--danger">Perlu peninjauan</span>` : ''}
            ${rep.overdue ? `<span class="status-badge status-badge--unfixed">${escapeHtml(rep.overdueText)}</span>` : ''}
            ${rep.notStarted && rep.status === 'Belum diperbaiki' ? `<span class="status-badge status-badge--unfixed">Belum dimulai</span>` : ''}
            ${rep.status === 'Telah diperbaiki' ? `<span style="font-size:0.8rem;color:var(--text-secondary);">Bukti perbaikan sudah diunggah</span>` : ''}
          </div>

          <div class="report-divider"></div>

          <div class="report-card-footer">
            <button type="button" class="btn btn--soft btn--sm" onclick="openAdminReassignModal('${rep.id}')">Tugaskan Teknisi</button>
            ${rep.moderationStatus === 'Perlu peninjauan' ? `
              <button type="button" class="btn btn--primary btn--sm" onclick="openAdminReviewScreen('${rep.id}')">Tinjau laporan</button>
            ` : (rep.overdue || rep.notStarted) ? `
              <button type="button" class="btn btn--secondary btn--sm" onclick="navigateTo('AD05')">Pantau teknisi</button>
            ` : `
              <button type="button" class="btn btn--secondary btn--sm" onclick="openReportDetailModal('${rep.id}')">${rep.status === 'Telah diperbaiki' ? 'Lihat hasil perbaikan' : 'Lihat detail laporan'}</button>
            `}
          </div>
        </article>
      `).join('')}
    </section>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenAD03() {
  const rep = state.reports.find(r => r.id === state.reviewReportId) || state.reports.find(r => r.flaggedFake) || state.reports[0];
  if (!rep) {
    return wrapAuthenticatedLayout(`
      <section class="card" style="text-align:center;padding:32px;">
        <h1 class="page-title">Tidak ada laporan untuk ditinjau</h1>
        <p class="page-subtitle" style="margin:8px 0 16px;">Belum ada laporan masuk atau laporan berindikasi palsu saat ini.</p>
        <button type="button" class="btn btn--primary" onclick="navigateTo('AD01')">Kembali ke beranda admin</button>
      </section>
    `, true);
  }
  const m = state.moderationForm;

  const content = `
    <div>
      <div class="eyebrow-label">ADMIN / TINJAU LAPORAN</div>
      <h1 class="page-title">Tinjau laporan palsu</h1>
      <p class="page-subtitle">Periksa bukti sebelum menentukan tindakan terhadap laporan dan akun.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="status-badge status-badge--danger">${escapeHtml(rep.moderationStatus)}</span>
          <span class="report-ticket-id">#${escapeHtml(rep.id)}</span>
        </div>

        <div>
          <h2 style="font-size:1.25rem;font-weight:800;">${escapeHtml(rep.title)}</h2>
          <div class="report-meta" style="margin-top:4px;">
            <span>📍 ${escapeHtml(rep.location)}</span>
            <span>🕒 ${escapeHtml(rep.createdAt)}</span>
            <span>👤 Pelapor: ${escapeHtml(rep.reporterName)} · ${escapeHtml(rep.reporterUsername || '@pelapor')}</span>
          </div>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.86rem;margin-bottom:4px;">Isi laporan</div>
          <p style="font-size:0.86rem;font-style:italic;">“${escapeHtml(rep.description)}”</p>
        </div>

        ${rep.techInspection ? `
          <div class="callout-box--warning callout-box">
            <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Hasil pemeriksaan teknisi</div>
            <div style="font-size:0.78rem;color:var(--text-secondary);margin-bottom:4px;">${escapeHtml(rep.techInspection.time)} · ${escapeHtml(rep.techInspection.by)}</div>
            <p style="font-size:0.84rem;">${escapeHtml(rep.techInspection.note)}</p>
          </div>
        ` : ''}

        ${rep.reporterClarification ? `
          <div class="callout-box">
            <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Klarifikasi pelapor</div>
            <p style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(rep.reporterClarification)}</p>
          </div>
        ` : ''}

        <div style="font-size:0.84rem;color:var(--text-secondary);">
          <strong>Riwayat akun:</strong> ${rep.accountWarnings || 1} peringatan laporan palsu sebelumnya tercatat pada riwayat moderasi.
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Keputusan Peninjauan</div>

        <div class="form-group" style="margin-bottom:4px;">
          <label class="form-label" for="mod-note">Catatan keputusan <span class="req">*</span></label>
          <textarea class="form-textarea" id="mod-note" placeholder="Tuliskan dasar bukti dan pertimbangan moderasi..." oninput="state.moderationForm.note = this.value; saveState();">${escapeHtml(m.note)}</textarea>
        </div>

        <div class="btn-group">
          <button type="button" class="btn btn--danger btn--full" onclick="navigateTo('AD04')">Lanjutkan ke pemblokiran</button>
          <button type="button" class="btn btn--primary btn--full" onclick="resolveModeration('${rep.id}', 'Valid')">Nyatakan laporan valid</button>
          <button type="button" class="btn btn--secondary btn--full" onclick="resolveModeration('${rep.id}', 'Menunggu klarifikasi')">Minta klarifikasi tambahan</button>
        </div>

        <p style="font-size:0.8rem;color:var(--text-secondary);">Keputusan dan bukti disimpan dalam riwayat moderasi kampus.</p>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenAD04() {
  const rep = state.reports.find(r => r.id === state.reviewReportId) || state.reports.find(r => r.flaggedFake) || state.reports[0];
  if (!rep) {
    navigateTo('AD01', false);
    return '';
  }
  const m = state.moderationForm;

  const content = `
    <div style="max-width:680px;margin:0 auto;width:100%;">
      <div style="margin-bottom:16px;">
        <div class="eyebrow-label">ADMIN / TINDAKAN AKUN</div>
        <h1 class="page-title">Konfirmasi blokir akun</h1>
        <p class="page-subtitle">Pastikan identitas dan alasan tindakan sudah sesuai hasil peninjauan.</p>
      </div>

      <section class="card" style="display:flex;flex-direction:column;gap:16px;">
        <div class="callout-box--danger callout-box">
          <div style="font-weight:800;font-size:1.05rem;">${escapeHtml(rep.reporterName)}</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(rep.reporterUsername || '@pelapor')} · Pelapor</div>
          <div style="font-size:0.84rem;margin-top:6px;">Terkait laporan <strong>#${escapeHtml(rep.id)}</strong> · Pelanggaran: laporan palsu berulang</div>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="block-reason">Alasan pemblokiran <span class="req">*</span></label>
          <select class="form-select" id="block-reason" onchange="state.moderationForm.blockReason = this.value; saveState();">
            <option value="Laporan palsu berulang terkonfirmasi" ${m.blockReason === 'Laporan palsu berulang terkonfirmasi' ? 'selected' : ''}>Laporan palsu berulang terkonfirmasi</option>
            <option value="Manipulasi bukti foto fasilitas" ${m.blockReason === 'Manipulasi bukti foto fasilitas' ? 'selected' : ''}>Manipulasi bukti foto fasilitas</option>
            <option value="Penyalahgunaan layanan pelaporan kampus" ${m.blockReason === 'Penyalahgunaan layanan pelaporan kampus' ? 'selected' : ''}>Penyalahgunaan layanan pelaporan kampus</option>
          </select>
          <span class="form-hint">Berdasarkan hasil pemeriksaan teknisi, pengakuan pelapor, dan riwayat peringatan akun.</span>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Durasi pemblokiran <span class="req">*</span></label>
          <div class="chip-grid">
            ${['1 hari', '7 hari', '30 hari', 'Permanen'].map(dur => `
              <button type="button" class="choice-chip ${m.blockDuration === dur ? 'selected' : ''}" onclick="setBlockDuration('${dur}')">${dur}</button>
            `).join('')}
          </div>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label" for="block-msg">Pesan untuk pemilik akun <span class="req">*</span></label>
          <textarea class="form-textarea" id="block-msg" oninput="state.moderationForm.blockMessage = this.value; saveState();">${escapeHtml(m.blockMessage)}</textarea>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Dampak tindakan</div>
          <p style="font-size:0.82rem;color:var(--text-secondary);">Akun tidak dapat mengirim laporan baru selama diblokir. Laporan lama dan bukti tetap tersimpan untuk audit.</p>
        </div>

        <div class="btn-group btn-group--row">
          <button type="button" class="btn btn--secondary" onclick="navigateTo('AD03')">Batal, kembali meninjau</button>
          <button type="button" class="btn btn--danger" style="flex:1;" onclick="confirmBlockAccount('${rep.id}')">Konfirmasi blokir akun</button>
        </div>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenAD05() {
  const attentionTasks = state.reports.filter(r => r.status !== 'Telah diperbaiki' && (r.overdue || r.notStarted || !r.assignee));

  const content = `
    <div>
      <div class="eyebrow-label">ADMIN / PANTAU TEKNISI</div>
      <h1 class="page-title">Pantau teknisi</h1>
      <p class="page-subtitle">Tindak lanjuti tugas yang melewati estimasi atau belum mulai dikerjakan.</p>
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
      <div class="section-heading">Perlu perhatian (${attentionTasks.length})</div>
      <button type="button" class="btn btn--soft btn--sm" onclick="openAdminAuditModal()">Riwayat tindakan (${state.adminAuditLogs.length})</button>
    </div>

    <section class="grid-2">
      ${attentionTasks.map(task => `
        <article class="report-card">
          <div class="report-card-top">
            <span class="status-badge ${task.overdue ? 'status-badge--danger' : 'status-badge--unfixed'}">
              ${escapeHtml(task.overdue ? task.overdueText : (task.assignee ? 'Belum dimulai' : 'Belum ditugaskan'))}
            </span>
            <span class="report-ticket-id">#${escapeHtml(task.id)}</span>
          </div>

          <div>
            <h3 class="report-title">#${escapeHtml(task.id)} · ${escapeHtml(task.title)}</h3>
            <div class="report-meta" style="margin-top:4px;">
              <span>👷 ${escapeHtml(task.assignee || 'Belum ada teknisi')}</span>
              <span>📍 ${escapeHtml(task.location)}</span>
              <span>📌 ${escapeHtml(task.status)}</span>
            </div>
          </div>

          <div class="kv-table">
            ${task.estimateHours ? `<div class="kv-row"><span class="kv-key">Estimasi durasi</span><span class="kv-val">${task.estimateHours} jam</span></div>` : ''}
            ${task.targetTime ? `<div class="kv-row"><span class="kv-key">Target awal</span><span class="kv-val">${escapeHtml(task.targetTime)}</span></div>` : ''}
            <div class="kv-row"><span class="kv-key">Pembaruan terakhir</span><span class="kv-val">${escapeHtml(task.updatedAt)}</span></div>
          </div>

          <div class="btn-group btn-group--row">
            <button type="button" class="btn btn--primary btn--sm" style="flex:1;" onclick="sendTechnicianReminder('${task.id}')">Kirim pengingat</button>
            <button type="button" class="btn btn--secondary btn--sm" style="flex:1;" onclick="openAdminReassignModal('${task.id}')">Tinjau / alihkan tugas</button>
          </div>
        </article>
      `).join('')}
    </section>

    <div class="callout-box">
      <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Tugas tetap terpantau</div>
      <p style="font-size:0.82rem;color:var(--text-secondary);">Setiap pengingat dan pengalihan penanggung jawab tercatat secara otomatis dalam log pengawasan admin.</p>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenAD06() {
  const user = state.currentUser;
  const n = state.notifications;

  const content = `
    <div>
      <div class="eyebrow-label">ADMIN / PENGATURAN</div>
      <h1 class="page-title">Pengaturan Admin</h1>
      <p class="page-subtitle">Atur keamanan akun dan pemberitahuan pengawasan kampus.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Akun dan keamanan</div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:1rem;">${escapeHtml(user.name)}</div>
          <div style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(user.email)}</div>
          <span class="status-badge status-badge--progress" style="margin-top:6px;">Admin · Email dan peran terverifikasi</span>
        </div>

        <button type="button" class="btn btn--secondary btn--full" onclick="openChangePasswordModal()">Ubah kata sandi</button>
        <p style="font-size:0.81rem;color:var(--text-secondary);">Perubahan email dan peran dilakukan oleh pengelola kampus.</p>

        <div class="section-heading" style="margin-top:6px;">Preferensi tampilan</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="cycleThemePref()">
            <div>
              <div class="settings-row-title">Tampilan</div>
              <div class="settings-row-desc">Mode layar Cerah atau Gelap</div>
            </div>
            <span class="settings-value-pill">${state.theme === 'dark' ? 'Gelap' : 'Cerah'}</span>
          </button>
          <button type="button" class="settings-row" onclick="cycleTextSizePref()">
            <div>
              <div class="settings-row-title">Ukuran teks</div>
              <div class="settings-row-desc">Skala keterbacaan antarmuka</div>
            </div>
            <span class="settings-value-pill">${state.textSize === 'large' ? 'Besar' : 'Standar'}</span>
          </button>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:14px;">
        <div class="section-heading">Pemberitahuan pengawasan</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="toggleNotificationPref('adminFake')">
            <div>
              <div class="settings-row-title">Laporan terindikasi palsu</div>
              <div class="settings-row-desc">Notifikasi segera saat laporan ditandai tidak sesuai</div>
            </div>
            <span class="settings-value-pill">${n.adminFake ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="toggleNotificationPref('adminOverdue')">
            <div>
              <div class="settings-row-title">Tugas melewati target selesai</div>
              <div class="settings-row-desc">Peringatan otomatis saat estimasi pengerjaan terlampaui</div>
            </div>
            <span class="settings-value-pill">${n.adminOverdue ? 'Aktif' : 'Nonaktif'}</span>
          </button>
          <button type="button" class="settings-row" onclick="toggleNotificationPref('adminStale')">
            <div>
              <div class="settings-row-title">Tugas belum diperbarui</div>
              <div class="settings-row-desc">Pantau tugas yang belum dimulai oleh teknisi</div>
            </div>
            <span class="settings-value-pill">${n.adminStale ? 'Aktif' : 'Nonaktif'}</span>
          </button>
        </div>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.88rem;margin-bottom:4px;">Kebijakan tindak lanjut</div>
          <p style="font-size:0.81rem;color:var(--text-secondary);">Tugas lewat target ditandai otomatis. Perubahan estimasi harus disertai alasan dan ditinjau admin. Pemblokiran akun memerlukan bukti, alasan, durasi, dan konfirmasi admin.</p>
        </div>

        <div class="section-heading">Bantuan dan sesi</div>
        <div class="settings-list">
          <button type="button" class="settings-row" onclick="navigateTo('B03')">
            <div>
              <div class="settings-row-title">Pusat bantuan</div>
              <div class="settings-row-desc">Koordinasi dengan pengelola sistem kampus</div>
            </div>
            <span class="settings-value-pill">Buka</span>
          </button>
          <button type="button" class="settings-row" onclick="openSessionsModal()">
            <div>
              <div class="settings-row-title">Perangkat & sesi</div>
              <div class="settings-row-desc">${state.sessions.length} perangkat aktif</div>
            </div>
            <span class="settings-value-pill">Kelola</span>
          </button>
        </div>

        <button type="button" class="btn btn--soft btn--full" style="color:#DC2626;" onclick="openLogoutConfirmModal()">Keluar dari akun</button>
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}


function renderScreenAD07() {
  const accounts = state.registeredAccounts || [];
  const q = (state.adminAccountSearch || '').trim().toLowerCase();
  const roleFilter = state.adminAccountRoleFilter || 'Semua';

  const pelaporCount = accounts.filter(a => a.role === 'pelapor').length;
  const teknisiCount = accounts.filter(a => a.role === 'teknisi').length;
  const adminCount = accounts.filter(a => a.role === 'admin').length;
  const blockedCount = accounts.filter(a => a.status === 'Diblokir' || a.status === 'Nonaktif').length;

  const filtered = accounts.filter(acc => {
    if (roleFilter === 'Pelapor' && acc.role !== 'pelapor') return false;
    if (roleFilter === 'Teknisi' && acc.role !== 'teknisi') return false;
    if (roleFilter === 'Admin' && acc.role !== 'admin') return false;
    if (roleFilter === 'Diblokir / Nonaktif' && acc.status !== 'Diblokir' && acc.status !== 'Nonaktif') return false;
    if (q) {
      const hay = `${acc.name} ${acc.email} ${acc.username || ''} ${acc.unit || ''} ${acc.nimNip || ''} ${acc.techId || ''} ${acc.adminId || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const roleLabels = { pelapor: 'Pelapor', teknisi: 'Teknisi', admin: 'Admin' };

  const content = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;">
      <div>
        <div class="eyebrow-label">ADMIN / MANAJEMEN AKUN</div>
        <h1 class="page-title">Manajemen Akun Terdaftar</h1>
        <p class="page-subtitle">Kelola akun pelapor, teknisi, dan admin kampus yang terdaftar pada sistem.</p>
      </div>
      <button type="button" class="btn btn--primary" onclick="openAddAccountModal()">+ Tambah akun baru</button>
    </div>

    <div class="grid-3">
      <div class="kpi-strip-card">
        <div style="font-size:0.82rem;color:var(--text-secondary);font-weight:700;">Total Akun Terdaftar</div>
        <div class="kpi-number">${accounts.length}</div>
        <div style="font-size:0.8rem;color:var(--text-secondary);">Pelapor: ${pelaporCount} · Teknisi: ${teknisiCount} · Admin: ${adminCount}</div>
      </div>
      <div class="kpi-strip-card kpi-strip-card--progress">
        <div style="font-size:0.82rem;color:var(--text-secondary);font-weight:700;">Petugas Aktif</div>
        <div class="kpi-number">${teknisiCount + adminCount}</div>
        <div style="font-size:0.8rem;color:var(--text-secondary);">Teknisi & Admin terverifikasi</div>
      </div>
      <div class="kpi-strip-card kpi-strip-card--unfixed">
        <div style="font-size:0.82rem;color:var(--text-secondary);font-weight:700;">Diblokir / Nonaktif</div>
        <div class="kpi-number">${blockedCount}</div>
        <div style="font-size:0.8rem;color:var(--text-secondary);">Akses ditangguhkan sementara</div>
      </div>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div class="search-box">
        ${ICONS.search}
        <input class="form-input" type="search" placeholder="Cari nama, email kampus, NIM/NIP, ID petugas, atau unit..." value="${escapeHtml(state.adminAccountSearch || '')}" oninput="state.adminAccountSearch = this.value; saveState(); render();" />
      </div>

      <div class="filter-pills-row">
        ${['Semua', 'Pelapor', 'Teknisi', 'Admin', 'Diblokir / Nonaktif'].map(tab => `
          <button type="button" class="filter-pill ${roleFilter === tab ? 'active' : ''}" onclick="state.adminAccountRoleFilter = '${tab}'; saveState(); render();">${tab}</button>
        `).join('')}
      </div>
    </section>

    ${filtered.length === 0 ? `
      <section class="card" style="text-align:center;padding:28px;">
        <div style="font-weight:800;font-size:1rem;">Tidak ada akun yang cocok dengan filter</div>
        <p style="font-size:0.84rem;color:var(--text-secondary);margin-top:4px;">Tambahkan akun teknisi/admin baru atau ubah kata kunci pencarian.</p>
      </section>
    ` : `
      <section class="grid-2">
        ${filtered.map(acc => {
          const isCurrent = state.currentUser && state.currentUser.email.toLowerCase() === acc.email.toLowerCase();
          const isSuspended = acc.status === 'Diblokir' || acc.status === 'Nonaktif';
          const idBadge = acc.role === 'admin' ? (acc.adminId || acc.id) : acc.role === 'teknisi' ? (acc.techId || acc.id) : (acc.nimNip || acc.id);
          return `
            <article class="report-card">
              <div class="report-card-top">
                <div style="display:flex;align-items:center;gap:10px;">
                  <div style="width:40px;height:40px;border-radius:50%;background:var(--bg-soft);color:var(--primary);display:flex;align-items:center;justify-content:center;font-weight:800;">
                    ${escapeHtml(acc.name.charAt(0).toUpperCase())}
                  </div>
                  <div>
                    <div style="font-weight:800;font-size:1rem;">${escapeHtml(acc.name)} ${isCurrent ? '<span style="font-size:0.75rem;color:var(--primary);">(Anda)</span>' : ''}</div>
                    <div style="font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(acc.email)}</div>
                  </div>
                </div>
                <span class="status-badge ${isSuspended ? 'status-badge--danger' : 'status-badge--fixed'}">${escapeHtml(acc.status || 'Aktif')}</span>
              </div>

              <div class="kv-table">
                <div class="kv-row"><span class="kv-key">Peran</span><span class="kv-val">${escapeHtml(roleLabels[acc.role] || acc.role)}</span></div>
                <div class="kv-row"><span class="kv-key">ID / NIM / NIP</span><span class="kv-val">${escapeHtml(idBadge)}</span></div>
                <div class="kv-row"><span class="kv-key">Unit / Prodi</span><span class="kv-val">${escapeHtml(acc.unit || '-')}</span></div>
              </div>

              <div class="report-divider"></div>

              <div class="report-card-footer" style="flex-wrap:wrap;gap:8px;">
                <button type="button" class="btn btn--soft btn--sm" onclick="openEditAccountModal('${escapeHtml(acc.id)}')">Edit akun</button>
                ${!isCurrent ? `
                  <button type="button" class="btn btn--secondary btn--sm" onclick="toggleAccountStatus('${escapeHtml(acc.id)}')">
                    ${isSuspended ? 'Aktifkan kembali' : 'Nonaktifkan'}
                  </button>
                  <button type="button" class="btn btn--danger btn--sm" onclick="confirmDeleteRegisteredAccount('${escapeHtml(acc.id)}')">Hapus</button>
                ` : `
                  <span style="font-size:0.78rem;color:var(--text-secondary);">Akun sesi aktif</span>
                `}
              </div>
            </article>
          `;
        }).join('')}
      </section>
    `}
  `;
  return wrapAuthenticatedLayout(content, true);
}

/* ==========================================================================
   SCREEN RENDERERS: 05 — BANTUAN BERSAMA (B01 - B03)
   ========================================================================== */
function renderScreenB01() {
  const content = `
    <div>
      <h1 class="page-title">Panduan Penggunaan</h1>
      <p class="page-subtitle">Ikuti langkah sesuai peran Anda. Semua laporan dan pembaruan harus sesuai kondisi nyata.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="eyebrow-label">UNTUK PELAPOR</div>
        <h2 class="section-heading">Laporkan kendala dengan jelas</h2>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">01 · Cek laporan yang sudah ada</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Buka Status, lalu cari fasilitas dan lokasinya. Jika sudah ada, ikuti laporan yang sama.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">02 · Buat laporan dengan bukti</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Pilih fasilitas dan lokasi, unggah foto asli, lalu jelaskan kerusakan yang ditemukan.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">03 · Tinjau dan kirim</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Pastikan informasi benar, centang pernyataan, lalu pilih Konfirmasi & kirim.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">04 · Pantau progres laporan</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Buka Status untuk melihat perkembangan: belum, sedang, atau telah diperbaiki.</p>
        </div>
      </section>

      <section class="card" style="display:flex;flex-direction:column;gap:12px;">
        <div class="eyebrow-label">UNTUK TEKNISI</div>
        <h2 class="section-heading">Tangani tugas sampai selesai</h2>

        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">01 · Masuk dengan akun terdaftar</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Gunakan akun teknisi yang didaftarkan dan diberi izin oleh pengelola kampus.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">02 · Ambil tugas sesuai kewenangan</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Periksa lokasi dan penanggung jawab. Hindari tugas yang sudah ditangani teknisi lain.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">03 · Perbarui proses perbaikan</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Pilih status sesuai kondisi aktual dan tambahkan catatan perkembangan untuk pelapor.</p>
        </div>
        <div class="callout-box">
          <div style="font-weight:800;font-size:0.9rem;">04 · Selesaikan dengan bukti hasil</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);">Unggah foto hasil dan catatan perbaikan, lalu simpan status Telah diperbaiki.</p>
        </div>
      </section>
    </div>

    <section class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
      <div>
        <div style="font-weight:800;font-size:0.95rem;">Admin: gunakan email terdaftar</div>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Kelola laporan, prioritas, dan penugasan teknisi sesuai prosedur kampus.</p>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn--secondary btn--sm" onclick="navigateTo('B02')">Buka FAQ</button>
        <button type="button" class="btn btn--primary btn--sm" onclick="navigateTo('B03')">Hubungi pengelola</button>
      </div>
    </section>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenB02() {
  const q = state.faqSearch.trim().toLowerCase();
  const cat = state.faqCategory;

  const filteredFaqs = FAQ_DATA.filter(item => {
    if (cat !== 'Semua' && item.category !== cat) return false;
    if (q && !`${item.question} ${item.answer}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const content = `
    <div>
      <h1 class="page-title">FAQ — Pertanyaan Umum</h1>
      <p class="page-subtitle">Jawaban singkat tentang pelaporan, status perbaikan, dan akses akun aplikasi kampus.</p>
    </div>

    <section class="card" style="display:flex;flex-direction:column;gap:12px;">
      <div class="search-box">
        ${ICONS.search}
        <input class="form-input" type="search" placeholder="Cari pertanyaan atau kata kunci (misal: foto, akses akun, status)..." value="${escapeHtml(state.faqSearch)}" oninput="state.faqSearch = this.value; saveState(); render();" />
      </div>

      <div class="filter-pills-row">
        ${['Semua', 'Pelaporan', 'Perbaikan', 'Akun & akses'].map(c => `
          <button type="button" class="filter-pill ${cat === c ? 'active' : ''}" onclick="state.faqCategory = '${c}'; saveState(); render();">${c}</button>
        `).join('')}
      </div>
    </section>

    <section style="display:flex;flex-direction:column;gap:10px;">
      ${filteredFaqs.length === 0 ? `
        <div class="card" style="text-align:center;padding:24px;">
          <div style="font-weight:800;margin-bottom:4px;">Tidak ada hasil yang cocok</div>
          <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Pilih kategori Semua atau ubah kata kunci pencarian.</p>
          <button type="button" class="btn btn--secondary btn--sm" onclick="state.faqSearch=''; state.faqCategory='Semua'; saveState(); render();">Tampilkan semua FAQ</button>
        </div>
      ` : filteredFaqs.map(item => {
        const isOpen = state.openFaqIds.includes(item.id);
        return `
          <div class="faq-item">
            <button type="button" class="faq-trigger" onclick="toggleFaqItem('${item.id}')">
              <span>${escapeHtml(item.question)}</span>
              <span style="font-size:1.2rem;color:var(--primary);">${isOpen ? '−' : '+'}</span>
            </button>
            ${isOpen ? `<div class="faq-answer">${escapeHtml(item.answer)}</div>` : ''}
          </div>
        `;
      }).join('')}
    </section>

    <div class="grid-2">
      <div class="card">
        <div style="font-weight:800;font-size:0.96rem;margin-bottom:4px;">Belum menemukan jawaban?</div>
        <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:12px;">Baca panduan cepat atau sampaikan kendala kepada pengelola kampus.</p>
        <button type="button" class="btn btn--primary btn--sm" onclick="navigateTo('B03')">Hubungi pengelola</button>
      </div>
      <div class="card">
        <div style="font-weight:800;font-size:0.96rem;margin-bottom:4px;">Akses petugas tetap aman</div>
        <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:12px;">Email Admin dan Teknisi wajib terdaftar sesuai peran. Pilihan peran saja tidak memberi izin.</p>
        <button type="button" class="btn btn--secondary btn--sm" onclick="navigateTo('B01')">Baca panduan penggunaan</button>
      </div>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

function renderScreenB03() {
  const sf = state.supportForm;
  const content = `
    <div>
      <h1 class="page-title">Pusat Bantuan</h1>
      <p class="page-subtitle">Pilih bantuan mandiri atau kirim pertanyaan akun dan kendala aplikasi kepada pengelola.</p>
    </div>

    <div class="grid-2" style="align-items:start;">
      <section class="card">
        <div class="section-heading" style="margin-bottom:4px;">Kirim permintaan bantuan</div>
        <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:16px;">Untuk pertanyaan akun, penggunaan, atau kendala aplikasi.</p>

        <form onsubmit="submitSupportTicket(event)">
          <div class="form-group">
            <label class="form-label" for="sup-topic">Topik bantuan <span class="req">*</span></label>
            <select class="form-select" id="sup-topic" required onchange="state.supportForm.topic = this.value; saveState();">
              <option value="">Pilih topik bantuan...</option>
              <option value="Akun & akses" ${sf.topic === 'Akun & akses' ? 'selected' : ''}>Akun & akses</option>
              <option value="Pelaporan fasilitas" ${sf.topic === 'Pelaporan fasilitas' ? 'selected' : ''}>Pelaporan fasilitas</option>
              <option value="Kendala aplikasi" ${sf.topic === 'Kendala aplikasi' ? 'selected' : ''}>Kendala aplikasi</option>
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="sup-rep-id">Nomor laporan (opsional)</label>
            <select class="form-select" id="sup-rep-id" onchange="state.supportForm.reportId = this.value; saveState();">
              <option value="">Tanpa nomor laporan</option>
              ${state.reports.map(r => `<option value="${escapeHtml(r.id)}" ${sf.reportId === r.id ? 'selected' : ''}>#${escapeHtml(r.id)} — ${escapeHtml(r.title)}</option>`).join('')}
            </select>
          </div>

          <div class="form-group">
            <label class="form-label" for="sup-msg">Ceritakan kendala Anda <span class="req">*</span></label>
            <textarea class="form-textarea" id="sup-msg" required placeholder="Tuliskan detail pertanyaan atau kendala yang Anda alami..." oninput="state.supportForm.message = this.value; saveState();">${escapeHtml(sf.message)}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Lampiran tangkapan layar (opsional)</label>
            <input class="form-input" type="file" accept="image/*" onchange="if(this.files[0]){ state.supportForm.attachmentName = this.files[0].name; saveState(); }" />
          </div>

          <button type="submit" class="btn btn--primary btn--full">Kirim permintaan</button>
          <p style="font-size:0.79rem;color:var(--text-secondary);margin-top:8px;">Jangan sertakan data sensitif atau kata sandi.</p>
        </form>
      </section>

      <section style="display:flex;flex-direction:column;gap:14px;">
        <div class="card">
          <div style="font-weight:800;font-size:0.98rem;margin-bottom:4px;">Baca panduan & FAQ</div>
          <p style="font-size:0.84rem;color:var(--text-secondary);margin-bottom:12px;">Panduan pelaporan, akses petugas, dan arti status perbaikan.</p>
          <button type="button" class="btn btn--secondary btn--full" onclick="navigateTo('B02')">Lihat jawaban yang tersedia</button>
        </div>

        <div class="callout-box--warning callout-box">
          <div style="font-weight:800;font-size:0.95rem;margin-bottom:4px;">Keamanan lebih dulu</div>
          <p style="font-size:0.83rem;color:var(--text-secondary);margin-bottom:6px;">Fasilitas berbahaya (seperti korsleting listrik berat atau kebocoran gas/air besar)? Hindari area kerusakan dan hubungi petugas kampus secara langsung.</p>
          <p style="font-size:0.8rem;font-weight:700;">Jangan kirim kata sandi atau kode verifikasi melalui pesan bantuan.</p>
        </div>

        ${state.supportTickets.length > 0 ? `
          <div class="card">
            <div class="section-heading" style="margin-bottom:10px;">Tiket Bantuan Terkirim (${state.supportTickets.length})</div>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${state.supportTickets.map(t => `
                <div class="callout-box" style="padding:12px;">
                  <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:800;">
                    <span style="color:var(--primary);">${escapeHtml(t.receiptId)}</span>
                    <span>${escapeHtml(t.topic)}</span>
                  </div>
                  <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:4px;">${escapeHtml(t.message)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </section>
    </div>
  `;
  return wrapAuthenticatedLayout(content, true);
}

/* ==========================================================================
   INTERACTIVE HANDLERS & MODALS
   ========================================================================== */
function openInitialAdminSetupModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Daftarkan Admin Utama</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Buat akun pengelola resmi pertama untuk mengelola layanan SIKAFUS.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="handleInitialAdminSetupSubmit(event)">
      <div class="form-group">
        <label class="form-label" for="setup-admin-name">Nama lengkap pengelola <span class="req">*</span></label>
        <input class="form-input" id="setup-admin-name" type="text" required placeholder="Contoh: Pengelola Sarana Kampus" />
      </div>
      <div class="form-group">
        <label class="form-label" for="setup-admin-email">Email resmi Admin <span class="req">*</span></label>
        <input class="form-input" id="setup-admin-email" type="email" required placeholder="admin@kampus.ac.id" />
      </div>
      <div class="form-group">
        <label class="form-label" for="setup-admin-unit">Unit kerja <span class="req">*</span></label>
        <input class="form-input" id="setup-admin-unit" type="text" required value="Pengelola Sarana Kampus" />
      </div>
      <div class="form-group">
        <label class="form-label" for="setup-admin-pass">Kata sandi <span class="req">*</span></label>
        <input class="form-input" id="setup-admin-pass" type="password" required minlength="8" placeholder="Minimal 8 karakter" />
      </div>
      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Simpan & Aktifkan Admin</button>
      </div>
    </form>
  `);
}

function handleInitialAdminSetupSubmit(event) {
  event.preventDefault();
  const name = (document.getElementById('setup-admin-name')?.value || '').trim();
  const email = (document.getElementById('setup-admin-email')?.value || '').trim().toLowerCase();
  const unit = (document.getElementById('setup-admin-unit')?.value || '').trim() || 'Pengelola Sarana Kampus';
  const password = document.getElementById('setup-admin-pass')?.value || '';

  if (!name || !email || password.length < 8) {
    showToast('Lengkapi semua kolom dengan kata sandi minimal 8 karakter.', 'warning');
    return;
  }

  state.registeredAccounts = state.registeredAccounts || [];
  if (state.registeredAccounts.some(a => a.email.toLowerCase() === email)) {
    showToast('Email tersebut sudah terdaftar di sistem.', 'warning');
    return;
  }

  const newAdmin = {
    id: 'ACC-A' + String(Date.now()).slice(-4),
    name,
    username: '@' + email.split('@')[0].slice(0, 14),
    email,
    password,
    role: 'admin',
    adminId: 'ADM-001',
    unit,
    status: 'Aktif · Terverifikasi'
  };

  state.registeredAccounts.push(newAdmin);
  state.pendingEmail = email;
  saveState();
  closeModal();
  render();
  showToast(`Admin utama (${name}) berhasil didaftarkan. Silakan masuk menggunakan email dan kata sandi Anda.`, 'success', 5000);
}

function openPelaporRegisterModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Daftar Akun Pelapor</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Pendaftaran mandiri khusus mahasiswa, dosen, dan staf civitas akademika.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="handlePelaporRegisterSubmit(event)">
      <div class="form-group">
        <label class="form-label" for="reg-name">Nama lengkap <span class="req">*</span></label>
        <input class="form-input" id="reg-name" type="text" required placeholder="Masukkan nama lengkap Anda" />
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-nim">NIM / NIP <span class="req">*</span></label>
        <input class="form-input" id="reg-nim" type="text" required placeholder="Masukkan NIM atau NIP" />
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-status">Status civitas <span class="req">*</span></label>
        <select class="form-select" id="reg-status">
          <option value="Mahasiswa">Mahasiswa</option>
          <option value="Dosen">Dosen</option>
          <option value="Tenaga Kependidikan">Tenaga Kependidikan</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-unit">Program studi / unit <span class="req">*</span></label>
        <input class="form-input" id="reg-unit" type="text" required placeholder="Contoh: Teknik Informatika / Fakultas Tarbiyah" />
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-email">Email kampus <span class="req">*</span></label>
        <input class="form-input" id="reg-email" type="email" required placeholder="nama@mhs.kampus.ac.id" />
      </div>
      <div class="form-group">
        <label class="form-label" for="reg-pass">Kata sandi <span class="req">*</span></label>
        <input class="form-input" id="reg-pass" type="password" required minlength="6" placeholder="Minimal 6 karakter" />
      </div>
      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Daftar Sekarang</button>
      </div>
    </form>
  `);
}

function handlePelaporRegisterSubmit(event) {
  event.preventDefault();
  const name = (document.getElementById('reg-name')?.value || '').trim();
  const nimNip = (document.getElementById('reg-nim')?.value || '').trim();
  const civitasStatus = document.getElementById('reg-status')?.value || 'Mahasiswa';
  const unit = (document.getElementById('reg-unit')?.value || '').trim();
  const email = (document.getElementById('reg-email')?.value || '').trim().toLowerCase();
  const password = document.getElementById('reg-pass')?.value || '';

  if (!name || !nimNip || !unit || !email || password.length < 6) {
    showToast('Lengkapi seluruh data pendaftaran akun pelapor.', 'warning');
    return;
  }

  state.registeredAccounts = state.registeredAccounts || [];
  if (state.registeredAccounts.some(a => a.email.toLowerCase() === email)) {
    showToast('Email ini sudah terdaftar. Silakan langsung masuk.', 'warning');
    return;
  }

  const newPelapor = {
    id: 'ACC-P' + String(Date.now()).slice(-4),
    name,
    username: '@' + email.split('@')[0].slice(0, 14),
    email,
    password,
    role: 'pelapor',
    nimNip,
    civitasStatus,
    unit,
    status: 'Aktif'
  };

  state.registeredAccounts.push(newPelapor);
  state.pendingEmail = email;
  saveState();
  closeModal();
  render();
  showToast(`Pendaftaran berhasil! Silakan masuk sebagai Pelapor (${name}).`, 'success', 4500);
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const emailEl = document.getElementById('login-email');
  const passEl = document.getElementById('login-password');
  const email = (emailEl ? emailEl.value : state.pendingEmail).trim().toLowerCase();
  const password = passEl ? passEl.value : '';

  if (!email) {
    showToast('Masukkan alamat email kampus Anda.', 'warning');
    return;
  }

  const accounts = state.registeredAccounts || [];
  const matched = accounts.find(a => a.email.toLowerCase() === email);

  if (!matched) {
    showToast('Email belum terdaftar. Silakan daftar sebagai Pelapor atau hubungi Admin kampus.', 'warning', 4500);
    return;
  }

  if (matched.password && password !== matched.password) {
    showToast('Kata sandi tidak sesuai dengan akun terdaftar.', 'warning');
    return;
  }

  if (matched.status === 'Diblokir' || matched.status === 'Nonaktif') {
    showToast('Akun Anda sedang dinonaktifkan atau diblokir. Hubungi pengelola kampus.', 'warning', 5000);
    return;
  }

  state.pendingEmail = email;
  saveState();
  navigateTo('A02');
}

function selectConfirmedRole(role) {
  const email = (state.pendingEmail || '').toLowerCase();
  if (!email) {
    navigateTo('A01', false);
    return;
  }
  const accounts = state.registeredAccounts || [];
  const matchedAccount = accounts.find(a => a.email.toLowerCase() === email);

  if (!matchedAccount) {
    showToast('Akun tidak ditemukan. Silakan masuk kembali.', 'warning');
    navigateTo('A01', false);
    return;
  }

  if (matchedAccount.status === 'Diblokir' || matchedAccount.status === 'Nonaktif') {
    showToast('Akun Anda sedang diblokir atau dinonaktifkan.', 'warning');
    navigateTo('A01', false);
    return;
  }

  if (role === 'pelapor') {
    state.currentUser = { ...matchedAccount, role: 'pelapor' };
    state.history = [];
    saveState();
    showToast(`Berhasil masuk sebagai Pelapor (${matchedAccount.name})`, 'success');
    navigateTo('P01', false);
    return;
  }

  // Teknisi or Admin requires registered account with matching role + 6-digit OTP verification
  if (matchedAccount.role !== role) {
    navigateTo('A05');
    return;
  }

  state.pendingRole = role;
  state.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  state.otpInput = ['', '', '', '', '', ''];
  state.otpError = '';
  saveState();
  showToast(`Kode verifikasi 6 digit dikirim ke ${email}: ${state.generatedOtp}`, 'info', 7000);
  navigateTo(role === 'teknisi' ? 'A03' : 'A04');
}

function handleOtpDigitInput(idx, val) {
  const clean = val.replace(/\D/g, '').slice(-1);
  state.otpInput[idx] = clean;
  state.otpError = '';
  const box = document.getElementById(`otp-box-${idx}`);
  if (box) box.value = clean;
  if (clean && idx < 5) {
    const next = document.getElementById(`otp-box-${idx + 1}`);
    if (next) next.focus();
  }
  saveState();
}

function handleOtpKeyDown(idx, event) {
  if (event.key === 'Backspace' && !state.otpInput[idx] && idx > 0) {
    const prev = document.getElementById(`otp-box-${idx - 1}`);
    if (prev) prev.focus();
  }
}

function autoFillOtp() {
  state.otpInput = state.generatedOtp.split('');
  state.otpError = '';
  saveState();
  render();
}

function resendOtpCode() {
  state.generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
  state.otpInput = ['', '', '', '', '', ''];
  state.otpError = '';
  saveState();
  showToast(`Kode verifikasi baru dikirim: ${state.generatedOtp}`, 'info', 6000);
  render();
}

function handleOtpSubmit(event, targetRole) {
  event.preventDefault();
  const entered = state.otpInput.join('');
  if (entered.length < 6) {
    state.otpError = 'Lengkapi 6 digit kode verifikasi terlebih dahulu.';
    render();
    return;
  }
  if (entered !== state.generatedOtp) {
    state.otpError = 'Kode verifikasi tidak sesuai. Periksa kembali atau kirim ulang kode.';
    render();
    return;
  }

  const email = (state.pendingEmail || '').toLowerCase();
  const acc = (state.registeredAccounts || []).find(a => a.email.toLowerCase() === email && a.role === targetRole);
  if (!acc) {
    navigateTo('A05');
    return;
  }

  state.currentUser = { ...acc };
  state.history = [];
  saveState();
  showToast(`Verifikasi berhasil! Selamat datang, ${acc.name}.`, 'success');
  navigateTo(targetRole === 'teknisi' ? 'T01' : 'AD01', false);
}

// Account Switcher Modal (Production Clean - No Sample Accounts)
function openAccountSwitcherModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.2rem;">Ganti akun</h3>
        <p style="font-size:0.84rem;color:var(--text-secondary);">Keluar dari sesi saat ini untuk masuk menggunakan email akun kampus terdaftar lainnya.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <div class="callout-box" style="margin:14px 0;">
      <div style="font-weight:800;font-size:0.88rem;margin-bottom:2px;">Autentikasi sesuai akun terdaftar</div>
      <p style="font-size:0.82rem;color:var(--text-secondary);">Setiap pengguna wajib masuk dengan email dan kata sandi masing-masing. Akses Teknisi dan Admin memerlukan verifikasi 6 digit kode.</p>
    </div>

    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn--primary" style="flex:1;" onclick="closeModal(); state.currentUser=null; state.pendingEmail=''; state.history=[]; saveState(); navigateTo('A01', false);">Ke halaman masuk</button>
    </div>
  `);
}

// Pelapor Actions (P02 - P05)
function handleReportPhotoUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Ukuran foto melebihi batas maksimal 5 MB.', 'warning');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    state.draftReport.photoUrl = e.target.result;
    state.draftReport.photoName = file.name;
    saveState();
    render();
    showToast('Foto kerusakan berhasil dilampirkan.', 'success');
  };
  reader.readAsDataURL(file);
}

function removeDraftPhoto() {
  state.draftReport.photoUrl = '';
  state.draftReport.photoName = '';
  saveState();
  render();
}

function setDraftFacility(fac) {
  state.draftReport.facility = fac;
  saveState();
  render();
}

function setDraftLocation(loc) {
  state.draftReport.location = loc;
  saveState();
  render();
}

function proceedToReviewReport() {
  const d = state.draftReport;
  const resolvedFacility = d.facility === 'Lainnya' ? d.customFacility.trim() : d.facility;
  const resolvedLocation = d.location === 'Lokasi Lainnya' ? d.customLocation.trim() : d.location;

  if (!d.photoUrl) {
    showToast('Unggah foto kerusakan terlebih dahulu.', 'warning');
    return;
  }
  if (!resolvedFacility) {
    showToast('Pilih jenis fasilitas yang mengalami kerusakan.', 'warning');
    return;
  }
  if (!resolvedLocation) {
    showToast('Pilih tempat atau lokasi kerusakan fasilitas.', 'warning');
    return;
  }
  navigateTo('P03');
}

function toggleDraftCheck(key, checked) {
  state.draftReport[key] = checked;
  saveState();
  render();
}

function submitFinalReport() {
  const d = state.draftReport;
  if (!(d.check1 && d.check2 && d.check3)) {
    showToast('Centang ketiga pernyataan kebenaran laporan.', 'warning');
    return;
  }
  const resolvedFacility = d.facility === 'Lainnya' ? d.customFacility.trim() : d.facility;
  const resolvedLocation = d.location === 'Lokasi Lainnya' ? d.customLocation.trim() : d.location;
  const maxNum = state.reports.reduce((acc, r) => {
    const n = parseInt(r.id.replace(/\D/g, ''), 10) || 18;
    return Math.max(acc, n);
  }, 18);
  const newId = `SK-${String(maxNum + 1).padStart(4, '0')}`;
  const user = state.currentUser;

  const newReport = {
    id: newId,
    facility: resolvedFacility,
    title: `${resolvedFacility} rusak`,
    location: resolvedLocation,
    description: d.description.trim() || `${resolvedFacility} di ${resolvedLocation} mengalami kerusakan dan perlu penanganan teknisi.`,
    reporterName: user.name,
    reporterUsername: user.username || '@civitas',
    reporterEmail: user.email,
    isMine: true,
    followers: 1,
    followedByMe: true,
    status: 'Belum diperbaiki',
    assignee: '',
    createdAt: 'Baru saja',
    updatedAt: 'Baru saja',
    estimateHours: null,
    startTime: '',
    targetTime: '',
    overdue: false,
    overdueText: '',
    flaggedFake: false,
    moderationStatus: 'Normal',
    techNote: '',
    photoUrl: d.photoUrl,
    proofPhotoUrl: ''
  };

  state.reports.unshift(newReport);
  state.lastSubmittedReportId = newId;
  state.draftReport = {
    photoUrl: '',
    photoName: '',
    facility: '',
    customFacility: '',
    location: '',
    customLocation: '',
    description: '',
    check1: false,
    check2: false,
    check3: false
  };
  saveState();
  showToast(`Laporan #${newId} berhasil dikirim!`, 'success');
  navigateTo('P04');
}

function toggleFollowReport(reportId) {
  const rep = state.reports.find(r => r.id === reportId);
  if (!rep) return;
  rep.followedByMe = !rep.followedByMe;
  rep.followers += rep.followedByMe ? 1 : -1;
  saveState();
  render();
  showToast(rep.followedByMe ? `Anda mengikuti laporan #${rep.id}` : `Berhenti mengikuti #${rep.id}`, 'info');
}

function resetPelaporFilters() {
  state.pelaporSearch = '';
  state.pelaporLocationFilter = 'Semua lokasi';
  state.pelaporScope = 'all';
  state.pelaporStatusFilter = 'Semua';
  saveState();
  render();
}

function openReportDetailModal(reportId) {
  const rep = state.reports.find(r => r.id === reportId);
  if (!rep) return;

  openModal(`
    <div class="modal-header">
      <div>
        <div class="report-ticket-id">#${escapeHtml(rep.id)}</div>
        <h3 class="section-heading" style="font-size:1.2rem;">${escapeHtml(rep.title)}</h3>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
      <span class="status-badge ${getStatusBadgeClass(rep.status)}">${escapeHtml(rep.status)}</span>
      <span class="settings-value-pill">📍 ${escapeHtml(rep.location)}</span>
      <span class="settings-value-pill">👷 ${escapeHtml(rep.assignee || 'Belum ditugaskan')}</span>
    </div>

    ${rep.photoUrl ? `
      <div class="photo-preview-box" style="margin-bottom:14px;">
        <img src="${rep.photoUrl}" alt="Foto laporan fasilitas" />
      </div>
    ` : ''}

    <div class="kv-table" style="margin-bottom:14px;">
      <div class="kv-row"><span class="kv-key">Waktu laporan</span><span class="kv-val">${escapeHtml(rep.createdAt)}</span></div>
      <div class="kv-row"><span class="kv-key">Pembaruan terakhir</span><span class="kv-val">${escapeHtml(rep.updatedAt)}</span></div>
      ${rep.targetTime ? `<div class="kv-row"><span class="kv-key">Target penyelesaian</span><span class="kv-val">${escapeHtml(rep.targetTime)}</span></div>` : ''}
      <div class="kv-row"><span class="kv-key">Dukungan pelapor</span><span class="kv-val">${rep.followers} pengguna mengikuti</span></div>
    </div>

    <div class="callout-box" style="margin-bottom:12px;">
      <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Deskripsi kerusakan</div>
      <p style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(rep.description)}</p>
    </div>

    <div class="callout-box" style="margin-bottom:14px;">
      <div style="font-weight:800;font-size:0.86rem;margin-bottom:2px;">Catatan teknisi tersimpan</div>
      <p style="font-size:0.84rem;color:var(--text-secondary);">${escapeHtml(rep.techNote || 'Belum ada catatan pembaruan dari teknisi.')}</p>
    </div>

    ${rep.proofPhotoUrl ? `
      <div style="margin-bottom:14px;">
        <div style="font-weight:800;font-size:0.88rem;margin-bottom:6px;">Bukti foto hasil perbaikan</div>
        <div class="photo-preview-box">
          <img src="${rep.proofPhotoUrl}" alt="Bukti hasil perbaikan" />
        </div>
      </div>
    ` : ''}

    <button type="button" class="btn btn--primary btn--full" onclick="closeModal()">Tutup</button>
  `);
}

// Teknisi Actions (T01 - T04)
function openAssignTaskScreen(taskId) {
  state.selectedTaskId = taskId;
  state.assignForm = { duration: 2, startTime: '10.00 WIB', planNote: '' };
  saveState();
  navigateTo('T02');
}

function confirmAssignTask(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  if (!task) return;
  const f = state.assignForm;
  const target = calculateTargetTime(f.startTime, f.duration);

  task.assignee = state.currentUser.name;
  task.status = 'Sedang diperbaiki';
  task.estimateHours = f.duration;
  task.startTime = f.startTime;
  task.targetTime = target;
  task.notStarted = false;
  task.updatedAt = 'Baru saja';
  if (f.planNote.trim()) {
    task.techNote = f.planNote.trim();
  }
  saveState();
  showToast(`Tugas #${task.id} berhasil diambil (Target: ${target})`, 'success');
  navigateTo('T01');
}

function openUpdateTaskScreen(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  state.selectedTaskId = taskId;
  state.updateTaskForm = {
    status: task ? task.status : 'Sedang diperbaiki',
    note: task ? (task.techNote || '') : '',
    proofUrl: task ? (task.proofPhotoUrl || '') : '',
    proofName: task && task.proofPhotoUrl ? 'bukti-perbaikan.jpg' : ''
  };
  saveState();
  navigateTo('T03');
}

function handleTechProofUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) {
    showToast('Ukuran foto bukti maksimal 5 MB.', 'warning');
    return;
  }
  const reader = new FileReader();
  reader.onload = (e) => {
    state.updateTaskForm.proofUrl = e.target.result;
    state.updateTaskForm.proofName = file.name;
    saveState();
    render();
    showToast('Bukti foto hasil perbaikan berhasil diunggah.', 'success');
  };
  reader.readAsDataURL(file);
}

function submitTaskUpdate(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  if (!task) return;
  const u = state.updateTaskForm;

  if (!u.note.trim()) {
    showToast('Isi catatan pembaruan penanganan terlebih dahulu.', 'warning');
    return;
  }
  if (u.status === 'Telah diperbaiki' && !u.proofUrl) {
    showToast('Status "Telah diperbaiki" wajib menyertakan foto bukti perbaikan.', 'warning');
    return;
  }

  task.status = u.status;
  task.techNote = u.note.trim();
  task.updatedAt = 'Baru saja';
  if (u.status === 'Telah diperbaiki') {
    task.overdue = false;
    task.notStarted = false;
    task.proofPhotoUrl = u.proofUrl;
  }
  saveState();
  showToast(`Pembaruan tugas #${task.id} tersimpan.`, 'success');
  navigateTo('T04');
}

// Admin Actions (AD01 - AD05)
function openAdminReviewScreen(reportId) {
  state.reviewReportId = reportId;
  saveState();
  navigateTo('AD03');
}

function resolveModeration(reportId, newModStatus) {
  const rep = state.reports.find(r => r.id === reportId);
  if (!rep) return;
  rep.moderationStatus = newModStatus;
  if (newModStatus === 'Valid') {
    rep.flaggedFake = false;
  }
  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Moderasi #${rep.id}: ${newModStatus}`,
    detail: state.moderationForm.note
  });
  saveState();
  showToast(`Status moderasi #${rep.id} diperbarui menjadi "${newModStatus}".`, 'success');
  navigateTo('AD02');
}

function setBlockDuration(dur) {
  state.moderationForm.blockDuration = dur;
  state.moderationForm.blockMessage = dur === 'Permanen'
    ? 'Akun Anda diblokir permanen karena pelanggaran laporan palsu berulang yang terkonfirmasi.'
    : `Akun Anda diblokir sementara selama ${dur} karena laporan tidak sesuai kondisi nyata di lapangan.`;
  saveState();
  render();
}

function confirmBlockAccount(reportId) {
  const rep = state.reports.find(r => r.id === reportId);
  if (!rep) return;
  rep.moderationStatus = 'Diblokir';
  rep.flaggedFake = false;
  state.blockedAccounts.push({
    name: rep.reporterName,
    username: rep.reporterUsername,
    reason: state.moderationForm.blockReason,
    duration: state.moderationForm.blockDuration,
    time: 'Baru saja'
  });
  if (rep.reporterEmail && Array.isArray(state.registeredAccounts)) {
    const targetAcc = state.registeredAccounts.find(a => a.email.toLowerCase() === rep.reporterEmail.toLowerCase());
    if (targetAcc) targetAcc.status = 'Diblokir';
  }
  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Blokir akun ${rep.reporterName} (${state.moderationForm.blockDuration})`,
    detail: state.moderationForm.blockReason
  });
  saveState();
  showToast(`Akun ${rep.reporterName} berhasil diblokir (${state.moderationForm.blockDuration}).`, 'warning');
  navigateTo('AD01');
}

function sendTechnicianReminder(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  if (!task) return;
  const recipient = task.assignee || 'Tim Sarana';
  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Pengingat dikirim ke ${recipient}`,
    detail: `Tindak lanjut tugas #${task.id} (${task.title} · ${task.location})`
  });
  saveState();
  showToast(`Pengingat pembaruan progres dikirim ke ${recipient}.`, 'info');
  render();
}

function openAdminReassignModal(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  if (!task) return;

  openModal(`
    <div class="modal-header">
      <div>
        <div class="report-ticket-id">#${escapeHtml(task.id)} · ${escapeHtml(task.title)}</div>
        <h3 class="section-heading" style="font-size:1.15rem;">Tugaskan / Alihkan Teknisi</h3>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <p style="font-size:0.85rem;color:var(--text-secondary);margin-bottom:14px;">Penanggung jawab saat ini: <strong>${escapeHtml(task.assignee || 'Belum ditugaskan')}</strong></p>

    <div class="form-group">
      <label class="form-label" for="reassign-select">Pilih teknisi / unit tujuan</label>
      <select class="form-select" id="reassign-select">
        ${getTechnicianOptions().map(t => `<option value="${escapeHtml(t)}" ${task.assignee === t ? 'selected' : ''}>${escapeHtml(t)}</option>`).join('')}
      </select>
    </div>

    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn--primary" style="flex:1;" onclick="confirmAdminReassign('${task.id}')">Simpan Penugasan</button>
    </div>
  `);
}

function confirmAdminReassign(taskId) {
  const task = state.reports.find(r => r.id === taskId);
  const sel = document.getElementById('reassign-select');
  if (!task || !sel) return;
  const newTech = sel.value;
  task.assignee = newTech;
  if (task.status === 'Belum diperbaiki') {
    task.notStarted = true;
  }
  task.updatedAt = 'Baru saja';
  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Penugasan #${task.id} ke ${newTech}`,
    detail: `${task.title} (${task.location})`
  });
  saveState();
  closeModal();
  render();
  showToast(`Tugas #${task.id} ditugaskan kepada ${newTech}.`, 'success');
}

function openAdminAuditModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Riwayat Tindakan Admin</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Log pengawasan, pengingat, dan moderasi kampus.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    ${state.adminAuditLogs.length === 0 ? `
      <div class="callout-box" style="margin:14px 0;">Belum ada tindakan pengawasan baru pada sesi ini.</div>
    ` : `
      <div style="display:flex;flex-direction:column;gap:8px;margin:14px 0;">
        ${state.adminAuditLogs.map(log => `
          <div class="callout-box" style="padding:12px;">
            <div style="display:flex;justify-content:space-between;font-size:0.82rem;font-weight:800;">
              <span>${escapeHtml(log.action)}</span>
              <span style="color:var(--primary);">${escapeHtml(log.time)}</span>
            </div>
            <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:2px;">${escapeHtml(log.detail)}</div>
          </div>
        `).join('')}
      </div>
    `}

    <button type="button" class="btn btn--primary btn--full" onclick="closeModal()">Tutup</button>
  `);
}


// Admin Registered Account Management Handlers (AD07)
function openAddAccountModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Tambah Akun Terdaftar</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Daftarkan akun Teknisi, Admin, atau Pelapor resmi kampus.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="handleAddAccountSubmit(event)">
      <div class="form-group">
        <label class="form-label" for="add-acc-role">Peran akun <span class="req">*</span></label>
        <select class="form-select" id="add-acc-role">
          <option value="teknisi">Teknisi</option>
          <option value="admin">Admin</option>
          <option value="pelapor">Pelapor</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="add-acc-name">Nama lengkap <span class="req">*</span></label>
        <input class="form-input" id="add-acc-name" type="text" required placeholder="Masukkan nama lengkap" />
      </div>
      <div class="form-group">
        <label class="form-label" for="add-acc-email">Email kampus <span class="req">*</span></label>
        <input class="form-input" id="add-acc-email" type="email" required placeholder="nama@kampus.ac.id" />
      </div>
      <div class="form-group">
        <label class="form-label" for="add-acc-code">ID Petugas / NIM / NIP <span class="req">*</span></label>
        <input class="form-input" id="add-acc-code" type="text" required placeholder="Contoh: TKS-001 / ADM-002 / NIM" />
      </div>
      <div class="form-group">
        <label class="form-label" for="add-acc-unit">Unit kerja / program studi <span class="req">*</span></label>
        <input class="form-input" id="add-acc-unit" type="text" required placeholder="Contoh: Tim sarana / Pengelola Sarana" />
      </div>
      <div class="form-group">
        <label class="form-label" for="add-acc-pass">Kata sandi awal <span class="req">*</span></label>
        <input class="form-input" id="add-acc-pass" type="password" required minlength="6" placeholder="Minimal 6 karakter" />
      </div>

      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Simpan Akun</button>
      </div>
    </form>
  `);
}

function handleAddAccountSubmit(event) {
  event.preventDefault();
  const role = document.getElementById('add-acc-role')?.value || 'teknisi';
  const name = (document.getElementById('add-acc-name')?.value || '').trim();
  const email = (document.getElementById('add-acc-email')?.value || '').trim().toLowerCase();
  const code = (document.getElementById('add-acc-code')?.value || '').trim();
  const unit = (document.getElementById('add-acc-unit')?.value || '').trim();
  const password = document.getElementById('add-acc-pass')?.value || '';

  if (!name || !email || !code || !unit || password.length < 6) {
    showToast('Lengkapi semua kolom akun baru dengan benar.', 'warning');
    return;
  }

  state.registeredAccounts = state.registeredAccounts || [];
  if (state.registeredAccounts.some(a => a.email.toLowerCase() === email)) {
    showToast('Email tersebut sudah terdaftar di sistem.', 'warning');
    return;
  }

  const prefix = role === 'admin' ? 'ACC-A' : role === 'teknisi' ? 'ACC-T' : 'ACC-P';
  const newAcc = {
    id: prefix + String(Date.now()).slice(-4),
    name,
    username: '@' + email.split('@')[0].slice(0, 14),
    email,
    password,
    role,
    unit,
    status: role === 'pelapor' ? 'Aktif' : 'Aktif · Terverifikasi'
  };
  if (role === 'admin') newAcc.adminId = code;
  else if (role === 'teknisi') newAcc.techId = code;
  else {
    newAcc.nimNip = code;
    newAcc.civitasStatus = 'Civitas Akademika';
  }

  state.registeredAccounts.unshift(newAcc);
  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Tambah akun ${role}: ${name}`,
    detail: `${email} (${unit})`
  });
  saveState();
  closeModal();
  render();
  showToast(`Akun ${name} (${role}) berhasil didaftarkan.`, 'success');
}

function openEditAccountModal(accountId) {
  const acc = (state.registeredAccounts || []).find(a => a.id === accountId);
  if (!acc) return;
  const codeVal = acc.role === 'admin' ? (acc.adminId || '') : acc.role === 'teknisi' ? (acc.techId || '') : (acc.nimNip || '');

  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Edit Akun Terdaftar</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">${escapeHtml(acc.email)}</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="handleEditAccountSubmit(event, '${escapeHtml(acc.id)}')">
      <div class="form-group">
        <label class="form-label" for="edit-acc-name">Nama lengkap <span class="req">*</span></label>
        <input class="form-input" id="edit-acc-name" type="text" required value="${escapeHtml(acc.name)}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="edit-acc-role">Peran akun <span class="req">*</span></label>
        <select class="form-select" id="edit-acc-role">
          <option value="pelapor" ${acc.role === 'pelapor' ? 'selected' : ''}>Pelapor</option>
          <option value="teknisi" ${acc.role === 'teknisi' ? 'selected' : ''}>Teknisi</option>
          <option value="admin" ${acc.role === 'admin' ? 'selected' : ''}>Admin</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="edit-acc-code">ID Petugas / NIM / NIP</label>
        <input class="form-input" id="edit-acc-code" type="text" value="${escapeHtml(codeVal)}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="edit-acc-unit">Unit kerja / program studi <span class="req">*</span></label>
        <input class="form-input" id="edit-acc-unit" type="text" required value="${escapeHtml(acc.unit || '')}" />
      </div>
      <div class="form-group">
        <label class="form-label" for="edit-acc-status">Status akun <span class="req">*</span></label>
        <select class="form-select" id="edit-acc-status">
          <option value="Aktif" ${acc.status === 'Aktif' ? 'selected' : ''}>Aktif</option>
          <option value="Aktif · Terverifikasi" ${acc.status === 'Aktif · Terverifikasi' ? 'selected' : ''}>Aktif · Terverifikasi</option>
          <option value="Nonaktif" ${acc.status === 'Nonaktif' ? 'selected' : ''}>Nonaktif</option>
          <option value="Diblokir" ${acc.status === 'Diblokir' ? 'selected' : ''}>Diblokir</option>
        </select>
      </div>

      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Simpan Perubahan</button>
      </div>
    </form>
  `);
}

function handleEditAccountSubmit(event, accountId) {
  event.preventDefault();
  const acc = (state.registeredAccounts || []).find(a => a.id === accountId);
  if (!acc) return;

  const name = (document.getElementById('edit-acc-name')?.value || '').trim();
  const role = document.getElementById('edit-acc-role')?.value || acc.role;
  const code = (document.getElementById('edit-acc-code')?.value || '').trim();
  const unit = (document.getElementById('edit-acc-unit')?.value || '').trim();
  const status = document.getElementById('edit-acc-status')?.value || acc.status;

  if (!name || !unit) {
    showToast('Nama dan unit kerja wajib diisi.', 'warning');
    return;
  }

  acc.name = name;
  acc.role = role;
  acc.unit = unit;
  acc.status = status;
  if (role === 'admin') acc.adminId = code || acc.adminId || 'ADM-001';
  else if (role === 'teknisi') acc.techId = code || acc.techId || 'TKS-001';
  else acc.nimNip = code || acc.nimNip || '-';

  if (state.currentUser && state.currentUser.email.toLowerCase() === acc.email.toLowerCase()) {
    state.currentUser = { ...acc };
  }

  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Perbarui akun ${acc.name}`,
    detail: `Peran: ${role} · Status: ${status}`
  });
  saveState();
  closeModal();
  render();
  showToast(`Data akun ${acc.name} berhasil diperbarui.`, 'success');
}

function toggleAccountStatus(accountId) {
  const acc = (state.registeredAccounts || []).find(a => a.id === accountId);
  if (!acc) return;
  const wasInactive = acc.status === 'Diblokir' || acc.status === 'Nonaktif';
  acc.status = wasInactive ? (acc.role === 'pelapor' ? 'Aktif' : 'Aktif · Terverifikasi') : 'Nonaktif';

  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `${wasInactive ? 'Aktifkan' : 'Nonaktifkan'} akun ${acc.name}`,
    detail: `${acc.email} → ${acc.status}`
  });
  saveState();
  render();
  showToast(`Status akun ${acc.name} diubah menjadi "${acc.status}".`, 'info');
}

function confirmDeleteRegisteredAccount(accountId) {
  const acc = (state.registeredAccounts || []).find(a => a.id === accountId);
  if (!acc) return;
  openModal(`
    <div class="modal-header">
      <h3 class="section-heading" style="font-size:1.15rem;">Hapus Akun Terdaftar?</h3>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:16px;">Akun <strong>${escapeHtml(acc.name)}</strong> (${escapeHtml(acc.email)}) akan dihapus permanen dari daftar pengguna terdaftar.</p>
    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn--danger" style="flex:1;" onclick="deleteRegisteredAccount('${escapeHtml(acc.id)}')">Ya, hapus akun</button>
    </div>
  `);
}

function deleteRegisteredAccount(accountId) {
  const idx = (state.registeredAccounts || []).findIndex(a => a.id === accountId);
  if (idx === -1) return;
  const removed = state.registeredAccounts[idx];
  state.registeredAccounts.splice(idx, 1);

  state.adminAuditLogs.unshift({
    time: 'Baru saja',
    action: `Hapus akun ${removed.name}`,
    detail: removed.email
  });
  saveState();
  closeModal();
  render();
  showToast(`Akun ${removed.name} berhasil dihapus.`, 'warning');
}

// Settings, Profile & Utility Modals
function toggleNotificationPref(key) {
  state.notifications[key] = !state.notifications[key];
  saveState();
  render();
  showToast('Preferensi pemberitahuan diperbarui.', 'info');
}

function cycleThemePref() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  saveState();
  render();
  showToast(`Tampilan diubah ke mode ${state.theme === 'dark' ? 'Gelap' : 'Cerah'}.`, 'info');
}

function cycleLanguagePref() {
  state.language = state.language === 'Indonesia' ? 'English' : 'Indonesia';
  saveState();
  render();
  showToast(`Bahasa aplikasi diatur ke ${state.language}.`, 'info');
}

function cycleTextSizePref() {
  state.textSize = state.textSize === 'standard' ? 'large' : 'standard';
  saveState();
  render();
  showToast(`Ukuran teks diubah ke ${state.textSize === 'large' ? 'Besar' : 'Standar'}.`, 'info');
}

function openEditProfileModal() {
  const user = state.currentUser;
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Edit nama profil</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Email, peran, ID, unit, dan izin tetap dikelola pengelola kampus.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <div class="form-group">
      <label class="form-label" for="edit-name-input">Nama lengkap tampilan</label>
      <input class="form-input" id="edit-name-input" type="text" value="${escapeHtml(user.name)}" />
    </div>

    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn--primary" style="flex:1;" onclick="saveEditedProfileName()">Simpan nama</button>
    </div>
  `);
}

function saveEditedProfileName() {
  const val = (document.getElementById('edit-name-input')?.value || '').trim();
  if (!val) {
    showToast('Nama profil tidak boleh kosong.', 'warning');
    return;
  }
  state.currentUser.name = val;
  if (Array.isArray(state.registeredAccounts)) {
    const acc = state.registeredAccounts.find(a => a.email.toLowerCase() === state.currentUser.email.toLowerCase());
    if (acc) acc.name = val;
  }
  saveState();
  closeModal();
  render();
  showToast('Nama profil berhasil diperbarui.', 'success');
}

function openChangePasswordModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Ubah kata sandi</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="handlePasswordChangeSubmit(event)">
      <div class="form-group">
        <label class="form-label">Kata sandi saat ini</label>
        <input class="form-input" type="password" required placeholder="Masukkan kata sandi lama" />
      </div>
      <div class="form-group">
        <label class="form-label">Kata sandi baru</label>
        <input class="form-input" id="new-pass-1" type="password" required minlength="8" placeholder="Minimal 8 karakter" />
      </div>
      <div class="form-group">
        <label class="form-label">Konfirmasi kata sandi baru</label>
        <input class="form-input" id="new-pass-2" type="password" required minlength="8" placeholder="Ulangi kata sandi baru" />
      </div>
      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Tutup</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Simpan perubahan</button>
      </div>
    </form>
  `);
}

function handlePasswordChangeSubmit(event) {
  event.preventDefault();
  const p1 = document.getElementById('new-pass-1')?.value || '';
  const p2 = document.getElementById('new-pass-2')?.value || '';
  if (p1 !== p2) {
    showToast('Konfirmasi kata sandi baru tidak cocok.', 'warning');
    return;
  }
  if (state.currentUser && Array.isArray(state.registeredAccounts)) {
    const acc = state.registeredAccounts.find(a => a.email.toLowerCase() === state.currentUser.email.toLowerCase());
    if (acc) {
      acc.password = p1;
      saveState();
    }
  }
  closeModal();
  showToast('Kata sandi akun berhasil diperbarui.', 'success');
}

function openForgotPasswordModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Atur ulang kata sandi</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Masukkan email kampus terdaftar untuk menerima tautan pemulihan kata sandi.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>

    <form onsubmit="event.preventDefault(); closeModal(); showToast('Tautan pemulihan kata sandi telah dikirim ke email kampus Anda.', 'success');">
      <div class="form-group">
        <label class="form-label">Email kampus</label>
        <input class="form-input" type="email" required placeholder="nama@mhs.kampus.ac.id" value="${escapeHtml(state.pendingEmail)}" />
      </div>
      <div class="btn-group btn-group--row">
        <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
        <button type="submit" class="btn btn--primary" style="flex:1;">Kirim tautan pemulihan</button>
      </div>
    </form>
  `);
}

function openPrivacyInfoModal() {
  openModal(`
    <div class="modal-header">
      <h3 class="section-heading" style="font-size:1.15rem;">Privasi data</h3>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:14px;">Profil pribadi tidak ditampilkan pada laporan publik. Email dan peran hanya dapat diubah oleh pengelola kampus. Jangan sertakan kata sandi atau kode verifikasi dalam pesan bantuan.</p>
    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal(); navigateTo('B03');">Hubungi pengelola</button>
      <button type="button" class="btn btn--primary" style="flex:1;" onclick="closeModal()">Tutup</button>
    </div>
  `);
}

function openSessionsModal() {
  openModal(`
    <div class="modal-header">
      <div>
        <h3 class="section-heading" style="font-size:1.15rem;">Perangkat & sesi</h3>
        <p style="font-size:0.83rem;color:var(--text-secondary);">Daftar perangkat yang terhubung dengan akun Anda.</p>
      </div>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:8px;margin:14px 0;">
      ${state.sessions.map(s => `
        <div class="callout-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-weight:800;font-size:0.88rem;">${escapeHtml(s.device)}</div>
            <div style="font-size:0.8rem;color:var(--text-secondary);">${escapeHtml(s.location)} · ${escapeHtml(s.time)}</div>
          </div>
          ${s.current ? `<span class="status-badge status-badge--fixed">Aktif</span>` : ''}
        </div>
      `).join('')}
    </div>
    <div class="btn-group">
      ${state.sessions.length > 1 ? `<button type="button" class="btn btn--secondary btn--full" onclick="endOtherSessions()">Akhiri sesi perangkat lain</button>` : ''}
      <button type="button" class="btn btn--primary btn--full" onclick="closeModal()">Tutup</button>
    </div>
  `);
}

function endOtherSessions() {
  state.sessions = state.sessions.filter(s => s.current);
  saveState();
  closeModal();
  render();
  showToast('Semua sesi perangkat lain berhasil diakhiri.', 'success');
}

function openAboutAppModal() {
  openModal(`
    <div class="modal-header">
      <h3 class="section-heading" style="font-size:1.15rem;">Tentang aplikasi</h3>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <div style="margin:10px 0 14px;">
      ${renderBrandLogo(false)}
    </div>
    <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:14px;"><strong>SIKAFUS — Sistem Informasi Keluhan dan Aduan Fasilitas Kampus</strong> adalah platform terpadu untuk pelaporan kerusakan sarana kampus, tindak lanjut teknisi, dan pengawasan kualitas layanan fasilitas.</p>
    <div class="btn-group">
      <button type="button" class="btn btn--secondary btn--full" onclick="resetAllAppData()">Reset data ke kondisi awal</button>
      <button type="button" class="btn btn--primary btn--full" onclick="closeModal()">Tutup</button>
    </div>
  `);
}

function resetAllAppData() {
  const currentUser = state.currentUser;
  const currentScreen = state.screen;
  state = getDefaultState();
  state.currentUser = currentUser;
  state.screen = currentUser ? currentScreen : 'A01';
  saveState();
  closeModal();
  render();
  showToast('Data laporan berhasil dikembalikan ke kondisi awal.', 'info');
}

function openLogoutConfirmModal() {
  openModal(`
    <div class="modal-header">
      <h3 class="section-heading" style="font-size:1.15rem;">Keluar akun?</h3>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <p style="font-size:0.88rem;color:var(--text-secondary);margin-bottom:16px;">Anda akan kembali ke halaman masuk SIKAFUS. Pilih batal untuk tetap di halaman ini.</p>
    <div class="btn-group btn-group--row">
      <button type="button" class="btn btn--secondary" onclick="closeModal()">Batal</button>
      <button type="button" class="btn btn--danger" style="flex:1;" onclick="confirmLogout()">Ya, keluar akun</button>
    </div>
  `);
}

function confirmLogout() {
  closeModal();
  state.currentUser = null;
  state.history = [];
  saveState();
  showToast('Anda telah keluar dari akun.', 'info');
  navigateTo('A01', false);
}

// FAQ & Support Actions
function toggleFaqItem(faqId) {
  if (state.openFaqIds.includes(faqId)) {
    state.openFaqIds = state.openFaqIds.filter(id => id !== faqId);
  } else {
    state.openFaqIds.push(faqId);
  }
  saveState();
  render();
}

function submitSupportTicket(event) {
  event.preventDefault();
  const sf = state.supportForm;
  if (!sf.topic || !sf.message.trim()) {
    showToast('Lengkapi topik bantuan dan detail kendala Anda.', 'warning');
    return;
  }
  const receiptId = `BP-2026-${String(state.supportTickets.length + 1).padStart(3, '0')}`;
  state.supportTickets.unshift({
    receiptId,
    topic: sf.topic,
    reportId: sf.reportId,
    message: sf.message.trim(),
    time: 'Baru saja'
  });
  state.supportForm = { topic: '', reportId: '', message: '', attachmentName: '' };
  saveState();
  render();
  openModal(`
    <div class="modal-header">
      <h3 class="section-heading" style="font-size:1.15rem;">Permintaan bantuan tercatat</h3>
      <button type="button" class="icon-circle-btn" style="width:34px;height:34px;" onclick="closeModal()">×</button>
    </div>
    <div class="callout-box" style="margin:12px 0;">
      <div style="font-size:0.82rem;color:var(--text-secondary);">Nomor tanda terima layanan</div>
      <div style="font-size:1.15rem;font-weight:800;color:var(--primary);margin-top:2px;">${escapeHtml(receiptId)}</div>
      <p style="font-size:0.83rem;color:var(--text-secondary);margin-top:6px;">Tim pengelola sarana kampus akan menindaklanjuti permintaan Anda melalui email kampus terdaftar.</p>
    </div>
    <button type="button" class="btn btn--primary btn--full" onclick="closeModal()">Kembali ke pusat bantuan</button>
  `);
}

/* ==========================================================================
   MASTER RENDERER
   ========================================================================== */
function render() {
  applyDocumentPreferences();
  const app = document.getElementById('app');
  if (!app) return;

  switch (state.screen) {
    case 'A01': app.innerHTML = renderScreenA01(); break;
    case 'A02': app.innerHTML = renderScreenA02(); break;
    case 'A03': app.innerHTML = renderScreenOtpVerification('teknisi'); break;
    case 'A04': app.innerHTML = renderScreenOtpVerification('admin'); break;
    case 'A05': app.innerHTML = renderScreenA05(); break;

    case 'P01': app.innerHTML = renderScreenP01(); break;
    case 'P02': app.innerHTML = renderScreenP02(); break;
    case 'P03': app.innerHTML = renderScreenP03(); break;
    case 'P04': app.innerHTML = renderScreenP04(); break;
    case 'P05': app.innerHTML = renderScreenP05(); break;
    case 'P06': app.innerHTML = renderScreenP06(); break;
    case 'P07': app.innerHTML = renderScreenP07(); break;

    case 'T01': app.innerHTML = renderScreenT01(); break;
    case 'T02': app.innerHTML = renderScreenT02(); break;
    case 'T03': app.innerHTML = renderScreenT03(); break;
    case 'T04': app.innerHTML = renderScreenT04(); break;
    case 'T05': app.innerHTML = renderScreenT05(); break;
    case 'T06': app.innerHTML = renderScreenT06(); break;

    case 'AD01': app.innerHTML = renderScreenAD01(); break;
    case 'AD02': app.innerHTML = renderScreenAD02(); break;
    case 'AD03': app.innerHTML = renderScreenAD03(); break;
    case 'AD04': app.innerHTML = renderScreenAD04(); break;
    case 'AD05': app.innerHTML = renderScreenAD05(); break;
    case 'AD06': app.innerHTML = renderScreenAD06(); break;
    case 'AD07': app.innerHTML = renderScreenAD07(); break;

    case 'B01': app.innerHTML = renderScreenB01(); break;
    case 'B02': app.innerHTML = renderScreenB02(); break;
    case 'B03': app.innerHTML = renderScreenB03(); break;

    default:
      state.screen = 'A01';
      app.innerHTML = renderScreenA01();
  }
}

document.addEventListener('DOMContentLoaded', render);
