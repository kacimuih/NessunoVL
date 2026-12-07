// Test Suite: Local Fonts, Font Ready Canvas Guard, & Eager Asset Preloading
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const fromRoot = (relPath) => path.resolve(ROOT_DIR, relPath);

console.log('🧪 Menjalankan pengujian Font Lokal, Fallback SVG, dan Preload Aset...');

// 1. Verifikasi file font lokal tersedia dan tidak kosong
const fontFiles = [
  fromRoot('src/assets/fonts/outfit.woff2'),
  fromRoot('src/assets/fonts/bootstrap-icons.woff2'),
  fromRoot('src/assets/fonts/bootstrap-icons.min.css')
];
for (const file of fontFiles) {
  assert.ok(fs.existsSync(file), `File font lokal harus ada: ${file}`);
  assert.ok(fs.statSync(file).size > 1024, `File font lokal tidak boleh kosong: ${file}`);
}
console.log('  ✅ Semua file font lokal (outfit.woff2, bootstrap-icons.woff2, bootstrap-icons.min.css) tersedia');

// 2. Verifikasi bootstrap-icons.min.css mengarah ke file lokal tanpa CDN/query string
const biCss = fs.readFileSync(fromRoot('src/assets/fonts/bootstrap-icons.min.css'), 'utf8');
assert.ok(biCss.includes('url("bootstrap-icons.woff2") format("woff2")'), 'bootstrap-icons.min.css harus mengarah ke bootstrap-icons.woff2 lokal');
assert.ok(!biCss.includes('fonts/bootstrap-icons.woff2?'), 'bootstrap-icons.min.css tidak boleh mengandung path CDN lama');
console.log('  ✅ bootstrap-icons.min.css mengarah ke bootstrap-icons.woff2 lokal');

// 3. Verifikasi index.html: preload lokal, tanpa Google Fonts / jsdelivr CDN
const indexHtml = fs.readFileSync(fromRoot('index.html'), 'utf8');
assert.ok(!indexHtml.includes('fonts.googleapis.com'), 'index.html tidak boleh memuat Google Fonts');
assert.ok(!indexHtml.includes('fonts.gstatic.com'), 'index.html tidak boleh memuat fonts.gstatic.com');
assert.ok(!indexHtml.includes('cdn.jsdelivr.net'), 'index.html tidak boleh memuat Bootstrap Icons dari CDN');
assert.ok(indexHtml.includes('href="src/assets/fonts/outfit.woff2"'), 'index.html harus melakukan preload outfit.woff2');
assert.ok(indexHtml.includes('href="src/assets/fonts/bootstrap-icons.woff2"'), 'index.html harus melakukan preload bootstrap-icons.woff2');
assert.ok(indexHtml.includes('href="src/assets/fonts/bootstrap-icons.min.css"'), 'index.html harus memuat bootstrap-icons.min.css lokal');
console.log('  ✅ index.html bersih dari CDN dan melakukan preload font lokal');

// 4. Verifikasi style.css: @font-face Outfit dan fallback teks SVG kanvas
const styleCss = fs.readFileSync(fromRoot('src/style.css'), 'utf8');
assert.ok(styleCss.includes("src: url('assets/fonts/outfit.woff2') format('woff2');"), 'style.css harus mendeklarasikan @font-face Outfit lokal');
assert.ok(styleCss.includes('font-display: swap;'), 'style.css harus menggunakan font-display: swap');
assert.ok(styleCss.includes('.interactive-canvas text') && styleCss.includes('.svg-component-node text'), 'style.css harus memberi fallback font-family tegas pada teks SVG kanvas');
console.log('  ✅ style.css memiliki @font-face Outfit lokal dan fallback tegas untuk teks SVG');

// 5. Verifikasi SVGAssets.js: loading="eager" dan tetap menjaga onerror
const svgAssets = fs.readFileSync(fromRoot('src/components/SVGAssets.js'), 'utf8');
assert.ok(!svgAssets.includes('loading="lazy"'), 'SVGAssets.js tidak boleh memakai loading="lazy" pada gambar kanvas');
assert.ok(svgAssets.includes('loading="eager"'), 'SVGAssets.js harus memakai loading="eager" pada gambar kanvas');
assert.ok(svgAssets.includes('onerror='), 'SVGAssets.js harus tetap mempertahankan handler fallback onerror');
console.log('  ✅ SVGAssets.js memakai loading="eager" dengan fallback onerror utuh');

// 6. Verifikasi realisticAssets.js dan LabCanvas.js: preloadRealisticAssets & renderLabCanvasWhenReady
const realisticAssets = fs.readFileSync(fromRoot('src/data/realisticAssets.js'), 'utf8');
assert.ok(realisticAssets.includes('export function preloadRealisticAssets()'), 'realisticAssets.js harus mengekspor preloadRealisticAssets()');
const labCanvas = fs.readFileSync(fromRoot('src/components/LabCanvas.js'), 'utf8');
assert.ok(labCanvas.includes('export function renderLabCanvasWhenReady(wrapper)'), 'LabCanvas.js harus mengekspor renderLabCanvasWhenReady');
assert.ok(labCanvas.includes('document.fonts.ready') && labCanvas.includes('1500'), 'renderLabCanvasWhenReady harus menunggu document.fonts.ready dengan batas 1500ms');
console.log('  ✅ Preload gambar realistis dan penundaan render kanvas pertama (maks 1.5s) terpasang');

// 7. Verifikasi README.md
const readme = fs.readFileSync(fromRoot('README.md'), 'utf8');
assert.ok(readme.includes('outfit.woff2') && readme.includes('bootstrap-icons.woff2'), 'README.md harus mendokumentasikan font lokal');
console.log('  ✅ README.md diperbarui');

console.log('------------------------------------------------------------');
console.log('🎉 PENGUJIAN FONT LOKAL & PRELOAD ASET SUKSES!');
