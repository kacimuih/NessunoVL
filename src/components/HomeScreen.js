import { navigate, state } from '../main.js';
import { playUIClick, playUnlock } from '../utils/audioFeedback.js';
import { createElectricDeco } from './ElectricDeco.js';
import { showWelcomeModal, autoStartTour, startTour, getHelpButtonHTML } from './TourGuide.js';
import { hasSeen } from '../utils/tourState.js';
import {
  getStageStatus,
  getStageRequirementText,
  getOverallProgress,
  markLockedSeen,
  shouldPlayUnlockAnim,
  markUnlockAnimDone
} from '../utils/progress.js';
import { getLockOverlayHTML, runUnlockAnimations } from './lockVisuals.js';

export function renderHomeScreen() {
  const container = document.getElementById('app');
  const jobsheetStatus = getStageStatus('jobsheet');
  const freeStatus = getStageStatus('canvas_free');
  const troubleStatus = getStageStatus('troubleshoot');
  const overall = getOverallProgress();

  const jobsheetLocked = !jobsheetStatus.unlocked;
  const freeLocked = !freeStatus.unlocked;
  const troubleLocked = !troubleStatus.unlocked;

  // Catat tahap terkunci & cek animasi pembukaan sekali saja
  const stageCards = [
    { id: 'jobsheet', cardSelector: '#card-jobsheet', label: 'Latihan Terstruktur', locked: jobsheetLocked },
    { id: 'canvas_free', cardSelector: '#card-free', label: 'Merakit Bebas', locked: freeLocked },
    { id: 'troubleshoot', cardSelector: '#card-troubleshoot', label: 'Trouble Shoot', locked: troubleLocked }
  ];
  const animMap = {};
  const animItems = [];
  stageCards.forEach(item => {
    if (item.locked) {
      markLockedSeen(item.id);
      animMap[item.id] = false;
    } else if (shouldPlayUnlockAnim(item.id, true)) {
      animMap[item.id] = true;
      animItems.push(item);
    } else {
      animMap[item.id] = false;
    }
  });

  const lockBadgeHtml = (locked, unlocking) => {
    if (locked) {
      return `<span class="lock-badge" aria-label="Terkunci"><i class="bi bi-lock-fill"></i> Terkunci</span>`;
    }
    if (unlocking) {
      return `<span class="lock-badge lock-badge--unlocked" aria-label="Terbuka"><i class="bi bi-unlock-fill"></i> Terbuka!</span>`;
    }
    return '';
  };
  const lockOverlayHtml = (locked, unlocking) => (locked || unlocking)
    ? getLockOverlayHTML({ size: 'card', unlocking })
    : '';
  const cardStateClass = (locked, unlocking) => locked
    ? 'lock-card'
    : (unlocking ? 'lock-unlocking' : '');
  const lockReqHtml = (locked, stageId) => locked
    ? `<p class="lock-req"><i class="bi bi-lock-fill" aria-hidden="true"></i> ${getStageRequirementText(stageId)}</p>`
    : '';

  container.innerHTML = `
    <div class="home-container home-screen-fit has-deco">
      <div class="home-help-corner">
        ${getHelpButtonHTML('home')}
      </div>
      ${createElectricDeco('home')}
      <header class="home-header">
        <div class="home-brand-row">
          <span class="home-brand-icon" aria-hidden="true"><i class="bi bi-lightning-charge-fill"></i></span>
          <h1>Virtual Laboratory</h1>
        </div>
        <div class="home-subbar">
          <p class="home-subtitle-main">Instalasi Penerangan Listrik (IPL)</p>
          <span class="home-subbar-sep" aria-hidden="true">·</span>
          <p class="home-subtitle-desc">Media Pembelajaran Praktik Kelistrikan Interaktif Kelas XI TITL</p>
          <div class="lock-progress-summary" aria-label="Progres belajar">
            <span class="lock-progress-text">Progres: <strong>${overall.unlockedCount}/${overall.totalCount}</strong> tahap terbuka · Materi ${overall.materiReadCount}/${overall.materiTotalCount} · Jobsheet ${overall.jobsheetDoneCount}/${overall.jobsheetTotalCount}</span>
            ${overall.unlockAll ? `<span class="lock-teacher-pill"><i class="bi bi-unlock-fill"></i> Mode Guru Aktif</span>` : ''}
          </div>
        </div>
        <div id="lock-live-region" class="lock-sr-only" aria-live="polite"></div>
      </header>

      <main class="home-grid home-menu-grid" data-tour="home-cards">
        <!-- Card 1: Materi -->
        <div class="menu-card" id="card-materi" data-tour="home-flow">
          <span class="card-silhouette card-silhouette--books" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none">
              <!-- Shelf -->
              <line x1="15" y1="175" x2="185" y2="175" />
              <!-- Book 1 (Standing tall) -->
              <rect x="24" y="42" width="28" height="133" rx="3" />
              <line x1="24" y1="64" x2="52" y2="64" />
              <line x1="24" y1="70" x2="52" y2="70" />
              <line x1="24" y1="145" x2="52" y2="145" />
              <line x1="24" y1="151" x2="52" y2="151" />
              <!-- Bookmark ribbon -->
              <path d="M34 42 v48 l6 -6 l6 6 v-48" />

              <!-- Book 2 (Standing medium) -->
              <rect x="56" y="62" width="26" height="113" rx="3" />
              <line x1="56" y1="80" x2="82" y2="80" />
              <line x1="56" y1="86" x2="82" y2="86" />
              <rect x="61" y="104" width="16" height="30" rx="2" />
              <line x1="65" y1="113" x2="73" y2="113" />
              <line x1="65" y1="119" x2="73" y2="119" />
              <line x1="65" y1="125" x2="73" y2="125" />

              <!-- Book 3 (Standing shorter) -->
              <rect x="86" y="80" width="26" height="95" rx="3" />
              <line x1="86" y1="96" x2="112" y2="96" />
              <line x1="86" y1="102" x2="112" y2="102" />
              <line x1="86" y1="146" x2="112" y2="146" />
              <line x1="86" y1="152" x2="112" y2="152" />

              <!-- Book 4 (Leaning left against Book 3) -->
              <g transform="translate(156, 175) rotate(-22)">
                <rect x="0" y="-102" width="25" height="102" rx="3" />
                <line x1="0" y1="-86" x2="25" y2="-86" />
                <line x1="0" y1="-80" x2="25" y2="-80" />
                <rect x="4" y="-62" width="17" height="26" rx="2" />
                <line x1="0" y1="-24" x2="25" y2="-24" />
                <line x1="0" y1="-18" x2="25" y2="-18" />
              </g>
            </svg>
          </span>
          <div class="menu-card-icon"><i class="bi bi-book"></i></div>
          <div class="menu-card-content">
            <h3>Teori Singkat</h3>
            <p>Pelajari konsep keselamatan kerja kelistrikan, alat-alat ukur kelistrikan, simbol standar PUIL, dan sistem kelistrikan 3-fasa.</p>
          </div>
          <button class="btn-card">
            <span>Buka Materi</span>
            <span><i class="bi bi-arrow-right"></i></span>
          </button>
        </div>

        <!-- Card 2: Jobsheet -->
        <div class="menu-card ${cardStateClass(jobsheetLocked, animMap.jobsheet)}" id="card-jobsheet" ${jobsheetLocked ? 'aria-disabled="true"' : ''}>
          ${lockBadgeHtml(jobsheetLocked, animMap.jobsheet)}
          ${lockOverlayHtml(jobsheetLocked, animMap.jobsheet)}
          <span class="card-silhouette card-silhouette--clipboard" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none">
              <!-- Board -->
              <rect x="30" y="28" width="112" height="152" rx="8" />
              <!-- Clip -->
              <path d="M64 28 v-8 a4 4 0 0 1 4 -4 h36 a4 4 0 0 1 4 4 v8" />
              <circle cx="86" cy="12" r="4" />
              <rect x="64" y="20" width="44" height="16" rx="3" />

              <!-- Paper -->
              <rect x="40" y="44" width="92" height="126" rx="3" />

              <!-- Checklist items -->
              <path d="M48 68 l5 5 l11 -11" />
              <line x1="70" y1="67" x2="118" y2="67" />
              <path d="M48 92 l5 5 l11 -11" />
              <line x1="70" y1="91" x2="118" y2="91" />
              <path d="M48 116 l5 5 l11 -11" />
              <line x1="70" y1="115" x2="110" y2="115" />
              <path d="M48 140 l5 5 l11 -11" />
              <line x1="70" y1="139" x2="114" y2="139" />

              <!-- Pencil -->
              <g transform="translate(156, 32) rotate(16)">
                <polygon points="-6,24 6,24 0,6" />
                <polygon points="-2.5,13 2.5,13 0,6" fill="currentColor" />
                <rect x="-6" y="24" width="12" height="102" rx="1" />
                <line x1="-2" y1="24" x2="-2" y2="126" />
                <line x1="2" y1="24" x2="2" y2="126" />
                <line x1="-6" y1="126" x2="6" y2="126" />
                <line x1="-6" y1="131" x2="6" y2="131" />
                <path d="M-6 131 h12 v10 a4 4 0 0 1 -4 4 h-4 a4 4 0 0 1 -4 -4 z" />
              </g>

              <!-- Ruler -->
              <g transform="translate(14, 158) rotate(-14)">
                <rect x="0" y="0" width="138" height="24" rx="2" />
                <line x1="12" y1="0" x2="12" y2="12" />
                <line x1="22" y1="0" x2="22" y2="7" />
                <line x1="32" y1="0" x2="32" y2="7" />
                <line x1="42" y1="0" x2="42" y2="12" />
                <line x1="52" y1="0" x2="52" y2="7" />
                <line x1="62" y1="0" x2="62" y2="7" />
                <line x1="72" y1="0" x2="72" y2="12" />
                <line x1="82" y1="0" x2="82" y2="7" />
                <line x1="92" y1="0" x2="92" y2="7" />
                <line x1="102" y1="0" x2="102" y2="12" />
                <line x1="112" y1="0" x2="112" y2="7" />
                <line x1="122" y1="0" x2="122" y2="12" />
              </g>
            </svg>
          </span>
          <div class="menu-card-icon"><i class="bi bi-clipboard-check"></i></div>
          <div class="menu-card-content">
            <h3>Latihan Terstruktur</h3>
            <p>8 Jobsheet praktik terbimbing mulai dari rangkaian saklar tunggal dasar hingga pembagian grup beban panel distribusi 3-fasa.</p>
            ${lockReqHtml(jobsheetLocked, 'jobsheet')}
          </div>
          <button class="btn-card" data-open-label="Mulai Praktik">
            <span>${jobsheetLocked ? '<i class="bi bi-lock-fill"></i> Terkunci' : 'Mulai Praktik'}</span>
            <span><i class="bi ${jobsheetLocked ? 'bi-shield-lock' : 'bi-arrow-right'}"></i></span>
          </button>
        </div>

        <!-- Card 3: Free Mode -->
        <div class="menu-card ${cardStateClass(freeLocked, animMap.canvas_free)}" id="card-free" ${freeLocked ? 'aria-disabled="true"' : ''}>
          ${lockBadgeHtml(freeLocked, animMap.canvas_free)}
          ${lockOverlayHtml(freeLocked, animMap.canvas_free)}
          <span class="card-silhouette card-silhouette--tools" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none">
              <!-- Looping cable behind -->
              <path d="M42 98 C36 46, 154 36, 162 94 C170 152, 48 168, 30 128 C18 102, 34 68, 68 58" />
              <path d="M28 126 L22 134" />
              <path d="M32 128 L26 136" />
              <!-- Stripped cable end -->
              <circle cx="68" cy="58" r="4" fill="currentColor" />

              <!-- Screwdriver (diagonal bottom-left to top-right) -->
              <g transform="translate(100, 100) rotate(-45)">
                <!-- Tip -->
                <rect x="-3" y="-85" width="6" height="12" rx="1" />
                <!-- Shank -->
                <rect x="-4" y="-73" width="8" height="73" rx="1" />
                <!-- Bolster -->
                <rect x="-7" y="0" width="14" height="8" rx="2" />
                <!-- Handle -->
                <path d="M-10 8 C-12 18, -13 32, -13 46 C-13 65, -11 78, -6 82 L6 82 C11 78, 13 65, 13 46 C13 32, 12 18, 10 8 Z" />
                <!-- Flutes / grooves on handle -->
                <line x1="-5" y1="16" x2="-5" y2="74" />
                <line x1="0" y1="16" x2="0" y2="76" />
                <line x1="5" y1="16" x2="5" y2="74" />
              </g>

              <!-- Pliers (diagonal top-left to bottom-right) -->
              <g transform="translate(100, 100) rotate(45)">
                <!-- Jaws -->
                <path d="M-10 -75 L-4 -40 L-1 -20 L-8 -15 Z" />
                <path d="M10 -75 L4 -40 L1 -20 L8 -15 Z" />
                <!-- Jaw serrations/details -->
                <line x1="-6" y1="-62" x2="-2" y2="-62" />
                <line x1="-5" y1="-52" x2="-1" y2="-52" />
                <line x1="6" y1="-62" x2="2" y2="-62" />
                <line x1="5" y1="-52" x2="1" y2="-52" />
                <!-- Pivot joint -->
                <circle cx="0" cy="-5" r="14" />
                <circle cx="0" cy="-5" r="5" />
                <!-- Left handle -->
                <path d="M-10 6 C-14 20, -18 42, -18 64 C-18 78, -14 84, -10 84 C-6 84, -6 74, -5 58 C-4 42, -4 20, -5 6" />
                <!-- Right handle -->
                <path d="M10 6 C14 20, 18 42, 18 64 C18 78, 14 84, 10 84 C6 84, 6 74, 5 58 C4 42, 4 20, 5 6" />
              </g>
            </svg>
          </span>
          <div class="menu-card-icon"><i class="bi bi-tools"></i></div>
          <div class="menu-card-content">
            <h3>Merakit Bebas</h3>
            <p>Eksplorasi tanpa batas! Rancang sirkuit penerangan impian Anda, simulasikan aliran arus, dan uji sistem pengaman kelistrikan secara mandiri.</p>
            ${lockReqHtml(freeLocked, 'canvas_free')}
          </div>
          <button class="btn-card" data-open-label="Buka Kanvas">
            <span>${freeLocked ? '<i class="bi bi-lock-fill"></i> Terkunci' : 'Buka Kanvas'}</span>
            <span><i class="bi ${freeLocked ? 'bi-shield-lock' : 'bi-arrow-right'}"></i></span>
          </button>
        </div>

        <!-- Card 4: Trouble Shoot -->
        <div class="menu-card ${cardStateClass(troubleLocked, animMap.troubleshoot)}" id="card-troubleshoot" ${troubleLocked ? 'aria-disabled="true"' : ''}>
          ${lockBadgeHtml(troubleLocked, animMap.troubleshoot)}
          ${lockOverlayHtml(troubleLocked, animMap.troubleshoot)}
          <span class="card-silhouette card-silhouette--magnifier" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none">
              <!-- Broken cable running across -->
              <!-- Left cable segment -->
              <line x1="14" y1="90" x2="74" y2="90" />
              <line x1="14" y1="100" x2="74" y2="100" />
              <!-- Frayed copper core -->
              <path d="M74 90 L85 93 L79 96 L86 99 L74 100" />

              <!-- Right cable segment -->
              <line x1="116" y1="90" x2="186" y2="90" />
              <line x1="116" y1="100" x2="186" y2="100" />
              <!-- Frayed copper core -->
              <path d="M116 90 L105 93 L111 96 L104 99 L116 100" />

              <!-- Sparks in the break gap -->
              <path d="M95 76 L98 89 L111 91 L101 98 L105 110 L94 102 L83 108 L88 97 L78 91 L91 88 Z" fill="currentColor" fill-opacity="0.12" />
              <line x1="76" y1="78" x2="70" y2="72" />
              <line x1="116" y1="78" x2="124" y2="72" />
              <line x1="95" y1="68" x2="95" y2="60" />
              <circle cx="118" cy="112" r="2.5" fill="currentColor" />
              <circle cx="74" cy="110" r="2.5" fill="currentColor" />

              <!-- Magnifying glass -->
              <g>
                <circle cx="95" cy="95" r="48" />
                <path d="M68 68 A38 38 0 0 1 122 68" />
                <path d="M129 129 L136 136 L128 144 L121 137 Z" />
                <path d="M135 135 L168 168 A8 8 0 0 1 157 179 L124 146 Z" />
                <line x1="138" y1="150" x2="155" y2="167" />
              </g>
            </svg>
          </span>
          <div class="menu-card-icon"><i class="bi bi-search"></i></div>
          <div class="menu-card-content">
            <h3>Trouble Shoot</h3>
            <p>Diagnosis dan perbaiki kesalahan pada rangkaian yang sudah terpasang, berdasarkan laporan keluhan seperti kondisi nyata di lapangan.</p>
            ${lockReqHtml(troubleLocked, 'troubleshoot')}
          </div>
          <button class="btn-card" data-open-label="Mulai Diagnosis">
            <span>${troubleLocked ? '<i class="bi bi-lock-fill"></i> Terkunci' : 'Mulai Diagnosis'}</span>
            <span><i class="bi ${troubleLocked ? 'bi-shield-lock' : 'bi-arrow-right'}"></i></span>
          </button>
        </div>

        <!-- Card 5: Settings / Tutorial -->
        <div class="menu-card" id="card-settings" data-tour="home-settings">
          <span class="card-silhouette card-silhouette--gear" aria-hidden="true">
            <svg viewBox="0 0 200 200" fill="none">
              <!-- Gear 1 (Large, center at 78, 80) -->
              <g transform="translate(78, 80)">
                <circle cx="0" cy="0" r="32" />
                <circle cx="0" cy="0" r="14" />
                <circle cx="0" cy="0" r="5" />
                <!-- 8 teeth -->
                <rect x="-6" y="-45" width="12" height="13" rx="2" />
                <rect x="-6" y="32" width="12" height="13" rx="2" />
                <rect x="-45" y="-6" width="13" height="12" rx="2" />
                <rect x="32" y="-6" width="13" height="12" rx="2" />
                <g transform="rotate(45)">
                  <rect x="-6" y="-45" width="12" height="13" rx="2" />
                  <rect x="-6" y="32" width="12" height="13" rx="2" />
                  <rect x="-45" y="-6" width="13" height="12" rx="2" />
                  <rect x="32" y="-6" width="13" height="12" rx="2" />
                </g>
                <!-- Spokes -->
                <line x1="0" y1="-14" x2="0" y2="-32" />
                <line x1="0" y1="14" x2="0" y2="32" />
                <line x1="-14" y1="0" x2="-32" y2="0" />
                <line x1="14" y1="0" x2="32" y2="0" />
              </g>

              <!-- Gear 2 (Small, center at 142, 122, meshing with gear 1) -->
              <g transform="translate(142, 122) rotate(22.5)">
                <circle cx="0" cy="0" r="22" />
                <circle cx="0" cy="0" r="9" />
                <circle cx="0" cy="0" r="3" />
                <!-- 6 teeth -->
                <rect x="-4.5" y="-31" width="9" height="9" rx="1.5" />
                <rect x="-4.5" y="22" width="9" height="9" rx="1.5" />
                <g transform="rotate(60)">
                  <rect x="-4.5" y="-31" width="9" height="9" rx="1.5" />
                  <rect x="-4.5" y="22" width="9" height="9" rx="1.5" />
                </g>
                <g transform="rotate(120)">
                  <rect x="-4.5" y="-31" width="9" height="9" rx="1.5" />
                  <rect x="-4.5" y="22" width="9" height="9" rx="1.5" />
                </g>
              </g>

              <!-- Steker kecil (2-pin plug with cord) -->
              <g transform="translate(34, 142)">
                <!-- Plug prongs (2 pins) -->
                <line x1="8" y1="0" x2="8" y2="-13" />
                <line x1="20" y1="0" x2="20" y2="-13" />
                <circle cx="8" cy="-13" r="1.5" fill="currentColor" />
                <circle cx="20" cy="-13" r="1.5" fill="currentColor" />
                <!-- Plug body -->
                <rect x="0" y="0" width="28" height="20" rx="4" />
                <line x1="4" y1="8" x2="24" y2="8" />
                <!-- Cable relief -->
                <rect x="9" y="20" width="10" height="6" rx="1" />
                <!-- Cord curving -->
                <path d="M14 26 C14 36, 42 38, 70 34 C100 29, 125 36, 145 32" />
              </g>
            </svg>
          </span>
          <div class="menu-card-icon"><i class="bi bi-gear-fill"></i></div>
          <div class="menu-card-content">
            <h3>Pengaturan & Tutorial</h3>
            <p>Pelajari panduan interaktif cara menggambar kabel dan menaruh komponen, ganti tema visual, dan atur volume suara notifikasi simulasi.</p>
          </div>
          <button class="btn-card">
            <span>Konfigurasi</span>
            <span><i class="bi bi-arrow-right"></i></span>
          </button>
        </div>
      </main>

      <footer class="home-footer">
        <p>&copy; 2026 Virtual Lab IPL - SMK Jurusan Teknik Instalasi Tenaga Listrik (TITL)</p>
      </footer>
    </div>
  `;

  // Attach navigation event listeners
  document.getElementById('card-materi').addEventListener('click', () => {
    playUIClick();
    state.lastOpenedItemId = 'card-materi';
    navigate('materi');
  });
  const triggerCardOrShake = (cardEl, targetView) => {
    if (cardEl && cardEl.classList.contains('lock-card')) {
      cardEl.classList.remove('lock-shake');
      void cardEl.offsetWidth;
      cardEl.classList.add('lock-shake');
      navigate(targetView);
      return;
    }
    playUIClick();
    state.lastOpenedItemId = cardEl ? cardEl.id : null;
    navigate(targetView);
  };

  document.getElementById('card-jobsheet').addEventListener('click', (e) => {
    triggerCardOrShake(e.currentTarget, 'jobsheet');
  });
  document.getElementById('card-free').addEventListener('click', (e) => {
    triggerCardOrShake(e.currentTarget, 'canvas_free');
  });
  document.getElementById('card-troubleshoot').addEventListener('click', (e) => {
    triggerCardOrShake(e.currentTarget, 'troubleshoot');
  });
  document.getElementById('card-settings').addEventListener('click', () => {
    playUIClick();
    state.lastOpenedItemId = 'card-settings';
    navigate('settings');
  });

  // Sambutan perdana atau tur otomatis Beranda
  if (!hasSeen('welcome')) {
    showWelcomeModal(() => startTour('home', { force: true }));
  } else {
    autoStartTour('home');
  }

  runUnlockAnimations(container, animItems, {
    onMarkDone: (id) => markUnlockAnimDone(id),
    playSound: playUnlock
  });
}
