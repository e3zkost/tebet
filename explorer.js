/* =====================================================================
 * E3Z KOST TEBET — INTERACTIVE 3D EXPLORER + SYNCED 2D FLOOR PLAN
 * Powered by Three.js 0.188.0 (ES Module + THREE.Timer + OrbitControls)
 * Features:
 *   - Multi-floor cutaway building rendered directly from data.js
 *   - Furnished interiors (beds, desks, AC units, baths, Private Gym!)
 *   - Hover tooltips + click-to-inspect with smooth camera fly-to
 *   - Synchronized interactive 2D SVG floor plan (works even offline!)
 *   - Clean "← Back to Website" return respecting ?from= parameter
 * ===================================================================== */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DATA = window.E3Z_DATA;
const params = new URLSearchParams(window.location.search);

let lang = localStorage.getItem("e3z_lang") === "id" ? "id" : "en";
let activeBranchId = params.get("branch") || DATA.branches[0].id;
if (!DATA.branches.some(b => b.id === activeBranchId)) activeBranchId = DATA.branches[0].id;
let selectedRoomId = params.get("room") || null;
let floorMode = "all";       // "all" | "1" | "2"
let wallMode = "cutaway";    // "cutaway" | "solid"
let autoRotate = false;

const fromParam = params.get("from") || "index";
const backUrlMap = {
  index: "index.html?step=4",
  profile: "profile.html",
  owner: "owner.html",
  locations: "locations.html"
};
const backHref = backUrlMap[fromParam] || "index.html?step=4";

function t(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  return v[lang] || v.en || "";
}
function formatRp(n) { return "Rp " + Number(n || 0).toLocaleString("id-ID"); }
function waUrl(msg) { return `https://wa.me/${DATA.brand.whatsappRaw}?text=${encodeURIComponent(msg)}`; }
function statusHex(status) {
  if (status === "available") return 0x3ea376;
  if (status === "limited") return 0xd98e2b;
  return 0xc85a53;
}
function statusLabel(status) {
  const m = { available: { en: "Available", id: "Tersedia" }, limited: { en: "Limited", id: "Terbatas" }, full: { en: "Full", id: "Penuh" } };
  return t(m[status] || m.available);
}
function activeBranch() { return DATA.branches.find(b => b.id === activeBranchId) || DATA.branches[0]; }

// Bind back button & static UI labels immediately (works even if WebGL fails!)
function updateExplorerUI() {
  document.querySelectorAll("#btn-back-web, #inspector-back-btn").forEach(el => {
    el.setAttribute("href", backHref);
  });
  const backLabel = document.getElementById("back-web-label");
  if (backLabel) {
    if (fromParam === "locations") backLabel.textContent = lang === "id" ? "Kembali ke Lokasi" : "Back to Locations";
    else if (fromParam === "profile") backLabel.textContent = lang === "id" ? "Kembali ke Profil" : "Back to About";
    else backLabel.textContent = lang === "id" ? "Kembali ke Website" : "Back to Website";
  }
  document.querySelectorAll(".lang-btn").forEach(b => b.classList.toggle("active", b.dataset.lang === lang));
  document.querySelectorAll("[data-branch-btn]").forEach(b => b.classList.toggle("active", b.dataset.branchBtn === activeBranchId));
  document.querySelectorAll("[data-floor-btn]").forEach(b => b.classList.toggle("active", b.dataset.floorBtn === floorMode));
  document.querySelectorAll("[data-wall-btn]").forEach(b => b.classList.toggle("active", b.dataset.wallBtn === wallMode));
  const rotBtn = document.getElementById("btn-rotate");
  if (rotBtn) rotBtn.classList.toggle("active", autoRotate);

  renderBranchSwitcher();
  renderFloorPlan2D();
  renderInspector();
}

function renderBranchSwitcher() {
  const wrap = document.getElementById("branch-switch-group");
  if (!wrap) return;
  wrap.innerHTML = DATA.branches.map(b =>
    `<button type="button" class="hud-btn ${b.id === activeBranchId ? "active" : ""}" data-branch-btn="${b.id}">${b.shortName}</button>`
  ).join("");
  wrap.querySelectorAll("[data-branch-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeBranchId = btn.dataset.branchBtn;
      selectedRoomId = null;
      buildSceneForBranch();
      setCameraPreset("overview");
      updateExplorerUI();
    });
  });
}

// ---------------- Interactive 2D SVG Floor Plan ----------------
function renderFloorPlan2D() {
  const container = document.getElementById("floorplan-container");
  if (!container) return;
  const b = activeBranch();
  const floorsToDraw = floorMode === "all" ? [1, 2] : [Number(floorMode)];
  const pad = 1.2;
  const vbW = b.buildingWidth + pad * 2;
  const vbH = b.buildingDepth + pad * 2;

  container.innerHTML = floorsToDraw.map(fl => {
    const rooms = b.rooms.filter(r => r.floor === fl);
    const zones = (b.sharedZones || []).filter(z => z.floor === fl);
    const toX = x => x + b.buildingWidth / 2 + pad;
    const toY = z => z + b.buildingDepth / 2 + pad;

    const zoneRects = zones.map(z => {
      const rx = toX(z.x - z.w / 2);
      const ry = toY(z.z - z.d / 2);
      const fill = z.type === "gym" ? "#E8F1F8" : z.type === "balcony" ? "#EDF7EE" : "#F6EFE9";
      const stroke = z.type === "gym" ? "#7AAFD8" : z.type === "balcony" ? "#7DBB92" : "#D6C3B4";
      return `
        <g>
          <rect x="${rx}" y="${ry}" width="${z.w}" height="${z.d}" rx="0.22" fill="${fill}" stroke="${stroke}" stroke-width="0.08" stroke-dasharray="0.18 0.12" />
          <text x="${toX(z.x)}" y="${toY(z.z) + 0.12}" text-anchor="middle" font-size="0.46" font-weight="700" fill="#6D5B52">${t(z.label)}</text>
        </g>`;
    }).join("");

    const roomRects = rooms.map(r => {
      const rx = toX(r.pos.x - r.width / 2);
      const ry = toY(r.pos.z - r.depth / 2);
      const isSel = r.id === selectedRoomId;
      const fill = isSel ? "#FFE0C7" : (r.status === "available" ? "#E7F6EE" : r.status === "limited" ? "#FFF5DF" : "#FCEAEA");
      const stroke = isSel ? "#E8561F" : (r.status === "available" ? "#3EA376" : r.status === "limited" ? "#D98E2B" : "#C85A53");
      return `
        <g class="fp-room ${isSel ? "selected" : ""}" data-fp-room="${r.id}">
          <rect x="${rx}" y="${ry}" width="${r.width}" height="${r.depth}" rx="0.2" fill="${fill}" stroke="${stroke}" stroke-width="${isSel ? 0.16 : 0.1}" />
          <text x="${toX(r.pos.x)}" y="${toY(r.pos.z) - 0.15}" text-anchor="middle" font-size="0.56" font-weight="800" fill="#2A211C">#${r.code}</text>
          <text x="${toX(r.pos.x)}" y="${toY(r.pos.z) + 0.38}" text-anchor="middle" font-size="0.34" font-weight="600" fill="#5E4F46">${r.name}</text>
        </g>`;
    }).join("");

    return `
      <div style="margin-bottom:${floorsToDraw.length > 1 && fl === 1 ? "12px" : "0"};">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.76rem;font-weight:800;color:var(--ink-soft);margin-bottom:4px;">
          <span>${lang === "id" ? "Lantai" : "Floor"} ${fl}</span>
          <span>${rooms.length} ${lang === "id" ? "kamar" : "rooms"}</span>
        </div>
        <svg class="floorplan-svg" viewBox="0 0 ${vbW} ${vbH}" aria-label="Floor ${fl} plan">
          <rect x="${pad * 0.5}" y="${pad * 0.5}" width="${b.buildingWidth + pad}" height="${b.buildingDepth + pad}" rx="0.45" fill="#FFFDFB" stroke="#E4C4AA" stroke-width="0.1"/>
          ${zoneRects}
          ${roomRects}
        </svg>
      </div>`;
  }).join("");

  container.querySelectorAll("[data-fp-room]").forEach(el => {
    el.addEventListener("click", () => selectRoom(el.dataset.fpRoom, true));
  });
}

function renderInspector() {
  const box = document.getElementById("inspector-panel");
  if (!box) return;
  const b = activeBranch();
  const room = selectedRoomId ? b.rooms.find(r => r.id === selectedRoomId) : null;

  if (!room) {
    box.innerHTML = `
      <div class="inspector-card">
        <span class="eyebrow">${b.shortName}</span>
        <h3 style="font-family:var(--font-display);margin:10px 0 6px;font-size:1.22rem;">${b.name}</h3>
        <p style="font-size:0.84rem;color:var(--ink-soft);margin:0 0 10px;">${lang === "id" ? "Klik kamar di model 3D atau denah 2D di atas untuk melihat ukuran, harga, dan tombol WhatsApp." : "Click any room in the 3D view or 2D floor plan above to inspect size, price, and WhatsApp booking."}</p>
        <div class="pill-row" style="margin-bottom:12px;">
          <span class="pill pill-sage">${lang === "id" ? "Hijau: Tersedia" : "Green: Available"}</span>
          <span class="pill pill-sun">${lang === "id" ? "Kuning: Terbatas" : "Amber: Limited"}</span>
          <span class="pill" style="background:var(--rose-soft);color:var(--rose);border-color:#F2C4C1;">${lang === "id" ? "Merah: Penuh" : "Red: Full"}</span>
        </div>
        <a id="inspector-back-btn" href="${backHref}" class="btn btn-soft btn-sm" style="width:100%;">← ${lang === "id" ? "Selesai? Kembali ke Website" : "Done Exploring? Back to Website"}</a>
      </div>`;
    return;
  }

  const msg = lang === "id"
    ? `Halo Kak Annisa, saya habis melihat model 3D kamar #${room.code} ${room.name} di ${b.name} (${room.width}×${room.depth} m, ${formatRp(room.price)}/bulan). Apakah masih tersedia?`
    : `Hi Annisa! I just checked the 3D tour of Room #${room.code} (${room.name}) at ${b.name} (${room.width}×${room.depth} m, ${formatRp(room.price)}/month). Is it available?`;

  box.innerHTML = `
    <div class="inspector-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
        <div>
          <span style="font-size:0.75rem;font-weight:700;color:var(--ink-muted);">${b.shortName} · ${lang === "id" ? "Lantai" : "Floor"} ${room.floor}</span>
          <h3 style="font-family:var(--font-display);margin:2px 0 0;font-size:1.3rem;">#${room.code} ${room.name}</h3>
        </div>
        <span class="status-badge status-${room.status}">${statusLabel(room.status)}</span>
      </div>
      <div class="room-price" style="font-size:1.35rem;margin:8px 0;">${formatRp(room.price)} <small>/ ${lang === "id" ? "bulan" : "month"}</small></div>
      <div class="pill-row" style="margin-bottom:10px;">
        <span class="pill pill-orange">${room.width} × ${room.depth} m</span>
        ${room.hasAC ? `<span class="pill pill-sky">AC</span>` : ``}
        ${room.privateBath ? `<span class="pill pill-sage">${lang === "id" ? "KM Dalam" : "Private Bath"}</span>` : ``}
        ${room.electricityIncluded ? `<span class="pill pill-sun">${lang === "id" ? "Listrik Incl." : "Elec. Incl."}</span>` : ``}
      </div>
      <p style="font-size:0.83rem;color:var(--ink-soft);margin:0 0 12px;">${t(room.description)}</p>
      <div style="display:grid;gap:8px;">
        <a class="btn btn-whatsapp btn-sm" target="_blank" rel="noopener" href="${waUrl(msg)}">${lang === "id" ? "Tanya Kamar Ini via WhatsApp" : "Ask About This Room on WA"}</a>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button type="button" class="btn btn-peach btn-sm" id="btn-focus-overview">${lang === "id" ? "Reset View" : "Reset View"}</button>
          <a id="inspector-back-btn" href="${backHref}" class="btn btn-soft btn-sm">← ${lang === "id" ? "Website" : "Back"}</a>
        </div>
      </div>
    </div>`;
  document.getElementById("btn-focus-overview")?.addEventListener("click", () => {
    selectedRoomId = null;
    setCameraPreset("overview");
    highlightRoomMeshes();
    updateExplorerUI();
  });
}

// ---------------- Three.js 0.188.0 Scene Setup ----------------
const canvas = document.getElementById("three-canvas");
const fallback = document.getElementById("webgl-fallback");
const tooltip = document.getElementById("hover-tooltip");

let scene, camera, renderer, controls, buildingGroup;
let roomHitMeshes = [];
let roomTrimMeshes = new Map();
let floorGroups = { 1: null, 2: null };
let flyTargetPos = null;
let flyTargetLook = null;
let hoveredRoomId = null;

function makeLabelSprite(text, subText, accent = "#FF6F35") {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 84;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.beginPath();
  ctx.roundRect(6, 6, 244, 72, 22);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = "#2A211C";
  ctx.font = "800 26px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(text, 128, subText ? 38 : 50);

  if (subText) {
    ctx.fillStyle = "#6D5B52";
    ctx.font = "600 18px sans-serif";
    ctx.fillText(subText, 128, 63);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.69, 1);
  sprite.renderOrder = 10;
  return sprite;
}

function addFurniture(group, room, wallH) {
  const hw = room.width / 2;
  const hd = room.depth / 2;
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc9966b, roughness: 0.72 });
  const creamMat = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.85 });
  const blanketMat = new THREE.MeshStandardMaterial({ color: 0xff9a62, roughness: 0.8 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b322d, roughness: 0.6 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf7f7f7, roughness: 0.45 });

  // Bed (placed along back-left corner, scaled cleanly inside room)
  const bedW = Math.min(1.05, room.width * 0.42);
  const bedD = Math.min(1.85, room.depth * 0.68);
  const bedX = -hw + bedW / 2 + 0.18;
  const bedZ = -hd + bedD / 2 + 0.18;

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(bedW, 0.24, bedD), woodMat);
  bedFrame.position.set(bedX, 0.12, bedZ);
  bedFrame.castShadow = true;
  group.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.08, 0.16, bedD - 0.08), creamMat);
  mattress.position.set(bedX, 0.3, bedZ);
  group.add(mattress);

  const blanket = new THREE.Mesh(new THREE.BoxGeometry(bedW - 0.06, 0.06, bedD * 0.56), blanketMat);
  blanket.position.set(bedX, 0.39, bedZ + bedD * 0.16);
  group.add(blanket);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(bedW * 0.65, 0.1, 0.32), whiteMat);
  pillow.position.set(bedX, 0.41, bedZ - bedD * 0.32);
  group.add(pillow);

  // Study desk + tiny chair on right wall
  const deskW = Math.min(0.85, room.width * 0.36);
  const deskD = 0.48;
  const deskX = hw - deskW / 2 - 0.16;
  const deskZ = -hd + deskD / 2 + 0.22;
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(deskW, 0.06, deskD), woodMat);
  deskTop.position.set(deskX, 0.72, deskZ);
  deskTop.castShadow = true;
  group.add(deskTop);
  const deskLeg = new THREE.Mesh(new THREE.BoxGeometry(deskW - 0.06, 0.7, deskD - 0.08), darkMat);
  deskLeg.position.set(deskX, 0.35, deskZ);
  group.add(deskLeg);

  const laptop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.22), new THREE.MeshStandardMaterial({ color: 0x5c6770, metalness: 0.4, roughness: 0.3 }));
  laptop.position.set(deskX, 0.77, deskZ);
  group.add(laptop);

  const chair = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.42, 0.36), blanketMat);
  chair.position.set(deskX, 0.21, deskZ + 0.48);
  group.add(chair);

  // Wardrobe along right front side
  const wardW = 0.46;
  const wardD = Math.min(0.75, room.depth * 0.3);
  const ward = new THREE.Mesh(new THREE.BoxGeometry(wardW, 1.5, wardD), new THREE.MeshStandardMaterial({ color: 0xe9d3be, roughness: 0.75 }));
  ward.position.set(hw - wardW / 2 - 0.14, 0.75, hd - wardD / 2 - 0.18);
  ward.castShadow = true;
  group.add(ward);

  // AC Unit on back wall
  if (room.hasAC) {
    const ac = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.2), whiteMat);
    ac.position.set(0, Math.min(1.65, wallH - 0.35), -hd + 0.16);
    group.add(ac);
  }

  // Private en-suite bathroom corner (for Exclusive suites)
  if (room.privateBath) {
    const bw = 0.92;
    const bd = 0.92;
    const bathFloor = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.05, bd), new THREE.MeshStandardMaterial({ color: 0xdcebf5, roughness: 0.4 }));
    bathFloor.position.set(-hw + bw / 2 + 0.1, 0.025, hd - bd / 2 - 0.1);
    group.add(bathFloor);
    const toilet = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.38, 12), whiteMat);
    toilet.position.set(-hw + 0.42, 0.2, hd - 0.42);
    group.add(toilet);
    const partition = new THREE.Mesh(new THREE.BoxGeometry(bw, 1.05, 0.08), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.65 }));
    partition.position.set(-hw + bw / 2 + 0.1, 0.55, hd - bd - 0.08);
    group.add(partition);
  }
}

function addSharedZone(group, z) {
  const xg = new THREE.Group();
  xg.position.set(z.x, 0, z.z);

  const floorColors = {
    gym: 0x3b4048,
    pantry: 0xf5e8dc,
    lounge: 0xfbeee2,
    parking: 0xcbd0d6,
    balcony: 0xd8c3a8,
    stairs: 0xe6d4c4
  };
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(z.w, 0.08, z.d),
    new THREE.MeshStandardMaterial({ color: floorColors[z.type] || 0xf3e5d8, roughness: 0.78 })
  );
  base.position.y = 0.04;
  base.receiveShadow = true;
  xg.add(base);

  if (z.type === "gym") {
    // Treadmill
    const tmMat = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.5 });
    const tmBelt = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 1.7), tmMat);
    tmBelt.position.set(-1.3, 0.14, -0.9);
    tmBelt.castShadow = true;
    xg.add(tmBelt);
    const tmScreen = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.0, 0.18), new THREE.MeshStandardMaterial({ color: 0xff8a4c, roughness: 0.4 }));
    tmScreen.position.set(-1.3, 0.65, -1.62);
    xg.add(tmScreen);

    // Weight bench + barbell
    const bench = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.42, 1.3), tmMat);
    bench.position.set(0.3, 0.28, -0.8);
    xg.add(bench);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0xd0d7de, metalness: 0.8 }));
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0.3, 0.92, -1.25);
    xg.add(bar);
    [-0.75, 0.75].forEach(ox => {
      const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xff6f35, roughness: 0.5 }));
      plate.rotation.z = Math.PI / 2;
      plate.position.set(0.3 + ox, 0.92, -1.25);
      xg.add(plate);
    });

    // Dumbbell rack
    const rack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.62, 0.45), new THREE.MeshStandardMaterial({ color: 0x565e68 }));
    rack.position.set(1.2, 0.36, 1.1);
    xg.add(rack);

    // Yoga mat
    const mat = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.04, 1.65), new THREE.MeshStandardMaterial({ color: 0x52b788 }));
    mat.position.set(-1.2, 0.1, 1.2);
    xg.add(mat);

    const lbl = makeLabelSprite("Private Gym", "Floor 1", "#3E8BC2");
    lbl.position.set(0, 2.1, 0);
    xg.add(lbl);
  } else if (z.type === "pantry") {
    const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
    const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.65, 0.7), white);
    fridge.position.set(-1.0, 0.85, 0.2);
    fridge.castShadow = true;
    xg.add(fridge);
    const washer = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.86, 0.66), new THREE.MeshStandardMaterial({ color: 0xe6eff5, roughness: 0.4 }));
    washer.position.set(0.1, 0.46, 0.2);
    xg.add(washer);
    const lbl = makeLabelSprite(t(z.label), "", "#D98E2B");
    lbl.position.set(0, 1.9, 0);
    xg.add(lbl);
  } else if (z.type === "lounge") {
    const sofa = new THREE.Mesh(new THREE.BoxGeometry(Math.min(2.2, z.w * 0.48), 0.55, 0.82), new THREE.MeshStandardMaterial({ color: 0xffa56e, roughness: 0.85 }));
    sofa.position.set(0, 0.32, 0.35);
    sofa.castShadow = true;
    xg.add(sofa);
    const table = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.36, 0.58), new THREE.MeshStandardMaterial({ color: 0xc9966b }));
    table.position.set(0, 0.2, -0.45);
    xg.add(table);
  } else if (z.type === "stairs") {
    const steps = 8;
    for (let i = 0; i < steps; i++) {
      const s = new THREE.Mesh(
        new THREE.BoxGeometry(z.w * 0.85, 0.32 * (i + 1), z.d / steps),
        new THREE.MeshStandardMaterial({ color: 0xdcc3ae, roughness: 0.75 })
      );
      s.position.set(0, (0.32 * (i + 1)) / 2, -z.d / 2 + (z.d / steps) * (i + 0.5));
      xg.add(s);
    }
  } else if (z.type === "parking") {
    // Two cute pastel scooters
    [-0.65, 0.65].forEach((ox, idx) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 1.25), new THREE.MeshStandardMaterial({ color: idx === 0 ? 0xff8a4c : 0x52b788 }));
      body.position.set(ox, 0.42, 0);
      body.castShadow = true;
      xg.add(body);
    });
  } else if (z.type === "balcony") {
    const railMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.45 });
    const rail = new THREE.Mesh(new THREE.BoxGeometry(z.w, 0.85, 0.08), railMat);
    rail.position.set(0, 0.45, -z.d / 2 + 0.06);
    xg.add(rail);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 10), new THREE.MeshStandardMaterial({ color: 0xd98a5b }));
    pot.position.set(z.w * 0.35, 0.24, -z.d * 0.25);
    xg.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), new THREE.MeshStandardMaterial({ color: 0x5da979 }));
    bush.position.set(z.w * 0.35, 0.72, -z.d * 0.25);
    xg.add(bush);
    const lbl = makeLabelSprite(t(z.label), "", "#3EA376");
    lbl.position.set(0, 1.75, 0);
    xg.add(lbl);
  }
  group.add(xg);
}

function buildSceneForBranch() {
  if (!scene) return;
  if (buildingGroup) scene.remove(buildingGroup);
  buildingGroup = new THREE.Group();
  roomHitMeshes = [];
  roomTrimMeshes.clear();

  const b = activeBranch();
  const floorHeight = 3.1;
  const wallH = wallMode === "cutaway" ? 1.55 : 2.55;

  // Surrounding cozy garden pad & pathway
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(b.buildingWidth + 14, 0.22, b.buildingDepth + 14),
    new THREE.MeshStandardMaterial({ color: 0xd8ebd4, roughness: 0.95 })
  );
  lawn.position.y = -0.18;
  lawn.receiveShadow = true;
  buildingGroup.add(lawn);

  // Cute trees around property
  const treePositions = [
    [-b.buildingWidth / 2 - 2.6, -b.buildingDepth / 2 - 1.5],
    [b.buildingWidth / 2 + 2.7, -b.buildingDepth / 2 - 1.1],
    [-b.buildingWidth / 2 - 2.4, b.buildingDepth / 2 + 2.2],
    [b.buildingWidth / 2 + 2.5, b.buildingDepth / 2 + 2.1]
  ];
  treePositions.forEach(([tx, tz]) => {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0x9b6d49 }));
    trunk.position.set(tx, 0.55, tz);
    trunk.castShadow = true;
    buildingGroup.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.05, 14, 12), new THREE.MeshStandardMaterial({ color: 0x6fb37f, roughness: 0.85 }));
    crown.position.set(tx, 1.95, tz);
    crown.castShadow = true;
    buildingGroup.add(crown);
  });

  [1, 2].forEach(fl => {
    const fg = new THREE.Group();
    const slabY = (fl - 1) * floorHeight;
    fg.position.y = slabY;

    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(b.buildingWidth, 0.22, b.buildingDepth),
      new THREE.MeshStandardMaterial({ color: fl === 1 ? 0xfff3e6 : 0xffeedd, roughness: 0.8 })
    );
    slab.position.y = -0.11;
    slab.receiveShadow = true;
    slab.castShadow = true;
    fg.add(slab);

    // Subtle floor edge trim
    const edge = new THREE.Mesh(
      new THREE.BoxGeometry(b.buildingWidth + 0.1, 0.08, b.buildingDepth + 0.1),
      new THREE.MeshStandardMaterial({ color: 0xffb88c, roughness: 0.65 })
    );
    edge.position.y = -0.2;
    fg.add(edge);

    // Shared zones
    (b.sharedZones || []).filter(z => z.floor === fl).forEach(z => addSharedZone(fg, z));

    // Rooms
    b.rooms.filter(r => r.floor === fl).forEach(room => {
      const rg = new THREE.Group();
      rg.position.set(room.pos.x, 0, room.pos.z);

      // Room floor tile
      const rFloor = new THREE.Mesh(
        new THREE.BoxGeometry(room.width, 0.06, room.depth),
        new THREE.MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.65 })
      );
      rFloor.position.y = 0.03;
      rFloor.receiveShadow = true;
      rg.add(rFloor);

      // Status accent trim frame
      const trimMat = new THREE.MeshStandardMaterial({ color: statusHex(room.status), roughness: 0.45, emissive: 0x000000 });
      const trim = new THREE.Mesh(new THREE.BoxGeometry(room.width + 0.06, 0.08, 0.1), trimMat);
      trim.position.set(0, 0.05, room.depth / 2 + 0.02);
      rg.add(trim);
      roomTrimMeshes.set(room.id, { trimMat, baseColor: statusHex(room.status), floorMat: rFloor.material });

      // Back & side walls (cutaway leaves front open for visibility!)
      const wallMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.85,
        transparent: wallMode === "solid",
        opacity: wallMode === "solid" ? 0.72 : 1
      });
      const backW = new THREE.Mesh(new THREE.BoxGeometry(room.width, wallH, 0.1), wallMat);
      backW.position.set(0, wallH / 2, -room.depth / 2);
      backW.castShadow = true;
      rg.add(backW);

      const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.1, wallH, room.depth), wallMat);
      leftW.position.set(-room.width / 2, wallH / 2, 0);
      leftW.castShadow = true;
      rg.add(leftW);

      const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.1, wallH, room.depth), wallMat);
      rightW.position.set(room.width / 2, wallH / 2, 0);
      rightW.castShadow = true;
      rg.add(rightW);

      if (wallMode === "solid") {
        const frontW = new THREE.Mesh(new THREE.BoxGeometry(room.width, wallH * 0.72, 0.08), wallMat);
        frontW.position.set(0, (wallH * 0.72) / 2, room.depth / 2);
        rg.add(frontW);
      }

      addFurniture(rg, room, wallH);

      // Invisible clickable hit volume covering the room
      const hitMesh = new THREE.Mesh(
        new THREE.BoxGeometry(room.width, wallH + 0.3, room.depth),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hitMesh.position.y = (wallH + 0.3) / 2;
      hitMesh.userData = { roomId: room.id, room, floor: fl };
      rg.add(hitMesh);
      roomHitMeshes.push(hitMesh);

      // Floating crisp room label
      const lbl = makeLabelSprite(
        `#${room.code} ${room.name}`,
        formatRp(room.price),
        room.status === "available" ? "#3EA376" : room.status === "limited" ? "#D98E2B" : "#C85A53"
      );
      lbl.position.set(0, wallH + 0.78, 0);
      rg.add(lbl);

      fg.add(rg);
    });

    floorGroups[fl] = fg;
    buildingGroup.add(fg);
  });

  applyFloorVisibility();
  highlightRoomMeshes();
  scene.add(buildingGroup);
}

function applyFloorVisibility() {
  if (floorGroups[1]) floorGroups[1].visible = (floorMode === "all" || floorMode === "1");
  if (floorGroups[2]) floorGroups[2].visible = (floorMode === "all" || floorMode === "2");
}

function highlightRoomMeshes() {
  roomTrimMeshes.forEach((info, rid) => {
    const isSel = rid === selectedRoomId;
    const isHover = rid === hoveredRoomId;
    info.floorMat.color.setHex(isSel ? 0xffe0c4 : isHover ? 0xfff0e2 : 0xfffaf4);
    info.trimMat.emissive.setHex(isSel ? 0xff6f35 : isHover ? 0xffa56e : 0x000000);
    info.trimMat.emissiveIntensity = isSel ? 0.45 : isHover ? 0.25 : 0;
  });
}

function setCameraPreset(preset) {
  if (!camera || !controls) return;
  const b = activeBranch();
  const s = Math.max(b.buildingWidth, b.buildingDepth) * 1.15;
  if (preset === "overview") {
    flyTargetPos = new THREE.Vector3(s * 0.78, s * 0.72, s * 0.92);
    flyTargetLook = new THREE.Vector3(0, 1.4, 0);
  } else if (preset === "front") {
    flyTargetPos = new THREE.Vector3(0, 3.8, s * 1.25);
    flyTargetLook = new THREE.Vector3(0, 1.6, 0);
  } else if (preset === "top") {
    flyTargetPos = new THREE.Vector3(0, s * 1.45, 2.2);
    flyTargetLook = new THREE.Vector3(0, 0.5, 0);
  }
}

function selectRoom(roomId, flyTo = true) {
  const b = activeBranch();
  const room = b.rooms.find(r => r.id === roomId);
  if (!room) return;
  selectedRoomId = roomId;

  // If currently isolating wrong floor, reveal that floor cleanly
  if (floorMode !== "all" && Number(floorMode) !== room.floor) {
    floorMode = String(room.floor);
    applyFloorVisibility();
  }
  highlightRoomMeshes();
  updateExplorerUI();

  if (flyTo && camera) {
    const floorY = (room.floor - 1) * 3.1;
    flyTargetLook = new THREE.Vector3(room.pos.x, floorY + 0.8, room.pos.z);
    flyTargetPos = new THREE.Vector3(room.pos.x + 3.4, floorY + 4.4, room.pos.z + 5.6);
  }
}

function initThree() {
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfff4ea);
    scene.fog = new THREE.Fog(0xfff4ea, 26, 62);

    const w = canvas.parentElement.clientWidth;
    const h = canvas.parentElement.clientHeight;
    camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 120);
    renderer.setSize(w, h, false);

    // Warm cheerful daylight rig
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xe8cfb6, 1.05);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff2dc, 1.65);
    sun.position.set(14, 24, 16);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 55;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    sun.shadow.bias = -0.0005;
    scene.add(sun);

    const fill = new THREE.DirectionalLight(0xffd7b5, 0.55);
    fill.position.set(-14, 10, -10);
    scene.add(fill);

    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minDistance = 4;
    controls.maxDistance = 36;
    controls.autoRotateSpeed = 0.9;

    buildSceneForBranch();
    setCameraPreset("overview");
    if (flyTargetPos && flyTargetLook) {
      camera.position.copy(flyTargetPos);
      controls.target.copy(flyTargetLook);
      flyTargetPos = null;
      flyTargetLook = null;
    }

    if (selectedRoomId) selectRoom(selectedRoomId, true);

    // Cancel fly animation when user drags
    controls.addEventListener("start", () => {
      flyTargetPos = null;
      flyTargetLook = null;
    });

    // Raycasting hover & click
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownXY = [0, 0];

    function updatePointer(e) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    canvas.addEventListener("pointermove", (e) => {
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const visibleHits = roomHitMeshes.filter(m => floorMode === "all" || m.userData.floor === Number(floorMode));
      const hits = raycaster.intersectObjects(visibleHits);
      if (hits.length > 0) {
        const { roomId, room } = hits[0].object.userData;
        canvas.style.cursor = "pointer";
        if (hoveredRoomId !== roomId) {
          hoveredRoomId = roomId;
          highlightRoomMeshes();
        }
        tooltip.textContent = `#${room.code} ${room.name} · ${formatRp(room.price)}`;
        tooltip.style.left = e.clientX + "px";
        tooltip.style.top = e.clientY + "px";
        tooltip.classList.add("visible");
      } else {
        canvas.style.cursor = "grab";
        if (hoveredRoomId) {
          hoveredRoomId = null;
          highlightRoomMeshes();
        }
        tooltip.classList.remove("visible");
      }
    });

    canvas.addEventListener("pointerdown", (e) => {
      pointerDownXY = [e.clientX, e.clientY];
    });
    canvas.addEventListener("pointerup", (e) => {
      const dist = Math.hypot(e.clientX - pointerDownXY[0], e.clientY - pointerDownXY[1]);
      if (dist > 7) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const visibleHits = roomHitMeshes.filter(m => floorMode === "all" || m.userData.floor === Number(floorMode));
      const hits = raycaster.intersectObjects(visibleHits);
      if (hits.length > 0) {
        selectRoom(hits[0].object.userData.roomId, true);
      }
    });

    window.addEventListener("resize", () => {
      if (!canvas.parentElement) return;
      const rw = canvas.parentElement.clientWidth;
      const rh = canvas.parentElement.clientHeight;
      if (rw > 0 && rh > 0) {
        camera.aspect = rw / rh;
        camera.updateProjectionMatrix();
        renderer.setSize(rw, rh, false);
      }
    });

    // Verified Three.js r188 render loop using THREE.Timer
    const timer = new THREE.Timer();
    timer.connect(document);
    renderer.setAnimationLoop(() => {
      timer.update();
      const dt = Math.min(Math.max(timer.getDelta(), 0), 0.1);
      controls.autoRotate = autoRotate;

      if (flyTargetPos && flyTargetLook) {
        const k = Math.min(1, dt * 4.5);
        camera.position.lerp(flyTargetPos, k);
        controls.target.lerp(flyTargetLook, k);
        if (camera.position.distanceTo(flyTargetPos) < 0.08) {
          flyTargetPos = null;
          flyTargetLook = null;
        }
      }
      controls.update();
      renderer.render(scene, camera);
    });
  } catch (err) {
    console.warn("3D WebGL fallback active:", err);
    if (fallback) fallback.classList.add("show");
  }
}

// Wire HUD controls
function wireControls() {
  document.querySelectorAll(".lang-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      lang = btn.dataset.lang;
      localStorage.setItem("e3z_lang", lang);
      updateExplorerUI();
      buildSceneForBranch();
    });
  });

  document.querySelectorAll("[data-floor-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      floorMode = btn.dataset.floorBtn;
      applyFloorVisibility();
      updateExplorerUI();
    });
  });

  document.querySelectorAll("[data-wall-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      wallMode = btn.dataset.wallBtn;
      buildSceneForBranch();
      updateExplorerUI();
    });
  });

  document.querySelectorAll("[data-cam-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      autoRotate = false;
      setCameraPreset(btn.dataset.camBtn);
      updateExplorerUI();
    });
  });

  document.getElementById("btn-rotate")?.addEventListener("click", () => {
    autoRotate = !autoRotate;
    updateExplorerUI();
  });

  document.getElementById("btn-toggle-panel")?.addEventListener("click", () => {
    const stage = document.getElementById("explorer-stage");
    stage?.classList.toggle("panel-hidden");
    setTimeout(() => window.dispatchEvent(new Event("resize")), 80);
  });
}

updateExplorerUI();
wireControls();
initThree();
