// Test suite untuk validasi Jobsheet 8 (jobsheetValidator.js)
import assert from 'node:assert/strict';
import { validateJobsheet } from './jobsheetValidator.js';

console.log('🧪 Menjalankan pengujian Jobsheet 8 Validator...');

function createWire(id, compA, pinA, compB, pinB) {
  return {
    id,
    from: { type: 'pin', componentId: compA, pinName: pinA },
    to: { type: 'pin', componentId: compB, pinName: pinB },
    path: []
  };
}

// -------------------------------------------------------------
// Kasus (a): Source_3P + PanelPHB (semua OFF) + 6 MCB 1P + 3 Lampu + 3 Stop Kontak berkabel benar -> sukses
// -------------------------------------------------------------
{
  const components = [
    { id: 'src', type: 'Source_3P', state: {} },
    {
      id: 'phb',
      type: 'PanelPHB',
      state: {
        mainOn: false, mainTripped: false,
        group1On: false, group1Tripped: false,
        group2On: false, group2Tripped: false,
        group3On: false, group3Tripped: false,
      }
    },
    // 6 MCB 1P Cabang
    { id: 'mcb_l_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_t', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_t', type: 'MCB_1P', state: { on: false } },
    // 3 Lampu
    { id: 'lamp_r', type: 'Lamp', state: {} },
    { id: 'lamp_s', type: 'Lamp', state: {} },
    { id: 'lamp_t', type: 'Lamp', state: {} },
    // 3 Stop Kontak
    { id: 'sock_r', type: 'Socket', state: {} },
    { id: 'sock_s', type: 'Socket', state: {} },
    { id: 'sock_t', type: 'Socket', state: {} },
  ];

  const wires = [
    // Source ke PHB
    createWire('w1', 'src', 'R', 'phb', 'in_R'),
    createWire('w2', 'src', 'S', 'phb', 'in_S'),
    createWire('w3', 'src', 'T', 'phb', 'in_T'),
    createWire('w4', 'src', 'N', 'phb', 'in_N'),
    createWire('w5', 'src', 'PE', 'phb', 'in_PE'),

    // Grup 1 (R)
    createWire('w6', 'phb', 'out1_L', 'mcb_l_r', 'in'),
    createWire('w7', 'phb', 'out1_L', 'mcb_s_r', 'in'),
    createWire('w8', 'mcb_l_r', 'out', 'lamp_r', 'L'),
    createWire('w9', 'mcb_s_r', 'out', 'sock_r', 'L'),

    // Grup 2 (S)
    createWire('w10', 'phb', 'out2_L', 'mcb_l_s', 'in'),
    createWire('w11', 'phb', 'out2_L', 'mcb_s_s', 'in'),
    createWire('w12', 'mcb_l_s', 'out', 'lamp_s', 'L'),
    createWire('w13', 'mcb_s_s', 'out', 'sock_s', 'L'),

    // Grup 3 (T)
    createWire('w14', 'phb', 'out3_L', 'mcb_l_t', 'in'),
    createWire('w15', 'phb', 'out3_L', 'mcb_s_t', 'in'),
    createWire('w16', 'mcb_l_t', 'out', 'lamp_t', 'L'),
    createWire('w17', 'mcb_s_t', 'out', 'sock_t', 'L'),

    // Netral
    createWire('w18', 'phb', 'out_N', 'lamp_r', 'N'),
    createWire('w19', 'phb', 'out_N', 'lamp_s', 'N'),
    createWire('w20', 'phb', 'out_N', 'lamp_t', 'N'),
    createWire('w21', 'phb', 'out_N', 'sock_r', 'N'),
    createWire('w22', 'phb', 'out_N', 'sock_s', 'N'),
    createWire('w23', 'phb', 'out_N', 'sock_t', 'N'),

    // Ground / PE
    createWire('w24', 'phb', 'out_PE', 'sock_r', 'PE'),
    createWire('w25', 'phb', 'out_PE', 'sock_s', 'PE'),
    createWire('w26', 'phb', 'out_PE', 'sock_t', 'PE'),
  ];

  const res = validateJobsheet('js8', { components, wires });
  assert.equal(res.success, true, 'PHB + 6 MCB 1P harus lulus: ' + res.message);
  assert.equal(components.find(c => c.id === 'phb').state.mainOn, false, 'State asli PHB harus dipulihkan');
  console.log('✅ Kasus (a): Source_3P + PanelPHB (semua OFF) + 6 MCB 1P + 3 Lampu + 3 Stop Kontak LULUS');
}

// -------------------------------------------------------------
// Kasus (b): Tanpa PanelPHB dan tanpa MCB_3P -> pesan "Butuh MCB 3-Fasa atau PHB 3-Fasa..."
// -------------------------------------------------------------
{
  const components = [
    { id: 'src', type: 'Source_3P', state: {} },
    { id: 'mcb1', type: 'MCB_1P', state: {} },
    { id: 'lamp1', type: 'Lamp', state: {} },
  ];
  const wires = [];

  const res = validateJobsheet('js8', { components, wires });
  assert.equal(res.success, false);
  assert.equal(res.message, "Butuh MCB 3-Fasa atau PHB 3-Fasa sebagai pengaman utama panel.");
  console.log('✅ Kasus (b): Tanpa PHB dan MCB 3-Fasa menampilkan pesan "Butuh MCB 3-Fasa atau PHB 3-Fasa..."');
}

// -------------------------------------------------------------
// Kasus (c): Versi MCB_3P + 9 MCB 1P tetap sukses
// -------------------------------------------------------------
{
  const components = [
    { id: 'src', type: 'Source_3P', state: {} },
    { id: 'mcb3', type: 'MCB_3P', state: { on: false } },
    // 3 MCB Grup
    { id: 'mcb_g_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_g_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_g_t', type: 'MCB_1P', state: { on: false } },
    // 6 MCB Cabang
    { id: 'mcb_l_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_t', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_t', type: 'MCB_1P', state: { on: false } },
    // 3 Lampu
    { id: 'lamp_r', type: 'Lamp', state: {} },
    { id: 'lamp_s', type: 'Lamp', state: {} },
    { id: 'lamp_t', type: 'Lamp', state: {} },
    // 3 Stop Kontak
    { id: 'sock_r', type: 'Socket', state: {} },
    { id: 'sock_s', type: 'Socket', state: {} },
    { id: 'sock_t', type: 'Socket', state: {} },
  ];

  const wires = [
    // Source ke MCB 3P
    createWire('w1', 'src', 'R', 'mcb3', 'in_R'),
    createWire('w2', 'src', 'S', 'mcb3', 'in_S'),
    createWire('w3', 'src', 'T', 'mcb3', 'in_T'),

    // MCB 3P ke MCB Grup
    createWire('w4', 'mcb3', 'out_R', 'mcb_g_r', 'in'),
    createWire('w5', 'mcb3', 'out_S', 'mcb_g_s', 'in'),
    createWire('w6', 'mcb3', 'out_T', 'mcb_g_t', 'in'),

    // Grup R ke Cabang
    createWire('w7', 'mcb_g_r', 'out', 'mcb_l_r', 'in'),
    createWire('w8', 'mcb_g_r', 'out', 'mcb_s_r', 'in'),
    createWire('w9', 'mcb_l_r', 'out', 'lamp_r', 'L'),
    createWire('w10', 'mcb_s_r', 'out', 'sock_r', 'L'),

    // Grup S ke Cabang
    createWire('w11', 'mcb_g_s', 'out', 'mcb_l_s', 'in'),
    createWire('w12', 'mcb_g_s', 'out', 'mcb_s_s', 'in'),
    createWire('w13', 'mcb_l_s', 'out', 'lamp_s', 'L'),
    createWire('w14', 'mcb_s_s', 'out', 'sock_s', 'L'),

    // Grup T ke Cabang
    createWire('w15', 'mcb_g_t', 'out', 'mcb_l_t', 'in'),
    createWire('w16', 'mcb_g_t', 'out', 'mcb_s_t', 'in'),
    createWire('w17', 'mcb_l_t', 'out', 'lamp_t', 'L'),
    createWire('w18', 'mcb_s_t', 'out', 'sock_t', 'L'),

    // Netral
    createWire('w19', 'src', 'N', 'lamp_r', 'N'),
    createWire('w20', 'src', 'N', 'lamp_s', 'N'),
    createWire('w21', 'src', 'N', 'lamp_t', 'N'),
    createWire('w22', 'src', 'N', 'sock_r', 'N'),
    createWire('w23', 'src', 'N', 'sock_s', 'N'),
    createWire('w24', 'src', 'N', 'sock_t', 'N'),

    // Ground / PE
    createWire('w25', 'src', 'PE', 'sock_r', 'PE'),
    createWire('w26', 'src', 'PE', 'sock_s', 'PE'),
    createWire('w27', 'src', 'PE', 'sock_t', 'PE'),
  ];

  const res = validateJobsheet('js8', { components, wires });
  assert.equal(res.success, true, 'MCB_3P + 9 MCB 1P harus lulus: ' + res.message);
  console.log('✅ Kasus (c): Versi MCB_3P + 9 MCB 1P tetap LULUS');
}

// -------------------------------------------------------------
// Kasus Tambahan: PanelPHB + 9 MCB 1P (rangkaian user dengan MCB grup eksternal)
// -------------------------------------------------------------
{
  const components = [
    { id: 'src', type: 'Source_3P', state: {} },
    { id: 'phb', type: 'PanelPHB', state: {} },
    // 3 MCB Grup
    { id: 'mcb_g_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_g_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_g_t', type: 'MCB_1P', state: { on: false } },
    // 6 MCB Cabang
    { id: 'mcb_l_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_r', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_s', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_l_t', type: 'MCB_1P', state: { on: false } },
    { id: 'mcb_s_t', type: 'MCB_1P', state: { on: false } },
    // 3 Lampu
    { id: 'lamp_r', type: 'Lamp', state: {} },
    { id: 'lamp_s', type: 'Lamp', state: {} },
    { id: 'lamp_t', type: 'Lamp', state: {} },
    // 3 Stop Kontak
    { id: 'sock_r', type: 'Socket', state: {} },
    { id: 'sock_s', type: 'Socket', state: {} },
    { id: 'sock_t', type: 'Socket', state: {} },
  ];

  const wires = [
    createWire('w1', 'src', 'R', 'phb', 'in_R'),
    createWire('w2', 'src', 'S', 'phb', 'in_S'),
    createWire('w3', 'src', 'T', 'phb', 'in_T'),
    createWire('w4', 'src', 'N', 'phb', 'in_N'),
    createWire('w5', 'src', 'PE', 'phb', 'in_PE'),

    createWire('w6', 'phb', 'out1_L', 'mcb_g_r', 'in'),
    createWire('w7', 'phb', 'out2_L', 'mcb_g_s', 'in'),
    createWire('w8', 'phb', 'out3_L', 'mcb_g_t', 'in'),

    createWire('w9', 'mcb_g_r', 'out', 'mcb_l_r', 'in'),
    createWire('w10', 'mcb_g_r', 'out', 'mcb_s_r', 'in'),
    createWire('w11', 'mcb_l_r', 'out', 'lamp_r', 'L'),
    createWire('w12', 'mcb_s_r', 'out', 'sock_r', 'L'),

    createWire('w13', 'mcb_g_s', 'out', 'mcb_l_s', 'in'),
    createWire('w14', 'mcb_g_s', 'out', 'mcb_s_s', 'in'),
    createWire('w15', 'mcb_l_s', 'out', 'lamp_s', 'L'),
    createWire('w16', 'mcb_s_s', 'out', 'sock_s', 'L'),

    createWire('w17', 'mcb_g_t', 'out', 'mcb_l_t', 'in'),
    createWire('w18', 'mcb_g_t', 'out', 'mcb_s_t', 'in'),
    createWire('w19', 'mcb_l_t', 'out', 'lamp_t', 'L'),
    createWire('w20', 'mcb_s_t', 'out', 'sock_t', 'L'),

    createWire('w21', 'phb', 'out_N', 'lamp_r', 'N'),
    createWire('w22', 'phb', 'out_N', 'lamp_s', 'N'),
    createWire('w23', 'phb', 'out_N', 'lamp_t', 'N'),
    createWire('w24', 'phb', 'out_N', 'sock_r', 'N'),
    createWire('w25', 'phb', 'out_N', 'sock_s', 'N'),
    createWire('w26', 'phb', 'out_N', 'sock_t', 'N'),

    createWire('w27', 'phb', 'out_PE', 'sock_r', 'PE'),
    createWire('w28', 'phb', 'out_PE', 'sock_s', 'PE'),
    createWire('w29', 'phb', 'out_PE', 'sock_t', 'PE'),
  ];

  const res = validateJobsheet('js8', { components, wires });
  assert.equal(res.success, true, 'PanelPHB + 9 MCB 1P harus tetap lulus: ' + res.message);
  console.log('✅ Kasus Tambahan: PanelPHB + 9 MCB 1P (rangkaian user) tetap LULUS');
}

console.log('\n🎉 Seluruh pengujian Jobsheet 8 Validator LULUS sempurna!');
