// Preset Demo View - Kanvas pratinjau interaktif khusus tombol "Coba di Simulator"
// Siswa hanya dapat menekan komponen (saklar/MCB/PHB), menggeser, dan memperbesar/memperkecil kanvas.

import { state, navigate } from '../main.js';
import { renderLabCanvasWhenReady, applyViewportTransform, fitToView } from './LabCanvas.js';
import { playUIClick } from '../utils/audioFeedback.js';
import { getHelpButtonHTML, autoStartTour } from './TourGuide.js';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderPresetDemoView() {
  const app = document.getElementById('app');
  if (!app) return;

  const preset = state.canvas.activePreset;
  if (!preset) {
    navigate('home');
    return;
  }

  const origin = state.presetDemoOrigin || { view: 'materi', detailId: null };
  const backLabel = origin.view === 'component_detail' ? 'Kembali ke Detail' : 'Kembali ke Materi';

  const html = `
    <div class="demo-page">
      <nav class="navbar demo-navbar">
        <div class="nav-brand demo-nav-brand">
          <button type="button" class="btn-nav-back" id="btn-demo-back" data-tour="demo-back" title="${backLabel}" aria-label="${backLabel}">
            <i class="bi bi-arrow-left"></i><span class="btn-back-text"> Kembali</span>
          </button>
          <span class="nav-jobsheet-title demo-title" title="${escapeHtml(preset.label)}">
            ${escapeHtml(preset.label)}
          </span>
        </div>
        <div class="nav-actions demo-nav-actions">
          <span class="demo-status-pill" aria-label="Simulasi berjalan">
            <i class="bi bi-broadcast"></i><span class="demo-pill-text"> Simulasi Aktif</span>
          </span>
          ${getHelpButtonHTML('preset_demo')}
        </div>
      </nav>

      <div class="demo-hint-bar" id="demo-hint-bar" data-tour="demo-hint">
        <i class="bi bi-hand-index-thumb-fill" aria-hidden="true"></i>
        <span>Tekan komponen (saklar/MCB) untuk mencobanya</span>
      </div>

      <main class="lab-container demo-lab-container" id="panel-demo-canvas">
        <div class="lab-workspace demo-workspace">
          <div id="sim-blocked-banner" class="sim-blocked-banner" style="display:none;"></div>

          <div class="canvas-wrapper demo-canvas-wrapper" id="canvas-container" data-tour="demo-canvas">
            <!-- Lab Canvas dirender dinamis di sini -->
          </div>

          <div class="lab-alerts-overlay" id="alerts-overlay"></div>

          <div class="zoom-controls-floating demo-zoom-controls">
            <button type="button" class="btn-toolbar" id="btn-zoom-in" title="Zoom In" aria-label="Perbesar Tampilan (Zoom In)">+</button>
            <button type="button" class="btn-toolbar" id="btn-zoom-out" title="Zoom Out" aria-label="Perkecil Tampilan (Zoom Out)">-</button>
            <button type="button" class="btn-toolbar" id="btn-zoom-fit" title="Zoom Fit" aria-label="Sesuaikan Ukuran Tampilan (Zoom Fit)">FIT</button>
          </div>
        </div>
      </main>
    </div>
  `;

  app.innerHTML = html;
  document.body.classList.add('canvas-active');

  const canvasContainer = document.getElementById('canvas-container');
  renderLabCanvasWhenReady(canvasContainer);

  // Sesuaikan viewport otomatis sekali saat preset pertama kali dimuat agar pas di desktop & HP
  if (state.canvas._presetNeedsFit) {
    const tryInitialFit = (attempt = 0) => {
      const cc = document.getElementById('canvas-container');
      if (!cc || !cc.isConnected) return;
      if (cc.querySelector('#lab-svg')) {
        state.canvas._presetNeedsFit = false;
        fitToView(cc);
      } else if (attempt < 60) {
        requestAnimationFrame(() => tryInitialFit(attempt + 1));
      }
    };
    requestAnimationFrame(() => tryInitialFit(0));
  }

  const backBtn = document.getElementById('btn-demo-back');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      playUIClick();
      document.body.classList.remove('canvas-active');
      if (origin.view === 'component_detail' && origin.detailId) {
        navigate('component_detail', { detailId: origin.detailId, restoreScroll: true });
      } else {
        navigate('materi', { restoreScroll: true });
      }
    });
  }

  const btnZoomIn = document.getElementById('btn-zoom-in');
  if (btnZoomIn) {
    btnZoomIn.addEventListener('click', () => {
      playUIClick();
      state.canvas.zoom = Math.min(2.5, state.canvas.zoom * 1.2);
      applyViewportTransform();
    });
  }

  const btnZoomOut = document.getElementById('btn-zoom-out');
  if (btnZoomOut) {
    btnZoomOut.addEventListener('click', () => {
      playUIClick();
      state.canvas.zoom = Math.max(0.4, state.canvas.zoom / 1.2);
      applyViewportTransform();
    });
  }

  const btnZoomFit = document.getElementById('btn-zoom-fit');
  if (btnZoomFit) {
    btnZoomFit.addEventListener('click', () => {
      playUIClick();
      fitToView(document.getElementById('canvas-container'));
    });
  }

  autoStartTour('preset_demo');
}
