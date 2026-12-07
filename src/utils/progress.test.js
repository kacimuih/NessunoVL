// Test Suite: Kunci Fitur Bertahap, Progres, Migrasi Murid Lama, dan Mode Guru
import assert from 'node:assert';
import {
  STAGES,
  ALWAYS_OPEN_VIEWS,
  MATERI_MODULE_IDS
} from '../data/stages.js';
import * as progressModule from './progress.js';
import {
  TEACHER_PIN,
  initProgressFromStore,
  getStageStatus,
  isJobsheetUnlocked,
  isViewAllowed,
  getLockMessage,
  markMateriRead,
  collectNewlyUnlockedStages,
  getOverallProgress,
  resetAllLearningProgress,
  verifyTeacherPin,
  setTeacherUnlockAll
} from './progress.js';

console.log('🧪 Menjalankan pengujian progress & kunci fitur...');

let passed = 0;
function check(cond, msg) {
  assert.ok(cond, msg);
  passed++;
  console.log(`  ✅ ${msg}`);
}

function makeMockStore(initial = {}, { withRemove = false } = {}) {
  const map = new Map(Object.entries(initial));
  const api = {
    _map: map,
    get(k, d) {
      return map.has(k) ? map.get(k) : d;
    },
    set(k, v) {
      map.set(k, String(v));
    },
    getJSON(k, d) {
      if (!map.has(k)) return d;
      try {
        return JSON.parse(map.get(k)) ?? d;
      } catch {
        return d;
      }
    }
  };
  if (withRemove) {
    api.remove = (k) => map.delete(k);
  }
  return api;
}

function makeState() {
  return {
    jobsheetProgress: {},
    troubleshootProgress: {},
    jobsheetValidation: {},
    materiDibaca: [],
    unlockedSeen: [],
    unlockAll: false
  };
}

// 1. Konfigurasi STAGES & PIN tetap Mode Guru
check(STAGES.length === 4, 'STAGES mendefinisikan 4 tahap utama');
check(ALWAYS_OPEN_VIEWS.includes('preset_demo') && ALWAYS_OPEN_VIEWS.includes('settings'), 'preset_demo dan settings selalu terbuka');
check(TEACHER_PIN === '99999', 'TEACHER_PIN tetap bernilai 99999');
for (const removedExport of ['DEFAULT_TEACHER_PIN_HASH', 'hashPin', 'hasTeacherPin', 'validateNewTeacherPin', 'setTeacherPin']) {
  check(!Object.prototype.hasOwnProperty.call(progressModule, removedExport), `Fungsi/konstanta lama ${removedExport} sudah dihapus`);
}

// 2. Pengguna baru (localStorage kosong): hanya materi/home/settings/splash/preset_demo terbuka
{
  const store = makeMockStore();
  const s = makeState();
  initProgressFromStore(s, store);

  check(getStageStatus('materi', s).unlocked === true, 'Pengguna baru: Teori Singkat terbuka');
  check(getStageStatus('jobsheet', s).unlocked === false, 'Pengguna baru: Latihan Terstruktur terkunci');
  check(getStageStatus('canvas_free', s).unlocked === false, 'Pengguna baru: Merakit Bebas terkunci');
  check(getStageStatus('troubleshoot', s).unlocked === false, 'Pengguna baru: Trouble Shoot terkunci');

  check(isViewAllowed('splash', {}, s) === true, 'View splash diizinkan');
  check(isViewAllowed('home', {}, s) === true, 'View home diizinkan');
  check(isViewAllowed('settings', {}, s) === true, 'View settings diizinkan');
  check(isViewAllowed('materi', {}, s) === true, 'View materi diizinkan');
  check(isViewAllowed('component_detail', { detailId: 'komp_mcb1p' }, s) === true, 'View component_detail diizinkan');
  check(isViewAllowed('preset_demo', { presetKey: 'SwitchSingle' }, s) === true, 'View preset_demo selalu terbuka untuk pengguna baru');

  check(isViewAllowed('jobsheet', {}, s) === false, 'View jobsheet diblokir sebelum 4 modul dibaca');
  check(isViewAllowed('jobsheet', { jobsheetId: 'js1' }, s) === false, 'Jobsheet 1 diblokir sebelum 4 modul dibaca');
  check(isViewAllowed('canvas_free', {}, s) === false, 'View canvas_free diblokir untuk pengguna baru');
  check(isViewAllowed('canvas_free', { presetKey: 'SwitchSingle' }, s) === false, 'View canvas_free DENGAN presetKey tetap terkunci');
  check(isViewAllowed('troubleshoot', {}, s) === false, 'View troubleshoot diblokir untuk pengguna baru');
  check(isViewAllowed('halaman_tidak_dikenal', {}, s) === false, 'View tidak dikenal tidak diizinkan');
  check(getLockMessage('canvas_free', {}, s).includes('0/3'), 'Pesan kunci canvas_free menampilkan progres 0/3');
}

// 3. Pembukaan bertahap: 4 modul materi -> Jobsheet 1..8 -> 3 JS -> canvas_free -> 8 JS -> troubleshoot
{
  const store = makeMockStore();
  const s = makeState();
  initProgressFromStore(s, store);

  markMateriRead('k3lh', s, store);
  markMateriRead('alat', s, store);
  const res3 = markMateriRead('komponen', s, store);
  check(res3.newlyUnlocked.length === 0 && isViewAllowed('jobsheet', {}, s) === false, 'Baru 3/4 materi: Jobsheet masih terkunci');

  const res4 = markMateriRead('sistem3fasa', s, store);
  check(res4.newlyUnlocked.length === 1 && res4.newlyUnlocked[0].id === 'jobsheet', 'Modul ke-4 membuka Jobsheet dengan 1 notifikasi');
  check(markMateriRead('sistem3fasa', s, store).added === false, 'Menandai modul sama berulang tidak menduplikasi');
  check(isViewAllowed('jobsheet', {}, s) === true, 'Daftar Jobsheet kini terbuka');
  check(isJobsheetUnlocked('js1', s) === true, 'Jobsheet 1 terbuka setelah materi lengkap');
  check(isJobsheetUnlocked('js2', s) === false, 'Jobsheet 2 masih terkunci sebelum Jobsheet 1 selesai');
  check(getLockMessage('jobsheet', { jobsheetId: 'js2' }, s).includes('Jobsheet 1'), 'Pesan kunci berurutan menyebut Jobsheet 1');

  s.jobsheetProgress.js1 = 'done';
  check(isJobsheetUnlocked('js2', s) === true, 'Jobsheet 2 terbuka setelah Jobsheet 1 lulus');
  check(isJobsheetUnlocked('js3', s) === false, 'Jobsheet 3 masih terkunci');

  s.jobsheetProgress.js2 = 'done';
  s.jobsheetProgress.js3 = 'done';
  const newlyFree = collectNewlyUnlockedStages(s, store);
  check(newlyFree.some(st => st.id === 'canvas_free'), '3 Jobsheet selesai membuka Merakit Bebas (canvas_free)');
  check(isViewAllowed('canvas_free', {}, s) === true, 'canvas_free diizinkan setelah 3 Jobsheet');
  check(isViewAllowed('troubleshoot', {}, s) === false, 'troubleshoot masih terkunci sebelum 8 Jobsheet');

  ['js4', 'js5', 'js6', 'js7', 'js8'].forEach(id => { s.jobsheetProgress[id] = 'done'; });
  const newlyTs = collectNewlyUnlockedStages(s, store);
  check(newlyTs.some(st => st.id === 'troubleshoot'), '8 Jobsheet selesai membuka Trouble Shoot');
  check(isViewAllowed('troubleshoot', { scenarioId: 'ts_01' }, s) === true, 'troubleshoot diizinkan setelah 8 Jobsheet');
  check(collectNewlyUnlockedStages(s, store).length === 0, 'Notifikasi stage terbuka hanya muncul satu kali');

  const summary = getOverallProgress(s);
  check(summary.unlockedCount === 4 && summary.totalCount === 4 && summary.jobsheetDoneCount === 8, 'getOverallProgress menghitung lengkap 4/4 tahap & 8/8 Jobsheet');
}

// 4. Data localStorage rusak / JSON invalid tidak melempar error
{
  const brokenStore = makeMockStore({
    materiDibaca: '{{invalid-json',
    jobsheetProgress: 'bukan-objek',
    troubleshootProgress: '[]',
    unlockedSeen: '12345',
    unlockAll: 'invalid',
    teacherPinHash: 'legacy-hash'
  });
  const s = makeState();
  initProgressFromStore(s, brokenStore);

  check(Array.isArray(s.materiDibaca) && s.materiDibaca.length === 0, 'materiDibaca JSON rusak fallback aman ke []');
  check(Object.keys(s.jobsheetProgress).length === 0, 'jobsheetProgress non-objek fallback aman ke {}');
  check(Object.keys(s.troubleshootProgress).length === 0, 'troubleshootProgress array fallback aman ke {}');
  check(s.unlockAll === false && !('teacherPinHash' in s), 'unlockAll rusak kembali false dan teacherPinHash lama tidak dimuat ke state');
}

// 5. Migrasi murid lama dengan progres Jobsheet sudah terisi
{
  const oldStudentStore = makeMockStore({
    jobsheetProgress: JSON.stringify({ js1: 'done', js2: 'done', js3: 'done' })
  });
  const s = makeState();
  initProgressFromStore(s, oldStudentStore);

  check(s.materiDibaca.length === MATERI_MODULE_IDS.length, 'Murid lama berprogres Jobsheet otomatis dianggap selesai 4 modul materi');
  check(isViewAllowed('jobsheet', { jobsheetId: 'js4' }, s) === true, 'Murid lama bisa langsung lanjut ke Jobsheet 4');
  check(isViewAllowed('canvas_free', {}, s) === true, 'Murid lama dengan 3 Jobsheet langsung terbuka Merakit Bebas');
}

// 6. Mode Guru (PIN tetap 99999 + unlockAll) & Pembersihan key lama + Reset Progres
{
  const store = makeMockStore();
  const s = makeState();
  initProgressFromStore(s, store);

  check(verifyTeacherPin('99999') === true, 'verifyTeacherPin menerima PIN tetap 99999');
  check(verifyTeacherPin('99999 ') === true, 'verifyTeacherPin memangkas spasi berlebih pada 99999');
  for (const wrongPin of ['', '1234', '999999', '2026']) {
    check(verifyTeacherPin(wrongPin) === false, `PIN salah ditolak: "${wrongPin}"`);
  }
  check(s.unlockAll === false, 'Verifikasi PIN saja tidak mengubah status unlockAll');

  setTeacherUnlockAll(true, s, store);
  check(s.unlockAll === true && store.get('unlockAll') === 'true', 'unlockAll diaktifkan lewat setTeacherUnlockAll');
  check(isViewAllowed('canvas_free', {}, s) === true && isViewAllowed('troubleshoot', {}, s) === true && isJobsheetUnlocked('js8', s) === true, 'Mode Guru membuka semua fitur & Jobsheet');

  setTeacherUnlockAll(false, s, store);
  check(s.unlockAll === false && store.get('unlockAll') === 'false', 'unlockAll dimatikan lewat setTeacherUnlockAll');
  check(isViewAllowed('troubleshoot', {}, s) === false, 'Mematikan Mode Guru mengembalikan penguncian sesuai progres asli');

  // Pembersihan data lama teacherPinHash bila store menyediakan remove()
  const storeWithRemove = makeMockStore({ teacherPinHash: 'abc123' }, { withRemove: true });
  const cleanedState = makeState();
  initProgressFromStore(cleanedState, storeWithRemove);
  check(storeWithRemove.get('teacherPinHash', null) === null, 'initProgressFromStore menghapus key lama teacherPinHash bila storeApi.remove tersedia');

  markMateriRead('k3lh', s, store);
  s.jobsheetProgress.js1 = 'done';
  s.troubleshootProgress.ts_01 = 'done';
  resetAllLearningProgress(s, store);
  check(
    s.materiDibaca.length === 0 &&
    Object.keys(s.jobsheetProgress).length === 0 &&
    Object.keys(s.troubleshootProgress).length === 0 &&
    s.unlockedSeen.length === 0 &&
    isViewAllowed('jobsheet', {}, s) === false,
    'resetAllLearningProgress membersihkan Materi, Jobsheet, Trouble Shoot, & status unlock'
  );
}

console.log('------------------------------------------------------------');
console.log(`Semua pengujian progress lolos: ${passed} / ${passed}`);
console.log('🎉 PENGUJIAN PROGRESS & KUNCI FITUR BERHASIL!');
