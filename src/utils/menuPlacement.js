// Penempatan menu konteks yang tidak menimpa objek terpilih maupun kartu peringatan, dan tetap di dalam kanvas.
// Semua koordinat dalam satu ruang yang sama (mis. koordinat layar). Rect = { l, t, r, b }.
export const hit = (a, b) => a.l < b.r && a.r > b.l && a.t < b.b && a.b > b.t;

export function placeMenu(obj, size, bounds, avoid = [], gap = 14, pad = 8) {
  const cx = (obj.l + obj.r) / 2, cy = (obj.t + obj.b) / 2;
  const raw = [
    { x: cx - size.w / 2, y: obj.t - gap - size.h },     // atas (bawaan)
    { x: cx - size.w / 2, y: obj.b + gap },              // bawah
    { x: obj.l - gap - size.w, y: cy - size.h / 2 },     // kiri
    { x: obj.r + gap, y: cy - size.h / 2 }               // kanan
  ];
  const clamp = p => ({
    x: Math.min(Math.max(p.x, bounds.l + pad), Math.max(bounds.l + pad, bounds.r - size.w - pad)),
    y: Math.min(Math.max(p.y, bounds.t + pad), Math.max(bounds.t + pad, bounds.b - size.h - pad))
  });
  const rectOf = p => ({ l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h });

  let best = null;
  let allHitObj = true;
  for (const c of raw) {
    const p = clamp(c), rc = rectOf(p);
    const hitsObj = hit(rc, obj);
    if (!hitsObj) allHitObj = false;
    const score = avoid.filter(a => hit(rc, a)).length * 1000 + (hitsObj ? 500 : 0);   // 0 = tempat yang bersih
    if (score === 0) return p;
    if (!best || score < best.score) best = { p, score, hitsObj };
  }

  // Cadangan: jika keempat posisi (atas, bawah, kiri, kanan) tetap menimpa objek,
  // pakai posisi "docked" di tepi bawah tengah area kanvas (di atas tombol zoom, tidak menimpa objek)
  // dengan jarak minimal 16 px dari bounding box objek.
  const MIN_DIST = 16;
  const centerX = bounds.l + (bounds.r - bounds.l - size.w) / 2;
  let dockX = Math.min(Math.max(centerX, bounds.l + pad), Math.max(bounds.l + pad, bounds.r - size.w - pad));

  // Tentukan jarak aman vertikal dari tepi bawah kanvas (di atas kontrol zoom)
  const bottomObstacle = avoid.filter(a => a.b >= bounds.b - 30).reduce((max, a) => Math.max(max, a.b - a.t + 16), 0);
  const zoomClearance = Math.max(bottomObstacle, 68);
  let dockY = Math.max(bounds.t + pad, bounds.b - pad - size.h - zoomClearance);

  // Periksa apakah posisi docked ini menimpa objek atau berada < 16 px dari objek
  const expandedObj = { l: obj.l - MIN_DIST, t: obj.t - MIN_DIST, r: obj.r + MIN_DIST, b: obj.b + MIN_DIST };
  if (hit(rectOf({ x: dockX, y: dockY }), expandedObj)) {
    // 1. Coba letakkan di atas objek dengan jarak minimal 16 px
    const yAbove = obj.t - MIN_DIST - size.h;
    if (yAbove >= bounds.t + pad && !hit(rectOf({ x: dockX, y: yAbove }), expandedObj)) {
      dockY = yAbove;
    } else {
      // 2. Coba letakkan di bawah objek dengan jarak minimal 16 px
      const yBelow = obj.b + MIN_DIST;
      if (yBelow + size.h <= bounds.b - pad && !hit(rectOf({ x: dockX, y: yBelow }), expandedObj)) {
        dockY = yBelow;
      } else {
        // 3. Jika vertikal terblokir, geser horizontal untuk memberi jarak 16 px dari objek
        const xLeft = obj.l - MIN_DIST - size.w;
        const xRight = obj.r + MIN_DIST;
        if (xLeft >= bounds.l + pad && !hit(rectOf({ x: xLeft, y: dockY }), expandedObj)) {
          dockX = xLeft;
        } else if (xRight + size.w <= bounds.r - pad && !hit(rectOf({ x: xRight, y: dockY }), expandedObj)) {
          dockX = xRight;
        }
      }
    }
  }

  const dockP = clamp({ x: dockX, y: dockY });
  const dockRc = rectOf(dockP);
  const dockHitsObj = hit(dockRc, obj);
  const dockScore = avoid.filter(a => hit(dockRc, a)).length * 1000 + (dockHitsObj ? 500 : 0);

  // Jika keempat posisi menimpa objek ATAU docked tidak menimpa objek sementara kandidat terbaik menimpa objek:
  if (allHitObj || (best.hitsObj && !dockHitsObj) || dockScore < best.score) {
    return dockP;
  }

  return best.p;
}
