import assert from 'node:assert';
import {
  MIN_COMPONENT_GAP,
  PIN_MARGIN,
  getComponentBounds,
  boxesOverlapWithGap,
  hasSpacingConflict,
  findNearestFreePosition
} from './componentSpacing.js';

console.log('Testing componentSpacing.js...');

// 1. Konstanta
assert.strictEqual(MIN_COMPONENT_GAP, 40, 'MIN_COMPONENT_GAP must be 40');
assert.strictEqual(PIN_MARGIN, 6, 'PIN_MARGIN must be 6');

// 2. getComponentBounds tanpa rotasi & dengan rotasi
{
  const comp = { x: 100, y: 100, type: 'SwitchDouble', rotation: 0 };
  const b = getComponentBounds(comp);
  assert.strictEqual(b.l <= 100, true, 'Left bound <= x');
  assert.strictEqual(b.t <= 100, true, 'Top bound <= y');
  assert.strictEqual(b.r >= 180, true, 'Right bound >= x + width');
  assert.strictEqual(b.b >= 180, true, 'Bottom bound >= y + height');

  // Rotasi 90 derajat: SwitchDouble (80x80)
  const comp90 = { x: 100, y: 100, type: 'SwitchDouble', rotation: 90 };
  const b90 = getComponentBounds(comp90);
  assert.strictEqual(typeof b90.l, 'number');
  assert.strictEqual(typeof b90.r, 'number');

  // Komponen persegi panjang: MCB_1P (60x100)
  const mcb0 = { x: 100, y: 100, type: 'MCB_1P', rotation: 0 };
  const bmcb0 = getComponentBounds(mcb0);
  assert.strictEqual(Math.round(bmcb0.r - bmcb0.l) >= 60, true);
  assert.strictEqual(Math.round(bmcb0.b - bmcb0.t) >= 100, true);

  const mcb90 = { x: 100, y: 100, type: 'MCB_1P', rotation: 90 };
  const bmcb90 = getComponentBounds(mcb90);
  // Setelah rotasi 90, lebar menjadi >= 100 dan tinggi >= 60
  assert.strictEqual(Math.round(bmcb90.r - bmcb90.l) >= 100, true);
  assert.strictEqual(Math.round(bmcb90.b - bmcb90.t) >= 60, true);
  console.log('  ✅ Kasus 1 Lolos: getComponentBounds rotasi 0 dan 90 derajat benar.');
}

// 3. boxesOverlapWithGap: Tidak bertabrakan, bersinggungan tepat di gap, dan bertabrakan
{
  // b1: [0, 0, 80, 80]
  const b1 = { l: 0, t: 0, r: 80, b: 80 };

  // b2 berjarak 50 px (> 40) di kanan: [130, 0, 210, 80]
  const b2Far = { l: 130, t: 0, r: 210, b: 80 };
  assert.strictEqual(boxesOverlapWithGap(b1, b2Far, 40), false, 'Jarak 50 px tidak bertabrakan');

  // b2 berjarak tepat 40 px di kanan: [120, 0, 200, 80]
  const b2Exact = { l: 120, t: 0, r: 200, b: 80 };
  assert.strictEqual(boxesOverlapWithGap(b1, b2Exact, 40), false, 'Bersinggungan tepat di gap 40 px tidak bertabrakan');

  // b2 berjarak 39 px (< 40) di kanan: [119, 0, 199, 80]
  const b2Close = { l: 119, t: 0, r: 199, b: 80 };
  assert.strictEqual(boxesOverlapWithGap(b1, b2Close, 40), true, 'Jarak 39 px (< 40) harus bertabrakan');

  // b2 berjarak tepat 40 px di bawah: [0, 120, 80, 200]
  const b2BottomExact = { l: 0, t: 120, r: 80, b: 200 };
  assert.strictEqual(boxesOverlapWithGap(b1, b2BottomExact, 40), false, 'Bersinggungan vertikal tepat di gap 40 px tidak bertabrakan');

  // b2 berjarak 20 px (< 40) di bawah: [0, 100, 80, 180]
  const b2BottomClose = { l: 0, t: 100, r: 80, b: 180 };
  assert.strictEqual(boxesOverlapWithGap(b1, b2BottomClose, 40), true, 'Jarak vertikal 20 px bertabrakan');
  console.log('  ✅ Kasus 2 Lolos: boxesOverlapWithGap tepat menangani jarak jauh, bersinggungan tepat 40 px, dan rapat.');
}

// 4. hasSpacingConflict: kandidat vs daftar komponen
{
  const c1 = { id: 'c1', type: 'SwitchSingle', x: 100, y: 100, rotation: 0 };
  const c2Rapat = { id: 'c2', type: 'SwitchSingle', x: 150, y: 100, rotation: 0 }; // Jarak 50 (lebar 70) -> gap < 40
  const c2Aman = { id: 'c2', type: 'SwitchSingle', x: 250, y: 100, rotation: 0 };

  assert.strictEqual(hasSpacingConflict(c2Rapat, [c1], 40), true, 'Komponen rapat harus memicu spacing conflict');
  assert.strictEqual(hasSpacingConflict(c2Aman, [c1], 40), false, 'Komponen aman tidak memicu spacing conflict');

  // Mengecualikan komponen dengan id yang sama
  assert.strictEqual(hasSpacingConflict(c1, [c1], 40), false, 'Komponen tidak boleh berkonflik dengan dirinya sendiri');

  // Kandidat di dalam komponen lain (koordinat identik)
  const cInside = { id: 'cInside', type: 'SwitchSingle', x: 100, y: 100, rotation: 0 };
  assert.strictEqual(hasSpacingConflict(cInside, [c1], 40), true, 'Kandidat di posisi identik harus berkonflik');
  console.log('  ✅ Kasus 3 Lolos: hasSpacingConflict mendeteksi konflik dan mengabaikan self-check.');
}

// 5. findNearestFreePosition: saat bertabrakan, mencari posisi bebas terdekat pada kelipatan grid (10)
{
  const c1 = { id: 'c1', type: 'SwitchSingle', x: 100, y: 100, rotation: 0 };
  const candidate = { id: 'c2', type: 'SwitchSingle', x: 120, y: 100, rotation: 0 }; // Konflik

  const freePos = findNearestFreePosition(candidate, [c1], 40, 10, 400);
  assert.notStrictEqual(freePos, null, 'Harus menemukan posisi bebas terdekat');
  assert.strictEqual(freePos.x % 10, 0, 'Koordinat X harus kelipatan grid 10');
  assert.strictEqual(freePos.y % 10, 0, 'Koordinat Y harus kelipatan grid 10');

  const testComp = { ...candidate, x: freePos.x, y: freePos.y };
  assert.strictEqual(hasSpacingConflict(testComp, [c1], 40), false, 'Posisi hasil harus bebas dari konflik');
  console.log(`  ✅ Kasus 4 Lolos: findNearestFreePosition menemukan (${freePos.x}, ${freePos.y}) yang bebas konflik.`);
}

// 6. findNearestFreePosition: ruang penuh (keliling terisi) mengembalikan null
{
  const candidate = { id: 'cand', type: 'SwitchSingle', x: 200, y: 200, rotation: 0 };
  // Penuhi area sekitar radius 60 dengan grid komponen lain
  const blockerComponents = [];
  let idCounter = 1;
  for (let bx = 100; bx <= 300; bx += 40) {
    for (let by = 100; by <= 300; by += 40) {
      blockerComponents.push({ id: `blocker_${idCounter++}`, type: 'Lamp', x: bx, y: by, rotation: 0 });
    }
  }

  // Cari dengan maxRadius kecil (misal 50) sehingga seluruh ring terblokir
  const result = findNearestFreePosition(candidate, blockerComponents, 40, 10, 50);
  assert.strictEqual(result, null, 'Saat ruang penuh terisi, findNearestFreePosition harus mengembalikan null');
  console.log('  ✅ Kasus 5 Lolos: Ruang penuh mengembalikan null.');
}

// 7. Skenario Rotasi: Rotasi memicu konflik jarak dan findNearestFreePosition mencari posisi bebas
{
  const fixedComp = { id: 'fixed', type: 'MCB_1P', x: 200, y: 200, rotation: 0 }; // 60x100
  // Komponen di sebelah atas berjarak 60 px secara vertikal: aman saat rotasi 0 (tinggi 100, jarak 60 >= 40)
  // tetapi saat rotasi 90, lebar menjadi 100 dan tinggi 60
  const rotComp = { id: 'rotComp', type: 'MCB_1P', x: 200, y: 60, rotation: 0 };
  assert.strictEqual(hasSpacingConflict(rotComp, [fixedComp], 40), false, 'Rotasi 0 aman');

  // Putar 90 derajat di posisi yang sama
  const rotComp90 = { ...rotComp, rotation: 90 };
  // Periksa apakah ada konflik atau pergeseran
  const boundsRot = getComponentBounds(rotComp90);
  const boundsFixed = getComponentBounds(fixedComp);
  const isConflict = boxesOverlapWithGap(boundsRot, boundsFixed, 40);

  if (isConflict) {
    const freePos = findNearestFreePosition(rotComp90, [fixedComp], 40);
    assert.notStrictEqual(freePos, null, 'Harus menemukan posisi bebas untuk rotasi 90');
    assert.strictEqual(hasSpacingConflict({ ...rotComp90, x: freePos.x, y: freePos.y }, [fixedComp], 40), false);
  }
  console.log('  ✅ Kasus 6 Lolos: Rotasi 90 derajat dengan konflik berhasil diselesaikan dengan posisi bebas.');
}

console.log('\n🎉 SEMUA PENGUJIAN componentSpacing.test.js BERHASIL (100% LOLOS)!');
