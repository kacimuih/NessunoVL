// Materi View Component - Virtual Lab IPL

import { materiData } from '../data/materiData.js';
import { resolveAssetUrl } from '../data/realisticAssets.js';
import { MATERI_PRESETS } from '../data/materiPresets.js';
import { updateState, state, navigate, clearSavedScroll, store } from '../main.js';
import { playUIClick } from '../utils/audioFeedback.js';
import { createElectricDeco } from './ElectricDeco.js';
import { autoStartTour, getHelpButtonHTML } from './TourGuide.js';
import { getSilhouette } from './cardSilhouettes.js';
import { markMateriRead } from '../utils/progress.js';
import { showToast } from '../utils/appDialog.js';

let _materiReadTimer = null;
let _materiReadCleanup = null;


export function renderMateriView() {
  const container = document.getElementById('app');
  const activeId = state.activeMateriId || 'k3lh';
  const activeData = materiData[activeId];
  const collapsed = Boolean(state.materiSidebarCollapsed && typeof window !== 'undefined' && window.innerWidth > 768);

  // Render header navbar
  let html = `
    <nav class="navbar">
      <div class="nav-brand">
        <button class="btn-nav-back" id="btn-back-home" data-tour="materi-back" title="Kembali ke Beranda" aria-label="Kembali ke Beranda">
          <span><i class="bi bi-arrow-left"></i></span><span class="btn-back-text"> Kembali</span>
        </button>
        <button class="materi-sb-open" id="btn-materi-sb-open" data-tour="materi-sb-toggle" title="Tampilkan Daftar Materi" aria-label="Tampilkan Daftar Materi" ${collapsed ? '' : 'hidden'}><i class="bi bi-layout-sidebar"></i></button>
        <span class="nav-title">Buku Materi IPL</span>
      </div>
      <div class="nav-actions">
        <span class="nav-meta">SMK TITL - Kelas XI</span>
        ${getHelpButtonHTML('materi')}
      </div>
    </nav>

    <div class="materi-container has-deco ${collapsed ? 'sidebar-collapsed' : ''}" id="materi-container">
      ${createElectricDeco('theory')}
      <!-- Sidebar Navigation -->
      <aside class="materi-sidebar" data-tour="materi-sidebar"${collapsed ? ' inert' : ''}>
        <div class="materi-tab-header">
          <span>Daftar Materi</span>
          <button class="materi-sb-toggle" id="btn-materi-sb-toggle" data-tour="materi-sb-toggle" title="Sembunyikan Daftar Materi" aria-label="Sembunyikan Daftar Materi" aria-expanded="${!collapsed}"><i class="bi bi-chevron-left"></i></button>
        </div>
        <ul class="materi-list">
  `;

  // Generate sidebar list
  const readSet = new Set(Array.isArray(state.materiDibaca) ? state.materiDibaca : []);
  Object.keys(materiData).forEach(key => {
    const item = materiData[key];
    const isActive = key === activeId ? 'active' : '';
    const isRead = readSet.has(key);
    const iconHtml = item.icon ? (item.icon.startsWith('bi-') ? `<i class="bi ${item.icon}"></i>` : item.icon) : '';
    html += `
      <li class="materi-item ${isActive} ${isRead ? 'is-read' : ''}" data-id="${key}">
        <span>${iconHtml}</span>
        <span>${item.title}</span>
        ${isRead ? '<i class="bi bi-check-circle-fill lock-read-icon" title="Sudah dibaca" aria-label="Sudah dibaca"></i>' : ''}
      </li>
    `;
  });

  html += `
        </ul>
      </aside>

      <!-- Main Materi Content -->
      <main class="materi-content" data-tour="materi-content">
        <article class="materi-body">
          <h2>${activeData.title}</h2>
  `;

  // Render sections
  activeData.sections.forEach(section => {
    html += `
      <section class="materi-section">
        <h3>${section.subtitle}</h3>
        ${section.content ? `<p>${section.content}</p>` : ''}
    `;

    // Render items if any
    if (section.items) {
      html += '<ul style="padding-left: 20px; margin-bottom: 20px; color: var(--text-secondary);">';
      section.items.forEach(item => {
        html += `<li style="margin-bottom: 8px; line-height: 1.5;">${item}</li>`;
      });
      html += '</ul>';
    }

    // Render grid items (Universal template for all categories)
    if (section.gridItems) {
      html += '<div class="grid-list">';
      section.gridItems.forEach((grid, gridIdx) => {
        const imgSrc = grid.imagePath ? resolveAssetUrl(grid.imagePath) : null;
        const symClass = grid.symbol ? (grid.symbol.startsWith('bi-') ? grid.symbol : `bi-${grid.symbol}`) : '';
        let placeholderHtml = '';

        if (!imgSrc && !grid.symbolPath && grid.symbol) {
          placeholderHtml = `<div class="icon-tile"><i class="bi ${symClass}"></i></div>`;
        } else if (imgSrc) {
          if (grid.symbolPath) {
            placeholderHtml = `
              <div class="alat-img-placeholder" style="display:flex; align-items:center; justify-content:center; overflow:hidden;">
                <img src="${imgSrc}" alt="${grid.name}" loading="lazy" decoding="async" width="120" height="90" style="width:100%; height:100%; object-fit:contain; border-radius:4px;" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='block';" />
                <div class="symbol-svg" style="display:none;">${grid.symbolPath}</div>
              </div>
            `;
          } else if (grid.symbol) {
            placeholderHtml = `
              <div class="alat-img-placeholder" style="display:flex; align-items:center; justify-content:center; overflow:hidden;">
                <img src="${imgSrc}" alt="${grid.name}" loading="lazy" decoding="async" width="120" height="90" style="width:100%; height:100%; object-fit:contain; border-radius:4px;" onerror="const p=this.parentElement; if(p){ p.className='icon-tile'; p.removeAttribute('style'); p.innerHTML='<i class=&quot;bi ${symClass}&quot;></i>'; }" />
              </div>
            `;
          } else {
            placeholderHtml = `
              <div class="alat-img-placeholder" style="display:flex; align-items:center; justify-content:center; overflow:hidden;">
                <img src="${imgSrc}" alt="${grid.name}" loading="lazy" decoding="async" width="120" height="90" style="width:100%; height:100%; object-fit:contain; border-radius:4px;" onerror="this.style.display='none';" />
              </div>
            `;
          }
        } else if (grid.symbolPath) {
          placeholderHtml = `
            <div class="alat-img-placeholder" style="display:flex; align-items:center; justify-content:center; overflow:hidden;">
              <div class="symbol-svg">${grid.symbolPath}</div>
            </div>
          `;
        } else if (grid.symbol) {
          placeholderHtml = `<div class="icon-tile"><i class="bi ${symClass}"></i></div>`;
        }

        const hasDetail = !!grid.detail;
        const hasPreset = !!(grid.presetKey && MATERI_PRESETS && MATERI_PRESETS[grid.presetKey]);

        let actionsHtml = '';
        if (hasDetail || hasPreset) {
          actionsHtml = `
            <div class="alat-actions">
              ${hasDetail ? `<button class="btn-baca-selengkapnya btn-alat-secondary" data-detail-id="${grid.detailId}"><i class="bi bi-book-half"></i> Baca Selengkapnya</button>` : ''}
              ${hasPreset ? `<button class="btn-accent btn-try-simulator btn-alat-primary" data-preset="${grid.presetKey}"><i class="bi bi-wrench-adjustable"></i> Coba di Simulator</button>` : ''}
            </div>
          `;
        }

        html += `
          <div class="alat-card" data-sil="${grid.detailId || activeId}" ${grid.detail ? `id="card-${grid.detailId}" data-detail-id="${grid.detailId}"` : ''} ${grid.detail ? 'style="cursor:pointer;"' : ''}>
            ${getSilhouette(grid.detailId) || getSilhouette(activeId)}
            ${placeholderHtml}
            <h4>${grid.name}</h4>
            <p>${grid.desc}</p>
            ${actionsHtml}
          </div>
        `;
      });
      html += '</div>';
    }

    html += `</section>`;
  });

  html += `
        </article>
      </main>
    </div>
  `;

  container.innerHTML = html;

  // Add event listeners
  document.getElementById('btn-back-home').addEventListener('click', () => {
    navigate('home', { restoreScroll: true });
  });

  // Minimize / restore sidebar (desktop only)
  const materiContainer = document.getElementById('materi-container');
  const asideSidebar = container.querySelector('.materi-sidebar');
  const toggleBtn = document.getElementById('btn-materi-sb-toggle');
  const openBtn = document.getElementById('btn-materi-sb-open');

  function setSidebarCollapsed(next) {
    state.materiSidebarCollapsed = next;
    store.set('materiSidebarCollapsed', String(next));

    if (materiContainer) {
      materiContainer.classList.toggle('sidebar-collapsed', next);
    }
    if (asideSidebar) {
      if (next) {
        asideSidebar.setAttribute('inert', '');
      } else {
        asideSidebar.removeAttribute('inert');
      }
    }
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-expanded', String(!next));
    }
    if (openBtn) {
      if (next) {
        openBtn.removeAttribute('hidden');
      } else {
        openBtn.setAttribute('hidden', '');
      }
    }
    playUIClick();
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      setSidebarCollapsed(true);
    });
  }
  if (openBtn) {
    openBtn.addEventListener('click', () => {
      setSidebarCollapsed(false);
    });
  }

  const items = container.querySelectorAll('.materi-item');
  items.forEach(item => {
    item.addEventListener('click', (e) => {
      playUIClick();
      const targetId = e.currentTarget.getAttribute('data-id');
      updateState({ activeMateriId: targetId });
      clearSavedScroll('materi|||');
      const contentEl = document.querySelector('.materi-content');
      if (contentEl) contentEl.scrollTop = 0;
      window.scrollTo(0, 0);
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      if (window.innerWidth <= 768) {
        if (contentEl) {
          contentEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
  });

  const tryBtns = container.querySelectorAll('.btn-try-simulator');
  tryBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const presetKey = btn.getAttribute('data-preset');
      if (presetKey) {
        const card = btn.closest('.alat-card[data-detail-id]');
        if (card) {
          state.lastOpenedItemId = card.getAttribute('data-detail-id');
        }
        navigate('preset_demo', { presetKey, fromView: 'materi' });
      }
    });
  });

  // Event listeners for detail page
  const detailCards = container.querySelectorAll('.alat-card[data-detail-id]');
  detailCards.forEach(card => {
    card.addEventListener('click', (e) => {
      if (e.target.closest('.btn-try-simulator')) return;
      const detailId = card.getAttribute('data-detail-id');
      const item = findGridItemDetail(detailId);
      if (item) {
        playUIClick();
        state.lastOpenedItemId = detailId;
        navigate('component_detail', { detailId });
      }
    });
  });

  const bacaBtns = container.querySelectorAll('.btn-baca-selengkapnya');
  bacaBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const detailId = btn.getAttribute('data-detail-id');
      const item = findGridItemDetail(detailId);
      if (item) {
        playUIClick();
        state.lastOpenedItemId = detailId;
        navigate('component_detail', { detailId });
      }
    });
  });

  // Pencatatan modul "dibaca": bila digulir mendekati bawah atau dibuka minimal 5 detik
  if (_materiReadTimer) {
    clearTimeout(_materiReadTimer);
    _materiReadTimer = null;
  }
  if (typeof _materiReadCleanup === 'function') {
    _materiReadCleanup();
    _materiReadCleanup = null;
  }

  if (!readSet.has(activeId)) {
    const contentEl = container.querySelector('.materi-content');
    const stopTracking = () => {
      if (_materiReadTimer) {
        clearTimeout(_materiReadTimer);
        _materiReadTimer = null;
      }
      if (contentEl) contentEl.removeEventListener('scroll', onScrollCheck);
      if (typeof window !== 'undefined') window.removeEventListener('scroll', onScrollCheck);
    };

    const completeRead = () => {
      stopTracking();
      if (!container.isConnected || state.currentView !== 'materi' || state.activeMateriId !== activeId) {
        return;
      }
      const res = markMateriRead(activeId);
      if (res.added) {
        const li = container.querySelector(`.materi-item[data-id="${activeId}"]`);
        if (li && !li.classList.contains('is-read')) {
          li.classList.add('is-read');
          const icon = document.createElement('i');
          icon.className = 'bi bi-check-circle-fill lock-read-icon';
          icon.title = 'Sudah dibaca';
          icon.setAttribute('aria-label', 'Sudah dibaca');
          li.appendChild(icon);
        }
        if (res.newlyUnlocked && res.newlyUnlocked.length > 0) {
          res.newlyUnlocked.forEach(st => showToast(`Fitur ${st.label} terbuka!`, 3400));
        } else {
          showToast(`Modul "${activeData?.title || activeId}" selesai dibaca`, 2200);
        }
      }
    };

    const onScrollCheck = () => {
      if (!container.isConnected || state.currentView !== 'materi' || state.activeMateriId !== activeId) {
        stopTracking();
        return;
      }
      const desktopScrollable = contentEl && (contentEl.scrollHeight - contentEl.clientHeight > 40);
      if (desktopScrollable && contentEl.scrollTop + contentEl.clientHeight >= contentEl.scrollHeight - 40) {
        completeRead();
        return;
      }
      const docEl = document.documentElement;
      const mobileScrollable = docEl && (docEl.scrollHeight - window.innerHeight > 40);
      if (mobileScrollable && (window.scrollY || docEl.scrollTop || 0) + window.innerHeight >= docEl.scrollHeight - 60) {
        completeRead();
      }
    };

    if (contentEl) contentEl.addEventListener('scroll', onScrollCheck, { passive: true });
    if (typeof window !== 'undefined') window.addEventListener('scroll', onScrollCheck, { passive: true });
    _materiReadTimer = setTimeout(completeRead, 5000);
    _materiReadCleanup = stopTracking;
  }

  // Tur otomatis Teori Singkat
  autoStartTour('materi');
}

export function findGridItemDetail(detailId) {
  if (!detailId) return null;
  for (const key of Object.keys(materiData)) {
    const cat = materiData[key];
    if (cat.sections) {
      for (const sec of cat.sections) {
        if (sec.gridItems) {
          const found = sec.gridItems.find(item => item.detailId === detailId);
          if (found) return found;
        }
      }
    }
  }
  return null;
}

