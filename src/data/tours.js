// Definisi Data Tur Pemandu (Onboarding) - Virtual Lab IPL

export const TOURS = {
  // 1. Beranda (v3: kenalkan semua kartu normal dulu, lalu ungkap rantai & gembok bertahap)
  home: [
    {
      target: '[data-tour="home-cards"]',
      title: 'Pilihan Menu Utama',
      text: 'Pilih menu pembelajaran sesuai kebutuhan Anda, mulai dari teori dasar hingga diagnosis gangguan listrik.',
      placement: 'bottom',
      placementMobile: 'bottom',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-materi',
      title: 'Teori Singkat',
      text: 'Pelajari materi keselamatan kerja kelistrikan (K3LH), alat dan bahan, simbol komponen PUIL, serta sistem 3 fasa sebagai dasar sebelum praktik.',
      placement: 'right',
      placementMobile: 'bottom',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-jobsheet',
      title: 'Latihan Terstruktur',
      text: 'Berisi 8 Jobsheet praktik terbimbing mulai dari rangkaian saklar tunggal sederhana hingga panel distribusi 3 fasa, dikerjakan secara berurutan.',
      placement: 'bottom',
      placementMobile: 'bottom',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-free',
      title: 'Merakit Bebas',
      text: 'Kanvas bebas untuk merancang, menguji kabel, dan mensimulasikan rangkaian instalasi penerangan Anda sendiri.',
      placement: 'left',
      placementMobile: 'bottom',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-troubleshoot',
      title: 'Trouble Shoot',
      text: 'Latih kemampuan mendiagnosis dan memperbaiki rangkaian yang bermasalah berdasarkan laporan keluhan seperti kondisi nyata di lapangan.',
      placement: 'right',
      placementMobile: 'bottom',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-settings',
      title: 'Pengaturan & Tutorial',
      text: 'Atur tema visual, ukuran teks, suara, panduan interaktif, Mode Guru, serta lihat Info Pengembang di menu ini.',
      placement: 'top',
      placementMobile: 'top',
      prepare: 'homePreviewOn',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '[data-tour="home-cards"]',
      title: 'Ada Menu yang Terkunci',
      text: 'Fitur lanjutan dibuka bertahap agar Anda belajar berurutan dari konsep dasar hingga tingkat lanjut. Gembok akan terbuka otomatis setelah syarat tahap sebelumnya terpenuhi.',
      placement: 'bottom',
      placementMobile: 'bottom',
      skipIfHidden: '.lock-card',
      prepare: 'homeRevealLocks',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-jobsheet',
      title: 'Syarat Latihan Terstruktur',
      text: 'Menu ini terkunci di awal. Buka dengan membaca seluruh 4 modul pada Teori Singkat terlebih dahulu.',
      placement: 'bottom',
      placementMobile: 'bottom',
      skipIfHidden: '#card-jobsheet.lock-card',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-free',
      title: 'Syarat Merakit Bebas',
      text: 'Menu ini terbuka setelah Anda menyelesaikan minimal 3 Jobsheet pada Latihan Terstruktur.',
      placement: 'left',
      placementMobile: 'bottom',
      skipIfHidden: '#card-free.lock-card',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '#card-troubleshoot',
      title: 'Syarat Trouble Shoot',
      text: 'Menu ini terbuka setelah Anda menuntaskan seluruh 8 Jobsheet secara berurutan.',
      placement: 'right',
      placementMobile: 'top',
      skipIfHidden: '#card-troubleshoot.lock-card',
      cleanup: 'homeTourCleanup'
    },
    {
      target: '.lock-progress-summary',
      title: 'Pantau Progres Belajar',
      text: 'Pantau jumlah tahap yang terbuka dan progres latihan Anda di sini. Mulailah dari Teori Singkat untuk membuka langkah berikutnya!',
      placement: 'bottom',
      placementMobile: 'bottom',
      skipIfHidden: '.lock-card',
      cleanup: 'homeTourCleanup'
    }
  ],

  // 2. Teori Singkat (v3: sorot tombol buka saat collapsed & lewati langkah duplikat)
  materi: [
    {
      target: '[data-tour="materi-sidebar"]',
      targetIfHidden: '#btn-materi-sb-open',
      title: 'Daftar Modul Teori',
      text: 'Pilih modul teori kelistrikan yang ingin Anda pelajari melalui daftar navigasi di sebelah kiri.',
      textIfHidden: 'Daftar modul sedang disembunyikan. Tekan tombol ini untuk menampilkannya.',
      textMobile: 'Pilih modul teori kelistrikan yang ingin Anda pelajari di bagian atas halaman.',
      placement: 'right',
      placementIfHidden: 'bottom',
      placementMobile: 'bottom'
    },
    {
      target: ['#btn-materi-sb-toggle', '#btn-materi-sb-open'],
      title: 'Sembunyikan Daftar',
      text: 'Klik tombol ini untuk menyembunyikan atau membuka kembali Daftar Materi agar ruang baca lebih luas. Status ini akan diingat otomatis.',
      placement: 'bottom',
      skipOnMobile: true,
      skipIfHidden: '[data-tour="materi-sidebar"]'
    },
    {
      target: '[data-tour="materi-content"]',
      title: 'Isi Materi Interaktif',
      text: 'Pelajari materi lengkap dengan diagram, foto komponen, dan widget interaktif. Klik "Baca Selengkapnya" untuk penjelasan mendalam atau "Coba di Simulator" untuk langsung mempraktikkan rangkaiannya.',
      placement: 'left',
      placementMobile: 'top'
    },
    {
      target: '[data-tour="materi-back"]',
      title: 'Navigasi Kembali',
      text: 'Gunakan tombol ini kapan saja untuk kembali ke menu utama Beranda.',
      placement: 'bottom',
      placementMobile: 'bottom'
    }
  ],

  // 2b. Detail Komponen ("Baca Selengkapnya")
  component_detail: [
    {
      target: '[data-tour="detail-hero"]',
      title: 'Ringkasan Komponen & Materi',
      text: 'Lihat gambar serta ringkasan fungsi utama sebelum mempelajari pembahasan teorinya secara rinci.',
      placement: 'bottom',
      placementMobile: 'bottom'
    },
    {
      target: ['[data-tour="detail-theory"]', '[data-tour="detail-parts"]'],
      title: 'Penjelasan Teori & Bagian',
      text: 'Pelajari penjelasan teori lengkap, gambar kerja, dan bagian-bagian penting komponen beserta fungsinya.',
      placement: 'top',
      placementMobile: 'bottom'
    },
    {
      target: '[data-tour="detail-mechanism"]',
      title: 'Aktivitas Interaktif & Simulasi',
      text: 'Coba langsung cara kerja internal komponen atau skenario praktiknya melalui widget interaktif ini.',
      placement: 'top',
      placementMobile: 'top',
      skipIfHidden: true
    },
    {
      target: '[data-tour="detail-simulator"]',
      title: 'Coba di Simulator',
      text: 'Tekan tombol ini untuk membuka langsung rangkaian contoh di simulator Merakit Bebas.',
      placement: 'top',
      placementMobile: 'top',
      skipIfHidden: true
    }
  ],

  // 3. Latihan Terstruktur / Jobsheet Workspace (v2: tab HP + sinkron tab otomatis)
  jobsheet: [
    {
      target: '[data-tour="jobsheet-back"]',
      title: 'Daftar Latihan Jobsheet',
      text: 'Klik tombol ini untuk melihat dan berpindah ke judul jobsheet praktik lainnya.',
      placement: 'bottom',
      placementMobile: 'bottom'
    },
    {
      target: '.mobile-tabs',
      title: 'Tab Instruksi & Kanvas',
      text: 'Di layar ponsel, gunakan dua tab ini untuk berpindah antara panel Instruksi praktik dan Kanvas perakitan.',
      placement: 'bottom',
      placementMobile: 'bottom',
      skipIfHidden: true
    },
    {
      target: '[data-tour="jobsheet-instr"]',
      title: 'Instruksi & Gambar Kerja',
      text: 'Pahami tujuan praktik, langkah kerja bertahap, dan diagram gambar pengawatan yang harus dirakit.',
      placement: 'right',
      placementMobile: 'bottom',
      prepare: 'openInstrTab',
      cleanup: 'restoreTab'
    },
    {
      target: '[data-tour="jobsheet-canvas"]',
      title: 'Palet & Kanvas Kerja',
      text: 'Tarik komponen dari palet ke kanvas, lalu hubungkan kabel antar terminal sesuai gambar kerja.',
      textMobile: 'Ketuk ikon + untuk membuka palet komponen, ketuk komponen lalu kanvas untuk menaruhnya, dan hubungkan kabel antar terminal.',
      placement: 'left',
      placementMobile: 'top',
      prepare: 'openCanvasTab',
      cleanup: 'restoreTab'
    },
    {
      target: '[data-tour="jobsheet-check"]',
      title: 'Pengecekan Rangkaian',
      text: 'Tekan tombol ini setelah merangkai untuk memverifikasi kebenaran sirkuit dan melihat status kelulusan.',
      textMobile: 'Tekan tombol centang di kanan bawah ini setelah merangkai untuk memverifikasi kebenaran sirkuit dan melihat status kelulusan.',
      textIfHidden: 'Tombol pengecekan akan muncul di bilah bawah setelah tab Kanvas aktif (dan laci palet ditutup).',
      placement: 'bottom',
      placementMobile: 'top',
      prepare: 'openCanvasTab',
      cleanup: 'restoreTab'
    }
  ],

  // 3b. Daftar Pilihan Jobsheet
  jobsheet_list: [
    {
      target: '[data-tour="jobsheet-list-grid"]',
      title: 'Daftar Jobsheet Praktik',
      text: 'Pilih salah satu Jobsheet (Modul 1 s.d. 8) untuk mulai berlatih merakit instalasi penerangan secara terbimbing.',
      placement: 'bottom'
    }
  ],

  // 4. Merakit Bebas (6 langkah)
  canvas_free: [
    {
      target: '[data-tour="free-palette"]',
      title: 'Palet Komponen',
      text: 'Pilih komponen listrik yang ingin digunakan dengan menyeret atau mengetuk item dari palet ini.',
      placement: 'right'
    },
    {
      target: '[data-tour="free-canvas"]',
      title: 'Kanvas Perakitan',
      text: 'Tarik komponen lalu letakkan di kanvas. Pada layar sentuh, ketuk komponen lalu ketuk kanvas.',
      placement: 'bottom'
    },
    {
      target: '[data-tour="free-canvas"]',
      title: 'Menyambungkan Kabel',
      text: 'Klik terminal awal lalu klik terminal tujuan untuk memasang kabel. Tekan Esc untuk membatalkan penarikan kabel.',
      placement: 'top'
    },
    {
      target: '[data-tour="free-actions"]',
      title: 'Putar, Hapus & Riwayat',
      text: 'Klik komponen di kanvas untuk memutar atau menghapusnya. Gunakan Undo, Redo, atau Reset di bilah atas.',
      placement: 'bottom'
    },
    {
      target: '[data-tour="free-modes"]',
      title: 'Mode Simbol & Realistis',
      text: 'Beralih antara diagram simbol pengawatan (Wiring) dan tampilan visual nyata (Realistis) kapan saja.',
      placement: 'bottom'
    },
    {
      target: '[data-tour="free-simulate"]',
      title: 'Cek & Simulasikan',
      text: 'Klik Cek Kesalahan untuk diagnosa rangkaian, lalu tekan Simulasikan untuk menghidupkan aliran arus listrik.',
      placement: 'bottom'
    }
  ],

  // 4b. Pratinjau Interaktif Preset Materi ("Coba di Simulator", 2 langkah)
  preset_demo: [
    {
      target: '[data-tour="demo-canvas"]',
      title: 'Rangkaian Contoh Aktif',
      text: 'Rangkaian ini sudah dirakit dan siap dijalankan. Anda dapat memperbesar, memperkecil, atau menggeser kanvas untuk mengamati alur kabelnya.',
      placement: 'bottom',
      placementMobile: 'top'
    },
    {
      target: '[data-tour="demo-hint"]',
      title: 'Tekan Komponen untuk Mencoba',
      text: 'Ketuk atau klik saklar, MCB, atau PHB langsung pada kanvas untuk mengubah statusnya dan melihat perubahan aliran listrik pada beban.',
      placement: 'bottom',
      placementMobile: 'bottom'
    }
  ],

  // 5. Trouble Shoot Workspace (v2: tab HP + sinkron tab otomatis)
  troubleshoot: [
    {
      target: '.mobile-tabs',
      title: 'Tab Laporan & Kanvas',
      text: 'Di layar ponsel, gunakan dua tab ini untuk berpindah antara Laporan keluhan pelanggan dan Kanvas perbaikan.',
      placement: 'bottom',
      placementMobile: 'bottom',
      skipIfHidden: true
    },
    {
      target: '[data-tour="trouble-report"]',
      title: 'Laporan Gangguan',
      text: 'Pelajari keluhan kerusakan dari pelanggan dan amati gejala tidak normal yang dilaporkan.',
      placement: 'right',
      placementMobile: 'bottom',
      prepare: 'openInstrTab',
      cleanup: 'restoreTab'
    },
    {
      target: '[data-tour="trouble-canvas"]',
      title: 'Temukan Kerusakan di Kanvas',
      text: 'Telusuri jalur kabel dan komponen di kanvas untuk mengidentifikasi letak kesalahan instalasi.',
      placement: 'bottom',
      placementMobile: 'top',
      prepare: 'openCanvasTab',
      cleanup: 'restoreTab'
    },
    {
      target: '[data-tour="trouble-check"]',
      title: 'Periksa Perbaikan',
      text: 'Setelah memperbaiki sambungan kabel atau komponen, tekan tombol ini untuk memastikan keluhan telah teratasi.',
      textMobile: 'Setelah memperbaiki rangkaian di Kanvas, tekan tombol centang di kanan bawah ini untuk memastikan keluhan teratasi.',
      textIfHidden: 'Tombol validasi perbaikan akan muncul di bilah bawah setelah tab Kanvas aktif (dan laci palet ditutup).',
      placement: 'bottom',
      placementMobile: 'top',
      prepare: 'openCanvasTab',
      cleanup: 'restoreTab'
    }
  ],

  // 5b. Daftar Pilihan Kasus Trouble Shoot
  troubleshoot_list: [
    {
      target: '[data-tour="troubleshoot-list-grid"]',
      title: 'Daftar Kasus Gangguan',
      text: 'Pilih skenario kerusakan instalasi yang ingin Anda analisis dan perbaiki berdasarkan laporan keluhan lapangan.',
      placement: 'bottom'
    }
  ],

  // 6. Pengaturan & Tutorial
  settings: [
    {
      target: '[data-tour="settings-tutorial"]',
      title: 'Tutorial Interaktif Lab',
      text: 'Pelajari panduan interaktif lengkap mengenai cara menempatkan komponen, menarik kabel, dan menggunakan fitur lab.',
      placement: 'bottom'
    },
    {
      target: '[data-tour="settings-config"]',
      title: 'Konfigurasi & Reset Tur',
      text: 'Atur tema visual, musik latar, atau ulangi seluruh tur panduan jika diperlukan.',
      placement: 'top'
    }
  ]
};
