// Unit Test for Tour Guide Data and State Management
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TOUR_VERSIONS,
  getTourVersion,
  getTourKey,
  hasSeen,
  markSeen,
  resetTour,
  resetAll,
  resetAllTours
} from './tourState.js';
import { TOURS } from '../data/tours.js';

console.log('🧪 Menjalankan pengujian tourState & tours...');

// Mock localStorage for Node environment if not present
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
    clear: () => store.clear(),
    key: (i) => Array.from(store.keys())[i] || null,
    get length() {
      return store.size;
    }
  };
}

let passed = 0;
let total = 0;

function assert(condition, desc) {
  total++;
  if (!condition) {
    console.error(`  ❌ GAGAL: ${desc}`);
    throw new Error(`Assertion failed: ${desc}`);
  } else {
    passed++;
    console.log(`  ✅ ${desc}`);
  }
}

// 1. tourState operations (v1 + versioned tours)
localStorage.clear();
assert(hasSeen('component_detail') === false, 'hasSeen return false sebelum ditandai');
markSeen('component_detail');
assert(hasSeen('component_detail') === true, 'markSeen menyimpan status dilihat');
assert(localStorage.getItem('vlab_tour_v1_component_detail') === 'true', 'Format key localStorage vlab_tour_v1_component_detail benar');

assert(getTourVersion('home') === 3 && TOUR_VERSIONS.home === 3, 'Versi tur home adalah 3');
assert(getTourVersion('materi') === 3 && TOUR_VERSIONS.materi === 3, 'Versi tur materi adalah 3');
assert(getTourVersion('jobsheet') === 2 && getTourVersion('troubleshoot') === 2, 'Versi tur jobsheet dan troubleshoot adalah 2');
assert(getTourVersion('preset_demo') === 1 && getTourVersion('component_detail') === 1, 'Versi default tur yang tidak diubah tetap 1');
assert(getTourKey('materi') === 'vlab_tour_v3_materi', 'Format key versi 3 benar (vlab_tour_v3_materi)');
assert(getTourKey('home') === 'vlab_tour_v3_home', 'Format key tur home versi 3 benar (vlab_tour_v3_home)');

// Simulasi siswa lama yang hanya punya key v1/v2
localStorage.clear();
localStorage.setItem('vlab_tour_v1_component_detail', 'true');
localStorage.setItem('vlab_tour_v1_home', 'true');
localStorage.setItem('vlab_tour_v2_home', 'true');
localStorage.setItem('vlab_tour_v1_materi', 'true');
localStorage.setItem('vlab_tour_v2_materi', 'true');
localStorage.setItem('vlab_tour_v1_jobsheet', 'true');
localStorage.setItem('vlab_tour_v1_troubleshoot', 'true');
assert(hasSeen('component_detail') === true, 'Siswa lama tidak melihat ulang tur v1 yang tidak berubah (component_detail)');
assert(hasSeen('home') === false, 'Siswa lama dengan v1/v2 melihat ulang tur home versi 3');
assert(hasSeen('materi') === false, 'Siswa lama dengan v1/v2 melihat ulang tur materi versi 3');
assert(hasSeen('jobsheet') === false, 'Siswa lama melihat ulang tur jobsheet versi 2');
assert(hasSeen('troubleshoot') === false, 'Siswa lama melihat ulang tur troubleshoot versi 2');

markSeen('materi');
markSeen('jobsheet');
assert(hasSeen('materi') === true && localStorage.getItem('vlab_tour_v3_materi') === 'true', 'markSeen menyimpan key versi terbaru');
assert(hasSeen('jobsheet') === true && localStorage.getItem('vlab_tour_v2_jobsheet') === 'true', 'Bisa menyimpan banyak tur berversi');

resetTour('materi');
assert(hasSeen('materi') === false, 'resetTour menghapus tur materi');
assert(
  localStorage.getItem('vlab_tour_v1_materi') === null &&
  localStorage.getItem('vlab_tour_v2_materi') === null &&
  localStorage.getItem('vlab_tour_v3_materi') === null,
  'resetTour menghapus semua versi lama dan baru sekaligus'
);
assert(hasSeen('jobsheet') === true, 'resetTour tidak menghapus tur lain');

resetAll();
assert(hasSeen('home') === false && hasSeen('jobsheet') === false, 'resetAll menghapus semua status tur');
assert(localStorage.getItem('vlab_tour_v1_troubleshoot') === null, 'resetAll membersihkan kunci versi lama yang tersisa');
assert(typeof resetAllTours === 'function', 'resetAllTours tersedia sebagai alias');

// 2. Data TOURS integrity
const requiredTours = [
  'home',
  'materi',
  'component_detail',
  'jobsheet',
  'jobsheet_list',
  'canvas_free',
  'preset_demo',
  'troubleshoot',
  'troubleshoot_list',
  'settings'
];
requiredTours.forEach(tourId => {
  assert(Array.isArray(TOURS[tourId]) && TOURS[tourId].length > 0, `Tur [${tourId}] terdefinisi dan memiliki langkah`);

  TOURS[tourId].forEach((step, idx) => {
    const validTarget =
      (typeof step.target === 'string' && step.target.length > 0) ||
      (Array.isArray(step.target) && step.target.length > 0 && step.target.every(s => typeof s === 'string' && s.length > 0));
    assert(validTarget, `Tur [${tourId}] langkah ${idx + 1} punya selector target valid`);
    assert(typeof step.title === 'string' && step.title.length > 0, `Tur [${tourId}] langkah ${idx + 1} punya title`);
    assert(typeof step.text === 'string' && step.text.length > 0, `Tur [${tourId}] langkah ${idx + 1} punya teks penjelasan`);
    assert(['top', 'bottom', 'left', 'right'].includes(step.placement), `Tur [${tourId}] langkah ${idx + 1} punya placement yang valid (${step.placement})`);
    if (step.placementMobile) {
      assert(['top', 'bottom', 'left', 'right'].includes(step.placementMobile), `Tur [${tourId}] langkah ${idx + 1} punya placementMobile yang valid (${step.placementMobile})`);
    }
  });
});

// 3. Verifikasi statis: setiap target data-tour / selector di tours.js ada di berkas komponen
const componentsDir = path.dirname(fileURLToPath(new URL('../components/TourGuide.js', import.meta.url)));
const componentSources = fs
  .readdirSync(componentsDir)
  .filter(name => name.endsWith('.js') && !name.endsWith('.test.js'))
  .map(name => fs.readFileSync(path.join(componentsDir, name), 'utf8'))
  .join('\n');

requiredTours.forEach(tourId => {
  TOURS[tourId].forEach((step, idx) => {
    const selectors = [
      ...(Array.isArray(step.target) ? step.target : [step.target]),
      ...(step.targetIfHidden ? (Array.isArray(step.targetIfHidden) ? step.targetIfHidden : [step.targetIfHidden]) : [])
    ];
    selectors.forEach(sel => {
      const dataTourMatch = sel.match(/\[data-tour="([^"]+)"\]/);
      if (dataTourMatch) {
        const attrVal = `data-tour="${dataTourMatch[1]}"`;
        assert(
          componentSources.includes(attrVal),
          `Target statis [${tourId}] langkah ${idx + 1} (${attrVal}) ditemukan di komponen`
        );
      } else if (sel.startsWith('#')) {
        const idVal = `id="${sel.slice(1)}"`;
        assert(
          componentSources.includes(idVal),
          `Target statis [${tourId}] langkah ${idx + 1} (${idVal}) ditemukan di komponen`
        );
      } else if (sel.startsWith('.')) {
        const className = sel.slice(1);
        assert(
          componentSources.includes(className),
          `Target statis [${tourId}] langkah ${idx + 1} (class ${className}) ditemukan di komponen`
        );
      }
    });
  });
});

// 4. Verifikasi khusus tur Beranda (Fase A normal -> Fase B ungkap kunci) & target di HomeScreen.js
const homeScreenSrc = fs.readFileSync(path.join(componentsDir, 'HomeScreen.js'), 'utf8');
assert(TOURS.home.length === 11, 'Tur home memiliki 11 langkah (6 Fase A + 5 Fase B)');
const phaseASteps = TOURS.home.slice(0, 6);
const phaseBSteps = TOURS.home.slice(6);
assert(
  phaseASteps.every(s => s.prepare === 'homePreviewOn' && s.cleanup === 'homeTourCleanup'),
  'Seluruh 6 langkah Fase A tur home memakai prepare homePreviewOn dan cleanup homeTourCleanup'
);
assert(
  phaseBSteps[0].prepare === 'homeRevealLocks' && phaseBSteps.every(s => s.cleanup === 'homeTourCleanup' && Boolean(s.skipIfHidden)),
  'Fase B tur home diawali homeRevealLocks dan setiap langkahnya memakai skipIfHidden serta cleanup'
);
['#card-jobsheet', '#card-free', '#card-troubleshoot'].forEach(cardId => {
  const idAttr = `id="${cardId.slice(1)}"`;
  assert(
    homeScreenSrc.includes(idAttr) && homeScreenSrc.includes('data-open-label='),
    `HomeScreen.js memiliki ${idAttr} dengan atribut data-open-label untuk pratinjau`
  );
});
TOURS.home.forEach((step, idx) => {
  const sel = Array.isArray(step.target) ? step.target[0] : step.target;
  const dtMatch = sel.match(/\[data-tour="([^"]+)"\]/);
  const token = dtMatch
    ? `data-tour="${dtMatch[1]}"`
    : (sel.startsWith('#')
      ? `id="${sel.slice(1)}"`
      : (sel.startsWith('.') ? sel.slice(1) : sel));
  assert(
    homeScreenSrc.includes(token),
    `Target tur home langkah ${idx + 1} (${sel}) ditemukan secara statis di HomeScreen.js`
  );
});

console.log('------------------------------------------------------------');
console.log(`Semua pengujian tourState & tours lolos: ${passed} / ${total}`);
console.log('🎉 PENGUJIAN TOUR STATE BERHASIL!');
