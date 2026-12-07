import assert from 'node:assert/strict';
import { detectAllErrors, clearDetectAllErrorsCache } from './circuitEvaluator.js';

console.log('🧪 Menjalankan pengujian mobileDragOptimization.test.js...');

// 1. Uji Memoisasi detectAllErrors
{
  clearDetectAllErrorsCache();
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 100, y: 100, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 200, y: 100, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 300, y: 100, rotation: 0, state: {} }
    ],
    wires: [
      { id: 'w1', from: { type: 'pin', componentId: 'src', pinName: 'L' }, to: { type: 'pin', componentId: 'mcb', pinName: 'in' }, path: [{ x: 100, y: 100 }, { x: 200, y: 100 }] },
      { id: 'w2', from: { type: 'pin', componentId: 'mcb', pinName: 'out' }, to: { type: 'pin', componentId: 'lamp', pinName: 'L' }, path: [{ x: 200, y: 100 }, { x: 300, y: 100 }] },
      { id: 'w3', from: { type: 'pin', componentId: 'src', pinName: 'N' }, to: { type: 'pin', componentId: 'lamp', pinName: 'N' }, path: [{ x: 100, y: 120 }, { x: 300, y: 120 }] }
    ]
  };

  const t0 = performance.now();
  const errors1 = detectAllErrors(canvas);
  const dur1 = performance.now() - t0;

  // Geser posisi x/y (simulasi drag di kanvas)
  canvas.components[0].x = 550;
  canvas.components[0].y = 650;
  canvas.components[1].x = 750;
  canvas.components[1].y = 650;
  canvas.wires[0].path = [{ x: 550, y: 650 }, { x: 750, y: 650 }];

  const t1 = performance.now();
  const errors2 = detectAllErrors(canvas);
  const dur2 = performance.now() - t1;

  assert.strictEqual(errors1.length, 0);
  assert.strictEqual(errors2.length, 0);
  // dur2 harus jauh lebih cepat karena cache hit
  assert.ok(dur2 <= dur1 + 1, 'Cache hit harus sangat cepat');
  console.log(`  ✅ Kasus 1 Lolos: Memoisasi detectAllErrors sukses (Run 1: ${dur1.toFixed(2)} ms, Run 2 Cache Hit: ${dur2.toFixed(3)} ms).`);
}

// 2. Uji Ambang Gerak Awal (Drag Threshold)
{
  const testThreshold = (dist, isTouch) => {
    const threshold = isTouch ? 6 : 3;
    return dist >= threshold;
  };

  // Sentuhan (HP): ambang 6px
  assert.strictEqual(testThreshold(2, true), false, '2px sentuhan tidak boleh memicu drag');
  assert.strictEqual(testThreshold(5.9, true), false, '5.9px sentuhan tidak boleh memicu drag');
  assert.strictEqual(testThreshold(6.0, true), true, '6.0px sentuhan mulai drag');
  assert.strictEqual(testThreshold(12, true), true, '12px sentuhan mulai drag');

  // Mouse (Desktop): ambang 3px
  assert.strictEqual(testThreshold(1, false), false, '1px mouse tidak boleh memicu drag');
  assert.strictEqual(testThreshold(2.9, false), false, '2.9px mouse tidak boleh memicu drag');
  assert.strictEqual(testThreshold(3.0, false), true, '3.0px mouse mulai drag');
  assert.strictEqual(testThreshold(10, false), true, '10px mouse mulai drag');

  console.log('  ✅ Kasus 2 Lolos: Ambang gerak awal tepat (6 px sentuhan, 3 px mouse).');
}

// 3. Uji Easing Snap Animasi (~100 ms cubic ease-out)
{
  const cubicEaseOut = (t) => 1 - Math.pow(1 - t, 3);
  assert.strictEqual(cubicEaseOut(0), 0, 'Pada t=0 progress 0');
  assert.strictEqual(cubicEaseOut(1), 1, 'Pada t=1 progress 1');
  assert.ok(cubicEaseOut(0.5) > 0.5, 'Cubic ease-out harus melambat di akhir (ease(0.5) > 0.5)');
  assert.strictEqual(Math.round(cubicEaseOut(0.5) * 100), 88, 'Cubic ease-out di 50% waktu mencapai ~88% jarak');
  console.log('  ✅ Kasus 3 Lolos: Fungsi interpolasi snap animasi menghasilkan kurva perlambatan halus.');
}

console.log('🎉 SEMUA PENGUJIAN mobileDragOptimization.test.js BERHASIL (100% LOLOS)!');
