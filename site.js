/* E3Z Kost Tebet — Shared Page Logic */
(function () {
  const DATA = window.E3Z_DATA;
  if (!DATA) return;

  function waUrl(message) {
    const num = DATA.brand.owner.whatsappNumber;
    return `https://wa.me/${num}?text=${encodeURIComponent(message)}`;
  }

  function formatRp(n) {
    return "Rp " + Number(n).toLocaleString("id-ID");
  }

  function statusLabel(status) {
    if (status === "available") return { text: "Available", cls: "badge-ok" };
    if (status === "facility") return { text: "Shared Gym", cls: "badge-gym" };
    return { text: "Occupied", cls: "badge-busy" };
  }

  // Expose helpers globally if needed
  window.E3Z_HELPERS = { waUrl, formatRp, statusLabel };

  // Mobile Menu
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".nav-links");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
  }

  // Sample notice hydration
  document.querySelectorAll("[data-sample-notice]").forEach((el) => {
    el.textContent = DATA.brand.sampleNotice;
  });

  // Owner & WhatsApp link hydration
  document.querySelectorAll("[data-wa-link]").forEach((el) => {
    const msg =
      el.getAttribute("data-wa-msg") ||
      "Hi Annisa, I would like to ask about room availability at E3Z Kost Tebet.";
    el.setAttribute("href", waUrl(msg));
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  document.querySelectorAll("[data-ig-link]").forEach((el) => {
    el.setAttribute("href", DATA.brand.owner.instagramUrl);
    el.setAttribute("target", "_blank");
    el.setAttribute("rel", "noopener noreferrer");
  });

  // Home page branch cards
  const homeBranches = document.getElementById("homeBranches");
  if (homeBranches) {
    homeBranches.innerHTML = DATA.branches
      .map((b) => {
        const avail = b.rooms.filter((r) => r.status === "available").length;
        const msg = `Hi Annisa, I'm interested in ${b.name}. Are there any available rooms?`;
        return `
          <article class="card branch-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge ${b.hasGym ? "badge-gym" : "badge-peach"}">${b.badge}</span>
              <span class="badge badge-ok">${avail} sample open</span>
            </div>
            <div>
              <h3>${b.name}</h3>
              <p style="margin:6px 0 0;color:var(--ink-soft);font-size:0.9rem;">${b.address}</p>
            </div>
            <div class="branch-price">${b.priceLabel} <small>/ month starting</small></div>
            <p style="margin:0;color:var(--ink-soft);font-size:0.88rem;">${b.roomTypeSummary}</p>
            <div class="chip-row">
              ${b.highlights.map((h) => `<span class="chip">${h}</span>`).join("")}
            </div>
            <div class="card-actions">
              <a class="btn btn-accent btn-sm" href="explorer.html?branch=${b.id}">Explore in 3D →</a>
              <a class="btn btn-outline btn-sm" href="${waUrl(msg)}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a class="btn btn-outline btn-sm" href="${b.mapsUrl}" target="_blank" rel="noopener noreferrer">Maps</a>
            </div>
          </article>`;
      })
      .join("");
  }

  // Home facilities grid
  const facGrid = document.getElementById("facilitiesGrid");
  if (facGrid) {
    facGrid.innerHTML = DATA.sharedFacilities
      .map(
        (f) => `
      <div class="card card-flat">
        <div class="icon-box">${f.icon}</div>
        <h3 style="font-size:1.05rem;">${f.title}</h3>
        <p style="margin:8px 0 0;color:var(--ink-soft);font-size:0.9rem;">${f.text}</p>
      </div>`
      )
      .join("");
  }

  // Rules grid (Profile & Home)
  const rulesGrid = document.getElementById("rulesGrid");
  if (rulesGrid) {
    rulesGrid.innerHTML = DATA.rules
      .map(
        (r) => `
      <div class="card card-flat" style="padding:18px;">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;">
          <span style="width:32px;height:32px;border-radius:10px;background:var(--peach-soft);color:var(--terracotta);display:grid;place-items:center;font-weight:800;font-size:0.95rem;">${r.icon}</span>
          <strong style="font-size:0.96rem;">${r.title}</strong>
        </div>
        <p style="margin:0;color:var(--ink-soft);font-size:0.86rem;">${r.text}</p>
      </div>`
      )
      .join("");
  }

  // Locations detailed cards
  const locGrid = document.getElementById("locationsDetail");
  if (locGrid) {
    locGrid.innerHTML = DATA.branches
      .map((b) => {
        const roomChips = b.rooms
          .map((r) => {
            const st = statusLabel(r.status);
            return `<a class="chip" href="explorer.html?branch=${b.id}&room=${r.id}" style="display:inline-flex;align-items:center;gap:6px;">
              <strong>${r.code}</strong>
              <span class="badge ${st.cls}" style="padding:2px 6px;font-size:0.65rem;">${st.text}</span>
            </a>`;
          })
          .join("");
        const msg = `Hi Annisa, I'd like to schedule a visit to ${b.name} (${b.address}).`;
        return `
          <article class="card branch-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="eyebrow">${b.shortName}</span>
              <span class="badge ${b.hasGym ? "badge-gym" : "badge-peach"}">${b.badge}</span>
            </div>
            <h2>${b.name}</h2>
            <p style="margin:0;color:var(--ink-soft);font-size:0.95rem;">📍 ${b.address}</p>
            <div class="branch-price">${b.priceLabel} <small>/ month starting · ${b.roomTypeSummary}</small></div>
            <div>
              <div style="font-size:0.75rem;font-weight:800;text-transform:uppercase;letter-spacing:0.06em;color:var(--terracotta);margin-bottom:8px;">Jump Directly to Room in 3D Explorer</div>
              <div class="chip-row">${roomChips}</div>
            </div>
            <div class="card-actions">
              <a class="btn btn-accent btn-sm" href="explorer.html?branch=${b.id}">Open 3D Explorer →</a>
              <a class="btn btn-primary btn-sm" href="${b.mapsUrl}" target="_blank" rel="noopener noreferrer">Open Google Maps</a>
              <a class="btn btn-outline btn-sm" href="${waUrl(msg)}" target="_blank" rel="noopener noreferrer">Book Viewing</a>
            </div>
          </article>`;
      })
      .join("");
  }

  // FAQ Accordion
  const faqList = document.getElementById("faqList");
  if (faqList) {
    faqList.innerHTML = DATA.faqs
      .map(
        (f, i) => `
      <div class="faq-item ${i === 0 ? "open" : ""}">
        <button class="faq-q" type="button" aria-expanded="${i === 0 ? "true" : "false"}">
          <span>${f.q}</span>
          <span class="faq-plus">+</span>
        </button>
        <div class="faq-a"><p>${f.a}</p></div>
      </div>`
      )
      .join("");

    faqList.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
      });
    });
  }

  // Owner tenure hydration (auto-calculates from foundedYear in data.js when set)
  const owner = DATA.brand.owner || {};
  const nowYear = new Date().getFullYear();
  let tenureText = owner.tenureLabelFallback || "Direct owner-managed";
  if (Number.isInteger(owner.foundedYear) && owner.foundedYear >= 1980 && owner.foundedYear <= nowYear) {
    const yrs = nowYear - owner.foundedYear;
    tenureText = yrs > 0
      ? `Established ${owner.foundedYear} · ${yrs} ${yrs === 1 ? "year" : "years"} managing E3Z`
      : `Established ${owner.foundedYear}`;
  }
  document.querySelectorAll("[data-owner-tenure]").forEach((el) => {
    el.textContent = tenureText;
  });

  // Dynamic footer year
  const yr = document.getElementById("year");
  if (yr) yr.textContent = String(new Date().getFullYear());
})();
