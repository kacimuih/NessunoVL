export const jobsheetData = [
  {
    "id": "js1",
    "title": "Jobsheet 1: Rangkaian 1 Lampu Kontrol 1 Saklar Tunggal",
    "competency": "Siswa dapat merancang dan menguji rangkaian penerangan listrik 1-fasa menggunakan 1 sakelar tunggal untuk mengontrol 1 titik lampu pijar/LED sesuai standar PUIL.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa (sebagai pengaman utama)",
      "Saklar Tunggal",
      "Lampu",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru)"
    ],
    "instructions": [
      "Tempatkan komponen Sumber 1-Fasa, MCB 1-Fasa, Saklar Tunggal, dan Lampu di kanvas.",
      "Hubungkan terminal fasa Sumber (L) ke terminal masukan (in) MCB 1-Fasa.",
      "Hubungkan terminal keluaran (out) MCB 1-Fasa ke terminal masukan (in) Saklar Tunggal.",
      "Hubungkan terminal keluaran (out) Saklar Tunggal ke terminal fasa Lampu (L - titik tengah).",
      "Hubungkan terminal Netral Lampu (N) ke Netral Sumber (N).",
      "Aktifkan tombol 'Simulasikan', naikkan tuas MCB (ON), klik Saklar Tunggal, dan amati apakah lampu menyala tanpa ada peringatan kesalahan."
    ],
    "workingDrawing": {
      "width": 560,
      "height": 240,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 50
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 170,
          "y": 70
        },
        {
          "id": "sw",
          "type": "SwitchSingle",
          "x": 300,
          "y": 80
        },
        {
          "id": "lamp",
          "type": "Lamp",
          "x": 440,
          "y": 80
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              130,
              105
            ],
            [
              130,
              45
            ],
            [
              200,
              45
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw.in",
          "color": "phase",
          "step": 3,
          "via": [
            [
              200,
              195
            ],
            [
              265,
              195
            ],
            [
              265,
              55
            ],
            [
              330,
              55
            ]
          ]
        },
        {
          "from": "sw.out",
          "to": "lamp.L",
          "color": "phase",
          "step": 4,
          "via": [
            [
              330,
              185
            ],
            [
              465,
              185
            ]
          ]
        },
        {
          "from": "lamp.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              495,
              30
            ],
            [
              145,
              30
            ],
            [
              145,
              135
            ]
          ]
        }
      ],
      "junctions": []
    }
  },
  {
    "id": "js2",
    "title": "Jobsheet 2: Rangkaian 2 Lampu dengan 2 Saklar Tunggal Terpisah",
    "competency": "Siswa dapat merakit rangkaian penerangan 1-fasa dengan dua saklar tunggal yang masing-masing mengontrol lampu secara terpisah (independen).",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "2 Saklar Tunggal",
      "2 Lampu",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru)"
    ],
    "instructions": [
      "Tempatkan Sumber 1-Fasa, MCB 1-Fasa, 2 Saklar Tunggal, dan 2 Lampu.",
      "Hubungkan fasa Sumber (L) ke masukan MCB.",
      "Hubungkan keluaran MCB menuju masukan saklar 1, kemudian cabang (jumper/sambungkan) juga ke masukan saklar 2.",
      "Hubungkan keluaran saklar 1 ke fasa Lampu 1, dan keluaran saklar 2 ke fasa Lampu 2.",
      "Hubungkan netral kedua Lampu ke netral Sumber (bisa digabung/percabangan kabel).",
      "Simulasikan: pastikan Saklar 1 hanya mengontrol Lampu 1, dan Saklar 2 hanya mengontrol Lampu 2."
    ],
    "workingDrawing": {
      "width": 580,
      "height": 310,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 80
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 170,
          "y": 100
        },
        {
          "id": "sw1",
          "type": "SwitchSingle",
          "label": "Saklar 1",
          "x": 310,
          "y": 40
        },
        {
          "id": "sw2",
          "type": "SwitchSingle",
          "label": "Saklar 2",
          "x": 310,
          "y": 170
        },
        {
          "id": "lamp1",
          "type": "Lamp",
          "label": "Lampu 1",
          "x": 450,
          "y": 40
        },
        {
          "id": "lamp2",
          "type": "Lamp",
          "label": "Lampu 2",
          "x": 450,
          "y": 170
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              130,
              135
            ],
            [
              130,
              75
            ],
            [
              200,
              75
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw1.in",
          "color": "phase",
          "step": 3,
          "via": [
            [
              200,
              220
            ],
            [
              260,
              220
            ],
            [
              260,
              25
            ],
            [
              340,
              25
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw2.in",
          "color": "phase",
          "step": 3,
          "via": [
            [
              200,
              220
            ],
            [
              260,
              220
            ],
            [
              260,
              155
            ],
            [
              340,
              155
            ]
          ]
        },
        {
          "from": "sw1.out",
          "to": "lamp1.L",
          "color": "phase",
          "step": 4,
          "via": [
            [
              340,
              135
            ],
            [
              415,
              135
            ],
            [
              415,
              80
            ],
            [
              475,
              80
            ]
          ]
        },
        {
          "from": "sw2.out",
          "to": "lamp2.L",
          "color": "phase",
          "step": 4,
          "via": [
            [
              340,
              265
            ],
            [
              415,
              265
            ],
            [
              415,
              210
            ],
            [
              475,
              210
            ]
          ]
        },
        {
          "from": "lamp1.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              505,
              80
            ],
            [
              545,
              80
            ],
            [
              545,
              290
            ],
            [
              145,
              290
            ],
            [
              145,
              165
            ]
          ]
        },
        {
          "from": "lamp2.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              505,
              210
            ],
            [
              545,
              210
            ],
            [
              545,
              290
            ],
            [
              145,
              290
            ],
            [
              145,
              165
            ]
          ]
        }
      ],
      "junctions": [
        [
          260,
          220
        ],
        [
          545,
          210
        ]
      ]
    }
  },
  {
    "id": "js3",
    "title": "Jobsheet 3: Rangkaian Saklar Seri / Deret",
    "competency": "Siswa mampu menginstalasi saklar seri (dua tombol dalam satu kotak) untuk mengontrol dua titik lampu secara mandiri dari satu lokasi.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "1 Saklar Seri",
      "2 Lampu",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru)"
    ],
    "instructions": [
      "Tempatkan Sumber 1-Fasa, MCB 1-Fasa, Saklar Seri, dan 2 Lampu.",
      "Hubungkan keluaran MCB ke terminal masukan fasa (in) Saklar Seri.",
      "Hubungkan terminal keluaran 1 (out1) Saklar Seri ke Lampu 1.",
      "Hubungkan terminal keluaran 2 (out2) Saklar Seri ke Lampu 2.",
      "Hubungkan netral kedua lampu menuju netral Sumber.",
      "Jalankan simulasi: tekan tombol kiri saklar seri untuk menyalakan lampu 1, tombol kanan untuk lampu 2."
    ],
    "workingDrawing": {
      "width": 580,
      "height": 310,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 80
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 160,
          "y": 100
        },
        {
          "id": "sw",
          "type": "SwitchDouble",
          "label": "Saklar Seri",
          "x": 290,
          "y": 100
        },
        {
          "id": "lamp1",
          "type": "Lamp",
          "label": "Lampu 1",
          "x": 450,
          "y": 40
        },
        {
          "id": "lamp2",
          "type": "Lamp",
          "label": "Lampu 2",
          "x": 450,
          "y": 170
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              125,
              135
            ],
            [
              125,
              75
            ],
            [
              190,
              75
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              190,
              220
            ],
            [
              330,
              220
            ],
            [
              330,
              170
            ]
          ]
        },
        {
          "from": "sw.out1",
          "to": "lamp1.L",
          "color": "phase",
          "step": 3,
          "via": [
            [
              315,
              75
            ],
            [
              410,
              75
            ],
            [
              410,
              80
            ],
            [
              475,
              80
            ]
          ]
        },
        {
          "from": "sw.out2",
          "to": "lamp2.L",
          "color": "phase",
          "step": 4,
          "via": [
            [
              345,
              85
            ],
            [
              390,
              85
            ],
            [
              390,
              210
            ],
            [
              475,
              210
            ]
          ]
        },
        {
          "from": "lamp1.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              505,
              80
            ],
            [
              545,
              80
            ],
            [
              545,
              290
            ],
            [
              140,
              290
            ],
            [
              140,
              165
            ]
          ]
        },
        {
          "from": "lamp2.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              505,
              210
            ],
            [
              545,
              210
            ],
            [
              545,
              290
            ],
            [
              140,
              290
            ],
            [
              140,
              165
            ]
          ]
        }
      ],
      "junctions": [
        [
          545,
          210
        ]
      ]
    }
  },
  {
    "id": "js4",
    "title": "Jobsheet 4: Rangkaian Stop Kontak Terpisah",
    "competency": "Siswa mampu memasang stop kontak 1-fasa lengkap dengan grounding/arde pengaman secara terpisah dari sirkuit penerangan.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "Stop Kontak 1-Fasa",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru, Ground: Kuning-Hijau)"
    ],
    "instructions": [
      "Tempatkan Sumber 1-Fasa, MCB 1-Fasa, dan Stop Kontak.",
      "Hubungkan fasa keluaran MCB ke terminal Fasa Stop Kontak (L).",
      "Hubungkan Netral Sumber (N) ke terminal Netral Stop Kontak (N).",
      "Hubungkan Ground Sumber (PE) ke terminal Ground Stop Kontak (PE).",
      "Simulasikan: stop kontak harus terus bertegangan 220V dan arde terhubung dengan benar untuk menjamin keselamatan K3."
    ],
    "workingDrawing": {
      "width": 500,
      "height": 240,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 50
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 180,
          "y": 65
        },
        {
          "id": "sock",
          "type": "Socket",
          "label": "Stop Kontak",
          "x": 340,
          "y": 75
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              135,
              105
            ],
            [
              135,
              45
            ],
            [
              210,
              45
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sock.L",
          "color": "phase",
          "step": 2,
          "via": [
            [
              210,
              185
            ],
            [
              290,
              185
            ],
            [
              290,
              115
            ],
            [
              365,
              115
            ]
          ]
        },
        {
          "from": "src.N",
          "to": "sock.N",
          "color": "neutral",
          "step": 3,
          "via": [
            [
              145,
              135
            ],
            [
              145,
              205
            ],
            [
              395,
              205
            ]
          ]
        },
        {
          "from": "src.PE",
          "to": "sock.PE",
          "color": "earth",
          "step": 4,
          "via": [
            [
              160,
              165
            ],
            [
              160,
              225
            ],
            [
              380,
              225
            ]
          ]
        }
      ],
      "junctions": []
    }
  },
  {
    "id": "js5",
    "title": "Jobsheet 5: Rangkaian Saklar Tukar / Hotel",
    "competency": "Siswa mampu menginstalasi rangkaian saklar tukar (hotel) untuk mengontrol satu titik lampu dari dua lokasi berbeda, mensimulasikan instalasi tangga atau koridor panjang.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "2 Saklar Tukar (S3)",
      "1 Lampu",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru)"
    ],
    "instructions": [
      "Tempatkan Sumber 1-Fasa, MCB 1-Fasa, 2 Saklar Tukar, dan 1 Lampu.",
      "Hubungkan fasa keluaran MCB ke terminal induk/common (com) Saklar Tukar 1.",
      "Hubungkan terminal cabang L1 Saklar Tukar 1 ke terminal L1 Saklar Tukar 2.",
      "Hubungkan terminal cabang L2 Saklar Tukar 1 ke terminal L2 Saklar Tukar 2.",
      "Hubungkan terminal induk/common (com) Saklar Tukar 2 ke terminal Fasa Lampu.",
      "Hubungkan Netral Lampu ke Netral Sumber.",
      "Simulasikan: pastikan lampu dapat dinyalakan/dipadamkan baik dari Saklar 1 maupun Saklar 2 secara bergantian."
    ],
    "workingDrawing": {
      "width": 700,
      "height": 260,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 60
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 160,
          "y": 75
        },
        {
          "id": "sw1",
          "type": "SwitchWay3",
          "label": "Saklar Tukar 1",
          "x": 280,
          "y": 85
        },
        {
          "id": "sw2",
          "type": "SwitchWay3",
          "label": "Saklar Tukar 2",
          "x": 430,
          "y": 85
        },
        {
          "id": "lamp",
          "type": "Lamp",
          "x": 570,
          "y": 85
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              125,
              115
            ],
            [
              125,
              50
            ],
            [
              190,
              50
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw1.com",
          "color": "phase",
          "step": 2,
          "via": [
            [
              190,
              195
            ],
            [
              315,
              195
            ],
            [
              315,
              155
            ]
          ]
        },
        {
          "from": "sw1.L1",
          "to": "sw2.L1",
          "color": "phase",
          "step": 3,
          "via": [
            [
              300,
              60
            ],
            [
              450,
              60
            ]
          ]
        },
        {
          "from": "sw1.L2",
          "to": "sw2.L2",
          "color": "phase",
          "step": 4,
          "via": [
            [
              330,
              40
            ],
            [
              480,
              40
            ]
          ]
        },
        {
          "from": "sw2.com",
          "to": "lamp.L",
          "color": "phase",
          "step": 5,
          "via": [
            [
              465,
              195
            ],
            [
              540,
              195
            ],
            [
              540,
              125
            ],
            [
              595,
              125
            ]
          ]
        },
        {
          "from": "lamp.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              625,
              235
            ],
            [
              140,
              235
            ],
            [
              140,
              145
            ]
          ]
        }
      ],
      "junctions": []
    }
  },
  {
    "id": "js6",
    "title": "Jobsheet 6: Rangkaian Saklar Silang",
    "competency": "Siswa mampu merakit rangkaian saklar silang yang dikombinasikan dengan dua saklar tukar untuk mengontrol satu lampu dari 3 lokasi berbeda.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "2 Saklar Tukar",
      "1 Saklar Silang",
      "1 Lampu",
      "Kabel Penghantar (Fasa: Merah/Kuning/Hitam, Netral: Biru)"
    ],
    "instructions": [
      "Tempatkan Sumber 1-Fasa, MCB 1-Fasa, Saklar Tukar 1, Saklar Silang, Saklar Tukar 2, dan Lampu.",
      "Hubungkan keluaran MCB ke common Saklar Tukar 1.",
      "Hubungkan terminal L1/L2 Saklar Tukar 1 ke terminal input (in1/in2) Saklar Silang.",
      "Hubungkan terminal output (out1/out2) Saklar Silang ke terminal L1/L2 Saklar Tukar 2.",
      "Hubungkan common Saklar Tukar 2 ke fasa Lampu. Sambungkan netral lampu ke sumber.",
      "Simulasikan dan uji: saklar mana pun dari ke-3 lokasi harus bisa mengubah status lampu (ON <-> OFF)."
    ],
    "workingDrawing": {
      "width": 780,
      "height": 290,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 70
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 150,
          "y": 85
        },
        {
          "id": "sw1",
          "type": "SwitchWay3",
          "label": "Saklar Tukar 1",
          "x": 260,
          "y": 95
        },
        {
          "id": "swCross",
          "type": "SwitchCross",
          "label": "Saklar Silang",
          "x": 390,
          "y": 95
        },
        {
          "id": "sw2",
          "type": "SwitchWay3",
          "label": "Saklar Tukar 2",
          "x": 525,
          "y": 95
        },
        {
          "id": "lamp",
          "type": "Lamp",
          "x": 655,
          "y": 95
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              120,
              125
            ],
            [
              120,
              60
            ],
            [
              180,
              60
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw1.com",
          "color": "phase",
          "step": 2,
          "via": [
            [
              180,
              205
            ],
            [
              295,
              205
            ],
            [
              295,
              165
            ]
          ]
        },
        {
          "from": "sw1.L1",
          "to": "swCross.in1",
          "color": "phase",
          "step": 3,
          "via": [
            [
              280,
              75
            ],
            [
              415,
              75
            ]
          ]
        },
        {
          "from": "sw1.L2",
          "to": "swCross.in2",
          "color": "phase",
          "step": 3,
          "via": [
            [
              310,
              55
            ],
            [
              445,
              55
            ]
          ]
        },
        {
          "from": "swCross.out1",
          "to": "sw2.L1",
          "color": "phase",
          "step": 4,
          "via": [
            [
              415,
              195
            ],
            [
              490,
              195
            ],
            [
              490,
              75
            ],
            [
              545,
              75
            ]
          ]
        },
        {
          "from": "swCross.out2",
          "to": "sw2.L2",
          "color": "phase",
          "step": 4,
          "via": [
            [
              445,
              215
            ],
            [
              505,
              215
            ],
            [
              505,
              55
            ],
            [
              575,
              55
            ]
          ]
        },
        {
          "from": "sw2.com",
          "to": "lamp.L",
          "color": "phase",
          "step": 5,
          "via": [
            [
              560,
              205
            ],
            [
              620,
              205
            ],
            [
              620,
              135
            ],
            [
              680,
              135
            ]
          ]
        },
        {
          "from": "lamp.N",
          "to": "src.N",
          "color": "neutral",
          "step": 5,
          "via": [
            [
              710,
              265
            ],
            [
              135,
              265
            ],
            [
              135,
              155
            ]
          ]
        }
      ],
      "junctions": []
    }
  },
  {
    "id": "js7",
    "title": "Jobsheet 7: Kombinasi Rangkaian Penerangan & Stop Kontak",
    "competency": "Siswa dapat memasang rangkaian gabungan (kombinasi 1 lampu + 1 saklar tunggal dan 1 stop kontak) dalam 1 grup sirkuit MCB.",
    "toolsAndMaterials": [
      "Sumber Listrik 1-Fasa (L, N, PE)",
      "MCB 1-Fasa",
      "Saklar Tunggal",
      "Lampu",
      "Stop Kontak 1-Fasa",
      "Kabel Penghantar (Fasa, Netral, Ground)"
    ],
    "instructions": [
      "Tempatkan semua komponen: Sumber, MCB, Saklar, Lampu, dan Stop Kontak.",
      "Hubungkan keluaran MCB untuk mensuplai Saklar Tunggal dan Fasa Stop Kontak (lakukan percabangan kabel fasa setelah MCB).",
      "Hubungkan keluaran saklar tunggal ke fasa Lampu.",
      "Hubungkan Netral Lampu dan Netral Stop Kontak ke Netral Sumber.",
      "Hubungkan Ground Stop Kontak ke Ground Sumber.",
      "Uji simulasi: Stop kontak harus bertegangan konstan 220V, sementara Lampu dikontrol secara independen oleh Saklar Tunggal."
    ],
    "workingDrawing": {
      "width": 580,
      "height": 310,
      "components": [
        {
          "id": "src",
          "type": "Source_1P",
          "x": 30,
          "y": 75
        },
        {
          "id": "mcb",
          "type": "MCB_1P",
          "x": 160,
          "y": 90
        },
        {
          "id": "sw",
          "type": "SwitchSingle",
          "label": "Saklar Tunggal",
          "x": 300,
          "y": 40
        },
        {
          "id": "lamp",
          "type": "Lamp",
          "label": "Lampu",
          "x": 450,
          "y": 40
        },
        {
          "id": "sock",
          "type": "Socket",
          "label": "Stop Kontak",
          "x": 300,
          "y": 170
        }
      ],
      "wires": [
        {
          "from": "src.L",
          "to": "mcb.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              125,
              130
            ],
            [
              125,
              65
            ],
            [
              190,
              65
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sw.in",
          "color": "phase",
          "step": 2,
          "via": [
            [
              190,
              210
            ],
            [
              250,
              210
            ],
            [
              250,
              25
            ],
            [
              330,
              25
            ]
          ]
        },
        {
          "from": "mcb.out",
          "to": "sock.L",
          "color": "phase",
          "step": 2,
          "via": [
            [
              190,
              210
            ],
            [
              250,
              210
            ],
            [
              325,
              210
            ]
          ]
        },
        {
          "from": "sw.out",
          "to": "lamp.L",
          "color": "phase",
          "step": 3,
          "via": [
            [
              330,
              135
            ],
            [
              410,
              135
            ],
            [
              410,
              80
            ],
            [
              475,
              80
            ]
          ]
        },
        {
          "from": "lamp.N",
          "to": "src.N",
          "color": "neutral",
          "step": 4,
          "via": [
            [
              505,
              80
            ],
            [
              545,
              80
            ],
            [
              545,
              290
            ],
            [
              140,
              290
            ],
            [
              140,
              160
            ]
          ]
        },
        {
          "from": "sock.N",
          "to": "src.N",
          "color": "neutral",
          "step": 4,
          "via": [
            [
              355,
              210
            ],
            [
              545,
              210
            ],
            [
              545,
              290
            ],
            [
              140,
              290
            ],
            [
              140,
              160
            ]
          ]
        },
        {
          "from": "sock.PE",
          "to": "src.PE",
          "color": "earth",
          "step": 5,
          "via": [
            [
              340,
              255
            ],
            [
              150,
              255
            ],
            [
              150,
              190
            ]
          ]
        }
      ],
      "junctions": [
        [
          250,
          210
        ],
        [
          545,
          210
        ]
      ]
    }
  },
  {
    "id": "js8",
    "title": "Jobsheet 8: Instalasi PHB 3-Fasa Bertingkat (Gedung Bertingkat)",
    "competency": "Siswa mampu merakit panel hubung bagi (PHB) 3-fasa bertingkat untuk gedung bertingkat: mendistribusikan daya dari MCB 3-fasa utama ke 3 MCB 1-fasa pengaman grup (Lantai 1/R, Lantai 2/S, Lantai 3/T), kemudian masing-masing grup dibagi menjadi 2 sirkuit cabang (MCB Penerangan dan MCB Stop Kontak) lengkap dengan grounding/arde pengaman (PE) sesuai standar PUIL.",
    "toolsAndMaterials": [
      "Sumber Listrik 3-Fasa (R, S, T, N, PE)",
      "MCB 3-Fasa atau PHB 3-Fasa (sudah berisi pemutus utama dan pemutus grup R/S/T)",
      "MCB 1-Fasa: 9 buah jika memakai MCB 3-Fasa (3 MCB Pengaman Grup R/S/T & 6 MCB Cabang) ATAU 6 buah jika memakai PHB 3-Fasa (6 MCB Cabang Penerangan dan Stop Kontak)",
      "3 Lampu (Beban Penerangan Grup R, S, T)",
      "3 Stop Kontak (Beban Stop Kontak Grup R, S, T dengan Terminal Arde PE)",
      "Kabel Penghantar (Fasa R: Merah, Fasa S: Kuning, Fasa T: Hitam, Netral: Biru, Ground: Kuning-Hijau)"
    ],
    "instructions": [
      "Tempatkan Sumber 3-Fasa, Pengaman Utama (pilih salah satu: MCB 3-Fasa + 3 MCB Grup 1-Fasa, ATAU PHB 3-Fasa yang sudah berisi pemutus utama & grup R/S/T), MCB 1-Fasa Cabang (6 buah untuk cabang penerangan & stop kontak), 3 Lampu, dan 3 Stop Kontak pada kanvas kerja.",
      "Hubungkan fasa R, S, T dari Sumber masing-masing ke masukan pengaman utama: in_R, in_S, in_T pada MCB 3-Fasa atau terminal in_R, in_S, in_T pada PHB 3-Fasa.",
      "Distribusikan keluaran fasa R, S, T dari pengaman utama: jika memakai MCB 3-Fasa, hubungkan out_R, out_S, out_T ke 3 MCB Grup 1-Fasa; jika memakai PHB 3-Fasa, gunakan keluaran grup out1_L (Grup R), out2_L (Grup S), out3_L (Grup T) langsung ke masukan MCB cabang.",
      "Bagi fasa keluaran masing-masing grup fasa (R, S, T) ke dua MCB cabang: satu untuk MCB Penerangan dan satu untuk MCB Stop Kontak.",
      "Hubungkan keluaran MCB Penerangan ke terminal L Lampu pada tiap grup fasa (Grup R -> Lampu 1, Grup S -> Lampu 2, Grup T -> Lampu 3).",
      "Hubungkan keluaran MCB Stop Kontak ke terminal L Stop Kontak pada tiap grup fasa (Grup R -> Stop Kontak 1, Grup S -> Stop Kontak 2, Grup T -> Stop Kontak 3).",
      "Hubungkan seluruh terminal Netral (N) pada ke-3 Lampu dan ke-3 Stop Kontak ke terminal Netral (N) Sumber Listrik (atau rel Netral out_N pada PHB 3-Fasa).",
      "Hubungkan seluruh terminal Ground/Arde (PE) pada ke-3 Stop Kontak ke terminal Ground (PE) Sumber Listrik (atau rel Ground out_PE pada PHB 3-Fasa) demi keselamatan K3 (PUIL).",
      "Jalankan simulasi dan uji selektivitas proteksi: pastikan semua beban menyala seimbang. Matikan salah satu MCB cabang (hanya bebannya yang mati), lalu matikan salah satu pengaman grup (hanya lantainya yang mati), dan uji pemutus utama."
    ],
    "workingDrawing": {
      "width": 820,
      "height": 600,
      "components": [
        {
          "id": "src",
          "type": "Source_3P",
          "x": 25,
          "y": 190
        },
        {
          "id": "mcb3",
          "type": "MCB_3P",
          "label": "MCB 3P Utama",
          "x": 155,
          "y": 220
        },
        {
          "id": "mcb_g_r",
          "type": "MCB_1P",
          "label": "MCB Grup R (Lt 1)",
          "x": 285,
          "y": 55
        },
        {
          "id": "mcb_g_s",
          "type": "MCB_1P",
          "label": "MCB Grup S (Lt 2)",
          "x": 285,
          "y": 245
        },
        {
          "id": "mcb_g_t",
          "type": "MCB_1P",
          "label": "MCB Grup T (Lt 3)",
          "x": 285,
          "y": 435
        },
        {
          "id": "mcb_l_r",
          "type": "MCB_1P",
          "label": "MCB Lampu R",
          "x": 420,
          "y": 20
        },
        {
          "id": "mcb_s_r",
          "type": "MCB_1P",
          "label": "MCB Kontak R",
          "x": 420,
          "y": 110
        },
        {
          "id": "mcb_l_s",
          "type": "MCB_1P",
          "label": "MCB Lampu S",
          "x": 420,
          "y": 210
        },
        {
          "id": "mcb_s_s",
          "type": "MCB_1P",
          "label": "MCB Kontak S",
          "x": 420,
          "y": 300
        },
        {
          "id": "mcb_l_t",
          "type": "MCB_1P",
          "label": "MCB Lampu T",
          "x": 420,
          "y": 400
        },
        {
          "id": "mcb_s_t",
          "type": "MCB_1P",
          "label": "MCB Kontak T",
          "x": 420,
          "y": 490
        },
        {
          "id": "lamp_r",
          "type": "Lamp",
          "label": "Lampu 1 (R)",
          "x": 565,
          "y": 30
        },
        {
          "id": "sock_r",
          "type": "Socket",
          "label": "Stop Kontak 1 (R)",
          "x": 565,
          "y": 120
        },
        {
          "id": "lamp_s",
          "type": "Lamp",
          "label": "Lampu 2 (S)",
          "x": 565,
          "y": 220
        },
        {
          "id": "sock_s",
          "type": "Socket",
          "label": "Stop Kontak 2 (S)",
          "x": 565,
          "y": 310
        },
        {
          "id": "lamp_t",
          "type": "Lamp",
          "label": "Lampu 3 (T)",
          "x": 565,
          "y": 410
        },
        {
          "id": "sock_t",
          "type": "Socket",
          "label": "Stop Kontak 3 (T)",
          "x": 565,
          "y": 500
        }
      ],
      "wires": [
        {
          "from": "src.R",
          "to": "mcb3.in_R",
          "color": "R",
          "step": 2,
          "via": [
            [
              125,
              245
            ],
            [
              125,
              200
            ],
            [
              175,
              200
            ]
          ]
        },
        {
          "from": "src.S",
          "to": "mcb3.in_S",
          "color": "S",
          "step": 2,
          "via": [
            [
              140,
              275
            ],
            [
              140,
              210
            ],
            [
              195,
              210
            ]
          ]
        },
        {
          "from": "src.T",
          "to": "mcb3.in_T",
          "color": "T",
          "step": 2,
          "via": [
            [
              150,
              305
            ],
            [
              150,
              215
            ],
            [
              215,
              215
            ]
          ]
        },
        {
          "from": "mcb3.out_R",
          "to": "mcb_g_r.in",
          "color": "R",
          "step": 3,
          "via": [
            [
              175,
              330
            ],
            [
              250,
              330
            ],
            [
              250,
              40
            ],
            [
              315,
              40
            ]
          ]
        },
        {
          "from": "mcb3.out_S",
          "to": "mcb_g_s.in",
          "color": "S",
          "step": 3,
          "via": [
            [
              195,
              340
            ],
            [
              260,
              340
            ],
            [
              260,
              230
            ],
            [
              315,
              230
            ]
          ]
        },
        {
          "from": "mcb3.out_T",
          "to": "mcb_g_t.in",
          "color": "T",
          "step": 3,
          "via": [
            [
              215,
              350
            ],
            [
              270,
              350
            ],
            [
              270,
              420
            ],
            [
              315,
              420
            ]
          ]
        },
        {
          "from": "mcb_g_r.out",
          "to": "mcb_l_r.in",
          "color": "R",
          "step": 4,
          "via": [
            [
              315,
              160
            ],
            [
              380,
              160
            ],
            [
              380,
              10
            ],
            [
              450,
              10
            ]
          ]
        },
        {
          "from": "mcb_g_r.out",
          "to": "mcb_s_r.in",
          "color": "R",
          "step": 4,
          "via": [
            [
              315,
              160
            ],
            [
              380,
              160
            ],
            [
              380,
              100
            ],
            [
              450,
              100
            ]
          ]
        },
        {
          "from": "mcb_g_s.out",
          "to": "mcb_l_s.in",
          "color": "S",
          "step": 4,
          "via": [
            [
              315,
              350
            ],
            [
              380,
              350
            ],
            [
              380,
              200
            ],
            [
              450,
              200
            ]
          ]
        },
        {
          "from": "mcb_g_s.out",
          "to": "mcb_s_s.in",
          "color": "S",
          "step": 4,
          "via": [
            [
              315,
              350
            ],
            [
              380,
              350
            ],
            [
              380,
              290
            ],
            [
              450,
              290
            ]
          ]
        },
        {
          "from": "mcb_g_t.out",
          "to": "mcb_l_t.in",
          "color": "T",
          "step": 4,
          "via": [
            [
              315,
              540
            ],
            [
              380,
              540
            ],
            [
              380,
              390
            ],
            [
              450,
              390
            ]
          ]
        },
        {
          "from": "mcb_g_t.out",
          "to": "mcb_s_t.in",
          "color": "T",
          "step": 4,
          "via": [
            [
              315,
              540
            ],
            [
              380,
              540
            ],
            [
              380,
              480
            ],
            [
              450,
              480
            ]
          ]
        },
        {
          "from": "mcb_l_r.out",
          "to": "lamp_r.L",
          "color": "R",
          "step": 5,
          "via": [
            [
              450,
              130
            ],
            [
              520,
              130
            ],
            [
              520,
              70
            ],
            [
              590,
              70
            ]
          ]
        },
        {
          "from": "mcb_s_r.out",
          "to": "sock_r.L",
          "color": "R",
          "step": 5,
          "via": [
            [
              450,
              220
            ],
            [
              520,
              220
            ],
            [
              520,
              160
            ],
            [
              590,
              160
            ]
          ]
        },
        {
          "from": "mcb_l_s.out",
          "to": "lamp_s.L",
          "color": "S",
          "step": 5,
          "via": [
            [
              450,
              320
            ],
            [
              520,
              320
            ],
            [
              520,
              260
            ],
            [
              590,
              260
            ]
          ]
        },
        {
          "from": "mcb_s_s.out",
          "to": "sock_s.L",
          "color": "S",
          "step": 5,
          "via": [
            [
              450,
              410
            ],
            [
              520,
              410
            ],
            [
              520,
              350
            ],
            [
              590,
              350
            ]
          ]
        },
        {
          "from": "mcb_l_t.out",
          "to": "lamp_t.L",
          "color": "T",
          "step": 5,
          "via": [
            [
              450,
              510
            ],
            [
              520,
              510
            ],
            [
              520,
              450
            ],
            [
              590,
              450
            ]
          ]
        },
        {
          "from": "mcb_s_t.out",
          "to": "sock_t.L",
          "color": "T",
          "step": 5,
          "via": [
            [
              450,
              600
            ],
            [
              520,
              600
            ],
            [
              520,
              540
            ],
            [
              590,
              540
            ]
          ]
        },
        {
          "from": "lamp_r.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              70
            ],
            [
              690,
              70
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "sock_r.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              160
            ],
            [
              690,
              160
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "lamp_s.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              260
            ],
            [
              690,
              260
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "sock_s.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              350
            ],
            [
              690,
              350
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "lamp_t.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              450
            ],
            [
              690,
              450
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "sock_t.N",
          "to": "src.N",
          "color": "neutral",
          "step": 6,
          "via": [
            [
              620,
              540
            ],
            [
              690,
              540
            ],
            [
              690,
              615
            ],
            [
              105,
              615
            ],
            [
              105,
              335
            ],
            [
              90,
              335
            ]
          ]
        },
        {
          "from": "sock_r.PE",
          "to": "src.PE",
          "color": "earth",
          "step": 7,
          "via": [
            [
              605,
              185
            ],
            [
              715,
              185
            ],
            [
              715,
              630
            ],
            [
              90,
              630
            ],
            [
              90,
              365
            ]
          ]
        },
        {
          "from": "sock_s.PE",
          "to": "src.PE",
          "color": "earth",
          "step": 7,
          "via": [
            [
              605,
              375
            ],
            [
              715,
              375
            ],
            [
              715,
              630
            ],
            [
              90,
              630
            ],
            [
              90,
              365
            ]
          ]
        },
        {
          "from": "sock_t.PE",
          "to": "src.PE",
          "color": "earth",
          "step": 7,
          "via": [
            [
              605,
              565
            ],
            [
              715,
              565
            ],
            [
              715,
              630
            ],
            [
              90,
              630
            ],
            [
              90,
              365
            ]
          ]
        }
      ],
      "junctions": [
        [
          380,
          160
        ],
        [
          380,
          350
        ],
        [
          380,
          540
        ],
        [
          690,
          160
        ],
        [
          690,
          260
        ],
        [
          690,
          350
        ],
        [
          690,
          450
        ],
        [
          690,
          540
        ],
        [
          715,
          375
        ],
        [
          715,
          565
        ]
      ]
    }
  }
];
