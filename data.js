/* =====================================================================
 * E3Z KOST TEBET — CENTRAL EDITABLE DATA FILE (data.js)
 * ---------------------------------------------------------------------
 * Edit ONLY this file whenever you want to update:
 *   - Owner name, WhatsApp number, Instagram handle
 *   - Branch addresses & Google Maps links
 *   - Room prices, dimensions, amenities, or availability status
 *     (Allowed status values: "available" | "limited" | "full")
 *   - House rules, nearby landmarks, and FAQs
 *
 * All 5 pages (index, profile, owner, locations, explorer) and the
 * interactive 3D / 2D floor plan read directly from this file!
 * ===================================================================== */

window.E3Z_DATA = {
  brand: {
    name: "E3Z Kost Tebet",
    tagline: {
      en: "Warm, safe & cozy men's living in the heart of Tebet Barat",
      id: "Hunian kost putra yang nyaman, aman & strategis di Tebet Barat"
    },
    whatsappRaw: "6289527862779",       // Country code + number, digits only
    whatsappDisplay: "0895-2786-2779",
    instagramHandle: "@kost_putra_e3z_tebet",
    instagramUrl: "https://www.instagram.com/kost_putra_e3z_tebet/",
    city: "Tebet Barat, Jakarta Selatan",
    owner: {
      name: "Annisa Nur",
      role: {
        en: "Owner & Property Manager",
        id: "Pemilik & Pengelola E3Z Kost"
      },
      quote: {
        en: "We keep every corner clean, peaceful, and secure so students and young professionals can rest well and focus on what matters most.",
        id: "Kami menjaga setiap sudut kost tetap bersih, tenang, dan aman agar mahasiswa maupun karyawan bisa istirahat nyaman setiap hari."
      },
      story: {
        en: "Located inside a calm, flood-free residential complex in Tebet Barat (just behind McD Tebet), E3Z Kost was designed to feel welcoming from day one. Whether you want a budget-friendly cozy room at E3Z 2.0 or an exclusive AC suite with a private fitness studio, we are just a quick WhatsApp message away.",
        id: "Berlokasi di dalam komplek perumahan tenang dan bebas banjir di Tebet Barat (belakang McD Tebet), E3Z Kost hadir agar penghuni merasa seperti di rumah sendiri. Pilih kamar hemat nyaman di E3Z 2.0 atau kamar eksklusif ber-AC lengkap dengan private fitness studio."
      },
      promises: [
        {
          icon: "shield",
          title: { en: "Safety First", id: "Aman 24 Jam" },
          text: {
            en: "Inside a gated residential complex with 24-hour security guard and hourly area patrols.",
            id: "Di dalam komplek tenang dengan penjagaan security 24 jam dan patroli keliling setiap jam."
          }
        },
        {
          icon: "bolt",
          title: { en: "Fast & Friendly Reply", id: "Respon Cepat & Ramah" },
          text: {
            en: "Direct communication with the owner for tours, availability checks, and maintenance.",
            id: "Komunikasi langsung dengan pemilik untuk jadwal survei, cek kamar kosong, dan kendala fasilitas."
          }
        },
        {
          icon: "sparkles",
          title: { en: "Transparent & Neat", id: "Jelas & Terawat" },
          text: {
            en: "Clear house rules, clean shared spaces, and flood-free streets around Tebet culinary spots.",
            id: "Aturan jelas, area bersama terawat, kawasan bebas banjir dekat pusat kuliner Tebet."
          }
        }
      ]
    }
  },

  branches: [
    {
      id: "e3z-2",
      name: "Kost Putra E3Z 2.0",
      shortName: "E3Z 2.0",
      badge: { en: "Value & Cozy", id: "Hemat & Nyaman" },
      address: "Jl. Tebet Barat Dalam I A No.2a, Tebet Barat, Jakarta Selatan",
      mapsUrl: "https://maps.app.goo.gl/nSF5WfTDJJ3u7sYa8",
      priceRange: "Rp 950.000 – Rp 1.650.000 / bln",
      startingPrice: 950000,
      hasGym: false,
      summary: {
        en: "Smart, budget-friendly boarding house inside a quiet flood-free complex behind McD Tebet. Great for students and employees seeking comfort and easy access.",
        id: "Kost putra hemat dan tenang di dalam komplek bebas banjir belakang McD Tebet. Cocok untuk mahasiswa dan karyawan."
      },
      facilities: [
        { en: "High-Speed WiFi", id: "WiFi Cepat" },
        { en: "24H Access", id: "Akses 24 Jam" },
        { en: "24H Security & Hourly Patrol", id: "Security 24 Jam & Patroli" },
        { en: "Flood-Free Complex", id: "Bebas Banjir" },
        { en: "Sitting Toilet", id: "Kloset Duduk" },
        { en: "Electricity Included (Tipe A/B)", id: "Termasuk Listrik (Tipe A/B)" },
        { en: "Washing Area & Machine", id: "R. Cuci & Mesin Cuci" },
        { en: "Shared Fridge", id: "Kulkas Bersama" },
        { en: "Motorbike & Bike Parking", id: "Parkir Motor & Sepeda" }
      ],
      accentColor: "#FF8A4C",
      buildingWidth: 10.6,
      buildingDepth: 8.6,
      rooms: [
        {
          id: "e3z2-101",
          code: "101",
          name: "Tipe A",
          floor: 1,
          width: 2.5,
          depth: 2.5,
          price: 1100000,
          status: "available", // editable: available | limited | full
          hasAC: false,
          privateBath: false,
          electricityIncluded: true,
          isSample: false,
          highlights: {
            en: ["Mattress & Desk", "WiFi", "Sitting Toilet", "Electricity Included", "24H Access"],
            id: ["Kasur & Meja", "WiFi", "Kloset Duduk", "Termasuk Listrik", "Akses 24 Jam"]
          },
          description: {
            en: "Bright ground-floor room sized 2.5 × 2.5 m with electricity included, WiFi, mattress, and easy access to laundry & shared fridge.",
            id: "Kamar lantai 1 ukuran 2,5 × 2,5 m, sudah termasuk listrik, WiFi, kasur, serta akses dekat ke ruang cuci dan kulkas."
          },
          // 3D floor-plan position (meters from building center)
          pos: { x: -3.2, z: -2.0 }
        },
        {
          id: "e3z2-102",
          code: "102",
          name: "Tipe B",
          floor: 1,
          width: 2.0,
          depth: 2.3,
          price: 950000,
          status: "full", // Mamikos listing showed Tipe B currently full; update as needed!
          hasAC: false,
          privateBath: false,
          electricityIncluded: true,
          isSample: false,
          highlights: {
            en: ["Best Value", "Mattress", "WiFi", "Sitting Toilet", "Electricity Included"],
            id: ["Paling Hemat", "Kasur", "WiFi", "Kloset Duduk", "Termasuk Listrik"]
          },
          description: {
            en: "Compact & budget-friendly 2.0 × 2.3 m ground-floor room with WiFi, mattress, sitting toilet, and electricity included.",
            id: "Kamar ringkas dan hemat 2,0 × 2,3 m di lantai 1, lengkap dengan WiFi, kasur, kloset duduk, dan listrik termasuk."
          },
          pos: { x: -0.4, z: -2.1 }
        },
        {
          id: "e3z2-103",
          code: "103",
          name: "Tipe A",
          floor: 1,
          width: 2.5,
          depth: 2.5,
          price: 1100000,
          status: "limited",
          hasAC: false,
          privateBath: false,
          electricityIncluded: true,
          isSample: true,
          highlights: {
            en: ["Mattress & Desk", "WiFi", "Sitting Toilet", "Electricity Included", "Near Pantry"],
            id: ["Kasur & Meja", "WiFi", "Kloset Duduk", "Termasuk Listrik", "Dekat Dapur/Kulkas"]
          },
          description: {
            en: "Comfortable 2.5 × 2.5 m room positioned near the quiet side of floor 1. Sample rate & status — please confirm via WhatsApp.",
            id: "Kamar nyaman 2,5 × 2,5 m di sisi tenang lantai 1. Harga & ketersediaan sampel — silakan konfirmasi via WhatsApp."
          },
          pos: { x: 2.5, z: -2.0 }
        },
        {
          id: "e3z2-201",
          code: "201",
          name: "Tipe A+ AC",
          floor: 2,
          width: 3.0,
          depth: 2.8,
          price: 1650000,
          status: "available",
          hasAC: true,
          privateBath: false,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["Air Conditioning", "Spacious 3.0 × 2.8 m", "Balcony Access", "WiFi", "Work Desk"],
            id: ["AC", "Lega 3,0 × 2,8 m", "Akses Balkon", "WiFi", "Meja Kerja"]
          },
          description: {
            en: "Spacious upstairs AC room sized 3.0 × 2.8 m right next to the breezy balcony deck. Editable sample configuration.",
            id: "Kamar lantai 2 lebih lega dengan AC (3,0 × 2,8 m) dekat area balkon. Data sampel dapat diedit di data.js."
          },
          pos: { x: -2.6, z: -1.8 }
        }
      ],
      sharedZones: [
        { floor: 1, label: { en: "Laundry & Fridge", id: "R. Cuci & Kulkas" }, x: -2.9, z: 2.3, w: 3.6, d: 2.2, type: "pantry" },
        { floor: 1, label: { en: "Stairs", id: "Tangga" }, x: 3.7, z: 2.1, w: 2.0, d: 2.8, type: "stairs" },
        { floor: 1, label: { en: "Motorbike Parking", id: "Parkir Motor" }, x: 0.7, z: 2.3, w: 2.8, d: 2.4, type: "parking" },
        { floor: 2, label: { en: "Breezy Balcony", id: "Balkon Santai" }, x: 1.8, z: -1.8, w: 4.4, d: 2.8, type: "balcony" },
        { floor: 2, label: { en: "Stairs", id: "Tangga" }, x: 3.7, z: 2.1, w: 2.0, d: 2.8, type: "stairs" },
        { floor: 2, label: { en: "Hallway Lounge", id: "Koridor" }, x: -0.9, z: 2.1, w: 6.2, d: 2.2, type: "lounge" }
      ]
    },
    {
      id: "e3z-eksklusif",
      name: "E3Z Kost Putra Eksklusif & Private Fitness Studio",
      shortName: "Eksklusif & Gym",
      badge: { en: "Exclusive + Private Gym", id: "Eksklusif + Gym Pribadi" },
      address: "Jl. Tebet Bar. Dalam I i No.21, Tebet Barat, Jakarta Selatan",
      mapsUrl: "https://maps.app.goo.gl/mnS5cpq4WJcoBCfV8",
      priceRange: "Rp 2.200.000 – Rp 2.500.000 / bln",
      startingPrice: 2200000,
      hasGym: true,
      summary: {
        en: "Elevated AC rooms with private bathrooms, work desks, wardrobes, lounge access, and an exclusive Private Fitness Studio right on the first floor.",
        id: "Kamar eksklusif ber-AC dengan kamar mandi dalam, meja kerja, lemari, lounge, dan Private Fitness Studio langsung di lantai 1."
      },
      facilities: [
        { en: "Private Fitness Studio (Floor 1)", id: "Private Fitness Studio (Lt. 1)" },
        { en: "Air Conditioning (AC)", id: "AC di Setiap Kamar" },
        { en: "Private En-Suite Bathroom", id: "Kamar Mandi Dalam" },
        { en: "Work Desk & Wardrobe", id: "Meja Kerja & Lemari" },
        { en: "High-Speed WiFi", id: "WiFi Cepat" },
        { en: "Lounge Access", id: "Area Lounge" },
        { en: "24H Access & Security", id: "Akses 24 Jam & Aman" },
        { en: "Motorbike Parking", id: "Parkir Motor" }
      ],
      accentColor: "#FF6F35",
      buildingWidth: 13.8,
      buildingDepth: 9.2,
      rooms: [
        {
          id: "ex-101",
          code: "101",
          name: "Exclusive",
          floor: 1,
          width: 3.2,
          depth: 3.0,
          price: 2200000,
          status: "available",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["AC", "Private Bathroom", "Work Desk & Wardrobe", "Private Gym Access", "WiFi"],
            id: ["AC", "Kamar Mandi Dalam", "Meja Kerja & Lemari", "Akses Gym Pribadi", "WiFi"]
          },
          description: {
            en: "Ground-floor Exclusive suite (3.2 × 3.0 m) steps away from the Private Fitness Studio and lounge. Editable sample data.",
            id: "Kamar Exclusive lantai 1 (3,2 × 3,0 m) selangkah dari Private Fitness Studio dan lounge. Data sampel dapat diedit."
          },
          pos: { x: -4.8, z: -2.2 }
        },
        {
          id: "ex-102",
          code: "102",
          name: "Exclusive",
          floor: 1,
          width: 3.2,
          depth: 3.0,
          price: 2200000,
          status: "limited",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["AC", "Private Bathroom", "Work Desk & Wardrobe", "Private Gym Access", "WiFi"],
            id: ["AC", "Kamar Mandi Dalam", "Meja Kerja & Lemari", "Akses Gym Pribadi", "WiFi"]
          },
          description: {
            en: "Cozy ground-floor Exclusive room (3.2 × 3.0 m) with full en-suite bathroom, desk setup, and gym access. Editable sample data.",
            id: "Kamar Exclusive lantai 1 (3,2 × 3,0 m) dengan kamar mandi dalam, meja kerja, dan akses gym. Data sampel dapat diedit."
          },
          pos: { x: -1.1, z: -2.2 }
        },
        {
          id: "ex-201",
          code: "201",
          name: "Exclusive Front",
          floor: 2,
          width: 3.5,
          depth: 3.2,
          price: 2500000,
          status: "available",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["Largest 3.5 × 3.2 m", "Front Balcony View", "AC", "Private Bathroom", "Gym Access"],
            id: ["Terlega 3,5 × 3,2 m", "View Depan & Balkon", "AC", "Kamar Mandi Dalam", "Akses Gym"]
          },
          description: {
            en: "Our flagship front-facing room (3.5 × 3.2 m) with natural light, extra space for WFH, AC, en-suite bathroom & gym access.",
            id: "Kamar unggulan menghadap depan (3,5 × 3,2 m), cahaya alami maksimal, cocok untuk WFH, AC, KM dalam & akses gym."
          },
          pos: { x: -4.4, z: -2.2 }
        },
        {
          id: "ex-202",
          code: "202",
          name: "Exclusive Deluxe",
          floor: 2,
          width: 3.4,
          depth: 3.1,
          price: 2400000,
          status: "available",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["Spacious 3.4 × 3.1 m", "AC", "Private Bathroom", "Work Desk", "Gym Access"],
            id: ["Lega 3,4 × 3,1 m", "AC", "Kamar Mandi Dalam", "Meja Kerja", "Akses Gym"]
          },
          description: {
            en: "Generously sized upstairs Deluxe room (3.4 × 3.1 m) with calm acoustics, work desk, wardrobe, AC, and private bathroom.",
            id: "Kamar Deluxe lantai 2 yang lega (3,4 × 3,1 m), tenang untuk istirahat & kerja, AC, KM dalam & akses gym."
          },
          pos: { x: -0.3, z: -2.2 }
        },
        {
          id: "ex-203",
          code: "203",
          name: "Exclusive Quiet",
          floor: 2,
          width: 3.2,
          depth: 3.0,
          price: 2300000,
          status: "full",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["Quiet Side Wing", "AC", "Private Bathroom", "Work Desk", "Gym Access"],
            id: ["Sisi Paling Tenang", "AC", "Kamar Mandi Dalam", "Meja Kerja", "Akses Gym"]
          },
          description: {
            en: "Tucked away in the peaceful rear corner (3.2 × 3.0 m) — ideal for deep sleepers and remote workers.",
            id: "Terletak di sudut tenang lantai 2 (3,2 × 3,0 m) — ideal bagi yang butuh ketenangan ekstra."
          },
          pos: { x: -4.2, z: 2.2 }
        },
        {
          id: "ex-204",
          code: "204",
          name: "Exclusive Corner",
          floor: 2,
          width: 3.3,
          depth: 3.1,
          price: 2350000,
          status: "limited",
          hasAC: true,
          privateBath: true,
          electricityIncluded: false,
          isSample: true,
          highlights: {
            en: ["Corner Room Airflow", "AC", "Private Bathroom", "Wardrobe & Desk", "Gym Access"],
            id: ["Kamar Sudut Sirkulasi Baik", "AC", "Kamar Mandi Dalam", "Lemari & Meja", "Akses Gym"]
          },
          description: {
            en: "Corner suite (3.3 × 3.1 m) with great cross-breeze, cozy lighting, AC, private bathroom, and full gym privileges.",
            id: "Kamar sudut (3,3 × 3,1 m) dengan sirkulasi udara baik, AC, kamar mandi dalam, dan akses gym."
          },
          pos: { x: -0.3, z: 2.2 }
        }
      ],
      sharedZones: [
        { floor: 1, label: { en: "Private Fitness Studio (Gym)", id: "Private Fitness Studio (Gym)" }, x: 4.1, z: -1.4, w: 4.8, d: 5.2, type: "gym" },
        { floor: 1, label: { en: "Lounge & Reception", id: "Lounge & Resepsionis" }, x: -3.0, z: 2.3, w: 5.8, d: 2.8, type: "lounge" },
        { floor: 1, label: { en: "Motorbike Parking", id: "Parkir Motor" }, x: 1.5, z: 2.4, w: 2.8, d: 2.6, type: "parking" },
        { floor: 1, label: { en: "Stairs", id: "Tangga" }, x: 5.2, z: 2.6, w: 2.4, d: 2.4, type: "stairs" },
        { floor: 2, label: { en: "Lounge Terrace", id: "Teras Santai" }, x: 3.5, z: -1.3, w: 4.4, d: 4.8, type: "balcony" },
        { floor: 2, label: { en: "Stairs", id: "Tangga" }, x: 5.2, z: 2.6, w: 2.4, d: 2.4, type: "stairs" }
      ]
    }
  ],

  landmarks: [
    { name: "Behind McD Tebet", dist: "Walking", note: { en: "Direct back-complex access", id: "Persis belakang McD Tebet" } },
    { name: "Universitas Sahid", dist: "428 m", note: { en: "Campus", id: "Kampus" } },
    { name: "Bank Mandiri Tebet Supomo", dist: "491 m", note: { en: "Bank & ATM", id: "Perbankan" } },
    { name: "Gereja Santo Fransiskus Asisi", dist: "538 m", note: { en: "Paroki Tebet", id: "Paroki Tebet" } },
    { name: "RSUD Tebet & Roti Romi", dist: "Nearby", note: { en: "Hospital & Bakery/Culinary", id: "RS & Kuliner Tebet" } },
    { name: "Mayapada Hospital Kuningan", dist: "2.3 km", note: { en: "Hospital", id: "Rumah Sakit" } },
    { name: "Warteg Bahari", dist: "2.1 km", note: { en: "Dining", id: "Tempat Makan" } },
    { name: "Alfamart", dist: "3.0 km", note: { en: "Minimarket reference", id: "Referensi listing" } }
  ],

  houseRules: [
    { en: "Men's boarding house (Kost Putra)", id: "Khusus Kost Putra" },
    { en: "Max 1 person per room", id: "Maks. 1 orang per kamar" },
    { en: "For students & employees", id: "Khusus mahasiswa & karyawan" },
    { en: "Not for married couples", id: "Tidak untuk pasutri" },
    { en: "No pets allowed", id: "Dilarang membawa hewan peliharaan" },
    { en: "Opposite-gender guests not allowed inside rooms", id: "Lawan jenis dilarang masuk kamar" }
  ],

  faqs: [
    {
      q: { en: "How do I check which rooms are open right now?", id: "Bagaimana cara cek kamar yang kosong saat ini?" },
      a: {
        en: "The website highlights sample room types and statuses you can edit in data.js. Tap any WhatsApp button to confirm real-time availability directly with Annisa Nur at 0895-2786-2779.",
        id: "Website menampilkan tipe kamar dan status sampel yang bisa diperbarui lewat data.js. Klik tombol WhatsApp untuk konfirmasi kamar kosong langsung ke Annisa Nur (0895-2786-2779)."
      }
    },
    {
      q: { en: "Is electricity included in the monthly rent?", id: "Apakah harga sewa sudah termasuk listrik?" },
      a: {
        en: "At Kost Putra E3Z 2.0, Tipe A and Tipe B listings include electricity. For AC / Exclusive suites, confirm exact electricity terms with the owner via WhatsApp.",
        id: "Di Kost Putra E3Z 2.0, Tipe A dan Tipe B sudah termasuk listrik. Untuk kamar AC / Exclusive, silakan konfirmasi rincian listrik ke pemilik via WhatsApp."
      }
    },
    {
      q: { en: "Can I visit and see the property in person?", id: "Apakah bisa survei lokasi langsung?" },
      a: {
        en: "Of course! Message us on WhatsApp first to schedule your visit to either Jl. Tebet Barat Dalam I A No.2a or Jl. Tebet Bar. Dalam I i No.21.",
        id: "Tentu bisa! Hubungi kami lewat WhatsApp terlebih dahulu untuk menjadwalkan kunjungan ke E3Z 2.0 atau E3Z Eksklusif."
      }
    },
    {
      q: { en: "What is included in the Private Fitness Studio?", id: "Ada apa saja di Private Fitness Studio?" },
      a: {
        en: "The Exclusive branch (Jl. Tebet Bar. Dalam I i No.21) includes a private gym on Floor 1 exclusively accessible to residents — check @kost_putra_e3z_tebet on Instagram for current gear clips!",
        id: "Cabang Eksklusif (Jl. Tebet Bar. Dalam I i No.21) dilengkapi gym pribadi di lantai 1 — cek @kost_putra_e3z_tebet di Instagram untuk video terbaru!"
      }
    }
  ]
};
