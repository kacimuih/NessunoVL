// Overlay SVG inline Rantai & Gembok untuk kartu tahap/Jobsheet terkunci & animasi pembukaan
// Menggunakan ID gradien unik per instans agar penghapusan overlay tidak memengaruhi kartu lain.

let _lockUidSeq = 0;

function buildChainArm(cx, cy, ex, ey, linkCount, steelGradId, highlightId, armSign) {
  const dx = ex - cx;
  const dy = ey - cy;
  const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const links = [];

  for (let i = 0; i < linkCount; i++) {
    const t = (i + 0.65) / linkCount;
    const x = +(cx + dx * t).toFixed(1);
    const y = +(cy + dy * t).toFixed(1);
    const isFront = i % 2 === 0;
    const dropRot = armSign * (18 + (i % 3) * 14);
    const dropX = armSign * (6 + (i % 3) * 5);

    const shape = isFront
      ? `<rect x="-10" y="-5.2" width="20" height="10.4" rx="5.2" fill="none" stroke="url(#${steelGradId})" stroke-width="3.4"/>
         <line x1="-6" y1="-3.4" x2="6" y2="-3.4" stroke="url(#${highlightId})" stroke-width="1" stroke-linecap="round" opacity="0.7"/>`
      : `<rect x="-7.5" y="-2.5" width="15" height="5" rx="2.5" fill="url(#${steelGradId})" stroke="rgba(15,23,42,0.55)" stroke-width="0.9"/>`;

    links.push(`
      <g transform="translate(${x}, ${y}) rotate(${angleDeg.toFixed(1)})">
        <g class="lock-link" style="--link-idx:${i}; --drop-x:${dropX}px; --drop-rot:${dropRot}deg;">
          ${shape}
        </g>
      </g>
    `);
  }
  return links.join('');
}

/**
 * Menghasilkan HTML overlay rantai silang X dan gembok logam untuk kartu terkunci atau sedang terbuka.
 * @param {Object} [options]
 * @param {'card'|'mini'} [options.size='card'] - 'card' untuk Beranda (gembok ~54px), 'mini' untuk Jobsheet (~32px)
 * @param {boolean} [options.unlocking=false] - true untuk memicu kelas animasi pembukaan
 * @returns {string} Markup HTML aman dengan aria-hidden="true" dan pointer-events: none
 */
export function getLockOverlayHTML({ size = 'card', unlocking = false } = {}) {
  const isMini = size === 'mini';
  const uid = ++_lockUidSeq;
  const steelId = `lock-steel-${uid}`;
  const hiId = `lock-hi-${uid}`;
  const goldId = `lock-gold-${uid}`;
  const shackleId = `lock-shackle-${uid}`;

  // Titik pertemuan rantai berada di area gembok (band atas agar tidak menutupi judul & syarat)
  const cx = 160;
  const cy = isMini ? 42 : 46;
  const linkCount = isMini ? 5 : 7;

  const arms = [
    buildChainArm(cx, cy, 8, 8, linkCount, steelId, hiId, -1),
    buildChainArm(cx, cy, 312, 8, linkCount, steelId, hiId, 1),
    buildChainArm(cx, cy, 8, 212, linkCount, steelId, hiId, -1),
    buildChainArm(cx, cy, 312, 212, linkCount, steelId, hiId, 1)
  ].join('');

  const sizeClass = isMini ? 'lock-overlay--mini' : 'lock-overlay--card';
  const stateClass = unlocking ? 'is-unlocking' : '';

  return `
    <div class="lock-overlay ${sizeClass} ${stateClass}" aria-hidden="true">
      <svg class="lock-chains-svg" viewBox="0 0 320 220" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${steelId}" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="var(--lock-steel-light, #cbd5e1)"/>
            <stop offset="50%" stop-color="var(--lock-steel-mid, #64748b)"/>
            <stop offset="100%" stop-color="var(--lock-steel-dark, #334155)"/>
          </linearGradient>
          <linearGradient id="${hiId}" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.2"/>
            <stop offset="50%" stop-color="#ffffff" stop-opacity="0.9"/>
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0.2"/>
          </linearGradient>
        </defs>
        ${arms}
      </svg>
      <div class="lock-padlock-wrap">
        <svg class="lock-padlock-svg" viewBox="0 0 64 72" aria-hidden="true">
          <defs>
            <linearGradient id="${shackleId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="var(--lock-steel-light, #e2e8f0)"/>
              <stop offset="55%" stop-color="var(--lock-steel-mid, #94a3b8)"/>
              <stop offset="100%" stop-color="var(--lock-steel-dark, #475569)"/>
            </linearGradient>
            <linearGradient id="${goldId}" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="var(--lock-amber-light, #fde68a)"/>
              <stop offset="45%" stop-color="var(--lock-amber-mid, #f59e0b)"/>
              <stop offset="100%" stop-color="var(--lock-amber-dark, #b45309)"/>
            </linearGradient>
          </defs>
          <g class="lock-padlock-shake">
            <g class="lock-padlock">
              <path class="lock-shackle" d="M20 33 V21 A12 12 0 0 1 44 21 V33" fill="none" stroke="url(#${shackleId})" stroke-width="6.5" stroke-linecap="round"/>
              <path class="lock-shackle-hi" d="M22.5 31 V21 A9.5 9.5 0 0 1 35 12" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
              <rect class="lock-body" x="12" y="30" width="40" height="34" rx="7" fill="url(#${goldId})" stroke="rgba(15,23,42,0.5)" stroke-width="1.6"/>
              <rect x="16" y="33" width="32" height="5" rx="2.5" fill="#ffffff" opacity="0.32"/>
              <circle cx="32" cy="45" r="4.2" fill="#1e293b"/>
              <path d="M30.2 46 L28.8 55.5 H35.2 L33.8 46 Z" fill="#1e293b"/>
            </g>
          </g>
        </svg>
      </div>
    </div>
  `;
}

/**
 * Menjalankan efek pasca-render untuk kartu yang baru terbuka (suara, pengumuman aria-live,
 * penandaan selesai animasi, dan pembersihan overlay setelah ~1,2 detik atau 200ms bila reduced-motion).
 */
export function runUnlockAnimations(container, items, { onMarkDone, playSound } = {}) {
  if (!container || !Array.isArray(items) || items.length === 0) return;

  items.forEach(item => {
    if (typeof onMarkDone === 'function') {
      onMarkDone(item.id);
    }
  });

  if (typeof playSound === 'function') {
    playSound();
  }

  const liveEl = container.querySelector('#lock-live-region');
  if (liveEl) {
    liveEl.textContent = items.map(it => `Fitur ${it.label} terbuka`).join('. ');
  }

  const reduced = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const durationMs = reduced ? 220 : 1250;

  setTimeout(() => {
    items.forEach(item => {
      const card = container.querySelector(item.cardSelector);
      if (!card || !card.isConnected) return;
      card.classList.remove('lock-unlocking');
      const overlay = card.querySelector('.lock-overlay');
      if (overlay) overlay.remove();
      const tempBadge = card.querySelector('.lock-badge--unlocked');
      if (tempBadge) {
        if (item.restoreBadgeHTML) {
          tempBadge.outerHTML = item.restoreBadgeHTML;
        } else {
          tempBadge.remove();
        }
      }
    });
  }, durationMs);
}

const _lockInstallControllers = new WeakMap();

/**
 * Membersihkan animasi pemasangan gembok/rantai pada container (jika sedang berjalan).
 * @param {HTMLElement|Document} container
 */
export function clearLockInstallAnimations(container) {
  if (!container) return;
  const activeCtrl = _lockInstallControllers.get(container);
  if (activeCtrl) {
    clearTimeout(activeCtrl.timerId);
    _lockInstallControllers.delete(container);
  }
  const cards = container.querySelectorAll('.menu-card.lock-locking');
  cards.forEach(card => {
    card.classList.remove('lock-locking');
    card.style.removeProperty('--lock-install-delay');
  });
}

/**
 * Memicu animasi memasang rantai & gembok pada kartu terkunci secara bergantian (mis. saat diungkap di tur).
 * @param {HTMLElement|Document} container
 * @param {Object} [options]
 * @param {number} [options.staggerMs=150] - jeda antarkartu dalam milidetik
 * @param {Function} [options.onComplete] - dipanggil tepat setelah animasi seluruh kartu selesai
 * @returns {{ durationMs: number, cancel: Function }}
 */
export function runLockInstallAnimations(container, { staggerMs = 150, onComplete } = {}) {
  if (!container) {
    return { durationMs: 0, cancel: () => {} };
  }

  clearLockInstallAnimations(container);

  const cards = Array.from(container.querySelectorAll('.home-menu-grid > .menu-card.lock-card, .menu-card.lock-card'));
  // Hilangkan duplikat bila selektor ganda cocok elemen sama
  const uniqueCards = [...new Set(cards)];
  if (uniqueCards.length === 0) {
    if (typeof onComplete === 'function') onComplete();
    return { durationMs: 0, cancel: () => {} };
  }

  const reduced = typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  uniqueCards.forEach((card, idx) => {
    card.style.setProperty('--lock-install-delay', reduced ? '0ms' : `${idx * staggerMs}ms`);
    void card.offsetWidth;
    card.classList.add('lock-locking');
  });

  const durationMs = reduced ? 220 : (980 + (uniqueCards.length - 1) * staggerMs);
  const timerId = setTimeout(() => {
    clearLockInstallAnimations(container);
    if (typeof onComplete === 'function') {
      onComplete();
    }
  }, durationMs);

  const cancel = () => {
    clearLockInstallAnimations(container);
  };
  _lockInstallControllers.set(container, { timerId, cancel });

  return { durationMs, cancel };
}
