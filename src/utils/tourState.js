// Tour State Management - Virtual Lab IPL
// Mengelola status apakah pengguna sudah pernah melihat tur tertentu dengan dukungan versi

export const TOUR_VERSIONS = {
  home: 3,
  materi: 3,
  jobsheet: 2,
  troubleshoot: 2
};

const KEY_PREFIX = 'vlab_tour_v';
const KEY_PATTERN = /^vlab_tour_v\d+_/;

/**
 * Mengambil nomor versi aktif untuk sebuah tur (default: 1)
 * @param {string} id - ID tur
 * @returns {number}
 */
export function getTourVersion(id) {
  return TOUR_VERSIONS[id] || 1;
}

/**
 * Menghasilkan kunci localStorage untuk tur pada versi tertentu.
 * Versi 1 tetap memakai format `vlab_tour_v1_<id>`, versi N>1 memakai `vlab_tour_v<N>_<id>`.
 * @param {string} id - ID tur
 * @param {number} [version] - Versi opsional
 * @returns {string}
 */
export function getTourKey(id, version = getTourVersion(id)) {
  return `${KEY_PREFIX}${version}_${id}`;
}

/**
 * Memeriksa apakah pengguna sudah pernah menyelesaikan tur versi terbaru dengan id tertentu
 * @param {string} id - ID tur, misal 'welcome', 'home', 'materi', 'jobsheet', 'canvas_free', 'troubleshoot', 'component_detail'
 * @returns {boolean}
 */
export function hasSeen(id) {
  try {
    return localStorage.getItem(getTourKey(id)) === 'true';
  } catch {
    return false;
  }
}

/**
 * Menandai tur versi terbaru dengan id tertentu sudah selesai dilihat
 * @param {string} id - ID tur
 */
export function markSeen(id) {
  try {
    localStorage.setItem(getTourKey(id), 'true');
  } catch {
    // Abaikan jika localStorage diblokir oleh browser
  }
}

/**
 * Mereset status satu tur untuk seluruh versinya (versi lama maupun versi terbaru)
 * @param {string} id - ID tur
 */
export function resetTour(id) {
  try {
    const escaped = String(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`^vlab_tour_v\\d+_${escaped}$`);
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && regex.test(k)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    // Abaikan
  }
}

/**
 * Menghapus semua status tur yang tersimpan di seluruh versi (reset total)
 */
export function resetAllTours() {
  try {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && KEY_PATTERN.test(k)) {
        keysToRemove.push(k);
      }
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
  } catch {
    // Abaikan
  }
}

export const resetAll = resetAllTours;
