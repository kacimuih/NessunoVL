// Pengelolaan Progres Belajar Bertahap & Kunci Fitur - Virtual Lab IPL
// Catatan: Penyimpanan memakai localStorage sebagai kontrol pedagogis (bukan keamanan server).

import { STAGES, ALWAYS_OPEN_VIEWS, JOBSHEET_SEQUENTIAL, MATERI_MODULE_IDS } from '../data/stages.js';
import { jobsheetData } from '../data/jobsheetData.js';
import { TROUBLESHOOT_SCENARIOS } from '../data/troubleshootData.js';

const PIN_SALT = 'vlab-ipl-guru:';
export const MIN_TEACHER_PIN_LENGTH = 6;
const WEAK_PINS = new Set([
  '000000', '111111', '222222', '333333', '444444', '555555',
  '666666', '777777', '888888', '999999',
  '123456', '654321', '012345', '543210', '234567', '765432',
  '123123', '112233', '121212', '1234567', '12345678', '00000000',
  '2026', '2025', '2024', '202600', '002026', '202620',
  'guru', 'guruku', 'guru123', 'password', 'password1', 'admin123', 'qwerty', 'qwerty123', 'abcdef'
]);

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

// Implementasi SHA-256 sinkron murni JS agar berjalan di browser HTTP maupun Node tanpa crypto.subtle
const K256 = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
]);

function rotr(x, n) {
  return (x >>> n) | (x << (32 - n));
}

function sha256Hex(str) {
  const bytes = new TextEncoder().encode(str);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }

    h0 = (h0 + a) >>> 0; h1 = (h1 + b) >>> 0; h2 = (h2 + c) >>> 0; h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0; h5 = (h5 + f) >>> 0; h6 = (h6 + g) >>> 0; h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7]
    .map(n => n.toString(16).padStart(8, '0'))
    .join('');
}

/**
 * Menghitung hash aman (non-plaintext) untuk PIN Mode Guru.
 * @param {string} pin
 * @returns {string}
 */
export function hashPin(pin) {
  return sha256Hex(PIN_SALT + String(pin ?? '').trim());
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

  const savedPinHash = storeApi.get('teacherPinHash', '');
  s.teacherPinHash = (typeof savedPinHash === 'string' && /^[0-9a-f]{64}$/i.test(savedPinHash))
    ? savedPinHash
    : '';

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
 * Memeriksa apakah PIN guru sudah pernah dibuat dan tersimpan sebagai hash SHA-256.
 */
export function hasTeacherPin(overrideState) {
  const s = getState(overrideState);
  return typeof s.teacherPinHash === 'string' && /^[0-9a-f]{64}$/i.test(s.teacherPinHash);
}

/**
 * Memvalidasi PIN guru baru (minimal 6 karakter dan bukan PIN lemah/mudah ditebak).
 * @param {string} pin
 * @returns {{ valid: boolean, reason: string }}
 */
export function validateNewTeacherPin(pin) {
  const clean = String(pin ?? '').trim();
  if (clean.length < MIN_TEACHER_PIN_LENGTH) {
    return {
      valid: false,
      reason: `PIN minimal terdiri dari ${MIN_TEACHER_PIN_LENGTH} karakter.`
    };
  }
  const lower = clean.toLowerCase();
  if (
    WEAK_PINS.has(lower) ||
    /^(.)\1+$/u.test(clean) ||
    '0123456789'.includes(clean) ||
    '9876543210'.includes(clean)
  ) {
    return {
      valid: false,
      reason: 'PIN terlalu mudah ditebak (hindari 000000, 123456, 2026, guru, password, atau angka berurutan).'
    };
  }
  return { valid: true, reason: '' };
}

/**
 * Memverifikasi PIN guru dengan membandingkan hash (tanpa plaintext).
 */
export function verifyTeacherPin(pin, overrideState) {
  const s = getState(overrideState);
  if (!hasTeacherPin(s)) return false;
  const clean = String(pin ?? '').trim();
  if (!clean) return false;
  return hashPin(clean) === s.teacherPinHash;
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

/**
 * Mengganti atau membuat PIN guru dan menyimpan hanya hash-nya.
 */
export function setTeacherPin(newPin, overrideState, overrideStore) {
  const clean = String(newPin ?? '').trim();
  const check = validateNewTeacherPin(clean);
  if (!check.valid) return false;
  const s = getState(overrideState);
  const storeApi = getStore(overrideStore);
  const hashed = hashPin(clean);
  s.teacherPinHash = hashed;
  if (storeApi) {
    storeApi.set('teacherPinHash', hashed);
  }
  return true;
}
