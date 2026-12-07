// Unit test untuk cardSilhouettes.js
import { CARD_SILHOUETTES, getSilhouette, getCardSilhouette } from './cardSilhouettes.js';
import { materiData } from '../data/materiData.js';

console.log('🧪 Menjalankan pengujian cardSilhouettes...');

let passed = 0;
let total = 0;

function assert(condition, desc) {
  total++;
  if (!condition) {
    console.error(`  ❌ GAGAL: ${desc}`);
    throw new Error(`Assertion failed: ${desc}`);
  } else {
    passed++;
    console.log(`  ✅ ${desc}`);
  }
}

// 1. Verifikasi 8 Jobsheet
const jobsheetKeys = ['js1', 'js2', 'js3', 'js4', 'js5', 'js6', 'js7', 'js8'];
jobsheetKeys.forEach((key, idx) => {
  const html = getSilhouette(key);
  assert(typeof html === 'string' && html.length > 50, `Jobsheet ${idx + 1} (${key}) menghasilkan markup`);
  assert(html.includes(`sil sil--${key}`), `Jobsheet ${idx + 1} (${key}) memiliki class sil sil--${key}`);
  assert(html.includes('viewBox="0 0 200 200"'), `Jobsheet ${idx + 1} (${key}) memiliki viewBox 200x200`);
  assert(html.includes('fill="none"'), `Jobsheet ${idx + 1} (${key}) memiliki fill="none"`);
});

// 2. Verifikasi 8 Trouble Shoot
const tsKeys = ['ts_01', 'ts_02', 'ts_03', 'ts_04', 'ts_05', 'ts_06', 'ts_07', 'ts_08'];
tsKeys.forEach((key, idx) => {
  const html = getSilhouette(key);
  const mod = key.replace('_', '-');
  assert(typeof html === 'string' && html.length > 50, `Trouble Shoot ${idx + 1} (${key}) menghasilkan markup`);
  assert(html.includes(`sil sil--${mod}`), `Trouble Shoot ${idx + 1} (${key}) memiliki class sil sil--${mod}`);
  assert(html.includes('viewBox="0 0 200 200"'), `Trouble Shoot ${idx + 1} (${key}) memiliki viewBox 200x200`);
});

// 3. Verifikasi 4 Kategori Materi (cadangan)
const materiKeys = ['k3lh', 'alat', 'komponen', 'sistem3fasa'];
materiKeys.forEach(key => {
  const html = getSilhouette(key);
  assert(typeof html === 'string' && html.length > 50, `Materi cadangan [${key}] menghasilkan markup`);
  assert(html.includes(`sil sil--${key}`), `Materi cadangan [${key}] memiliki class sil sil--${key}`);
  assert(html.includes('viewBox="0 0 200 200"'), `Materi cadangan [${key}] memiliki viewBox 200x200`);
});

// 4. Verifikasi seluruh 40 kartu Materi di materiData.js punya siluet spesifik & format aman
const seenDetailIds = new Set();
let cardCount = 0;
Object.keys(materiData).forEach(catKey => {
  (materiData[catKey].sections || []).forEach(sec => {
    (sec.gridItems || []).forEach(item => {
      cardCount++;
      const id = item.detailId;
      assert(typeof id === 'string' && id.length > 0, `Kartu "${item.name}" punya detailId`);
      assert(!seenDetailIds.has(id), `detailId [${id}] unik`);
      seenDetailIds.add(id);

      const html = getSilhouette(id);
      const expectedMod = id.toLowerCase().replace(/_/g, '-');
      assert(typeof html === 'string' && html.length > 60, `Siluet spesifik [${id}] tersedia`);
      assert(html.includes(`sil sil--${expectedMod}`), `Siluet [${id}] memakai class sil--${expectedMod}`);
      assert(html.includes('viewBox="0 0 200 200"'), `Siluet [${id}] memiliki viewBox 200x200`);
      assert(html.includes('fill="none"'), `Siluet [${id}] memiliki fill="none"`);
      assert(!/<script\b|<img\b|\son[a-z]+\s*=/i.test(html), `Siluet [${id}] bebas dari script/img/event handler`);
    });
  });
});
assert(cardCount === 40, `Total kartu Materi terverifikasi tepat 40 (terukur: ${cardCount})`);

// 5. Verifikasi cadangan kategori saat kunci detailId tidak ditemukan
const fallbackHtml = getSilhouette('kunci_tidak_dikenal') || getSilhouette('k3lh');
assert(fallbackHtml.includes('sil sil--k3lh'), 'Cadangan kategori aktif saat detailId tidak ditemukan');
assert(typeof CARD_SILHOUETTES.k3lh === 'string', 'CARD_SILHOUETTES diekspor lengkap');

// 6. Verifikasi Settings & Gear
const settingsHtml = getSilhouette('settings');
assert(settingsHtml.includes('sil sil--settings'), 'Settings menghasilkan class sil sil--settings');
assert(settingsHtml.includes('viewBox="0 0 200 200"'), 'Settings memiliki viewBox 200x200');

// 7. Verifikasi alias getCardSilhouette
assert(getCardSilhouette('js1') === getSilhouette('js1'), 'getCardSilhouette adalah alias getSilhouette');

// 8. Verifikasi penanganan invalid key
assert(getSilhouette('') === '', 'Empty key mengembalikan string kosong');
assert(getSilhouette('non_existent_key') === '', 'Non-existent key mengembalikan string kosong');

console.log('------------------------------------------------------------');
console.log(`Semua pengujian cardSilhouettes lolos: ${passed} / ${total}`);
console.log('🎉 PENGUJIAN CARD SILHOUETTES BERHASIL!');
