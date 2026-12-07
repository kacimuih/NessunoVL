// Overlay SVG inline Rantai & Gembok untuk kartu tahap/Jobsheet terkunci & animasi pembukaan
// Memetakan viewBox 1:1 dengan ukuran piksel kartu (Pendekatan A) agar rantai proporsional tanpa distorsi,
// jarak mata rantai seragam berbasis panjang kurva, dan area teks kartu terlindungi oleh mask lembut.

let _lockUidSeq = 0;

function sampleQuadBezier(cx, cy, qx, qy, ex, ey, steps = 40) {
  const pts = [];
  let totalLen = 0;
  let prevX = cx;
  let prevY = cy;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * cx + 2 * mt * t * qx + t * t * ex;
    const y = mt * mt * cy + 2 * mt * t * qy + t * t * ey;
    if (i > 0) {
      totalLen += Math.hypot(x - prevX, y - prevY);
    }
    pts.push({ t, x, y, s: totalLen });
    prevX = x;
    prevY = y;
  }
  return { pts, totalLen };
}

function evalPointAtArcLength(sampled, targetS) {
  const { pts, totalLen } = sampled;
  if (totalLen <= 0) return { x: pts[0].x, y: pts[0].y, t: 0 };
  const clamped = Math.max(0, Math.min(totalLen, targetS));
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].s >= clamped) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const span = Math.max(1e-6, curr.s - prev.s);
      const frac = (clamped - prev.s) / span;
      return {
        t: prev.t + (curr.t - prev.t) * frac,
        x: prev.x + (curr.x - prev.x) * frac,
        y: prev.y + (curr.y - prev.y) * frac
      };
    }
  }
  const last = pts[pts.length - 1];
  return { t: 1, x: last.x, y: last.y };
}

/**
 * Menghitung panjang kurva dan merender satu lengan rantai dari titik pusat gembok ke sudut kartu
 * dengan jarak mata rantai seragam dan rotasi mengikuti garis singgung kurva.
 */
export function buildChainArm(cx, cy, ex, ey, optionsOrSteelId, hiIdArg, armSignArg, steelIdArg) {
  // Mendukung baik tanda tangan objek modern maupun tanda tangan positional lama
  let opts;
  if (typeof optionsOrSteelId === 'object' && optionsOrSteelId !== null) {
    opts = optionsOrSteelId;
  } else {
    opts = {
      linkCount: typeof optionsOrSteelId === 'number' ? optionsOrSteelId : undefined,
      steelGradId: steelIdArg || 'lock-steel',
      highlightId: hiIdArg || 'lock-hi',
      armSign: typeof armSignArg === 'number' ? armSignArg : (ex < cx ? -1 : 1)
    };
  }

  const {
    steelGradId = 'lock-steel',
    highlightId = 'lock-hi',
    armSign = ex < cx ? -1 : 1,
    isMini = false,
    isUpper = ey <= cy + 20,
    linkCount: forcedCount
  } = opts;

  const dx = ex - cx;
  const dy = ey - cy;

  // Titik kontrol Bezier: melengkung halus ke arah tepi samping agar menjauhi area tengah teks
  const qx = isUpper
    ? cx + dx * 0.45
    : cx + dx * 0.78;
  const qy = isUpper
    ? Math.max(6, Math.min(cy, ey) * 0.55 + 4)
    : cy + dy * 0.24;

  const sampled = sampleQuadBezier(cx, cy, qx, qy, ex, ey, 40);
  const arcLen = sampled.totalLen;

  // Ukuran mata rantai pada skala 1:1 (px): cincin ±20×10 px, tebal ±3.4 px; jarak pusat ~1.6× lebar tinggi (16px) agar saling mengait
  const ringW = isMini ? 16 : 20;
  const ringH = isMini ? 8 : 10;
  const ringRx = ringH / 2;
  const strokeW = isMini ? 2.7 : 3.4;
  const sideW = isMini ? 12 : 15;
  const sideH = isMini ? 4 : 5;
  const pitch = isMini ? 13 : 16;

  const linkCount = typeof forcedCount === 'number' && forcedCount > 0
    ? forcedCount
    : Math.max(4, Math.round(arcLen / pitch));

  const links = [];
  for (let i = 0; i < linkCount; i++) {
    const targetS = ((i + 0.55) / linkCount) * arcLen;
    const { t, x, y } = evalPointAtArcLength(sampled, targetS);
    const mt = 1 - t;
    const tx = 2 * mt * (qx - cx) + 2 * t * (ex - qx);
    const ty = 2 * mt * (qy - cy) + 2 * t * (ey - qy);
    const angleDeg = (Math.atan2(ty, tx) * 180) / Math.PI;

    const isFront = i % 2 === 0;
    const dropRot = armSign * (18 + (i % 3) * 14);
    const dropX = armSign * (6 + (i % 3) * 5);
    const linkT = (i / Math.max(1, linkCount - 1)).toFixed(2);

    const shape = isFront
      ? `<rect x="${-ringW / 2}" y="${-ringH / 2}" width="${ringW}" height="${ringH}" rx="${ringRx}" fill="none" stroke="url(#${steelGradId})" stroke-width="${strokeW}"/>
         <line x1="${-(ringW * 0.3)}" y1="${-(ringH * 0.34)}" x2="${ringW * 0.3}" y2="${-(ringH * 0.34)}" stroke="url(#${highlightId})" stroke-width="1" stroke-linecap="round" opacity="0.72"/>`
      : `<rect x="${-sideW / 2}" y="${-sideH / 2}" width="${sideW}" height="${sideH}" rx="${sideH / 2}" fill="url(#${steelGradId})" stroke="rgba(15,23,42,0.55)" stroke-width="0.9"/>`;

    links.push(`
      <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${angleDeg.toFixed(1)})">
        <g class="lock-link" style="--link-idx:${i}; --link-t:${linkT}; --drop-x:${dropX}px; --drop-rot:${dropRot}deg;">
          ${shape}
        </g>
      </g>
    `);
  }
  return links.join('');
}

function buildChainsSvgContent({ width, height, cx, cy, isMini, safeBox, uid }) {
  const steelId = `lock-steel-${uid}`;
  const hiId = `lock-hi-${uid}`;
  const shadowId = `lock-shadow-${uid}`;
  const maskId = `lock-mask-${uid}`;
  const maskGradId = `lock-mask-grad-${uid}`;

  const pad = isMini ? 8 : 10;
  const exLeft = pad;
  const exRight = Math.max(pad + 40, width - pad);
  const eyTop = pad;
  const eyBot = Math.max(pad + 40, height - pad);

  const arms = [
    buildChainArm(cx, cy, exLeft, eyTop, { steelGradId: steelId, highlightId: hiId, armSign: -1, isMini, isUpper: true }),
    buildChainArm(cx, cy, exRight, eyTop, { steelGradId: steelId, highlightId: hiId, armSign: 1, isMini, isUpper: true }),
    buildChainArm(cx, cy, exLeft, eyBot, { steelGradId: steelId, highlightId: hiId, armSign: -1, isMini, isUpper: false }),
    buildChainArm(cx, cy, exRight, eyBot, { steelGradId: steelId, highlightId: hiId, armSign: 1, isMini, isUpper: false })
  ].join('');

  const hasSafe = safeBox && safeBox.width > 20 && safeBox.height > 20;
  const maskDefs = hasSafe ? `
    <radialGradient id="${maskGradId}" cx="50%" cy="50%" rx="54%" ry="54%">
      <stop offset="0%" stop-color="#000000" stop-opacity="0.82"/>
      <stop offset="68%" stop-color="#000000" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
    <mask id="${maskId}">
      <rect x="0" y="0" width="${width}" height="${height}" fill="#ffffff"/>
      <rect x="${safeBox.x.toFixed(1)}" y="${safeBox.y.toFixed(1)}" width="${safeBox.width.toFixed(1)}" height="${safeBox.height.toFixed(1)}" rx="16" fill="url(#${maskGradId})"/>
    </mask>
  ` : '';

  const defs = `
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
      <filter id="${shadowId}" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="1.5" stdDeviation="1.4" flood-color="#020617" flood-opacity="0.45"/>
      </filter>
      ${maskDefs}
    </defs>
  `;

  return `${defs}<g filter="url(#${shadowId})"${hasSafe ? ` mask="url(#${maskId})"` : ''}>${arms}</g>`;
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
  const goldId = `lock-gold-${uid}`;
  const shackleId = `lock-shackle-${uid}`;

  const defaultW = isMini ? 270 : 388;
  const defaultH = isMini ? 330 : 290;
  const cx = defaultW / 2;
  const cy = isMini ? 28 : 34;
  const defaultSafeBox = isMini
    ? { x: 16, y: 78, width: defaultW - 32, height: 180 }
    : { x: 16, y: 72, width: defaultW - 32, height: 150 };

  const chainsContent = buildChainsSvgContent({
    width: defaultW,
    height: defaultH,
    cx,
    cy,
    isMini,
    safeBox: defaultSafeBox,
    uid
  });

  const sizeClass = isMini ? 'lock-overlay--mini' : 'lock-overlay--card';
  const stateClass = unlocking ? 'is-unlocking' : '';

  return `
    <div class="lock-overlay ${sizeClass} ${stateClass}" data-lock-uid="${uid}" aria-hidden="true">
      <svg class="lock-chains-svg" viewBox="0 0 ${defaultW} ${defaultH}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        ${chainsContent}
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

const _overlayObservers = new WeakMap();

/**
 * Menghentikan ResizeObserver pada sebuah overlay agar tidak ada kebocoran memori saat overlay dihapus.
 */
export function disconnectLockOverlayObserver(overlay) {
  if (!overlay) return;
  const obs = _overlayObservers.get(overlay);
  if (obs) {
    obs.disconnect();
    _overlayObservers.delete(overlay);
  }
}

/**
 * Menyesuaikan viewBox SVG rantai 1:1 terhadap dimensi piksel aktual overlay & posisi gembok,
 * sehingga rantai tidak terdistorsi dan area teks kartu terlindungi mask lembut.
 */
export function syncLockOverlay(overlay) {
  if (!overlay) return false;
  const svg = overlay.querySelector?.('.lock-chains-svg');
  if (!svg) return false;

  const w = Math.round(overlay.offsetWidth || overlay.getBoundingClientRect?.().width || 0);
  const h = Math.round(overlay.offsetHeight || overlay.getBoundingClientRect?.().height || 0);
  if (w < 40 || h < 40) return false;

  const isMini = overlay.classList?.contains('lock-overlay--mini') ?? false;
  let cx = w / 2;
  let cy = isMini ? 28 : 36;

  const padlock = overlay.querySelector?.('.lock-padlock-wrap');
  const oRect = overlay.getBoundingClientRect?.();
  if (padlock && oRect && oRect.width > 0) {
    const pRect = padlock.getBoundingClientRect?.();
    if (pRect && pRect.width > 0 && pRect.height > 0) {
      cx = (pRect.left - oRect.left) + pRect.width / 2;
      cy = (pRect.top - oRect.top) + pRect.height * 0.58;
    }
  }

  let safeBox = null;
  const card = overlay.parentElement;
  const contentEl = card?.querySelector?.('.menu-card-content');
  if (contentEl && oRect && oRect.width > 0) {
    const cRect = contentEl.getBoundingClientRect?.();
    if (cRect && cRect.width > 10 && cRect.height > 10) {
      safeBox = {
        x: Math.max(4, (cRect.left - oRect.left) - 10),
        y: Math.max(4, (cRect.top - oRect.top) - 8),
        width: Math.min(w - 8, cRect.width + 20),
        height: Math.min(h - 8, cRect.height + 16)
      };
    }
  }

  const uid = overlay.getAttribute?.('data-lock-uid') || (++_lockUidSeq);
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  svg.innerHTML = buildChainsSvgContent({ width: w, height: h, cx, cy, isMini, safeBox, uid });
  return true;
}

/**
 * Menginisialisasi sinkronisasi 1:1 dan ResizeObserver untuk seluruh overlay rantai di dalam container.
 */
export function initLockOverlays(container) {
  if (!container || typeof container.querySelectorAll !== 'function') return;
  const overlays = container.querySelectorAll('.lock-overlay');
  overlays.forEach(overlay => {
    syncLockOverlay(overlay);
    if (typeof ResizeObserver !== 'undefined' && !_overlayObservers.has(overlay)) {
      let lastW = Math.round(overlay.offsetWidth || 0);
      let lastH = Math.round(overlay.offsetHeight || 0);
      const ro = new ResizeObserver(() => {
        if (!overlay.isConnected) {
          disconnectLockOverlayObserver(overlay);
          return;
        }
        const nw = Math.round(overlay.offsetWidth || 0);
        const nh = Math.round(overlay.offsetHeight || 0);
        if (nw > 0 && nh > 0 && (nw !== lastW || nh !== lastH)) {
          lastW = nw;
          lastH = nh;
          syncLockOverlay(overlay);
        }
      });
      ro.observe(overlay);
      _overlayObservers.set(overlay, ro);
    }
  });
}

/**
 * Menjalankan efek pasca-render untuk kartu yang baru terbuka (suara, pengumuman aria-live,
 * penandaan selesai animasi, dan pembersihan overlay setelah ~1,2 detik atau 200ms bila reduced-motion).
 */
export function runUnlockAnimations(container, items, { onMarkDone, playSound } = {}) {
  if (!container) return;
  initLockOverlays(container);
  if (!Array.isArray(items) || items.length === 0) return;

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
      if (overlay) {
        disconnectLockOverlayObserver(overlay);
        overlay.remove();
      }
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

  initLockOverlays(container);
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
