// Main Application Routing and State Management - Virtual Lab IPL

import { renderSplashScreen } from './components/SplashScreen.js';
import { renderHomeScreen } from './components/HomeScreen.js';
import { renderMateriView } from './components/MateriView.js';
import { renderJobsheetView } from './components/JobsheetView.js';
import { renderTroubleshootView } from './components/TroubleshootView.js';
import { renderSettingsView } from './components/SettingsView.js';
import { renderComponentDetailPage } from './components/ComponentDetailView.js';
import { renderPresetDemoView } from './components/PresetDemoView.js';
import { MATERI_PRESETS } from './data/materiPresets.js';
import { TROUBLESHOOT_SCENARIOS } from './data/troubleshootData.js';
import { resetAnnouncedErrorAlerts, disposeLabCanvas } from './components/LabCanvas.js';
import { playUIClick } from './utils/audioFeedback.js';
import { showToast } from './utils/appDialog.js';
import {
  bindProgressContext,
  initProgressFromStore,
  isViewAllowed,
  getLockMessage,
  resetAllLearningProgress
} from './utils/progress.js';

// Safe localStorage wrapper
export const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : v;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, v);
    } catch {
      /* abaikan: penyimpanan diblokir */
    }
  },
  getJSON(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : (JSON.parse(v) ?? d);
    } catch {
      return d;
    }
  },
};

// Global Background Music (BGM) instance
export const bgmAudio = new Audio();
bgmAudio.loop = true;
bgmAudio.preload = 'none';
bgmAudio.volume = 0; // diatur ulang oleh applyBgmSettings()

export function applyBgmSettings() {
  bgmAudio.volume = (state.bgmEnabled ? state.bgmVolume : 0) / 100;
  if (!state.bgmEnabled && !bgmAudio.paused) {
    bgmAudio.pause();
  } else if (state.bgmEnabled && bgmAudio.paused) {
    if (!bgmAudio.src) {
      bgmAudio.src = 'src/assets/audio/bgm.mp3';
    }
    bgmAudio.play().catch(() => {});
  }
}

// Fallback jika file audio belum ada / gagal dimuat
bgmAudio.addEventListener('error', () => {
  console.warn('File BGM belum tersedia atau gagal dimuat — BGM dinonaktifkan sementara.');
});

// Global application state
export const state = {
  currentView: (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('view')) || 'splash', // 'splash', 'home', 'materi', 'component_detail', 'jobsheet', 'canvas_free', 'preset_demo', 'troubleshoot', 'settings'
  theme: store.get('theme', 'dark'),
  fontSize: store.get('fontSize', 'medium'),
  volume: parseInt(store.get('volume', '50'), 10) || 50,
  bgmEnabled: store.get('bgmEnabled', 'true') !== 'false', // default: true (nyala)
  bgmVolume: parseInt(store.get('bgmVolume', '40'), 10) || 40,
  
  // Last opened item ID (for scroll fallback when returning to list/parent)
  lastOpenedItemId: null,

  // Materi State
  activeMateriId: 'k3lh',
  activeComponentDetailId: null,
  materiSidebarCollapsed: store.get('materiSidebarCollapsed', 'false') === 'true',
  presetDemoOrigin: null, // { view: 'materi' | 'component_detail', detailId: string | null }
  
  // Jobsheet State
  activeJobsheetId: null, // null means "Free Mode" if view is 'canvas_free'
  jobsheetProgress: store.getJSON('jobsheetProgress', {}),
  // Validation results keyed by jobsheet ID, persists across re-renders
  jobsheetValidation: {}, // { [jsId]: { checked: bool, success: bool, message: string } }
  
  // Trouble Shoot State
  activeTroubleshootId: null,
  troubleshootProgress: store.getJSON('troubleshootProgress', {}),
  troubleshootState: {
    currentHintIndex: 0,
    solutionRevealed: false
  },

  // Progressive Stage Lock & Teacher Mode State
  materiDibaca: [],
  unlockedSeen: [],
  lockedSeen: [],
  unlockAnimDone: [],
  unlockAll: false,
  teacherPinHash: '',

  // Lab Canvas & Wiring State
  canvas: {
    components: [], // { id, type, x, y, rotation, state: { on: false } }
    wires: [],      // { id, color, path: [{x, y}, ...], from: { type: 'pin'|'wire', ... }, to: { type: 'pin'|'wire', ... } }
    pan: { x: 0, y: 0 },
    zoom: 1,
    selectedId: null, // ID of selected component or wire
    selectedType: null, // 'component' or 'wire'
    isSimulating: false,
    alerts: [], // [{ id, type: 'error'|'warning'|'success', title, text }]
    blockingErrors: [],
    highlightedComponentIds: [],
    viewMode: store.get('viewMode', 'schematic'), // 'schematic' | 'realistic'
    showGrid: store.get('showGrid', 'true') !== 'false',
    snapToGrid: store.get('snapToGrid', 'true') !== 'false',
    wireMode: store.get('wireMode', 'ortho'), // 'ortho' | 'free'
    activePreset: null,
    interactOnly: false,
  },


  
  // History for Undo/Redo
  history: [],
  historyIndex: -1
};

bindProgressContext(state, store);
initProgressFromStore(state, store);

// Initialize app-level styles based on theme
function applyInitialTheme() {
  if (state.theme === 'light') {
    document.body.classList.add('theme-light');
    document.body.classList.remove('theme-dark');
  } else {
    document.body.classList.remove('theme-light');
    document.body.classList.add('theme-dark');
  }
}

// Update state and trigger re-render of current view
export function updateState(updater) {
  if (typeof updater === 'function') {
    updater(state);
  } else {
    Object.assign(state, updater);
  }
  renderView();
}

// Router to switch views
export function navigate(view, extras = {}) {
  // Resolve valid target view for preset_demo before guard & canvas initialization
  let targetView = view;
  let presetData = null;
  if (view === 'preset_demo') {
    if (extras.presetKey && MATERI_PRESETS[extras.presetKey]) {
      presetData = MATERI_PRESETS[extras.presetKey];
    } else {
      targetView = 'home';
    }
  }

  // Guard kunci fitur bertahap di satu tempat (semua akses mengikuti syarat tahap)
  if (!isViewAllowed(targetView, extras)) {
    playUIClick();
    showToast(getLockMessage(targetView, extras), 3200);
    return false;
  }

  if (extras.restoreScroll) {
    _pendingRestoreScroll = true;
  }

  // Save settings or progress before navigating if needed
  saveProgress();

  const prevView = state.currentView;
  const prevDetailId = state.activeComponentDetailId;

  const prevIsCanvas = prevView === 'canvas_free' ||
    prevView === 'preset_demo' ||
    (prevView === 'jobsheet' && state.activeJobsheetId) ||
    (prevView === 'troubleshoot' && state.activeTroubleshootId);
  const nextIsCanvas = targetView === 'canvas_free' ||
    targetView === 'preset_demo' ||
    (targetView === 'jobsheet' && extras.jobsheetId) ||
    (targetView === 'troubleshoot' && extras.scenarioId);

  if (prevIsCanvas && !nextIsCanvas) {
    disposeLabCanvas();
  }

  // Play UI click except when entering Jobsheet or Free Mode canvas
  const isEnteringCanvas = (targetView === 'canvas_free') || (targetView === 'preset_demo') || (targetView === 'jobsheet' && extras.jobsheetId);
  if (!isEnteringCanvas) {
    playUIClick();
  }

  state.currentView = targetView;

  // Configure states based on view
  if (targetView === 'preset_demo' && presetData) {
    state.activeJobsheetId = null;
    state.presetDemoOrigin = extras.fromView
      ? { view: extras.fromView, detailId: extras.detailId || null }
      : (prevView === 'component_detail'
          ? { view: 'component_detail', detailId: prevDetailId || null }
          : { view: 'materi', detailId: null });

    resetCanvasState({ skipPowerSource: true });
    state.canvas.components = JSON.parse(JSON.stringify(presetData.components));
    state.canvas.wires = JSON.parse(JSON.stringify(presetData.wires));
    state.canvas.activePreset = {
      key: extras.presetKey,
      label: presetData.label
    };
    state.canvas.interactOnly = true;
    state.canvas.isSimulating = true;
    state.canvas._presetNeedsFit = true;
  } else if (targetView === 'canvas_free') {
    state.activeJobsheetId = null;
    resetCanvasState();

    if (extras.presetKey && MATERI_PRESETS[extras.presetKey]) {
      const preset = MATERI_PRESETS[extras.presetKey];
      state.canvas.components = JSON.parse(JSON.stringify(preset.components));
      state.canvas.wires = JSON.parse(JSON.stringify(preset.wires));
      state.canvas.activePreset = {
        key: extras.presetKey,
        label: preset.label
      };
    } else {
      state.canvas.activePreset = null;
    }
  } else if (targetView === 'jobsheet') {
    // If opening jobsheets, use specific jobsheetId if provided; otherwise null to show selection list
    if (extras.jobsheetId) {
      state.activeJobsheetId = extras.jobsheetId;
    } else {
      state.activeJobsheetId = null;
    }
    resetCanvasState();
  } else if (targetView === 'troubleshoot') {
    if (extras.scenarioId) {
      state.activeTroubleshootId = extras.scenarioId;
      resetCanvasState();
      const scenario = TROUBLESHOOT_SCENARIOS.find(s => s.id === extras.scenarioId);
      if (scenario) {
        state.canvas.components = JSON.parse(JSON.stringify(scenario.initialComponents));
        state.canvas.wires = JSON.parse(JSON.stringify(scenario.initialWires));
        state.troubleshootState = { currentHintIndex: 0, solutionRevealed: false };
      }
    } else {
      state.activeTroubleshootId = null;
      state.canvas.interactOnly = false;
    }
  } else {
    state.canvas.interactOnly = false;
    if (targetView === 'component_detail') {
      state.activeComponentDetailId = extras.detailId || null;
    }
  }

  // Record history baseline for editable canvas views (not for interactOnly preset_demo)
  if (targetView === 'canvas_free' || targetView === 'jobsheet' || (targetView === 'troubleshoot' && state.activeTroubleshootId)) {
    initHistory();
  }

  renderView();
}

// Reset canvas variables for a clean slate
function resetCanvasState(options = {}) {
  resetAnnouncedErrorAlerts();
  const currentViewMode = state.canvas ? (state.canvas.viewMode || 'schematic') : 'schematic';
  const currentShowGrid = state.canvas ? (state.canvas.showGrid !== false) : true;
  const currentSnapToGrid = state.canvas ? (state.canvas.snapToGrid !== false) : true;
  const currentWireMode = state.canvas ? (state.canvas.wireMode || 'ortho') : 'ortho';
  state.canvas.components = [];
  state.canvas.wires = [];
  state.canvas.pan = { x: 0, y: 0 };
  state.canvas.zoom = 1;
  state.canvas.selectedId = null;
  state.canvas.selectedType = null;
  state.canvas.isSimulating = false;
  state.canvas.alerts = [];
  state.canvas.blockingErrors = [];
  state.canvas.highlightedComponentIds = [];
  state.canvas.viewMode = currentViewMode;
  state.canvas.showGrid = currentShowGrid;
  state.canvas.snapToGrid = currentSnapToGrid;
  state.canvas.wireMode = currentWireMode;
  state.canvas.activePreset = null;
  state.canvas.interactOnly = false;
  state.canvas._presetNeedsFit = false;
  
  // Add initial power source depending on jobsheet (skip for troubleshoot & preset_demo)
  if (!options.skipPowerSource && state.currentView !== 'troubleshoot') {
    initPowerSource();
  }
}


// Place initial power source automatically on canvas load
export function initPowerSource() {
  if (state.activeJobsheetId === 'js8') {
    // 3-Phase Jobsheet needs 3-Phase Source
    state.canvas.components.push({
      id: 'src_3p',
      type: 'Source_3P',
      x: 80,
      y: 180,
      rotation: 0,
      state: {}
    });
  } else {
    // Other jobsheets and Free Mode need 1-Phase Source
    state.canvas.components.push({
      id: 'src_1p',
      type: 'Source_1P',
      x: 80,
      y: 200,
      rotation: 0,
      state: {}
    });
  }
}

// Save data to localStorage via safe store wrapper
export function saveProgress() {
  store.set('theme', state.theme);
  store.set('fontSize', state.fontSize);
  store.set('volume', state.volume.toString());
  store.set('bgmEnabled', state.bgmEnabled.toString());
  store.set('bgmVolume', state.bgmVolume.toString());
  store.set('jobsheetProgress', JSON.stringify(state.jobsheetProgress));
  store.set('troubleshootProgress', JSON.stringify(state.troubleshootProgress || {}));
  if (state.canvas && state.canvas.viewMode) {
    store.set('viewMode', state.canvas.viewMode);
  }
}


// Clear all data
export function resetAllProgress() {
  resetAllLearningProgress(state, store);
  saveProgress();
  navigate('home');
}

// --- Canvas Undo/Redo History Manager ---
export function initHistory() {
  state.history = [JSON.stringify({
    components: state.canvas.components,
    wires: state.canvas.wires
  })];
  state.historyIndex = 0;
}

export function pushHistory() {
  if (state.canvas && state.canvas.interactOnly) {
    return;
  }
  // Slice any forward history if we were in middle of undo
  if (state.historyIndex < state.history.length - 1) {
    state.history = state.history.slice(0, state.historyIndex + 1);
  }
  
  const snapshot = JSON.stringify({
    components: state.canvas.components,
    wires: state.canvas.wires
  });

  // Only push if different from last snapshot
  if (snapshot !== state.history[state.historyIndex]) {
    state.history.push(snapshot);
    state.historyIndex++;
    
    // Cap history size to 50 items
    if (state.history.length > 50) {
      state.history.shift();
      state.historyIndex--;
    }
  }
}

export function undo() {
  if (state.historyIndex > 0) {
    state.historyIndex--;
    const snapshot = JSON.parse(state.history[state.historyIndex]);
    state.canvas.components = snapshot.components;
    state.canvas.wires = snapshot.wires;
    state.canvas.selectedId = null;
    state.canvas.selectedType = null;
    state.canvas.alerts = [];
    state.canvas.blockingErrors = [];
    renderView();
  }
}

export function redo() {
  if (state.historyIndex < state.history.length - 1) {
    state.historyIndex++;
    const snapshot = JSON.parse(state.history[state.historyIndex]);
    state.canvas.components = snapshot.components;
    state.canvas.wires = snapshot.wires;
    state.canvas.selectedId = null;
    state.canvas.selectedType = null;
    state.canvas.alerts = [];
    state.canvas.blockingErrors = [];
    renderView();
  }
}


// --- Core Renderer ---
function renderViewInternal() {
  const view = state.currentView;

  const guardExtras = view === 'jobsheet' && state.activeJobsheetId
    ? { jobsheetId: state.activeJobsheetId }
    : {};
  if (!isViewAllowed(view, guardExtras)) {
    state.currentView = 'home';
    state.activeJobsheetId = null;
    state.activeTroubleshootId = null;
    state.canvas.interactOnly = false;
    renderHomeScreen();
    return;
  }
  
  if (view === 'splash') {
    renderSplashScreen();
    return;
  }
  if (view === 'home') {
    renderHomeScreen();
  } else if (view === 'materi') {
    renderMateriView();
  } else if (view === 'jobsheet' || view === 'canvas_free') {
    renderJobsheetView();
  } else if (view === 'preset_demo') {
    if (!state.canvas.activePreset || !MATERI_PRESETS[state.canvas.activePreset.key]) {
      state.currentView = 'home';
      state.canvas.interactOnly = false;
      renderHomeScreen();
      return;
    }
    renderPresetDemoView();
  } else if (view === 'troubleshoot') {
    renderTroubleshootView();
  } else if (view === 'settings') {
    renderSettingsView();
  } else if (view === 'component_detail') {
    renderComponentDetailPage(state.activeComponentDetailId);
  }
}

// --- Scroll Position Management ---
export const scrollPositions = new Map();
let _pendingRestoreScroll = false;

const SCROLL_CONTAINERS = [
  '.materi-content',
  '.materi-sidebar',
  '.materi-container',
  '.component-detail-page',
  '.jobsheet-sidebar',
  '.jobsheet-selection-page',
  '.home-container',
  '.settings-container'
];

export function clearSavedScroll(viewKey) {
  if (viewKey) {
    scrollPositions.delete(viewKey);
  }
}

function captureScrollPosition(viewKey) {
  if (!viewKey) return;
  const winY = window.scrollY || window.pageYOffset || (document.documentElement ? document.documentElement.scrollTop : 0) || (document.body ? document.body.scrollTop : 0) || 0;
  const containers = {};
  SCROLL_CONTAINERS.forEach(sel => {
    const el = document.querySelector(sel);
    if (el && el.scrollTop > 0) {
      containers[sel] = el.scrollTop;
    }
  });
  scrollPositions.set(viewKey, {
    window: winY,
    containers
  });
}

function isBackNavigation(prevKey, nextKey) {
  if (!prevKey || !nextKey) return false;
  const [prevView, prevDetailId, prevJsId, prevTsId] = prevKey.split('|');
  const [nextView, nextDetailId, nextJsId, nextTsId] = nextKey.split('|');

  // Pratinjau preset -> Materi / Detail komponen
  if (prevView === 'preset_demo' && (nextView === 'materi' || nextView === 'component_detail')) return true;

  // Detail komponen -> Materi
  if (prevView === 'component_detail' && nextView === 'materi') return true;

  // Workspace Jobsheet -> Daftar Jobsheet
  if (prevView === 'jobsheet' && prevJsId && nextView === 'jobsheet' && !nextJsId) return true;

  // Workspace Troubleshoot -> Daftar Troubleshoot
  if (prevView === 'troubleshoot' && prevTsId && nextView === 'troubleshoot' && !nextTsId) return true;

  // Sub-halaman manapun -> Home (kecuali splash -> home)
  if (nextView === 'home' && prevView !== 'home' && prevView !== 'splash') return true;

  return false;
}

function resetScroll() {
  window.scrollTo(0, 0);
  if (document.documentElement) document.documentElement.scrollTop = 0;
  if (document.body) document.body.scrollTop = 0;
  SCROLL_CONTAINERS.forEach(sel => {
    document.querySelectorAll(sel).forEach(el => { el.scrollTop = 0; });
  });
}

function applyScrollPosition(savedPos, targetKey) {
  const restore = () => {
    if (savedPos) {
      if (savedPos.window !== undefined) {
        window.scrollTo(0, savedPos.window);
        if (document.documentElement) document.documentElement.scrollTop = savedPos.window;
        if (document.body) document.body.scrollTop = savedPos.window;
      }
      if (savedPos.containers) {
        Object.entries(savedPos.containers).forEach(([sel, top]) => {
          const el = document.querySelector(sel);
          if (el) el.scrollTop = top;
        });
      }
    }

    // Fallback: periksa visibilitas kartu terakhir yang dibuka
    if (state.lastOpenedItemId) {
      const id = state.lastOpenedItemId;
      const card = document.getElementById(`card-${id}`) ||
                   document.querySelector(`[data-detail-id="${id}"]`) ||
                   document.querySelector(`[data-id="${id}"]`) ||
                   document.getElementById(id);
      if (card) {
        const rect = card.getBoundingClientRect();
        const winH = window.innerHeight || document.documentElement.clientHeight;
        const inView = rect.top >= 0 && rect.bottom <= winH;
        if (!inView) {
          card.scrollIntoView({ block: 'center', behavior: 'auto' });
        }
      }
    }
  };

  // 1. Sinkron segera setelah DOM dirender
  restore();

  // 2. Double rAF agar layout browser tuntas
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      restore();
    });
  });

  // 3. Timeout pelengkap (150ms) untuk mengantisipasi gambar atau widget dinamis
  setTimeout(() => {
    restore();
    state.lastOpenedItemId = null;
  }, 150);
}

let _lastViewKey = null;

export function renderView() {
  const key = [state.currentView, state.activeComponentDetailId || '', state.activeJobsheetId || '', state.activeTroubleshootId || ''].join('|');
  const viewChanged = key !== _lastViewKey;
  const oldKey = _lastViewKey;

  if (viewChanged && oldKey) {
    captureScrollPosition(oldKey);
  }

  const isBack = _pendingRestoreScroll || isBackNavigation(oldKey, key);
  _pendingRestoreScroll = false;

  _lastViewKey = key;

  renderViewInternal();

  if (viewChanged) {
    const isCanvasView = state.currentView === 'canvas_free' ||
      state.currentView === 'preset_demo' ||
      (state.currentView === 'jobsheet' && state.activeJobsheetId) ||
      (state.currentView === 'troubleshoot' && state.activeTroubleshootId);
    if (!isCanvasView) {
      document.body.classList.remove('canvas-active');
      disposeLabCanvas();
    }

    if (isBack && scrollPositions.has(key)) {
      applyScrollPosition(scrollPositions.get(key), key);
    } else {
      resetScroll();
      scrollPositions.delete(key);
    }
  }
}

// Initialize Application on Window Load
window.addEventListener('DOMContentLoaded', () => {
  const initialExtras = state.currentView === 'jobsheet' && state.activeJobsheetId
    ? { jobsheetId: state.activeJobsheetId }
    : {};
  const invalidPreset = state.currentView === 'preset_demo' &&
    (!state.canvas.activePreset || !MATERI_PRESETS[state.canvas.activePreset.key]);

  if (invalidPreset || !isViewAllowed(state.currentView, initialExtras)) {
    state.currentView = 'home';
    state.activeJobsheetId = null;
    state.activeTroubleshootId = null;
    state.canvas.interactOnly = false;
  }
  applyInitialTheme();
  renderView();
});
