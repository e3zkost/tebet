/**
 * E3Z Kost Tebet — Shared UI, Navigation & Page Renderers (v4)
 */
(function () {
  "use strict";

  const DATA = window.E3Z_DATA;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatIDR(amount) {
    if (!amount || amount <= 0) return "Included";
    return "Rp" + Number(amount).toLocaleString("id-ID");
  }

  function statusMeta(status) {
    if (status === "available") return { cls: "badge-available", label: "Available" };
    if (status === "limited") return { cls: "badge-limited", label: "Limited" };
    return { cls: "badge-full", label: "Full" };
  }

  function buildWhatsAppUrl(message) {
    const encoded = encodeURIComponent(message || "Halo Kak Annisa, saya tertarik menanyakan ketersediaan kamar di E3Z Kost Tebet.");
    return "https://wa.me/" + DATA.owner.whatsappNumber + "?text=" + encoded;
  }

  function getIconSvg(name) {
    const icons = {
      wifi: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>',
      shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
      parking: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 17V7h4a3 3 0 0 1 0 6H9"/></svg>',
      dumbbell: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6.5 6.5 11 11"/><path d="m21 21-1-1"/><path d="m3 3 1 1"/><path d="m18 22 4-4"/><path d="m2 6 4-4"/><path d="m3 10 7-7"/><path d="m14 21 7-7"/></svg>',
      droplet: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>',
      sparkles: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/></svg>',
      wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
      menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>'
    };
    return icons[name] || icons.sparkles;
  }

  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("e3z-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "e3z-toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const active = document.body.dataset.page || "home";
    const links = [
      { id: "home", href: "index.html", label: "Home" },
      { id: "profile", href: "profile.html", label: "Profile" },
      { id: "locations", href: "locations.html", label: "Locations" },
      { id: "owner", href: "owner.html", label: "Owner" },
      { id: "explorer", href: "explorer.html", label: "3D Explorer" }
    ];

    host.className = "site-header";
    host.innerHTML = `
      <div class="container nav-inner">
        <a href="index.html" class="brand" aria-label="${escapeHtml(DATA.brand.name)} home">
          <span class="brand-mark">${escapeHtml(DATA.brand.shortMark)}</span>
          <span>
            ${escapeHtml(DATA.brand.name)}
            <span class="brand-sub">Tebet Barat · Jakarta</span>
          </span>
        </a>
        <nav aria-label="Main navigation">
          <ul class="nav-links">
            ${links.map(l => `<li><a href="${l.href}" class="${active === l.id ? "active" : ""}">${l.label}</a></li>`).join("")}
          </ul>
        </nav>
        <div class="nav-actions">
          <a href="${buildWhatsAppUrl()}" target="_blank" rel="noopener" class="btn btn-primary btn-sm hide-mobile">
            ${getIconSvg("wa")} WhatsApp
          </a>
          <button type="button" class="mobile-toggle" id="mobile-menu-btn" aria-label="Toggle menu" aria-expanded="false">
            ${getIconSvg("menu")}
          </button>
        </div>
      </div>
    `;

    // Mobile drawer
    const drawer = document.createElement("div");
    drawer.className = "mobile-drawer";
    drawer.id = "mobile-drawer";
    drawer.innerHTML = `
      <div class="mobile-drawer-panel">
        ${links.map(l => `<a href="${l.href}" class="${active === l.id ? "active" : ""}">${l.label}</a>`).join("")}
        <a href="${buildWhatsAppUrl()}" target="_blank" rel="noopener" class="btn btn-primary" style="margin-top:0.5rem;">
          ${getIconSvg("wa")} Chat ${escapeHtml(DATA.owner.name)}
        </a>
      </div>
    `;
    document.body.appendChild(drawer);

    const btn = document.getElementById("mobile-menu-btn");
    const toggle = (force) => {
      const open = typeof force === "boolean" ? force : !drawer.classList.contains("open");
      drawer.classList.toggle("open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => toggle());
    drawer.addEventListener("click", (e) => {
      if (e.target === drawer) toggle(false);
    });
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="color:#fff;margin-bottom:0.85rem;">
              <span class="brand-mark">${escapeHtml(DATA.brand.shortMark)}</span>
              <span>${escapeHtml(DATA.brand.name)}</span>
            </div>
            <p>${escapeHtml(DATA.brand.tagline)}</p>
          </div>
          <div>
            <h4>Navigation</h4>
            <ul class="footer-links">
              <li><a href="index.html">Home</a></li>
              <li><a href="profile.html">Property Profile & Rooms</a></li>
              <li><a href="locations.html">Locations & Directions</a></li>
              <li><a href="owner.html">Owner & Inquiry</a></li>
              <li><a href="explorer.html">Interactive 3D Explorer</a></li>
            </ul>
          </div>
          <div>
            <h4>Branches</h4>
            <ul class="footer-links">
              ${DATA.branches.map(b => `<li><strong>${escapeHtml(b.name)}</strong><br>${escapeHtml(b.shortAddress)}</li>`).join("")}
            </ul>
          </div>
          <div>
            <h4>Direct Contact</h4>
            <ul class="footer-links">
              <li>Owner: ${escapeHtml(DATA.owner.name)}</li>
              <li>WhatsApp: <a href="${buildWhatsAppUrl()}" target="_blank" rel="noopener">${escapeHtml(DATA.owner.whatsappDisplay)}</a></li>
              <li>Hours: ${escapeHtml(DATA.owner.responseHours)}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${DATA.brand.year} ${escapeHtml(DATA.brand.name)}. All rights reserved.</span>
          <span>Data-driven static website · Edit <code>data.js</code> to update availability</span>
        </div>
      </div>
    `;

    // Floating WA CTA on non-explorer pages
    if (document.body.dataset.page !== "explorer") {
      const fab = document.createElement("a");
      fab.href = buildWhatsAppUrl();
      fab.target = "_blank";
      fab.rel = "noopener";
      fab.className = "wa-fab";
      fab.setAttribute("aria-label", "Chat on WhatsApp with " + DATA.owner.name);
      fab.innerHTML = `${getIconSvg("wa")}<span class="wa-label">Chat ${escapeHtml(DATA.owner.name.split(" ")[0])}</span>`;
      document.body.appendChild(fab);
    }
  }

  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!els.length || !("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  function renderRoomCard(room, branch) {
    const st = statusMeta(room.status);
    const waText = `Halo Kak ${DATA.owner.name}, saya tertarik dengan kamar ${room.label} (${branch.name}, ${formatIDR(room.price)}/bulan). Apakah masih tersedia?`;
    return `
      <article class="card reveal" style="display:flex;flex-direction:column;">
        <div class="card-header-row">
          <div>
            <span class="badge badge-neutral" style="margin-bottom:0.45rem;">${escapeHtml(branch.shortName)} · Floor ${room.floor}</span>
            <h3>${escapeHtml(room.label)}</h3>
          </div>
          <span class="badge ${st.cls}">${st.label}</span>
        </div>
        <div class="room-price">${formatIDR(room.price)}<span>${room.price > 0 ? " / month" : " for residents"}</span></div>
        <p style="margin-top:0.55rem;font-size:0.9rem;">${escapeHtml(room.description)}</p>
        <ul class="chip-list">
          <li class="chip">${escapeHtml(room.size)}</li>
          <li class="chip">${escapeHtml(room.cooling)}</li>
          <li class="chip">${escapeHtml(room.bathroom)}</li>
        </ul>
        <div class="card-actions">
          <a href="explorer.html?branch=${encodeURIComponent(branch.id)}&room=${encodeURIComponent(room.id)}" class="btn btn-soft btn-sm">View in 3D</a>
          ${room.price > 0 ? `<a href="${buildWhatsAppUrl(waText)}" target="_blank" rel="noopener" class="btn btn-outline btn-sm">Inquire</a>` : ""}
        </div>
      </article>
    `;
  }

  function renderFaqList(containerId) {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.innerHTML = DATA.faqs.map((item, idx) => `
      <div class="faq-item${idx === 0 ? " open" : ""}">
        <button type="button" class="faq-question" aria-expanded="${idx === 0}">
          <span>${escapeHtml(item.q)}</span>
          <span class="faq-icon">+</span>
        </button>
        <div class="faq-answer" style="${idx === 0 ? "max-height:240px;" : ""}">
          <div class="faq-answer-inner">${escapeHtml(item.a)}</div>
        </div>
      </div>
    `).join("");

    el.querySelectorAll(".faq-question").forEach(btn => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".faq-item");
        const answer = item.querySelector(".faq-answer");
        const isOpen = item.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(isOpen));
        answer.style.maxHeight = isOpen ? answer.scrollHeight + "px" : "0px";
      });
    });
  }

  /* ---------------- Page Initializers ---------------- */
  function initHomePage() {
    const branchesEl = document.getElementById("home-branches");
    if (branchesEl) {
      branchesEl.innerHTML = DATA.branches.map(b => {
        const openCount = b.rooms.filter(r => r.price > 0 && r.status !== "full").length;
        return `
          <article class="card reveal" style="display:flex;flex-direction:column;">
            <div class="card-header-row">
              <div>
                <span class="badge badge-neutral" style="margin-bottom:0.45rem;">${escapeHtml(b.badge)}</span>
                <h3>${escapeHtml(b.name)}</h3>
              </div>
              <span class="badge ${openCount > 0 ? "badge-available" : "badge-full"}">${openCount} Open</span>
            </div>
            <p style="font-size:0.86rem;color:var(--terracotta-dark);font-weight:500;margin-bottom:0.55rem;">${escapeHtml(b.shortAddress)}</p>
            <p style="font-size:0.92rem;">${escapeHtml(b.summary)}</p>
            <div class="room-price" style="margin-top:0.9rem;font-size:1.25rem;">${escapeHtml(b.priceRange)}<span> / month</span></div>
            <ul class="chip-list">
              ${b.highlights.map(h => `<li class="chip">${escapeHtml(h)}</li>`).join("")}
            </ul>
            <div class="card-actions">
              <a href="explorer.html?branch=${encodeURIComponent(b.id)}" class="btn btn-primary btn-sm">Launch 3D Tour</a>
              <a href="locations.html#${encodeURIComponent(b.id)}" class="btn btn-outline btn-sm">Map & Details</a>
            </div>
          </article>
        `;
      }).join("");
    }

    const featuredEl = document.getElementById("home-featured-rooms");
    if (featuredEl) {
      const picks = [
        { b: DATA.branches[0], r: DATA.branches[0].rooms[0] },
        { b: DATA.branches[0], r: DATA.branches[0].rooms[1] },
        { b: DATA.branches[1], r: DATA.branches[1].rooms[1] }
      ];
      featuredEl.innerHTML = picks.map(p => renderRoomCard(p.r, p.b)).join("");
    }

    const facEl = document.getElementById("home-facilities");
    if (facEl) {
      facEl.innerHTML = DATA.facilities.map(f => `
        <div class="card reveal">
          <div class="icon-box">${getIconSvg(f.icon)}</div>
          <h3 style="font-size:1.08rem;margin-bottom:0.35rem;">${escapeHtml(f.title)}</h3>
          <p style="font-size:0.88rem;">${escapeHtml(f.desc)}</p>
        </div>
      `).join("");
    }

    renderFaqList("home-faq");
  }

  function initProfilePage() {
    const filterEl = document.getElementById("profile-filter-bar");
    const gridEl = document.getElementById("profile-rooms-grid");
    const tableBody = document.getElementById("profile-rooms-tbody");

    function render(filter) {
      const items = [];
      DATA.branches.forEach(b => {
        if (filter === "all" || filter === b.id) {
          b.rooms.forEach(r => items.push({ b, r }));
        }
      });

      if (gridEl) {
        gridEl.innerHTML = items.map(it => renderRoomCard(it.r, it.b)).join("");
      }
      if (tableBody) {
        tableBody.innerHTML = items.map(({ b, r }) => {
          const st = statusMeta(r.status);
          return `
            <tr>
              <td><strong>${escapeHtml(r.label)}</strong><br><span style="color:var(--ink-muted);font-size:0.8rem;">${escapeHtml(b.shortName)} · Floor ${r.floor}</span></td>
              <td>${escapeHtml(r.type)}</td>
              <td>${escapeHtml(r.size)}</td>
              <td>${escapeHtml(r.bathroom)}</td>
              <td><strong>${formatIDR(r.price)}</strong></td>
              <td><span class="badge ${st.cls}">${st.label}</span></td>
              <td><a href="explorer.html?branch=${encodeURIComponent(b.id)}&room=${encodeURIComponent(r.id)}" class="btn btn-soft btn-sm">3D View</a></td>
            </tr>
          `;
        }).join("");
      }
      initReveal();
    }

    if (filterEl) {
      filterEl.innerHTML = [
        { id: "all", label: "All Branches" },
        ...DATA.branches.map(b => ({ id: b.id, label: b.name }))
      ].map((f, i) => `<button type="button" class="filter-btn${i === 0 ? " active" : ""}" data-filter="${f.id}">${escapeHtml(f.label)}</button>`).join("");

      filterEl.querySelectorAll(".filter-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          filterEl.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
          render(btn.dataset.filter);
        });
      });
    }

    const rulesEl = document.getElementById("profile-rules");
    if (rulesEl) {
      rulesEl.innerHTML = DATA.rules.map((r, i) => `
        <div class="rule-item reveal">
          <div class="rule-num">${i + 1}</div>
          <div>
            <h3 style="font-size:1.02rem;margin-bottom:0.25rem;">${escapeHtml(r.title)}</h3>
            <p style="font-size:0.89rem;">${escapeHtml(r.text)}</p>
          </div>
        </div>
      `).join("");
    }

    render("all");
  }

  function initOwnerPage() {
    const profileEl = document.getElementById("owner-profile-card");
    if (profileEl) {
      profileEl.innerHTML = `
        <div class="avatar-circle">${escapeHtml(DATA.owner.initials)}</div>
        <span class="eyebrow" style="margin-bottom:0.65rem;">${escapeHtml(DATA.owner.role)}</span>
        <h2 style="margin-bottom:0.6rem;">${escapeHtml(DATA.owner.name)}</h2>
        <p style="font-size:0.95rem;margin-bottom:1.25rem;">${escapeHtml(DATA.owner.bio)}</p>
        <div class="grid-2" style="gap:0.75rem;margin-bottom:1.25rem;">
          ${DATA.owner.highlights.map(h => `
            <div style="background:var(--peach-tint);border:1px solid var(--border);border-radius:12px;padding:0.75rem;">
              <div style="font-size:0.75rem;color:var(--ink-muted);">${escapeHtml(h.label)}</div>
              <div style="font-weight:700;color:var(--terracotta-dark);font-size:0.92rem;">${escapeHtml(h.value)}</div>
            </div>
          `).join("")}
        </div>
        <div class="address-box">
          <div>
            <div style="font-size:0.75rem;color:var(--ink-muted);">Direct WhatsApp</div>
            <strong>${escapeHtml(DATA.owner.whatsappDisplay)}</strong>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="copy-wa-btn">Copy</button>
        </div>
        <p style="font-size:0.82rem;color:var(--ink-muted);">Response hours: ${escapeHtml(DATA.owner.responseHours)}</p>
      `;

      const copyBtn = document.getElementById("copy-wa-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => {
          navigator.clipboard?.writeText(DATA.owner.whatsappDisplay).then(
            () => showToast("WhatsApp number copied"),
            () => showToast(DATA.owner.whatsappDisplay)
          );
        });
      }
    }

    const branchSelect = document.getElementById("inq-branch");
    const roomSelect = document.getElementById("inq-room");
    const form = document.getElementById("owner-inquiry-form");
    const preview = document.getElementById("inq-preview");

    if (branchSelect && roomSelect) {
      branchSelect.innerHTML = DATA.branches.map(b => `<option value="${b.id}">${escapeHtml(b.name)}</option>`).join("");

      function populateRooms() {
        const branch = DATA.branches.find(b => b.id === branchSelect.value) || DATA.branches[0];
        const rentables = branch.rooms.filter(r => r.price > 0);
        roomSelect.innerHTML = rentables.map(r => `<option value="${r.id}">${escapeHtml(r.label)} — ${formatIDR(r.price)}/bln (${statusMeta(r.status).label})</option>`).join("");
        updatePreview();
      }

      function buildMessage() {
        const name = (document.getElementById("inq-name")?.value || "").trim() || "Calon Penghuni";
        const moveIn = document.getElementById("inq-movein")?.value || "secepatnya";
        const duration = document.getElementById("inq-duration")?.value || "6 bulan";
        const notes = (document.getElementById("inq-notes")?.value || "").trim();
        const branch = DATA.branches.find(b => b.id === branchSelect.value) || DATA.branches[0];
        const room = branch.rooms.find(r => r.id === roomSelect.value);
        let msg = `Halo Kak ${DATA.owner.name}, saya ${name}. Saya tertarik menyewa di ${branch.name}`;
        if (room) msg += ` (${room.label}, ${formatIDR(room.price)}/bulan)`;
        msg += `.
Rencana masuk: ${moveIn}
Durasi tinggal: ${duration}`;
        if (notes) msg += `
Catatan: ${notes}`;
        msg += `
Apakah kamar masih tersedia dan boleh jadwal survei? Terima kasih.`;
        return msg;
      }

      function updatePreview() {
        if (preview) preview.textContent = buildMessage();
      }

      branchSelect.addEventListener("change", populateRooms);
      ["inq-name", "inq-movein", "inq-duration", "inq-notes", "inq-room"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.addEventListener("input", updatePreview);
        if (el) el.addEventListener("change", updatePreview);
      });

      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const url = buildWhatsAppUrl(buildMessage());
          window.open(url, "_blank", "noopener");
        });
      }

      const copyMsgBtn = document.getElementById("inq-copy-msg");
      if (copyMsgBtn) {
        copyMsgBtn.addEventListener("click", () => {
          navigator.clipboard?.writeText(buildMessage()).then(
            () => showToast("Message copied — ready to paste in WhatsApp"),
            () => showToast("Unable to copy automatically")
          );
        });
      }

      populateRooms();
    }
  }

  function initLocationsPage() {
    const grid = document.getElementById("locations-grid");
    if (grid) {
      grid.innerHTML = DATA.branches.map(b => `
        <article class="card reveal" id="${escapeHtml(b.id)}">
          <div class="card-header-row">
            <div>
              <span class="badge badge-neutral" style="margin-bottom:0.45rem;">${escapeHtml(b.audience)}</span>
              <h2>${escapeHtml(b.name)}</h2>
            </div>
            <span class="badge badge-available">${b.floors} Floors</span>
          </div>
          <p style="font-size:0.93rem;">${escapeHtml(b.summary)}</p>
          <div class="address-box">
            <span>${escapeHtml(b.address)}</span>
            <button type="button" class="btn btn-outline btn-sm" data-copy-addr="${escapeHtml(b.address)}">Copy</button>
          </div>
          <div class="map-placeholder">
            <iframe
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="Map for ${escapeHtml(b.name)}"
              src="https://maps.google.com/maps?q=${b.mapQuery}&t=&z=16&ie=UTF8&iwloc=&output=embed">
            </iframe>
          </div>
          <ul class="chip-list">
            ${b.highlights.map(h => `<li class="chip">${escapeHtml(h)}</li>`).join("")}
          </ul>
          <div class="card-actions">
            <a href="https://www.google.com/maps/search/?api=1&query=${b.mapQuery}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Open Google Maps</a>
            <a href="explorer.html?branch=${encodeURIComponent(b.id)}" class="btn btn-soft btn-sm">Open 3D Explorer</a>
          </div>
        </article>
      `).join("");

      grid.querySelectorAll("[data-copy-addr]").forEach(btn => {
        btn.addEventListener("click", () => {
          const addr = btn.dataset.copyAddr;
          navigator.clipboard?.writeText(addr).then(
            () => showToast("Address copied to clipboard"),
            () => showToast(addr)
          );
        });
      });
    }

    const nearbyEl = document.getElementById("nearby-grid");
    if (nearbyEl) {
      nearbyEl.innerHTML = DATA.nearby.map(n => `
        <div class="card reveal" style="padding:1.1rem 1.25rem;display:flex;justify-content:space-between;align-items:center;gap:0.75rem;">
          <strong style="font-size:0.93rem;">${escapeHtml(n.name)}</strong>
          <span class="badge badge-neutral" style="white-space:nowrap;">${escapeHtml(n.dist)}</span>
        </div>
      `).join("");
    }
  }

  /* Export small helpers for explorer.js */
  window.E3Z_UI = {
    escapeHtml,
    formatIDR,
    statusMeta,
    buildWhatsAppUrl,
    showToast
  };

  document.addEventListener("DOMContentLoaded", () => {
    renderHeader();
    renderFooter();
    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    if (page === "profile") initProfilePage();
    if (page === "owner") initOwnerPage();
    if (page === "locations") initLocationsPage();
    initReveal();
  });
})();
