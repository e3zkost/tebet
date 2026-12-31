/* =====================================================================
 * E3Z KOST TEBET — SHARED INTERACTIVE SITE LOGIC (site.js)
 * Handles:
 *   - Bilingual EN / ID toggle persisted in localStorage
 *   - Shared header dropdown & mobile navigation
 *   - Joyful greeting, confetti sparks, vibe picker
 *   - Guided 5-slide carousel (index.html) w/ keyboard + swipe + URL sync
 *   - Room filtering, room modal & WhatsApp deep-links
 *   - Classic page renderers (profile, owner, locations)
 * ===================================================================== */

(function () {
  const DATA = window.E3Z_DATA;
  if (!DATA) return;

  const STORAGE_KEY = "e3z_lang";
  let lang = localStorage.getItem(STORAGE_KEY) || "en";
  if (lang !== "en" && lang !== "id") lang = "en";

  // Helper: pick translation string from {en, id} or plain string
  function t(val) {
    if (val == null) return "";
    if (typeof val === "string") return val;
    return val[lang] || val.en || "";
  }

  function formatRp(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function waUrl(message) {
    return `https://wa.me/${DATA.brand.whatsappRaw}?text=${encodeURIComponent(message)}`;
  }

  function statusLabel(status) {
    const map = {
      available: { en: "Available", id: "Tersedia" },
      limited: { en: "Limited", id: "Terbatas" },
      full: { en: "Full", id: "Penuh" }
    };
    return t(map[status] || map.available);
  }

  // Static UI dictionary for data-i18n attributes
  const UI_STRINGS = {
    nav_tour: { en: "Guided Tour", id: "Tur Interaktif" },
    nav_about: { en: "About Kost", id: "Tentang Kost" },
    nav_owner: { en: "Owner", id: "Pemilik" },
    nav_locations: { en: "Locations", id: "Lokasi" },
    nav_3d: { en: "3D Explorer", id: "Eksplor 3D" },
    classic_menu: { en: "Normal Website", id: "Website Normal" },

    step_1: { en: "Hi!", id: "Halo!" },
    step_2: { en: "Kost", id: "Kost" },
    step_3: { en: "Owner", id: "Pemilik" },
    step_4: { en: "Rooms", id: "Kamar" },
    step_5: { en: "3D", id: "3D" },

    hero_title_1: { en: "Welcome home to", id: "Selamat datang di" },
    hero_sub: {
      en: "A warm, safe, and happy place to stay in Tebet Barat, Jakarta Selatan. Slide through to meet us, pick your dream room, and walk through in 3D!",
      id: "Hunian kost putra yang hangat, aman, dan nyaman di Tebet Barat, Jakarta Selatan. Geser untuk kenalan, pilih kamar favorit, dan jelajahi versi 3D-nya!"
    },
    hero_cta: { en: "Slide to Explore", id: "Geser untuk Jelajahi" },
    hero_jump_3d: { en: "Jump to 3D", id: "Langsung ke 3D" },
    vibe_prompt: { en: "Quick vibe check — what are you looking for?", id: "Sedang mencari kamar seperti apa?" },
    vibe_all: { en: "Just Exploring", id: "Lihat Semua" },
    vibe_budget: { en: "Cozy & Budget", id: "Hemat & Nyaman" },
    vibe_ac: { en: "With AC", id: "Pakai AC" },
    vibe_gym: { en: "Private Gym Access", id: "Akses Gym Pribadi" },

    about_eyebrow: { en: "Step 2 · What is E3Z Kost?", id: "Langkah 2 · Apa Itu E3Z Kost?" },
    about_title: { en: "Two thoughtfully kept branches in Tebet Barat", id: "Dua cabang kost nyaman di Tebet Barat" },
    about_lead: {
      en: "Tap either branch below to explore facilities, address details, and what makes life behind McD Tebet feel so easy.",
      id: "Pilih salah satu cabang di bawah untuk melihat fasilitas, lokasi, dan kenyamanan di kawasan belakang McD Tebet."
    },
    about_next: { en: "Meet the Owner", id: "Kenalan dengan Pemilik" },
    facilities_title: { en: "Included Highlights & Facilities", id: "Fasilitas Utama" },
    open_maps: { en: "Open Google Maps", id: "Buka Google Maps" },

    owner_eyebrow: { en: "Step 3 · Meet the Owner", id: "Langkah 3 · Kenalan dengan Pemilik" },
    owner_title: { en: "Hosted with care by", id: "Dikelola penuh perhatian oleh" },
    owner_wa: { en: "Chat on WhatsApp", id: "Chat WhatsApp" },
    owner_ig: { en: "Instagram", id: "Instagram" },
    owner_next: { en: "Browse Room Types", id: "Lihat Tipe Kamar" },

    rooms_eyebrow: { en: "Step 4 · Room Types", id: "Langkah 4 · Tipe Kamar" },
    rooms_title: { en: "Find the room that feels like you", id: "Pilih kamar yang paling pas untukmu" },
    rooms_lead: {
      en: "Compare sizes, monthly rates, and features across both Tebet branches. Tap any room to inspect details or jump straight inside it in 3D!",
      id: "Bandingkan ukuran, harga per bulan, dan fasilitas di kedua cabang. Klik kamar mana saja untuk detail atau langsung lihat di 3D!"
    },
    filter_all: { en: "All Rooms", id: "Semua Kamar" },
    available_only: { en: "Available / Limited only", id: "Hanya Tersedia / Terbatas" },
    rooms_next: { en: "Explore in 3D Tour", id: "Mulai Tur 3D" },
    sample_disclaimer: {
      en: "Editable sample data: Confirm live room availability and A+ / Exclusive prices directly with Annisa Nur via WhatsApp before booking.",
      id: "Data sampel dapat diedit di data.js: Konfirmasi ketersediaan & harga terbaru kamar A+ / Exclusive langsung ke Annisa Nur via WhatsApp."
    },

    portal_eyebrow: { en: "Step 5 · Interactive 3D Tour", id: "Langkah 5 · Tur 3D Interaktif" },
    portal_title: { en: "Step inside your future room in 3D", id: "Jelajahi calon kamarmu secara 3D" },
    portal_lead: {
      en: "Rotate, zoom, switch between Floor 1 & Floor 2, check the Private Fitness Studio, and tap any room! When you're done, one click brings you straight back to the normal website.",
      id: "Putar, zoom, ganti Lantai 1 & Lantai 2, intip Private Fitness Studio, lalu klik kamar mana pun! Selesai melihat 3D, tinggal satu klik untuk kembali ke website normal."
    },
    portal_hint: {
      en: "Drag to orbit · Scroll to zoom · Click any room · Always has a Back to Website button!",
      id: "Geser untuk putar · Scroll untuk zoom · Klik kamar · Tombol Kembali ke Website selalu tersedia!"
    },
    portal_classic: {
      en: "Or open the normal multi-page website:",
      id: "Atau buka halaman website normal:"
    },

    dock_back: { en: "Back", id: "Kembali" },
    dock_next: { en: "Next", id: "Lanjut" },
    dock_hint: { en: "Swipe or use ← → keys", id: "Geser atau tombol ← →" },
    back_to_website: { en: "Back to Website", id: "Kembali ke Website" },
    view_in_3d: { en: "View in 3D", id: "Lihat 3D" },
    details_btn: { en: "Details", id: "Detail" },
    book_wa: { en: "Ask via WhatsApp", id: "Tanya via WhatsApp" },
    floor_label: { en: "Floor", id: "Lantai" },
    per_month: { en: "/ month", id: "/ bulan" },
    recommended: { en: "Matches your vibe!", id: "Cocok dengan pilihanmu!" },
    footer_note: {
      en: "Made with warm vibes for E3Z Kost Tebet · Edit prices & room statuses anytime in data.js",
      id: "Dibuat khusus untuk E3Z Kost Tebet · Edit harga & status kamar kapan saja di data.js"
    }
  };

  function getGreeting() {
    const h = new Date().getHours();
    if (h >= 4 && h < 11) return { en: "Good morning! ☀️", id: "Selamat pagi! ☀️" };
    if (h >= 11 && h < 15) return { en: "Good afternoon! 🌤️", id: "Selamat siang! 🌤️" };
    if (h >= 15 && h < 18) return { en: "Happy afternoon! 🍊", id: "Selamat sore! 🍊" };
    return { en: "Good evening! ✨", id: "Selamat malam! ✨" };
  }

  // Cheerful pastel confetti spark burst
  function burstSparks(originX, originY, count = 14) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let layer = document.querySelector(".spark-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.className = "spark-layer";
      document.body.appendChild(layer);
    }
    const colors = ["#FF8A4C", "#FF6F35", "#FFD166", "#52B788", "#FFB48C", "#73B3E6"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "spark";
      el.style.left = originX + "px";
      el.style.top = originY + "px";
      el.style.background = colors[i % colors.length];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = 46 + Math.random() * 84;
      el.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      el.style.setProperty("--dy", Math.sin(angle) * dist - 18 + "px");
      el.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
      layer.appendChild(el);
      setTimeout(() => el.remove(), 900);
    }
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (UI_STRINGS[key]) el.textContent = t(UI_STRINGS[key]);
    });
    document.querySelectorAll("[data-greeting]").forEach(el => {
      el.textContent = t(getGreeting());
    });
    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
  }

  // Shared SVG icon helpers
  const ICONS = {
    shield: `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    bolt: `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    sparkles: `<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/></svg>`,
    arrowRight: `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>`,
    pin: `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`
  };

  // Room Modal (shared across index & locations)
  function ensureModal() {
    let backdrop = document.getElementById("room-modal");
    if (backdrop) return backdrop;
    backdrop = document.createElement("div");
    backdrop.id = "room-modal";
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `
      <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modal-room-title">
        <button class="modal-close" id="modal-close-btn" aria-label="Close">&times;</button>
        <div id="modal-content"></div>
      </div>`;
    document.body.appendChild(backdrop);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop || e.target.id === "modal-close-btn") {
        backdrop.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") backdrop.classList.remove("open");
    });
    return backdrop;
  }

  function openRoomModal(branchId, roomId, fromPage) {
    const branch = DATA.branches.find(b => b.id === branchId);
    const room = branch && branch.rooms.find(r => r.id === roomId);
    if (!branch || !room) return;
    const backdrop = ensureModal();
    const content = backdrop.querySelector("#modal-content");
    const msg = lang === "id"
      ? `Halo Kak Annisa, saya tertarik dengan kamar ${room.name} (${room.code}) di ${branch.name} (${room.width}×${room.depth} m, ${formatRp(room.price)}/bulan). Apakah masih tersedia?`
      : `Hi Annisa! I'm interested in Room ${room.code} — ${room.name} at ${branch.name} (${room.width}×${room.depth} m, ${formatRp(room.price)}/month). Is it available?`;

    content.innerHTML = `
      <span class="eyebrow">${branch.shortName} · ${t(UI_STRINGS.floor_label)} ${room.floor}</span>
      <h2 id="modal-room-title" class="section-title" style="margin-top:12px;">${room.name} — #${room.code}</h2>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
        <span class="status-badge status-${room.status}">${statusLabel(room.status)}</span>
        <span class="pill pill-orange">${room.width} × ${room.depth} m</span>
        ${room.hasAC ? `<span class="pill pill-sky">AC</span>` : ``}
        ${room.privateBath ? `<span class="pill pill-sage">${lang === "id" ? "KM Dalam" : "Private Bath"}</span>` : ``}
        ${room.electricityIncluded ? `<span class="pill pill-sun">${lang === "id" ? "Termasuk Listrik" : "Electricity Incl."}</span>` : ``}
      </div>
      <div class="room-price" style="font-size:1.55rem;">${formatRp(room.price)} <small>${t(UI_STRINGS.per_month)}</small></div>
      <p style="color:var(--ink-soft);margin:0 0 14px;">${t(room.description)}</p>
      <div class="pill-row" style="margin-bottom:16px;">
        ${t(room.highlights).map(h => `<span class="pill">${h}</span>`).join("")}
      </div>
      <p class="sample-note" style="margin:0 0 18px;">
        ${room.isSample ? (lang === "id" ? "⚠️ Harga & status kamar ini adalah data sampel (editable di data.js). Mohon konfirmasi langsung ke pemilik." : "⚠️ Sample rate & status (editable in data.js). Please confirm live availability directly with the owner.") : (lang === "id" ? "📍 Cek ketersediaan terbaru langsung dengan pemilik via WhatsApp." : "📍 Confirm current availability directly with the owner via WhatsApp.")}
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn btn-primary" href="explorer.html?branch=${encodeURIComponent(branch.id)}&room=${encodeURIComponent(room.id)}&from=${encodeURIComponent(fromPage || "index")}">${t(UI_STRINGS.view_in_3d)} ${ICONS.arrowRight}</a>
        <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${waUrl(msg)}">${t(UI_STRINGS.book_wa)}</a>
      </div>
    `;
    backdrop.classList.add("open");
  }

  // ---------------- Shared header interactions ----------------
  function initHeader() {
    document.querySelectorAll(".lang-btn").forEach(btn => {
      btn.addEventListener("click", (e) => {
        lang = btn.dataset.lang;
        localStorage.setItem(STORAGE_KEY, lang);
        applyStaticI18n();
        renderCurrentPage();
        burstSparks(e.clientX || window.innerWidth / 2, e.clientY || 60, 8);
      });
    });

    document.querySelectorAll(".dropdown").forEach(dd => {
      const trigger = dd.querySelector("[data-dropdown-btn]");
      if (!trigger) return;
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        dd.classList.toggle("open");
      });
    });
    document.addEventListener("click", () => {
      document.querySelectorAll(".dropdown.open").forEach(dd => dd.classList.remove("open"));
    });

    const menuBtn = document.getElementById("mobile-menu-btn");
    const navLinks = document.getElementById("main-nav-links");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => navLinks.classList.toggle("mobile-open"));
    }
  }

  // ---------------- INDEX.HTML: Guided Interactive 5-Slide Deck ----------------
  let currentSlide = 0;
  let selectedBranchId = DATA.branches[0].id;
  let roomBranchFilter = "all";
  let roomAvailOnly = false;
  let selectedVibe = "all";
  const visitedSlides = new Set([0]);

  function getInitialSlide() {
    const params = new URLSearchParams(window.location.search);
    const step = parseInt(params.get("step"), 10);
    if (!Number.isNaN(step) && step >= 1 && step <= 5) return step - 1;
    const hashMap = { "#hi": 0, "#about": 1, "#kost": 1, "#owner": 2, "#rooms": 3, "#3d": 4 };
    const h = window.location.hash.toLowerCase();
    return hashMap[h] !== undefined ? hashMap[h] : 0;
  }

  function goToSlide(index, celebrate = false, originEvent = null) {
    const total = 5;
    currentSlide = Math.max(0, Math.min(total - 1, index));
    visitedSlides.add(currentSlide);

    const track = document.getElementById("slides-track");
    if (track) track.style.transform = `translateX(-${currentSlide * 100}%)`;

    document.querySelectorAll(".slide-panel").forEach((panel, i) => {
      panel.classList.toggle("is-active", i === currentSlide);
    });
    document.querySelectorAll(".step-pill").forEach((pill, i) => {
      pill.classList.toggle("active", i === currentSlide);
      pill.classList.toggle("visited", visitedSlides.has(i) && i !== currentSlide);
    });
    document.querySelectorAll(".dock-dot").forEach((dot, i) => {
      dot.classList.toggle("active", i === currentSlide);
    });

    const backBtn = document.getElementById("dock-back");
    const nextBtn = document.getElementById("dock-next");
    if (backBtn) {
      backBtn.disabled = currentSlide === 0;
      backBtn.style.opacity = currentSlide === 0 ? "0.4" : "1";
    }
    if (nextBtn) {
      if (currentSlide === total - 1) {
        nextBtn.innerHTML = `${lang === "id" ? "Buka 3D" : "Launch 3D"} ${ICONS.arrowRight}`;
      } else {
        nextBtn.innerHTML = `${t(UI_STRINGS.dock_next)} ${ICONS.arrowRight}`;
      }
    }

    // Update URL cleanly so Back from 3D returns cleanly
    const url = new URL(window.location.href);
    url.searchParams.set("step", String(currentSlide + 1));
    window.history.replaceState({}, "", url.toString());

    window.scrollTo({ top: 0, behavior: "smooth" });
    if (celebrate && originEvent) {
      burstSparks(originEvent.clientX || window.innerWidth / 2, originEvent.clientY || window.innerHeight * 0.65, 14);
    }
  }

  function renderAboutSlide() {
    const grid = document.getElementById("branch-selector-grid");
    const detail = document.getElementById("branch-detail-panel");
    if (!grid || !detail) return;

    grid.innerHTML = DATA.branches.map(b => `
      <button type="button" class="branch-card ${b.id === selectedBranchId ? "selected" : ""}" data-select-branch="${b.id}">
        <span class="branch-tag">${t(b.badge)}</span>
        <h3 style="font-family:var(--font-display);margin:0 0 6px;font-size:1.38rem;">${b.name}</h3>
        <p style="margin:0 0 10px;color:var(--ink-soft);font-size:0.9rem;">${t(b.summary)}</p>
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
          <strong style="color:var(--orange-600);font-size:0.96rem;">${b.priceRange}</strong>
          <span class="pill pill-orange">${b.rooms.length} ${lang === "id" ? "tipe/kamar" : "rooms listed"}</span>
        </div>
      </button>
    `).join("");

    const active = DATA.branches.find(b => b.id === selectedBranchId) || DATA.branches[0];
    detail.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;margin-bottom:14px;">
        <div>
          <span class="eyebrow">${ICONS.pin} ${active.shortName}</span>
          <h3 style="font-family:var(--font-display);font-size:1.3rem;margin:10px 0 4px;">${active.address}</h3>
          <p style="margin:0;color:var(--ink-muted);font-size:0.88rem;">${lang === "id" ? "Di dalam komplek tenang, aman & bebas banjir — Tebet Barat, Jakarta Selatan" : "Inside a calm, gated, flood-free residential complex — Tebet Barat, South Jakarta"}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="${active.mapsUrl}">${t(UI_STRINGS.open_maps)}</a>
          <a class="btn btn-peach btn-sm" href="explorer.html?branch=${encodeURIComponent(active.id)}&from=index&step=2">${t(UI_STRINGS.view_in_3d)}</a>
        </div>
      </div>
      <strong style="display:block;font-size:0.8rem;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;">${t(UI_STRINGS.facilities_title)}</strong>
      <div class="pill-row">
        ${active.facilities.map((f, idx) => `<span class="pill ${idx === 0 ? "pill-orange" : (active.hasGym && idx === 0 ? "pill-sun" : "")}">${t(f)}</span>`).join("")}
      </div>
      <div style="margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span style="font-size:0.8rem;font-weight:700;color:var(--ink-muted);">${lang === "id" ? "Dekat dengan:" : "Nearby:"}</span>
        ${DATA.landmarks.slice(0, 5).map(l => `<span class="pill pill-sun">${l.name} · ${l.dist}</span>`).join("")}
      </div>
    `;

    grid.querySelectorAll("[data-select-branch]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        selectedBranchId = btn.dataset.selectBranch;
        renderAboutSlide();
        burstSparks(e.clientX, e.clientY, 7);
      });
    });
  }

  function renderOwnerSlide() {
    const o = DATA.brand.owner;
    const roleEl = document.getElementById("owner-role");
    const quoteEl = document.getElementById("owner-quote");
    const storyEl = document.getElementById("owner-story");
    const promisesEl = document.getElementById("owner-promises");
    const waBtn = document.getElementById("owner-wa-btn");
    const igBtn = document.getElementById("owner-ig-btn");
    if (roleEl) roleEl.textContent = t(o.role);
    if (quoteEl) quoteEl.textContent = `“${t(o.quote)}”`;
    if (storyEl) storyEl.textContent = t(o.story);
    if (promisesEl) {
      promisesEl.innerHTML = o.promises.map(p => `
        <div class="promise-card">
          <div class="promise-icon">${ICONS[p.icon] || ICONS.sparkles}</div>
          <h4 style="margin:0 0 4px;font-size:1rem;">${t(p.title)}</h4>
          <p style="margin:0;color:var(--ink-soft);font-size:0.86rem;">${t(p.text)}</p>
        </div>
      `).join("");
    }
    if (waBtn) {
      const msg = lang === "id"
        ? "Halo Kak Annisa, saya ingin tanya info kamar kosong di E3Z Kost Tebet."
        : "Hi Annisa! I'd like to ask about available rooms at E3Z Kost Tebet.";
      waBtn.href = waUrl(msg);
      waBtn.textContent = `${t(UI_STRINGS.owner_wa)} · ${DATA.brand.whatsappDisplay}`;
    }
    if (igBtn) {
      igBtn.href = DATA.brand.instagramUrl;
      igBtn.textContent = DATA.brand.instagramHandle;
    }
  }

  function roomMatchesVibe(branch, room) {
    if (selectedVibe === "budget") return room.price <= 1200000;
    if (selectedVibe === "ac") return room.hasAC;
    if (selectedVibe === "gym") return branch.hasGym;
    return false;
  }

  function renderRoomsSlide() {
    const grid = document.getElementById("rooms-grid");
    const tabs = document.getElementById("room-branch-tabs");
    const countPill = document.getElementById("room-count-pill");
    if (!grid || !tabs) return;

    tabs.innerHTML = `
      <button type="button" class="tab-btn ${roomBranchFilter === "all" ? "active" : ""}" data-rb="all">${t(UI_STRINGS.filter_all)}</button>
      ${DATA.branches.map(b => `<button type="button" class="tab-btn ${roomBranchFilter === b.id ? "active" : ""}" data-rb="${b.id}">${b.shortName}</button>`).join("")}
    `;
    tabs.querySelectorAll("[data-rb]").forEach(btn => {
      btn.addEventListener("click", () => {
        roomBranchFilter = btn.dataset.rb;
        renderRoomsSlide();
      });
    });

    const items = [];
    DATA.branches.forEach(branch => {
      if (roomBranchFilter !== "all" && branch.id !== roomBranchFilter) return;
      branch.rooms.forEach(room => {
        if (roomAvailOnly && room.status === "full") return;
        items.push({ branch, room, rec: roomMatchesVibe(branch, room) });
      });
    });
    // Float vibe-recommended rooms first
    items.sort((a, b) => Number(b.rec) - Number(a.rec));

    if (countPill) {
      countPill.textContent = `${items.length} ${lang === "id" ? "kamar ditampilkan" : "rooms shown"}`;
    }

    grid.innerHTML = items.map(({ branch, room, rec }) => `
      <article class="room-card ${rec ? "recommended" : ""}">
        ${rec ? `<span class="room-rec-ribbon">✨ ${t(UI_STRINGS.recommended)}</span>` : ``}
        <div>
          <div class="room-top">
            <div>
              <div class="room-meta">${branch.shortName} · ${t(UI_STRINGS.floor_label)} ${room.floor} · #${room.code}</div>
              <h3 class="room-name">${room.name}</h3>
            </div>
            <span class="status-badge status-${room.status}">${statusLabel(room.status)}</span>
          </div>
          <div class="room-price">${formatRp(room.price)} <small>${t(UI_STRINGS.per_month)}</small></div>
          <div class="pill-row" style="margin-bottom:8px;">
            <span class="pill pill-orange">${room.width} × ${room.depth} m</span>
            ${room.hasAC ? `<span class="pill pill-sky">AC</span>` : ``}
            ${room.privateBath ? `<span class="pill pill-sage">${lang === "id" ? "KM Dalam" : "Private Bath"}</span>` : ``}
            ${branch.hasGym ? `<span class="pill pill-sun">Gym</span>` : ``}
            ${room.electricityIncluded ? `<span class="pill">${lang === "id" ? "Listrik Incl." : "Elec. Incl."}</span>` : ``}
          </div>
          <p style="font-size:0.84rem;color:var(--ink-soft);margin:8px 0 0;">${t(room.description)}</p>
        </div>
        <div class="room-actions">
          <button type="button" class="btn btn-soft btn-sm" data-open-room="${branch.id}|${room.id}">${t(UI_STRINGS.details_btn)}</button>
          <a class="btn btn-primary btn-sm" href="explorer.html?branch=${encodeURIComponent(branch.id)}&room=${encodeURIComponent(room.id)}&from=index">${t(UI_STRINGS.view_in_3d)}</a>
        </div>
      </article>
    `).join("");

    grid.querySelectorAll("[data-open-room]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [bid, rid] = btn.dataset.openRoom.split("|");
        openRoomModal(bid, rid, "index");
      });
    });
  }

  function renderPortalSlide() {
    const cards = document.getElementById("portal-branch-links");
    if (!cards) return;
    cards.innerHTML = DATA.branches.map(b => `
      <a class="portal-launch" href="explorer.html?branch=${encodeURIComponent(b.id)}&from=index">
        <div>
          <h3>${b.name}</h3>
          <p>${b.rooms.length} ${lang === "id" ? "kamar interaktif" : "interactive rooms"} · ${b.hasGym ? (lang === "id" ? "Termasuk Private Fitness Studio" : "Includes Private Fitness Studio") : (lang === "id" ? "Termasuk Ruang Cuci & Balkon" : "Includes Laundry & Balcony")}</p>
        </div>
        <span class="btn btn-primary btn-sm">${lang === "id" ? "Masuk 3D" : "Enter 3D"} ${ICONS.arrowRight}</span>
      </a>
    `).join("");
  }

  function initDeckPage() {
    const track = document.getElementById("slides-track");
    if (!track) return;

    currentSlide = getInitialSlide();
    renderAboutSlide();
    renderOwnerSlide();
    renderRoomsSlide();
    renderPortalSlide();

    document.querySelectorAll("[data-goto]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        const target = parseInt(btn.dataset.goto, 10);
        goToSlide(target, true, e);
      });
    });

    const backBtn = document.getElementById("dock-back");
    const nextBtn = document.getElementById("dock-next");
    if (backBtn) backBtn.addEventListener("click", (e) => goToSlide(currentSlide - 1, false, e));
    if (nextBtn) {
      nextBtn.addEventListener("click", (e) => {
        if (currentSlide === 4) {
          window.location.href = `explorer.html?branch=${encodeURIComponent(selectedBranchId)}&from=index`;
        } else {
          goToSlide(currentSlide + 1, true, e);
        }
      });
    }

    const availToggle = document.getElementById("avail-only-toggle");
    if (availToggle) {
      availToggle.addEventListener("change", () => {
        roomAvailOnly = availToggle.checked;
        renderRoomsSlide();
      });
    }

    // Vibe picker chips on Slide 1
    document.querySelectorAll("[data-vibe]").forEach(chip => {
      chip.addEventListener("click", (e) => {
        selectedVibe = chip.dataset.vibe;
        document.querySelectorAll("[data-vibe]").forEach(c => c.classList.toggle("selected", c === chip));
        if (selectedVibe === "gym") roomBranchFilter = "e3z-eksklusif";
        else if (selectedVibe === "budget") roomBranchFilter = "e3z-2";
        else roomBranchFilter = "all";
        renderRoomsSlide();
        burstSparks(e.clientX, e.clientY, 10);
        const note = document.getElementById("vibe-feedback");
        if (note) {
          const map = {
            all: { en: "Nice! We'll show you every room across both branches.", id: "Siap! Semua kamar di kedua cabang siap dijelajahi." },
            budget: { en: "Great pick! We'll highlight cozy budget rooms starting at Rp 950.000.", id: "Mantap! Kami sorot kamar hemat mulai Rp 950.000." },
            ac: { en: "Cool choice! AC rooms will float to the top when you reach Step 4.", id: "Asyik! Kamar ber-AC kami tampilkan paling atas di Langkah 4." },
            gym: { en: "Awesome! We'll jump to the Eksklusif + Private Fitness Studio rooms.", id: "Keren! Kami sorot cabang Eksklusif + Private Fitness Studio." }
          };
          note.textContent = t(map[selectedVibe] || map.all);
        }
      });
    });

    // Keyboard slide arrows
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (document.getElementById("room-modal")?.classList.contains("open")) return;
      if (e.key === "ArrowRight") goToSlide(currentSlide + 1, false);
      if (e.key === "ArrowLeft") goToSlide(currentSlide - 1, false);
    });

    // Gentle touch swipe support
    const viewport = document.querySelector(".slides-viewport");
    if (viewport) {
      let sx = 0, sy = 0;
      viewport.addEventListener("touchstart", (e) => {
        sx = e.changedTouches[0].screenX;
        sy = e.changedTouches[0].screenY;
      }, { passive: true });
      viewport.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].screenX - sx;
        const dy = e.changedTouches[0].screenY - sy;
        if (Math.abs(dx) > 62 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          if (dx < 0 && currentSlide < 4) goToSlide(currentSlide + 1, false);
          if (dx > 0 && currentSlide > 0) goToSlide(currentSlide - 1, false);
        }
      }, { passive: true });
    }

    goToSlide(currentSlide, false);
    // Joyful mini welcome burst after first paint
    setTimeout(() => burstSparks(window.innerWidth * 0.5, 160, 12), 450);
  }

  // ---------------- PROFILE.HTML Renderer ----------------
  function renderProfilePage() {
    const el = document.getElementById("profile-branches");
    if (!el) return;
    el.innerHTML = DATA.branches.map(b => `
      <article class="card card-hover">
        <span class="branch-tag">${t(b.badge)}</span>
        <h2 class="section-title" style="font-size:1.55rem;margin-top:6px;">${b.name}</h2>
        <p style="color:var(--ink-soft);margin:0 0 12px;">${t(b.summary)}</p>
        <p style="font-size:0.88rem;color:var(--ink-muted);margin:0 0 14px;">${ICONS.pin} ${b.address}</p>
        <div class="pill-row" style="margin-bottom:16px;">
          ${b.facilities.map(f => `<span class="pill">${t(f)}</span>`).join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="btn btn-primary btn-sm" href="explorer.html?branch=${encodeURIComponent(b.id)}&from=profile">${t(UI_STRINGS.view_in_3d)}</a>
          <a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="${b.mapsUrl}">${t(UI_STRINGS.open_maps)}</a>
        </div>
      </article>
    `).join("");

    const rulesEl = document.getElementById("house-rules-list");
    if (rulesEl) {
      rulesEl.innerHTML = DATA.houseRules.map(r => `<span class="pill pill-orange">✓ ${t(r)}</span>`).join("");
    }
    const lmEl = document.getElementById("profile-landmarks");
    if (lmEl) {
      lmEl.innerHTML = DATA.landmarks.map(l => `
        <div class="card" style="padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong>${l.name}</strong>
            <span class="pill pill-sun">${l.dist}</span>
          </div>
          <small style="color:var(--ink-muted);">${t(l.note)}</small>
        </div>
      `).join("");
    }
  }

  // ---------------- OWNER.HTML Renderer ----------------
  function renderOwnerPage() {
    const faqEl = document.getElementById("faq-list");
    if (!faqEl) return;
    renderOwnerSlide();

    faqEl.innerHTML = DATA.faqs.map((f, i) => `
      <div class="faq-item ${i === 0 ? "open" : ""}">
        <button type="button" class="faq-q">
          <span>${t(f.q)}</span>
          <span class="faq-chevron">▾</span>
        </button>
        <div class="faq-a"><p style="margin:0;">${t(f.a)}</p></div>
      </div>
    `).join("");

    faqEl.querySelectorAll(".faq-q").forEach(btn => {
      btn.addEventListener("click", () => {
        btn.parentElement.classList.toggle("open");
      });
    });

    // Interactive WhatsApp Inquiry Builder
    const branchSel = document.getElementById("inq-branch");
    const roomSel = document.getElementById("inq-room");
    const nameIn = document.getElementById("inq-name");
    const dateIn = document.getElementById("inq-date");
    const noteIn = document.getElementById("inq-note");
    const preview = document.getElementById("inq-preview");
    const sendBtn = document.getElementById("inq-send-btn");
    if (!branchSel || !roomSel) return;

    branchSel.innerHTML = DATA.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join("");

    function populateRooms() {
      const b = DATA.branches.find(x => x.id === branchSel.value) || DATA.branches[0];
      roomSel.innerHTML = b.rooms.map(r => `<option value="${r.id}">#${r.code} — ${r.name} (${formatRp(r.price)})</option>`).join("");
      updatePreview();
    }

    function updatePreview() {
      const b = DATA.branches.find(x => x.id === branchSel.value) || DATA.branches[0];
      const r = b.rooms.find(x => x.id === roomSel.value) || b.rooms[0];
      const nm = (nameIn?.value || "").trim() || (lang === "id" ? "[Nama saya]" : "[My name]");
      const dt = (dateIn?.value || "").trim() || (lang === "id" ? "secepatnya" : "as soon as possible");
      const nt = (noteIn?.value || "").trim();
      const msg = lang === "id"
        ? `Halo Kak Annisa, saya ${nm}. Saya tertarik dengan kamar ${r.name} (#${r.code}) di ${b.name} (${formatRp(r.price)}/bulan). Rencana masuk: ${dt}.${nt ? " Catatan: " + nt : ""} Apakah tersedia?`
        : `Hi Annisa! I'm ${nm}. I'm interested in Room #${r.code} (${r.name}) at ${b.name} (${formatRp(r.price)}/month). Planned move-in: ${dt}.${nt ? " Note: " + nt : ""} Is it currently available?`;
      if (preview) preview.textContent = msg;
      if (sendBtn) sendBtn.href = waUrl(msg);
    }

    branchSel.addEventListener("change", populateRooms);
    [roomSel, nameIn, dateIn, noteIn].forEach(el => el && el.addEventListener("input", updatePreview));
    populateRooms();
  }

  // ---------------- LOCATIONS.HTML Renderer ----------------
  let locSort = "price-asc";
  let locFilter = "all";

  function renderLocationsPage() {
    const branchesEl = document.getElementById("locations-cards");
    const tbody = document.getElementById("compare-tbody");
    if (!branchesEl || !tbody) return;

    branchesEl.innerHTML = DATA.branches.map(b => `
      <article class="card card-hover">
        <span class="branch-tag">${t(b.badge)}</span>
        <h2 class="section-title" style="font-size:1.5rem;margin-top:6px;">${b.name}</h2>
        <p style="font-weight:700;color:var(--ink);margin:0 0 8px;">${ICONS.pin} ${b.address}</p>
        <p style="color:var(--ink-soft);font-size:0.9rem;margin:0 0 14px;">${t(b.summary)}</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
          <span class="pill pill-orange">${b.priceRange}</span>
          <span class="pill pill-sage">${b.rooms.length} ${lang === "id" ? "kamar" : "rooms"}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="${b.mapsUrl}">${t(UI_STRINGS.open_maps)}</a>
          <a class="btn btn-soft btn-sm" href="explorer.html?branch=${encodeURIComponent(b.id)}&from=locations">${t(UI_STRINGS.view_in_3d)}</a>
        </div>
      </article>
    `).join("");

    const rows = [];
    DATA.branches.forEach(b => {
      if (locFilter !== "all" && b.id !== locFilter) return;
      b.rooms.forEach(r => rows.push({ branch: b, room: r }));
    });
    if (locSort === "price-asc") rows.sort((a, b) => a.room.price - b.room.price);
    if (locSort === "price-desc") rows.sort((a, b) => b.room.price - a.room.price);
    if (locSort === "size-desc") rows.sort((a, b) => (b.room.width * b.room.depth) - (a.room.width * a.room.depth));

    tbody.innerHTML = rows.map(({ branch, room }) => `
      <tr>
        <td><strong>${branch.shortName}</strong></td>
        <td><strong>#${room.code} ${room.name}</strong></td>
        <td>${t(UI_STRINGS.floor_label)} ${room.floor}</td>
        <td>${room.width} × ${room.depth} m</td>
        <td><strong style="color:var(--orange-600);">${formatRp(room.price)}</strong></td>
        <td><span class="status-badge status-${room.status}">${statusLabel(room.status)}</span></td>
        <td>
          <div style="display:flex;gap:6px;">
            <a class="btn btn-primary btn-sm" href="explorer.html?branch=${encodeURIComponent(branch.id)}&room=${encodeURIComponent(room.id)}&from=locations">3D</a>
            <button type="button" class="btn btn-soft btn-sm" data-loc-room="${branch.id}|${room.id}">${t(UI_STRINGS.details_btn)}</button>
          </div>
        </td>
      </tr>
    `).join("");

    tbody.querySelectorAll("[data-loc-room]").forEach(btn => {
      btn.addEventListener("click", () => {
        const [bid, rid] = btn.dataset.locRoom.split("|");
        openRoomModal(bid, rid, "locations");
      });
    });

    const fSel = document.getElementById("loc-filter");
    const sSel = document.getElementById("loc-sort");
    if (fSel && !fSel.dataset.bound) {
      fSel.dataset.bound = "1";
      fSel.addEventListener("change", () => { locFilter = fSel.value; renderLocationsPage(); });
    }
    if (sSel && !sSel.dataset.bound) {
      sSel.dataset.bound = "1";
      sSel.addEventListener("change", () => { locSort = sSel.value; renderLocationsPage(); });
    }
  }

  function renderCurrentPage() {
    if (document.getElementById("slides-track")) {
      renderAboutSlide();
      renderOwnerSlide();
      renderRoomsSlide();
      renderPortalSlide();
      const nextBtn = document.getElementById("dock-next");
      if (nextBtn) {
        nextBtn.innerHTML = currentSlide === 4
          ? `${lang === "id" ? "Buka 3D" : "Launch 3D"} ${ICONS.arrowRight}`
          : `${t(UI_STRINGS.dock_next)} ${ICONS.arrowRight}`;
      }
    }
    renderProfilePage();
    renderOwnerPage();
    renderLocationsPage();
  }

  // Expose tiny helper for explorer.html if needed
  window.E3Z_UI = { t, formatRp, waUrl, statusLabel, getLang: () => lang, setLang: (l) => { lang = l; localStorage.setItem(STORAGE_KEY, l); applyStaticI18n(); renderCurrentPage(); } };

  document.addEventListener("DOMContentLoaded", () => {
    initHeader();
    applyStaticI18n();
    initDeckPage();
    renderProfilePage();
    renderOwnerPage();
    renderLocationsPage();
  });
})();
