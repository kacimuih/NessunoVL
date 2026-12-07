// Tour Guide Component - Virtual Lab IPL
// Menyediakan overlay spotlight, balon dialog kontekstual, dan modal sambutan perdana

import { hasSeen, markSeen } from '../utils/tourState.js';
import { TOURS } from '../data/tours.js';
import { playUIClick } from '../utils/audioFeedback.js';
import { runLockInstallAnimations, clearLockInstallAnimations } from './lockVisuals.js';

let activeTourState = null;
let activeTimerId = null;

/**
 * Memeriksa apakah modal lain di aplikasi sedang terbuka
 */
function isAnyAppModalOpen() {
  return !!document.querySelector('.vr-overlay, .wd-modal-backdrop, .app-dialog-backdrop, .mech-modal-backdrop');
}

function isMobileViewport() {
  return typeof window !== 'undefined' && window.innerWidth <= 768;
}

/**
 * Memeriksa apakah sebuah elemen terlihat dan aktif (bukan inert / display:none / 0px)
 */
function isElementVisible(el) {
  if (!el) return false;
  if (el.hasAttribute('inert') || el.closest('[inert]')) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden') return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * Memilih elemen target pertama yang terlihat dari selector string atau array selector
 */
export function findVisibleTarget(targetSpec) {
  const selectors = Array.isArray(targetSpec) ? targetSpec : [targetSpec];
  for (const sel of selectors) {
    if (!sel) continue;
    const el = document.querySelector(sel);
    if (isElementVisible(el)) return el;
  }
  return null;
}

function isElementVisuallyRendered(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity) === 0) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
}

/**
 * Menentukan target yang harus disorot untuk sebuah langkah (termasuk fallback targetIfHidden)
 */
function resolveStepTarget(step) {
  const primaryEl = findVisibleTarget(step.target);
  if (primaryEl) {
    return { el: primaryEl, usedFallbackTarget: false, usedHiddenText: false };
  }
  if (step.targetIfHidden) {
    const fallbackEl = findVisibleTarget(step.targetIfHidden);
    if (fallbackEl) {
      return { el: fallbackEl, usedFallbackTarget: true, usedHiddenText: true };
    }
    // Di layar HP, CSS menampilkan daftar materi di atas walau status desktop tersimpan collapsed
    if (isMobileViewport() && step.textMobile) {
      const selectors = Array.isArray(step.target) ? step.target : [step.target];
      for (const sel of selectors) {
        const el = sel ? document.querySelector(sel) : null;
        if (isElementVisuallyRendered(el)) {
          return { el, usedFallbackTarget: false, usedHiddenText: false };
        }
      }
    }
  }
  return { el: null, usedFallbackTarget: false, usedHiddenText: true };
}

/**
 * Memeriksa apakah sebuah langkah harus dilewati berdasarkan viewport atau kondisi elemen
 */
function shouldSkipStep(step) {
  if (step.skipOnMobile && isMobileViewport()) return true;
  if (step.skipIfHidden) {
    if (typeof step.skipIfHidden === 'string') {
      if (!findVisibleTarget(step.skipIfHidden)) return true;
    } else if (!step.prepare && !findVisibleTarget(step.target)) {
      return true;
    }
  }
  return false;
}

/**
 * Menghitung rasio tumpang tindih antara kotak balon dan area sorotan (0..1)
 */
export function computeOverlapRatio(tipBox, spotBox) {
  const ix = Math.max(0, Math.min(tipBox.right, spotBox.right) - Math.max(tipBox.left, spotBox.left));
  const iy = Math.max(0, Math.min(tipBox.bottom, spotBox.bottom) - Math.max(tipBox.top, spotBox.top));
  const spotArea = Math.max(1, (spotBox.right - spotBox.left) * (spotBox.bottom - spotBox.top));
  return (ix * iy) / spotArea;
}

/**
 * Menghitung koordinat balon terjepit di viewport untuk penempatan tertentu
 */
function calcTipCoords(placement, rect, tipW, tipH, vw, vh, pad = 6, margin = 12, gap = 10) {
  let top = 0;
  let left = 0;
  if (placement === 'bottom') {
    top = rect.bottom + pad + gap;
    left = rect.left + rect.width / 2 - tipW / 2;
  } else if (placement === 'top') {
    top = rect.top - pad - tipH - gap;
    left = rect.left + rect.width / 2 - tipW / 2;
  } else if (placement === 'left') {
    left = rect.left - pad - tipW - gap;
    top = rect.top + rect.height / 2 - tipH / 2;
  } else if (placement === 'right') {
    left = rect.right + pad + gap;
    top = rect.top + rect.height / 2 - tipH / 2;
  }

  left = Math.max(margin, Math.min(vw - tipW - margin, left));
  top = Math.max(margin, Math.min(vh - tipH - margin, top));
  return { left, top, right: left + tipW, bottom: top + tipH };
}

/**
 * Menutup dan membersihkan seluruh elemen tur yang sedang aktif
 */
export function dismissTour(markCurrentSeen = true) {
  if (activeTimerId) {
    clearTimeout(activeTimerId);
    activeTimerId = null;
  }

  if (!activeTourState) return;

  if (markCurrentSeen && activeTourState.tourId) {
    markSeen(activeTourState.tourId);
  }

  if (activeTourState.repositionTimerId) {
    clearTimeout(activeTourState.repositionTimerId);
    activeTourState.repositionTimerId = null;
  }

  if (typeof activeTourState.onCleanup === 'function') {
    try {
      activeTourState.onCleanup();
    } catch (_) {
      // Abaikan kegagalan cleanup jika view sudah berganti
    }
  }

  // Bersihkan event listeners
  if (activeTourState.cleanupListeners) {
    activeTourState.cleanupListeners();
  }

  // Hapus elemen DOM
  if (activeTourState.elements) {
    activeTourState.elements.overlay?.remove();
    activeTourState.elements.spot?.remove();
    activeTourState.elements.tip?.remove();
  }

  activeTourState = null;
}

/**
 * Memulai tur kontekstual
 * @param {string} tourId - ID tur ('home', 'materi', 'jobsheet', 'canvas_free', 'troubleshoot', 'component_detail')
 * @param {Object} options - { force: boolean }
 */
export function startTour(tourId, options = {}) {
  const { force = false } = options;

  if (!force && hasSeen(tourId)) {
    return;
  }

  if (isAnyAppModalOpen()) {
    return;
  }

  const rawSteps = TOURS[tourId];
  if (!rawSteps || rawSteps.length === 0) {
    return;
  }

  // Hentikan tur sebelumnya jika ada
  dismissTour(false);

  // Saring langkah sesuai viewport dan visibilitas target awal
  const steps = rawSteps.filter(step => !shouldSkipStep(step));

  if (steps.length === 0) {
    return;
  }

  // Catat status awal tab HP (Jobsheet / Trouble Shoot) & pratinjau Beranda untuk dipulihkan saat tur selesai
  const workspaceEl = document.querySelector('.jobsheet-workspace');
  const initialCollapsed = workspaceEl ? workspaceEl.classList.contains('instruction-collapsed') : null;
  let didSwitchTab = false;

  const homeContainer = document.querySelector('.home-container');
  const homeGrid = document.querySelector('.home-menu-grid');
  const hasLockedHomeCards = Boolean(homeGrid && homeGrid.querySelector('.menu-card.lock-card'));
  let homePreviewActive = false;
  let lockInstallCtrl = null;
  const savedCardButtonHtml = new Map();

  function restoreHomeButtonsAndPreview() {
    savedCardButtonHtml.forEach((origHtml, btn) => {
      if (btn && btn.isConnected) {
        btn.innerHTML = origHtml;
      }
    });
    savedCardButtonHtml.clear();

    if (lockInstallCtrl) {
      lockInstallCtrl.cancel();
      lockInstallCtrl = null;
    }
    if (homeContainer) {
      clearLockInstallAnimations(homeContainer);
      if (homeContainer.isConnected) {
        homeContainer.classList.remove('home-tour-preview');
      }
    }
    if (homeGrid && homeGrid.isConnected) {
      homeGrid.classList.remove('home-tour-preview');
    }

    const wasActive = homePreviewActive;
    homePreviewActive = false;
    return wasActive;
  }

  const prepareHandlers = {
    openInstrTab() {
      if (!isMobileViewport()) return false;
      const ws = document.querySelector('.jobsheet-workspace');
      if (!ws || !ws.classList.contains('instruction-collapsed')) return false;
      const tabInstr = document.getElementById('tab-instr');
      if (tabInstr) {
        tabInstr.click();
        didSwitchTab = true;
        return true;
      }
      return false;
    },
    openCanvasTab() {
      if (!isMobileViewport()) return false;
      const ws = document.querySelector('.jobsheet-workspace');
      if (!ws || ws.classList.contains('instruction-collapsed')) return false;
      const tabCanvas = document.getElementById('tab-canvas');
      if (tabCanvas) {
        tabCanvas.click();
        didSwitchTab = true;
        return true;
      }
      return false;
    },
    homePreviewOn() {
      if (!homeGrid || !hasLockedHomeCards) return false;
      if (lockInstallCtrl) {
        lockInstallCtrl.cancel();
        lockInstallCtrl = null;
      }
      if (homePreviewActive) return false;

      if (homeContainer) homeContainer.classList.add('home-tour-preview');
      homeGrid.classList.add('home-tour-preview');

      homeGrid.querySelectorAll('.menu-card.lock-card').forEach(card => {
        const btn = card.querySelector('.btn-card[data-open-label]');
        if (!btn) return;
        if (!savedCardButtonHtml.has(btn)) {
          savedCardButtonHtml.set(btn, btn.innerHTML);
        }
        const openLabel = btn.getAttribute('data-open-label') || '';
        btn.innerHTML = `<span>${openLabel}</span><span><i class="bi bi-arrow-right"></i></span>`;
      });

      homePreviewActive = true;
      return false;
    },
    homeRevealLocks(step) {
      const wasPreview = restoreHomeButtonsAndPreview();
      if (!hasLockedHomeCards || !homeContainer || !wasPreview) return false;

      lockInstallCtrl = runLockInstallAnimations(homeContainer, {
        staggerMs: 150,
        onComplete: () => {
          lockInstallCtrl = null;
          if (activeTourState && activeTourState.tourId === tourId && steps[currentStepIndex] === step) {
            positionElements(step, { allowScroll: false });
          }
        }
      });
      return false;
    }
  };

  function runCleanup() {
    restoreHomeButtonsAndPreview();

    if (!didSwitchTab || initialCollapsed === null) return;
    const ws = document.querySelector('.jobsheet-workspace');
    if (!ws) return;
    const isNowCollapsed = ws.classList.contains('instruction-collapsed');
    if (isNowCollapsed !== initialCollapsed) {
      const targetTab = initialCollapsed
        ? document.getElementById('tab-canvas')
        : document.getElementById('tab-instr');
      if (targetTab) targetTab.click();
    }
  }

  // Buat elemen overlay, spotlight, dan tooltip
  const overlay = document.createElement('div');
  overlay.className = 'tour-overlay';
  overlay.setAttribute('aria-hidden', 'true');

  const spot = document.createElement('div');
  spot.className = 'tour-spot';
  spot.setAttribute('aria-hidden', 'true');

  const tip = document.createElement('div');
  tip.className = 'tour-tip';
  tip.setAttribute('role', 'dialog');
  tip.setAttribute('aria-modal', 'true');
  tip.setAttribute('aria-live', 'polite');

  document.body.appendChild(overlay);
  document.body.appendChild(spot);
  document.body.appendChild(tip);

  let currentStepIndex = 0;

  function resolveStepText(step, resolved) {
    const mobile = isMobileViewport();
    if (mobile && step.textMobile && !resolved.usedFallbackTarget) {
      return step.textMobile;
    }
    if (resolved.usedHiddenText && step.textIfHidden) {
      return step.textIfHidden;
    }
    if (mobile && step.textMobile) {
      return step.textMobile;
    }
    return step.text;
  }

  function updateStep() {
    if (!activeTourState || activeTourState.tourId !== tourId) return;

    if (activeTourState.repositionTimerId) {
      clearTimeout(activeTourState.repositionTimerId);
      activeTourState.repositionTimerId = null;
    }

    const step = steps[currentStepIndex];
    if (!step) {
      dismissTour(true);
      return;
    }

    let tabSwitched = false;
    if (step.prepare && typeof prepareHandlers[step.prepare] === 'function') {
      tabSwitched = prepareHandlers[step.prepare](step);
    }

    const resolved = resolveStepTarget(step);
    const bodyText = resolveStepText(step, resolved);
    const isLast = currentStepIndex === steps.length - 1;
    const isFirst = currentStepIndex === 0;

    tip.innerHTML = `
      <div class="tour-tip-header">
        <h4>${step.title}</h4>
        <button type="button" class="tour-btn-close" aria-label="Tutup tur" title="Tutup">
          <i class="bi bi-x-lg"></i>
        </button>
      </div>
      <p>${bodyText}</p>
      <div class="tour-actions">
        <span class="tour-step">Langkah ${currentStepIndex + 1} dari ${steps.length}</span>
        <div class="tour-btn-group">
          <button type="button" class="tour-btn tour-btn-skip">Lewati</button>
          ${!isFirst ? `<button type="button" class="tour-btn tour-btn-prev">Kembali</button>` : ''}
          <button type="button" class="tour-btn tour-btn-next ${isLast ? 'tour-btn-finish' : ''}">
            ${isLast ? 'Selesai' : 'Lanjut'}
          </button>
        </div>
      </div>
    `;

    // Pasang tombol aksi
    tip.querySelector('.tour-btn-close').addEventListener('click', () => {
      playUIClick();
      dismissTour(true);
    });
    tip.querySelector('.tour-btn-skip').addEventListener('click', () => {
      playUIClick();
      dismissTour(true);
    });
    if (!isFirst) {
      tip.querySelector('.tour-btn-prev').addEventListener('click', () => {
        playUIClick();
        currentStepIndex--;
        updateStep();
      });
    }
    const nextBtn = tip.querySelector('.tour-btn-next');
    nextBtn.addEventListener('click', () => {
      playUIClick();
      if (isLast) {
        dismissTour(true);
      } else {
        currentStepIndex++;
        updateStep();
      }
    });

    // Posisikan spotlight dan balon (skip scrollIntoView jika panel sedang bertransisi masuk)
    positionElements(step, { allowScroll: !tabSwitched });

    // Jika tab HP baru berpindah (transisi CSS ~300ms), posisikan ulang setelah transisi selesai
    if (tabSwitched) {
      activeTourState.repositionTimerId = setTimeout(() => {
        if (activeTourState && activeTourState.tourId === tourId && steps[currentStepIndex] === step) {
          positionElements(step, { allowScroll: true });
        }
      }, 320);
    }

    // Pindahkan fokus ke tombol aksi utama
    nextBtn.focus();
  }

  function positionElements(step, { allowScroll = true } = {}) {
    const resolved = resolveStepTarget(step);
    const targetEl = resolved.el;

    // Reset posisi transform sebelum kalkulasi
    tip.style.transform = 'none';

    if (!targetEl) {
      // Jika target tidak ada / tersembunyi, posisikan balon di tengah layar tanpa sorotan
      spot.style.display = 'none';
      tip.style.top = '50%';
      tip.style.left = '50%';
      tip.style.transform = 'translate(-50%, -50%)';
      return;
    }

    const rect = targetEl.getBoundingClientRect();

    // Scroll elemen target ke viewport bila perlu
    if (allowScroll) {
      const inView = rect.top >= 0 && rect.bottom <= window.innerHeight &&
                     rect.left >= 0 && rect.right <= window.innerWidth;
      if (!inView) {
        const blockMode = (window.innerHeight <= 480 || rect.height >= window.innerHeight * 0.72) ? 'start' : 'center';
        targetEl.scrollIntoView({ block: blockMode, inline: 'nearest', behavior: 'auto' });
      }
    }

    // Ambil ulang bounding rect setelah kemungkinan scroll
    const updatedRect = targetEl.getBoundingClientRect();
    const pad = 6;
    const spotBox = {
      left: Math.max(0, updatedRect.left - pad),
      top: Math.max(0, updatedRect.top - pad),
      right: updatedRect.right + pad,
      bottom: updatedRect.bottom + pad
    };

    spot.style.display = 'block';
    spot.style.top = `${spotBox.top}px`;
    spot.style.left = `${spotBox.left}px`;
    spot.style.width = `${updatedRect.width + pad * 2}px`;
    spot.style.height = `${updatedRect.height + pad * 2}px`;

    // Kalkulasi posisi balon
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const tipRect = tip.getBoundingClientRect();
    const tipW = tipRect.width || 320;
    const tipH = tipRect.height || 150;
    const margin = 12;
    const mobile = isMobileViewport();

    let placement = (resolved.usedFallbackTarget && step.placementIfHidden)
      ? step.placementIfHidden
      : ((mobile && step.placementMobile) ? step.placementMobile : (step.placement || 'bottom'));

    // Cek kecukupan ruang untuk placement yang diminta
    if (placement === 'bottom' && updatedRect.bottom + pad + tipH + margin > vh && updatedRect.top - pad - tipH - margin >= 0) {
      placement = 'top';
    } else if (placement === 'top' && updatedRect.top - pad - tipH - margin < 0 && updatedRect.bottom + pad + tipH + margin <= vh) {
      placement = 'bottom';
    } else if (placement === 'right' && updatedRect.right + pad + tipW + margin > vw && updatedRect.left - pad - tipW - margin >= 0) {
      placement = 'left';
    } else if (placement === 'left' && updatedRect.left - pad - tipW - margin < 0 && updatedRect.right + pad + tipW + margin <= vw) {
      placement = 'right';
    }

    let bestCoords = calcTipCoords(placement, updatedRect, tipW, tipH, vw, vh, pad, margin);

    // Di HP/landscape kecil: bila balon menutupi > 30% area sorotan, coba arah lain dan pilih tumpang tindih terkecil
    if (mobile) {
      const initialOverlap = computeOverlapRatio(bestCoords, spotBox);
      if (initialOverlap > 0.3) {
        const candidates = ['bottom', 'top', 'right', 'left'];
        let minRatio = initialOverlap;
        candidates.forEach(cand => {
          const coords = calcTipCoords(cand, updatedRect, tipW, tipH, vw, vh, pad, margin);
          const ratio = computeOverlapRatio(coords, spotBox);
          if (ratio < minRatio) {
            minRatio = ratio;
            bestCoords = coords;
          }
        });
      }
    }

    tip.style.top = `${bestCoords.top}px`;
    tip.style.left = `${bestCoords.left}px`;
  }

  // Listener keyboard dan resize
  function handleKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      dismissTour(true);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (currentStepIndex < steps.length - 1) {
        currentStepIndex++;
        updateStep();
      } else {
        dismissTour(true);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (currentStepIndex > 0) {
        currentStepIndex--;
        updateStep();
      }
    }
  }

  function handleResizeOrScroll() {
    if (activeTourState && activeTourState.tourId === tourId) {
      const step = steps[currentStepIndex];
      if (step) {
        positionElements(step, { allowScroll: false });
      }
    }
  }

  window.addEventListener('keydown', handleKeyDown);
  window.addEventListener('resize', handleResizeOrScroll);
  window.addEventListener('scroll', handleResizeOrScroll, { passive: true });

  const viewRoot = homeContainer || workspaceEl;
  const appRoot = document.getElementById('app');
  let viewObserver = null;
  if (viewRoot && appRoot && typeof MutationObserver !== 'undefined') {
    viewObserver = new MutationObserver(() => {
      if (!viewRoot.isConnected && activeTourState && activeTourState.tourId === tourId) {
        dismissTour(false);
      }
    });
    viewObserver.observe(appRoot, { childList: true });
  }

  const cleanupListeners = () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('resize', handleResizeOrScroll);
    window.removeEventListener('scroll', handleResizeOrScroll);
    if (viewObserver) {
      viewObserver.disconnect();
      viewObserver = null;
    }
  };

  activeTourState = {
    tourId,
    elements: { overlay, spot, tip },
    cleanupListeners,
    onCleanup: steps.some(s => s.cleanup) ? runCleanup : null,
    repositionTimerId: null
  };

  updateStep();
}

/**
 * Menampilkan modal sambutan perdana (Welcome Modal)
 * @param {Function} onStartTour - callback bila pengguna memilih "Mulai Tur Singkat"
 */
export function showWelcomeModal(onStartTour) {
  if (hasSeen('welcome')) return;
  if (isAnyAppModalOpen()) return;

  const backdrop = document.createElement('div');
  backdrop.className = 'tour-welcome-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-labelledby', 'welcome-modal-title');

  backdrop.innerHTML = `
    <div class="tour-welcome-card">
      <div class="tour-welcome-icon">
        <i class="bi bi-lightning-charge-fill"></i>
      </div>
      <h3 id="welcome-modal-title">Selamat Datang di Virtual Laboratory IPL</h3>
      <p class="tour-welcome-desc">
        Media pembelajaran interaktif praktik instalasi penerangan listrik (TITL) berbasis simulasi web.
      </p>

      <div class="tour-welcome-features">
        <div class="tour-feature-item">
          <div class="tour-feature-icon"><i class="bi bi-book"></i></div>
          <div class="tour-feature-text">
            <strong>Pelajari Teori</strong>
            <span>Kuasai simbol standar PUIL, K3LH kelistrikan, dan sistem 1-fasa & 3-fasa.</span>
          </div>
        </div>

        <div class="tour-feature-item">
          <div class="tour-feature-icon"><i class="bi bi-tools"></i></div>
          <div class="tour-feature-text">
            <strong>Berlatih & Merakit</strong>
            <span>Rangkai komponen di kanvas dan simulasikan aliran arus secara interaktif.</span>
          </div>
        </div>

        <div class="tour-feature-item">
          <div class="tour-feature-icon"><i class="bi bi-question-circle"></i></div>
          <div class="tour-feature-text">
            <strong>Bantuan Kapan Saja</strong>
            <span>Tekan tombol <strong>?</strong> di pojok kanan atas setiap halaman untuk melihat panduan.</span>
          </div>
        </div>
      </div>

      <div class="tour-welcome-actions">
        <button type="button" class="tour-btn tour-btn-skip" id="btn-welcome-skip">Lewati</button>
        <button type="button" class="tour-btn tour-btn-primary" id="btn-welcome-start">Mulai Tur Singkat</button>
      </div>
    </div>
  `;

  document.body.appendChild(backdrop);

  const startBtn = backdrop.querySelector('#btn-welcome-start');
  const skipBtn = backdrop.querySelector('#btn-welcome-skip');

  function closeWelcome(startTourAfter = false) {
    markSeen('welcome');
    backdrop.remove();
    if (startTourAfter && typeof onStartTour === 'function') {
      onStartTour();
    }
  }

  startBtn.addEventListener('click', () => {
    playUIClick();
    closeWelcome(true);
  });

  skipBtn.addEventListener('click', () => {
    playUIClick();
    closeWelcome(false);
  });

  // Esc untuk menutup sambutan
  function onWelcomeKey(e) {
    if (e.key === 'Escape') {
      window.removeEventListener('keydown', onWelcomeKey);
      closeWelcome(false);
    }
  }
  window.addEventListener('keydown', onWelcomeKey);

  startBtn.focus();
}

/**
 * Pemicu otomatis tur dengan jeda ~400ms setelah halaman tampil
 * @param {string} tourId - ID tur
 */
export function autoStartTour(tourId) {
  if (activeTimerId) {
    clearTimeout(activeTimerId);
    activeTimerId = null;
  }

  if (hasSeen(tourId)) {
    return;
  }

  activeTimerId = setTimeout(() => {
    activeTimerId = null;
    startTour(tourId, { force: false });
  }, 400);
}

/**
 * Menghasilkan markup tombol bantuan tur "?" permanen
 * @param {string} tourId - ID tur yang akan dipanggil
 * @returns {string} HTML string
 */
export function getHelpButtonHTML(tourId) {
  return `
    <button type="button" class="tour-help-btn" data-tour-id="${tourId}" title="Panduan Halaman Ini" aria-label="Panduan Halaman Ini">
      <i class="bi bi-question-lg"></i>
    </button>
  `;
}

// Inisialisasi event delegation global untuk semua tombol bantuan tur (.tour-help-btn)
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.tour-help-btn');
    if (btn) {
      const tourId = btn.getAttribute('data-tour-id');
      if (tourId) {
        playUIClick();
        startTour(tourId, { force: true });
      }
    }
  });
}
