/*
 * E3Z Kost Tebet — Centralized Configuration (DATA)
 * -------------------------------------------------
 * Edit ONLY this file to update owner details, branch addresses,
 * room prices, room dimensions, availability statuses, and item details.
 */
window.E3Z_DATA = {
  brand: {
    name: "E3Z Kost Tebet",
    shortName: "E3Z",
    tagline: "Warm minimalist male boarding houses in Tebet Barat, Jakarta Selatan",
    customDomain: "e3zkostebet.com",
    sampleNotice:
      "Note: Room dimensions, floor assignments, and live availability shown below are sample templates — please confirm current openings and final rates with the owner on WhatsApp.",
    owner: {
      name: "Annisa Nur",
      role: "Owner & Property Manager",
      initials: "AN",
      bio: "Managing two clean, well-kept male kost residences in the heart of Tebet Barat. Dedicated to fast communication, well-maintained facilities, and comfortable living spaces for students and young professionals.",
      foundedYear: null, // Set 4-digit founding year (e.g., 2021) to auto-display years of management
      tenureLabelFallback: "Direct owner-managed",
      responseHours: "08:00 – 21:00 WIB (Daily)",
      whatsappDisplay: "0895-2786-2779",
      whatsappNumber: "6289527862779",
      instagramHandle: "@kost_putra_e3z_tebet",
      instagramUrl: "https://www.instagram.com/kost_putra_e3z_tebet/"
    }
  },

  rules: [
    { icon: "♂", title: "Male-Only Residence", text: "Strictly for male tenants (students and working professionals)." },
    { icon: "1", title: "Single Occupancy", text: "1 person per room to keep the building calm, tidy, and comfortable." },
    { icon: "🐾", title: "No Pets", text: "Pets are not permitted inside rooms or shared corridors." },
    { icon: "🚪", title: "Guest Policy", text: "Opposite-gender guests are not allowed inside tenant rooms." },
    { icon: "🌙", title: "Quiet Hours", text: "Please keep corridor and room noise low after 22:00 WIB." },
    { icon: "🧹", title: "Clean Shared Spaces", text: "Dispose of trash properly and keep parking, laundry, and gym areas tidy." }
  ],

  sharedFacilities: [
    { icon: "📶", title: "High-Speed WiFi", text: "Stable fiber internet across both floors for remote work and streaming." },
    { icon: "🛵", title: "Motorbike Parking", text: "Covered carport behind a slatted steel-and-wood gate for daily commuters." },
    { icon: "🧺", title: "Laundry & Drying Area", text: "Dedicated washing and air-drying corner for hassle-free weekly chores." },
    { icon: "🛡️", title: "24-Hour Security", text: "Secure gated entrance, bright hallway lighting, and monitored common areas." },
    { icon: "💧", title: "Water Dispenser Nook", text: "Refill station in the corridor for everyday drinking water." },
    { icon: "🏋️", title: "Private Fitness Studio", text: "Available at Branch 2 (Eksklusif) on the 1st floor — squat rack, treadmill & free weights." }
  ],

  faqs: [
    {
      q: "Are prices and availability on this website real-time?",
      a: "The site displays template room pricing and sample availability status for previewing the layout and 3D explorer. Always tap WhatsApp to confirm the latest available room and exact monthly rate with Annisa Nur."
    },
    {
      q: "What is the difference between Branch 1 and Branch 2?",
      a: "Kost Putra E3Z 2.0 (Branch 1) offers compact, budget-friendly Tipe A rooms starting at Rp 1.100.000/month. E3Z Eksklusif & Private Fitness Studio (Branch 2) offers larger en-suite Exclusive rooms starting at Rp 2.200.000/month with access to the on-site Private Fitness Studio on 1F."
    },
    {
      q: "How do I use the 3D Explorer?",
      a: "Start outside on the street view, click 'Enter Building' to walk into the hallway, climb the U-turn staircase between 1F and 2F (or use the floor buttons), click any room door to swing it open inward, and explore each room in 360° Cutaway or walkable Inside Eye-Level mode with collision detection and clickable furniture labels."
    },
    {
      q: "How can I schedule a direct viewing?",
      a: "Use any WhatsApp button on this site to send a pre-filled message with your preferred branch, room code, and move-in date."
    },
    {
      q: "Is deposit or electricity included?",
      a: "Deposit terms, electricity tokens, and optional add-ons vary by room type. Please confirm directly with the owner via WhatsApp before booking."
    }
  ],

  branches: [
    {
      id: "branch1",
      shortName: "E3Z 2.0",
      name: "Kost Putra E3Z 2.0",
      tagline: "Compact, clean Tipe A rooms in a quiet Tebet Barat lane",
      address: "Jl. Tebet Barat Dalam I A No.2a, Tebet Barat, Jakarta Selatan",
      mapsUrl: "https://maps.app.goo.gl/nSF5WfTDJJ3u7sYa8",
      priceFrom: 1100000,
      priceLabel: "Rp 1.100.000",
      roomTypeSummary: "Tipe A Standard (2.0 × 2.3 m & 2.5 × 2.5 m)",
      badge: "Budget Friendly",
      hasGym: false,
      highlights: ["Tipe A Rooms", "High-Speed WiFi", "Motorbike Carport", "Laundry Area", "24h Security"],
      floors: [1, 2],
      facadeSign: "KOST PUTRA E3Z 2.0",
      rooms: [
        {
          id: "101", code: "101", label: "Room 101", floor: 1, side: "left", slot: 0,
          type: "Tipe A Standard", preset: "standard",
          width: 2.5, depth: 2.5, price: 1100000, status: "available",
          ac: true, bath: "Shared Bath",
          summary: "Ground-floor corner room with split AC, oak study desk, and wardrobe."
        },
        {
          id: "102", code: "102", label: "Room 102", floor: 1, side: "left", slot: 1,
          type: "Tipe A Compact", preset: "standard",
          width: 2.0, depth: 2.3, price: 1100000, status: "occupied",
          ac: false, bath: "Shared Bath",
          summary: "Efficient 2.0 × 2.3 m unit ideal for minimalist daily living."
        },
        {
          id: "103", code: "103", label: "Room 103", floor: 1, side: "right", slot: 0,
          type: "Tipe A Standard", preset: "standard",
          width: 2.5, depth: 2.5, price: 1100000, status: "available",
          ac: true, bath: "Shared Bath",
          summary: "Bright front-side 1F room near the water dispenser and courtyard."
        },
        {
          id: "104", code: "104", label: "Room 104", floor: 1, side: "right", slot: 1,
          type: "Tipe A Compact", preset: "standard",
          width: 2.0, depth: 2.3, price: 1100000, status: "occupied",
          ac: false, bath: "Shared Bath",
          summary: "Cozy compact unit facing the quiet rear ventilation lightwell."
        },
        {
          id: "201", code: "201", label: "Room 201", floor: 2, side: "left", slot: 0,
          type: "Tipe A Balcony", preset: "standard",
          width: 2.5, depth: 2.5, price: 1200000, status: "available",
          ac: true, bath: "Shared Bath",
          summary: "Upstairs breezy room with natural daylight from the front side."
        },
        {
          id: "202", code: "202", label: "Room 202", floor: 2, side: "left", slot: 1,
          type: "Tipe A Compact", preset: "standard",
          width: 2.0, depth: 2.3, price: 1100000, status: "available",
          ac: false, bath: "Shared Bath",
          summary: "Quiet upper-floor single unit with good airflow and natural light."
        },
        {
          id: "203", code: "203", label: "Room 203", floor: 2, side: "right", slot: 0,
          type: "Tipe A Standard", preset: "standard",
          width: 2.5, depth: 2.5, price: 1200000, status: "occupied",
          ac: true, bath: "Shared Bath",
          summary: "Upper-floor AC unit close to the staircase and balcony terrace."
        },
        {
          id: "204", code: "204", label: "Room 204", floor: 2, side: "right", slot: 1,
          type: "Tipe A Standard", preset: "standard",
          width: 2.5, depth: 2.5, price: 1150000, status: "occupied",
          ac: true, bath: "Shared Bath",
          summary: "Tucked-away upstairs corner room with calm street-free ambiance."
        }
      ]
    },
    {
      id: "branch2",
      shortName: "E3Z Eksklusif",
      name: "E3Z Kost Putra Eksklusif & Private Fitness Studio",
      tagline: "Spacious en-suite rooms paired with an on-site Private Fitness Studio",
      address: "Jl. Tebet Bar. Dalam I i No.21, Tebet Barat, Jakarta Selatan",
      mapsUrl: "https://maps.app.goo.gl/mnS5cpq4WJcoBCfV8",
      priceFrom: 2200000,
      priceLabel: "Rp 2.200.000",
      roomTypeSummary: "Exclusive Suites (3.2 × 3.2 m & 3.5 × 3.2 m) + Private Gym",
      badge: "With Private Gym",
      hasGym: true,
      highlights: ["Private Fitness Studio", "En-Suite Bath", "Inverter AC & Smart TV", "Mini-Fridge", "Full-Length Mirror"],
      floors: [1, 2],
      facadeSign: "E3Z EKSKLUSIF & GYM",
      rooms: [
        {
          id: "GYM", code: "GYM", label: "Private Fitness Studio", floor: 1, side: "left", slot: 0,
          type: "Shared Facility", preset: "gym",
          width: 4.8, depth: 4.2, price: 0, status: "facility",
          ac: true, bath: "Hydration & Towel Corner",
          summary: "Resident-only strength & cardio studio on 1F featuring squat rack, treadmill, adjustable bench, dumbbell rack, and kettlebells."
        },
        {
          id: "E101", code: "E101", label: "Suite E101", floor: 1, side: "right", slot: 0,
          type: "Exclusive En-Suite", preset: "exclusive",
          width: 3.2, depth: 3.2, price: 2200000, status: "available",
          ac: true, bath: "En-Suite Bath",
          summary: "Ground-floor suite with queen bed, glass shower alcove, smart TV, mini-fridge, and quick access to the gym."
        },
        {
          id: "E102", code: "E102", label: "Suite E102", floor: 1, side: "right", slot: 1,
          type: "Exclusive Plus", preset: "exclusive",
          width: 3.5, depth: 3.2, price: 2450000, status: "occupied",
          ac: true, bath: "En-Suite Bath",
          summary: "Wider 3.5 × 3.2 m suite with generous workspace and full-length wardrobe mirror."
        },
        {
          id: "E201", code: "E201", label: "Suite E201", floor: 2, side: "left", slot: 0,
          type: "Exclusive Balcony", preset: "exclusive",
          width: 3.5, depth: 3.2, price: 2500000, status: "available",
          ac: true, bath: "En-Suite Bath",
          summary: "Flagship upstairs suite with sliding glass balcony opening, warm oak slats, and TV wall."
        },
        {
          id: "E202", code: "E202", label: "Suite E202", floor: 2, side: "left", slot: 1,
          type: "Exclusive En-Suite", preset: "exclusive",
          width: 3.2, depth: 3.2, price: 2250000, status: "occupied",
          ac: true, bath: "En-Suite Bath",
          summary: "Sunlit 2F suite tailored for hybrid workers with ergonomic chair and wide desk."
        },
        {
          id: "E203", code: "E203", label: "Suite E203", floor: 2, side: "right", slot: 0,
          type: "Exclusive En-Suite", preset: "exclusive",
          width: 3.2, depth: 3.2, price: 2200000, status: "available",
          ac: true, bath: "En-Suite Bath",
          summary: "Minimalist pastel-orange suite with under-bed LED accent glow and en-suite glass bath."
        },
        {
          id: "E204", code: "E204", label: "Suite E204", floor: 2, side: "right", slot: 1,
          type: "Exclusive Plus", preset: "exclusive",
          width: 3.5, depth: 3.2, price: 2450000, status: "occupied",
          ac: true, bath: "En-Suite Bath",
          summary: "Spacious corner suite on 2F with extra desk depth, bookshelf, and quiet rear light."
        }
      ]
    }
  ]
};
