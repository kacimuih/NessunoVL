// Card Silhouettes - Virtual Lab IPL
// Menyediakan siluet ilustrasi garis SVG untuk kartu Jobsheet, Trouble Shoot, Materi, dan Pengaturan

export const CARD_SILHOUETTES = {
  // ===== JOBSHEET (8 MODUL) =====
  // 1. Lampu pijar + saklar tunggal
  js1: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="20" y1="100" x2="45" y2="100" />
    <rect x="45" y="70" width="35" height="60" rx="5" />
    <circle cx="55" cy="100" r="3.5" />
    <circle cx="70" cy="100" r="3.5" />
    <line x1="55" y1="100" x2="72" y2="82" />
    <line x1="80" y1="100" x2="115" y2="100" />
    <path d="M 115 100 C 115 88 122 78 128 70 A 30 30 0 1 1 172 70 C 178 78 185 88 185 100 L 150 100" />
    <rect x="138" y="100" width="24" height="18" rx="2" />
    <line x1="140" y1="106" x2="160" y2="106" />
    <line x1="140" y1="112" x2="160" y2="112" />
    <path d="M 143 100 L 143 78 L 147 70 L 153 70 L 157 78 L 157 100" />
    <path d="M 150 118 L 150 145 L 20 145" />
  </svg>`,

  // 2. Dua bohlam + dua saklar
  js2: `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="65" cy="55" r="24" />
    <path d="M 57 76 L 57 88 H 73 L 73 76" />
    <line x1="60" y1="82" x2="70" y2="82" />
    <path d="M 60 76 L 60 58 L 65 52 L 70 58 L 70 76" />
    <rect x="48" y="118" width="34" height="50" rx="4" />
    <circle cx="58" cy="143" r="3" />
    <circle cx="72" cy="143" r="3" />
    <line x1="58" y1="143" x2="74" y2="128" />
    <line x1="65" y1="88" x2="65" y2="118" />

    <circle cx="145" cy="55" r="24" />
    <path d="M 137 76 L 137 88 H 153 L 153 76" />
    <line x1="140" y1="82" x2="150" y2="82" />
    <path d="M 140 76 L 140 58 L 145 52 L 150 58 L 150 76" />
    <rect x="128" y="118" width="34" height="50" rx="4" />
    <circle cx="138" cy="143" r="3" />
    <circle cx="152" cy="143" r="3" />
    <line x1="138" y1="143" x2="154" y2="128" />
    <line x1="145" y1="88" x2="145" y2="118" />

    <line x1="30" y1="143" x2="48" y2="143" />
    <line x1="82" y1="143" x2="128" y2="143" />
  </svg>`,

  // 3. Saklar seri dua tuas
  js3: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="28" width="128" height="144" rx="14" />
    <rect x="46" y="38" width="108" height="124" rx="8" />
    <rect x="56" y="52" width="40" height="96" rx="4" />
    <line x1="56" y1="100" x2="96" y2="100" />
    <path d="M 64 68 L 88 68" />
    <path d="M 68 76 L 84 76" />
    <rect x="104" y="52" width="40" height="96" rx="4" />
    <line x1="104" y1="100" x2="144" y2="100" />
    <path d="M 112 124 L 136 124" />
    <path d="M 116 132 L 132 132" />
    <circle cx="100" cy="45" r="2.5" />
    <circle cx="100" cy="155" r="2.5" />
  </svg>`,

  // 4. Stop kontak 2 lubang + steker
  js4: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="22" y="36" width="94" height="128" rx="12" />
    <circle cx="69" cy="100" r="36" />
    <circle cx="58" cy="100" r="5" />
    <circle cx="80" cy="100" r="5" />
    <path d="M 64 68 L 74 68 L 74 74" />
    <path d="M 64 132 L 74 132 L 74 126" />
    <rect x="136" y="74" width="42" height="52" rx="8" />
    <line x1="120" y1="90" x2="136" y2="90" />
    <line x1="120" y1="110" x2="136" y2="110" />
    <rect x="178" y="92" width="10" height="16" rx="2" />
    <path d="M 188 100 C 198 100 200 120 186 140 C 176 155 185 170 195 170" />
  </svg>`,

  // 5. Saklar tukar: dua saklar + garis kabel zigzag
  js5: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="22" y="66" width="42" height="68" rx="6" />
    <circle cx="34" cy="100" r="3.5" />
    <circle cx="52" cy="82" r="3.5" />
    <circle cx="52" cy="118" r="3.5" />
    <line x1="34" y1="100" x2="52" y2="82" />
    <line x1="10" y1="100" x2="22" y2="100" />

    <rect x="136" y="66" width="42" height="68" rx="6" />
    <circle cx="148" cy="82" r="3.5" />
    <circle cx="148" cy="118" r="3.5" />
    <circle cx="166" cy="100" r="3.5" />
    <line x1="148" y1="118" x2="166" y2="100" />
    <line x1="178" y1="100" x2="190" y2="100" />

    <path d="M 55 82 C 85 55 110 115 145 82" />
    <path d="M 55 118 C 85 145 110 85 145 118" />
    <path d="M 40 165 L 75 165 L 75 150 L 110 150 L 110 135 L 145 135 L 145 120" stroke-dasharray="3 3" />
  </svg>`,

  // 6. Saklar silang: tiga saklar berderet
  js6: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="15" y="72" width="36" height="56" rx="5" />
    <circle cx="25" cy="100" r="3" />
    <line x1="25" y1="100" x2="43" y2="86" />

    <rect x="74" y="64" width="52" height="72" rx="7" />
    <circle cx="84" cy="82" r="3" />
    <circle cx="84" cy="118" r="3" />
    <circle cx="116" cy="82" r="3" />
    <circle cx="116" cy="118" r="3" />
    <line x1="86" y1="84" x2="114" y2="116" />
    <line x1="86" y1="116" x2="114" y2="84" />

    <rect x="149" y="72" width="36" height="56" rx="5" />
    <circle cx="175" cy="100" r="3" />
    <line x1="157" y1="114" x2="175" y2="100" />

    <line x1="51" y1="84" x2="74" y2="82" />
    <line x1="51" y1="116" x2="74" y2="118" />
    <line x1="126" y1="82" x2="149" y2="84" />
    <line x1="126" y1="118" x2="149" y2="116" />
  </svg>`,

  // 7. Bohlam + stop kontak berdampingan
  js7: `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="62" cy="72" r="26" />
    <path d="M 54 94 L 54 106 H 70 L 70 94" />
    <line x1="56" y1="100" x2="68" y2="100" />
    <path d="M 57 94 L 57 76 L 62 70 L 67 76 L 67 94" />
    <line x1="62" y1="25" x2="62" y2="46" />

    <rect x="115" y="55" width="65" height="92" rx="10" />
    <circle cx="147" cy="101" r="24" />
    <circle cx="139" cy="101" r="3.5" />
    <circle cx="155" cy="101" r="3.5" />
    <line x1="144" y1="80" x2="150" y2="80" />
    <line x1="144" y1="122" x2="150" y2="122" />

    <path d="M 62 35 H 147 V 55" />
    <circle cx="62" cy="35" r="4" />
    <circle cx="147" cy="35" r="4" />
  </svg>`,

  // 8. Panel PHB: kotak dengan 3 baris MCB + simbol petir
  js8: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="28" y="24" width="144" height="152" rx="10" />
    <line x1="28" y1="56" x2="172" y2="56" />
    <path d="M 102 32 L 94 42 L 100 42 L 96 50 L 106 40 L 100 40 Z" />

    <rect x="42" y="66" width="116" height="30" rx="4" />
    <line x1="80" y1="66" x2="80" y2="96" />
    <line x1="120" y1="66" x2="120" y2="96" />
    <rect x="52" y="74" width="16" height="14" rx="2" />
    <rect x="92" y="74" width="16" height="14" rx="2" />
    <rect x="132" y="74" width="16" height="14" rx="2" />
    <line x1="68" y1="81" x2="92" y2="81" />
    <line x1="108" y1="81" x2="132" y2="81" />

    <rect x="42" y="106" width="116" height="28" rx="4" />
    <line x1="71" y1="106" x2="71" y2="134" />
    <line x1="100" y1="106" x2="100" y2="134" />
    <line x1="129" y1="106" x2="129" y2="134" />
    <rect x="49" y="113" width="14" height="14" rx="2" />
    <rect x="78" y="113" width="14" height="14" rx="2" />
    <rect x="107" y="113" width="14" height="14" rx="2" />
    <rect x="136" y="113" width="14" height="14" rx="2" />

    <line x1="42" y1="148" x2="158" y2="148" />
    <line x1="42" y1="160" x2="158" y2="160" />
    <circle cx="56" cy="148" r="2.5" />
    <circle cx="80" cy="148" r="2.5" />
    <circle cx="104" cy="148" r="2.5" />
    <circle cx="128" cy="148" r="2.5" />
    <circle cx="56" cy="160" r="2.5" />
    <circle cx="80" cy="160" r="2.5" />
    <circle cx="104" cy="160" r="2.5" />
    <circle cx="128" cy="160" r="2.5" />
  </svg>`,

  // ===== TROUBLE SHOOT (8 KASUS) =====
  // 1. Bohlam mati dengan tanda silang
  ts_01: `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="80" r="38" />
    <path d="M 86 112 L 86 132 H 114 L 114 112" />
    <line x1="88" y1="118" x2="112" y2="118" />
    <line x1="88" y1="126" x2="112" y2="126" />
    <path d="M 90 112 L 90 85 L 95 80" />
    <path d="M 105 76 L 110 85 L 110 112" />
    <line x1="48" y1="40" x2="152" y2="144" stroke-width="3.5" />
    <line x1="152" y1="40" x2="48" y2="144" stroke-width="3.5" />
  </svg>`,

  // 2. Tangga + saklar
  ts_02: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 28 160 H 68 V 130 H 108 V 100 H 148 V 70 H 178" />
    <path d="M 30 115 L 180 25" stroke-dasharray="6 4" />
    <rect x="36" y="86" width="22" height="34" rx="3" />
    <circle cx="47" cy="103" r="3" />
    <rect x="146" y="26" width="22" height="34" rx="3" />
    <circle cx="157" cy="43" r="3" />
    <path d="M 58 95 Q 100 80 115 65 L 105 65 L 125 45 L 146 43" />
    <path d="M 102 120 C 102 110 116 110 116 122 C 116 130 110 132 110 138" />
    <circle cx="110" cy="146" r="2" />
  </svg>`,

  // 3. MCB dengan tuas turun + petir
  ts_03: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="52" y="32" width="96" height="136" rx="10" />
    <rect x="85" y="20" width="30" height="12" rx="2" />
    <rect x="85" y="168" width="30" height="12" rx="2" />
    <rect x="70" y="58" width="60" height="52" rx="5" />
    <circle cx="100" cy="74" r="5" />
    <path d="M 96 76 L 90 102 A 8 8 0 0 0 104 105 L 104 76 Z" />
    <line x1="78" y1="66" x2="88" y2="66" />
    <path d="M 36 68 L 18 96 L 32 96 L 14 130 L 46 90 L 32 90 Z" />
  </svg>`,

  // 4. Lampu teras + percikan
  ts_04: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 28 65 H 58 V 105 H 75" />
    <rect x="24" y="50" width="8" height="70" rx="2" />
    <path d="M 60 98 L 105 60 L 150 98 Z" />
    <path d="M 72 98 L 82 148 H 128 L 138 98 Z" />
    <circle cx="105" cy="120" r="14" />
    <path d="M 46 48 L 54 56 M 38 64 L 48 64 M 48 84 L 40 92" />
    <path d="M 148 102 L 162 110 L 154 114 L 170 124" />
    <path d="M 152 75 A 60 60 0 0 1 146 150" stroke-dasharray="4 4" />
  </svg>`,

  // 5. Mesin cuci + simbol arde
  ts_05: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="42" y="34" width="112" height="132" rx="10" />
    <line x1="42" y1="64" x2="154" y2="64" />
    <circle cx="66" cy="49" r="6" />
    <circle cx="88" cy="49" r="6" />
    <rect x="110" y="44" width="32" height="12" rx="2" />
    <circle cx="98" cy="114" r="34" />
    <circle cx="98" cy="114" r="26" />
    <path d="M 88 114 Q 98 100 108 114" />
    <path d="M 154 125 H 176 V 144" />
    <line x1="165" y1="144" x2="187" y2="144" />
    <line x1="169" y1="151" x2="183" y2="151" />
    <line x1="173" y1="158" x2="179" y2="158" />
    <line x1="171" y1="130" x2="181" y2="140" />
    <line x1="181" y1="130" x2="171" y2="140" />
    <path d="M 26 86 L 36 93 L 30 97 L 42 106" />
  </svg>`,

  // 6. Dua saklar, satu dicoret
  ts_06: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="28" y="55" width="60" height="90" rx="6" />
    <rect x="44" y="70" width="28" height="60" rx="3" />
    <line x1="44" y1="100" x2="72" y2="100" />
    <path d="M 46 40 L 54 48 L 70 32" />

    <rect x="112" y="55" width="60" height="90" rx="6" />
    <rect x="128" y="70" width="28" height="60" rx="3" />
    <line x1="128" y1="100" x2="156" y2="100" />
    <line x1="106" y1="48" x2="178" y2="152" stroke-width="3.5" />
    <line x1="178" y1="48" x2="106" y2="152" stroke-width="3.5" />
  </svg>`,

  // 7. Lorong dengan tiga titik saklar
  ts_07: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="25" y1="165" x2="90" y2="110" />
    <line x1="175" y1="165" x2="110" y2="110" />
    <line x1="25" y1="35" x2="90" y2="90" />
    <line x1="175" y1="35" x2="110" y2="90" />
    <rect x="90" y="90" width="20" height="20" />
    <circle cx="65" cy="58" r="6" />
    <circle cx="100" cy="78" r="4.5" />
    <circle cx="135" cy="58" r="6" />
    <rect x="22" y="94" width="16" height="26" rx="2" />
    <circle cx="30" cy="107" r="2.5" />
    <rect x="54" y="97" width="12" height="18" rx="2" />
    <circle cx="60" cy="106" r="2" />
    <rect x="78" y="98" width="8" height="13" rx="1.5" />
    <path d="M 38 107 L 54 106" />
    <path d="M 66 106 L 78 104" />
    <path d="M 70 94 L 75 99 L 71 101 L 76 106" />
  </svg>`,

  // 8. Tiga garis fasa + netral dengan percikan
  ts_08: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="24" y1="46" x2="176" y2="46" />
    <circle cx="32" cy="46" r="4" />
    <line x1="24" y1="78" x2="176" y2="78" />
    <circle cx="32" cy="78" r="4" />
    <line x1="24" y1="110" x2="176" y2="110" />
    <circle cx="32" cy="110" r="4" />

    <line x1="24" y1="146" x2="176" y2="146" stroke-dasharray="8 6" />
    <circle cx="32" cy="146" r="4" />

    <path d="M 65 138 Q 75 128 85 138 T 105 138 T 125 138" />
    <path d="M 75 132 Q 85 122 95 132 T 115 132" />
    <path d="M 142 110 L 132 126 L 144 126 L 134 146" stroke-width="3" />
    <path d="M 152 135 L 164 128 M 150 148 L 162 154 M 122 152 L 126 162" />
  </svg>`,

  // ===== MATERI (4 KATEGORI) =====
  // k3lh: Perisai keselamatan
  k3lh: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 100 26 C 146 26 170 38 170 86 C 170 136 126 168 100 180 C 74 168 30 136 30 86 C 30 38 54 26 100 26 Z" />
    <path d="M 100 40 C 136 40 156 50 156 88 C 156 128 120 155 100 166 C 80 155 44 128 44 88 C 44 50 64 40 100 40 Z" />
    <path d="M 88 66 H 112 V 88 H 134 V 112 H 112 V 134 H 88 V 112 H 66 V 88 H 88 Z" />
  </svg>`,

  // alat: Kunci pas dan obeng bersilang
  alat: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="132" width="22" height="42" rx="4" transform="rotate(-45 47 153)" />
    <line x1="39" y1="142" x2="49" y2="132" />
    <line x1="47" y1="150" x2="57" y2="140" />
    <path d="M 68 128 L 138 58 L 145 65 L 75 135 Z" />
    <path d="M 138 58 L 148 48 L 155 55 L 145 65 Z" />

    <rect x="58" y="52" width="14" height="100" rx="3" transform="rotate(45 65 102)" />
    <path d="M 45 62 A 20 20 0 0 1 72 35 L 64 54 L 54 64 Z" />
    <circle cx="145" cy="145" r="16" />
    <circle cx="145" cy="145" r="9" />
  </svg>`,

  // komponen: Bohlam dengan kabel instalasi
  komponen: `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="100" cy="72" r="36" />
    <rect x="88" y="104" width="24" height="18" rx="2" />
    <line x1="90" y1="110" x2="110" y2="110" />
    <line x1="90" y1="116" x2="110" y2="116" />
    <path d="M 92 104 L 92 78 L 98 70 L 102 70 L 108 78 L 108 104" />
    <path d="M 28 160 C 28 120 70 125 100 122 C 130 125 172 120 172 160" />
    <path d="M 20 166 H 180" />
  </svg>`,

  // sistem3fasa: Tiga gelombang sinus
  sistem3fasa: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="20" y1="100" x2="180" y2="100" stroke-dasharray="4 4" />
    <path d="M 20 100 Q 60 30 100 100 T 180 100" />
    <path d="M 20 62 Q 40 100 80 170 T 160 100 T 180 42" />
    <path d="M 20 138 Q 40 100 80 30 T 160 100 T 180 158" />
    <circle cx="60" cy="65" r="3.5" />
    <circle cx="80" cy="135" r="3.5" />
    <circle cx="120" cy="65" r="3.5" />
  </svg>`,

  // ===== MATERI SPESIFIK: K3LH (6 KARTU) =====
  // Perisai dengan petir dan tanda centang kecil
  k3lh_pengertian: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 100 24 C 144 24 166 36 166 84 C 166 134 124 164 100 176 C 76 164 34 134 34 84 C 34 36 56 24 100 24 Z" />
    <path d="M 102 52 L 82 96 H 104 L 94 132 L 122 86 H 100 Z" />
    <circle cx="144" cy="144" r="22" />
    <path d="M 134 144 L 141 151 L 155 137" />
  </svg>`,

  // Helm safety + sarung tangan isolasi
  k3lh_apd: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 40 94 A 52 50 0 0 1 144 94 Z" />
    <path d="M 30 94 H 158 C 164 94 164 104 156 104 H 34 C 26 104 26 94 30 94 Z" />
    <path d="M 86 44 V 74 M 98 44 V 74" />
    <path d="M 114 122 V 104 A 6 6 0 0 1 126 104 V 124 V 100 A 6 6 0 0 1 138 100 V 124 V 104 A 6 6 0 0 1 150 104 V 128 V 112 A 5 5 0 0 1 160 112 V 144 C 160 162 148 174 132 174 H 118 C 106 174 98 164 98 150 L 92 134 A 6 6 0 0 1 102 128 L 114 138" />
    <path d="M 110 160 H 148" />
  </svg>`,

  // Papan klip dengan daftar centang
  k3lh_sop: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="44" y="34" width="112" height="146" rx="10" />
    <rect x="74" y="22" width="52" height="22" rx="5" />
    <circle cx="100" cy="22" r="4" />
    <rect x="58" y="54" width="84" height="112" rx="4" />
    <path d="M 68 78 L 74 84 L 86 72" />
    <line x1="94" y1="78" x2="132" y2="78" />
    <path d="M 68 106 L 74 112 L 86 100" />
    <line x1="94" y1="106" x2="132" y2="106" />
    <path d="M 68 134 L 74 140 L 86 128" />
    <line x1="94" y1="134" x2="124" y2="134" />
  </svg>`,

  // Segitiga peringatan berisi petir
  k3lh_bahaya: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 100 28 L 174 162 A 8 8 0 0 1 167 174 H 33 A 8 8 0 0 1 26 162 Z" />
    <path d="M 100 46 L 160 158 H 40 Z" />
    <path d="M 104 78 L 86 114 H 106 L 96 146 L 122 106 H 102 Z" />
  </svg>`,

  // Kotak P3K berpalang + garis detak jantung
  k3lh_p3k: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="28" y="54" width="144" height="114" rx="12" />
    <path d="M 74 54 V 40 A 8 8 0 0 1 82 32 H 118 A 8 8 0 0 1 126 40 V 54" />
    <path d="M 90 74 H 110 V 94 H 130 V 114 H 110 V 134 H 90 V 114 H 70 V 94 H 90 Z" />
    <polyline points="38,150 68,150 80,136 92,162 104,142 114,150 162,150" />
  </svg>`,

  // Kerucut keselamatan + rambu segitiga kecil
  k3lh_rambu: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 64 46 H 84 L 106 156 H 42 Z" />
    <line x1="28" y1="156" x2="120" y2="156" />
    <rect x="28" y="156" width="92" height="14" rx="3" />
    <line x1="57" y1="84" x2="91" y2="84" />
    <line x1="50" y1="116" x2="98" y2="116" />
    <path d="M 142 52 L 176 112 H 108 Z" />
    <line x1="142" y1="74" x2="142" y2="92" />
    <circle cx="142" cy="102" r="2" />
    <line x1="142" y1="112" x2="142" y2="170" />
    <line x1="126" y1="170" x2="158" y2="170" />
  </svg>`,

  // ===== MATERI SPESIFIK: ALAT KERJA (10 KARTU) =====
  // Tang kombinasi
  alat_tang_kombinasi: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-35)">
      <path d="M -12 -74 L -6 -30 L -14 -16 L -4 -10 L -4 6 L 4 6 L 4 -10 L 14 -16 L 6 -30 L 12 -74 L 4 -74 L 4 -42 L -4 -42 L -4 -74 Z" />
      <circle cx="0" cy="-6" r="14" />
      <circle cx="0" cy="-6" r="5" />
      <path d="M -11 6 C -16 26, -22 50, -22 72 C -22 84, -14 88, -10 82 C -7 76, -6 42, -5 6" />
      <path d="M 11 6 C 16 26, 22 50, 22 72 C 22 84, 14 88, 10 82 C 7 76, 6 42, 5 6" />
    </g>
  </svg>`,

  // Tang potong (rahang miring)
  alat_tang_potong: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-35)">
      <path d="M -2 -74 L -18 -34 L -14 -14 L 0 -14 L 14 -14 L 18 -34 L 2 -74 Z" />
      <line x1="0" y1="-70" x2="0" y2="-22" />
      <circle cx="0" cy="-6" r="13" />
      <circle cx="0" cy="-6" r="4" />
      <path d="M -11 5 C -17 28, -24 52, -20 76 C -18 85, -10 86, -8 76 C -6 56, -5 28, -5 5" />
      <path d="M 11 5 C 17 28, 24 52, 20 76 C 18 85, 10 86, 8 76 C 6 56, 5 28, 5 5" />
    </g>
  </svg>`,

  // Tang pengupas kabel dengan kabel
  alat_wire_stripper: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="18" y1="62" x2="178" y2="62" />
    <line x1="18" y1="74" x2="82" y2="74" />
    <line x1="118" y1="74" x2="178" y2="74" />
    <path d="M 78 52 L 88 42 H 112 L 122 52 L 116 86 H 84 Z" />
    <circle cx="100" cy="68" r="5" />
    <circle cx="100" cy="100" r="12" />
    <circle cx="100" cy="100" r="4" />
    <path d="M 88 106 C 72 128, 60 154, 66 176 C 69 184, 78 182, 80 172 C 82 152, 88 128, 94 110" />
    <path d="M 112 106 C 128 128, 140 154, 134 176 C 131 184, 122 182, 120 172 C 118 152, 112 128, 106 110" />
    <path d="M 90 138 Q 100 130 110 138" />
  </svg>`,

  // Obeng plus dan minus bersilang
  alat_obeng: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-45)">
      <rect x="-11" y="14" width="22" height="62" rx="8" />
      <line x1="-4" y1="24" x2="-4" y2="66" />
      <line x1="4" y1="24" x2="4" y2="66" />
      <rect x="-7" y="4" width="14" height="10" rx="2" />
      <rect x="-3.5" y="-66" width="7" height="70" />
      <polygon points="-6,-66 6,-66 4,-80 -4,-80" />
    </g>
    <g transform="translate(100,100) rotate(45)">
      <rect x="-11" y="14" width="22" height="62" rx="8" />
      <line x1="0" y1="24" x2="0" y2="66" />
      <rect x="-7" y="4" width="14" height="10" rx="2" />
      <rect x="-3.5" y="-66" width="7" height="70" />
      <polygon points="-5,-66 5,-66 0,-82" />
    </g>
  </svg>`,

  // Tespen (bentuk pensil dengan lampu indikator dan klip)
  alat_tespen: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-45)">
      <rect x="-12" y="-36" width="24" height="92" rx="5" />
      <rect x="-10" y="-44" width="20" height="8" rx="3" />
      <path d="M 12 -32 H 20 V 18 H 12" />
      <rect x="-5" y="-12" width="10" height="32" rx="3" />
      <line x1="-5" y1="4" x2="5" y2="4" />
      <rect x="-4" y="56" width="8" height="32" />
      <polygon points="-4,88 4,88 2,96 -2,96" />
    </g>
  </svg>`,

  // Multimeter (layar, dial, dua probe)
  alat_multimeter: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="38" y="24" width="88" height="148" rx="12" />
    <rect x="52" y="38" width="60" height="34" rx="4" />
    <circle cx="82" cy="108" r="24" />
    <line x1="70" y1="120" x2="94" y2="96" />
    <circle cx="62" cy="152" r="5" />
    <circle cx="82" cy="152" r="5" />
    <circle cx="102" cy="152" r="5" />
    <path d="M 102 157 C 102 184, 152 184, 152 140 V 94" />
    <rect x="146" y="58" width="12" height="36" rx="3" />
    <line x1="152" y1="58" x2="152" y2="34" />
    <path d="M 82 157 C 82 190, 174 190, 174 146 V 104" />
    <rect x="168" y="68" width="12" height="36" rx="3" />
    <line x1="174" y1="68" x2="174" y2="44" />
  </svg>`,

  // Palu
  alat_palu: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-40)">
      <path d="M -38 -64 H 14 C 28 -64, 42 -54, 48 -40 C 36 -44, 24 -44, 14 -38 H -38 Z" />
      <rect x="-46" y="-68" width="10" height="34" rx="2" />
      <rect x="-10" y="-38" width="16" height="122" rx="6" />
      <line x1="-2" y1="18" x2="-2" y2="74" />
    </g>
  </svg>`,

  // Bor listrik
  alat_bor: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 32 56 H 118 V 98 H 76 L 66 158 H 40 L 48 98 H 32 C 22 98, 22 56, 32 56 Z" />
    <path d="M 74 98 V 114 H 56" />
    <rect x="118" y="64" width="22" height="26" rx="2" />
    <polygon points="140,71 182,74 182,80 140,83" />
    <line x1="150" y1="71" x2="156" y2="82" />
    <line x1="162" y1="72" x2="168" y2="81" />
    <rect x="34" y="158" width="38" height="14" rx="3" />
    <line x1="48" y1="68" x2="96" y2="68" />
    <line x1="48" y1="78" x2="96" y2="78" />
  </svg>`,

  // Cutter dengan mata pisau
  alat_cutter: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-45)">
      <path d="M -14 -24 H 14 V 74 A 10 10 0 0 1 4 84 H -4 A 10 10 0 0 1 -14 74 Z" />
      <rect x="-5" y="-4" width="10" height="58" rx="3" />
      <rect x="-9" y="10" width="18" height="14" rx="2" />
      <polygon points="-9,-24 9,-24 9,-76 -9,-54" />
      <line x1="-9" y1="-38" x2="9" y2="-48" />
      <line x1="-9" y1="-50" x2="9" y2="-60" />
    </g>
  </svg>`,

  // Meteran gulung dengan skala
  alat_meteran: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 46 42 H 96 A 50 50 0 0 1 146 92 V 140 H 46 A 20 20 0 0 1 26 120 V 62 A 20 20 0 0 1 46 42 Z" />
    <circle cx="86" cy="92" r="18" />
    <rect x="78" y="140" width="98" height="22" rx="2" />
    <line x1="176" y1="140" x2="176" y2="170" />
    <line x1="100" y1="140" x2="100" y2="150" />
    <line x1="116" y1="140" x2="116" y2="154" />
    <line x1="132" y1="140" x2="132" y2="150" />
    <line x1="148" y1="140" x2="148" y2="154" />
    <line x1="164" y1="140" x2="164" y2="150" />
  </svg>`,

  // ===== MATERI SPESIFIK: BAHAN INSTALASI (9 KARTU) =====
  // Pipa conduit lengkung dengan sambungan
  bahan_pipa_pvc: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 32 54 H 96 A 50 50 0 0 1 146 104 V 168" />
    <path d="M 32 82 H 94 A 24 24 0 0 1 118 106 V 168" />
    <rect x="26" y="48" width="18" height="40" rx="3" />
    <rect x="112" y="150" width="40" height="18" rx="3" />
    <path d="M 62 48 V 88" />
    <path d="M 112 122 H 152" />
  </svg>`,

  // Gergaji besi (hacksaw)
  bahan_gergaji_pipa: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 48 112 V 62 A 14 14 0 0 1 62 48 H 164 A 12 12 0 0 1 176 60 V 112" />
    <path d="M 48 92 C 26 92, 22 114, 24 140 C 26 154, 42 154, 46 138 L 54 114" />
    <line x1="48" y1="112" x2="176" y2="112" />
    <polyline points="56,112 62,120 68,112 74,120 80,112 86,120 92,112 98,120 104,112 110,120 116,112 122,120 128,112 134,120 140,112 146,120 152,112 158,120 164,112 170,120 176,112" />
  </svg>`,

  // Klem pipa/kabel dengan sekrup
  bahan_klem: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 30 132 H 60 V 96 A 40 40 0 0 1 140 96 V 132 H 170 V 148 H 124 V 96 A 24 24 0 0 0 76 96 V 148 H 30 Z" />
    <circle cx="100" cy="96" r="14" stroke-dasharray="4 4" />
    <line x1="46" y1="112" x2="46" y2="162" />
    <rect x="38" y="104" width="16" height="8" rx="2" />
    <line x1="154" y1="112" x2="154" y2="162" />
    <rect x="146" y="104" width="16" height="8" rx="2" />
  </svg>`,

  // Sekrup + fischer/dynabolt
  bahan_sekrup_fischer: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 50 42 H 90 L 80 56 H 60 Z" />
    <path d="M 62 56 V 154 L 70 170 L 78 154 V 56" />
    <line x1="58" y1="74" x2="82" y2="68" />
    <line x1="58" y1="92" x2="82" y2="86" />
    <line x1="58" y1="110" x2="82" y2="104" />
    <line x1="58" y1="128" x2="82" y2="122" />
    <line x1="58" y1="146" x2="82" y2="140" />
    <rect x="118" y="44" width="34" height="16" rx="2" />
    <path d="M 122 60 H 148 L 144 168 H 126 Z" />
    <path d="M 120 78 L 112 90 L 122 92 M 150 78 L 158 90 L 148 92" />
    <path d="M 120 112 L 112 124 L 122 126 M 150 112 L 158 124 L 148 126" />
    <line x1="135" y1="68" x2="135" y2="160" />
  </svg>`,

  // Paku beton
  bahan_paku_beton: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(30)">
      <rect x="-24" y="-76" width="48" height="12" rx="4" />
      <rect x="-9" y="-64" width="18" height="114" />
      <polygon points="-9,50 9,50 0,78" />
      <line x1="-3" y1="-54" x2="-3" y2="38" />
      <line x1="3" y1="-54" x2="3" y2="38" />
    </g>
    <line x1="26" y1="170" x2="174" y2="170" stroke-dasharray="6 4" />
  </svg>`,

  // Lasdop (konektor kabel berulir) dengan dua kabel
  bahan_lasdop: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 80 34 C 80 26, 120 26, 120 34 L 136 110 H 64 Z" />
    <rect x="58" y="110" width="84" height="14" rx="4" />
    <line x1="76" y1="54" x2="124" y2="54" />
    <line x1="72" y1="72" x2="128" y2="72" />
    <line x1="68" y1="90" x2="132" y2="90" />
    <path d="M 86 124 V 146 C 86 164, 62 174, 42 176" />
    <path d="M 114 124 V 146 C 114 164, 138 174, 158 176" />
  </svg>`,

  // Gulungan lakban listrik
  bahan_isolasi_listrik: `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="94" cy="96" r="56" />
    <circle cx="94" cy="96" r="24" />
    <circle cx="94" cy="96" r="42" stroke-dasharray="6 5" />
    <path d="M 94 152 H 168 L 164 134 H 134" />
    <path d="M 142 152 L 176 168 L 170 138" />
  </svg>`,

  // Kotak sambung dengan kabel masuk
  bahan_kotak_sambung: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="54" y="54" width="92" height="92" rx="12" />
    <circle cx="100" cy="100" r="32" />
    <circle cx="100" cy="100" r="6" />
    <line x1="18" y1="100" x2="54" y2="100" />
    <line x1="146" y1="100" x2="182" y2="100" />
    <line x1="100" y1="18" x2="100" y2="54" />
    <line x1="100" y1="146" x2="100" y2="182" />
    <path d="M 74 100 H 126 M 100 74 V 126" />
  </svg>`,

  // Potongan kabel NYM berlapis
  bahan_kabel_nym: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-30)">
      <rect x="-82" y="-22" width="84" height="44" rx="6" />
      <rect x="2" y="-16" width="32" height="32" rx="3" />
      <line x1="34" y1="-10" x2="66" y2="-16" />
      <line x1="66" y1="-16" x2="84" y2="-16" />
      <line x1="34" y1="0" x2="88" y2="0" />
      <line x1="34" y1="10" x2="66" y2="16" />
      <line x1="66" y1="16" x2="84" y2="16" />
      <circle cx="62" cy="-16" r="3" />
      <circle cx="62" cy="0" r="3" />
      <circle cx="62" cy="16" r="3" />
    </g>
  </svg>`,

  // ===== MATERI SPESIFIK: KOMPONEN LISTRIK (12 KARTU) =====
  // MCB 1 kutub dengan tuas
  komp_mcb1p: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="64" y="26" width="72" height="148" rx="8" />
    <rect x="74" y="38" width="52" height="34" rx="3" />
    <circle cx="100" cy="52" r="7" />
    <rect x="74" y="128" width="52" height="34" rx="3" />
    <circle cx="100" cy="148" r="7" />
    <rect x="78" y="82" width="44" height="36" rx="4" />
    <rect x="86" y="92" width="28" height="14" rx="3" />
    <line x1="100" y1="12" x2="100" y2="26" />
    <line x1="100" y1="174" x2="100" y2="188" />
  </svg>`,

  // Sekring (tabung dengan kawat dan tutup)
  komp_fuse: `<svg viewBox="0 0 200 200" fill="none">
    <line x1="16" y1="100" x2="40" y2="100" />
    <line x1="160" y1="100" x2="184" y2="100" />
    <rect x="40" y="68" width="24" height="64" rx="5" />
    <rect x="136" y="68" width="24" height="64" rx="5" />
    <rect x="64" y="74" width="72" height="52" rx="3" />
    <path d="M 64 100 C 78 82, 92 118, 100 100 C 108 82, 122 118, 136 100" />
  </svg>`,

  // Plat saklar dengan satu rocker
  komp_saklar_tunggal: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="36" width="128" height="128" rx="14" />
    <rect x="50" y="50" width="100" height="100" rx="8" />
    <rect x="76" y="64" width="48" height="72" rx="5" />
    <line x1="82" y1="100" x2="118" y2="100" />
    <line x1="94" y1="78" x2="106" y2="78" />
    <circle cx="100" cy="122" r="3" />
  </svg>`,

  // Plat saklar dengan dua rocker
  komp_saklar_seri: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="34" y="36" width="132" height="128" rx="14" />
    <rect x="48" y="50" width="104" height="100" rx="8" />
    <rect x="60" y="64" width="34" height="72" rx="4" />
    <rect x="106" y="64" width="34" height="72" rx="4" />
    <line x1="64" y1="100" x2="90" y2="100" />
    <line x1="110" y1="100" x2="136" y2="100" />
    <line x1="72" y1="78" x2="82" y2="78" />
    <line x1="118" y1="78" x2="128" y2="78" />
  </svg>`,

  // Plat saklar dengan satu rocker + tiga terminal/panah bolak-balik
  komp_saklar_tukar: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="36" width="128" height="128" rx="14" />
    <rect x="76" y="58" width="48" height="62" rx="5" />
    <line x1="82" y1="88" x2="118" y2="88" />
    <circle cx="64" cy="142" r="5" />
    <circle cx="100" cy="142" r="5" />
    <circle cx="136" cy="142" r="5" />
    <path d="M 60 72 L 48 82 L 60 92" />
    <path d="M 140 72 L 152 82 L 140 92" />
  </svg>`,

  // Plat saklar dengan dua garis menyilang
  komp_saklar_silang: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="36" width="128" height="128" rx="14" />
    <circle cx="64" cy="64" r="6" />
    <circle cx="136" cy="64" r="6" />
    <circle cx="64" cy="136" r="6" />
    <circle cx="136" cy="136" r="6" />
    <line x1="68" y1="68" x2="132" y2="132" />
    <line x1="132" y1="68" x2="68" y2="132" />
    <circle cx="100" cy="100" r="14" />
  </svg>`,

  // Stop kontak dengan dua lubang dan pentanahan
  komp_stop_kontak: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="36" y="36" width="128" height="128" rx="14" />
    <circle cx="100" cy="100" r="46" />
    <circle cx="100" cy="100" r="36" />
    <circle cx="80" cy="100" r="6" />
    <circle cx="120" cy="100" r="6" />
    <path d="M 94 56 V 70 H 106 V 56" />
    <path d="M 94 144 V 130 H 106 V 144" />
  </svg>`,

  // Bohlam dengan filamen
  komp_lampu: `<svg viewBox="0 0 200 200" fill="none">
    <path d="M 64 114 A 46 46 0 1 1 136 114 C 128 124, 122 132, 122 142 H 78 C 78 132, 72 124, 64 114 Z" />
    <rect x="80" y="142" width="40" height="28" rx="4" />
    <line x1="80" y1="152" x2="120" y2="152" />
    <line x1="80" y1="162" x2="120" y2="162" />
    <path d="M 90 170 L 96 178 H 104 L 110 170" />
    <path d="M 88 142 L 88 98 L 96 86 L 100 94 L 104 86 L 112 98 L 112 142" />
  </svg>`,

  // Fitting E27 (ulir dan dudukan)
  komp_fitting: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="38" y="138" width="124" height="24" rx="6" />
    <path d="M 56 138 L 66 108 H 134 L 144 138" />
    <rect x="68" y="42" width="64" height="66" rx="6" />
    <line x1="68" y1="58" x2="132" y2="66" />
    <line x1="68" y1="74" x2="132" y2="82" />
    <line x1="68" y1="90" x2="132" y2="98" />
    <circle cx="88" cy="150" r="4" />
    <circle cx="112" cy="150" r="4" />
  </svg>`,

  // Tabung TL dengan dua ujung pin
  komp_lampu_tl: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(100,100) rotate(-32)">
      <rect x="-72" y="-16" width="144" height="32" rx="4" />
      <rect x="-82" y="-16" width="10" height="32" rx="2" />
      <rect x="72" y="-16" width="10" height="32" rx="2" />
      <line x1="-82" y1="-7" x2="-92" y2="-7" />
      <line x1="-82" y1="7" x2="-92" y2="7" />
      <line x1="82" y1="-7" x2="92" y2="-7" />
      <line x1="82" y1="7" x2="92" y2="7" />
      <line x1="-36" y1="-28" x2="-24" y2="-28" />
      <line x1="0" y1="-30" x2="16" y2="-30" />
      <line x1="28" y1="28" x2="42" y2="28" />
    </g>
  </svg>`,

  // MCB 3 kutub (tiga tuas tergandeng)
  komp_mcb3p: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="34" y="30" width="132" height="140" rx="8" />
    <line x1="78" y1="30" x2="78" y2="170" />
    <line x1="122" y1="30" x2="122" y2="170" />
    <circle cx="56" cy="50" r="6" />
    <circle cx="100" cy="50" r="6" />
    <circle cx="144" cy="50" r="6" />
    <circle cx="56" cy="150" r="6" />
    <circle cx="100" cy="150" r="6" />
    <circle cx="144" cy="150" r="6" />
    <rect x="42" y="88" width="116" height="22" rx="4" />
    <line x1="42" y1="99" x2="158" y2="99" />
  </svg>`,

  // Panel PHB dengan deretan MCB
  komp_phb: `<svg viewBox="0 0 200 200" fill="none">
    <rect x="28" y="28" width="144" height="144" rx="10" />
    <rect x="42" y="42" width="116" height="116" rx="4" />
    <line x1="42" y1="98" x2="158" y2="98" />
    <rect x="52" y="54" width="22" height="36" rx="2" />
    <rect x="80" y="54" width="22" height="36" rx="2" />
    <rect x="108" y="54" width="22" height="36" rx="2" />
    <rect x="52" y="110" width="20" height="36" rx="2" />
    <rect x="78" y="110" width="20" height="36" rx="2" />
    <rect x="104" y="110" width="20" height="36" rx="2" />
    <rect x="130" y="110" width="20" height="36" rx="2" />
  </svg>`,

  // ===== MATERI SPESIFIK: SISTEM 3 FASA (3 KARTU) =====
  // Tiga gelombang sinus bergeser 120 derajat
  '3f_tegangan': `<svg viewBox="0 0 200 200" fill="none">
    <line x1="20" y1="100" x2="180" y2="100" stroke-dasharray="4 4" />
    <line x1="24" y1="32" x2="24" y2="168" />
    <path d="M 24 100 Q 50 38 76 100 T 128 100 T 180 100" />
    <path d="M 24 62 Q 42 100 68 162 T 120 100 T 172 38" />
    <path d="M 24 138 Q 42 100 68 38 T 120 100 T 172 162" />
  </svg>`,

  // Simbol bintang (Y) dan segitiga (Δ) berdampingan
  '3f_sambungan': `<svg viewBox="0 0 200 200" fill="none">
    <circle cx="60" cy="100" r="6" />
    <line x1="60" y1="100" x2="60" y2="46" />
    <line x1="60" y1="100" x2="24" y2="146" />
    <line x1="60" y1="100" x2="96" y2="146" />
    <circle cx="60" cy="42" r="4" />
    <circle cx="22" cy="148" r="4" />
    <circle cx="98" cy="148" r="4" />
    <polygon points="144,48 108,148 180,148" />
    <circle cx="144" cy="48" r="4" />
    <circle cx="108" cy="148" r="4" />
    <circle cx="180" cy="148" r="4" />
  </svg>`,

  // Tiga batang beban dengan timbangan/penyeimbang
  '3f_balancing': `<svg viewBox="0 0 200 200" fill="none">
    <line x1="24" y1="162" x2="176" y2="162" />
    <rect x="38" y="106" width="28" height="56" rx="4" />
    <rect x="86" y="106" width="28" height="56" rx="4" />
    <rect x="134" y="106" width="28" height="56" rx="4" />
    <line x1="32" y1="62" x2="168" y2="62" />
    <line x1="100" y1="34" x2="100" y2="62" />
    <polygon points="90,82 110,82 100,62" />
    <circle cx="52" cy="62" r="6" />
    <circle cx="100" cy="62" r="6" />
    <circle cx="148" cy="62" r="6" />
  </svg>`,

  // ===== PENGATURAN (GEAR / GERIGI) =====
  settings: `<svg viewBox="0 0 200 200" fill="none">
    <g transform="translate(78, 80)">
      <circle cx="0" cy="0" r="32" />
      <circle cx="0" cy="0" r="14" />
      <circle cx="0" cy="0" r="5" />
      <rect x="-6" y="-45" width="12" height="13" rx="2" />
      <rect x="-6" y="32" width="12" height="13" rx="2" />
      <rect x="-45" y="-6" width="13" height="12" rx="2" />
      <rect x="32" y="-6" width="13" height="12" rx="2" />
      <g transform="rotate(45)">
        <rect x="-6" y="-45" width="12" height="13" rx="2" />
        <rect x="-6" y="32" width="12" height="13" rx="2" />
        <rect x="-45" y="-6" width="13" height="12" rx="2" />
        <rect x="32" y="-6" width="13" height="12" rx="2" />
      </g>
      <line x1="0" y1="-14" x2="0" y2="-32" />
      <line x1="0" y1="14" x2="0" y2="32" />
      <line x1="-14" y1="0" x2="-32" y2="0" />
      <line x1="14" y1="0" x2="32" y2="0" />
    </g>
    <g transform="translate(142, 122) rotate(22.5)">
      <circle cx="0" cy="0" r="22" />
      <circle cx="0" cy="0" r="9" />
      <circle cx="0" cy="0" r="3" />
      <rect x="-5" y="-32" width="10" height="10" rx="2" />
      <rect x="-5" y="22" width="10" height="10" rx="2" />
      <g transform="rotate(60)">
        <rect x="-5" y="-32" width="10" height="10" rx="2" />
        <rect x="-5" y="22" width="10" height="10" rx="2" />
      </g>
      <g transform="rotate(120)">
        <rect x="-5" y="-32" width="10" height="10" rx="2" />
        <rect x="-5" y="22" width="10" height="10" rx="2" />
      </g>
      <line x1="0" y1="-9" x2="0" y2="-22" />
      <line x1="0" y1="9" x2="0" y2="22" />
      <line x1="-9" y1="0" x2="-22" y2="0" />
      <line x1="9" y1="0" x2="22" y2="0" />
    </g>
  </svg>`
};

// Aliases for convenience
CARD_SILHOUETTES.gear = CARD_SILHOUETTES.settings;

/**
 * Menghasilkan markup elemen siluet kartu
 * @param {string} name - Nama kunci siluet ('js1'..'js8', 'ts_01'..'ts_08', 'k3lh', 'alat', 'komponen', 'sistem3fasa', 'settings')
 * @returns {string} Markup HTML <span class="sil sil--xxx">...</span>
 */
export function getSilhouette(name) {
  if (!name) return '';
  const key = String(name).trim();
  const svg = CARD_SILHOUETTES[key] || CARD_SILHOUETTES[key.toLowerCase()];
  if (!svg) return '';
  const modifier = key.toLowerCase().replace(/_/g, '-');
  return `<span class="sil sil--${modifier}" aria-hidden="true">${svg}</span>`;
}

// Alias
export const getCardSilhouette = getSilhouette;
