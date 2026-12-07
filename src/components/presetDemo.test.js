// Test Suite: Halaman Pratinjau Interaktif preset_demo, validasi presetKey, dan guard interactOnly
import assert from 'node:assert';
import fs from 'node:fs';

console.log('🧪 Menjalankan pengujian Preset Demo & Guard interactOnly...');

// Mock browser globals sebelum mengimpor main.js / LabCanvas.js
const storageMap = new Map();
globalThis.localStorage = {
  getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
  setItem: (k, v) => storageMap.set(k, String(v)),
  removeItem: (k) => storageMap.delete(k)
};

class DummyClassList {
  constructor() { this.set = new Set(); }
  add(...cls) { cls.forEach(c => this.set.add(c)); }
  remove(...cls) { cls.forEach(c => this.set.delete(c)); }
  toggle(c, force) {
    if (force === undefined) {
      if (this.set.has(c)) this.set.delete(c); else this.set.add(c);
    } else if (force) {
      this.set.add(c);
    } else {
      this.set.delete(c);
    }
  }
  contains(c) { return this.set.has(c); }
}

const makeEl = () => ({
  innerHTML: '',
  style: {},
  dataset: {},
  classList: new DummyClassList(),
  scrollTop: 0,
  isConnected: false,
  addEventListener: () => {},
  removeEventListener: () => {},
  setAttribute: () => {},
  removeAttribute: () => {},
  appendChild: () => {},
  remove: () => {},
  getBoundingClientRect: () => ({ width: 800, height: 600, left: 0, top: 0, right: 800, bottom: 600 }),
  querySelector: (sel) => (sel === '.context-menu' ? null : makeEl()),
  querySelectorAll: () => [],
  getAttribute: () => null,
  closest: () => null,
  focus: () => {}
});

const elMap = new Map();
const getCachedEl = (id) => {
  if (!elMap.has(id)) elMap.set(id, makeEl());
  return elMap.get(id);
};
const domListeners = {};

globalThis.window = {
  location: { search: '?view=preset_demo' },
  innerWidth: 1280,
  innerHeight: 720,
  scrollY: 0,
  pageYOffset: 0,
  scrollTo: () => {},
  matchMedia: () => ({ matches: false }),
  getComputedStyle: () => ({ display: 'block', visibility: 'visible', opacity: '1' }),
  addEventListener: (ev, fn) => { domListeners[ev] = fn; },
  removeEventListener: () => {}
};

globalThis.document = {
  body: { ...makeEl(), classList: new DummyClassList(), scrollTop: 0 },
  documentElement: { clientHeight: 720, scrollTop: 0 },
  fonts: { status: 'loaded', ready: Promise.resolve() },
  getElementById: (id) => getCachedEl(id),
  querySelector: () => makeEl(),
  querySelectorAll: () => [],
  createElement: () => makeEl(),
  addEventListener: () => {}
};

globalThis.Audio = class {
  constructor() {
    this.loop = false;
    this.preload = 'none';
    this.volume = 0;
    this.paused = true;
    this.src = '';
  }
  addEventListener() {}
  play() { return Promise.resolve(); }
  pause() {}
};

globalThis.requestAnimationFrame = () => 1;

const { state, navigate, pushHistory } = await import('../main.js');
const { isToggleableComponent, TOGGLEABLE_COMPONENT_TYPES } = await import('./LabCanvas.js');
const { MATERI_PRESETS } = await import('../data/materiPresets.js');
const { COMPONENT_TYPES } = await import('./SVGAssets.js');
const { detectAllErrors, evaluateCircuit } = await import('../utils/circuitEvaluator.js');
const { materiData } = await import('../data/materiData.js');

let passed = 0;
function check(cond, msg) {
  assert.ok(cond, msg);
  passed++;
  console.log(`  ✅ ${msg}`);
}

// 1. Daftar komponen yang bisa ditekan (saklar/MCB/PHB) vs non-toggle (termasuk Sekring)
const expectedToggleable = ['MCB_1P', 'MCB_3P', 'PanelPHB', 'SwitchSingle', 'SwitchDouble', 'SwitchWay3', 'SwitchCross'];
const expectedNonToggle = Object.keys(COMPONENT_TYPES).filter(t => !expectedToggleable.includes(t));

check(TOGGLEABLE_COMPONENT_TYPES.size === expectedToggleable.length, `Tepat ${expectedToggleable.length} tipe komponen toggleable terdaftar`);
expectedToggleable.forEach(t => {
  check(isToggleableComponent(t) === true, `Komponen [${t}] dikenali bisa ditekan`);
});
expectedNonToggle.forEach(t => {
  check(isToggleableComponent(t) === false, `Komponen [${t}] tidak bisa ditekan (termasuk Fuse/Sekring)`);
});

// 2. ?view=preset_demo tanpa presetKey saat DOMContentLoaded -> fallback ke home tanpa error
check(typeof domListeners.DOMContentLoaded === 'function', 'Handler DOMContentLoaded terdaftar');
domListeners.DOMContentLoaded();
check(state.currentView === 'home', '?view=preset_demo tanpa presetKey jatuh ke Beranda (home)');
check(state.canvas.interactOnly === false, 'interactOnly bernilai false setelah fallback ke home');

// 3. Seluruh tombol presetKey di materiData.js valid terhadap MATERI_PRESETS dan aman disimulasikan
const presetKeysInMateri = [];
Object.values(materiData).forEach(cat => {
  (cat.sections || []).forEach(sec => {
    (sec.gridItems || []).forEach(item => {
      if (item.presetKey) presetKeysInMateri.push(item.presetKey);
    });
  });
});
check(presetKeysInMateri.length === 12, `Materi memiliki 12 tombol presetKey (terukur: ${presetKeysInMateri.length})`);

presetKeysInMateri.forEach(pk => {
  const preset = MATERI_PRESETS[pk];
  check(!!preset, `Preset [${pk}] tersedia di MATERI_PRESETS`);
  const comps = JSON.parse(JSON.stringify(preset.components));
  const wires = JSON.parse(JSON.stringify(preset.wires));
  const errs = detectAllErrors({ components: comps, wires });
  const evalRes = evaluateCircuit({ components: comps, wires });
  check(errs.length === 0 && evalRes.alerts.filter(a => a.type === 'error').length === 0, `Preset [${pk}] bebas error saat simulasi otomatis`);
});

// 4. Navigasi preset_demo dengan presetKey tidak valid -> jatuh ke home tanpa error
navigate('preset_demo', { presetKey: 'PRESET_TIDAK_ADA' });
check(state.currentView === 'home', 'navigate(preset_demo) dengan presetKey tidak valid fallback ke home');
check(state.canvas.interactOnly === false, 'interactOnly tetap false saat presetKey tidak valid');

navigate('preset_demo', {});
check(state.currentView === 'home', 'navigate(preset_demo) tanpa presetKey fallback ke home');

// 5. Navigasi preset_demo dengan presetKey valid mengaktifkan interactOnly, simulasi, dan tidak mencatat riwayat/progres
state.jobsheetProgress = { js1: 'done' };
state.troubleshootProgress = { ts_01: 'done' };
state.activeMateriId = 'komponen';
navigate('materi');
navigate('preset_demo', { presetKey: 'SwitchSingle', fromView: 'materi' });

check(state.currentView === 'preset_demo', 'navigate(preset_demo) membuka view preset_demo');
check(state.canvas.interactOnly === true, 'state.canvas.interactOnly aktif (true)');
check(state.canvas.isSimulating === true, 'Simulasi aktif otomatis di preset_demo');
check(state.canvas.activePreset && state.canvas.activePreset.key === 'SwitchSingle', 'activePreset SwitchSingle terpasang');
check(state.canvas.components.length === MATERI_PRESETS.SwitchSingle.components.length, 'Komponen preset tersalin lengkap');
check(state.presetDemoOrigin && state.presetDemoOrigin.view === 'materi', 'Asal halaman materi tersimpan');

// pushHistory di-skip saat interactOnly aktif
const histLenBefore = state.history.length;
const histIdxBefore = state.historyIndex;
state.canvas.components.push({ id: 'extra_dummy', type: 'Lamp', x: 0, y: 0, rotation: 0, state: {} });
pushHistory();
check(state.history.length === histLenBefore && state.historyIndex === histIdxBefore, 'pushHistory tidak mengubah riwayat saat interactOnly aktif');

// Progres jobsheet/troubleshoot tidak tersentuh
check(state.jobsheetProgress.js1 === 'done' && Object.keys(state.jobsheetProgress).length === 1, 'jobsheetProgress tidak berubah');
check(state.troubleshootProgress.ts_01 === 'done' && Object.keys(state.troubleshootProgress).length === 1, 'troubleshootProgress tidak berubah');

// 6. Keluar ke halaman lain membersihkan interactOnly (tidak bocor ke canvas_free / jobsheet / troubleshoot)
state.materiDibaca = ['k3lh', 'alat', 'komponen', 'sistem3fasa'];
state.jobsheetProgress = { js1: 'done', js2: 'done', js3: 'done' };
['canvas_free', 'jobsheet', 'home'].forEach(dest => {
  navigate('preset_demo', { presetKey: 'MCB_1P', fromView: 'materi' });
  check(state.canvas.interactOnly === true, `interactOnly aktif sebelum keluar ke [${dest}]`);
  navigate(dest, dest === 'jobsheet' ? { jobsheetId: 'js1' } : {});
  check(state.canvas.interactOnly === false, `interactOnly dibersihkan saat pindah ke [${dest}]`);
});

// 7. Pastikan MateriView & ComponentDetailView memanggil navigate('preset_demo') bukan 'canvas_free', sedangkan HomeScreen tetap 'canvas_free'
const readComp = (name) => fs.readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');
check(readComp('MateriView.js').includes("navigate('preset_demo'"), 'MateriView mengarahkan Coba di Simulator ke preset_demo');
check(!readComp('MateriView.js').includes("navigate('canvas_free'"), 'MateriView tidak lagi memakai canvas_free');
check(readComp('ComponentDetailView.js').includes("navigate('preset_demo'"), 'ComponentDetailView mengarahkan Coba di Simulator ke preset_demo');
check(!readComp('ComponentDetailView.js').includes("navigate('canvas_free'"), 'ComponentDetailView tidak lagi memakai canvas_free');
check(readComp('HomeScreen.js').includes("'canvas_free'") && !readComp('HomeScreen.js').includes('presetKey'), 'HomeScreen kartu Merakit Bebas tetap mengarah ke canvas_free');

console.log('------------------------------------------------------------');
console.log(`Semua pengujian Preset Demo lolos: ${passed} / ${passed}`);
console.log('🎉 PENGUJIAN PRESET DEMO BERHASIL!');
