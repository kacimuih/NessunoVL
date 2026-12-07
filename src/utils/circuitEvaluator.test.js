// Test suite komprehensif untuk diagnoseCircuit di circuitEvaluator.js
import assert from 'node:assert/strict';
import { diagnoseCircuit, detectAllErrors } from './circuitEvaluator.js';

console.log('🧪 Menjalankan pengujian diagnoseCircuit (circuitEvaluator.test.js)...');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    passedTests++;
    console.log(`  ✅ Kasus ${totalTests}: ${name}`);
  } catch (err) {
    console.error(`  ❌ Kasus ${totalTests} GAGAL: ${name}`);
    console.error(err);
    throw err;
  }
}

// Helper untuk membuat canvasState
function createWire(id, compFrom, pinFrom, compTo, pinTo) {
  return {
    id,
    from: { type: 'pin', componentId: compFrom, pinName: pinFrom },
    to: { type: 'pin', componentId: compTo, pinName: pinTo },
    path: []
  };
}

// 1. L→MCB→saklar→lampu, N→lampu: bersih
runTest('L→MCB→saklar→lampu, N→lampu: bersih', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp', 'L'),
      createWire('w4', 'lamp', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Harus 0 error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.equal(res.warnings.length, 0, `Harus 0 warning, ditemukan: ${res.warnings.map(w => w.id).join(', ')}`);
});

// 2. L langsung ke N: error short_circuit
runTest('L langsung ke N: error short_circuit', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id === 'short_circuit'), 'Harus terdeteksi error short_circuit');
});

// 3. Saklar di jalur netral: error switch_on_neutral_*
runTest('Saklar di jalur netral: error switch_on_neutral_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'lamp', 'L'),
      createWire('w3', 'lamp', 'N', 'sw', 'in'),
      createWire('w4', 'sw', 'out', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id.startsWith('switch_on_neutral_')), 'Harus terdeteksi error switch_on_neutral_*');
});

// 4. N lampu tidak tersambung: error load_never_on_*
runTest('N lampu tidak tersambung: error load_never_on_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp', 'L')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id.startsWith('load_never_on_')), 'Harus terdeteksi error load_never_on_*');
});

// 5. Lampu terpasang terbalik (L lampu ke N sumber): error polarity_*
runTest('Lampu terpasang terbalik (L lampu ke N sumber): error polarity_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp', 'N'),
      createWire('w4', 'lamp', 'L', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id.startsWith('polarity_')), 'Harus terdeteksi error polarity_*');
});

// 6. Tanpa MCB/sekering: warning no_protection
runTest('Tanpa MCB/sekering: warning no_protection', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'sw', 'in'),
      createWire('w2', 'sw', 'out', 'lamp', 'L'),
      createWire('w3', 'lamp', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Tidak boleh ada error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.ok(res.warnings.some(w => w.id === 'no_protection'), 'Harus ada warning no_protection');
});

// 7. Kabel melompati MCB (in↔out): warning bypassed_*
runTest('Kabel melompati MCB (in↔out): warning bypassed_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp', 'L'),
      createWire('w4', 'lamp', 'N', 'src', 'N'),
      createWire('w_bypass', 'mcb', 'in', 'mcb', 'out') // Bypass wire
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.warnings.some(w => w.id.startsWith('bypassed_')), 'Harus terdeteksi warning bypassed_*');
});

// 8. Stop kontak tanpa PE: warning grounding_*
runTest('Stop kontak tanpa PE: warning grounding_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'socket', type: 'Socket', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'socket', 'L'),
      createWire('w3', 'socket', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Tidak boleh ada error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.ok(res.warnings.some(w => w.id.startsWith('grounding_')), 'Harus terdeteksi warning grounding_*');
});

// 9. Stop kontak lengkap dengan PE ke PE sumber: bersih
runTest('Stop kontak lengkap dengan PE ke PE sumber: bersih', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'socket', type: 'Socket', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'socket', 'L'),
      createWire('w3', 'socket', 'N', 'src', 'N'),
      createWire('w4', 'src', 'PE', 'socket', 'PE')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Harus 0 error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.equal(res.warnings.length, 0, `Harus 0 warning, ditemukan: ${res.warnings.map(w => w.id).join(', ')}`);
});

// 10. PE stop kontak ke fasa: error pe_to_phase_*
runTest('PE stop kontak ke fasa: error pe_to_phase_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'socket', type: 'Socket', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'socket', 'L'),
      createWire('w3', 'socket', 'N', 'src', 'N'),
      createWire('w4', 'src', 'L', 'socket', 'PE') // PE ke Fasa
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id.startsWith('pe_to_phase_')), 'Harus terdeteksi error pe_to_phase_*');
  assert.ok(!res.warnings.some(w => w.id.startsWith('grounding_')), 'Peringatan grounding_* tidak boleh muncul bila PE salah sambung ke fasa');
});

// 11. PE stop kontak ke N: warning pe_to_neutral_*
runTest('PE stop kontak ke N: warning pe_to_neutral_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'socket', type: 'Socket', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'socket', 'L'),
      createWire('w3', 'socket', 'N', 'src', 'N'),
      createWire('w4', 'src', 'N', 'socket', 'PE') // PE ke Netral
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Tidak boleh ada error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.ok(res.warnings.some(w => w.id.startsWith('pe_to_neutral_')), 'Harus terdeteksi warning pe_to_neutral_*');
  assert.ok(!res.warnings.some(w => w.id.startsWith('grounding_')), 'Peringatan grounding_* tidak boleh muncul bila PE tersambung ke netral');
});

// 12. N lampu ke PE sumber: error load_never_on_* dengan penyebab menyebut PE
runTest('N lampu ke PE sumber: error load_never_on_* dengan penyebab menyebut PE', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp', 'L'),
      createWire('w4', 'lamp', 'N', 'src', 'PE') // N ke PE sumber
    ]
  };

  const res = diagnoseCircuit(canvas);
  const err = res.errors.find(e => e.id.startsWith('load_never_on_'));
  assert.ok(err, 'Harus terdeteksi error load_never_on_*');
  const mentionsPE = err.problem.includes('PE') || err.problem.includes('arde') || err.text.includes('PE') || err.text.includes('arde');
  assert.ok(mentionsPE, `Penyebab harus menyebut PE/arde, didapat: ${err.problem}`);
});

// 13. Dua lampu seri: error load_never_on_* dengan penyebab menyebut seri
runTest('Dua lampu seri: error load_never_on_* dengan penyebab menyebut seri', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp1', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'lamp2', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'sw', 'in'),
      createWire('w3', 'sw', 'out', 'lamp1', 'L'),
      createWire('w4', 'lamp1', 'N', 'lamp2', 'L'), // Seri!
      createWire('w5', 'lamp2', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  const errs = res.errors.filter(e => e.id.startsWith('load_never_on_'));
  assert.ok(errs.length > 0, 'Harus ada error load_never_on_*');
  const mentionsSeri = errs.some(e => e.problem.toLowerCase().includes('seri') || e.text.toLowerCase().includes('seri'));
  assert.ok(mentionsSeri, `Penyebab harus menyebut seri, didapat: ${errs.map(e => e.problem).join('; ')}`);
});

// 14. Lampu antar dua fasa (Source_3P): error overvoltage_*
runTest('Lampu antar dua fasa (Source_3P): error overvoltage_*', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_3P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_3P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'R', 'mcb', 'in_R'),
      createWire('w2', 'src', 'S', 'mcb', 'in_S'),
      createWire('w3', 'mcb', 'out_R', 'lamp', 'L'),
      createWire('w4', 'mcb', 'out_S', 'lamp', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id.startsWith('overvoltage_')), 'Harus terdeteksi error overvoltage_*');
});

// 15. Korsleting R-S: error short_circuit
runTest('Korsleting R-S: error short_circuit', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_3P', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'R', 'src', 'S')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id === 'short_circuit'), 'Harus terdeteksi error short_circuit');
});

// 16. 3-fasa benar (R→MCB_3P→lampu, N): bersih
runTest('3-fasa benar (R→MCB_3P→lampu, N): bersih', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_3P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_3P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'R', 'mcb', 'in_R'),
      createWire('w2', 'mcb', 'out_R', 'lamp', 'L'),
      createWire('w3', 'lamp', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Harus 0 error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.equal(res.warnings.length, 0, `Harus 0 warning, ditemukan: ${res.warnings.map(w => w.id).join(', ')}`);
});

// 17. 4 lampu semua di fasa R: warning balancing_warning
runTest('4 lampu semua di fasa R: warning balancing_warning', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_3P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_3P', x: 0, y: 0, rotation: 0, state: { on: true } },
      { id: 'lamp1', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'lamp2', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'lamp3', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'lamp4', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: [
      createWire('w1', 'src', 'R', 'mcb', 'in_R'),
      createWire('w2', 'mcb', 'out_R', 'lamp1', 'L'),
      createWire('w3', 'mcb', 'out_R', 'lamp2', 'L'),
      createWire('w4', 'mcb', 'out_R', 'lamp3', 'L'),
      createWire('w5', 'mcb', 'out_R', 'lamp4', 'L'),
      createWire('wn1', 'lamp1', 'N', 'src', 'N'),
      createWire('wn2', 'lamp2', 'N', 'src', 'N'),
      createWire('wn3', 'lamp3', 'N', 'src', 'N'),
      createWire('wn4', 'lamp4', 'N', 'src', 'N')
    ]
  };

  const res = diagnoseCircuit(canvas);
  assert.equal(res.errors.length, 0, `Tidak boleh ada error, ditemukan: ${res.errors.map(e => e.id).join(', ')}`);
  assert.ok(res.warnings.some(w => w.id === 'balancing_warning'), 'Harus ada warning balancing_warning');
});

// 18. Setelah diagnoseCircuit, state semua komponen sama dengan sebelum dipanggil
runTest('Setelah diagnoseCircuit, state komponen dipulihkan utuh (termasuk tripped dan blown)', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: false, tripped: true } },
      { id: 'fuse', type: 'Fuse', x: 0, y: 0, rotation: 0, state: { blown: true } },
      { id: 'sw', type: 'SwitchSingle', x: 0, y: 0, rotation: 0, state: { on: false } },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: { on: false } }
    ],
    wires: [
      createWire('w1', 'src', 'L', 'mcb', 'in'),
      createWire('w2', 'mcb', 'out', 'fuse', 'in'),
      createWire('w3', 'fuse', 'out', 'sw', 'in'),
      createWire('w4', 'sw', 'out', 'lamp', 'L'),
      createWire('w5', 'lamp', 'N', 'src', 'N')
    ]
  };

  diagnoseCircuit(canvas);

  const mcb = canvas.components.find(c => c.id === 'mcb');
  const fuse = canvas.components.find(c => c.id === 'fuse');
  const sw = canvas.components.find(c => c.id === 'sw');
  const lamp = canvas.components.find(c => c.id === 'lamp');

  assert.equal(mcb.state.tripped, true, 'MCB state.tripped harus tetap true');
  assert.equal(mcb.state.on, false, 'MCB state.on harus tetap false');
  assert.equal(fuse.state.blown, true, 'Fuse state.blown harus tetap true');
  assert.equal(sw.state.on, false, 'Switch state.on harus tetap false');
  assert.equal(lamp.state.on, false, 'Lamp state.on harus tetap false');
});

// 19. 7 saklar seri, panggil 10 kali berturut-turut: hasil identik
runTest('7 saklar seri, panggil 10 kali berturut-turut: hasil identik (deterministik)', () => {
  const switches = Array.from({ length: 7 }, (_, i) => ({
    id: `sw${i + 1}`,
    type: 'SwitchSingle',
    x: 0,
    y: 0,
    rotation: 0,
    state: { on: false }
  }));

  const wires = [
    createWire('w_in', 'src', 'L', 'mcb', 'in'),
    createWire('w_mcb_sw1', 'mcb', 'out', 'sw1', 'in')
  ];

  for (let i = 1; i < 7; i++) {
    wires.push(createWire(`w_sw${i}_sw${i + 1}`, `sw${i}`, 'out', `sw${i + 1}`, 'in'));
  }
  wires.push(createWire('w_sw7_lamp', 'sw7', 'out', 'lamp', 'L'));
  wires.push(createWire('w_lamp_n', 'lamp', 'N', 'src', 'N'));

  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'mcb', type: 'MCB_1P', x: 0, y: 0, rotation: 0, state: { on: true } },
      ...switches,
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires
  };

  const firstResult = JSON.stringify(diagnoseCircuit(canvas));
  for (let iter = 2; iter <= 10; iter++) {
    const nextResult = JSON.stringify(diagnoseCircuit(canvas));
    assert.equal(nextResult, firstResult, `Iterasi ke-${iter} harus identik dengan iterasi ke-1`);
  }
});

// 20. Kanvas hanya berisi sumber + lampu tanpa kabel: error no_wires
runTest('Kanvas hanya berisi sumber + lampu tanpa kabel: error no_wires', () => {
  const canvas = {
    components: [
      { id: 'src', type: 'Source_1P', x: 0, y: 0, rotation: 0, state: {} },
      { id: 'lamp', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} }
    ],
    wires: []
  };

  const res = diagnoseCircuit(canvas);
  assert.ok(res.errors.some(e => e.id === 'no_wires'), 'Harus terdeteksi error no_wires');
});

runTest('detectAllErrors memoisasi: menggeser koordinat komponen tidak menghitung ulang', () => {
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

  const initialErrors = detectAllErrors(canvas);
  assert.strictEqual(initialErrors.length, 0, 'Rangkaian normal harus 0 error');

  // Geser posisi x/y tanpa mengubah koneksi atau tipe
  canvas.components[0].x = 500;
  canvas.components[0].y = 600;
  canvas.components[1].x = 700;
  canvas.wires[0].path = [{ x: 500, y: 600 }, { x: 700, y: 600 }];

  const afterMoveErrors = detectAllErrors(canvas);
  assert.strictEqual(afterMoveErrors.length, 0, 'Hasil cache harus tetap 0 error');

  // Hubungkan korsleting langsung (merusak topologi)
  canvas.wires.push({
    id: 'w_short',
    from: { type: 'pin', componentId: 'src', pinName: 'L' },
    to: { type: 'pin', componentId: 'src', pinName: 'N' },
    path: [{ x: 500, y: 600 }, { x: 500, y: 620 }]
  });

  const shortErrors = detectAllErrors(canvas);
  assert.ok(shortErrors.some(e => e.id === 'short_circuit'), 'Perubahan koneksi harus menghitung ulang dan mendeteksi korsleting');
});

console.log('------------------------------------------------------------');
console.log(`Semua ${totalTests} pengujian berhasil diuji.`);
console.log(`Total lolos: ${passedTests} / ${totalTests}`);
console.log('🎉 SEMUA PENGUJIAN DIAGNOSE CIRCUIT LOLOS!');
