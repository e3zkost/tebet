/**
 * E3Z Kost Tebet — Centralized Property Configuration (v4)
 *
 * Edit prices, availability statuses, branch addresses, room specs,
 * house rules, and WhatsApp details here. Changes automatically reflect
 * across all 5 pages AND inside the 3D Explorer & synced 2D SVG floor plan.
 *
 * Availability status options: 'available' | 'limited' | 'full'
 */

window.E3Z_DATA = {
  brand: {
    name: "E3Z Kost Tebet",
    shortMark: "E3",
    tagline: "Warm, calm, minimalist living in Tebet Barat, South Jakarta.",
    subtitle: "Two thoughtfully kept male-only residences — from practical daily rooms to exclusive suites with a private fitness studio.",
    city: "Tebet Barat, Jakarta Selatan",
    year: 2026
  },

  owner: {
    name: "Annisa Nur",
    initials: "AN",
    role: "Owner & Property Manager",
    whatsappDisplay: "0895-2786-2779",
    whatsappNumber: "6289527862779",
    responseHours: "Daily, 08:00 – 21:00 WIB",
    bio: "Annisa directly oversees room readiness, resident onboarding, maintenance, and house standards across both E3Z Kost branches in Tebet Barat. Inquiries go straight to the owner — no broker fees, clear terms, and responsive support.",
    highlights: [
      { label: "Direct Owner Booking", value: "No Agent Fees" },
      { label: "Typical Reply Time", value: "Under 1 Hour" },
      { label: "Managed Branches", value: "2 in Tebet Barat" },
      { label: "Tour Options", value: "In-Person & 3D" }
    ]
  },

  branches: [
    {
      id: "putra-2",
      name: "Kost Putra E3Z 2.0",
      shortName: "E3Z 2.0",
      badge: "Standard & AC",
      audience: "Male Only (Kost Putra)",
      address: "Jl. Tebet Barat Dalam I A No.2a, Tebet Barat, Kec. Tebet, Jakarta Selatan",
      shortAddress: "Jl. Tebet Barat Dalam I A No.2a",
      mapQuery: "Jl.+Tebet+Barat+Dalam+I+A+No.2a,+Tebet+Barat,+Jakarta+Selatan",
      floors: 2,
      priceRange: "Rp950.000 – Rp1.350.000",
      summary: "Quiet residential boarding house tailored for students and young professionals seeking clean, affordable, well-connected living in central Tebet.",
      highlights: [
        "High-speed WiFi",
        "Parking area",
        "24-hour security",
        "Shared pantry & dining nook",
        "Tipe A & Tipe B rooms"
      ],
      buildingSpec: {
        width: 12.0,
        depth: 9.0,
        floorHeight: 3.15,
        hallwayZ: 0.0,
        hallwayWidth: 1.85,
        stairX: 4.35,
        stairZ: 0.0
      },
      // Room coordinates are in meters relative to building center (x: -6..+6, z: -4.5..+4.5)
      // Hallway occupies z = -0.92 to +0.92; front facade faces +Z
      rooms: [
        {
          id: "p2-101",
          code: "101",
          label: "Tipe A · L1 West",
          type: "Tipe A",
          floor: 1,
          price: 950000,
          size: "3 × 3 m (9 m²)",
          status: "available",
          preset: "tipe-a",
          bathroom: "Shared clean bathroom",
          cooling: "Ceiling fan / AC ready",
          bed: "Single bed (100×200)",
          amenities: ["High-speed WiFi", "Single bed & linen", "Study desk & chair", "2-door wardrobe", "Window ventilation"],
          description: "Practical ground-floor room facing the quiet side garden lane, great for light sleepers and daily commuters.",
          x: -3.9, z: -2.7, w: 3.6, d: 3.3, doorSide: "south"
        },
        {
          id: "p2-102",
          code: "102",
          label: "Tipe B · L1 Center",
          type: "Tipe B",
          floor: 1,
          price: 1350000,
          size: "3.4 × 3.3 m (11 m²)",
          status: "limited",
          preset: "tipe-b",
          bathroom: "Private en-suite bathroom",
          cooling: "AC included",
          bed: "Single Plus bed (120×200)",
          amenities: ["Air conditioning", "En-suite bathroom", "High-speed WiFi", "Work desk & chair", "Wardrobe & mirror"],
          description: "Upgraded ground-floor unit with private en-suite bath and AC — easy step-in access from the front courtyard.",
          x: -0.1, z: -2.7, w: 3.8, d: 3.3, doorSide: "south"
        },
        {
          id: "p2-103",
          code: "103",
          label: "Tipe A · L1 South",
          type: "Tipe A",
          floor: 1,
          price: 950000,
          size: "3 × 3 m (9 m²)",
          status: "available",
          preset: "tipe-a",
          bathroom: "Shared clean bathroom",
          cooling: "Wall fan",
          bed: "Single bed (100×200)",
          amenities: ["High-speed WiFi", "Single bed & mattress", "Wardrobe", "Study desk", "Natural daylight window"],
          description: "Bright front-facing ground room close to the motorcycle parking zone and main entryway.",
          x: -3.9, z: 2.7, w: 3.6, d: 3.3, doorSide: "north"
        },
        {
          id: "p2-104",
          code: "104",
          label: "Tipe B · L1 Front",
          type: "Tipe B",
          floor: 1,
          price: 1350000,
          size: "3.4 × 3.3 m (11 m²)",
          status: "full",
          preset: "tipe-b",
          bathroom: "Private en-suite bathroom",
          cooling: "AC included",
          bed: "Single Plus bed (120×200)",
          amenities: ["Air conditioning", "En-suite bathroom", "High-speed WiFi", "Ergonomic chair", "Blackout curtain"],
          description: "Popular front AC room with glass-partitioned shower corner and dedicated wall desk.",
          x: -0.1, z: 2.7, w: 3.8, d: 3.3, doorSide: "north"
        },
        {
          id: "p2-201",
          code: "201",
          label: "Tipe A · L2 West",
          type: "Tipe A",
          floor: 2,
          price: 950000,
          size: "3 × 3 m (9 m²)",
          status: "limited",
          preset: "tipe-a",
          bathroom: "Shared clean bathroom",
          cooling: "Ceiling fan",
          bed: "Single bed (100×200)",
          amenities: ["High-speed WiFi", "Elevated airflow", "Study desk", "2-door wardrobe", "Shared balcony access"],
          description: "Second-floor room with breezy cross-ventilation and calm afternoon light above the courtyard.",
          x: -3.9, z: -2.7, w: 3.6, d: 3.3, doorSide: "south"
        },
        {
          id: "p2-202",
          code: "202",
          label: "Tipe B · L2 Center",
          type: "Tipe B",
          floor: 2,
          price: 1350000,
          size: "3.4 × 3.3 m (11 m²)",
          status: "available",
          preset: "tipe-b",
          bathroom: "Private en-suite bathroom",
          cooling: "AC included",
          bed: "Single Plus bed (120×200)",
          amenities: ["Air conditioning", "En-suite bathroom", "High-speed WiFi", "Desk & chair", "Warm task lamp"],
          description: "Quiet upper-floor Tipe B room right off the landing from the U-turn staircase.",
          x: -0.1, z: -2.7, w: 3.8, d: 3.3, doorSide: "south"
        },
        {
          id: "p2-203",
          code: "203",
          label: "Tipe A · L2 Balcony",
          type: "Tipe A",
          floor: 2,
          price: 990000,
          size: "3 × 3 m (9 m²)",
          status: "full",
          preset: "tipe-a",
          bathroom: "Shared clean bathroom",
          cooling: "Ceiling fan",
          bed: "Single bed (100×200)",
          amenities: ["High-speed WiFi", "Balcony breeze", "Wardrobe", "Study desk", "Terracotta accent decor"],
          description: "Second-floor standard room adjacent to the front balcony overhang.",
          x: -3.9, z: 2.7, w: 3.6, d: 3.3, doorSide: "north"
        },
        {
          id: "p2-204",
          code: "204",
          label: "Tipe B · L2 Front",
          type: "Tipe B",
          floor: 2,
          price: 1350000,
          size: "3.4 × 3.3 m (11 m²)",
          status: "limited",
          preset: "tipe-b",
          bathroom: "Private en-suite bathroom",
          cooling: "AC included",
          bed: "Single Plus bed (120×200)",
          amenities: ["Air conditioning", "En-suite bathroom", "High-speed WiFi", "Balcony facing window", "Storage wardrobe"],
          description: "Top-floor front suite option with strong daylight and crisp acoustic separation.",
          x: -0.1, z: 2.7, w: 3.8, d: 3.3, doorSide: "north"
        }
      ]
    },

    {
      id: "exclusive-gym",
      name: "E3Z Exclusive & Fitness",
      shortName: "Exclusive + Gym",
      badge: "Suites & Private Gym",
      audience: "Male Only · Exclusive Suites",
      address: "Jl. Tebet Barat Dalam I i No.21, Tebet Barat, Kec. Tebet, Jakarta Selatan",
      shortAddress: "Jl. Tebet Barat Dalam I i No.21",
      mapQuery: "Jl.+Tebet+Barat+Dalam+I+i+No.21,+Tebet+Barat,+Jakarta+Selatan",
      floors: 2,
      priceRange: "Rp2.200.000 – Rp2.500.000",
      summary: "Upgraded 2-story residence featuring spacious air-conditioned en-suite suites and a residents-only private fitness studio downstairs.",
      highlights: [
        "Private fitness studio (Lantai 1)",
        "En-suite hot-water bathrooms",
        "High-speed WiFi",
        "24-hour security & CCTV",
        "Dedicated parking"
      ],
      buildingSpec: {
        width: 12.6,
        depth: 9.2,
        floorHeight: 3.25,
        hallwayZ: 0.0,
        hallwayWidth: 1.9,
        stairX: 4.55,
        stairZ: 0.0
      },
      rooms: [
        {
          id: "ex-101",
          code: "GYM",
          label: "Private Fitness Studio",
          type: "Amenity",
          floor: 1,
          price: 0,
          size: "4.6 × 3.4 m (15.6 m²)",
          status: "available",
          preset: "gym",
          bathroom: "Adjacent common restroom",
          cooling: "AC included",
          bed: "Shared resident studio",
          amenities: ["Dumbbell rack & bench", "Squat rack & barbell", "Treadmill", "Yoga mats & kettlebells", "Full wall mirror"],
          description: "Complimentary residents-only workout space with rubberized flooring, natural airflow, and full-length mirror wall.",
          x: -3.55, z: -2.75, w: 4.9, d: 3.4, doorSide: "south"
        },
        {
          id: "ex-102",
          code: "E102",
          label: "Exclusive Suite · L1 Garden",
          type: "Exclusive Suite",
          floor: 1,
          price: 2200000,
          size: "4 × 3.4 m (13.6 m²)",
          status: "available",
          preset: "exclusive",
          bathroom: "En-suite + water heater",
          cooling: "AC included",
          bed: "Queen bed (160×200)",
          amenities: ["Queen bed & linens", "Water heater", "Smart TV panel", "Wide oak desk", "Glass shower enclosure"],
          description: "Refined ground-floor suite with warm wood finishes, walk-in shower divider, and generous work-from-home desk.",
          x: 0.95, z: -2.75, w: 3.8, d: 3.4, doorSide: "south"
        },
        {
          id: "ex-103",
          code: "E103",
          label: "Exclusive Suite · L1 Front",
          type: "Exclusive Suite",
          floor: 1,
          price: 2200000,
          size: "4.2 × 3.4 m (14.3 m²)",
          status: "limited",
          preset: "exclusive",
          bathroom: "En-suite + water heater",
          cooling: "AC included",
          bed: "Queen bed (160×200)",
          amenities: ["Queen bed", "Water heater", "Smart TV panel", "Area rug & accent lamp", "Wardrobe & mirror"],
          description: "Ground-floor suite with soft daylight drapes and quick access to parking and the fitness studio.",
          x: -3.2, z: 2.75, w: 4.4, d: 3.4, doorSide: "north"
        },
        {
          id: "ex-201",
          code: "E201",
          label: "Corner Suite · L2 West",
          type: "Corner Suite",
          floor: 2,
          price: 2500000,
          size: "4.8 × 3.4 m (16.3 m²)",
          status: "available",
          preset: "exclusive",
          bathroom: "En-suite + water heater",
          cooling: "AC included",
          bed: "Queen bed (160×200)",
          amenities: ["Queen bed", "Mini fridge", "Water heater", "Wide corner windows", "Smart TV & oak vanity"],
          description: "Our largest corner unit on Lantai 2, combining generous floor space, mini fridge, and panoramic corner windows.",
          x: -3.55, z: -2.75, w: 4.9, d: 3.4, doorSide: "south"
        },
        {
          id: "ex-202",
          code: "E202",
          label: "Exclusive Suite · L2 East",
          type: "Exclusive Suite",
          floor: 2,
          price: 2200000,
          size: "4 × 3.4 m (13.6 m²)",
          status: "full",
          preset: "exclusive",
          bathroom: "En-suite + water heater",
          cooling: "AC included",
          bed: "Queen bed (160×200)",
          amenities: ["Queen bed", "Water heater", "Air conditioning", "Dedicated desk", "High-speed WiFi"],
          description: "Peaceful second-floor suite directly off the U-turn staircase landing.",
          x: 0.95, z: -2.75, w: 3.8, d: 3.4, doorSide: "south"
        },
        {
          id: "ex-203",
          code: "E203",
          label: "Exclusive Suite · L2 Balcony",
          type: "Exclusive Suite",
          floor: 2,
          price: 2350000,
          size: "4.4 × 3.4 m (15 m²)",
          status: "limited",
          preset: "exclusive",
          bathroom: "En-suite + water heater",
          cooling: "AC included",
          bed: "Queen bed (160×200)",
          amenities: ["Queen bed", "Sliding balcony view", "Water heater", "Smart TV panel", "Woven area rug"],
          description: "Front-facing balcony suite featuring sunlit mornings, quiet glass glazing, and full oak furnishings.",
          x: -3.2, z: 2.75, w: 4.4, d: 3.4, doorSide: "north"
        }
      ]
    }
  ],

  facilities: [
    { icon: "wifi", title: "High-Speed WiFi", desc: "Reliable fiber coverage across Lantai 1 and Lantai 2 for WFH, classes, and streaming." },
    { icon: "shield", title: "24-Hour Security", desc: "CCTV monitoring in hallways and entry courtyard with secure resident access." },
    { icon: "parking", title: "Dedicated Parking", desc: "On-site parking slots tucked off the main Tebet Barat Dalam street traffic." },
    { icon: "dumbbell", title: "Private Fitness Studio", desc: "Residents-only workout room at E3Z Exclusive & Fitness (Jl. Tebet Barat Dalam I i No.21)." },
    { icon: "droplet", title: "Clean En-Suite & Shared Baths", desc: "Well-maintained bathrooms with water heaters in all Exclusive suites." },
    { icon: "sparkles", title: "Calm Minimalist Interiors", desc: "Warm plaster walls, natural wood tones, and tidy shared hallways maintained regularly." }
  ],

  rules: [
    { title: "Male-Only Occupancy", text: "Both E3Z branches are male-only boarding residences (Kost Putra) to keep daily routines comfortable and consistent." },
    { title: "Single-Person Limit", text: "Each room is strictly designated for one registered resident." },
    { title: "No Opposite-Gender Guests in Rooms", text: "Opposite-gender visitors are not permitted inside private rooms; brief drop-offs remain at the front area." },
    { title: "Quiet Hours After 22:00 WIB", text: "Keep music, phone calls, and hallway conversations low after 10 PM so everyone can rest well." },
    { title: "No Pets Allowed", text: "To maintain allergen-free interiors and clean shared corridors, pets are not permitted." },
    { title: "Keep Shared Spaces Clean", text: "Clean up after using the pantry, shared bathrooms, parking bays, or private fitness studio." }
  ],

  nearby: [
    { name: "Tebet Barat Dalam Eateries", dist: "2–5 min walk" },
    { name: "Alfamart / Indomaret / Coffee Shops", dist: "3 min walk" },
    { name: "Tebet Eco Park", dist: "7 min drive" },
    { name: "Stasiun KRL Tebet", dist: "8–10 min drive" },
    { name: "Kota Kasablanka / Kuningan", dist: "12–15 min drive" },
    { name: "MT Haryono / Cawang Corridor", dist: "10 min drive" }
  ],

  faqs: [
    {
      q: "How do I check live room availability and book a viewing?",
      a: "Message owner Annisa Nur directly on WhatsApp at 0895-2786-2779, or use the prefilled inquiry form on the Owner page. You can also preview layouts right now in the 3D Explorer."
    },
    {
      q: "Which branch has the private fitness studio?",
      a: "The private fitness studio is located on Lantai 1 of Branch 2 — E3Z Exclusive & Fitness at Jl. Tebet Barat Dalam I i No.21."
    },
    {
      q: "What is the monthly rent range?",
      a: "Standard rooms at Kost Putra E3Z 2.0 start at Rp950.000/month (Tipe A) up to Rp1.350.000/month (Tipe B AC + en-suite). Exclusive Suites at Branch 2 range from Rp2.200.000 to Rp2.500.000/month."
    },
    {
      q: "Are pets or overnight guests allowed?",
      a: "No pets are permitted, rooms are strictly single-occupancy, and opposite-gender guests are not allowed inside rooms. Quiet hours begin at 22:00 WIB."
    },
    {
      q: "Can I use the 3D Explorer on my phone?",
      a: "Yes. The 3D Explorer adapts automatically to mobile screens with touch orbit, an on-screen D-pad for hallway & interior walking, and a synchronized 2D SVG floor plan fallback."
    }
  ]
};
