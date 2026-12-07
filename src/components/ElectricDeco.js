// ElectricDeco.js - Virtual Lab IPL
// Shared background decoration component:
// live circuit traces, flowing current, glowing components from WiringSymbols.js
// Supports multiple procedural random layouts per page variant with exact terminal connections.

import { getComponentWiringSVG } from './WiringSymbols.js';

// Exact terminal geometry & outward exit directions mapped directly from drawWiringSymbol in WiringSymbols.js
export const TERMINALS = {
  MCB_1P: {
    in: { p: [30, 10], d: [0, -1] },
    out: { p: [30, 90], d: [0, 1] },
  },
  MCB_3P: {
    in1: { p: [20, 10], d: [0, -1] }, out1: { p: [20, 90], d: [0, 1] },
    in2: { p: [40, 10], d: [0, -1] }, out2: { p: [40, 90], d: [0, 1] },
    in3: { p: [60, 10], d: [0, -1] }, out3: { p: [60, 90], d: [0, 1] },
  },
  Fuse: {
    in: { p: [25, 10], d: [0, -1] },
    out: { p: [25, 70], d: [0, 1] },
  },
  SwitchSingle: {
    in: { p: [30, 10], d: [0, -1] },
    out: { p: [30, 70], d: [0, 1] },
  },
  SwitchDouble: {
    in: { p: [40, 70], d: [0, 1] },
    out1: { p: [25, 10], d: [0, -1] },
    out2: { p: [55, 10], d: [0, -1] },
  },
  Lamp: {
    in: { p: [24, 40], d: [-1, 0] },
    out: { p: [56, 40], d: [1, 0] },
    top: { p: [40, 24], d: [0, -1] },
    bot: { p: [40, 56], d: [0, 1] },
  },
  Socket: {
    in: { p: [25, 26], d: [0, -1] },
    out: { p: [55, 26], d: [0, -1] },
    pe: { p: [40, 65], d: [0, 1] },
  },
};

const COMPONENT_SIZES = {
  MCB_1P: [60, 100],
  MCB_3P: [80, 100],
  Fuse: [50, 80],
  SwitchSingle: [60, 80],
  SwitchDouble: [80, 80],
  Lamp: [80, 80],
  Socket: [80, 80],
};

export function round(n) {
  return Math.round(n * 10) / 10;
}

// Compute absolute coordinate for component terminal anchor
export function anchor(type, x, y, sc, term) {
  const map = TERMINALS[type];
  if (!map || !map[term]) {
    throw new Error(`Invalid terminal lookup: ${type}.${term}`);
  }
  const [lx, ly] = map[term].p;
  return [round(x + lx * sc), round(y + ly * sc)];
}

export function anchorDir(type, term) {
  const map = TERMINALS[type];
  if (!map || !map[term]) {
    throw new Error(`Invalid terminal lookup: ${type}.${term}`);
  }
  return map[term].d;
}

export function termEnd(type, x, y, sc, term) {
  const p = anchor(type, x, y, sc, term);
  const d = anchorDir(type, term);
  let box;
  if (type === 'Fuse') {
    box = [round(x + 7 * sc), y, round(x + 43 * sc), round(y + 80 * sc)];
  } else {
    const [w, h] = COMPONENT_SIZES[type] || [80, 80];
    box = [x, y, round(x + w * sc), round(y + h * sc)];
  }
  return { p, d, box, type, term };
}

export function edgeEnd(x, y) {
  let d = [0, 0];
  if (Math.abs(x - 0) <= 0.5) d = [1, 0];
  else if (Math.abs(x - 1280) <= 0.5) d = [-1, 0];
  else if (Math.abs(y - 0) <= 0.5) d = [0, 1];
  else if (Math.abs(y - 720) <= 0.5) d = [0, -1];
  return { p: [round(x), round(y)], d, isEdge: true };
}

// Strip text labels for clean decorative appearance
const strip = h => h.replace(/<text[^>]*>.*?<\/text>/g, '');

const place = (type, compState, x, y, sc) =>
  `<g class="deco-symbol" transform="translate(${x},${y}) scale(${sc})">${strip(getComponentWiringSVG(type, compState))}</g>`;

// Orthogonal router generating smooth rounded corners with Q control points (identical to SplashScreen)
function route(pts, r = 14) {
  if (!pts || pts.length < 2) return '';
  if (pts.length === 2) {
    return `M ${round(pts[0][0])} ${round(pts[0][1])} L ${round(pts[1][0])} ${round(pts[1][1])}`;
  }

  let d = `M ${round(pts[0][0])} ${round(pts[0][1])}`;

  for (let i = 1; i < pts.length - 1; i++) {
    const pPrev = pts[i - 1];
    const pCurr = pts[i];
    const pNext = pts[i + 1];

    const dxIn = pCurr[0] - pPrev[0];
    const dyIn = pCurr[1] - pPrev[1];
    const lenIn = Math.hypot(dxIn, dyIn);

    const dxOut = pNext[0] - pCurr[0];
    const dyOut = pNext[1] - pCurr[1];
    const lenOut = Math.hypot(dxOut, dyOut);

    if (lenIn < 1e-4 || lenOut < 1e-4) {
      d += ` L ${round(pCurr[0])} ${round(pCurr[1])}`;
      continue;
    }

    const curR = Math.min(r, lenIn / 2, lenOut / 2);
    const startX = pCurr[0] - (dxIn / lenIn) * curR;
    const startY = pCurr[1] - (dyIn / lenIn) * curR;
    const endX = pCurr[0] + (dxOut / lenOut) * curR;
    const endY = pCurr[1] + (dyOut / lenOut) * curR;

    d += ` L ${round(startX)} ${round(startY)} Q ${round(pCurr[0])} ${round(pCurr[1])} ${round(endX)} ${round(endY)}`;
  }

  const pLast = pts[pts.length - 1];
  d += ` L ${round(pLast[0])} ${round(pLast[1])}`;
  return d;
}

function boxesMatch(b1, b2) {
  if (!b1 || !b2) return false;
  return Math.abs(b1[0] - b2[0]) < 1 && Math.abs(b1[1] - b2[1]) < 1 && Math.abs(b1[2] - b2[2]) < 1 && Math.abs(b1[3] - b2[3]) < 1;
}

function segmentIntersectsBox(p1, p2, box) {
  if (!box) return false;
  const [bx1, by1, bx2, by2] = box;
  const sx1 = Math.min(p1[0], p2[0]), sx2 = Math.max(p1[0], p2[0]);
  const sy1 = Math.min(p1[1], p2[1]), sy2 = Math.max(p1[1], p2[1]);

  if (sx2 <= bx1 + 0.5 || sx1 >= bx2 - 0.5 || sy2 <= by1 + 0.5 || sy1 >= by2 - 0.5) {
    return false;
  }

  if (p1[1] === p2[1]) {
    const y = p1[1];
    if (y > by1 + 0.5 && y < by2 - 0.5) {
      const overlap = Math.max(0, Math.min(sx2, bx2) - Math.max(sx1, bx1));
      if (overlap > 1) return true;
    }
  } else if (p1[0] === p2[0]) {
    const x = p1[0];
    if (x > bx1 + 0.5 && x < bx2 - 0.5) {
      const overlap = Math.max(0, Math.min(sy2, by2) - Math.max(sy1, by1));
      if (overlap > 1) return true;
    }
  }
  return false;
}

function segmentOverlapsExisting(p1, p2, existingSegments) {
  const isH = p1[1] === p2[1];
  const sx1 = Math.min(p1[0], p2[0]), sx2 = Math.max(p1[0], p2[0]);
  const sy1 = Math.min(p1[1], p2[1]), sy2 = Math.max(p1[1], p2[1]);

  for (const seg of existingSegments) {
    const isEH = seg[0][1] === seg[1][1];
    if (isH && isEH) {
      const dist = Math.abs(p1[1] - seg[0][1]);
      if (dist < 7.9) {
        const esx1 = Math.min(seg[0][0], seg[1][0]), esx2 = Math.max(seg[0][0], seg[1][0]);
        const overlap = Math.max(0, Math.min(sx2, esx2) - Math.max(sx1, esx1));
        if (overlap > 4) return true;
      }
    } else if (!isH && !isEH) {
      const dist = Math.abs(p1[0] - seg[0][0]);
      if (dist < 7.9) {
        const esy1 = Math.min(seg[0][1], seg[1][1]), esy2 = Math.max(seg[0][1], seg[1][1]);
        const overlap = Math.max(0, Math.min(sy2, esy2) - Math.max(sy1, esy1));
        if (overlap > 4) return true;
      }
    }
  }
  return false;
}

function simplify(pts) {
  if (pts.length <= 2) return pts.map(p => [round(p[0]), round(p[1])]);
  const cleaned = pts.map(p => [round(p[0]), round(p[1])]);
  const res = [cleaned[0]];

  for (let i = 1; i < cleaned.length - 1; i++) {
    const pPrev = res[res.length - 1];
    const pCurr = cleaned[i];
    const pNext = cleaned[i + 1];

    const dx1 = pCurr[0] - pPrev[0], dy1 = pCurr[1] - pPrev[1];
    const dx2 = pNext[0] - pCurr[0], dy2 = pNext[1] - pCurr[1];

    if (Math.hypot(dx1, dy1) < 0.1) continue;
    if (Math.hypot(dx2, dy2) < 0.1) continue;

    // Colinear same direction: merge
    if ((dx1 === 0 && dx2 === 0 && Math.sign(dy1) === Math.sign(dy2)) ||
        (dy1 === 0 && dy2 === 0 && Math.sign(dx1) === Math.sign(dx2))) {
      continue;
    }
    res.push(pCurr);
  }
  res.push(cleaned[cleaned.length - 1]);
  return res;
}

function validateCandidate(pts, dA, dB, boxes, boxA, boxB, existingSegments) {
  if (pts.length < 2) return { ok: false, reason: 'too few points' };

  // Rule 0: Must be purely orthogonal
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    if (Math.abs(dx) > 0.05 && Math.abs(dy) > 0.05) {
      return { ok: false, reason: `seg ${i} is diagonal: dx=${dx}, dy=${dy}` };
    }
  }

  // Rule 2: exit direction at A
  if (dA && (dA[0] !== 0 || dA[1] !== 0)) {
    const vA = [Math.sign(pts[1][0] - pts[0][0]), Math.sign(pts[1][1] - pts[0][1])];
    if (vA[0] !== dA[0] || vA[1] !== dA[1]) {
      return { ok: false, reason: `start dir [${vA}] != dA [${dA}]` };
    }
  }

  // Rule 2: entry direction at B
  if (dB && (dB[0] !== 0 || dB[1] !== 0)) {
    const lastIdx = pts.length - 1;
    const vB = [Math.sign(pts[lastIdx][0] - pts[lastIdx - 1][0]), Math.sign(pts[lastIdx][1] - pts[lastIdx - 1][1])];
    if (vB[0] !== -dB[0] || vB[1] !== -dB[1]) {
      return { ok: false, reason: `end dir [${vB}] != -dB [${[-dB[0], -dB[1]]}]` };
    }
  }

  // Rule 3: U-turns
  for (let i = 0; i < pts.length - 1; i++) {
    const dx1 = pts[i + 1][0] - pts[i][0];
    const dy1 = pts[i + 1][1] - pts[i][1];

    if (i < pts.length - 2) {
      const dx2 = pts[i + 2][0] - pts[i + 1][0];
      const dy2 = pts[i + 2][1] - pts[i + 1][1];
      if ((dx1 !== 0 && dx2 !== 0 && Math.sign(dx1) === -Math.sign(dx2)) ||
          (dy1 !== 0 && dy2 !== 0 && Math.sign(dy1) === -Math.sign(dy2))) {
        return { ok: false, reason: `colinear 180 reversal at seg ${i}` };
      }
    }

    if (i < pts.length - 3) {
      const dx3 = pts[i + 3][0] - pts[i + 2][0];
      const dy3 = pts[i + 3][1] - pts[i + 2][1];
      if (dx1 !== 0 && dx3 !== 0 && Math.sign(dx1) === -Math.sign(dx3)) {
        return { ok: false, reason: `U-turn H at seg ${i} and seg ${i+2}` };
      }
      if (dy1 !== 0 && dy3 !== 0 && Math.sign(dy1) === -Math.sign(dy3)) {
        return { ok: false, reason: `U-turn V at seg ${i} and seg ${i+2}` };
      }
    }
  }

  // Rule 6: Segment length >= 28
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    if (len < 27.9) {
      return { ok: false, reason: `seg ${i} length ${len.toFixed(1)} < 28` };
    }
  }

  // Rule 4: Box intersections
  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i], p2 = pts[i + 1];
    for (const box of boxes) {
      if (i === 0 && boxesMatch(box, boxA)) continue;
      if (i === pts.length - 2 && boxesMatch(box, boxB)) continue;
      if (segmentIntersectsBox(p1, p2, box)) {
        return { ok: false, reason: `seg ${i} intersects component box [${box}]` };
      }
    }
  }

  // Rule 5: Parallel overlaps
  for (let i = 0; i < pts.length - 1; i++) {
    if (segmentOverlapsExisting(pts[i], pts[i + 1], existingSegments)) {
      return { ok: false, reason: `seg ${i} overlaps existing wire` };
    }
  }

  return { ok: true };
}

export function connect(A, B, opts = {}, context = {}) {
  const pA = A.p;
  const dA = A.d || [0, 0];
  const pB = B.p;
  const dB = B.d || [0, 0];

  const boxes = context.boxes || [];
  const boxA = A.box || null;
  const boxB = B.box || null;
  const existing = context.existingSegments || [];

  const candidates = [];

  // If explicit via waypoints are provided
  if (opts.via && opts.via.length > 0) {
    candidates.push([pA, ...opts.via, pB]);
  }

  // If lane is provided
  if (opts.lane !== undefined) {
    const lane = opts.lane;
    const axis = opts.laneAxis || (dA[1] !== 0 ? 'y' : 'x');
    if (axis === 'y') {
      candidates.push([pA, [pA[0], lane], [pB[0], lane], pB]);
    } else {
      candidates.push([pA, [lane, pA[1]], [lane, pB[1]], pB]);
    }
  }

  // Direct straight line
  if (pA[0] === pB[0] || pA[1] === pB[1]) {
    candidates.push([pA, pB]);
  }

  // L-shapes
  candidates.push([pA, [pA[0], B.p[1]], pB]);
  candidates.push([pA, [pB[0], A.p[1]], pB]);

  // Z-shapes via midpoints
  const midX = round((pA[0] + pB[0]) / 2);
  const midY = round((pA[1] + pB[1]) / 2);
  candidates.push([pA, [midX, pA[1]], [midX, pB[1]], pB]);
  candidates.push([pA, [pA[0], midY], [pB[0], midY], pB]);

  let lastReason = '';
  for (const cand of candidates) {
    const simp = simplify(cand);
    const val = validateCandidate(simp, dA, dB, boxes, boxA, boxB, existing);
    if (val.ok) {
      for (let i = 0; i < simp.length - 1; i++) {
        existing.push([simp[i], simp[i + 1]]);
      }
      return simp;
    }
    lastReason = val.reason;
  }

  const err = new Error(`[ElectricDeco Router] Could not connect ${JSON.stringify(pA)} -> ${JSON.stringify(pB)}: ${lastReason}`);
  throw err;
}

export function validateLayout(layout) {
  const violations = [];
  const anchors = layout.anchors || [];
  const boxes = layout.boxes || [];
  const existingSegments = [];

  const isEdge = pt => (
    Math.abs(pt[0] - 0) <= 0.5 ||
    Math.abs(pt[0] - 1280) <= 0.5 ||
    Math.abs(pt[1] - 0) <= 0.5 ||
    Math.abs(pt[1] - 720) <= 0.5
  );

  const getEdgeInDir = pt => {
    if (Math.abs(pt[0] - 0) <= 0.5) return [1, 0];
    if (Math.abs(pt[0] - 1280) <= 0.5) return [-1, 0];
    if (Math.abs(pt[1] - 0) <= 0.5) return [0, 1];
    if (Math.abs(pt[1] - 720) <= 0.5) return [0, -1];
    return [0, 0];
  };

  layout.wires.forEach((wire, wireIdx) => {
    const pts = simplify(wire.pts);
    if (pts.length < 2) {
      violations.push({ wireIdx, rule: 1, msg: 'wire has fewer than 2 points' });
      return;
    }

    // Rule 1: Endpoints match anchor or edge
    const pStart = pts[0];
    const pEnd = pts[pts.length - 1];

    const matchStart = anchors.find(a => {
      const p = a.p || a;
      return Math.hypot(p[0] - pStart[0], p[1] - pStart[1]) <= 0.5;
    });
    const startIsEdge = isEdge(pStart);
    if (!matchStart && !startIsEdge) {
      violations.push({ wireIdx, rule: 1, msg: `wire start ${JSON.stringify(pStart)} is disconnected` });
    }

    const matchEnd = anchors.find(a => {
      const p = a.p || a;
      return Math.hypot(p[0] - pEnd[0], p[1] - pEnd[1]) <= 0.5;
    });
    const endIsEdge = isEdge(pEnd);
    if (!matchEnd && !endIsEdge) {
      violations.push({ wireIdx, rule: 1, msg: `wire end ${JSON.stringify(pEnd)} is disconnected` });
    }

    // Rule 2: Exit & Entry directions
    if (matchStart) {
      const v = [Math.sign(pts[1][0] - pts[0][0]), Math.sign(pts[1][1] - pts[0][1])];
      if (v[0] !== matchStart.d[0] || v[1] !== matchStart.d[1]) {
        violations.push({ wireIdx, rule: 2, msg: `start dir [${v}] != anchorDir [${matchStart.d}]` });
      }
    } else if (startIsEdge) {
      const exp = getEdgeInDir(pStart);
      const v = [Math.sign(pts[1][0] - pts[0][0]), Math.sign(pts[1][1] - pts[0][1])];
      if (v[0] !== exp[0] || v[1] !== exp[1]) {
        violations.push({ wireIdx, rule: 2, msg: `start edge dir [${v}] != exp [${exp}]` });
      }
    }

    if (matchEnd) {
      const last = pts.length - 1;
      const v = [Math.sign(pts[last][0] - pts[last - 1][0]), Math.sign(pts[last][1] - pts[last - 1][1])];
      if (v[0] !== -matchEnd.d[0] || v[1] !== -matchEnd.d[1]) {
        violations.push({ wireIdx, rule: 2, msg: `end dir [${v}] != -anchorDir [${[-matchEnd.d[0], -matchEnd.d[1]]}]` });
      }
    } else if (endIsEdge) {
      const exp = getEdgeInDir(pEnd);
      const last = pts.length - 1;
      const v = [Math.sign(pts[last][0] - pts[last - 1][0]), Math.sign(pts[last][1] - pts[last - 1][1])];
      if (v[0] !== -exp[0] || v[1] !== -exp[1]) {
        violations.push({ wireIdx, rule: 2, msg: `end edge dir [${v}] != exp [${[-exp[0], -exp[1]]}]` });
      }
    }

    // Rule 3: U-turns
    for (let i = 0; i < pts.length - 1; i++) {
      const dx1 = pts[i + 1][0] - pts[i][0];
      const dy1 = pts[i + 1][1] - pts[i][1];

      if (i < pts.length - 2) {
        const dx2 = pts[i + 2][0] - pts[i + 1][0];
        const dy2 = pts[i + 2][1] - pts[i + 1][1];
        if ((dx1 !== 0 && dx2 !== 0 && Math.sign(dx1) === -Math.sign(dx2)) ||
            (dy1 !== 0 && dy2 !== 0 && Math.sign(dy1) === -Math.sign(dy2))) {
          violations.push({ wireIdx, rule: 3, msg: `colinear reversal at seg ${i}` });
        }
      }

      if (i < pts.length - 3) {
        const dx3 = pts[i + 3][0] - pts[i + 2][0];
        const dy3 = pts[i + 3][1] - pts[i + 2][1];
        if (dx1 !== 0 && dx3 !== 0 && Math.sign(dx1) === -Math.sign(dx3)) {
          violations.push({ wireIdx, rule: 3, msg: `U-turn H at seg ${i} and seg ${i+2}` });
        }
        if (dy1 !== 0 && dy3 !== 0 && Math.sign(dy1) === -Math.sign(dy3)) {
          violations.push({ wireIdx, rule: 3, msg: `U-turn V at seg ${i} and seg ${i+2}` });
        }
      }
    }

    // Rule 6: Segment length >= 28
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      if (len < 27.9) {
        violations.push({ wireIdx, rule: 6, msg: `seg ${i} length ${len.toFixed(1)} < 28` });
      }
    }

    // Rule 4: Box penetration
    const boxStart = matchStart ? matchStart.box : null;
    const boxEnd = matchEnd ? matchEnd.box : null;
    for (let i = 0; i < pts.length - 1; i++) {
      const p1 = pts[i], p2 = pts[i + 1];
      for (const box of boxes) {
        if (i === 0 && boxesMatch(box, boxStart)) continue;
        if (i === pts.length - 2 && boxesMatch(box, boxEnd)) continue;
        if (segmentIntersectsBox(p1, p2, box)) {
          violations.push({ wireIdx, rule: 4, msg: `seg ${i} penetrates box [${box}]` });
        }
      }
    }

    // Rule 5: Parallel overlaps
    for (let i = 0; i < pts.length - 1; i++) {
      if (segmentOverlapsExisting(pts[i], pts[i + 1], existingSegments)) {
        violations.push({ wireIdx, rule: 5, msg: `seg ${i} parallel overlaps existing wire` });
      }
      existingSegments.push([pts[i], pts[i + 1]]);
    }
  });

  return violations;
}

// 4 Distinct Spark Presets for layout variability
const SPARK_PRESETS = [
  [
    { left: '3.5%', top: '28%' },
    { left: '2%', top: '55%', blue: true },
    { left: '4.2%', top: '72%' },
    { left: '2.8%', top: '42%' },
    { right: '3.5%', top: '25%', blue: true },
    { right: '2%', top: '48%' },
    { right: '4.2%', top: '68%' },
    { right: '3%', top: '80%', blue: true },
  ],
  [
    { left: '2.5%', top: '22%' },
    { left: '4.5%', top: '46%', blue: true },
    { left: '2%', top: '65%' },
    { left: '3.8%', top: '82%' },
    { right: '2.5%', top: '32%', blue: true },
    { right: '4%', top: '52%' },
    { right: '2.2%', top: '64%' },
    { right: '3.6%', top: '76%', blue: true },
  ],
  [
    { left: '4%', top: '25%' },
    { left: '2.2%', top: '38%', blue: true },
    { left: '3.6%', top: '60%' },
    { left: '2%', top: '78%' },
    { right: '3.2%', top: '22%', blue: true },
    { right: '2%', top: '42%' },
    { right: '4.5%', top: '58%' },
    { right: '2.6%', top: '84%', blue: true },
  ],
  [
    { left: '3%', top: '32%' },
    { left: '4.2%', top: '50%', blue: true },
    { left: '2.2%', top: '68%' },
    { left: '3.5%', top: '84%' },
    { right: '4%', top: '28%', blue: true },
    { right: '2.4%', top: '46%' },
    { right: '3.5%', top: '62%' },
    { right: '2%', top: '75%', blue: true },
  ],
];

// Layout repository: 4 clean, robust layouts per variant (20 total)
const LAYOUTS = {
  home: [
    // 1. Classic Dual: MCB + Fuse on left, Switch + Lamp on right
    function home_classic() {
      const mcb = [115, 410, 1.15];
      const fuse = [120.8, 555, 1.15];
      const sw = [1105, 440, 1.15];
      const lamp = [1148, 335, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tFuseIn, tFuseOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tFuseIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 375], [tMcbIn.p[0], 375]] }, ctx), flow: true },
        { pts: connect(tMcbOut, tFuseIn, {}, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(320, 720), { via: [[tFuseOut.p[0], 675], [320, 675]] }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 660), tSwOut, {}, ctx), flow: true },
        { pts: connect(tSwIn, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'home-1: Classic Dual',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('Fuse', { blown: false }, ...fuse),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 2. Left Circuit Loop (mirror of Right Circuit Loop: MCB, switch, lamp on the left)
    function home_left_loop() {
      const mcb = [35, 330, 1.15];
      const sw = [35, 450, 1.15];
      const lamp = [80, 540, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 200), tMcbIn, { lane: 25, laneAxis: 'x' }, ctx), flow: true },
        { pts: connect(tMcbOut, tSwIn, {}, ctx), flow: true },
        { pts: connect(tSwOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(260, 720), { via: [[200, tLampOut.p[1]], [200, 700], [260, 700]] }, ctx), flow: 'n' },
      ];

      return {
        name: 'home-2: Left Circuit Loop',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 3. Dual Branch Lamps
    function home_dual_branch() {
      const mcb = [115, 420, 1.15];
      const swD = [1105, 450, 1.15];
      const lamp1 = [1055, 335, 1.15];
      const lamp2 = [1165, 335, 1.15];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchDouble', ...swD, 'in');
      const tSwOut1 = termEnd('SwitchDouble', ...swD, 'out1');
      const tSwOut2 = termEnd('SwitchDouble', ...swD, 'out2');
      const tL1Bot = termEnd('Lamp', ...lamp1, 'bot');
      const tL1Out = termEnd('Lamp', ...lamp1, 'out');
      const tL2Bot = termEnd('Lamp', ...lamp2, 'bot');
      const tL2In = termEnd('Lamp', ...lamp2, 'in');
      const tL2Out = termEnd('Lamp', ...lamp2, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut1, tSwOut2, tL1Bot, tL1Out, tL2Bot, tL2In, tL2Out];
      const boxes = [tMcbIn.box, tSwIn.box, tL1Bot.box, tL2Bot.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 385], [tMcbIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(280, 720), { lane: 675, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 670), tSwIn, {}, ctx), flow: true },
        { pts: connect(tSwOut1, tL1Bot, { lane: 430, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(tSwOut2, tL2Bot, { lane: 430, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(tL1Out, tL2In, {}, ctx), flow: 'n' },
        { pts: connect(tL2Out, edgeEnd(1280, tL2Out.p[1]), {}, ctx), flow: 'n' },
      ];

      return {
        name: 'home-3: Dual Branch Lamps',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchDouble', { on1: true, on2: true }, ...swD),
          place('Lamp', { on: true }, ...lamp1),
          place('Lamp', { on: true }, ...lamp2),
        ],
        glow: { cx: lamp2[0] + 40 * lamp2[2], cy: lamp2[1] + 40 * lamp2[2], r: 75 }
      };
    },

    // 4. Right Circuit Loop
    function home_right_loop() {
      const fuse = [35, 440, 1.15];
      const mcb = [1105, 330, 1.15];
      const sw = [1105, 450, 1.15];
      const lamp = [1148, 540, 1.25];

      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tFuseIn, tFuseOut, tMcbIn, tMcbOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tFuseIn.box, tMcbIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tFuseIn, {}, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(0, 680), { lane: 680, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 60), tMcbIn, { lane: 1255, laneAxis: 'x' }, ctx), flow: true },
        { pts: connect(tMcbOut, tSwIn, {}, ctx), flow: true },
        { pts: connect(tSwOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'home-4: Right Circuit Loop',
        wires,
        anchors,
        boxes,
        components: [
          place('Fuse', { blown: false }, ...fuse),
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    }
  ],

  theory: [
    // 1. 3P MCB Main Distribution + Socket & Lamp
    function theory_3p_classic() {
      const mcb3 = [95, 410, 1.15];
      const skt = [1080, 450, 1.15];
      const lamp = [1148, 335, 1.25];

      const tIn1 = termEnd('MCB_3P', ...mcb3, 'in1');
      const tIn2 = termEnd('MCB_3P', ...mcb3, 'in2');
      const tIn3 = termEnd('MCB_3P', ...mcb3, 'in3');
      const tOut1 = termEnd('MCB_3P', ...mcb3, 'out1');
      const tOut2 = termEnd('MCB_3P', ...mcb3, 'out2');
      const tOut3 = termEnd('MCB_3P', ...mcb3, 'out3');

      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tIn1, tIn2, tIn3, tOut1, tOut2, tOut3, tSktIn, tSktOut, tSktPe, tLampIn, tLampOut];
      const boxes = [tIn1.box, tSktIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 50), tIn1, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 75), tIn2, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 100), tIn3, {}, ctx), flow: 'n' },
        { pts: connect(tOut1, edgeEnd(160, 720), { via: [[tOut1.p[0], 640], [160, 640]] }, ctx), flow: true },
        { pts: connect(tOut2, edgeEnd(200, 720), { via: [[tOut2.p[0], 660], [200, 660]] }, ctx), flow: true },
        { pts: connect(tOut3, edgeEnd(240, 720), { via: [[tOut3.p[0], 680], [240, 680]] }, ctx), flow: 'n' },

        { pts: connect(edgeEnd(1280, 60), tSktIn, { via: [[1235, 60], [1235, 440], [tSktIn.p[0], 440]] }, ctx), flow: true },
        { pts: connect(tSktOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
      ];

      return {
        name: 'theory-1: 3-Phase Main Distribution',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_3P', { on: true }, ...mcb3),
          place('Socket', {}, ...skt),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 2. 3P Split Feeder
    function theory_3p_split() {
      const mcb3 = [95, 420, 1.15];
      const skt = [1080, 450, 1.15];
      const lamp = [1148, 335, 1.25];

      const tIn1 = termEnd('MCB_3P', ...mcb3, 'in1');
      const tIn2 = termEnd('MCB_3P', ...mcb3, 'in2');
      const tIn3 = termEnd('MCB_3P', ...mcb3, 'in3');
      const tOut1 = termEnd('MCB_3P', ...mcb3, 'out1');
      const tOut2 = termEnd('MCB_3P', ...mcb3, 'out2');
      const tOut3 = termEnd('MCB_3P', ...mcb3, 'out3');

      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tIn1, tIn2, tIn3, tOut1, tOut2, tOut3, tSktIn, tSktOut, tSktPe, tLampIn, tLampOut];
      const boxes = [tIn1.box, tSktIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tIn1, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 80), tIn2, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 100), tIn3, {}, ctx), flow: 'n' },
        { pts: connect(tOut1, edgeEnd(280, 720), { via: [[tOut1.p[0], 650], [280, 650]] }, ctx), flow: true },
        { pts: connect(tOut2, edgeEnd(310, 720), { via: [[tOut2.p[0], 670], [310, 670]] }, ctx), flow: true },
        { pts: connect(tOut3, edgeEnd(340, 720), { via: [[tOut3.p[0], 690], [340, 690]] }, ctx), flow: 'n' },

        { pts: connect(edgeEnd(1280, 60), tSktIn, { via: [[1235, 60], [1235, 440], [tSktIn.p[0], 440]] }, ctx), flow: true },
        { pts: connect(tSktOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
      ];

      return {
        name: 'theory-2: 3-Phase Split Feed',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_3P', { on: true }, ...mcb3),
          place('Socket', {}, ...skt),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 80 }
      };
    },

    // 3. 3P Sub-Distribution to Single Phase Fuse
    function theory_sub_fuse() {
      const mcb3 = [95, 390, 1.15];
      const fuse = [89.25, 535, 1.15];
      const lamp = [1148, 335, 1.25];

      const tIn1 = termEnd('MCB_3P', ...mcb3, 'in1');
      const tIn2 = termEnd('MCB_3P', ...mcb3, 'in2');
      const tIn3 = termEnd('MCB_3P', ...mcb3, 'in3');
      const tOut1 = termEnd('MCB_3P', ...mcb3, 'out1');
      const tOut2 = termEnd('MCB_3P', ...mcb3, 'out2');
      const tOut3 = termEnd('MCB_3P', ...mcb3, 'out3');

      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tLampBot = termEnd('Lamp', ...lamp, 'bot');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tIn1, tIn2, tIn3, tOut1, tOut2, tOut3, tFuseIn, tFuseOut, tLampBot, tLampOut];
      const boxes = [tIn1.box, tFuseIn.box, tLampBot.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 50), tIn1, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 75), tIn2, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 100), tIn3, {}, ctx), flow: 'n' },
        { pts: connect(tOut1, tFuseIn, {}, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(240, 720), { via: [[tFuseOut.p[0], 640], [240, 640]] }, ctx), flow: true },
        { pts: connect(tOut2, edgeEnd(310, 720), { via: [[tOut2.p[0], 660], [310, 660]] }, ctx), flow: true },
        { pts: connect(tOut3, edgeEnd(340, 720), { via: [[tOut3.p[0], 680], [340, 680]] }, ctx), flow: 'n' },

        { pts: connect(edgeEnd(tLampBot.p[0], 720), tLampBot, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1250, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'theory-3: 3P to Single Phase Fuse',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_3P', { on: true }, ...mcb3),
          place('Fuse', { blown: false }, ...fuse),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 90 }
      };
    },

    // 4. Grounded Measurement Station
    function theory_measurement() {
      const mcb = [115, 420, 1.15];
      const skt = [1080, 450, 1.15];
      const lamp = [1148, 335, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tSktIn, tSktOut, tSktPe, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tSktIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 385], [tMcbIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(280, 720), { lane: 675, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 60), tSktIn, { via: [[1235, 60], [1235, 440], [tSktIn.p[0], 440]] }, ctx), flow: true },
        { pts: connect(tSktOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
      ];

      return {
        name: 'theory-4: Grounded Measurement Station',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('Socket', {}, ...skt),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 80 }
      };
    }
  ],

  practice: [
    // 1. Socket on left, Double Switch + Lamp on right
    function practice_double_switch() {
      const skt = [112, 430, 1.2];
      const swD = [1105, 450, 1.15];
      const lamp = [1148, 335, 1.25];

      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tSwIn = termEnd('SwitchDouble', ...swD, 'in');
      const tSwOut1 = termEnd('SwitchDouble', ...swD, 'out1');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tSktIn, tSktOut, tSktPe, tSwIn, tSwOut1, tLampIn, tLampOut];
      const boxes = [tSktIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tSktIn, { via: [[55, 60], [55, 385], [tSktIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tSktOut, edgeEnd(tSktOut.p[0], 0), {}, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },

        { pts: connect(edgeEnd(1280, 670), tSwIn, {}, ctx), flow: true },
        { pts: connect(tSwOut1, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1250, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'practice-1: Double Switch & Socket',
        wires,
        anchors,
        boxes,
        components: [
          place('Socket', {}, ...skt),
          place('SwitchDouble', { on1: true, on2: true }, ...swD),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 2. MCB + Single Switch + Lamp
    function practice_mcb_switch() {
      const mcb = [115, 420, 1.15];
      const sw = [1105, 420, 1.15];
      const lamp = [1148, 525, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 385], [tMcbIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(280, 720), { lane: 680, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 60), tSwIn, { lane: 1250, laneAxis: 'x' }, ctx), flow: true },
        { pts: connect(tSwOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1250, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'practice-2: MCB & Switch Series',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 3. Parallel Lamps Controlled by Switch
    function practice_parallel_lamps() {
      const skt = [112, 430, 1.2];
      const sw = [1105, 460, 1.15];
      const lamp1 = [1055, 335, 1.15];
      const lamp2 = [1165, 335, 1.15];

      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tL1Bot = termEnd('Lamp', ...lamp1, 'bot');
      const tL1Out = termEnd('Lamp', ...lamp1, 'out');
      const tL2Bot = termEnd('Lamp', ...lamp2, 'bot');
      const tL2In = termEnd('Lamp', ...lamp2, 'in');
      const tL2Out = termEnd('Lamp', ...lamp2, 'out');

      const anchors = [tSktIn, tSktOut, tSktPe, tSwIn, tSwOut, tL1Bot, tL1Out, tL2Bot, tL2In, tL2Out];
      const boxes = [tSktIn.box, tSwIn.box, tL1Bot.box, tL2Bot.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tSktIn, { via: [[55, 60], [55, 385], [tSktIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tSktOut, edgeEnd(tSktOut.p[0], 0), {}, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
        { pts: connect(edgeEnd(1280, 670), tSwOut, {}, ctx), flow: true },
        { pts: connect(tSwIn, tL1Bot, { lane: 430, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(tL1Out, tL2In, {}, ctx), flow: true },
        { pts: connect(tL2Out, edgeEnd(1280, tL2Out.p[1]), {}, ctx), flow: 'n' },
      ];

      return {
        name: 'practice-3: Parallel Lamps',
        wires,
        anchors,
        boxes,
        components: [
          place('Socket', {}, ...skt),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp1),
          place('Lamp', { on: true }, ...lamp2),
        ],
        glow: { cx: lamp2[0] + 40 * lamp2[2], cy: lamp2[1] + 40 * lamp2[2], r: 75 }
      };
    },

    // 4. Socket & Switch Station
    function practice_station() {
      const sw = [115, 420, 1.15];
      const skt = [1080, 450, 1.15];
      const lamp = [1148, 335, 1.25];

      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tSwIn, tSwOut, tSktIn, tSktOut, tSktPe, tLampIn, tLampOut];
      const boxes = [tSwIn.box, tSktIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tSwIn, { via: [[55, 60], [55, 385], [tSwIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tSwOut, edgeEnd(280, 720), { lane: 680, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 60), tSktIn, { via: [[1235, 60], [1235, 440], [tSktIn.p[0], 440]] }, ctx), flow: true },
        { pts: connect(tSktOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
      ];

      return {
        name: 'practice-4: Station Combo',
        wires,
        anchors,
        boxes,
        components: [
          place('SwitchSingle', { on: true }, ...sw),
          place('Socket', {}, ...skt),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 80 }
      };
    }
  ],

  trouble: [
    // 1. Classic Blown Fuse Left (arc zap, flow stops at fuse, lamp unlit)
    function trouble_blown_fuse() {
      const mcb = [115, 410, 1.15];
      const fuse = [120.8, 555, 1.15];
      const sw = [1105, 440, 1.15];
      const lamp = [1148, 335, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tFuseIn, tFuseOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tFuseIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 375], [tMcbIn.p[0], 375]] }, ctx), flow: true },
        { pts: connect(tMcbOut, tFuseIn, {}, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(320, 720), { via: [[tFuseOut.p[0], 675], [320, 675]] }, ctx), flow: false },
        { pts: connect(edgeEnd(1280, 660), tSwOut, {}, ctx), flow: false },
        { pts: connect(tSwIn, tLampIn, {}, ctx), flow: false },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1255, laneAxis: 'x' }, ctx), flow: false },
      ];

      return {
        name: 'trouble-1: Blown Fuse Left',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('Fuse', { blown: true }, ...fuse),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: false }, ...lamp),
          `<path class="deco-arc" d="M ${tFuseIn.p[0] - 10} ${tFuseIn.p[1] + 25} L ${tFuseIn.p[0] + 6} ${tFuseIn.p[1] + 32} L ${tFuseIn.p[0] - 4} ${tFuseIn.p[1] + 42} L ${tFuseIn.p[0] + 12} ${tFuseIn.p[1] + 38}" />`
        ],
        glow: null
      };
    },

    // 2. Tripped MCB Left (arc zap at trip, current stops, lamp unlit)
    function trouble_tripped_mcb() {
      const mcb = [115, 430, 1.15];
      const sw = [1105, 420, 1.15];
      const lamp = [1148, 525, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 660), tMcbOut, {}, ctx), flow: true },
        { pts: connect(tMcbIn, edgeEnd(1280, 50), { via: [[tMcbIn.p[0], 50]] }, ctx), flow: false },
        { pts: connect(edgeEnd(1280, 360), tSwIn, {}, ctx), flow: false },
        { pts: connect(tSwOut, tLampIn, {}, ctx), flow: false },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: false },
      ];

      return {
        name: 'trouble-2: Tripped MCB Left',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: false }, ...mcb),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: false }, ...lamp),
          `<path class="deco-arc" d="M ${tMcbIn.p[0] - 8} ${tMcbIn.p[1] + 30} L ${tMcbIn.p[0] + 8} ${tMcbIn.p[1] + 38} L ${tMcbIn.p[0] - 2} ${tMcbIn.p[1] + 48} L ${tMcbIn.p[0] + 10} ${tMcbIn.p[1] + 44}" />`
        ],
        glow: null
      };
    },

    // 3. Right Fuse Blown Before Lamp
    function trouble_right_fuse() {
      const mcb = [115, 410, 1.15];
      const fuse = [1105, 440, 1.15];
      const lamp = [1148, 335, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tFuseIn, tFuseOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tFuseIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 375], [tMcbIn.p[0], 375]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(280, 720), { lane: 675, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 660), tFuseOut, {}, ctx), flow: true },
        { pts: connect(tFuseIn, tLampIn, {}, ctx), flow: false },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1255, laneAxis: 'x' }, ctx), flow: false },
      ];

      return {
        name: 'trouble-3: Right Fuse Blown',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('Fuse', { blown: true }, ...fuse),
          place('Lamp', { on: false }, ...lamp),
          `<path class="deco-arc" d="M ${tFuseIn.p[0] - 8} ${tFuseIn.p[1] + 24} L ${tFuseIn.p[0] + 8} ${tFuseIn.p[1] + 32} L ${tFuseIn.p[0] - 2} ${tFuseIn.p[1] + 42} L ${tFuseIn.p[0] + 12} ${tFuseIn.p[1] + 38}" />`
        ],
        glow: null
      };
    },

    // 4. 3P Fault with Dead Lamp
    function trouble_3p_fault() {
      const mcb3 = [95, 390, 1.15];
      const fuse = [89.25, 535, 1.15];
      const lamp = [1148, 335, 1.25];

      const tIn1 = termEnd('MCB_3P', ...mcb3, 'in1');
      const tIn2 = termEnd('MCB_3P', ...mcb3, 'in2');
      const tIn3 = termEnd('MCB_3P', ...mcb3, 'in3');
      const tOut1 = termEnd('MCB_3P', ...mcb3, 'out1');
      const tOut2 = termEnd('MCB_3P', ...mcb3, 'out2');
      const tOut3 = termEnd('MCB_3P', ...mcb3, 'out3');

      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tLampBot = termEnd('Lamp', ...lamp, 'bot');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tIn1, tIn2, tIn3, tOut1, tOut2, tOut3, tFuseIn, tFuseOut, tLampBot, tLampOut];
      const boxes = [tIn1.box, tFuseIn.box, tLampBot.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 50), tIn1, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 75), tIn2, {}, ctx), flow: true },
        { pts: connect(edgeEnd(0, 100), tIn3, {}, ctx), flow: 'n' },
        { pts: connect(tOut1, tFuseIn, {}, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(240, 720), { via: [[tFuseOut.p[0], 640], [240, 640]] }, ctx), flow: false },
        { pts: connect(tOut2, edgeEnd(310, 720), { via: [[tOut2.p[0], 660], [310, 660]] }, ctx), flow: false },
        { pts: connect(tOut3, edgeEnd(340, 720), { via: [[tOut3.p[0], 680], [340, 680]] }, ctx), flow: false },

        { pts: connect(edgeEnd(tLampBot.p[0], 720), tLampBot, {}, ctx), flow: false },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1250, laneAxis: 'x' }, ctx), flow: false },
      ];

      return {
        name: 'trouble-4: 3-Phase Fault Branch',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_3P', { on: true }, ...mcb3),
          place('Fuse', { blown: true }, ...fuse),
          place('Lamp', { on: false }, ...lamp),
          `<path class="deco-arc" d="M ${tFuseIn.p[0] - 8} ${tFuseIn.p[1] + 24} L ${tFuseIn.p[0] + 8} ${tFuseIn.p[1] + 32} L ${tFuseIn.p[0] - 2} ${tFuseIn.p[1] + 42} L ${tFuseIn.p[0] + 12} ${tFuseIn.p[1] + 38}" />`
        ],
        glow: null
      };
    }
  ],

  settings: [
    // 1. Safe Isolator & Switch
    function settings_isolator() {
      const mcb = [115, 410, 1.15];
      const sw = [1105, 440, 1.15];
      const lamp = [1148, 335, 1.25];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tMcbIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 375], [tMcbIn.p[0], 375]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(300, 720), { lane: 680, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 660), tSwOut, {}, ctx), flow: true },
        { pts: connect(tSwIn, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 60), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'settings-1: Safe Isolator & Switch',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 2. Dual Lighting Branch Control
    function settings_dual_branch() {
      const mcb = [115, 420, 1.15];
      const swD = [1105, 450, 1.15];
      const lamp1 = [1055, 335, 1.15];
      const lamp2 = [1165, 335, 1.15];

      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tSwIn = termEnd('SwitchDouble', ...swD, 'in');
      const tSwOut1 = termEnd('SwitchDouble', ...swD, 'out1');
      const tSwOut2 = termEnd('SwitchDouble', ...swD, 'out2');
      const tL1Bot = termEnd('Lamp', ...lamp1, 'bot');
      const tL1Out = termEnd('Lamp', ...lamp1, 'out');
      const tL2Bot = termEnd('Lamp', ...lamp2, 'bot');
      const tL2In = termEnd('Lamp', ...lamp2, 'in');
      const tL2Out = termEnd('Lamp', ...lamp2, 'out');

      const anchors = [tMcbIn, tMcbOut, tSwIn, tSwOut1, tSwOut2, tL1Bot, tL1Out, tL2Bot, tL2In, tL2Out];
      const boxes = [tMcbIn.box, tSwIn.box, tL1Bot.box, tL2Bot.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tMcbIn, { via: [[55, 60], [55, 385], [tMcbIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tMcbOut, edgeEnd(280, 720), { lane: 675, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 670), tSwIn, {}, ctx), flow: true },
        { pts: connect(tSwOut1, tL1Bot, { lane: 430, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(tSwOut2, tL2Bot, { lane: 430, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(tL1Out, tL2In, {}, ctx), flow: 'n' },
        { pts: connect(tL2Out, edgeEnd(1280, tL2Out.p[1]), {}, ctx), flow: 'n' },
      ];

      return {
        name: 'settings-2: Dual Branch Control',
        wires,
        anchors,
        boxes,
        components: [
          place('MCB_1P', { on: true }, ...mcb),
          place('SwitchDouble', { on1: true, on2: true }, ...swD),
          place('Lamp', { on: true }, ...lamp1),
          place('Lamp', { on: true }, ...lamp2),
        ],
        glow: { cx: lamp2[0] + 40 * lamp2[2], cy: lamp2[1] + 40 * lamp2[2], r: 75 }
      };
    },

    // 3. Service Socket & Utility Lamp
    function settings_service_socket() {
      const skt = [112, 430, 1.2];
      const mcb = [1105, 420, 1.15];
      const lamp = [1148, 525, 1.25];

      const tSktIn = termEnd('Socket', ...skt, 'in');
      const tSktOut = termEnd('Socket', ...skt, 'out');
      const tSktPe = termEnd('Socket', ...skt, 'pe');
      const tMcbIn = termEnd('MCB_1P', ...mcb, 'in');
      const tMcbOut = termEnd('MCB_1P', ...mcb, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tSktIn, tSktOut, tSktPe, tMcbIn, tMcbOut, tLampIn, tLampOut];
      const boxes = [tSktIn.box, tMcbIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tSktIn, { via: [[55, 60], [55, 385], [tSktIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tSktOut, edgeEnd(tSktOut.p[0], 0), {}, ctx), flow: 'n' },
        { pts: connect(tSktPe, edgeEnd(tSktPe.p[0], 720), {}, ctx), flow: false },
        { pts: connect(edgeEnd(1280, 60), tMcbIn, { lane: 1235, laneAxis: 'x' }, ctx), flow: true },
        { pts: connect(tMcbOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1255, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'settings-3: Service Socket & Lamp',
        wires,
        anchors,
        boxes,
        components: [
          place('Socket', {}, ...skt),
          place('MCB_1P', { on: true }, ...mcb),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    },

    // 4. Power Loop with Fuse
    function settings_power_loop() {
      const fuse = [116, 440, 1.2];
      const sw = [1105, 410, 1.15];
      const lamp = [1148, 525, 1.25];

      const tFuseIn = termEnd('Fuse', ...fuse, 'in');
      const tFuseOut = termEnd('Fuse', ...fuse, 'out');
      const tSwIn = termEnd('SwitchSingle', ...sw, 'in');
      const tSwOut = termEnd('SwitchSingle', ...sw, 'out');
      const tLampIn = termEnd('Lamp', ...lamp, 'in');
      const tLampOut = termEnd('Lamp', ...lamp, 'out');

      const anchors = [tFuseIn, tFuseOut, tSwIn, tSwOut, tLampIn, tLampOut];
      const boxes = [tFuseIn.box, tSwIn.box, tLampIn.box];
      const ctx = { boxes, existingSegments: [] };

      const wires = [
        { pts: connect(edgeEnd(0, 60), tFuseIn, { via: [[55, 60], [55, 385], [tFuseIn.p[0], 385]] }, ctx), flow: true },
        { pts: connect(tFuseOut, edgeEnd(280, 720), { lane: 680, laneAxis: 'y' }, ctx), flow: true },
        { pts: connect(edgeEnd(1280, 60), tSwIn, { lane: 1250, laneAxis: 'x' }, ctx), flow: true },
        { pts: connect(tSwOut, tLampIn, {}, ctx), flow: true },
        { pts: connect(tLampOut, edgeEnd(1280, 680), { lane: 1250, laneAxis: 'x' }, ctx), flow: 'n' },
      ];

      return {
        name: 'settings-4: Fuse Power Loop',
        wires,
        anchors,
        boxes,
        components: [
          place('Fuse', { blown: false }, ...fuse),
          place('SwitchSingle', { on: true }, ...sw),
          place('Lamp', { on: true }, ...lamp),
        ],
        glow: { cx: lamp[0] + 40 * lamp[2], cy: lamp[1] + 40 * lamp[2], r: 85 }
      };
    }
  ]
};

// Module cache for non-repeating consecutive layout selection
const lastLayoutMap = {};

function pickLayoutIndex(variant, totalCount) {
  if (totalCount <= 1) return 0;
  let lastIdx = lastLayoutMap[variant];
  if (lastIdx === undefined) {
    try {
      if (typeof sessionStorage !== 'undefined') {
        const stored = sessionStorage.getItem(`deco_last_${variant}`);
        if (stored !== null) {
          lastIdx = parseInt(stored, 10);
        }
      }
    } catch {
      // sessionStorage unavailable
    }
  }

  let idx;
  let attempts = 0;
  do {
    idx = Math.floor(Math.random() * totalCount);
    attempts++;
  } while (attempts < 15 && idx === lastIdx);

  lastLayoutMap[variant] = idx;
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(`deco_last_${variant}`, String(idx));
    }
  } catch {
    // ignore
  }

  return idx;
}

// Pause animation loops when tab is hidden
if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__decoVisibilityBound) {
  window.__decoVisibilityBound = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.documentElement.classList.add('deco-paused');
    } else {
      document.documentElement.classList.remove('deco-paused');
    }
  });
}

/**
 * Creates decorative electrical background matching SplashScreen aesthetic.
 * @param {string} variant - 'home' | 'theory' | 'practice' | 'trouble' | 'settings'
 * @returns {string} HTML markup for decorative background
 */
export function createElectricDeco(variant = 'home') {
  const layoutsForVariant = LAYOUTS[variant] || LAYOUTS.home;
  const layoutIdx = pickLayoutIndex(variant, layoutsForVariant.length);
  const uid = Math.random().toString(36).slice(2, 7);
  const layout = layoutsForVariant[layoutIdx]();

  // Validate wire connectivity in development
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.DEV) {
    const violations = validateLayout(layout);
    if (violations.length > 0) {
      console.warn(`[ElectricDeco] ${layout.name} has ${violations.length} violations:`, violations);
    }
  }

  const gradId = `deco-lg-${variant}-${layoutIdx}-${uid}`;

  // Wires & flow paths (PE grounding wires rendered statically in var(--accent-ground) matching canvas/WiringSymbols)
  const peAnchors = (layout.anchors || []).filter(a => a && a.type === 'Socket' && a.term === 'pe');
  const wiresHtml = layout.wires.map((wire, idx) => {
    const d = route(wire.pts, 14);
    const delay = idx % 2 === 1 ? ' style="animation-delay: -0.6s;"' : '';
    const startPt = wire.pts && wire.pts[0];
    const isPeWire = wire.flow === false && startPt && peAnchors.some(a =>
      Math.hypot(a.p[0] - startPt[0], a.p[1] - startPt[1]) <= 0.5
    );
    const traceAttr = isPeWire ? ' data-wire-role="pe" style="stroke: var(--accent-ground, #22c55e);"' : '';
    const trace = `<path class="deco-trace" d="${d}"${traceAttr}/>`;
    let flow = '';
    if (wire.flow === true) {
      flow = `<path class="deco-flow" d="${d}"${delay}/>`;
    } else if (wire.flow === 'n') {
      flow = `<path class="deco-flow n" d="${d}"${delay}/>`;
    }
    return trace + (flow ? '\n          ' + flow : '');
  }).join('\n          ');

  // Terminal connection points
  const nodesHtml = layout.anchors.map(a => {
    const pt = a.p || a;
    return `<circle class="deco-node" cx="${pt[0]}" cy="${pt[1]}" r="3.5"/>`;
  }).join('\n          ');

  // Active lamp glow
  const glowHtml = layout.glow
    ? `<circle class="deco-glow" cx="${layout.glow.cx}" cy="${layout.glow.cy}" r="${layout.glow.r}" fill="url(#${gradId})"/>`
    : '';

  // Floating sparks preset for this layout
  const sparkPreset = SPARK_PRESETS[layoutIdx % SPARK_PRESETS.length];
  const sparksHtml = sparkPreset.map((sp, i) => {
    const blueClass = sp.blue ? ' deco-spark--blue' : '';
    const pos = sp.left !== undefined ? `left:${sp.left};` : `right:${sp.right};`;
    const delay = (i * 0.45).toFixed(2);
    return `<span class="deco-spark deco-spark--${i + 1}${blueClass}" style="${pos} top:${sp.top}; animation-delay:${delay}s;"></span>`;
  }).join('\n        ');

  return `
    <div class="page-deco" data-deco="${variant}" data-layout="${layoutIdx}" aria-hidden="true">
      <!-- 40px radial-masked grid matching .splash-grid -->
      <div class="deco-grid"></div>

      <!-- Live Electrical Artwork (routed along margins & designated safe slots) -->
      <svg class="deco-art" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" focusable="false" aria-hidden="true">
        <defs>
          ${layout.glow ? `
          <radialGradient id="${gradId}">
            <stop offset="0" stop-color="#fde047" stop-opacity=".55"/>
            <stop offset="1" stop-color="#fde047" stop-opacity="0"/>
          </radialGradient>
          ` : ''}
        </defs>
        <g class="deco-wires">
          <g class="deco-hide-compact">
            ${wiresHtml}
            ${nodesHtml}
            ${glowHtml}
            ${layout.components.join('\n            ')}
          </g>
        </g>
      </svg>

      <!-- Floating Electric Sparks in Side Margins -->
      <div class="deco-sparks" aria-hidden="true">
        ${sparksHtml}
      </div>
    </div>
  `;
}

// Export layouts for automated testing
export const __LAYOUTS_FOR_TEST = LAYOUTS;
