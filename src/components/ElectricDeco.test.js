// src/components/ElectricDeco.test.js
// Automated validation suite for all procedural decorative layouts in ElectricDeco.js
import assert from 'node:assert/strict';
import { __LAYOUTS_FOR_TEST, validateLayout } from './ElectricDeco.js';

console.log('🧪 Menjalankan pengujian tata letak ElectricDeco (20 layout)...');

let totalViolations = 0;
let layoutCount = 0;

for (const [variant, layoutFns] of Object.entries(__LAYOUTS_FOR_TEST)) {
  console.log(`\n  Variasi [${variant}]:`);
  layoutFns.forEach((fn, idx) => {
    layoutCount++;
    const layout = fn();
    const violations = validateLayout(layout);

    if (violations.length > 0) {
      console.error(`    ❌ ${layout.name} (layout #${idx}) gagal dengan ${violations.length} pelanggaran:`);
      violations.forEach((v, vi) => {
        console.error(`       [${vi + 1}] Wire #${v.wireIdx} (Rule ${v.rule}): ${v.msg}`);
      });
      totalViolations += violations.length;
    } else {
      console.log(`    ✅ ${layout.name}: 0 pelanggaran`);
    }

    assert.equal(
      violations.length,
      0,
      `Tata letak ${layout.name} memiliki ${violations.length} pelanggaran: ${JSON.stringify(violations)}`
    );

    if (variant === 'home') {
      (layout.wires || []).forEach((wire, wIdx) => {
        const pts = wire.pts || [];
        for (let i = 0; i < pts.length - 1; i++) {
          const [x1, y1] = pts[i];
          const [x2, y2] = pts[i + 1];
          const isHoriz = Math.abs(y2 - y1) <= 1;
          const segLen = Math.abs(x2 - x1);
          assert.ok(
            !(isHoriz && Math.min(y1, y2) < 200 && segLen > 450),
            `Layout Beranda ${layout.name} wire #${wIdx} punya kabel horizontal panjang (${segLen}px) di area header (y=${y1})`
          );
        }
      });
    }
  });
}

assert.equal(__LAYOUTS_FOR_TEST.home.length, 4, 'Varian home harus memiliki 4 layout dekorasi');
assert.ok(
  __LAYOUTS_FOR_TEST.home.some(fn => fn().name === 'home-2: Left Circuit Loop'),
  'Layout home-2 harus diganti menjadi home-2: Left Circuit Loop'
);
console.log('  ✅ Verifikasi khusus Beranda: 4 layout & bebas kabel horizontal panjang (>450px) pada y < 200');

console.log('\n------------------------------------------------------------');
console.log(`Semua ${layoutCount} tata letak berhasil diuji.`);
console.log(`Total pelanggaran: ${totalViolations}`);
assert.equal(totalViolations, 0, 'Harus 0 pelanggaran pada seluruh layout!');
console.log('🎉 SEMUA PENGUJIAN ELECTRIC DECO LOLOS (0 PELANGGARAN)!');
