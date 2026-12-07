// Pengelolaan Progres Belajar Bertahap & Kunci Fitur - Virtual Lab IPL
// Catatan: Penyimpanan memakai localStorage sebagai kontrol pedagogis (bukan keamanan server).

import { STAGES, ALWAYS_OPEN_VIEWS, JOBSHEET_SEQUENTIAL, MATERI_MODULE_IDS } from '../data/stages.js';
import { jobsheetData } from '../data/jobsheetData.js';
import { TROUBLESHOOT_SCENARIOS } from '../data/troubleshootData.js';

export const TEACHER_PIN = '99999';

const JOBSHEET_IDS = jobsheetData.map(j => j.id);
const TROUBLESHOOT_IDS = TROUBLESHOOT_SCENARIOS.map(t => t.id);
const LOCKABLE_ITEM_IDS = [...STAGES.map(st => st.id), ...JOBSHEET_IDS];

let _boundState = null;
let _boundStore = null;

/**
 * Mengikat referensi state global dan store agar helper dapat dipanggil tanpa argumen tambahan.
 */
export function bindProgressContext(appState, storeApi) {
  _boundState = appState || null;
  _boundStore = storeApi || null;
}

function getState(overrideState) {
  return overrideState || _boundState || {};
}

function getStore(overrideStore) {
  return overrideStore || _boundStore || null;
}

function sanitizeStringArray(val, allowedList = null) {
  if (!Array.isArray(val)) return [];
  const seen = new Set();
  const out = [];
  for (const item of val) {
    if (typeof item !== 'string' || !item) continue;
    if (allowedList && !allowedList.includes(item)) continue;
    if (!seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function sanitizeProgressMap(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return {};
  const clean = {};
  for (const [k, v] of Object.entries(val)) {
    if (typeof k === 'string' && v === 'done') {
      clean[k] = 'done';
    }
  }
  return clean;
}

/**
 * Memuat & memigrasi progres dari store secara aman terhadap data rusak atau murid lama.
 */
export function initProgressFromStore(s = getState(), storeApi = getStore()) {
  if (!storeApi) return s;

  s.jobsheetProgress = sanitizeProgressMap(storeApi.getJSON('jobsheetProgress', {}));
  s.troubleshootProgress = sanitizeProgressMap(storeApi.getJSON('troubleshootProgress', {}));
  s.materiDibaca = sanitizeStringArray(storeApi.getJSON('materiDibaca', []), MATERI_MODULE_IDS);
  const rawUnlocked = storeApi.get('unlockedSeen', null);
  s.unlockedSeen = sanitizeStringArray(storeApi.getJSON('unlockedSeen', []), STAGES.map(st => st.id));
  s.lockedSeen = sanitizeStringArray(storeApi.getJSON('lockedSeen', []), LOCKABLE_ITEM_IDS);
  s.unlockAnimDone = sanitizeStringArray(storeApi.getJSON('unlockAnimDone', []), LOCKABLE_ITEM_IDS);
  s.unlockAll = storeApi.get('unlockAll', 'false') === 'true';

  if (typeof storeApi.remove === 'function') {
    storeApi.remove('teacherPinHash');
  }

  // Migrasi murid lama: bila sudah punya progres Jobsheet selesai tapi materiDibaca masih kosong,
  // anggap ke-4 modul materi sudah dibaca agar tahap yang sudah dicapai langsung terbuka.
  const doneJsCount = getCompletedJobsheetCount(s);
  if (doneJsCount > 0 && s.materiDibaca.length === 0) {
    s.materiDibaca = [...MATERI_MODULE_IDS];
    storeApi.set('materiDibaca', JSON.stringify(s.materiDibaca));
  }

  // Untuk murid lama yang belum punya key unlockedSeen, tandai tahap yang sudah terbuka agar tidak membanjiri toast saat boot
  if (rawUnlocked === null && (doneJsCount > 0 || s.materiDibaca.length > 0)) {
    const preUnlocked = STAGES
      .filter(st => st.requires.length > 0 && getStageStatus(st.id, { ...s, unlockAll: false }).unlocked)
      .map(st => st.id);
    if (preUnlocked.length > 0) {
      s.unlockedSeen = sanitizeStringArray([...s.unlockedSeen, ...preUnlocked], STAGES.map(st => st.id));
      storeApi.set('unlockedSeen', JSON.stringify(s.unlockedSeen));
    }
  }

  return s;
}

export function getMateriReadCount(s = getState()) {
  return sanitizeStringArray(s.materiDibaca, MATERI_MODULE_IDS).length;
}

export function getCompletedJobsheetCount(s = getState()) {
  const map = sanitizeProgressMap(s.jobsheetProgress);
  return JOBSHEET_IDS.filter(id => map[id] === 'done').length;
}

export function getCompletedTroubleshootCount(s = getState()) {
  const map = sanitizeProgressMap(s.troubleshootProgress);
  return TROUBLESHOOT_IDS.filter(id => map[id] === 'done').length;
}

/**
 * Mengevaluasi status keterbukaan sebuah tahap berdasarkan konfigurasi STAGES.
 * @param {string} stageId
 * @param {Object} [overrideState]
 * @returns {{ unlocked: boolean, missing: Array<{type: string, have: number, need: number}>, byTeacher: boolean }}
 */
export function getStageStatus(stageId, overrideState) {
  const s = getState(overrideState);
  const stage = STAGES.find(st => st.id === stageId);
  if (!stage) {
    return { unlocked: true, missing: [], byTeacher: false };
  }

  const missing = [];
  const materiHave = getMateriReadCount(s);
  const jobsheetHave = getCompletedJobsheetCount(s);

  for (const req of stage.requires || []) {
    if (req.type === 'materiDibaca') {
      if (materiHave < req.min) {
        missing.push({ type: 'materiDibaca', have: materiHave, need: req.min });
      }
    } else if (req.type === 'jobsheetSelesai') {
      if (jobsheetHave < req.min) {
        missing.push({ type: 'jobsheetSelesai', have: jobsheetHave, need: req.min });
      }
    }
  }

  const unlockedNaturally = missing.length === 0;
  const teacherOpen = Boolean(s.unlockAll);
  return {
    unlocked: teacherOpen || unlockedNaturally,
    missing,
    byTeacher: teacherOpen && !unlockedNaturally
  };
}

/**
 * Mengecek apakah sebuah Jobsheet tertentu sudah boleh dibuka (butuh tahap jobsheet + berurutan bila aktif).
 * @param {string} jobsheetId
 * @param {Object} [overrideState]
 * @returns {boolean}
 */
export function isJobsheetUnlocked(jobsheetId, overrideState) {
  const s = getState(overrideState);
  const stageStatus = getStageStatus('jobsheet', s);
  if (!stageStatus.unlocked) return false;
  if (s.unlockAll || !JOBSHEET_SEQUENTIAL) return true;

  const idx = JOBSHEET_IDS.indexOf(jobsheetId);
  if (idx < 0) return false;
  if (idx === 0) return true;

  const prevId = JOBSHEET_IDS[idx - 1];
  const map = sanitizeProgressMap(s.jobsheetProgress);
  return map[prevId] === 'done';
}

/**
 * Mengecek apakah view (dan extras opsional seperti jobsheetId) diizinkan untuk diakses saat ini.
 * @param {string} view
 * @param {Object} [extras]
 * @param {Object} [overrideState]
 * @returns {boolean}
 */
export function isViewAllowed(view, extras = {}, overrideState) {
  if (ALWAYS_OPEN_VIEWS.includes(view)) {
    return true;
  }

  const s = getState(overrideState);
  if (s.unlockAll) {
    return true;
  }

  const stage = STAGES.find(st => Array.isArray(st.view) && st.view.includes(view));
  if (!stage) {
    return false;
  }

  if (!getStageStatus(stage.id, s).unlocked) {
    return false;
  }

  if (view === 'jobsheet' && extras && extras.jobsheetId) {
    return isJobsheetUnlocked(extras.jobsheetId, s);
  }

  return true;
}

/**
 * Menghasilkan keterangan syarat singkat untuk kartu terkunci atau dialog guard.
 * @param {string} stageId
 * @param {Object} [overrideState]
 * @returns {string}
 */
export function getStageRequirementText(stageId, overrideState) {
  const s = getState(overrideState);
  const stage = STAGES.find(st => st.id === stageId);
  if (!stage) return '';
  const status = getStageStatus(stageId, s);
  if (status.unlocked) return '';

  const parts = status.missing.map(m => {
    if (m.type === 'materiDibaca') {
      return `Baca ${m.need} modul materi (${m.have}/${m.need})`;
    }
    if (m.type === 'jobsheetSelesai') {
      return `Selesaikan ${m.need} Jobsheet (${m.have}/${m.need})`;
    }
    return '';
  }).filter(Boolean);

  return parts.join(' & ');
}

/**
 * Menghasilkan pesan penolakan navigasi lengkap saat fitur masih terkunci.
 * @param {string} view
 * @param {Object} [extras]
 * @param {Object} [overrideState]
 * @returns {string}
 */
export function getLockMessage(view, extras = {}, overrideState) {
  const s = getState(overrideState);
  const stage = STAGES.find(st => Array.isArray(st.view) && st.view.includes(view));
  if (!stage) {
    return 'Halaman belum dapat dibuka.';
  }

  const status = getStageStatus(stage.id, s);
  if (!status.unlocked && status.missing.length > 0) {
    const reqTexts = status.missing.map(m => {
      if (m.type === 'materiDibaca') {
        return `Baca ${m.need} modul materi untuk membuka ${stage.label}. Saat ini ${m.have}/${m.need}.`;
      }
      if (m.type === 'jobsheetSelesai') {
        return `Selesaikan ${m.need} Jobsheet untuk membuka ${stage.label}. Saat ini ${m.have}/${m.need}.`;
      }
      return `Penuhi syarat untuk membuka ${stage.label}.`;
    });
    return reqTexts.join(' ');
  }

  if (view === 'jobsheet' && extras && extras.jobsheetId && !isJobsheetUnlocked(extras.jobsheetId, s)) {
    const idx = JOBSHEET_IDS.indexOf(extras.jobsheetId);
    if (idx > 0) {
      return `Selesaikan Jobsheet ${idx} dulu untuk membuka Jobsheet ${idx + 1}.`;
    }
    return 'Jobsheet belum dapat dibuka.';
  }

  return `${stage.label} masih terkunci.`;
}

/**
 * Mengumpulkan tahap yang baru saja memenuhi syarat dan belum pernah diumumkan.
 * @returns {Array<{id: string, label: string}>}
 */
export function collectNewlyUnlockedStages(overrideState, overrideStore) {
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);
  if (s.unlockAll) return [];

  s.unlockedSeen = sanitizeStringArray(s.unlockedSeen, STAGES.map(st => st.id));
  const newlyUnlocked = [];

  for (const stage of STAGES) {
    if (!stage.requires || stage.requires.length === 0) continue;
    const status = getStageStatus(stage.id, { ...s, unlockAll: false });
    if (status.unlocked && !s.unlockedSeen.includes(stage.id)) {
      s.unlockedSeen.push(stage.id);
      newlyUnlocked.push({ id: stage.id, label: stage.label });
    }
  }

  if (newlyUnlocked.length > 0 && storeApi) {
    storeApi.set('unlockedSeen', JSON.stringify(s.unlockedSeen));
  }

  return newlyUnlocked;
}

/**
 * Memeriksa dan menampilkan notifikasi satu kali untuk setiap tahap yang baru terbuka.
 */
export function checkAndNotifyNewUnlocks(notifyFn, overrideState, overrideStore) {
  const newly = collectNewlyUnlockedStages(overrideState, overrideStore);
  if (typeof notifyFn === 'function') {
    newly.forEach(st => notifyFn(`Fitur ${st.label} terbuka!`));
  }
  return newly;
}

/**
 * Mencatat tahap/Jobsheet pernah tampil terkunci sebagai syarat animasi buka satu kali.
 */
export function markLockedSeen(id, overrideState, overrideStore) {
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);
  if (s.unlockAll || !LOCKABLE_ITEM_IDS.includes(id)) return false;

  s.lockedSeen = sanitizeStringArray(s.lockedSeen, LOCKABLE_ITEM_IDS);
  if (s.lockedSeen.includes(id)) return false;

  s.lockedSeen.push(id);
  if (storeApi) {
    storeApi.set('lockedSeen', JSON.stringify(s.lockedSeen));
  }
  return true;
}

/**
 * Memeriksa apakah animasi pembukaan kartu harus diputar (terbuka alami, pernah tampil terkunci, belum dianimasikan).
 */
export function shouldPlayUnlockAnim(id, isUnlocked, overrideState) {
  if (!isUnlocked) return false;
  const s = getState(overrideState);
  if (s.unlockAll || !LOCKABLE_ITEM_IDS.includes(id)) return false;

  const lockedList = sanitizeStringArray(s.lockedSeen, LOCKABLE_ITEM_IDS);
  const doneList = sanitizeStringArray(s.unlockAnimDone, LOCKABLE_ITEM_IDS);
  return lockedList.includes(id) && !doneList.includes(id);
}

/**
 * Menandai animasi pembukaan untuk id tertentu sudah selesai diputar agar tidak berulang saat reload.
 */
export function markUnlockAnimDone(id, overrideState, overrideStore) {
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);
  if (!LOCKABLE_ITEM_IDS.includes(id)) return false;

  s.unlockAnimDone = sanitizeStringArray(s.unlockAnimDone, LOCKABLE_ITEM_IDS);
  if (s.unlockAnimDone.includes(id)) return false;

  s.unlockAnimDone.push(id);
  if (storeApi) {
    storeApi.set('unlockAnimDone', JSON.stringify(s.unlockAnimDone));
  }
  return true;
}

/**
 * Mencatat modul Materi sebagai sudah dibaca dan memeriksa pembukaan tahap baru.
 */
export function markMateriRead(moduleId, overrideState, overrideStore) {
  if (!MATERI_MODULE_IDS.includes(moduleId)) {
    return { added: false, newlyUnlocked: [] };
  }
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);

  s.materiDibaca = sanitizeStringArray(s.materiDibaca, MATERI_MODULE_IDS);
  if (s.materiDibaca.includes(moduleId)) {
    return { added: false, newlyUnlocked: [] };
  }

  s.materiDibaca.push(moduleId);
  if (storeApi) {
    storeApi.set('materiDibaca', JSON.stringify(s.materiDibaca));
  }
  const newlyUnlocked = collectNewlyUnlockedStages(s, storeApi);
  return { added: true, newlyUnlocked };
}

/**
 * Mengembalikan ringkasan progres belajar keseluruhan (4 tahap & metrik detail).
 */
export function getOverallProgress(overrideState) {
  const s = getState(overrideState);
  const stageSummaries = STAGES.map(st => {
    const status = getStageStatus(st.id, s);
    return {
      id: st.id,
      label: st.label,
      unlocked: status.unlocked,
      byTeacher: status.byTeacher
    };
  });
  const unlockedCount = stageSummaries.filter(st => st.unlocked).length;
  const materiReadCount = getMateriReadCount(s);
  const materiTotalCount = MATERI_MODULE_IDS.length;
  const jobsheetDoneCount = getCompletedJobsheetCount(s);
  const jobsheetTotalCount = JOBSHEET_IDS.length;
  const troubleshootDoneCount = getCompletedTroubleshootCount(s);
  const troubleshootTotalCount = TROUBLESHOOT_IDS.length;

  return {
    stages: stageSummaries,
    unlockedCount,
    totalCount: STAGES.length,
    materiReadCount,
    materiTotalCount,
    jobsheetDoneCount,
    jobsheetTotalCount,
    troubleshootDoneCount,
    troubleshootTotalCount,
    unlockAll: Boolean(s.unlockAll)
  };
}

/**
 * Mereset seluruh progres belajar (Materi, Jobsheet, Trouble Shoot, & notifikasi tahap).
 */
export function resetAllLearningProgress(overrideState, overrideStore) {
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);

  s.jobsheetProgress = {};
  s.troubleshootProgress = {};
  s.jobsheetValidation = {};
  s.materiDibaca = [];
  s.unlockedSeen = [];
  s.lockedSeen = [];
  s.unlockAnimDone = [];

  if (storeApi) {
    storeApi.set('jobsheetProgress', JSON.stringify({}));
    storeApi.set('troubleshootProgress', JSON.stringify({}));
    storeApi.set('materiDibaca', JSON.stringify([]));
    storeApi.set('unlockedSeen', JSON.stringify([]));
    storeApi.set('lockedSeen', JSON.stringify([]));
    storeApi.set('unlockAnimDone', JSON.stringify([]));
  }
  return s;
}

/**
 * Memverifikasi PIN guru tetap untuk mengaktifkan Mode Guru.
 * @param {string} pin
 * @param {Object} [_overrideState] - parameter opsional dipertahankan untuk kompatibilitas pemanggil
 */
export function verifyTeacherPin(pin, _overrideState) {
  void _overrideState;
  return String(pin ?? '').trim() === TEACHER_PIN;
}

/**
 * Mengaktifkan / menonaktifkan Mode Guru (buka semua fitur).
 */
export function setTeacherUnlockAll(enabled, overrideState, overrideStore) {
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);
  s.unlockAll = Boolean(enabled);
  if (storeApi) {
    storeApi.set('unlockAll', s.unlockAll ? 'true' : 'false');
  }
  return s.unlockAll;
}
