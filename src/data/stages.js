// Konfigurasi Tahap Belajar Bertahap (Satu Sumber Kebenaran)
// Guru dapat menyesuaikan syarat pembukaan fitur dengan menyunting objek STAGES di berkas ini.

export const STAGES = [
  { id: 'materi',       view: ['materi', 'component_detail'], label: 'Teori Singkat',       requires: [] },
  { id: 'jobsheet',     view: ['jobsheet'],                   label: 'Latihan Terstruktur', requires: [{ type: 'materiDibaca', min: 4 }] },
  { id: 'canvas_free',  view: ['canvas_free'],                label: 'Merakit Bebas',       requires: [{ type: 'jobsheetSelesai', min: 3 }] },
  { id: 'troubleshoot', view: ['troubleshoot'],               label: 'Trouble Shoot',       requires: [{ type: 'jobsheetSelesai', min: 8 }] },
];

export const ALWAYS_OPEN_VIEWS = ['splash', 'home', 'settings', 'preset_demo'];

// Jika true, Jobsheet N+1 membutuhkan Jobsheet N berstatus 'done'
export const JOBSHEET_SEQUENTIAL = true;

// Daftar ID modul Materi yang dihitung pada syarat 'materiDibaca'
export const MATERI_MODULE_IDS = ['k3lh', 'alat', 'komponen', 'sistem3fasa'];
