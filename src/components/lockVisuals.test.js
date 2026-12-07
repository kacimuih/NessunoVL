// Test Suite: Tampilan Rantai & Gembok Kartu Terkunci + Logika Animasi Pembukaan Sekali Saja
import assert from 'node:assert';
import fs from 'node:fs';
import {
  getLockOverlayHTML,
  buildChainArm,
  syncLockOverlay,
  initLockOverlays,
  disconnectLockOverlayObserver,
  runUnlockAnimations
} from './lockVisuals.js';
import {
  initProgressFromStore,
  markLockedSeen,
  shouldPlayUnlockAnim,
  markUnlockAnimDone,
  resetAllLearningProgress
} from '../utils/progress.js';

console.log('🧪 Menjalankan pengujian lockVisuals & animasi pembukaan...');

let passed = 0;
function check(cond, msg) {
  assert.ok(cond, msg);
  passed++;
  console.log(`  ✅ ${msg}`);
}

// 1. Markup overlay SVG rantai & gembok
const cardHtml = getLockOverlayHTML({ size: 'card' });
const miniHtml = getLockOverlayHTML({ size: 'mini' });
const unlockHtml = getLockOverlayHTML({ size: 'card', unlocking: true });

check(cardHtml.includes('class="lock-overlay lock-overlay--card'), 'Ukuran card menghasilkan class lock-overlay--card');
check(miniHtml.includes('class="lock-overlay lock-overlay--mini'), 'Ukuran mini menghasilkan class lock-overlay--mini');
check(unlockHtml.includes('is-unlocking'), 'Opsi unlocking menambahkan class is-unlocking');
check(cardHtml.includes('aria-hidden="true"'), 'Overlay memakai aria-hidden="true"');
check(!/<script/i.test(cardHtml) && !/\son\w+=/i.test(cardHtml) && !/<img/i.test(cardHtml), 'Overlay SVG bebas dari script, img eksternal, dan event handler');
check(cardHtml.includes('lock-chains-svg') && cardHtml.includes('lock-padlock-svg'), 'Overlay memuat SVG rantai silang X dan gembok');
check(cardHtml.includes('class="lock-link"') && cardHtml.includes('class="lock-shackle"'), 'Overlay memuat elemen mata rantai & shackle untuk animasi');

// Pastikan ID gradien unik antar pemanggilan
const idA = cardHtml.match(/id="(lock-steel-\d+)"/)?.[1];
const idB = miniHtml.match(/id="(lock-steel-\d+)"/)?.[1];
check(Boolean(idA && idB && idA !== idB), 'Setiap overlay memakai ID gradien unik agar penghapusan aman');

// 2. Logika kapan animasi diputar (lockedSeen & unlockAnimDone)
function makeMockStore(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get: (k, d) => (map.has(k) ? map.get(k) : d),
    set: (k, v) => map.set(k, String(v)),
    getJSON: (k, d) => {
      if (!map.has(k)) return d;
      try { return JSON.parse(map.get(k)) ?? d; } catch { return d; }
    }
  };
}
function makeState() {
  return {
    jobsheetProgress: {},
    troubleshootProgress: {},
    jobsheetValidation: {},
    materiDibaca: [],
    unlockedSeen: [],
    lockedSeen: [],
    unlockAnimDone: [],
    unlockAll: false
  };
}

// A. Murid baru -> terlihat terkunci -> terbuka -> animasi diputar tepat sekali
{
  const store = makeMockStore();
  const s = makeState();
  initProgressFromStore(s, store);

  check(shouldPlayUnlockAnim('jobsheet', false, s) === false, 'Kartu terkunci tidak memutar animasi pembukaan');
  check(markLockedSeen('jobsheet', s, store) === true, 'Kartu terkunci tercatat ke lockedSeen');
  check(markLockedSeen('js2', s, store) === true, 'Kartu Jobsheet terkunci (js2) tercatat ke lockedSeen');

  // Kini terbuka secara alami
  check(shouldPlayUnlockAnim('jobsheet', true, s) === true, 'Saat terbuka dan ada di lockedSeen, animasi diputar');
  check(markUnlockAnimDone('jobsheet', s, store) === true, 'markUnlockAnimDone mencatat animasi sudah diputar');
  check(shouldPlayUnlockAnim('jobsheet', true, s) === false, 'Setelah unlockAnimDone, muat ulang tidak mengulang animasi');

  check(shouldPlayUnlockAnim('js2', true, s) === true, 'Kartu js2 terbuka memutar animasi mini sekali');
  markUnlockAnimDone('js2', s, store);
  check(shouldPlayUnlockAnim('js2', true, s) === false, 'Kartu js2 tidak mengulang animasi setelah selesai');
}

// B. Murid lama (progres terisi sebelum fitur rantai ada, belum pernah masuk lockedSeen)
{
  const oldStore = makeMockStore({
    jobsheetProgress: JSON.stringify({ js1: 'done', js2: 'done', js3: 'done' })
  });
  const s = makeState();
  initProgressFromStore(s, oldStore);

  check(shouldPlayUnlockAnim('jobsheet', true, s) === false, 'Murid lama tanpa lockedSeen tidak memutar animasi palsu');
  check(shouldPlayUnlockAnim('canvas_free', true, s) === false, 'Murid lama Merakit Bebas tidak memutar animasi palsu');
  check(shouldPlayUnlockAnim('js4', true, s) === false, 'Murid lama Jobsheet 4 tidak memutar animasi palsu');
}

// C. Mode Guru (unlockAll = true) tidak merekam lockedSeen dan tidak memutar animasi
{
  const store = makeMockStore({ unlockAll: 'true' });
  const s = makeState();
  initProgressFromStore(s, store);
  s.lockedSeen = ['canvas_free'];

  check(markLockedSeen('troubleshoot', s, store) === false, 'Mode Guru tidak mencatat lockedSeen');
  check(shouldPlayUnlockAnim('canvas_free', true, s) === false, 'Mode Guru tidak memutar animasi pembukaan');
}

// D. Reset Progres ikut membersihkan lockedSeen dan unlockAnimDone, dan JSON rusak tidak error
{
  const brokenStore = makeMockStore({
    lockedSeen: '{{invalid-json',
    unlockAnimDone: 'not-an-array'
  });
  const s = makeState();
  initProgressFromStore(s, brokenStore);
  check(Array.isArray(s.lockedSeen) && s.lockedSeen.length === 0, 'lockedSeen JSON rusak fallback aman ke []');
  check(Array.isArray(s.unlockAnimDone) && s.unlockAnimDone.length === 0, 'unlockAnimDone rusak fallback aman ke []');

  markLockedSeen('jobsheet', s, brokenStore);
  markUnlockAnimDone('jobsheet', s, brokenStore);
  resetAllLearningProgress(s, brokenStore);
  check(s.lockedSeen.length === 0 && s.unlockAnimDone.length === 0, 'resetAllLearningProgress membersihkan lockedSeen dan unlockAnimDone');
}

// E. runUnlockAnimations memperbarui aria-live dan memanggil callback
{
  let marked = [];
  let soundPlayed = 0;
  const liveEl = { textContent: '' };
  const dummyContainer = {
    querySelector: (sel) => (sel === '#lock-live-region' ? liveEl : null)
  };
  runUnlockAnimations(
    dummyContainer,
    [{ id: 'jobsheet', cardSelector: '#card-jobsheet', label: 'Latihan Terstruktur' }],
    { onMarkDone: (id) => marked.push(id), playSound: () => { soundPlayed++; } }
  );
  check(marked.includes('jobsheet') && soundPlayed === 1, 'runUnlockAnimations menandai selesai dan memutar suara sekali');
  check(liveEl.textContent === 'Fitur Latihan Terstruktur terbuka', 'aria-live mengumumkan pembukaan fitur');
}

// F. Verifikasi CSS memindah siluet kartu Materi ke kanan-tengah & memiliki aturan rantai/gembok
const styleCss = fs.readFileSync(new URL('../style.css', import.meta.url), 'utf8');
check(styleCss.includes('top: 46%;') && styleCss.includes('bottom: auto;'), 'style.css memindah siluet .alat-card > .sil ke kanan-tengah agar tidak tertutup tombol');
check(styleCss.includes('lockPadlockShake') && styleCss.includes('lockShackleOpen') && styleCss.includes('lockLinkDrop'), 'style.css memuat keyframe lengkap animasi gembok & rantai putus');
check(styleCss.includes('lockFadeOut'), 'style.css menyediakan transisi pudar 200ms untuk prefers-reduced-motion');

// G. Verifikasi pemetaan SVG 1:1 tanpa distorsi, jumlah mata rantai berbasis panjang lengan, & cleanup ResizeObserver
check(!cardHtml.includes('preserveAspectRatio="none"') && !miniHtml.includes('preserveAspectRatio="none"'), 'SVG rantai tidak lagi memakai preserveAspectRatio="none"');
check(cardHtml.includes('<filter id="lock-shadow-') && cardHtml.includes('<mask id="lock-mask-'), 'SVG rantai memakai 1 filter bayangan bersama dan mask zona aman teks');

const shortArm = buildChainArm(100, 30, 10, 10, { armSign: -1, isUpper: true });
const longArm = buildChainArm(200, 30, 10, 340, { armSign: -1, isUpper: false });
const shortCount = (shortArm.match(/class="lock-link"/g) || []).length;
const longCount = (longArm.match(/class="lock-link"/g) || []).length;
check(longCount > shortCount && shortCount >= 4, `Jumlah mata rantai proporsional terhadap panjang lengan (pendek=${shortCount}, panjang=${longCount})`);

// Mock sinkronisasi viewBox 1:1 & ResizeObserver
{
  let observedTarget = null;
  let disconnected = 0;
  const PrevRO = globalThis.ResizeObserver;
  globalThis.ResizeObserver = class {
    observe(el) { observedTarget = el; }
    disconnect() { disconnected++; }
  };

  try {
    const attrs = {};
    const mockSvg = {
      setAttribute: (k, v) => { attrs[k] = v; },
      innerHTML: ''
    };
    const mockOverlay = {
      offsetWidth: 420,
      offsetHeight: 310,
      isConnected: true,
      classList: { contains: () => false },
      getAttribute: (k) => (k === 'data-lock-uid' ? '999' : null),
      querySelector: (sel) => (sel === '.lock-chains-svg' ? mockSvg : null),
      parentElement: null
    };
    const mockContainer = {
      querySelectorAll: (sel) => (sel === '.lock-overlay' ? [mockOverlay] : [])
    };
    initLockOverlays(mockContainer);
    check(attrs.viewBox === '0 0 420 310' && attrs.preserveAspectRatio === 'xMidYMid meet', 'syncLockOverlay menyetel viewBox 1:1 sesuai ukuran piksel overlay');
    check(observedTarget === mockOverlay, 'initLockOverlays memasang ResizeObserver pada overlay');
    check(mockSvg.innerHTML.includes('class="lock-link"'), 'syncLockOverlay menggambar ulang mata rantai sesuai dimensi aktual');
    disconnectLockOverlayObserver(mockOverlay);
    check(disconnected === 1, 'disconnectLockOverlayObserver memutus ResizeObserver agar bebas kebocoran');
  } finally {
    globalThis.ResizeObserver = PrevRO;
  }
}

console.log('------------------------------------------------------------');
console.log(`Semua pengujian lockVisuals lolos: ${passed} / ${passed}`);
console.log('🎉 PENGUJIAN LOCK VISUALS BERHASIL!');
