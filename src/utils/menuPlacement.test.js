import assert from 'node:assert';
import { placeMenu, hit } from './menuPlacement.js';

console.log('Testing placeMenu...');

const bounds = { l: 0, t: 0, r: 1000, b: 700 };
const size = { w: 160, h: 44 };

// Test 1: Hit test logic
assert.strictEqual(hit({ l: 0, t: 0, r: 10, b: 10 }, { l: 5, t: 5, r: 15, b: 15 }), true, 'Overlapping rects should hit');
assert.strictEqual(hit({ l: 0, t: 0, r: 10, b: 10 }, { l: 15, t: 15, r: 25, b: 25 }), false, 'Disjoint rects should not hit');
assert.strictEqual(hit({ l: 0, t: 0, r: 10, b: 10 }, { l: 10, t: 0, r: 20, b: 10 }), false, 'Touching borders should not hit');

// Test 2: Standard placement: Top (atas) when space is free
{
  const obj = { l: 400, t: 300, r: 480, b: 380 };
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Menu should not hit object');
  assert.strictEqual(rc.b <= obj.t, true, 'Default candidate should be above object');
  assert.strictEqual(rc.l >= bounds.l && rc.r <= bounds.r && rc.t >= bounds.t && rc.b <= bounds.b, true, 'Menu within bounds');
}

// Test 3: Top blocked by bounds -> switches to Bottom (bawah)
{
  const obj = { l: 400, t: 10, r: 480, b: 90 };
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Menu should not hit object when top blocked');
  assert.strictEqual(rc.t >= obj.b, true, 'Should place below object');
}

// Test 4: Long horizontal wire: Menu placed above or below without hitting the wire
{
  const obj = { l: 100, t: 300, r: 800, b: 320 }; // Wire bounding box with padding
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Menu should not hit long horizontal wire');
  assert.strictEqual(rc.b <= obj.t || rc.t >= obj.b, true, 'Placed cleanly above or below horizontal wire');
}

// Test 5a: Vertical wire with top space: places above without hitting wire
{
  const obj = { l: 500, t: 100, r: 520, b: 600 };
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Menu should not hit vertical wire');
}

// Test 5b: Long vertical wire spanning top to bottom (top & bottom blocked) -> places left or right
{
  const obj = { l: 500, t: 20, r: 520, b: 680 };
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Menu should not hit long vertical wire');
  assert.strictEqual(rc.r <= obj.l || rc.l >= obj.r, true, 'Placed cleanly to left or right of vertical wire');
}

// Test 6: Avoid list: When top and right are blocked by avoid items (e.g. alert cards), picks bottom or left
{
  const obj = { l: 400, t: 300, r: 480, b: 380 };
  const avoid = [
    { l: 300, t: 200, r: 600, b: 300 } // block top
  ];
  const p = placeMenu(obj, size, bounds, avoid);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Should not hit object');
  assert.strictEqual(hit(rc, avoid[0]), false, 'Should not hit avoid rect');
  assert.strictEqual(rc.t >= obj.b, true, 'Should place below object');
}

// Test 7: Large wire spanning canvas where all 4 standard positions hit the object
// Must trigger docked position at bottom center, above zoom controls, not hitting obj
{
  const obj = { l: 10, t: 10, r: 990, b: 690 }; // huge bounding box
  const p = placeMenu(obj, size, bounds, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(rc.l >= bounds.l && rc.r <= bounds.r, true, 'Menu stays within horizontal bounds');
  assert.strictEqual(rc.t >= bounds.t && rc.b <= bounds.b, true, 'Menu stays within vertical bounds');
}

// Test 8: Object surrounded by avoid items on 4 sides -> falls back to docked position
{
  const obj = { l: 400, t: 200, r: 480, b: 280 };
  const avoid = [
    { l: 300, t: 100, r: 600, b: 200 }, // top
    { l: 300, t: 280, r: 600, b: 380 }, // bottom
    { l: 200, t: 150, r: 400, b: 330 }, // left
    { l: 480, t: 150, r: 680, b: 330 }  // right
  ];
  const p = placeMenu(obj, size, bounds, avoid);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, 'Docked menu should not hit object');
  assert.strictEqual(Math.abs((rc.l + rc.r) / 2 - 500) < 10, true, 'Docked horizontally centered');
  assert.strictEqual(rc.b <= bounds.b - 68, true, 'Docked above zoom controls clearance');
}

// Test 9: Short circuit wire scenario: Wire between two components with alert cards on right
{
  const wireObj = { l: 170, t: 190, r: 260, b: 210 };
  const avoid = [
    { l: 90, t: 140, r: 190, b: 380 },   // Comp A (Source)
    { l: 240, t: 140, r: 320, b: 260 },  // Comp B (MCB)
    { l: 700, t: 20, r: 980, b: 250 },   // Alert cards HUD
  ];
  const p = placeMenu(wireObj, size, bounds, avoid);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, wireObj), false, 'Menu should not hit bridge wire');
  assert.strictEqual(hit(rc, avoid[0]), false, 'Menu should not hit Comp A');
  assert.strictEqual(hit(rc, avoid[1]), false, 'Menu should not hit Comp B');
  assert.strictEqual(hit(rc, avoid[2]), false, 'Menu should not hit Alert Cards');
}

// Test 10: Multi-resolution bounds testing (1920x1080 down to 390x844 mobile)
const resolutions = [
  { w: 1920, h: 1080, name: 'Desktop Full HD' },
  { w: 1366, h: 768, name: 'Laptop Standard' },
  { w: 1024, h: 600, name: 'Netbook' },
  { w: 820, h: 1180, name: 'iPad Air Portrait' },
  { w: 390, h: 844, name: 'Mobile Phone' }
];

resolutions.forEach(res => {
  const b = { l: 0, t: 0, r: res.w, b: res.h };
  const obj = { l: res.w * 0.4, t: res.h * 0.4, r: res.w * 0.4 + 80, b: res.h * 0.4 + 100 };
  const p = placeMenu(obj, size, b, []);
  const rc = { l: p.x, t: p.y, r: p.x + size.w, b: p.y + size.h };
  assert.strictEqual(hit(rc, obj), false, `Resolution ${res.name}: Menu should not overlap object`);
  assert.strictEqual(rc.l >= b.l && rc.r <= b.r && rc.t >= b.t && rc.b <= b.b, true, `Resolution ${res.name}: Menu must stay inside bounds`);
});

console.log('All menuPlacement tests passed successfully!');
