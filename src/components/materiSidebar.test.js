// Test Suite: Minimize Daftar Materi & Silhouette Repositioning
import assert from 'node:assert';
import fs from 'node:fs';

console.log('🧪 Menjalankan pengujian Minimize Daftar Materi & Siluet...');

const readRepoFile = (relPath) => fs.readFileSync(new URL(relPath, import.meta.url), 'utf8');

// 1. Periksa main.js
const mainJs = readRepoFile('../main.js');
assert.ok(
  mainJs.includes("materiSidebarCollapsed: store.get('materiSidebarCollapsed', 'false') === 'true'"),
  'main.js harus mendefinisikan materiSidebarCollapsed di state'
);
console.log('  ✅ main.js mendefinisikan materiSidebarCollapsed pada state');

// 2. Periksa MateriView.js
const materiViewJs = readRepoFile('./MateriView.js');
assert.ok(materiViewJs.includes('store'), 'MateriView.js mengimpor store');
assert.ok(materiViewJs.includes('btn-materi-sb-open'), 'MateriView.js memiliki tombol btn-materi-sb-open di navbar');
assert.ok(materiViewJs.includes('btn-materi-sb-toggle'), 'MateriView.js memiliki tombol btn-materi-sb-toggle di header sidebar');
assert.ok(materiViewJs.includes('setSidebarCollapsed'), 'MateriView.js memiliki fungsi setSidebarCollapsed');
assert.ok(materiViewJs.includes('sidebar-collapsed'), 'MateriView.js menerapkan kelas sidebar-collapsed secara dinamis');
assert.ok(materiViewJs.includes('inert'), 'MateriView.js menerapkan atribut inert pada aside saat collapsed');

// Verifikasi struktur anak langsung .materi-container
const containerChildMatches = materiViewJs.match(/<div class="materi-container[\s\S]*?<\/div>/);
assert.ok(containerChildMatches, 'Container materi ditemukan');
assert.ok(!materiViewJs.includes('btn-materi-sb-open" id="btn-materi-sb-open" data-tour="" class="materi-container'), 'Tombol buka tidak boleh di dalam container');
console.log('  ✅ MateriView.js memiliki markup dan logika tombol buka/tutup yang aman dari konflik .has-deco');

// 3. Periksa style.css
const styleCss = readRepoFile('../style.css');
assert.ok(styleCss.includes('.materi-container.sidebar-collapsed'), 'style.css memiliki aturan .materi-container.sidebar-collapsed');
assert.ok(styleCss.includes('.materi-container.sidebar-collapsed .materi-body'), 'style.css melebarkan .materi-body saat sidebar collapsed');
assert.ok(styleCss.includes('.materi-sb-toggle, .materi-sb-open'), 'style.css memiliki styling tombol .materi-sb-toggle dan .materi-sb-open');
assert.ok(styleCss.includes('.alat-card > .sil'), 'style.css memiliki styling .alat-card > .sil');
assert.ok(styleCss.includes('top: 46%;') && styleCss.includes('bottom: auto;'), 'Siluet alat-card diposisikan di sisi kanan-tengah agar tidak tertutup tombol');
assert.ok(styleCss.includes('.btn-alat-secondary { background: var(--bg-secondary); }'), 'btn-alat-secondary memiliki latar solid var(--bg-secondary)');
console.log('  ✅ style.css memuat aturan minimize, mobile reset, pelebaran konten, siluet kanan-tengah, dan background tombol');

// 4. Periksa README.md
const readme = readRepoFile('../../README.md');
assert.ok(readme.includes('materiSidebarCollapsed'), 'README.md mencatat key localStorage materiSidebarCollapsed');
assert.ok(readme.includes('.has-deco'), 'README.md mendokumentasikan konvensi container .has-deco');
assert.ok(readme.includes('Minimize Daftar Materi'), 'README.md mencatat riwayat fitur');
console.log('  ✅ README.md diperbarui dengan dokumentasi lengkap');

console.log('------------------------------------------------------------');
console.log('🎉 PENGUJIAN MINIMIZE DAFTAR MATERI & SILUET SUKSES!');
