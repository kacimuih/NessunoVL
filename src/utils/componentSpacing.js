import { COMPONENT_TYPES } from '../components/SVGAssets.js';

export const MIN_COMPONENT_GAP = 40;
export const PIN_MARGIN = 6;

/**
 * Menghitung koordinat absolut pin dengan memperhitungkan rotasi komponen.
 */
export function getRotatedPinCoords(comp, pin, typeInfo, rot = 0) {
  const cx = typeInfo.width / 2;
  const cy = typeInfo.height / 2;
  const rad = (rot * Math.PI) / 180;
  const rx = Math.cos(rad) * (pin.x - cx) - Math.sin(rad) * (pin.y - cy) + cx;
  const ry = Math.sin(rad) * (pin.x - cx) + Math.cos(rad) * (pin.y - cy) + cy;
  return {
    x: comp.x + rx,
    y: comp.y + ry
  };
}

/**
 * Menghitung kotak batas (bounding box) komponen yang mencakup pin yang menonjol keluar badan,
 * termasuk rotasi (0, 90, 180, 270) ditambah margin pin PIN_MARGIN.
 * @param {Object} comp - Komponen { x, y, type, rotation }
 * @param {Object} [typeInfo] - Definisi tipe komponen (opsional)
 * @returns {{ l: number, t: number, r: number, b: number }}
 */
export function getComponentBounds(comp, typeInfo = null) {
  const info = typeInfo || COMPONENT_TYPES[comp.type] || { width: 80, height: 80, pins: [] };
  const rot = ((comp.rotation || 0) % 360 + 360) % 360;
  const cx = comp.x + info.width / 2;
  const cy = comp.y + info.height / 2;

  let bw = info.width;
  let bh = info.height;
  if (rot === 90 || rot === 270) {
    const tmp = bw;
    bw = bh;
    bh = tmp;
  }

  let l = cx - bw / 2;
  let t = cy - bh / 2;
  let r = cx + bw / 2;
  let b = cy + bh / 2;

  if (Array.isArray(info.pins) && info.pins.length > 0) {
    info.pins.forEach(pin => {
      const pt = getRotatedPinCoords(comp, pin, info, rot);
      if (pt.x - PIN_MARGIN < l) l = pt.x - PIN_MARGIN;
      if (pt.y - PIN_MARGIN < t) t = pt.y - PIN_MARGIN;
      if (pt.x + PIN_MARGIN > r) r = pt.x + PIN_MARGIN;
      if (pt.y + PIN_MARGIN > b) b = pt.y + PIN_MARGIN;
    });
  }

  return { l, t, r, b };
}

/**
 * Memeriksa apakah dua kotak batas saling beririsan setelah masing-masing diperluas setengah gap.
 * Dua kotak yang bersinggungan tepat di gap (tanpa tumpang tindih) tidak dianggap beririsan.
 */
export function boxesOverlapWithGap(b1, b2, gap = MIN_COMPONENT_GAP) {
  const half = gap / 2;
  return (
    b1.l - half < b2.r + half &&
    b1.r + half > b2.l - half &&
    b1.t - half < b2.b + half &&
    b1.b + half > b2.t - half
  );
}

/**
 * Memeriksa apakah komponen candidate memiliki konflik jarak (< gap) terhadap komponen lain dalam daftar others.
 * @param {Object} candidate - Komponen yang diperiksa { id, type, x, y, rotation }
 * @param {Array} others - Daftar komponen lain di kanvas
 * @param {number} [gap=MIN_COMPONENT_GAP] - Jarak minimal
 * @returns {boolean} True jika terdapat konflik jarak
 */
export function hasSpacingConflict(candidate, others, gap = MIN_COMPONENT_GAP) {
  if (!candidate || !Array.isArray(others) || others.length === 0) return false;
  const candBounds = getComponentBounds(candidate);

  for (const other of others) {
    if (other.id && candidate.id && other.id === candidate.id) continue;
    const otherBounds = getComponentBounds(other);
    if (boxesOverlapWithGap(candBounds, otherBounds, gap)) {
      return true;
    }
  }

  return false;
}

/**
 * Mencari posisi bebas terdekat (kelipatan step grid) dengan pencarian spiral konsentris.
 * Memilih posisi valid dengan jarak Euclidean terkecil dari posisi semula.
 * @param {Object} candidate - Komponen kandidat
 * @param {Array} others - Komponen lain
 * @param {number} [gap=MIN_COMPONENT_GAP]
 * @param {number} [step=10]
 * @param {number} [maxRadius=400]
 * @returns {{ x: number, y: number } | null} Posisi bebas terdekat atau null jika penuh
 */
export function findNearestFreePosition(candidate, others, gap = MIN_COMPONENT_GAP, step = 10, maxRadius = 400) {
  if (!hasSpacingConflict(candidate, others, gap)) {
    return { x: candidate.x, y: candidate.y };
  }

  const startX = candidate.x;
  const startY = candidate.y;
  let bestPos = null;
  let bestDist = Infinity;

  // Pencarian spiral dalam ring persegi konsentris berjarak kelipatan `step`
  for (let r = step; r <= maxRadius; r += step) {
    const ringPoints = [];
    for (let d = -r; d <= r; d += step) {
      ringPoints.push({ x: startX + d, y: startY - r }); // Atas
      ringPoints.push({ x: startX + d, y: startY + r }); // Bawah
      if (d !== -r && d !== r) {
        ringPoints.push({ x: startX - r, y: startY + d }); // Kiri
        ringPoints.push({ x: startX + r, y: startY + d }); // Kanan
      }
    }

    for (const pt of ringPoints) {
      const testComp = { ...candidate, x: pt.x, y: pt.y };
      if (!hasSpacingConflict(testComp, others, gap)) {
        const dist = Math.hypot(pt.x - startX, pt.y - startY);
        if (dist < bestDist) {
          bestDist = dist;
          bestPos = { x: pt.x, y: pt.y };
        }
      }
    }

    if (bestPos && bestDist <= r + step) {
      return bestPos;
    }
  }

  return bestPos;
}
