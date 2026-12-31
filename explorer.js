/*
 * E3Z Kost Tebet — v4 Interactive 3-Stage 3D Explorer & 2D Floor Plan
 * Upgrades: Walkable 2-story U-turn stairs, inward-swinging doors, natural swipe direction,
 * walkable Room Inside mode w/ furniture collision, paired PBR bump maps & contact shadows.
 * Built for Three.js r147 (works via https:// GitHub Pages AND local file://).
 */
(function () {
  const DATA = window.E3Z_DATA;
  const HELP = window.E3Z_HELPERS;
  if (!DATA) return;

  // =========================================================================
  // DOM REFERENCES
  // =========================================================================
  const el = {
    canvas: document.getElementById("glCanvas"),
    labelsLayer: document.getElementById("labelsLayer"),
    viewportCard: document.getElementById("viewportCard"),
    loadingOverlay: document.getElementById("loadingOverlay"),
    loadingText: document.getElementById("loadingText"),
    stageToast: document.getElementById("stageToast"),
    floorplanWrap: document.getElementById("floorplanWrap"),
    floorplanSvg: document.getElementById("floorplanSvg"),
    fpTitle: document.getElementById("fpTitle"),

    btnBranch1: document.getElementById("btnBranch1"),
    btnBranch2: document.getElementById("btnBranch2"),
    btnFloor1: document.getElementById("btnFloor1"),
    btnFloor2: document.getElementById("btnFloor2"),
    btnMode3D: document.getElementById("btnMode3D"),
    btnMode2D: document.getElementById("btnMode2D"),

    stageOutsideBtn: document.getElementById("stageOutsideBtn"),
    stageHallBtn: document.getElementById("stageHallBtn"),
    stageRoomBtn: document.getElementById("stageRoomBtn"),

    hudLocationBadge: document.getElementById("hudLocationBadge"),
    hudHint: document.getElementById("hudHint"),
    btnToggleLabels: document.getElementById("btnToggleLabels"),
    btnRoomViewMode: document.getElementById("btnRoomViewMode"),
    btnResetView: document.getElementById("btnResetView"),
    anglePills: document.getElementById("anglePills"),
    btnPrimaryStageAction: document.getElementById("btnPrimaryStageAction"),
    walkDpad: document.getElementById("walkDpad"),

    itemInspector: document.getElementById("itemInspector"),
    itemInspCat: document.getElementById("itemInspCat"),
    itemInspClose: document.getElementById("itemInspClose"),
    itemInspTitle: document.getElementById("itemInspTitle"),
    itemInspDesc: document.getElementById("itemInspDesc"),
    itemInspSize: document.getElementById("itemInspSize"),
    itemInspStatus: document.getElementById("itemInspStatus"),
    btnPrevItem: document.getElementById("btnPrevItem"),
    btnNextItem: document.getElementById("btnNextItem"),
    itemCounter: document.getElementById("itemCounter"),

    sideBranchTitle: document.getElementById("sideBranchTitle"),
    sideBranchMeta: document.getElementById("sideBranchMeta"),
    sideListTitle: document.getElementById("sideListTitle"),
    sideRoomList: document.getElementById("sideRoomList"),
    roomContextBox: document.getElementById("roomContextBox"),
    ctxRoomTitle: document.getElementById("ctxRoomTitle"),
    ctxRoomBadge: document.getElementById("ctxRoomBadge"),
    ctxRoomMeta: document.getElementById("ctxRoomMeta"),
    ctxWaBtn: document.getElementById("ctxWaBtn"),
    sideItemsSection: document.getElementById("sideItemsSection"),
    sideItemList: document.getElementById("sideItemList")
  };

  // =========================================================================
  // APPLICATION STATE
  // =========================================================================
  const params = new URLSearchParams(window.location.search);
  const initialBranch = DATA.branches.find((b) => b.id === params.get("branch"))?.id || DATA.branches[0].id;
  const initialRoomParam = params.get("room") || null;

  const state = {
    branchId: initialBranch,
    floor: 1,
    mode: "3d", // "3d" | "2d"
    stage: "outside", // "outside" | "hallway" | "room"
    roomId: null,
    roomViewMode: "cutaway", // "cutaway" | "inside"
    showLabels: true,
    selectedItemId: null,
    webglReady: false,
    busyTransition: false
  };

  function getBranch() {
    return DATA.branches.find((b) => b.id === state.branchId) || DATA.branches[0];
  }
  function getFloorRooms() {
    return getBranch().rooms.filter((r) => r.floor === state.floor);
  }
  function getRoom(id) {
    return getBranch().rooms.find((r) => r.id === (id || state.roomId)) || null;
  }

  // =========================================================================
  // 2D FLOOR PLAN RENDERER (Always available + WebGL fallback)
  // =========================================================================
  function renderFloorPlan2D() {
    const branch = getBranch();
    const rooms = getFloorRooms();
    el.fpTitle.textContent = `${branch.name} — ${state.floor}F Floor Plan`;

    const svgNS = "http://www.w3.org/2000/svg";
    const mk = (tag, attrs = {}, parent = null) => {
      const n = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      if (parent) parent.appendChild(n);
      return n;
    };

    const svg = el.floorplanSvg;
    svg.innerHTML = "";

    // Subtle blueprint grid
    const defs = mk("defs", {}, svg);
    const pat = mk("pattern", { id: "grid2d", width: 24, height: 24, patternUnits: "userSpaceOnUse" }, defs);
    mk("path", { d: "M 24 0 L 0 0 0 24", fill: "none", stroke: "#f0e1d2", "stroke-width": 0.9 }, pat);
    mk("rect", { width: 820, height: 470, fill: "url(#grid2d)" }, svg);

    // Outer building slab
    mk("rect", { x: 46, y: 36, width: 728, height: 392, rx: 14, fill: "#fffaf5", stroke: "#a8552d", "stroke-width": 4 }, svg);

    // Street label at bottom
    mk("rect", { x: 46, y: 428, width: 728, height: 30, fill: "#ede0d4", rx: 6 }, svg);
    const stTxt = mk("text", { x: 410, y: 447, "text-anchor": "middle", "font-size": 12, "font-weight": 700, fill: "#6a564c" }, svg);
    stTxt.textContent = `FRONT ENTRANCE · ${branch.address}`;

    // Central hallway corridor
    mk("rect", { x: 356, y: 50, width: 108, height: 364, fill: "#f6ebe0", stroke: "#dfc3aa", "stroke-width": 1.5, "stroke-dasharray": "6 5" }, svg);
    const hallLbl = mk("text", {
      x: 410, y: 238, "text-anchor": "middle", "font-size": 12, "font-weight": 800,
      fill: "#a8552d", transform: "rotate(-90 410 238)", "letter-spacing": 2
    }, svg);
    hallLbl.textContent = `HALLWAY · ${state.floor}F CORRIDOR`;

    // Entrance door indicator
    mk("path", { d: "M 384 428 L 384 398 A 30 30 0 0 1 414 428", fill: "rgba(226,150,106,0.22)", stroke: "#a8552d", "stroke-width": 1.8 }, svg);
    const entLbl = mk("text", { x: 410, y: 416, "text-anchor": "middle", "font-size": 10, "font-weight": 800, fill: "#a8552d" }, svg);
    entLbl.textContent = state.floor === 1 ? "MAIN DOOR" : "STAIRS";

    // Water dispenser icon
    mk("rect", { x: 396, y: 56, width: 28, height: 18, rx: 4, fill: "#d9edf7", stroke: "#4a89aa", "stroke-width": 1.2 }, svg);
    const wdTxt = mk("text", { x: 410, y: 86, "text-anchor": "middle", "font-size": 8.5, "font-weight": 700, fill: "#6a564c" }, svg);
    wdTxt.textContent = "WATER / WINDOW";

    // Draw rooms
    const leftRooms = rooms.filter((r) => r.side === "left").sort((a, b) => a.slot - b.slot);
    const rightRooms = rooms.filter((r) => r.side === "right").sort((a, b) => a.slot - b.slot);

    function drawRoomBox(room, x, y, w, h, isLeft) {
      const fill =
        room.status === "available" ? "#e8f6ef" :
        room.status === "facility" ? "#fef3df" : "#f5e8e4";
      const stroke =
        room.status === "available" ? "#257a55" :
        room.status === "facility" ? "#b45309" : "#8f5c52";

      const g = mk("g", { class: "fp-room", "data-room-id": room.id }, svg);
      mk("rect", { x, y, width: w, height: h, rx: 8, fill, stroke, "stroke-width": 2.4 }, g);

      // Door arc facing hallway
      const dy = y + h * 0.62;
      if (isLeft) {
        mk("path", { d: `M ${x + w} ${dy} L ${x + w - 28} ${dy} A 28 28 0 0 1 ${x + w} ${dy - 28}`, fill: "none", stroke, "stroke-width": 1.5 }, g);
      } else {
        mk("path", { d: `M ${x} ${dy} L ${x + 28} ${dy} A 28 28 0 0 0 ${x} ${dy - 28}`, fill: "none", stroke, "stroke-width": 1.5 }, g);
      }

      // Furniture mini schematic
      if (room.preset === "gym") {
        // Squat rack
        mk("rect", { x: x + 22, y: y + 26, width: 66, height: 52, rx: 5, fill: "#dfd4ca", stroke: "#5c4b42", "stroke-width": 1.5 }, g);
        mk("text", { x: x + 55, y: y + 56, "text-anchor": "middle", "font-size": 9, "font-weight": 700, fill: "#352822" }, g).textContent = "SQUAT RACK";
        // Treadmill
        mk("rect", { x: x + 22, y: y + h - 88, width: 88, height: 42, rx: 6, fill: "#cfd8dc", stroke: "#4f5b62", "stroke-width": 1.4 }, g);
        mk("text", { x: x + 66, y: y + h - 63, "text-anchor": "middle", "font-size": 8.5, "font-weight": 700, fill: "#352822" }, g).textContent = "TREADMILL";
        // Dumbbell rack & bench
        mk("rect", { x: x + w - 110, y: y + 32, width: 80, height: 22, rx: 4, fill: "#c5b5a8", stroke: "#5c4b42" }, g);
        mk("text", { x: x + w - 70, y: y + 47, "text-anchor": "middle", "font-size": 8, "font-weight": 700, fill: "#352822" }, g).textContent = "DUMBBELLS";
        mk("rect", { x: x + w - 102, y: y + h * 0.42, width: 60, height: 26, rx: 4, fill: "#e6b89c", stroke: "#a8552d" }, g);
        mk("text", { x: x + w - 72, y: y + h * 0.42 + 16, "text-anchor": "middle", "font-size": 8, "font-weight": 700, fill: "#352822" }, g).textContent = "BENCH";
        mk("rect", { x: x + w - 104, y: y + h - 66, width: 72, height: 32, rx: 6, fill: "#f6c19f", opacity: 0.8 }, g);
        mk("text", { x: x + w - 68, y: y + h - 46, "text-anchor": "middle", "font-size": 8, "font-weight": 700, fill: "#352822" }, g).textContent = "YOGA MAT";
      } else {
        const bx = isLeft ? x + 16 : x + w - 98;
        const by = y + 18;
        // Bed
        mk("rect", { x: bx, y: by, width: 82, height: 64, rx: 6, fill: "#f6c19f", stroke: "#a8552d", "stroke-width": 1.3 }, g);
        mk("rect", { x: bx + 8, y: by + 6, width: 32, height: 14, rx: 4, fill: "#fffaf5" }, g);
        mk("text", { x: bx + 41, y: by + 44, "text-anchor": "middle", "font-size": 8.5, "font-weight": 700, fill: "#352822" }, g).textContent = "BED";
        // Desk
        const dx = isLeft ? x + 16 : x + w - 84;
        mk("rect", { x: dx, y: y + h - 54, width: 68, height: 30, rx: 4, fill: "#e8d2bc", stroke: "#8b6343", "stroke-width": 1.2 }, g);
        mk("text", { x: dx + 34, y: y + h - 35, "text-anchor": "middle", "font-size": 8, "font-weight": 700, fill: "#352822" }, g).textContent = "DESK";
        // Wardrobe
        const wx = isLeft ? x + w - 64 : x + 16;
        mk("rect", { x: wx, y: y + 16, width: 48, height: 34, rx: 4, fill: "#d8c4b0", stroke: "#6a564c", "stroke-width": 1.1 }, g);
        mk("text", { x: wx + 24, y: y + 36, "text-anchor": "middle", "font-size": 7.5, "font-weight": 700, fill: "#352822" }, g).textContent = "WARD.";
        // En-suite bath for exclusive
        if (room.preset === "exclusive") {
          const bathX = isLeft ? x + w - 76 : x + 16;
          mk("rect", { x: bathX, y: y + h - 62, width: 60, height: 48, rx: 4, fill: "#dcecf2", stroke: "#4a89aa", "stroke-width": 1.2 }, g);
          mk("text", { x: bathX + 30, y: y + h - 35, "text-anchor": "middle", "font-size": 7.5, "font-weight": 700, fill: "#2c5f78" }, g).textContent = "EN-SUITE";
        }
      }

      // Room label pill in center
      mk("rect", { x: x + w / 2 - 64, y: y + h / 2 - 22, width: 128, height: 44, rx: 10, fill: "rgba(255,250,245,0.94)", stroke, "stroke-width": 1.4 }, g);
      mk("text", { x: x + w / 2, y: y + h / 2 - 3, "text-anchor": "middle", "font-size": 13, "font-weight": 800, fill: "#352822" }, g).textContent = room.preset === "gym" ? "PRIVATE GYM" : room.label;
      mk("text", { x: x + w / 2, y: y + h / 2 + 13, "text-anchor": "middle", "font-size": 9.5, "font-weight": 700, fill: stroke }, g).textContent = `${room.width} × ${room.depth} m · ${room.status === "facility" ? "Shared" : HELP.formatRp(room.price)}`;

      g.addEventListener("click", () => {
        if (state.webglReady) {
          setMode("3d");
          enterRoomStage(room.id);
        }
      });
    }

    if (leftRooms.length === 1) {
      drawRoomBox(leftRooms[0], 66, 56, 282, 356, true);
    } else {
      leftRooms.forEach((r, i) => drawRoomBox(r, 66, 56 + i * 184, 282, 170, true));
    }

    rightRooms.forEach((r, i) => drawRoomBox(r, 472, 56 + i * 184, 282, 170, false));
  }

  // =========================================================================
  // CHECK THREE.JS + WEBGL AVAILABILITY
  // =========================================================================
  if (typeof THREE === "undefined") {
    el.loadingText.textContent = "3D library could not load (offline/CDN blocked). Switching to interactive 2D Floor Plan.";
    setTimeout(() => {
      el.loadingOverlay.classList.add("hidden");
      setMode("2d");
      updateSidebar();
    }, 600);
    bindStaticControls();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: el.canvas, antialias: true, powerPreference: "high-performance" });
  } catch (err) {
    el.loadingText.textContent = "WebGL unavailable on this browser. Switching to interactive 2D Floor Plan.";
    setTimeout(() => {
      el.loadingOverlay.classList.add("hidden");
      setMode("2d");
      updateSidebar();
    }, 600);
    bindStaticControls();
    return;
  }

  state.webglReady = true;
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") || window.innerWidth <= 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.07;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf7dfc9);
  scene.fog = new THREE.Fog(0xf7dfc9, 26, 68);

  const camera = new THREE.PerspectiveCamera(48, 16 / 9, 0.1, 140);

  // Global lighting rig (updated per stage)
  const hemiLight = new THREE.HemisphereLight(0xfff6eb, 0xd8a885, 0.85);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffe9cd, 1.32);
  sunLight.position.set(11, 16, 12);
  sunLight.castShadow = true;
  const shadowRes = isMobile ? 1024 : 2048;
  sunLight.shadow.mapSize.set(shadowRes * 2, shadowRes * 2);
  sunLight.shadow.normalBias = 0.02;
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 48;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xe5eff8, 0.38);
  fillLight.position.set(-10, 8, -9);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffcf9e, 0.30);
  rimLight.position.set(4, 10, -14);
  scene.add(rimLight);

  // Top-level stage containers
  const stageGroups = {
    outside: new THREE.Group(),
    hallway: new THREE.Group(),
    room: new THREE.Group()
  };
  scene.add(stageGroups.outside, stageGroups.hallway, stageGroups.room);

  // Dynamic registries for raycasting, labels, animations
  let outsideHotspots = [];
  let hallwayDoorMeshes = [];
  const lamps = [];
  let mood = "Day", fadeKey = "";
  const MOODS = {
    Day: { sun: 1, hemi: 1, color: 0xffe9cd, exp: 1.07, sky: 0xf7dfc9, lamp: 0 },
    Sunset: { sun: 1.1, hemi: 0.7, color: 0xff9a52, exp: 1.02, sky: 0xf0a97e, lamp: 0.9 },
    Night: { sun: 0.22, hemi: 0.42, color: 0x9db4ff, exp: 0.95, sky: 0x1d2238, lamp: 2 }
  };
  let hallwayDoorPivots = [];
  let hallwayFloorMesh = null;
  let hallwayWalkableMeshes = [];
  let hallwayStairHotspot = null;
  let roomFloorMesh = null;
  let roomColliders = []; // { minX, maxX, minZ, maxZ }
  let toastTimer = null;
  let roomWallGroups = {}; // north, south, east, west -> { sill, upper, normal }
  let roomItemRegistry = []; // { id, num, name, category, desc, size, included, meshGroup, anchor, focusOffset, focusTarget }
  let roomInteractiveMeshes = [];
  let selectionRing = null;
  let skyMesh = null;
  let gatePivot = null;
  let mainDoorPivot = null;

  // =========================================================================
  // PROCEDURAL CANVAS TEXTURES (Rich PBR-feel without external images!)
  // =========================================================================
  const TEX = {};
  let weather = null;
  function weatherTile() {
    if (weather) return weather;
    weather = document.createElement("canvas");
    weather.width = weather.height = 256;
    const g = weather.getContext("2d");
    for (let i = 0; i < 10; i++) {
      const x = Math.random() * 256, y = Math.random() * 256, r = 26 + Math.random() * 50;
      const tone = i % 2 ? "70,40,20" : "255,244,225";
      for (const dx of [-256, 0, 256]) for (const dy of [-256, 0, 256]) {
        const blot = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        blot.addColorStop(0, `rgba(${tone},0.07)`);
        blot.addColorStop(1, `rgba(${tone},0)`);
        g.fillStyle = blot;
        g.fillRect(0, 0, 256, 256);
      }
    }
    return weather;
  }

  let grain = null;
  function grainTile() {
    if (grain) return grain;
    grain = document.createElement("canvas");
    grain.width = grain.height = 256;
    const g = grain.getContext("2d");
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() < 0.5 ? 0 : 255;
      img.data.set([v, v, v, Math.random() * 20], i);
    }
    g.putImageData(img, 0, 0);
    return grain;
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
    const c = document.createElement("canvas");
    c.width = w * 2;
    c.height = h * 2;
    const ctx = c.getContext("2d");
    ctx.scale(2, 2);
    drawFn(ctx, w, h);
    if (isColor) {
      // fine surface grain; source-atop keeps cutouts transparent
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = ctx.createPattern(grainTile(), "repeat");
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(weatherTile(), 0, 0, c.width, c.height);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    if (isColor) t.encoding = THREE.sRGBEncoding;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  function buildTextures() {
    // Warm oak wood grain
    TEX.oak = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#c99567";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const y = (i / 90) * h;
        ctx.strokeStyle = i % 3 === 0 ? "rgba(112,68,36,0.2)" : "rgba(244,209,170,0.16)";
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y + Math.sin(i) * 4, w * 0.7, y - Math.cos(i) * 4, w, y);
        ctx.stroke();
      }
    });

    TEX.door = makeCanvasTex(256, 512, (ctx, w, h) => {
      ctx.fillStyle = "#b97f52";
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 3) {
        ctx.strokeStyle = Math.random() < 0.5 ? "rgba(84,46,22,.3)" : "rgba(242,204,162,.22)";
        ctx.lineWidth = 1 + Math.random() * 2;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.bezierCurveTo(x + 7 * Math.sin(x), h * 0.3, x - 7 * Math.cos(x), h * 0.7, x, h);
        ctx.stroke();
      }
      [[36, 40, 184, 210], [36, 286, 184, 186]].forEach(([x, y, pw, ph]) => {
        ctx.lineWidth = 9;
        ctx.strokeStyle = "rgba(60,30,12,.55)";
        ctx.strokeRect(x, y, pw, ph);
        ctx.lineWidth = 3;
        ctx.strokeStyle = "rgba(255,226,190,.7)";
        ctx.strokeRect(x + 8, y + 8, pw - 16, ph - 16);
      });
    });

    // Darker walnut wood
    TEX.walnut = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#7a5237";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle = i % 2 === 0 ? "rgba(44,26,15,0.18)" : "rgba(166,118,82,0.12)";
        ctx.fillRect(0, i * (h / 80), w, 2);
      }
    });

    // Floor wood planks
    TEX.plankFloor = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#d5aa82";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        const shade = (r % 3 - 1) * 8;
        ctx.fillStyle = `rgb(${212 + shade},${169 + shade},${130 + shade})`;
        ctx.fillRect(0, r * rh, w, rh);
        ctx.strokeStyle = "rgba(94,62,38,0.28)";
        ctx.lineWidth = 2;
        ctx.strokeRect(0, r * rh, w, rh);
        const split = ((r * 173) % 340) + 80;
        ctx.beginPath();
        ctx.moveTo(split, r * rh);
        ctx.lineTo(split, (r + 1) * rh);
        ctx.stroke();
        for (let g = 0; g < 10; g++) {
          ctx.strokeStyle = "rgba(120,76,42,0.1)";
          ctx.beginPath();
          ctx.moveTo(0, r * rh + g * (rh / 10));
          ctx.lineTo(w, r * rh + g * (rh / 10) + Math.sin(r + g) * 2);
          ctx.stroke();
        }
      }
    }, 2, 2);

    // Cream ceramic tile
    TEX.tileCream = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#dfd2c5";
      ctx.fillRect(0, 0, w, h);
      const cells = 4;
      const s = w / cells;
      for (let x = 0; x < cells; x++) {
        for (let y = 0; y < cells; y++) {
          const v = ((x + y) % 2 === 0 ? 4 : -3);
          ctx.fillStyle = `rgb(${245 + v},${236 + v},${226 + v})`;
          ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
        }
      }
    }, 3, 3);

    // Bathroom slate/sky ceramic tile
    TEX.tileBath = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#bfd0d6";
      ctx.fillRect(0, 0, w, h);
      const s = w / 4;
      for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 4; y++) {
          ctx.fillStyle = (x + y) % 2 === 0 ? "#dde9ee" : "#d3e2e8";
          ctx.fillRect(x * s + 2, y * s + 2, s - 4, s - 4);
        }
      }
    }, 2, 2);

    // Gym rubber speckle floor
    TEX.gymRubber = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#312c2a";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        const px = Math.random() * w;
        const py = Math.random() * h;
        const c = Math.random();
        ctx.fillStyle = c < 0.14 ? "#e2966a" : c < 0.55 ? "#5a524e" : "#807772";
        ctx.fillRect(px, py, 2 + Math.random() * 2, 2);
      }
      ctx.strokeStyle = "rgba(0,0,0,0.35)";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, w / 2, h / 2);
      ctx.strokeRect(w / 2, h / 2, w / 2, h / 2);
    }, 3, 3);

    // Warm plaster stucco
    TEX.stucco = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#fbf2e8";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2200; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(218,184,154,0.12)" : "rgba(255,255,255,0.22)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }, 2, 2);

    // Quilted linen mattress
    TEX.mattress = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#fcfaf7";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(210,192,175,0.45)";
      ctx.lineWidth = 2;
      for (let i = -h; i < w + h; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i + h, 0); ctx.lineTo(i, h); ctx.stroke();
      }
    });

    // Woven peach rug
    TEX.rug = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#f2d6be";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) {
        ctx.fillStyle = y % 16 === 0 ? "rgba(168,85,45,0.12)" : "rgba(255,255,255,0.2)";
        ctx.fillRect(0, y, w, 4);
      }
      ctx.strokeStyle = "#d99b72";
      ctx.lineWidth = 10;
      ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.strokeStyle = "#a8552d";
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, w - 56, h - 56);
    });

    // Asphalt road with dashed center line
    TEX.asphalt = makeCanvasTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = "#5c534f";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 4000; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.12)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      ctx.fillStyle = "#f5ede3";
      ctx.fillRect(28, h * 0.5 - 5, 110, 10);
      ctx.fillRect(268, h * 0.5 - 5, 110, 10);
      // Edge line
      ctx.fillStyle = "rgba(246,193,159,0.55)";
      ctx.fillRect(0, 10, w, 4);
      ctx.fillRect(0, h - 14, w, 4);
    }, 3, 1);

    // Indonesian terracotta roster breeze-block texture (with cutouts)
    TEX.roster = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#d98b60";
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "destination-out";
      const cells = 4;
      const s = w / cells;
      for (let x = 0; x < cells; x++) {
        for (let y = 0; y < cells; y++) {
          const cx = x * s + s / 2;
          const cy = y * s + s / 2;
          // Diamond-rounded tropical cutout
          ctx.beginPath();
          ctx.arc(cx, cy, s * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(cx, cy - s * 0.36);
          ctx.lineTo(cx + s * 0.34, cy);
          ctx.lineTo(cx, cy + s * 0.36);
          ctx.lineTo(cx - s * 0.34, cy);
          ctx.closePath();
          ctx.fill();
        }
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "#b56940";
      ctx.lineWidth = 4;
      for (let i = 0; i <= cells; i++) {
        ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke();
      }
    }, 2, 2);

    // Concrete pavers for carport
    TEX.pavers = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#b8a79a";
      ctx.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 2; c++) {
          const off = (r % 2) * 64;
          ctx.fillStyle = (r + c) % 2 === 0 ? "#dcd1c6" : "#d3c6b9";
          ctx.fillRect((c * 128 + off) % 256 + 3, r * 64 + 3, 122, 58);
        }
      }
    }, 3, 2);

    // Botanical poster artwork
    TEX.artBotanical = makeCanvasTex(256, 320, (ctx, w, h) => {
      ctx.fillStyle = "#fdf4ea";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f2c6a5";
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.42, 74, 0, Math.PI * 2);
      ctx.fill();
      // Stylized terracotta arch & leaf
      ctx.fillStyle = "#a8552d";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.62, 54, Math.PI, 0, false);
      ctx.lineTo(w * 0.5 + 54, h * 0.85);
      ctx.lineTo(w * 0.5 - 54, h * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#352822";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.46, h * 0.88);
      ctx.quadraticCurveTo(w * 0.55, h * 0.52, w * 0.62, h * 0.25);
      ctx.stroke();
      ctx.fillStyle = "#628258";
      [[0.52, 0.56, -0.6], [0.58, 0.44, 0.6], [0.55, 0.34, -0.5], [0.64, 0.31, 0.5]].forEach(([lx, ly, rot]) => {
        ctx.save();
        ctx.translate(w * lx, h * ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    });

    // Laptop screen UI
    TEX.laptopScreen = makeCanvasTex(256, 160, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#1d2633");
      g.addColorStop(1, "#303b4d");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#f6c19f";
      ctx.fillRect(18, 20, 72, 10);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(18, 42, 110, 8);
      ctx.fillRect(18, 56, 95, 8);
      ctx.fillStyle = "#e2966a";
      ctx.fillRect(18, 78, 52, 20);
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.fillRect(142, 20, 96, 110);
    });

    // Smart TV screen
    TEX.tvScreen = makeCanvasTex(256, 144, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, "#2b211c");
      g.addColorStop(0.6, "#7b482f");
      g.addColorStop(1, "#e2966a");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 20px sans-serif";
      ctx.fillText("E3Z LOUNGE", 22, 62);
      ctx.fillStyle = "#f6c19f";
      ctx.font = "12px sans-serif";
      ctx.fillText("Smart TV · WiFi Ready", 22, 86);
    });

    // Gym poster
    TEX.gymPoster = makeCanvasTex(256, 320, (ctx, w, h) => {
      ctx.fillStyle = "#352822";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f6c19f";
      ctx.lineWidth = 8;
      ctx.strokeRect(18, 18, w - 36, h - 36);
      ctx.fillStyle = "#f6c19f";
      ctx.font = "800 32px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("MOVE", w / 2, 115);
      ctx.fillStyle = "#fffaf5";
      ctx.fillText("LIFT", w / 2, 165);
      ctx.fillStyle = "#e2966a";
      ctx.fillText("REST", w / 2, 215);
      ctx.fillStyle = "#dfc3aa";
      ctx.font = "600 13px sans-serif";
      ctx.fillText("PRIVATE FITNESS STUDIO", w / 2, 265);
    });

    // Treadmill console display
    TEX.console = makeCanvasTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = "#181a1f";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#2b3038";
      ctx.fillRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = "#4fe0a0";
      ctx.font = "bold 26px monospace";
      ctx.fillText("8.4 km/h", 22, 54);
      ctx.fillStyle = "#f6c19f";
      ctx.font = "bold 18px monospace";
      ctx.fillText("14:20  128 BPM", 22, 92);
    });

    // AC front louvre texture
    TEX.acFront = makeCanvasTex(256, 96, (ctx, w, h) => {
      ctx.fillStyle = "#f7f6f4";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#d9d4ce";
      ctx.fillRect(16, 62, w - 32, 18);
      ctx.fillStyle = "#2b2826";
      ctx.fillRect(w - 58, 22, 34, 18);
      ctx.fillStyle = "#5ef2b6";
      ctx.font = "bold 13px monospace";
      ctx.fillText("23°", w - 53, 35);
    });

    // --- v4 Paired Procedural PBR Bump Maps (linear color space) ---
    TEX.oakBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 90; i++) {
        const y = (i / 90) * h;
        ctx.strokeStyle = i % 3 === 0 ? "#5a5a5a" : "#9c9c9c";
        ctx.lineWidth = 1 + (i % 3);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(w * 0.3, y + Math.sin(i) * 4, w * 0.7, y - Math.cos(i) * 4, w, y);
        ctx.stroke();
      }
    }, 1, 1, false);

    TEX.plankBump = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#969696";
      ctx.fillRect(0, 0, w, h);
      const rows = 8;
      const rh = h / rows;
      for (let r = 0; r < rows; r++) {
        ctx.strokeStyle = "#2f2f2f";
        ctx.lineWidth = 3;
        ctx.strokeRect(0, r * rh, w, rh);
        const split = ((r * 173) % 340) + 80;
        ctx.beginPath();
        ctx.moveTo(split, r * rh);
        ctx.lineTo(split, (r + 1) * rh);
        ctx.stroke();
        for (let g = 0; g < 8; g++) {
          ctx.strokeStyle = g % 2 === 0 ? "#858585" : "#a6a6a6";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, r * rh + g * (rh / 8));
          ctx.lineTo(w, r * rh + g * (rh / 8) + Math.sin(r + g) * 2);
          ctx.stroke();
        }
      }
    }, 2, 2, false);

    TEX.tileBump = makeCanvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = "#303030";
      ctx.fillRect(0, 0, w, h);
      const cells = 4;
      const s = w / cells;
      ctx.fillStyle = "#d8d8d8";
      for (let x = 0; x < cells; x++) {
        for (let y = 0; y < cells; y++) {
          ctx.fillRect(x * s + 4, y * s + 4, s - 8, s - 8);
        }
      }
    }, 3, 3, false);

    TEX.bathTileBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#303030";
      ctx.fillRect(0, 0, w, h);
      const s = w / 4;
      ctx.fillStyle = "#d8d8d8";
      for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 4; y++) {
          ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
        }
      }
    }, 2, 2, false);

    TEX.stuccoBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        const v = 96 + Math.floor(Math.random() * 68);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 3, 3);
      }
    }, 2, 2, false);

    TEX.gymRubberBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#7a7a7a";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        const v = Math.random() > 0.5 ? 160 : 80;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, 3, 3, false);

    TEX.mattressBump = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#909090";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#484848";
      ctx.lineWidth = 3;
      for (let i = -h; i < w + h; i += 32) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(i + h, 0); ctx.lineTo(i, h); ctx.stroke();
      }
    }, 1, 1, false);

    // Soft radial contact shadow sprite (grounding props cheaply on mobile GPUs)
    TEX.contactShadow = makeCanvasTex(128, 128, (ctx, w, h) => {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 6, w / 2, h / 2, w / 2);
      grad.addColorStop(0, "rgba(42, 28, 20, 0.52)");
      grad.addColorStop(0.55, "rgba(42, 28, 20, 0.22)");
      grad.addColorStop(1, "rgba(42, 28, 20, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }, 1, 1, true);
  }

  function makeSignTexture(text, bg = "#352822", fg = "#f6c19f", w = 512, h = 112) {
    return makeCanvasTex(w, h, (ctx) => {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = fg;
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = fg;
      ctx.font = "800 34px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, w / 2, h / 2 + 2);
    });
  }

  function makePlaqueTexture(code, status) {
    return makeCanvasTex(192, 96, (ctx, w, h) => {
      ctx.fillStyle = "#352822";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#f6c19f";
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.fillStyle = "#fffaf5";
      ctx.font = "800 40px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(code, w * 0.44, h / 2 + 2);
      ctx.fillStyle = status === "available" ? "#3ed598" : status === "facility" ? "#f59e0b" : "#b88276";
      ctx.beginPath();
      ctx.arc(w * 0.82, h / 2, 13, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  buildTextures();

  // =========================================================================
  // SCULPTED GEOMETRY HELPERS (Non-boxy rounded & organic forms!)
  // =========================================================================
  function roundRectShape(w, h, r) {
    const s = new THREE.Shape();
    const hw = w / 2, hh = h / 2;
    const rr = Math.min(r, hw * 0.9, hh * 0.9);
    s.moveTo(-hw + rr, -hh);
    s.lineTo(hw - rr, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + rr);
    s.lineTo(hw, hh - rr);
    s.quadraticCurveTo(hw, hh, hw - rr, hh);
    s.lineTo(-hw + rr, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - rr);
    s.lineTo(-hw, -hh + rr);
    s.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
    return s;
  }

  // Box UVs map the whole door texture onto each face
  function doorSlab(w, h, d, gym = false, handle = false) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({
      map: TEX.door, bumpMap: TEX.door, bumpScale: 0.012, roughness: 0.48, color: gym ? 0xe89a80 : 0xffffff
    }));
    m.castShadow = m.receiveShadow = true;
    if (handle) [-1, 1].forEach((side) => {
      const k = box(0.13, 0.03, 0.03, MAT.brass);
      k.position.set(w * 0.33, -0.05, side * (d / 2 + 0.025));
      m.add(k);
    });
    return m;
  }

  function beveledBox(w, h, d, r = 0.03, bevel = 0.015, mat) {
    const innerW = Math.max(0.01, w - bevel * 2);
    const innerH = Math.max(0.01, h - bevel * 2);
    const innerD = Math.max(0.008, d - bevel * 2);
    const geo = new THREE.ExtrudeGeometry(roundRectShape(innerW, innerH, r), {
      depth: innerD,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 3,
      curveSegments: 8
    });
    geo.center();
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function latheObj(points, segs, mat) {
    const vecs = points.map(([x, y]) => new THREE.Vector2(Math.max(0.0005, x), y));
    const geo = new THREE.LatheGeometry(vecs, segs);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function tubeObj(points, radius = 0.018, ts = 18, rs = 10, mat) {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const geo = new THREE.TubeGeometry(curve, ts, radius, rs, false);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function box(w, h, d, mat, cast = true, recv = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.castShadow = cast;
    m.receiveShadow = recv;
    return m;
  }

  function cyl(rt, rb, h, seg, mat) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  function addContactShadow(parent, w, d, x, z, y = 0.008, opacity = 0.34) {
    const mat = new THREE.MeshBasicMaterial({
      map: TEX.contactShadow,
      transparent: true,
      opacity,
      depthWrite: false
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }

  function showToast(msg, ms = 1800) {
    if (!el.stageToast) return;
    el.stageToast.textContent = msg;
    el.stageToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.stageToast.classList.add("hidden"), ms);
  }

  function tagItem(group, itemId) {
    group.traverse((obj) => {
      if (obj.isMesh) obj.userData.itemId = itemId;
    });
  }

  // Reusable PBR Materials
  const MAT = {
    stucco: new THREE.MeshStandardMaterial({ map: TEX.stucco, bumpMap: TEX.stuccoBump, bumpScale: 0.012, roughness: 0.9, metalness: 0.02 }),
    peachTrim: new THREE.MeshStandardMaterial({ color: 0xf4bd98, roughness: 0.72 }),
    apricot: new THREE.MeshStandardMaterial({ color: 0xe2966a, roughness: 0.65 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0xa8552d, roughness: 0.62 }),
    darkInk: new THREE.MeshStandardMaterial({ color: 0x352822, roughness: 0.55, metalness: 0.25 }),
    oak: new THREE.MeshStandardMaterial({ map: TEX.oak, bumpMap: TEX.oakBump, bumpScale: 0.01, roughness: 0.62 }),
    walnut: new THREE.MeshStandardMaterial({ map: TEX.walnut, bumpMap: TEX.oakBump, bumpScale: 0.012, roughness: 0.58 }),
    plankFloor: new THREE.MeshStandardMaterial({ map: TEX.plankFloor, bumpMap: TEX.plankBump, bumpScale: 0.018, roughness: 0.52 }),
    tileCream: new THREE.MeshStandardMaterial({ map: TEX.tileCream, bumpMap: TEX.tileBump, bumpScale: 0.012, roughness: 0.32 }),
    tileBath: new THREE.MeshStandardMaterial({ map: TEX.tileBath, bumpMap: TEX.bathTileBump, bumpScale: 0.012, roughness: 0.26 }),
    gymRubber: new THREE.MeshStandardMaterial({ map: TEX.gymRubber, bumpMap: TEX.gymRubberBump, bumpScale: 0.016, roughness: 0.88 }),
    metalBlack: new THREE.MeshStandardMaterial({ color: 0x2a2523, roughness: 0.42, metalness: 0.78 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xd9dfe2, roughness: 0.18, metalness: 0.92 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9a86c, roughness: 0.32, metalness: 0.82 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xfffcfa, roughness: 0.18, metalness: 0.04 }),
    linenWhite: new THREE.MeshStandardMaterial({ color: 0xfaf5ef, roughness: 0.92 }),
    mattress: new THREE.MeshStandardMaterial({ map: TEX.mattress, bumpMap: TEX.mattressBump, bumpScale: 0.015, roughness: 0.88 }),
    peachFabric: new THREE.MeshStandardMaterial({ color: 0xf0ab80, roughness: 0.85 }),
    terracottaFabric: new THREE.MeshStandardMaterial({ color: 0xc26c44, roughness: 0.88 }),
    sageFabric: new THREE.MeshStandardMaterial({ color: 0x769470, roughness: 0.82 }),
    glass: new THREE.MeshStandardMaterial({ color: 0xd9edf5, transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.15 }),
    mirror: new THREE.MeshStandardMaterial({ color: 0xd8e5eb, roughness: 0.05, metalness: 0.92 }),
    sheer: new THREE.MeshStandardMaterial({ color: 0xfff7ee, transparent: true, opacity: 0.56, roughness: 0.95, side: THREE.DoubleSide }),
    leafDark: new THREE.MeshStandardMaterial({ color: 0x577b4c, roughness: 0.75 }),
    leafLight: new THREE.MeshStandardMaterial({ color: 0x7ba167, roughness: 0.72 }),
    roster: new THREE.MeshStandardMaterial({ map: TEX.roster, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.78 }),
    waterBlue: new THREE.MeshStandardMaterial({ color: 0x62b6de, transparent: true, opacity: 0.65, roughness: 0.12 }),
    emissiveWarm: new THREE.MeshStandardMaterial({ color: 0xfff2dc, emissive: 0xffd59e, emissiveIntensity: 1.1, roughness: 0.3 }),
    rubberTire: new THREE.MeshStandardMaterial({ color: 0x201f1f, roughness: 0.9 })
  };
  Object.values(MAT).forEach((m) => {
    if (m.map && !m.bumpMap) { m.bumpMap = m.map; m.bumpScale = 0.008; }
  });

  // =========================================================================
  // SCULPTED REUSABLE PROPS
  // =========================================================================
  function buildPottedPlant(scale = 1, potColor = 0xe7c6a9) {
    const g = new THREE.Group();
    const potMat = new THREE.MeshStandardMaterial({ color: potColor, roughness: 0.7 });
    const pot = latheObj([[0.11, 0], [0.16, 0.28], [0.175, 0.31], [0.145, 0.32], [0.145, 0.27], [0.01, 0.27]], 18, potMat);
    g.add(pot);
    const soil = cyl(0.14, 0.14, 0.03, 14, new THREE.MeshStandardMaterial({ color: 0x4b382c, roughness: 1 }));
    soil.position.y = 0.275;
    g.add(soil);
    // Curved stems + sculpted teardrop leaves
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const spread = 0.18 + (i % 2) * 0.08;
      const h = 0.56 + (i % 3) * 0.1;
      const stem = tubeObj([[0, 0.27, 0], [Math.cos(a) * 0.08, h * 0.65, Math.sin(a) * 0.08], [Math.cos(a) * spread, h, Math.sin(a) * spread]], 0.009, 8, 6, MAT.leafDark);
      g.add(stem);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), i % 2 === 0 ? MAT.leafDark : MAT.leafLight);
      leaf.scale.set(1.3, 0.16, 0.78);
      leaf.position.set(Math.cos(a) * spread, h, Math.sin(a) * spread);
      leaf.rotation.set(0.35, -a, 0.22);
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.scale.setScalar(scale);
    return g;
  }

  function buildStreetTree(scale = 1) {
    const g = new THREE.Group();
    const trunk = tubeObj([[0, 0, 0], [0.08, 1.0, 0.04], [-0.04, 2.2, -0.05], [0.05, 3.0, 0.02]], 0.14, 10, 8, MAT.walnut);
    g.add(trunk);
    // Layered organic canopy clusters
    const blobs = [
      [0, 3.35, 0, 1.05, MAT.leafDark],
      [0.7, 3.05, 0.35, 0.78, MAT.leafLight],
      [-0.72, 3.1, -0.25, 0.82, MAT.leafDark],
      [0.15, 3.9, -0.2, 0.72, MAT.leafLight],
      [-0.35, 3.55, 0.62, 0.68, MAT.leafLight]
    ];
    blobs.forEach(([x, y, z, r, m]) => {
      const s = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m);
      s.position.set(x, y, z);
      s.scale.set(1.05, 0.85, 1.02);
      s.castShadow = true;
      s.receiveShadow = true;
      g.add(s);
    });
    g.scale.setScalar(scale);
    return g;
  }

  function buildScooter(bodyColor = 0xe2966a) {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.32, metalness: 0.22 });
    // Front & rear wheels with rim + rubber tire
    [0.54, -0.5].forEach((z) => {
      const tire = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.062, 12, 22), MAT.rubberTire);
      tire.rotation.y = Math.PI / 2;
      tire.position.set(0, 0.25, z);
      tire.castShadow = true;
      g.add(tire);
      const rim = cyl(0.12, 0.12, 0.07, 14, MAT.chrome);
      rim.rotation.z = Math.PI / 2;
      rim.position.set(0, 0.25, z);
      g.add(rim);
    });
    // Floorboard
    const deck = beveledBox(0.36, 0.08, 0.62, 0.05, 0.015, MAT.darkInk);
    deck.position.set(0, 0.28, 0.02);
    g.add(deck);
    // Rear rounded fairing body
    const rear = beveledBox(0.38, 0.34, 0.72, 0.12, 0.04, bodyMat);
    rear.position.set(0, 0.52, -0.34);
    g.add(rear);
    // Contoured seat
    const seat = beveledBox(0.31, 0.11, 0.64, 0.08, 0.03, MAT.darkInk);
    seat.position.set(0, 0.73, -0.26);
    g.add(seat);
    // Rear grab rail
    const rail = tubeObj([[-0.13, 0.74, -0.54], [-0.12, 0.8, -0.71], [0.12, 0.8, -0.71], [0.13, 0.74, -0.54]], 0.014, 14, 8, MAT.chrome);
    g.add(rail);
    // Front curved apron
    const apron = beveledBox(0.36, 0.62, 0.22, 0.09, 0.035, bodyMat);
    apron.position.set(0, 0.64, 0.38);
    apron.rotation.x = -0.18;
    g.add(apron);
    // Fork legs
    [-0.08, 0.08].forEach((x) => {
      const fork = cyl(0.022, 0.02, 0.42, 10, MAT.chrome);
      fork.position.set(x, 0.42, 0.48);
      fork.rotation.x = -0.22;
      g.add(fork);
    });
    // Headlight & handlebars
    const headPod = beveledBox(0.28, 0.16, 0.18, 0.06, 0.02, bodyMat);
    headPod.position.set(0, 0.99, 0.3);
    g.add(headPod);
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), MAT.emissiveWarm);
    light.scale.set(1, 0.85, 0.45);
    light.position.set(0, 0.99, 0.39);
    g.add(light);
    const bar = tubeObj([[-0.32, 0.98, 0.24], [-0.14, 1.0, 0.3], [0.14, 1.0, 0.3], [0.32, 0.98, 0.24]], 0.018, 12, 8, MAT.metalBlack);
    g.add(bar);
    // Mirrors
    [-0.24, 0.24].forEach((x) => {
      const stem = tubeObj([[x, 1.02, 0.28], [x * 1.18, 1.16, 0.27]], 0.008, 6, 6, MAT.chrome);
      g.add(stem);
      const mir = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.02, 14), MAT.darkInk);
      mir.rotation.x = Math.PI / 2;
      mir.position.set(x * 1.18, 1.18, 0.27);
      g.add(mir);
    });
    // Exhaust pipe
    const exh = cyl(0.036, 0.028, 0.46, 12, MAT.chrome);
    exh.rotation.x = Math.PI / 2 + 0.12;
    exh.position.set(0.22, 0.32, -0.45);
    g.add(exh);
    return g;
  }

  function buildWaterDispenser() {
    const g = new THREE.Group();
    const body = beveledBox(0.34, 0.95, 0.34, 0.04, 0.015, MAT.ceramic);
    body.position.y = 0.475;
    g.add(body);
    const recess = box(0.24, 0.26, 0.06, MAT.darkInk);
    recess.position.set(0, 0.68, 0.155);
    g.add(recess);
    [-0.055, 0.055].forEach((x, idx) => {
      const tap = cyl(0.014, 0.014, 0.05, 10, idx === 0 ? MAT.terracotta : new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
      tap.rotation.x = Math.PI / 2;
      tap.position.set(x, 0.74, 0.185);
      g.add(tap);
    });
    // Lathe-sculpted blue 19L water gallon
    const gallon = latheObj([[0.05, 0], [0.055, 0.06], [0.135, 0.11], [0.138, 0.4], [0.095, 0.45], [0.01, 0.46]], 20, MAT.waterBlue);
    gallon.position.y = 0.94;
    g.add(gallon);
    return g;
  }

  function buildBed(width, length, isQueen) {
    const g = new THREE.Group();
    // Tapered wooden legs
    const hw = width / 2 - 0.1, hl = length / 2 - 0.1;
    [[-hw, -hl], [hw, -hl], [-hw, hl], [hw, hl]].forEach(([x, z]) => {
      const leg = cyl(0.032, 0.022, 0.18, 12, MAT.walnut);
      leg.position.set(x, 0.09, z);
      g.add(leg);
    });
    // Rounded platform frame
    const frame = beveledBox(width + 0.08, 0.18, length + 0.08, 0.05, 0.018, MAT.oak);
    frame.position.y = 0.25;
    g.add(frame);

    // Optional warm under-bed LED strip for exclusive suites
    if (isQueen) {
      const led = box(width - 0.12, 0.02, length - 0.12, new THREE.MeshBasicMaterial({ color: 0xffd09c }));
      led.position.y = 0.16;
      g.add(led);
    }

    // Quilted beveled mattress
    const mat = beveledBox(width, 0.21, length, 0.08, 0.035, MAT.mattress);
    mat.position.y = 0.42;
    g.add(mat);

    // Tufted or slatted headboard
    const hb = beveledBox(width + 0.12, 0.72, 0.09, 0.05, 0.02, isQueen ? MAT.terracottaFabric : MAT.oak);
    hb.position.set(0, 0.72, -length / 2 - 0.01);
    g.add(hb);
    if (isQueen) {
      // Tufted cushion ribs
      for (let i = -2; i <= 2; i++) {
        const rib = beveledBox((width - 0.08) / 5, 0.6, 0.05, 0.04, 0.015, MAT.peachFabric);
        rib.position.set(i * ((width - 0.06) / 5), 0.74, -length / 2 + 0.045);
        g.add(rib);
      }
    } else {
      for (let i = -3; i <= 3; i++) {
        const slat = box(0.06, 0.56, 0.025, MAT.walnut);
        slat.position.set(i * (width / 8), 0.72, -length / 2 + 0.045);
        g.add(slat);
      }
    }

    // Folded soft peach duvet blanket
    const duvet = beveledBox(width + 0.03, 0.14, length * 0.58, 0.09, 0.04, MAT.peachFabric);
    duvet.position.set(0, 0.52, length * 0.21);
    g.add(duvet);
    const fold = beveledBox(width + 0.04, 0.09, 0.22, 0.05, 0.025, MAT.linenWhite);
    fold.position.set(0, 0.555, -length * 0.04);
    g.add(fold);

    // Accent throw blanket across foot
    const throwB = beveledBox(width + 0.05, 0.055, 0.36, 0.04, 0.02, MAT.terracottaFabric);
    throwB.position.set(0, 0.585, length * 0.32);
    g.add(throwB);

    // Plump curved pillows
    const pCount = isQueen ? 2 : 1;
    for (let i = 0; i < pCount; i++) {
      const px = pCount === 1 ? 0 : (i === 0 ? -width * 0.24 : width * 0.24);
      const pillow = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), MAT.linenWhite);
      pillow.scale.set(isQueen ? 1.25 : 1.5, 0.42, 0.85);
      pillow.position.set(px, 0.6, -length / 2 + 0.3);
      pillow.rotation.x = 0.2;
      pillow.castShadow = true;
      g.add(pillow);
    }

    // Indonesian bolster ("guling")
    const bolster = cyl(0.088, 0.088, 0.64, 16, MAT.linenWhite);
    bolster.rotation.x = Math.PI / 2;
    bolster.position.set(isQueen ? width * 0.22 : width * 0.19, 0.59, 0.12);
    g.add(bolster);
    return g;
  }

  function buildDeskAndChair(wide = false) {
    const g = new THREE.Group();
    const w = wide ? 1.32 : 0.96;
    const d = 0.54;
    // Chamfered oak desk top
    const top = beveledBox(w, 0.042, d, 0.03, 0.01, MAT.oak);
    top.position.y = 0.74;
    g.add(top);
    // Hairpin / tubular steel legs
    [[-w / 2 + 0.07, -d / 2 + 0.06], [w / 2 - 0.07, -d / 2 + 0.06], [-w / 2 + 0.07, d / 2 - 0.06], [w / 2 - 0.07, d / 2 - 0.06]].forEach(([x, z]) => {
      const leg = cyl(0.015, 0.013, 0.73, 10, MAT.metalBlack);
      leg.position.set(x, 0.365, z);
      g.add(leg);
    });
    // Under-desk drawer cabinet
    const drawer = beveledBox(0.34, 0.16, d - 0.08, 0.02, 0.008, MAT.walnut);
    drawer.position.set(w / 2 - 0.24, 0.64, 0);
    g.add(drawer);
    const handle = box(0.11, 0.016, 0.02, MAT.brass);
    handle.position.set(w / 2 - 0.24, 0.64, d / 2 - 0.03);
    g.add(handle);

    // Open laptop with glowing UI screen
    const lapBase = beveledBox(0.33, 0.014, 0.23, 0.015, 0.004, MAT.metalBlack);
    lapBase.position.set(-0.08, 0.77, -0.02);
    g.add(lapBase);
    const lapLid = beveledBox(0.33, 0.21, 0.012, 0.015, 0.003, MAT.metalBlack);
    lapLid.position.set(-0.08, 0.87, -0.14);
    lapLid.rotation.x = -0.22;
    g.add(lapLid);
    const screen = box(0.3, 0.18, 0.004, new THREE.MeshBasicMaterial({ map: TEX.laptopScreen }));
    screen.position.set(-0.08, 0.87, -0.132);
    screen.rotation.x = -0.22;
    g.add(screen);

    // Gooseneck desk lamp
    const lampBase = cyl(0.075, 0.085, 0.024, 16, MAT.darkInk);
    lampBase.position.set(-w / 2 + 0.16, 0.77, -0.12);
    g.add(lampBase);
    const neck = tubeObj([[-w / 2 + 0.16, 0.78, -0.12], [-w / 2 + 0.13, 1.02, -0.14], [-w / 2 + 0.22, 1.12, -0.04]], 0.01, 14, 8, MAT.brass);
    g.add(neck);
    const shade = latheObj([[0.018, 0.06], [0.075, 0], [0.068, 0]], 16, MAT.terracotta);
    shade.position.set(-w / 2 + 0.22, 1.07, -0.04);
    shade.rotation.z = -0.4;
    g.add(shade);

    // Ceramic mug & stacked books
    const mug = cyl(0.036, 0.032, 0.082, 14, MAT.peachTrim);
    mug.position.set(0.2, 0.8, 0.08);
    g.add(mug);
    const bk1 = beveledBox(0.18, 0.032, 0.24, 0.01, 0.004, MAT.terracottaFabric);
    bk1.position.set(w / 2 - 0.18, 0.776, -0.05);
    bk1.rotation.y = 0.22;
    g.add(bk1);
    const bk2 = beveledBox(0.16, 0.028, 0.21, 0.01, 0.004, MAT.sageFabric);
    bk2.position.set(w / 2 - 0.18, 0.806, -0.05);
    bk2.rotation.y = -0.14;
    g.add(bk2);

    // Ergonomic sculpted chair tucked slightly out
    const chair = new THREE.Group();
    if (wide) {
      // Swivel office chair base
      const stem = cyl(0.026, 0.026, 0.36, 12, MAT.metalBlack);
      stem.position.y = 0.24;
      chair.add(stem);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const arm = cyl(0.016, 0.016, 0.28, 8, MAT.metalBlack);
        arm.rotation.z = Math.PI / 2;
        arm.rotation.y = a;
        arm.position.set(Math.cos(a) * 0.14, 0.07, Math.sin(a) * 0.14);
        chair.add(arm);
        const wheel = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), MAT.rubberTire);
        wheel.position.set(Math.cos(a) * 0.26, 0.03, Math.sin(a) * 0.26);
        chair.add(wheel);
      }
    } else {
      [[-0.17, -0.16], [0.17, -0.16], [-0.17, 0.16], [0.17, 0.16]].forEach(([x, z]) => {
        const l = cyl(0.016, 0.012, 0.44, 10, MAT.oak);
        l.position.set(x, 0.22, z);
        l.rotation.z = x > 0 ? -0.08 : 0.08;
        chair.add(l);
      });
    }
    const cSeat = beveledBox(0.42, 0.065, 0.4, 0.08, 0.022, MAT.terracottaFabric);
    cSeat.position.y = 0.45;
    chair.add(cSeat);
    const cBack = beveledBox(0.4, 0.38, 0.055, 0.08, 0.02, wide ? MAT.darkInk : MAT.peachFabric);
    cBack.position.set(0, 0.72, 0.19);
    cBack.rotation.x = 0.14;
    chair.add(cBack);
    chair.position.set(-0.08, 0, 0.46);
    chair.rotation.y = 0.18;
    g.add(chair);
    return g;
  }

  function buildWardrobe(tall = false, withMirror = false) {
    const g = new THREE.Group();
    const w = tall ? 1.15 : 0.88;
    const h = tall ? 2.08 : 1.78;
    const d = 0.52;
    const body = beveledBox(w, h, d, 0.025, 0.012, MAT.oak);
    body.position.y = h / 2;
    g.add(body);
    // Door panels
    const dw = (w - 0.08) / 2;
    [-dw / 2 - 0.015, dw / 2 + 0.015].forEach((x, idx) => {
      const panel = beveledBox(dw, h - 0.14, 0.03, 0.02, 0.008, idx === 1 && withMirror ? MAT.mirror : MAT.stucco);
      panel.position.set(x, h / 2, d / 2 + 0.01);
      g.add(panel);
      // Brass vertical handle
      const hdl = cyl(0.011, 0.011, 0.22, 10, MAT.brass);
      hdl.position.set(idx === 0 ? -0.05 : 0.05, h * 0.48, d / 2 + 0.038);
      g.add(hdl);
    });
    return g;
  }

  function buildACUnit() {
    const g = new THREE.Group();
    const body = beveledBox(0.84, 0.28, 0.22, 0.05, 0.02, MAT.ceramic);
    g.add(body);
    const face = box(0.76, 0.22, 0.01, new THREE.MeshStandardMaterial({ map: TEX.acFront, roughness: 0.35 }));
    face.position.z = 0.111;
    g.add(face);
    return g;
  }

  function buildWallFan() {
    const g = new THREE.Group();
    const mount = beveledBox(0.18, 0.22, 0.08, 0.03, 0.01, MAT.ceramic);
    g.add(mount);
    const arm = cyl(0.025, 0.025, 0.18, 10, MAT.darkInk);
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 0.04, 0.1);
    g.add(arm);
    const cage = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.012, 8, 24), MAT.chrome);
    cage.position.set(0, 0.06, 0.2);
    g.add(cage);
    const hub = cyl(0.045, 0.045, 0.04, 12, MAT.peachTrim);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, 0.06, 0.2);
    g.add(hub);
    for (let i = 0; i < 3; i++) {
      const b = beveledBox(0.06, 0.15, 0.012, 0.02, 0.004, MAT.apricot);
      const a = (i / 3) * Math.PI * 2;
      b.position.set(Math.sin(a) * 0.09, 0.06 + Math.cos(a) * 0.09, 0.2);
      b.rotation.z = -a;
      g.add(b);
    }
    return g;
  }

  function buildTableLamp() {
    const g = new THREE.Group();
    const base = latheObj([[0.055, 0], [0.088, 0.08], [0.072, 0.18], [0.032, 0.22], [0.022, 0.26]], 18, MAT.peachTrim);
    g.add(base);
    const shade = latheObj([[0.125, 0.25], [0.082, 0.43]], 20, MAT.emissiveWarm);
    shade.material = shade.material.clone();
    shade.material.side = THREE.DoubleSide;
    g.add(shade);
    return g;
  }

  function buildFrameArt(tex, w = 0.56, h = 0.7) {
    const g = new THREE.Group();
    const frame = beveledBox(w + 0.06, h + 0.06, 0.04, 0.015, 0.008, MAT.walnut);
    g.add(frame);
    const art = box(w, h, 0.01, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    art.position.z = 0.02;
    g.add(art);
    return g;
  }

  // Gym Sculpted Equipment
  function buildSquatRack() {
    const g = new THREE.Group();
    const h = 2.15, w = 1.22, d = 1.05;
    // 4 heavy uprights
    [[-w / 2, -d / 2], [w / 2, -d / 2], [-w / 2, d / 2], [w / 2, d / 2]].forEach(([x, z]) => {
      const p = box(0.065, h, 0.065, MAT.metalBlack);
      p.position.set(x, h / 2, z);
      g.add(p);
    });
    // Base & top rails
    [-w / 2, w / 2].forEach((x) => {
      const br = box(0.065, 0.065, d + 0.1, MAT.metalBlack);
      br.position.set(x, 0.035, 0);
      g.add(br);
      const tr = box(0.065, 0.065, d, MAT.metalBlack);
      tr.position.set(x, h - 0.04, 0);
      g.add(tr);
      // Safety spotter bar in peach accent
      const spot = box(0.045, 0.045, d - 0.08, MAT.terracotta);
      spot.position.set(x, 0.88, 0);
      g.add(spot);
    });
    // Rear crossbars
    const rTop = box(w, 0.06, 0.06, MAT.metalBlack);
    rTop.position.set(0, h - 0.05, -d / 2);
    g.add(rTop);
    const rBot = box(w, 0.06, 0.06, MAT.metalBlack);
    rBot.position.set(0, 0.14, -d / 2);
    g.add(rBot);
    // Curved pull-up bar
    const pull = tubeObj([[-w / 2, h - 0.08, d / 2], [-w * 0.25, h + 0.08, d / 2 + 0.08], [w * 0.25, h + 0.08, d / 2 + 0.08], [w / 2, h - 0.08, d / 2]], 0.022, 18, 10, MAT.chrome);
    g.add(pull);
    // Loaded Olympic barbell + bumper plates
    const bar = cyl(0.018, 0.018, 2.08, 14, MAT.chrome);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 1.32, d / 2 - 0.08);
    g.add(bar);
    [-0.78, 0.78].forEach((x) => {
      const p1 = cyl(0.22, 0.22, 0.05, 24, MAT.metalBlack);
      p1.rotation.z = Math.PI / 2; p1.position.set(x, 1.32, d / 2 - 0.08); g.add(p1);
      const p2 = cyl(0.17, 0.17, 0.045, 22, MAT.terracotta);
      p2.rotation.z = Math.PI / 2; p2.position.set(x + (x > 0 ? 0.055 : -0.055), 1.32, d / 2 - 0.08); g.add(p2);
    });
    return g;
  }

  function buildWeightBench() {
    const g = new THREE.Group();
    const frame = box(0.26, 0.06, 1.08, MAT.metalBlack);
    frame.position.set(0, 0.22, 0);
    g.add(frame);
    [-0.48, 0.48].forEach((z) => {
      const foot = beveledBox(0.46, 0.05, 0.09, 0.02, 0.008, MAT.metalBlack);
      foot.position.set(0, 0.03, z);
      g.add(foot);
      const post = box(0.06, 0.28, 0.06, MAT.metalBlack);
      post.position.set(0, 0.18, z);
      g.add(post);
    });
    const seat = beveledBox(0.3, 0.075, 0.36, 0.05, 0.02, MAT.darkInk);
    seat.position.set(0, 0.42, 0.34);
    g.add(seat);
    const back = beveledBox(0.3, 0.075, 0.72, 0.05, 0.02, MAT.darkInk);
    back.position.set(0, 0.56, -0.14);
    back.rotation.x = 0.42;
    g.add(back);
    return g;
  }

  function buildTreadmill() {
    const g = new THREE.Group();
    // Base deck
    const deck = beveledBox(0.76, 0.11, 1.65, 0.06, 0.02, MAT.metalBlack);
    deck.position.set(0, 0.11, 0);
    deck.rotation.x = 0.04;
    g.add(deck);
    const belt = box(0.54, 0.02, 1.38, new THREE.MeshStandardMaterial({ color: 0x1b1a1a, roughness: 0.92 }));
    belt.position.set(0, 0.175, 0.06);
    belt.rotation.x = 0.04;
    g.add(belt);
    // Motor hood
    const hood = beveledBox(0.72, 0.18, 0.38, 0.07, 0.025, MAT.apricot);
    hood.position.set(0, 0.21, -0.68);
    g.add(hood);
    // Angled side uprights + curved handrails
    [-0.32, 0.32].forEach((x) => {
      const rail = tubeObj([[x, 0.18, -0.72], [x, 1.12, -0.56], [x, 1.08, -0.18]], 0.026, 16, 10, MAT.metalBlack);
      g.add(rail);
    });
    // Console
    const consoleBody = beveledBox(0.68, 0.26, 0.28, 0.05, 0.02, MAT.darkInk);
    consoleBody.position.set(0, 1.2, -0.5);
    consoleBody.rotation.x = -0.65;
    g.add(consoleBody);
    const scr = box(0.46, 0.19, 0.01, new THREE.MeshBasicMaterial({ map: TEX.console }));
    scr.position.set(0, 1.24, -0.39);
    scr.rotation.x = -0.65;
    g.add(scr);
    return g;
  }

  function buildDumbbellRack() {
    const g = new THREE.Group();
    [-0.58, 0.58].forEach((x) => {
      const leg = beveledBox(0.06, 0.72, 0.42, 0.02, 0.008, MAT.metalBlack);
      leg.position.set(x, 0.36, 0);
      g.add(leg);
    });
    [0.28, 0.62].forEach((y, tier) => {
      const tray = beveledBox(1.22, 0.04, 0.28, 0.02, 0.006, MAT.metalBlack);
      tray.position.set(0, y, tier === 0 ? 0.06 : -0.05);
      tray.rotation.x = 0.2;
      g.add(tray);
      for (let i = -2; i <= 2; i++) {
        const db = new THREE.Group();
        const r = tier === 0 ? 0.062 : 0.046;
        const bar = cyl(0.016, 0.016, 0.18, 10, MAT.chrome);
        bar.rotation.z = Math.PI / 2;
        db.add(bar);
        [-0.085, 0.085].forEach((wx) => {
          const wt = cyl(r, r, 0.065, 6, tier === 0 ? MAT.metalBlack : MAT.terracotta);
          wt.rotation.z = Math.PI / 2;
          wt.position.x = wx;
          db.add(wt);
        });
        db.position.set(i * 0.22, y + r + 0.02, tier === 0 ? 0.06 : -0.05);
        db.rotation.y = Math.PI / 2;
        g.add(db);
      }
    });
    return g;
  }

  function buildKettlebell(r = 0.1, color = 0xa8552d) {
    const g = new THREE.Group();
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.45 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 14), m);
    body.scale.set(1, 0.92, 1);
    body.position.y = r * 0.85;
    body.castShadow = true;
    g.add(body);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(r * 0.72, r * 0.19, 10, 18, Math.PI * 1.25), m);
    loop.position.y = r * 1.65;
    loop.rotation.z = -0.38;
    loop.castShadow = true;
    g.add(loop);
    return g;
  }

  // =========================================================================
  // SKY DOME (Warm Golden-Hour Tebet Atmosphere)
  // =========================================================================
  function buildSkyDome() {
    const c = document.createElement("canvas");
    c.width = 64; c.height = 256;
    const ctx = c.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0, "#d7e4f2");
    grad.addColorStop(0.45, "#fbe0c6");
    grad.addColorStop(0.72, "#f8cfa8");
    grad.addColorStop(1, "#e8c4a6");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 256);
    const t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    skyMesh = new THREE.Mesh(
      new THREE.SphereGeometry(62, 24, 16),
      new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false })
    );
    scene.add(skyMesh);
  }
  buildSkyDome();

  // =========================================================================
  // STAGE 1: OUTSIDE STREET VIEW
  // =========================================================================
  function buildOutsideStage() {
    const grp = stageGroups.outside;
    grp.clear();
    outsideHotspots = [];
    const branch = getBranch();

    // Ground & Tebet street asphalt
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(76, 60), new THREE.MeshStandardMaterial({ color: 0xe6dacb, roughness: 0.96 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    grp.add(ground);

    const road = new THREE.Mesh(new THREE.PlaneGeometry(54, 6.2), new THREE.MeshStandardMaterial({ map: TEX.asphalt, roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.01, 7.6);
    road.receiveShadow = true;
    grp.add(road);

    // Sidewalk & curb
    const walk = box(54, 0.14, 1.8, new THREE.MeshStandardMaterial({ color: 0xdccfc2, roughness: 0.88 }), false, true);
    walk.position.set(0, 0.07, 3.6);
    grp.add(walk);

    // Carport pavers inside gate
    const carport = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 4.4), new THREE.MeshStandardMaterial({ map: TEX.pavers, roughness: 0.85 }));
    carport.rotation.x = -Math.PI / 2;
    carport.position.set(0, 0.08, 0.8);
    carport.receiveShadow = true;
    grp.add(carport);

    // Neighboring silhouette buildings (contextual Tebet streetscape)
    [-9.8, 9.8].forEach((nx, i) => {
      const nb = beveledBox(7.2, i === 0 ? 5.8 : 6.4, 7.2, 0.08, 0.03, new THREE.MeshStandardMaterial({ color: i === 0 ? 0xe7d6c6 : 0xebd9c8, roughness: 0.9 }));
      nb.position.set(nx, i === 0 ? 2.9 : 3.2, -3.4);
      grp.add(nb);
      const nbTrim = box(7.4, 0.3, 7.4, MAT.peachTrim);
      nbTrim.position.set(nx, i === 0 ? 5.85 : 6.45, -3.4);
      grp.add(nbTrim);
    });

    // Main 2-story E3Z Kost building facade
    const mainBody = beveledBox(9.2, 6.8, 6.8, 0.08, 0.04, MAT.stucco);
    mainBody.position.set(0, 3.4, -3.4);
    grp.add(mainBody);

    // Terracotta cornice & apricot midband
    const roofBand = beveledBox(9.7, 0.42, 7.4, 0.05, 0.02, MAT.apricot);
    roofBand.position.set(0, 6.95, -3.2);
    grp.add(roofBand);

    const midBand = beveledBox(9.5, 0.28, 1.35, 0.04, 0.02, MAT.peachTrim);
    midBand.position.set(0, 3.42, 0.15);
    grp.add(midBand);

    // 2F Cantilevered canopy slab
    const canopy = beveledBox(9.6, 0.22, 2.2, 0.05, 0.02, MAT.stucco);
    canopy.position.set(0, 3.25, 0.85);
    grp.add(canopy);

    // Perforated Indonesian ROSTER breeze-block facade screen (left upper bay)
    const rosterPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.65, 2.55), MAT.roster);
    rosterPanel.position.set(-2.65, 4.95, 0.16);
    rosterPanel.castShadow = true;
    grp.add(rosterPanel);

    // Backing shadow box behind roster
    const rosterBack = box(2.65, 2.55, 0.12, new THREE.MeshStandardMaterial({ color: 0x624536, roughness: 0.9 }));
    rosterBack.position.set(-2.65, 4.95, -0.02);
    grp.add(rosterBack);

    // Vertical teak louvers accent (right upper edge)
    for (let i = 0; i < 6; i++) {
      const lvr = beveledBox(0.08, 2.6, 0.24, 0.015, 0.008, MAT.oak);
      lvr.position.set(2.9 + i * 0.22, 4.92, 0.12);
      grp.add(lvr);
    }

    // 2F Balcony recessed doors & glass railing
    [-0.5, 1.35].forEach((bx) => {
      const win = box(1.45, 2.15, 0.08, MAT.glass);
      win.position.set(bx, 4.65, 0.02);
      grp.add(win);
      const frm = box(1.52, 2.22, 0.05, MAT.darkInk);
      frm.position.set(bx, 4.65, -0.02);
      grp.add(frm);
    });

    const railGlass = box(4.95, 0.96, 0.04, MAT.glass);
    railGlass.position.set(0.35, 4.02, 1.0);
    grp.add(railGlass);
    const handrail = cyl(0.028, 0.028, 5.05, 12, MAT.chrome);
    handrail.rotation.z = Math.PI / 2;
    handrail.position.set(0.35, 4.52, 1.0);
    grp.add(handrail);
    [-2.05, -0.45, 1.15, 2.75].forEach((px) => {
      const post = box(0.05, 1.02, 0.05, MAT.metalBlack);
      post.position.set(px, 4.0, 1.0);
      grp.add(post);
    });

    // Backlit signage box
    const signTex = makeSignTexture(branch.facadeSign, "#352822", "#f6c19f", 640, 120);
    const signBox = beveledBox(4.2, 0.68, 0.16, 0.05, 0.015, MAT.darkInk);
    signBox.position.set(0.1, 3.0, 1.96);
    grp.add(signBox);
    const signFace = box(4.0, 0.56, 0.02, new THREE.MeshBasicMaterial({ map: signTex }));
    signFace.position.set(0.1, 3.0, 2.045);
    grp.add(signFace);

    // Subtle gym window glow on Branch 2 1F left
    const f1Win = box(2.4, 1.55, 0.08, branch.hasGym ? MAT.emissiveWarm : MAT.glass);
    f1Win.position.set(-2.3, 1.65, 0.02);
    grp.add(f1Win);
    const f1Frame = box(2.54, 1.68, 0.05, MAT.darkInk);
    f1Frame.position.set(-2.3, 1.65, -0.02);
    grp.add(f1Frame);

    // Front wooden doorway (slightly ajar / inviting!)
    const doorFrame = box(1.26, 2.34, 0.18, MAT.darkInk);
    doorFrame.position.set(1.2, 1.24, 0.02);
    grp.add(doorFrame);
    const warmInterior = box(1.12, 2.2, 0.08, new THREE.MeshBasicMaterial({ color: 0xffe4c2 }));
    warmInterior.position.set(1.2, 1.2, -0.04);
    grp.add(warmInterior);
    mainDoorPivot = new THREE.Group();
    mainDoorPivot.position.set(0.66, 0.1, 0.08);
    const doorLeaf = doorSlab(1.06, 2.18, 0.06);
    doorLeaf.position.set(0.53, 1.09, 0);
    mainDoorPivot.add(doorLeaf);
    const dHandle = cyl(0.016, 0.016, 0.24, 10, MAT.brass);
    dHandle.position.set(0.92, 1.02, 0.06);
    mainDoorPivot.add(dHandle);
    mainDoorPivot.rotation.y = -0.35; // welcomingly slightly open
    grp.add(mainDoorPivot);
    [0.45, 1.93].forEach((x) => {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), MAT.emissiveWarm);
      bulb.position.set(x, 2.1, 0.22);
      const glow = new THREE.PointLight(0xffc27a, 0, 6, 2);
      glow.position.set(x, 2.1, 0.45);
      lamps.push(glow);
      grp.add(bulb, glow);
    });

    // Carport columns
    [-4.3, 4.3].forEach((px) => {
      const col = beveledBox(0.32, 3.25, 0.32, 0.04, 0.015, MAT.terracotta);
      col.position.set(px, 1.62, 1.9);
      grp.add(col);
    });

    // Two sculpted scooters parked in carport
    const s1 = buildScooter(0xe2966a);
    s1.position.set(-2.35, 0.08, 1.25);
    s1.rotation.y = 0.28;
    grp.add(s1);
    addContactShadow(grp, 0.95, 2.05, -2.35, 1.25, 0.085, 0.42);
    const s2 = buildScooter(0x6c8899);
    s2.position.set(-1.32, 0.08, 1.08);
    s2.rotation.y = 0.18;
    grp.add(s2);
    addContactShadow(grp, 0.95, 2.05, -1.32, 1.08, 0.085, 0.42);

    // Front fence walls + sliding slatted gate (partially open!)
    [-3.55, 3.55].forEach((fx) => {
      const fWall = beveledBox(2.3, 1.48, 0.24, 0.03, 0.015, MAT.stucco);
      fWall.position.set(fx, 0.82, 2.8);
      grp.add(fWall);
      const cap = box(2.4, 0.1, 0.32, MAT.peachTrim);
      cap.position.set(fx, 1.58, 2.8);
      grp.add(cap);
    });

    gatePivot = new THREE.Group();
    gatePivot.position.set(-1.8, 0.14, 2.82); // slid half-open so path is clear
    const gRailTop = box(2.4, 0.06, 0.06, MAT.metalBlack); gRailTop.position.set(0, 1.38, 0); gatePivot.add(gRailTop);
    const gRailBot = box(2.4, 0.06, 0.06, MAT.metalBlack); gRailBot.position.set(0, 0.08, 0); gatePivot.add(gRailBot);
    for (let i = -7; i <= 7; i++) {
      const slat = beveledBox(0.09, 1.26, 0.035, 0.01, 0.005, i % 2 === 0 ? MAT.oak : MAT.walnut);
      slat.position.set(i * 0.155, 0.73, 0);
      gatePivot.add(slat);
    }
    grp.add(gatePivot);

    // Potted tropical plants, shoe rack, mailbox
    const p1 = buildPottedPlant(1.15); p1.position.set(2.35, 0.08, 1.3); grp.add(p1); addContactShadow(grp, 0.8, 0.8, 2.35, 1.3, 0.085, 0.34);
    const p2 = buildPottedPlant(0.95, 0xc77d55); p2.position.set(-3.95, 0.08, 2.15); grp.add(p2); addContactShadow(grp, 0.7, 0.7, -3.95, 2.15, 0.085, 0.34);
    const mail = beveledBox(0.32, 0.38, 0.16, 0.03, 0.01, MAT.darkInk); mail.position.set(2.95, 1.15, 2.95); grp.add(mail);

    // Street trees & warm glowing street lamp
    const tL = buildStreetTree(1.05); tL.position.set(-5.7, 0.1, 3.6); grp.add(tL);
    const tR = buildStreetTree(0.92); tR.position.set(5.9, 0.1, 3.5); grp.add(tR);

    const lampPost = cyl(0.055, 0.08, 4.2, 10, MAT.metalBlack);
    lampPost.position.set(4.95, 2.1, 4.0);
    grp.add(lampPost);
    const lampArm = tubeObj([[4.95, 4.1, 4.0], [4.95, 4.35, 4.55], [4.95, 4.2, 4.85]], 0.025, 10, 8, MAT.metalBlack);
    grp.add(lampArm);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), MAT.emissiveWarm);
    bulb.position.set(4.95, 4.08, 4.85);
    grp.add(bulb);

    // Hotspot anchors
    outsideHotspots.push({
      pos: new THREE.Vector3(1.15, 2.1, 1.6),
      label: "Enter Building →",
      action: () => enterHallwayWithFlythrough()
    });
    if (branch.hasGym) {
      outsideHotspots.push({
        pos: new THREE.Vector3(-2.3, 2.1, 0.6),
        label: "🏋️ Peek Private Gym",
        action: () => {
          state.floor = 1;
          enterRoomStage("GYM");
        }
      });
    }
  }

  // =========================================================================
  // STAGE 2: INSIDE HALLWAY (Walkthrough)
  // =========================================================================
  function buildHallwayStage() {
    const grp = stageGroups.hallway;
    grp.clear();
    hallwayDoorMeshes = [];
    hallwayDoorPivots = [];
    hallwayWalkableMeshes = [];
    hallwayStairHotspot = null;

    const rooms = getFloorRooms();
    const hallW = 2.6;
    const hallL = 10.6;
    const hallH = 3.05;
    const is2F = state.floor === 2;

    // Tiled corridor floor (raycastable for tap-to-walk!)
    hallwayFloorMesh = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallL), MAT.tileCream);
    hallwayFloorMesh.rotation.x = -Math.PI / 2;
    hallwayFloorMesh.receiveShadow = true;
    grp.add(hallwayFloorMesh);
    hallwayWalkableMeshes.push(hallwayFloorMesh);

    // Soft peach runner carpet down center
    const runner = new THREE.Mesh(new THREE.PlaneGeometry(0.95, hallL - 1.6), new THREE.MeshStandardMaterial({ map: TEX.rug, roughness: 0.92 }));
    runner.rotation.x = -Math.PI / 2;
    runner.position.set(0, 0.008, 0.2);
    runner.receiveShadow = true;
    grp.add(runner);

    // Side walls + baseboards + wainscoting
    [-hallW / 2, hallW / 2].forEach((wx) => {
      const wall = box(0.14, hallH, hallL, MAT.stucco, false, true);
      wall.position.set(wx + (wx < 0 ? -0.07 : 0.07), hallH / 2, 0);
      grp.add(wall);
      const wainscot = box(0.03, 0.92, hallL, MAT.peachTrim, false, true);
      wainscot.position.set(wx + (wx < 0 ? 0.015 : -0.015), 0.46, 0);
      grp.add(wainscot);
      const baseboard = box(0.04, 0.12, hallL, MAT.walnut, false, true);
      baseboard.position.set(wx + (wx < 0 ? 0.02 : -0.02), 0.06, 0);
      grp.add(baseboard);
    });

    // Corridor ceiling & warm recessed LED downlights
    const ceil = box(hallW + 0.3, 0.15, hallL, new THREE.MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.9 }), false, false);
    ceil.position.set(0, hallH + 0.075, 0);
    grp.add(ceil);
    [-3.6, -1.2, 1.2, 3.6].forEach((lz) => {
      const ring = cyl(0.14, 0.14, 0.03, 18, MAT.emissiveWarm);
      ring.position.set(0, hallH - 0.01, lz);
      grp.add(ring);
      const pl = new THREE.PointLight(0xffdfb5, 0.45, 7.5);
      pl.position.set(0, hallH - 0.28, lz);
      grp.add(pl);
    });

    // Floor indicator sign on wall near stairs
    const floorBanner = box(0.03, 0.24, 0.72, new THREE.MeshBasicMaterial({ map: makeSignTexture(is2F ? "LEVEL 2F" : "LEVEL 1F", "#352822", "#f6c19f", 256, 86) }));
    floorBanner.position.set(hallW / 2 - 0.025, 2.15, -4.45);
    floorBanner.rotation.y = -Math.PI;
    grp.add(floorBanner);

    // Water dispenser & indoor plant tucked cleanly along sides (leaving stairwell wide open!)
    const disp = buildWaterDispenser();
    disp.position.set(-0.98, 0, -4.05);
    grp.add(disp);
    addContactShadow(grp, 0.65, 0.65, -0.98, -4.05, 0.009, 0.32);

    const hPlant = buildPottedPlant(0.85);
    hPlant.position.set(0.98, 0, -4.05);
    grp.add(hPlant);
    addContactShadow(grp, 0.6, 0.6, 0.98, -4.05, 0.009, 0.30);

    // Front entry wall behind camera
    const frontWall = box(hallW + 0.3, hallH, 0.16, MAT.stucco, false, true);
    frontWall.position.set(0, hallH / 2, hallL / 2 + 0.08);
    grp.add(frontWall);
    const exitDoor = doorSlab(1.06, 2.2, 0.08, false, true);
    exitDoor.position.set(0, 1.1, hallL / 2 - 0.02);
    grp.add(exitDoor);
    const shoeRack = beveledBox(0.75, 0.52, 0.3, 0.03, 0.01, MAT.walnut);
    shoeRack.position.set(-0.85, 0.26, hallL / 2 - 0.4);
    grp.add(shoeRack);
    addContactShadow(grp, 0.9, 0.46, -0.85, hallL / 2 - 0.4, 0.009, 0.3);

    // Decorative framed artwork
    const art1 = buildFrameArt(TEX.artBotanical, 0.52, 0.66);
    art1.position.set(hallW / 2 - 0.03, 1.62, -2.5);
    art1.rotation.y = -Math.PI / 2;
    grp.add(art1);

    // =======================================================================
    // WALKABLE 2-STORY U-TURN STAIRCASE BAY (z = -5.0 to -8.4)
    // Lower flight (left x < 0): 1F -> mid-landing
    // Upper flight (right x > 0): mid-landing -> 2F
    // On 2F, entire shaft shifts down by -hallH so 2F corridor aligns with y = 0.
    // =======================================================================
    const stairBay = new THREE.Group();
    stairBay.position.y = is2F ? -hallH : 0;
    const stairD = 3.45;
    const totalShaftH = hallH * 2 + 0.4;

    // Arch header trim separating corridor from stairwell opening
    const archTrimL = box(0.12, hallH, 0.16, MAT.walnut);
    archTrimL.position.set(-hallW / 2 + 0.05, hallH / 2, -5.0);
    grp.add(archTrimL);
    const archTrimR = box(0.12, hallH, 0.16, MAT.walnut);
    archTrimR.position.set(hallW / 2 - 0.05, hallH / 2, -5.0);
    grp.add(archTrimR);

    // Shaft enclosing walls & ceiling
    [-hallW / 2, hallW / 2].forEach((wx) => {
      const sw = box(0.14, totalShaftH, stairD, MAT.stucco, false, true);
      sw.position.set(wx + (wx < 0 ? -0.07 : 0.07), totalShaftH / 2, -5.0 - stairD / 2);
      stairBay.add(sw);
    });
    const backWall = box(hallW + 0.3, totalShaftH, 0.16, MAT.stucco, false, true);
    backWall.position.set(0, totalShaftH / 2, -5.0 - stairD - 0.08);
    stairBay.add(backWall);

    // Stairwell bright ceiling + downlight
    const stairCeil = box(hallW + 0.3, 0.15, stairD + 0.3, new THREE.MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.9 }), false, false);
    stairCeil.position.set(0, totalShaftH, -5.0 - stairD / 2);
    stairBay.add(stairCeil);
    const stairLight = new THREE.PointLight(0xffe6c7, 0.55, 8.5);
    stairLight.position.set(0, hallH * 1.45, -7.2);
    stairBay.add(stairLight);

    // Tall sunny landing window pouring golden daylight onto both flights
    const sWin = box(1.56, 2.5, 0.05, new THREE.MeshBasicMaterial({ color: 0xfff3de }));
    sWin.position.set(0, 3.05, -8.4);
    stairBay.add(sWin);
    const sFrame = box(1.68, 2.62, 0.06, MAT.oak);
    sFrame.position.set(0, 3.05, -8.43);
    stairBay.add(sFrame);
    [-0.84, 0.84].forEach((cx) => {
      const cur = beveledBox(0.22, 2.6, 0.05, 0.03, 0.01, MAT.sheer);
      cur.position.set(cx, 3.0, -8.32);
      stairBay.add(cur);
    });
    // Mid-landing directional plaque
    const landingSign = box(0.68, 0.18, 0.03, new THREE.MeshBasicMaterial({ map: makeSignTexture("2F ↑  ·  ↓ 1F", "#352822", "#f6c19f", 256, 68) }));
    landingSign.position.set(0, 1.56 + 1.0, -8.38);
    stairBay.add(landingSign);

    const steps = 10;
    const flightLen = 2.25;
    const rise = (hallH / 2) / steps;
    const run = flightLen / steps;
    const laneW = 1.16;

    // Lower flight (LEFT lane: x = -0.66), climbs from z = -4.95 (y=0) to z = -7.20 (y=1.525)
    for (let i = 0; i < steps; i++) {
      const hStep = (i + 1) * rise;
      const zStep = -4.95 - (i + 0.5) * run;
      const riser = box(laneW, hStep, run + 0.01, MAT.stucco, true, true);
      riser.position.set(-0.66, hStep / 2, zStep);
      stairBay.add(riser);
      const tread = beveledBox(laneW + 0.02, 0.04, run + 0.05, 0.008, 0.005, MAT.oak);
      tread.position.set(-0.66, hStep - 0.015, zStep + 0.01);
      stairBay.add(tread);
      hallwayWalkableMeshes.push(tread);
    }

    // Mid-landing platform at y = 1.525 (z = -7.20 to -8.45)
    const landing = box(hallW, 0.16, 1.28, MAT.tileCream, true, true);
    landing.position.set(0, hallH / 2 - 0.08, -7.82);
    stairBay.add(landing);
    hallwayWalkableMeshes.push(landing);
    const landEdge = box(hallW, 0.05, 0.06, MAT.oak);
    landEdge.position.set(0, hallH / 2, -7.2);
    stairBay.add(landEdge);

    // Upper flight (RIGHT lane: x = +0.66), climbs from z = -7.20 (y=1.525) back to z = -4.95 (y=3.05)
    for (let i = 0; i < steps; i++) {
      const yTop = hallH / 2 + (i + 1) * rise;
      const zStep = -7.20 + (i + 0.5) * run;
      const tread = beveledBox(laneW + 0.02, 0.045, run + 0.05, 0.008, 0.005, MAT.oak);
      tread.position.set(0.66, yTop - 0.018, zStep);
      stairBay.add(tread);
      hallwayWalkableMeshes.push(tread);
      const riserBlock = box(laneW, rise + 0.04, 0.04, MAT.stucco, true, true);
      riserBlock.position.set(0.66, yTop - rise / 2, zStep - run / 2);
      stairBay.add(riserBlock);
    }

    // Upper flight side steel stringer + dark safety divider rail down x = 0
    const lowRail = tubeObj([[0, 0.92, -5.0], [0, hallH / 2 + 0.92, -7.2]], 0.028, 12, 8, MAT.walnut);
    stairBay.add(lowRail);
    const upRail = tubeObj([[0, hallH / 2 + 0.92, -7.2], [0, hallH + 0.92, -5.0]], 0.028, 12, 8, MAT.walnut);
    stairBay.add(upRail);
    for (let p = 0; p <= 4; p++) {
      const f = p / 4;
      const postL = cyl(0.018, 0.018, 0.94, 8, MAT.metalBlack);
      postL.position.set(0, f * (hallH / 2) + 0.47, -5.0 - f * flightLen);
      stairBay.add(postL);
      const postU = cyl(0.018, 0.018, 0.94, 8, MAT.metalBlack);
      postU.position.set(0, hallH / 2 + f * (hallH / 2) + 0.47, -7.2 + f * flightLen);
      stairBay.add(postU);
    }

    // Guard balustrade on 2F left side (prevents stepping off drop-off into lower flight)
    if (is2F) {
      const glassGuard = box(1.22, 0.98, 0.03, MAT.glass);
      glassGuard.position.set(-0.64, 0.5, -5.02);
      grp.add(glassGuard);
      const railTop = box(1.26, 0.05, 0.07, MAT.walnut);
      railTop.position.set(-0.64, 1.0, -5.02);
      grp.add(railTop);
      // 2F floor strip cap hiding gap
      const cap = box(hallW, 0.08, 0.25, MAT.oak);
      cap.position.set(0.66, -0.04, -5.02);
      grp.add(cap);
    } else {
      // On 1F, subtle ceiling fascia edge closing gap above stairwell entry on right lane
      const lowBarrier = box(1.18, 0.14, 0.14, MAT.walnut);
      lowBarrier.position.set(0.64, hallH - 0.07, -5.0);
      grp.add(lowBarrier);
      // Small safety rope / post under upper flight underside
      const underPanel = box(1.16, 1.48, 0.05, MAT.peachTrim);
      underPanel.position.set(0.66, 0.74, -5.0);
      grp.add(underPanel);
      const underSign = box(0.72, 0.20, 0.03, new THREE.MeshBasicMaterial({ map: makeSignTexture("STAIRS ↑ 2F", "#352822", "#f6c19f", 256, 70) }));
      underSign.position.set(-0.66, 2.02, -4.96);
      grp.add(underSign);
    }

    grp.add(stairBay);

    // Clickable floating stair shortcut pin (walk up step-by-step OR tap pin!)
    hallwayStairHotspot = {
      pos: new THREE.Vector3(is2F ? 0.66 : -0.66, 1.45, -5.05),
      label: is2F ? "↓ Stairs to 1F" : "↑ Stairs to 2F",
      targetFloor: is2F ? 1 : 2
    };

    // Room doors along both sides (swing INWARD into each room!)
    rooms.forEach((room) => {
      const isLeft = room.side === "left";
      const zPos = room.slot === 0 ? 1.85 : -1.85;
      const xWall = isLeft ? -hallW / 2 : hallW / 2;
      const facing = isLeft ? 1 : -1;

      // Dark warm recessed room interior threshold behind door leaf
      const recess = box(0.03, 2.18, 0.96, new THREE.MeshBasicMaterial({ color: 0x4b3528 }));
      recess.position.set(xWall + facing * 0.005, 1.09, zPos);
      grp.add(recess);
      const thresholdGlow = box(0.04, 0.14, 0.88, MAT.emissiveWarm);
      thresholdGlow.position.set(xWall + facing * 0.015, 2.02, zPos);
      grp.add(thresholdGlow);

      // Door outer frame + transom glass
      const dfTop = box(0.14, 0.34, 1.08, MAT.walnut);
      dfTop.position.set(xWall + facing * 0.02, 2.24, zPos);
      grp.add(dfTop);
      [-0.51, 0.51].forEach((dz) => {
        const jamb = box(0.14, 2.16, 0.08, MAT.walnut);
        jamb.position.set(xWall + facing * 0.02, 1.08, zPos + dz);
        grp.add(jamb);
      });
      const transom = box(0.06, 0.22, 0.94, MAT.emissiveWarm);
      transom.position.set(xWall + facing * 0.06, 2.24, zPos);
      grp.add(transom);

      // Pivoting wooden door leaf (rotates INWARD in swingAndEnterRoom)
      const pivot = new THREE.Group();
      pivot.position.set(xWall + facing * 0.055, 0.01, zPos - 0.46);
      const leaf = doorSlab(0.065, 2.08, 0.92, room.preset === "gym");
      leaf.position.set(0, 1.04, 0.46);
      leaf.userData.doorRoomId = room.id;
      pivot.add(leaf);

      const mat = box(0.42, 0.015, 0.7, new THREE.MeshStandardMaterial({ color: 0x8a5a3c, roughness: 1 }), false, true);
      mat.position.set(xWall + facing * 0.34, 0.012, zPos);
      const plate = box(0.02, 0.12, 0.08, new THREE.MeshStandardMaterial({ color: 0xfdf8f0, roughness: 0.3 }));
      plate.position.set(xWall + facing * 0.02, 1.2, zPos + 0.68);
      grp.add(mat, plate);

      // Lever handle
      const hdl = cyl(0.015, 0.015, 0.14, 10, MAT.brass);
      hdl.rotation.x = Math.PI / 2;
      hdl.position.set(facing * 0.06, 0.98, 0.8);
      pivot.add(hdl);

      grp.add(pivot);
      hallwayDoorMeshes.push(leaf);
      hallwayDoorPivots.push({ roomId: room.id, pivot, facing, anchor: new THREE.Vector3(xWall + facing * 0.25, 1.65, zPos), room });

      // Glowing room plaque next to door
      const pq = box(0.025, 0.18, 0.36, new THREE.MeshBasicMaterial({ map: makePlaqueTexture(room.code, room.status) }));
      pq.position.set(xWall + facing * 0.05, 1.56, zPos + 0.72);
      grp.add(pq);
    });
  }

  // =========================================================================
  // STAGE 3: ROOM 360° VIEW (Cutaway + Eye-Level + Sculpted Items!)
  // =========================================================================
  function buildRoomStage(room) {
    const grp = stageGroups.room;
    grp.clear();
    roomWallGroups = {};
    roomItemRegistry = [];
    roomInteractiveMeshes = [];
    roomColliders = [];
    function addCollider(cx, cz, hw, hd) {
      roomColliders.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd });
    }

    const W = room.width;
    const D = room.depth;
    const H = 2.85;
    const wallT = 0.12;
    const sillH = 0.18;

    // Ground shadow catcher outside room
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xefe0d2, roughness: 0.95 });
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), baseMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = -0.06;
    apron.receiveShadow = true;
    grp.add(apron);

    // Architectural slab under room
    const slab = beveledBox(W + wallT * 2 + 0.22, 0.08, D + wallT * 2 + 0.22, 0.04, 0.015, new THREE.MeshStandardMaterial({ color: 0xdcc7b4, roughness: 0.85 }));
    slab.position.y = -0.04;
    grp.add(slab);

    // Floor surface
    const floorMat = room.preset === "gym" ? MAT.gymRubber : room.preset === "exclusive" ? MAT.plankFloor : MAT.tileCream;
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.002;
    floor.receiveShadow = true;
    grp.add(floor);
    roomFloorMesh = floor;

    // Selection glow ring (hidden until an item is tapped)
    selectionRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 32),
      new THREE.MeshBasicMaterial({ color: 0xe2966a, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    selectionRing.rotation.x = -Math.PI / 2;
    selectionRing.position.y = 0.018;
    selectionRing.visible = false;
    grp.add(selectionRing);

    // Helper: create a wall group split into always-visible sill + cutaway upper panel
    function createSmartWall(key, width, x, z, rotY, normal) {
      const wg = new THREE.Group();
      wg.position.set(x, 0, z);
      wg.rotation.y = rotY;
      const sill = box(width + wallT, sillH, wallT, MAT.walnut, false, true);
      sill.position.y = sillH / 2;
      wg.add(sill);

      const upper = new THREE.Group();
      upper.position.y = sillH;
      const wallMesh = box(width + wallT, H - sillH, wallT, MAT.stucco, true, true);
      wallMesh.position.y = (H - sillH) / 2;
      upper.add(wallMesh);
      wg.add(upper);

      grp.add(wg);
      roomWallGroups[key] = { group: wg, upper, normal: new THREE.Vector3(...normal), curScale: 1 };
      return upper; // decorate interior wall attachments inside `upper` so they hide cleanly on cutaway!
    }

    const northUp = createSmartWall("north", W, 0, -D / 2 - wallT / 2, 0, [0, 0, -1]);
    const southUp = createSmartWall("south", W, 0, D / 2 + wallT / 2, Math.PI, [0, 0, 1]);
    const westUp = createSmartWall("west", D, -W / 2 - wallT / 2, 0, Math.PI / 2, [-1, 0, 0]);
    const eastUp = createSmartWall("east", D, W / 2 + wallT / 2, 0, -Math.PI / 2, [1, 0, 0]);

    // Ceiling (only shown in Eye-Level Inside mode!)
    const ceil = box(W + wallT * 2, 0.08, D + wallT * 2, new THREE.MeshStandardMaterial({ color: 0xfffaf5, roughness: 0.92 }), false, false);
    ceil.position.y = H + 0.04;
    ceil.visible = state.roomViewMode === "inside";
    grp.add(ceil);
    roomWallGroups._ceiling = ceil;

    // Warm interior ceiling light
    const roomLight = new THREE.PointLight(0xffe6c7, 0.72, 10);
    roomLight.position.set(0, H - 0.35, 0);
    grp.add(roomLight);

    // Room entry door mounted on South wall (centered in clear walkway)
    const entryDoor = doorSlab(0.82, 2.02, 0.05, false, true);
    entryDoor.position.set(room.preset === "exclusive" ? -0.18 : 0.0, 1.01 - sillH, wallT / 2 + 0.02);
    southUp.add(entryDoor);

    // Helper to register clickable, labeled furniture item
    function registerItem(def, obj, anchorLocal, focusOffset = [1.8, 1.3, 1.8]) {
      obj.userData.itemId = def.id;
      tagItem(obj, def.id);
      grp.add(obj);
      const anchor = new THREE.Vector3(...anchorLocal);
      const rec = {
        ...def,
        num: roomItemRegistry.length + 1,
        meshGroup: obj,
        anchor,
        focusOffset: new THREE.Vector3(...focusOffset)
      };
      roomItemRegistry.push(rec);
      obj.traverse((m) => { if (m.isMesh) roomInteractiveMeshes.push(m); });
      return rec;
    }

    // =======================================================================
    // PRESET A: STANDARD TIPE A ROOM (2.0×2.3 or 2.5×2.5)
    // =======================================================================
    if (room.preset === "standard") {
      // Woven rug
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(1.5, W * 0.6), Math.min(1.15, D * 0.48)), new THREE.MeshStandardMaterial({ map: TEX.rug, roughness: 0.94 }));
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(0.25, 0.01, 0.1);
      rug.receiveShadow = true;
      grp.add(rug);

      // Single sculpted bed tucked cleanly in NW corner
      const bedW = W < 2.2 ? 0.88 : 1.02;
      const bedL = Math.min(1.82, D * 0.78);
      const bed = buildBed(bedW, bedL, false);
      const bedX = -W / 2 + bedW / 2 + 0.08;
      const bedZ = -D / 2 + bedL / 2 + 0.08;
      bed.position.set(bedX, 0, bedZ);
      addCollider(bedX, bedZ, bedW / 2 + 0.04, bedL / 2 + 0.04);
      addContactShadow(grp, bedW + 0.35, bedL + 0.35, bedX, bedZ, 0.008, 0.32);
      registerItem({
        id: "bed", name: "Platform Bed & Bolster", category: "Sleeping",
        desc: "Minimalist oak platform bed with quilted foam mattress, breathable peach duvet, plump pillow, and Indonesian bolster (guling) for restful nightly sleep.",
        size: `${bedW.toFixed(2)} × ${bedL.toFixed(2)} m`, included: "Included"
      }, bed, [bedX, 0.85, bedZ], [1.65, 1.15, 1.65]);

      // Desk & ergonomic chair against East wall (zero overlap with bed even at 2.0×2.3m)
      const desk = buildDeskAndChair(false);
      const deskScale = W < 2.2 ? 0.82 : 0.92;
      desk.scale.setScalar(deskScale);
      const dX = W / 2 - 0.28 * deskScale - 0.06;
      const dZ = -D / 2 + 0.52;
      desk.position.set(dX, 0, dZ);
      desk.rotation.y = -Math.PI / 2;
      addCollider(dX, dZ, 0.38 * deskScale, 0.48 * deskScale);
      addContactShadow(grp, 0.72 * deskScale, 1.05 * deskScale, dX, dZ, 0.009, 0.25);
      registerItem({
        id: "desk", name: "Study Desk & Chair", category: "Workspace",
        desc: "Chamfered oak desk sized for a laptop and study materials, paired with a curved cushioned chair, gooseneck lamp, drawer, and books.",
        size: `${(0.96 * deskScale).toFixed(2)} × ${(0.54 * deskScale).toFixed(2)} m`, included: "Included"
      }, desk, [dX - 0.1, 1.0, dZ], [-1.55, 1.15, 1.35]);

      // Wardrobe cleanly against SE corner along East wall
      const ward = buildWardrobe(false, false);
      const wardScale = W < 2.2 ? 0.84 : 0.96;
      ward.scale.setScalar(wardScale);
      const wX = W / 2 - 0.26 * wardScale - 0.06;
      const wZ = D / 2 - 0.45 * wardScale - 0.08;
      ward.position.set(wX, 0, wZ);
      ward.rotation.y = -Math.PI / 2;
      addCollider(wX, wZ, 0.28 * wardScale, 0.46 * wardScale);
      addContactShadow(grp, 0.65 * wardScale, 1.02 * wardScale, wX, wZ, 0.009, 0.30);
      registerItem({
        id: "wardrobe", name: "2-Door Wardrobe", category: "Storage",
        desc: "Tall paneled oak closet with hanging rail and interior shelves to keep shirts, jackets, and everyday essentials neatly organized.",
        size: `${(0.88 * wardScale).toFixed(2)} × ${(0.52 * wardScale).toFixed(2)} m`, included: "Included"
      }, ward, [wX - 0.15, 1.4, wZ], [-1.65, 1.25, 0.35]);

      // Split AC or Wall Fan on north wall
      if (room.ac) {
        const ac = buildACUnit();
        ac.position.set(0, 2.28, -D / 2 + 0.12);
        registerItem({
          id: "ac", name: "Split Air Conditioner", category: "Climate",
          desc: "Low-noise split AC unit positioned high on the wall to circulate cool air evenly across the compact room during warm Jakarta days.",
          size: "0.5–0.75 PK", included: "Included"
        }, ac, [0, 2.35, -D / 2 + 0.18], [0.6, -0.1, 2.2]);
      } else {
        const fan = buildWallFan();
        fan.position.set(0, 2.08, -D / 2 + 0.1);
        registerItem({
          id: "fan", name: "Wall Oscillating Fan", category: "Climate",
          desc: "Space-saving wall-mounted oscillating fan providing steady airflow without taking up any floor space in compact units.",
          size: "16-inch Wall Fan", included: "Included"
        }, fan, [0, 2.15, -D / 2 + 0.2], [0.7, -0.1, 2.0]);
      }

      // Window with sheer curtains on west wall
      const winFrame = box(0.95, 1.12, 0.05, MAT.oak);
      winFrame.position.set(0, 1.42 - sillH, wallT / 2 + 0.01);
      westUp.add(winFrame);
      const winGlass = box(0.84, 1.0, 0.02, new THREE.MeshBasicMaterial({ color: 0xfff3e0 }));
      winGlass.position.set(0, 1.42 - sillH, wallT / 2 + 0.03);
      westUp.add(winGlass);
      [-0.44, 0.44].forEach((cx) => {
        const cur = beveledBox(0.2, 1.38, 0.04, 0.03, 0.01, MAT.sheer);
        cur.position.set(cx, 1.38 - sillH, wallT / 2 + 0.07);
        westUp.add(cur);
      });

      // Framed botanical artwork above bed
      const art = buildFrameArt(TEX.artBotanical, 0.48, 0.62);
      art.position.set(bedX, 1.56 - sillH, wallT / 2 + 0.02);
      northUp.add(art);

      // Nightstand / small bedside stool + table lamp
      const stool = new THREE.Group();
      const sTop = cyl(0.18, 0.18, 0.04, 18, MAT.oak); sTop.position.y = 0.44; stool.add(sTop);
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const sl = cyl(0.016, 0.013, 0.44, 10, MAT.walnut);
        sl.position.set(Math.cos(a) * 0.11, 0.22, Math.sin(a) * 0.11);
        stool.add(sl);
      }
      const lp = buildTableLamp();
      lp.scale.setScalar(0.75);
      lp.position.y = 0.46;
      stool.add(lp);
      const stX = Math.min(bedX + bedW / 2 + 0.21, dX - 0.38);
      const stZ = -D / 2 + 0.24;
      stool.scale.setScalar(0.84);
      stool.position.set(stX, 0, stZ);
      addCollider(stX, stZ, 0.20, 0.20);
      registerItem({
        id: "lamp", name: "Bedside Stool & Lamp", category: "Lighting",
        desc: "Compact tripod nightstand with warm ceramic bedside lamp — ideal for evening reading, charging your phone, or keeping glasses handy.",
        size: "Ø 30 × 37 cm", included: "Included"
      }, stool, [stX, 0.68, stZ], [1.2, 0.85, 1.5]);

    // =======================================================================
    // PRESET B: EXCLUSIVE EN-SUITE (3.2×3.2 or 3.5×3.2)
    // =======================================================================
    } else if (room.preset === "exclusive") {
      // Cozy textured area rug
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 1.65), new THREE.MeshStandardMaterial({ map: TEX.rug, roughness: 0.93 }));
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(-0.32, 0.01, -0.2);
      rug.receiveShadow = true;
      grp.add(rug);

      // Queen platform bed with upholstered headboard & LED under-glow
      const bed = buildBed(1.38, 1.94, true);
      const bedX = -W / 2 + 0.8;
      const bedZ = -D / 2 + 1.05;
      bed.position.set(bedX, 0, bedZ);
      addCollider(bedX, bedZ, 0.78, 1.0);
      addContactShadow(grp, 1.85, 2.25, bedX, bedZ, 0.008, 0.34);
      registerItem({
        id: "bed", name: "Queen Upholstered Bed", category: "Sleeping",
        desc: "Spacious queen-size bed with peach tufted headboard, warm under-bed LED accent glow, dual plump pillows, bolster, and soft duvet.",
        size: "1.4 × 1.95 m Queen", included: "Included"
      }, bed, [bedX, 0.92, bedZ], [2.0, 1.25, 2.0]);

      // Walnut Nightstand + ceramic lamp (clean gap beside bed)
      const ns = new THREE.Group();
      const nb = beveledBox(0.38, 0.48, 0.36, 0.03, 0.012, MAT.walnut); nb.position.y = 0.24; ns.add(nb);
      const dr = beveledBox(0.32, 0.16, 0.02, 0.01, 0.004, MAT.oak); dr.position.set(0, 0.32, 0.19); ns.add(dr);
      const lamp = buildTableLamp(); lamp.position.set(0, 0.48, 0); ns.add(lamp);
      const nsX = bedX + 0.96;
      ns.position.set(nsX, 0, -D / 2 + 0.26);
      addCollider(nsX, -D / 2 + 0.26, 0.22, 0.22);
      registerItem({
        id: "nightstand", name: "Nightstand & Ceramic Lamp", category: "Lighting",
        desc: "Walnut bedside drawer cabinet topped with a warm diffused ceramic lamp for winding down before sleep.",
        size: "38 × 36 × 48 cm", included: "Included"
      }, ns, [nsX, 0.85, -D / 2 + 0.26], [1.4, 0.8, 1.6]);

      // Wide Workstation Desk + Swivel Chair (zero collision along North-East wall)
      const desk = buildDeskAndChair(true);
      const exDeskScale = W < 3.4 ? 0.82 : 0.94;
      desk.scale.setScalar(exDeskScale);
      const dX = W / 2 - 0.68 * exDeskScale - 0.08;
      const dZ = -D / 2 + 0.3 * exDeskScale + 0.08;
      desk.position.set(dX, 0, dZ);
      addCollider(dX, dZ, 0.66 * exDeskScale, 0.38 * exDeskScale);
      addContactShadow(grp, 1.45 * exDeskScale, 0.85 * exDeskScale, dX, dZ, 0.009, 0.26);
      registerItem({
        id: "desk", name: "Workstation Desk & Swivel Chair", category: "Workspace",
        desc: "Extra-wide remote-work desk with laptop space, gooseneck lamp, drawer storage, and a swivel ergonomic chair.",
        size: `${(1.32 * exDeskScale).toFixed(2)} × ${(0.54 * exDeskScale).toFixed(2)} m`, included: "Included"
      }, desk, [dX, 1.1, dZ + 0.08], [-1.5, 1.25, 1.9]);

      // Tall Wardrobe with Full-Length Mirror
      const ward = buildWardrobe(true, true);
      const wX = -W / 2 + 0.32;
      const wZ = D / 2 - 0.72;
      ward.position.set(wX, 0, wZ);
      ward.rotation.y = Math.PI / 2;
      addCollider(wX, wZ, 0.28, 0.58);
      addContactShadow(grp, 0.68, 1.32, wX, wZ, 0.009, 0.30);
      registerItem({
        id: "wardrobe", name: "Full-Height Mirrored Wardrobe", category: "Storage",
        desc: "Floor-to-ceiling twin-door wardrobe featuring an integrated full-length mirror to check outfits easily before stepping out.",
        size: "1.15 × 0.52 × 2.08 m", included: "Included"
      }, ward, [wX + 0.25, 1.55, wZ], [2.1, 1.25, 0.6]);

      // Smart TV mounted on wood-slat accent wall (East wall)
      const tvGroup = new THREE.Group();
      for (let i = -4; i <= 4; i++) {
        const sl = box(0.03, 1.5, 0.06, MAT.oak);
        sl.position.set(0, 0, i * 0.14);
        tvGroup.add(sl);
      }
      const tvBody = beveledBox(0.05, 0.68, 1.18, 0.02, 0.008, MAT.darkInk);
      tvBody.position.x = -0.04;
      tvGroup.add(tvBody);
      const tvScr = box(0.01, 0.61, 1.1, new THREE.MeshBasicMaterial({ map: TEX.tvScreen }));
      tvScr.position.x = -0.068;
      tvGroup.add(tvScr);
      tvGroup.position.set(W / 2 - 0.08, 1.56, -0.18);
      registerItem({
        id: "tv", name: "Smart TV & Slat Wall", category: "Entertainment",
        desc: "Wall-mounted Smart TV framed against warm vertical oak slats — ready for streaming, YouTube, and relaxing after work.",
        size: "43-inch Smart TV", included: "Included"
      }, tvGroup, [W / 2 - 0.2, 1.62, -0.18], [-2.0, 0.1, 0.9]);

      // Mini-Fridge tucked next to TV wall
      const fridge = new THREE.Group();
      const fb = beveledBox(0.46, 0.82, 0.46, 0.04, 0.015, MAT.ceramic);
      fb.position.y = 0.41; fridge.add(fb);
      const fH = cyl(0.012, 0.012, 0.24, 10, MAT.brass);
      fH.position.set(-0.24, 0.56, 0.16); fridge.add(fH);
      fridge.position.set(W / 2 - 0.32, 0, -0.02);
      addCollider(W / 2 - 0.32, -0.02, 0.26, 0.26);
      registerItem({
        id: "fridge", name: "Mini-Fridge", category: "Appliance",
        desc: "Personal low-wattage mini refrigerator for chilled water, meal-prep boxes, milk, and snacks right inside your suite.",
        size: "Approx. 90 L", included: "Included"
      }, fridge, [W / 2 - 0.32, 0.85, -0.02], [-1.8, 0.8, 1.3]);

      // Inverter AC on north wall
      const ac = buildACUnit();
      ac.position.set(-0.1, 2.32, -D / 2 + 0.12);
      registerItem({
        id: "ac", name: "Inverter Split AC", category: "Climate",
        desc: "Energy-efficient inverter air conditioner delivering quiet, steady cooling throughout your suite.",
        size: "1 PK Inverter", included: "Included"
      }, ac, [-0.1, 2.35, -D / 2 + 0.2], [0.5, -0.1, 2.5]);

      // En-Suite Glass-Partition Bathroom (SE corner)
      const bath = new THREE.Group();
      const bW = 1.15, bD = 1.15;
      const bFloor = new THREE.Mesh(new THREE.PlaneGeometry(bW, bD), MAT.tileBath);
      bFloor.rotation.x = -Math.PI / 2; bFloor.position.y = 0.015; bath.add(bFloor);
      // Glass partition walls
      const gFront = box(bW, 2.05, 0.03, MAT.glass); gFront.position.set(0, 1.02, -bD / 2); bath.add(gFront);
      const gSide = box(0.03, 2.05, bD, MAT.glass); gSide.position.set(-bW / 2, 1.02, 0); bath.add(gSide);
      const railT = box(bW, 0.04, 0.04, MAT.metalBlack); railT.position.set(0, 2.05, -bD / 2); bath.add(railT);
      // Sculpted ceramic toilet
      const tTank = beveledBox(0.36, 0.44, 0.18, 0.04, 0.012, MAT.ceramic); tTank.position.set(0.28, 0.62, -0.28); bath.add(tTank);
      const tBowl = latheObj([[0.12, 0], [0.16, 0.28], [0.19, 0.39], [0.02, 0.4]], 18, MAT.ceramic);
      tBowl.scale.set(0.88, 1, 1.18); tBowl.position.set(0.28, 0, -0.02); bath.add(tBowl);
      // Vanity sink & mirror
      const sinkCab = beveledBox(0.42, 0.72, 0.34, 0.03, 0.01, MAT.oak); sinkCab.position.set(-0.28, 0.36, -0.26); bath.add(sinkCab);
      const basin = latheObj([[0.09, 0], [0.16, 0.08], [0.16, 0.11], [0.13, 0.11], [0.13, 0.04]], 18, MAT.ceramic);
      basin.position.set(-0.28, 0.72, -0.24); bath.add(basin);
      const faucet = tubeObj([[-0.28, 0.76, -0.37], [-0.28, 0.94, -0.37], [-0.28, 0.94, -0.25]], 0.012, 10, 8, MAT.chrome);
      bath.add(faucet);
      // Shower pipe & rain head
      const sPipe = tubeObj([[0.46, 0.95, 0.42], [0.46, 2.02, 0.42], [0.22, 2.02, 0.42]], 0.014, 12, 8, MAT.chrome);
      bath.add(sPipe);
      const sHead = cyl(0.11, 0.11, 0.024, 18, MAT.chrome); sHead.position.set(0.22, 1.98, 0.42); bath.add(sHead);
      bath.position.set(W / 2 - bW / 2 - 0.04, 0, D / 2 - bD / 2 - 0.04);
      addCollider(W / 2 - bW / 2 - 0.04, D / 2 - bD / 2 - 0.04, bW / 2 + 0.03, bD / 2 + 0.03);
      registerItem({
        id: "bath", name: "Private En-Suite Bathroom", category: "Bathroom",
        desc: "Glass-partitioned private bathroom fitted with a seated ceramic toilet, vanity sink with chrome faucet, and overhead rain shower.",
        size: "1.15 × 1.15 m", included: "En-Suite"
      }, bath, [W / 2 - 0.58, 1.15, D / 2 - 0.58], [-1.95, 1.25, -1.6]);

      // Indoor plant by balcony edge
      const plant = buildPottedPlant(0.95);
      plant.position.set(-W / 2 + 0.36, 0, D / 2 - 1.62);
      grp.add(plant);

      // Framed botanical artwork above bed
      const art = buildFrameArt(TEX.artBotanical, 0.62, 0.78);
      art.position.set(bedX, 1.64 - sillH, wallT / 2 + 0.02);
      northUp.add(art);

    // =======================================================================
    // PRESET C: PRIVATE FITNESS STUDIO / GYM (4.8 × 4.2 m on Branch 2 1F)
    // =======================================================================
    } else if (room.preset === "gym") {
      // Panoramic mirror on West wall
      const mir = box(2.8, 1.85, 0.025, MAT.mirror);
      mir.position.set(0, 1.18 - sillH, wallT / 2 + 0.02);
      westUp.add(mir);

      // Motivational poster on North wall
      const poster = buildFrameArt(TEX.gymPoster, 0.85, 1.05);
      poster.position.set(0.3, 1.56 - sillH, wallT / 2 + 0.02);
      northUp.add(poster);

      // Squat / Power Rack
      const rack = buildSquatRack();
      rack.position.set(-W / 2 + 0.95, 0, -D / 2 + 0.88);
      addCollider(-W / 2 + 0.95, -D / 2 + 0.88, 0.72, 0.72);
      addContactShadow(grp, 1.8, 1.7, -W / 2 + 0.95, -D / 2 + 0.88, 0.009, 0.36);
      registerItem({
        id: "rack", name: "Power / Squat Rack", category: "Strength",
        desc: "Heavy-duty steel squat rack with Olympic barbell, bumper weight plates, peach safety spotter arms, and overhead pull-up bar.",
        size: "1.22 × 1.05 × 2.15 m", included: "Shared Gym"
      }, rack, [-W / 2 + 0.95, 1.65, -D / 2 + 0.88], [2.4, 1.0, 2.6]);

      // Adjustable Weight Bench
      const bench = buildWeightBench();
      bench.position.set(-0.35, 0, -0.55);
      bench.rotation.y = 0.25;
      addCollider(-0.35, -0.55, 0.30, 0.62);
      addContactShadow(grp, 0.7, 1.35, -0.35, -0.55, 0.009, 0.32);
      registerItem({
        id: "bench", name: "Adjustable Weight Bench", category: "Strength",
        desc: "Padded incline/flat weight bench designed for dumbbell presses, rows, shoulder workouts, and core exercises.",
        size: "1.1 × 0.46 m", included: "Shared Gym"
      }, bench, [-0.35, 0.78, -0.55], [1.9, 1.1, 2.0]);

      // Sculpted Treadmill
      const tread = buildTreadmill();
      tread.position.set(-W / 2 + 0.95, 0, D / 2 - 1.12);
      tread.rotation.y = Math.PI / 2;
      addCollider(-W / 2 + 0.95, D / 2 - 1.12, 0.44, 0.86);
      addContactShadow(grp, 1.05, 1.95, -W / 2 + 0.95, D / 2 - 1.12, 0.009, 0.36);
      registerItem({
        id: "treadmill", name: "Motorized Treadmill", category: "Cardio",
        desc: "Inclined cardio running deck with digital speed/heart-rate console and curved safety handrails for daily jogging.",
        size: "1.65 × 0.76 m", included: "Shared Gym"
      }, tread, [-W / 2 + 0.95, 1.15, D / 2 - 1.12], [2.2, 1.15, -1.9]);

      // 2-Tier Dumbbell Rack
      const dbRack = buildDumbbellRack();
      dbRack.position.set(W / 2 - 0.52, 0, -0.35);
      dbRack.rotation.y = -Math.PI / 2;
      addCollider(W / 2 - 0.52, -0.35, 0.34, 0.76);
      addContactShadow(grp, 0.75, 1.7, W / 2 - 0.52, -0.35, 0.009, 0.34);
      registerItem({
        id: "dumbbells", name: "2-Tier Dumbbell Rack", category: "Free Weights",
        desc: "Organized rack stocked with pairs of light-to-heavy hex dumbbells for arms, chest, back, and full-body conditioning.",
        size: "1.22 × 0.42 × 0.72 m", included: "Shared Gym"
      }, dbRack, [W / 2 - 0.52, 0.92, -0.35], [-2.2, 1.05, 1.5]);

      // Kettlebells + Stability Ball + Yoga Mat
      const matZone = new THREE.Group();
      const yMat = beveledBox(1.55, 0.025, 0.62, 0.04, 0.008, MAT.peachFabric);
      yMat.position.set(0, 0.014, 0); matZone.add(yMat);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 18), MAT.sageFabric);
      ball.position.set(0.95, 0.28, 0.1); ball.castShadow = true; matZone.add(ball);
      const kb1 = buildKettlebell(0.1, 0xa8552d); kb1.position.set(-0.62, 0, 0.52); matZone.add(kb1);
      const kb2 = buildKettlebell(0.08, 0x352822); kb2.position.set(-0.34, 0, 0.55); matZone.add(kb2);
      matZone.position.set(0.62, 0, D / 2 - 0.85);
      registerItem({
        id: "mat", name: "Stretching Mat & Kettlebells", category: "Mobility",
        desc: "Cushioned peach yoga mat paired with kettlebells and a stability exercise ball for warm-ups, abs, and mobility recovery.",
        size: "1.55 × 0.62 m Mat", included: "Shared Gym"
      }, matZone, [0.62, 0.55, D / 2 - 0.85], [-1.7, 1.25, -2.0]);

      // Hydration station
      const hyd = buildWaterDispenser();
      hyd.position.set(W / 2 - 0.48, 0, -D / 2 + 0.48);
      addCollider(W / 2 - 0.48, -D / 2 + 0.48, 0.28, 0.28);
      addContactShadow(grp, 0.72, 0.72, W / 2 - 0.48, -D / 2 + 0.48, 0.009, 0.32);
      registerItem({
        id: "hydration", name: "Hydration Water Station", category: "Amenity",
        desc: "Dedicated drinking water dispenser inside the fitness studio so residents can refill bottles mid-session.",
        size: "19L Dispenser", included: "Shared Gym"
      }, hyd, [W / 2 - 0.48, 1.15, -D / 2 + 0.48], [-1.8, 0.85, 1.9]);

      // Studio AC
      const ac = buildACUnit();
      ac.position.set(0.3, 2.34, -D / 2 + 0.12);
      registerItem({
        id: "ac", name: "Studio Split AC", category: "Climate",
        desc: "High-capacity air conditioner keeping the Private Fitness Studio cool and fresh during strength and cardio sessions.",
        size: "1.5 PK Split AC", included: "Shared Gym"
      }, ac, [0.3, 2.35, -D / 2 + 0.2], [0.4, -0.1, 2.8]);
    }
  }

  // =========================================================================
  // CAMERA RIG, CONTROLS & SMOOTH TWEENS
  // =========================================================================
  const orbit = {
    target: new THREE.Vector3(0, 2.2, 0),
    theta: 0.42, // horizontal angle
    phi: 1.22,   // vertical angle from +Y
    radius: 13.5,
    minR: 1.4,
    maxR: 26
  };

  const walk = {
    pos: new THREE.Vector3(0, 1.56, 4.15),
    yaw: 0,      // 0 looks toward -Z
    pitch: -0.02,
    stairLane: null, // null | "lower" | "landing" | "upper"
    targetMove: null // Vector3 for tap-to-walk
  };

  const roomInsideLook = {
    yaw: 0.25,
    pitch: -0.12
  };

  const roomWalk = {
    pos: new THREE.Vector3(0.15, 1.52, 0.8),
    targetMove: null
  };

  function getRoomSpawnPos(room) {
    if (!room) return new THREE.Vector3(0, 1.52, 0.5);
    if (room.preset === "gym") return new THREE.Vector3(0.25, 1.52, room.depth / 2 - 0.95);
    if (room.preset === "exclusive") return new THREE.Vector3(-0.08, 1.52, room.depth / 2 - 0.65);
    return new THREE.Vector3(room.width < 2.2 ? 0.14 : 0.20, 1.52, room.depth / 2 - 0.28);
  }

  function resolveRoomCollision(pos, room, r = null) {
    const rad = r !== null ? r : 0.1;
    const hw = room.width / 2 - rad - 0.04;
    const hd = room.depth / 2 - rad - 0.04;
    pos.x = Math.max(-hw, Math.min(hw, pos.x));
    pos.z = Math.max(-hd, Math.min(hd, pos.z));
    for (let i = 0; i < roomColliders.length; i++) {
      const c = roomColliders[i];
      const nearX = Math.max(c.minX, Math.min(pos.x, c.maxX));
      const nearZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
      const dx = pos.x - nearX;
      const dz = pos.z - nearZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < rad * rad) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          pos.x += (dx / dist) * (rad - dist);
          pos.z += (dz / dist) * (rad - dist);
        } else {
          // Inside AABB fallback: push out nearest edge
          const dL = Math.abs(pos.x - c.minX);
          const dR = Math.abs(c.maxX - pos.x);
          const dT = Math.abs(pos.z - c.minZ);
          const dB = Math.abs(c.maxZ - pos.z);
          const m = Math.min(dL, dR, dT, dB);
          if (m === dL) pos.x = c.minX - rad;
          else if (m === dR) pos.x = c.maxX + rad;
          else if (m === dT) pos.z = c.minZ - rad;
          else pos.z = c.maxZ + rad;
        }
      }
    }
    pos.x = Math.max(-hw, Math.min(hw, pos.x));
    pos.z = Math.max(-hd, Math.min(hd, pos.z));
  }

  function switchFloorViaStairs(targetFloor) {
    if (state.busyTransition) return;
    state.busyTransition = true;
    state.floor = targetFloor;
    buildHallwayStage();
    walk.stairLane = null; walk.climb = null;
    walk.targetMove = null;
    walk.pos.set(targetFloor === 2 ? 0.62 : -0.62, 1.56, -4.15);
    walk.yaw = Math.PI; // face down the new hallway toward +Z
    walk.pitch = -0.02;
    applyWalkCamera(walk.pos, walk.yaw, walk.pitch);
    syncUI();
    showToast(targetFloor === 2 ? "Walked up to Level 2F ↑" : "Walked down to Level 1F ↓");
    setTimeout(() => { state.busyTransition = false; }, 220);
  }

  function clamp01(v) { return Math.max(0, Math.min(1, v)); }

  function updateHallwayWalkAndStairs() {
    walk.pos.x = Math.max(-0.88, Math.min(0.88, walk.pos.x));
    walk.pos.z = Math.min(4.35, walk.pos.z);
    walk.pos.y = 1.56;
    if (walk.pos.z <= -4.7) {
      walk.pos.z = -4.7;
      startStairClimb();
    }
  }

  // Guided U-turn climb: one forward press (or the stair pin) does the whole flight
  function startStairClimb() {
    if (walk.climb) return;
    const up = [[-.65,1.56,-4.95],[-.65,3.085,-7.2],[-.65,3.085,-7.8],[.65,3.085,-7.8],[.65,3.085,-7.2],[.65,4.17,-5.6]];
    const down = [[.65,1.56,-4.95],[.65,.035,-7.2],[.65,.035,-7.8],[-.65,.035,-7.8],[-.65,.035,-7.2],[-.65,-1.05,-5.6]];
    const target = state.floor === 2 ? 1 : 2;
    walk.targetMove = null;
    walk.climb = { target, i: 0, pts: (target === 2 ? up : down).map((p) => new THREE.Vector3(...p)) };
  }

  function updateStairClimb(dt) {
    const c = walk.climb;
    const goal = c.pts[c.i];
    const d = goal.clone().sub(walk.pos);
    const len = d.length();
    const step = 1.8 * dt;
    if (Math.hypot(d.x, d.z) > 0.05) {
      const turn = Math.atan2(-d.x, -d.z) - walk.yaw;
      walk.yaw += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 6);
    }
    walk.pitch += ((d.y / (len || 1)) * 0.5 - walk.pitch) * Math.min(1, dt * 5);
    if (len > step) {
      walk.pos.addScaledVector(d, step / len);
    } else {
      walk.pos.copy(goal);
      if (++c.i === c.pts.length) {
        walk.climb = null;
        if (!c.target) return;
        switchFloorViaStairs(c.target);
        if (state.floor !== c.target) return;
        const exit = walk.pos.clone();
        walk.pos.set(goal.x, goal.y + (c.target === 2 ? -3.05 : 3.05), goal.z);
        camera.position.copy(walk.pos);
        walk.climb = { target: null, i: 0, pts: [exit] };
      }
    }
  }

  let camTween = null;
  let autoLook = false;

  let camKey = "", camTime = 0;
  function applyMood() {
    const m = MOODS[mood];
    const base = state.stage === "outside" ? [1.32, 0.86] : state.stage === "hallway" ? [0.42, 0.76] : [0.98, 0.96];
    sunLight.intensity = base[0] * m.sun;
    hemiLight.intensity = base[1] * m.hemi;
    sunLight.color.set(m.color);
    renderer.toneMappingExposure = m.exp;
    if (state.stage === "outside") {
      scene.background.set(m.sky);
      scene.fog.color.set(m.sky);
    }
    lamps.forEach((l) => { l.intensity = m.lamp; });
  }

  function damping() {
    const key = [state.stage, state.floor, state.roomId, state.roomViewMode].join();
    const now = performance.now();
    const k = key !== camKey ? 1 : 1 - Math.exp(-Math.min(50, now - camTime) * 0.011);
    camKey = key;
    camTime = now;
    return k;
  }

  function applyOrbitCamera() {
    const sinP = Math.sin(orbit.phi);
    camera.position.lerp(new THREE.Vector3(
      orbit.target.x + orbit.radius * sinP * Math.sin(orbit.theta),
      orbit.target.y + orbit.radius * Math.cos(orbit.phi),
      orbit.target.z + orbit.radius * sinP * Math.cos(orbit.theta)
    ), damping());
    camera.lookAt(orbit.target);
  }

  function applyWalkCamera(pos, yaw, pitch) {
    const k = damping();
    camera.position.lerp(pos, k);
    camera.quaternion.slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ")), k);
  }

  function tweenCamera(toPos, toTarget, duration = 0.9, onDone = null) {
    const fromPos = camera.position.clone();
    const curDir = new THREE.Vector3();
    camera.getWorldDirection(curDir);
    const fromTarget = camera.position.clone().add(curDir.multiplyScalar(4));
    camTween = { fromPos, toPos: toPos.clone(), fromTarget, toTarget: toTarget.clone(), elapsed: 0, duration, onDone };
  }

  function setStageVisibility(stage) {
    stageGroups.outside.visible = stage === "outside";
    stageGroups.hallway.visible = stage === "hallway";
    stageGroups.room.visible = stage === "room";

    if (stage === "outside") {
      scene.background = new THREE.Color(0xf7dfc9);
      scene.fog = new THREE.Fog(0xf7dfc9, 26, 68);
      if (skyMesh) skyMesh.visible = true;
      sunLight.intensity = 1.32;
      hemiLight.intensity = 0.86;
      rimLight.intensity = 0.34;
    } else if (stage === "hallway") {
      scene.background = new THREE.Color(0xf2e4d7);
      scene.fog = new THREE.Fog(0xf2e4d7, 10, 24);
      if (skyMesh) skyMesh.visible = false;
      sunLight.intensity = 0.42;
      hemiLight.intensity = 0.76;
      rimLight.intensity = 0.24;
    } else {
      scene.background = new THREE.Color(0xf5e8dc);
      scene.fog = new THREE.Fog(0xf5e8dc, 14, 34);
      if (skyMesh) skyMesh.visible = false;
      sunLight.intensity = 0.98;
      hemiLight.intensity = 0.96;
      rimLight.intensity = 0.28;
    }
  }

  // =========================================================================
  // STAGE TRANSITIONS
  // =========================================================================
  function enterOutsideStage() {
    state.stage = "outside";
    state.selectedItemId = null;
    camTween = null;
    buildOutsideStage();
    setStageVisibility("outside");
    orbit.target.set(0, 2.3, -1.0);
    orbit.theta = 0.36;
    orbit.phi = 1.24;
    orbit.radius = 12.6;
    orbit.minR = 6.2;
    orbit.maxR = 23;
    applyOrbitCamera();
    syncUI();
  }

  function enterHallwayWithFlythrough() {
    if (state.busyTransition) return;
    state.busyTransition = true;
    // Dramatic smooth swoop through the open front gate and open doorway!
    tweenCamera(new THREE.Vector3(1.12, 1.62, 0.25), new THREE.Vector3(1.15, 1.55, -2.5), 0.95, () => {
      state.busyTransition = false;
      enterHallwayStage();
    });
  }

  function enterHallwayStage() {
    state.stage = "hallway";
    state.selectedItemId = null;
    camTween = null;
    buildHallwayStage();
    setStageVisibility("hallway");
    walk.pos.set(0, 1.56, 4.15);
    walk.yaw = 0;
    walk.pitch = -0.02;
    walk.stairLane = null; walk.climb = null;
    walk.targetMove = null;
    applyWalkCamera(walk.pos, walk.yaw, walk.pitch);
    syncUI();
  }

  function enterRoomStage(roomId) {
    const room = getRoom(roomId);
    if (!room) return;
    state.floor = room.floor;
    state.roomId = room.id;
    state.stage = "room";
    state.selectedItemId = null;
    camTween = null;
    walk.climb = null;
    state.roomViewMode = "inside";
    buildRoomStage(room);
    if (roomWallGroups._ceiling) roomWallGroups._ceiling.visible = true;
    const W = room.width, D = room.depth;
    [[W, .02, 0, .01 - D / 2], [W, .02, 0, D / 2 - .01], [.02, D, .01 - W / 2, 0], [.02, D, W / 2 - .01, 0]].forEach(([w, d, x, z]) => {
      const skirt = box(w, 0.09, d, MAT.walnut, false, true);
      skirt.position.set(x, 0.045, z);
      stageGroups.room.add(skirt);
    });
    roomWalk.pos.copy(getRoomSpawnPos(room));
    resolveRoomCollision(roomWalk.pos, room);
    roomWalk.targetMove = null;
    setStageVisibility("room");
    applyRoomPresetCamera("corner", true);
    syncUI();
  }

  function applyRoomPresetCamera(angleKey, instant = false) {
    const room = getRoom();
    if (!room) return;
    if (state.roomViewMode === "inside" && angleKey === "corner") {
      roomWalk.pos.copy(getRoomSpawnPos(room));
      resolveRoomCollision(roomWalk.pos, room);
      roomWalk.targetMove = null;
      roomInsideLook.yaw = 0.25;
      roomInsideLook.pitch = -0.12;
      applyWalkCamera(roomWalk.pos, roomInsideLook.yaw, roomInsideLook.pitch);
      return;
    }

    const r = Math.max(room.width, room.depth);
    let toTheta = 0.68, toPhi = 1.02, toRadius = r * 1.68;
    const toTarget = new THREE.Vector3(0, 0.85, 0);

    if (angleKey === "focus1" && roomItemRegistry[0]) {
      const it = roomItemRegistry[0];
      toTarget.copy(it.anchor).setY(Math.max(0.55, it.anchor.y * 0.72));
      toTheta = 0.52; toPhi = 1.06; toRadius = r * 1.15;
    } else if (angleKey === "focus2" && roomItemRegistry[1]) {
      const it = roomItemRegistry[1];
      toTarget.copy(it.anchor).setY(Math.max(0.6, it.anchor.y * 0.78));
      toTheta = -0.62; toPhi = 1.08; toRadius = r * 1.15;
    } else if (angleKey === "focus3" && roomItemRegistry[2]) {
      const it = roomItemRegistry[2];
      toTarget.copy(it.anchor).setY(Math.max(0.65, it.anchor.y * 0.78));
      toTheta = 2.15; toPhi = 1.08; toRadius = r * 1.18;
    } else if (angleKey === "top") {
      toTheta = 0.02; toPhi = 0.22; toRadius = r * 1.95;
      toTarget.set(0, 0.25, 0);
    }

    orbit.minR = 1.6;
    orbit.maxR = r * 3.1;
    if (instant) {
      orbit.target.copy(toTarget);
      orbit.theta = toTheta;
      orbit.phi = toPhi;
      orbit.radius = toRadius;
      applyOrbitCamera();
    } else {
      const sinP = Math.sin(toPhi);
      const dest = new THREE.Vector3(
        toTarget.x + toRadius * sinP * Math.sin(toTheta),
        toTarget.y + toRadius * Math.cos(toPhi),
        toTarget.z + toRadius * sinP * Math.cos(toTheta)
      );
      tweenCamera(dest, toTarget, 0.65, () => {
        orbit.target.copy(toTarget);
        orbit.theta = toTheta;
        orbit.phi = toPhi;
        orbit.radius = toRadius;
      });
    }
  }

  function selectRoomItem(itemId, focusCamera = true) {
    const it = roomItemRegistry.find((x) => x.id === itemId);
    if (!it) return;
    state.selectedItemId = itemId;

    // Update pulsing floor glow ring under item
    if (selectionRing) {
      selectionRing.visible = true;
      selectionRing.position.set(it.anchor.x, 0.022, it.anchor.z);
    }

    // Update Inspector Card
    const idx = roomItemRegistry.indexOf(it);
    el.itemInspCat.textContent = it.category;
    el.itemInspTitle.textContent = `${it.num}. ${it.name}`;
    el.itemInspDesc.textContent = it.desc;
    el.itemInspSize.textContent = it.size;
    el.itemInspStatus.textContent = it.included;
    el.itemCounter.textContent = `${idx + 1} / ${roomItemRegistry.length}`;
    el.itemInspector.classList.remove("hidden");

    // Highlight sidebar item row
    el.sideItemList.querySelectorAll(".item-row-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.itemId === itemId);
    });

    if (focusCamera && state.roomViewMode === "cutaway") {
      const dest = it.anchor.clone().add(it.focusOffset);
      dest.y = Math.max(0.85, dest.y);
      const tgt = it.anchor.clone();
      tgt.y = Math.max(0.45, it.anchor.y * 0.72);
      tweenCamera(dest, tgt, 0.65, () => {
        const diff = camera.position.clone().sub(tgt);
        orbit.target.copy(tgt);
        orbit.radius = Math.max(orbit.minR, Math.min(orbit.maxR, diff.length()));
        orbit.phi = Math.acos(Math.max(-0.98, Math.min(0.98, diff.y / orbit.radius)));
        orbit.theta = Math.atan2(diff.x, diff.z);
      });
    } else if (focusCamera && state.roomViewMode === "inside") {
      const dir = it.anchor.clone().sub(camera.position).normalize();
      roomInsideLook.yaw = Math.atan2(-dir.x, -dir.z);
      roomInsideLook.pitch = Math.max(-0.6, Math.min(0.55, Math.asin(dir.y)));
    }
  }

  function clearSelectedItem() {
    state.selectedItemId = null;
    if (selectionRing) selectionRing.visible = false;
    el.itemInspector.classList.add("hidden");
    el.sideItemList.querySelectorAll(".item-row-btn").forEach((b) => b.classList.remove("active"));
  }

  // =========================================================================
  // UI SYNCHRONIZATION
  // =========================================================================
  function setMode(mode) {
    state.mode = mode;
    el.btnMode3D.classList.toggle("active", mode === "3d");
    el.btnMode2D.classList.toggle("active", mode === "2d");
    el.floorplanWrap.classList.toggle("hidden", mode !== "2d");
    if (mode === "2d") {
      renderFloorPlan2D();
      el.labelsLayer.innerHTML = "";
      el.itemInspector.classList.add("hidden");
    }
  }

  function syncUI() {
    const branch = getBranch();
    const room = getRoom();

    el.btnBranch1.classList.toggle("active", state.branchId === "branch1");
    el.btnBranch2.classList.toggle("active", state.branchId === "branch2");
    el.btnFloor1.classList.toggle("active", state.floor === 1);
    el.btnFloor2.classList.toggle("active", state.floor === 2);

    el.stageOutsideBtn.classList.toggle("active", state.stage === "outside");
    el.stageHallBtn.classList.toggle("active", state.stage === "hallway");
    el.stageRoomBtn.classList.toggle("active", state.stage === "room");
    el.stageRoomBtn.disabled = !state.roomId;

    // Contextual HUD controls
    const inRoom = state.stage === "room";
    const inHall = state.stage === "hallway";
    el.btnToggleLabels.classList.toggle("hidden", !inRoom);
    el.btnRoomViewMode.classList.toggle("hidden", !inRoom);
    el.anglePills.classList.toggle("hidden", !inRoom || state.roomViewMode === "inside");
    const inRoomWalk = inRoom && state.roomViewMode === "inside";
    el.walkDpad.classList.toggle("hidden", !(inHall || inRoomWalk));

    el.btnToggleLabels.textContent = `Labels: ${state.showLabels ? "ON" : "OFF"}`;
    el.btnToggleLabels.classList.toggle("active", state.showLabels);
    el.btnRoomViewMode.textContent = state.roomViewMode === "cutaway" ? "View: 360° Cutaway" : "View: Inside Eye-Level";

    if (state.stage === "outside") {
      el.hudLocationBadge.textContent = `Outside · ${branch.name}`;
      el.hudHint.textContent = "Drag to orbit · Scroll/Pinch to zoom · Click Enter Building";
      el.btnPrimaryStageAction.textContent = "Enter Building →";
      el.btnPrimaryStageAction.onclick = () => enterHallwayWithFlythrough();
      el.itemInspector.classList.add("hidden");
    } else if (state.stage === "hallway") {
      el.hudLocationBadge.textContent = `Hallway · ${state.floor}F · ${branch.shortName}`;
      el.hudHint.textContent = "Drag to look · WASD / Tap floor or stairs · Click door to enter";
      el.btnPrimaryStageAction.textContent = "← Step Outside";
      el.btnPrimaryStageAction.onclick = () => enterOutsideStage();
      el.itemInspector.classList.add("hidden");
    } else if (room) {
      el.hudLocationBadge.textContent = `${room.label} · ${room.width}×${room.depth} m`;
      el.hudHint.textContent = state.roomViewMode === "cutaway"
        ? "Drag 360° (walls auto-drop!) · Tap any item or number pin"
        : "Drag to look · WASD / D-pad / Tap floor to walk · Tap any item";
      el.btnPrimaryStageAction.textContent = "← Back to Hallway";
      el.btnPrimaryStageAction.onclick = () => enterHallwayStage();

      // Update dynamic angle pill labels based on room preset
      const pLabels = room.preset === "gym"
        ? ["Corner", "Squat Rack", "Bench", "Treadmill", "Top"]
        : room.preset === "exclusive"
          ? ["Corner", "Bed", "Nightstand", "Desk", "Top"]
          : ["Corner", "Bed", "Desk", "Wardrobe", "Top"];
      el.anglePills.querySelectorAll("button").forEach((b, i) => {
        if (pLabels[i]) b.textContent = pLabels[i];
      });
    }

    if (state.mode === "2d") renderFloorPlan2D();
    updateSidebar();
  }

  function updateSidebar() {
    const branch = getBranch();
    el.sideBranchTitle.textContent = branch.name;
    el.sideBranchMeta.textContent = `${branch.address} · From ${branch.priceLabel}/mo`;
    el.sideListTitle.textContent = `Rooms on ${state.floor}F (Click to enter)`;

    el.sideRoomList.innerHTML = getFloorRooms()
      .map((r) => {
        const st = HELP.statusLabel(r.status);
        const price = r.status === "facility" ? "Included" : HELP.formatRp(r.price);
        return `
          <button type="button" class="room-tile ${state.roomId === r.id && state.stage === "room" ? "active" : ""}" data-room="${r.id}">
            <div class="room-tile-top">
              <span>${r.preset === "gym" ? "🏋️ Gym Studio" : r.label}</span>
              <span class="badge ${st.cls}">${st.text}</span>
            </div>
            <div class="room-tile-sub">
              <span>${r.width}×${r.depth} m · ${r.ac ? "AC" : "Fan"}</span>
              <strong>${price}</strong>
            </div>
          </button>`;
      })
      .join("");

    el.sideRoomList.querySelectorAll(".room-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (state.mode === "2d") setMode("3d");
        enterRoomStage(btn.dataset.room);
      });
    });

    const room = state.stage === "room" ? getRoom() : null;
    if (room) {
      const st = HELP.statusLabel(room.status);
      el.roomContextBox.classList.remove("hidden");
      el.ctxRoomTitle.textContent = room.label;
      el.ctxRoomBadge.textContent = st.text;
      el.ctxRoomBadge.className = `badge ${st.cls}`;
      el.ctxRoomMeta.textContent = `${room.summary} (${room.width}×${room.depth} m · ${room.bath})`;
      el.ctxWaBtn.href = HELP.waUrl(`Hi Annisa, I'm viewing ${room.label} at ${branch.name} on the 3D Explorer. Is it available?`);

      el.sideItemsSection.classList.remove("hidden");
      el.sideItemList.innerHTML = roomItemRegistry
        .map(
          (it) => `
          <button type="button" class="item-row-btn ${state.selectedItemId === it.id ? "active" : ""}" data-item-id="${it.id}">
            <span class="num">${it.num}</span>
            <span>${it.name}</span>
          </button>`
        )
        .join("");
      el.sideItemList.querySelectorAll(".item-row-btn").forEach((btn) => {
        btn.addEventListener("click", () => selectRoomItem(btn.dataset.itemId, true));
      });
    } else {
      el.roomContextBox.classList.add("hidden");
      el.sideItemsSection.classList.add("hidden");
    }
  }

  // =========================================================================
  // PROJECTED 3D HTML LABELS & HOTSPOTS
  // =========================================================================
  function projectToScreen(vec3) {
    const v = vec3.clone().project(camera);
    if (v.z > 1 || v.z < -1) return null;
    const rect = el.viewportCard.getBoundingClientRect();
    return {
      x: (v.x * 0.5 + 0.5) * rect.width,
      y: (-v.y * 0.5 + 0.5) * rect.height
    };
  }

  let labelPoolKey = "";
  let labelPoolNodes = []; // { el, getPos, id }

  function rebuildLabelPool() {
    const layer = el.labelsLayer;
    layer.innerHTML = "";
    labelPoolNodes = [];

    if (state.stage === "outside") {
      outsideHotspots.forEach((h, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pin-hotspot";
        b.textContent = h.label;
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        b.addEventListener("click", (e) => { e.stopPropagation(); h.action(); });
        layer.appendChild(b);
        labelPoolNodes.push({ el: b, getPos: () => h.pos, id: "hs-" + i, margin: 0 });
      });
    } else if (state.stage === "hallway") {
      hallwayDoorPivots.forEach((dp) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pin-door";
        const dotColor = dp.room.status === "available" ? "#257a55" : dp.room.status === "facility" ? "#b45309" : "#8f5c52";
        b.innerHTML = `<span class="pin-dot" style="background:${dotColor};"></span><span>${dp.room.code}</span>`;
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        b.addEventListener("click", (e) => { e.stopPropagation(); swingAndEnterRoom(dp); });
        layer.appendChild(b);
        labelPoolNodes.push({ el: b, getPos: () => dp.anchor, id: dp.roomId, margin: 12 });
      });
      if (hallwayStairHotspot) {
        const sb = document.createElement("button");
        sb.type = "button";
        sb.className = "pin-stairs";
        sb.textContent = hallwayStairHotspot.label;
        sb.addEventListener("pointerdown", (e) => e.stopPropagation());
        sb.addEventListener("click", (e) => {
          e.stopPropagation();
          startStairClimb();
        });
        layer.appendChild(sb);
        labelPoolNodes.push({ el: sb, getPos: () => hallwayStairHotspot.pos, id: "stair-pin", margin: 16 });
      }
    } else if (state.stage === "room" && state.showLabels) {
      roomItemRegistry.forEach((it) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "pin-item";
        b.innerHTML = `<span class="pin-num">${it.num}</span><span>${it.name.split(" ")[0]}</span>`;
        b.addEventListener("pointerdown", (e) => e.stopPropagation());
        b.addEventListener("click", (e) => { e.stopPropagation(); selectRoomItem(it.id, true); });
        layer.appendChild(b);
        labelPoolNodes.push({ el: b, getPos: () => it.anchor, id: it.id, margin: 16 });
      });
    }
  }

  function renderFloatingLabels() {
    if (state.mode !== "3d") return;
    const key = `${state.branchId}|${state.floor}|${state.stage}|${state.roomId}|${state.showLabels}`;
    if (key !== labelPoolKey) {
      labelPoolKey = key;
      rebuildLabelPool();
    }
    const vw = el.viewportCard.clientWidth;
    const vh = el.viewportCard.clientHeight;
    labelPoolNodes.forEach((n) => {
      const pt = projectToScreen(n.getPos());
      if (!pt || pt.x < n.margin || pt.x > vw - n.margin || pt.y < n.margin || pt.y > vh - n.margin) {
        n.el.style.display = "none";
      } else {
        n.el.style.display = "inline-flex";
        n.el.style.left = `${pt.x}px`;
        n.el.style.top = `${pt.y}px`;
        if (state.stage === "room") {
          n.el.classList.toggle("selected", state.selectedItemId === n.id);
        }
      }
    });
  }

  function swingAndEnterRoom(doorInfo) {
    if (state.busyTransition) return;
    state.busyTransition = true;
    // Three.js right-handed +Y rotation: left door (facing +1) rotates -Y rad (-X inward); right door (facing -1) rotates +Y rad (+X inward)
    const openAngle = doorInfo.facing > 0 ? -1.12 : 1.12;
    let t = 0;
    const step = () => {
      t += 0.035;
      doorInfo.pivot.rotation.y = openAngle * (([k]) => k * k * (3 - 2 * k))([Math.min(1, t)]);
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        state.busyTransition = false;
        enterRoomStage(doorInfo.roomId);
      }
    };
    step();
  }

  // =========================================================================
  // POINTER / TOUCH / KEYBOARD / D-PAD INTERACTIONS
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const activePointers = new Map();
  let lastPinchDist = null;
  let dragMoved = 0;
  let downPos = { x: 0, y: 0 };
  const keys = {};
  const dpadState = { fwd: false, back: false, left: false, right: false };

  function handleCanvasTap(clientX, clientY) {
    const rect = el.canvas.getBoundingClientRect();
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    if (state.stage === "hallway") {
      // Check room doors first
      const doorHits = raycaster.intersectObjects(hallwayDoorMeshes, true);
      if (doorHits.length > 0) {
        const rid = doorHits[0].object.userData.doorRoomId;
        const dp = hallwayDoorPivots.find((x) => x.roomId === rid);
        if (dp) { swingAndEnterRoom(dp); return; }
      }
      // Tap-to-walk on corridor floor OR stair treads / mid-landing
      if (hallwayWalkableMeshes.length) {
        const flHits = raycaster.intersectObjects(hallwayWalkableMeshes, false);
        if (flHits.length > 0) {
          const p = flHits[0].point;
          let tx = Math.max(-0.92, Math.min(0.92, p.x));
          const tz = Math.max(-8.0, Math.min(4.35, p.z));
          if (!walk.stairLane && tz < -4.95) {
            tx = state.floor === 2 ? Math.max(0.45, Math.min(0.88, tx)) : Math.min(-0.45, Math.max(-0.88, tx));
          }
          walk.targetMove = new THREE.Vector3(tx, walk.pos.y, tz);
        }
      }
    } else if (state.stage === "room") {
      const hits = raycaster.intersectObjects(roomInteractiveMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.itemId) {
        selectRoomItem(hits[0].object.userData.itemId, true);
        return;
      }
      // Tap-to-walk on floor when in Inside Eye-Level mode
      if (state.roomViewMode === "inside" && roomFloorMesh) {
        const fHits = raycaster.intersectObject(roomFloorMesh);
        if (fHits.length > 0) {
          const p = fHits[0].point;
          const rm = getRoom();
          const tPos = new THREE.Vector3(p.x, 1.52, p.z);
          if (rm) resolveRoomCollision(tPos, rm);
          roomWalk.targetMove = tPos;
        }
      }
    }
  }

  el.canvas.addEventListener("pointerdown", (e) => {
    el.canvas.setPointerCapture(e.pointerId);
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointers.size === 1) {
      dragMoved = 0;
      downPos = { x: e.clientX, y: e.clientY };
    }
    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
    camTween = null;
  });

  el.canvas.addEventListener("pointermove", (e) => {
    const prev = activePointers.get(e.pointerId);
    if (!prev) return;
    const dx = e.clientX - prev.x;
    const dy = e.clientY - prev.y;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size === 2) {
      const pts = [...activePointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lastPinchDist != null && state.stage !== "hallway") {
        orbit.radius = Math.max(orbit.minR, Math.min(orbit.maxR, orbit.radius - (dist - lastPinchDist) * 0.025));
      }
      lastPinchDist = dist;
      return;
    }

    dragMoved += Math.hypot(dx, dy);

    if (state.stage === "outside" || (state.stage === "room" && state.roomViewMode === "cutaway")) {
      orbit.theta -= dx * 0.0075;
      orbit.phi = Math.max(0.2, Math.min(1.46, orbit.phi - dy * 0.0065));
    } else if (state.stage === "hallway") {
      // Natural grab/Street-View drag direction: dragging right pulls the scene right (yaw +=)
      walk.yaw += dx * 0.0055;
      walk.pitch = Math.max(-0.55, Math.min(0.55, walk.pitch + dy * 0.0045));
    } else if (state.stage === "room" && state.roomViewMode === "inside") {
      roomInsideLook.yaw += dx * 0.006;
      roomInsideLook.pitch = Math.max(-0.7, Math.min(0.65, roomInsideLook.pitch + dy * 0.005));
    }
  });

  el.canvas.addEventListener("pointerup", (e) => {
    activePointers.delete(e.pointerId);
    if (activePointers.size < 2) lastPinchDist = null;
    if (activePointers.size === 0 && dragMoved < 8) {
      handleCanvasTap(downPos.x, downPos.y);
    }
  });
  el.canvas.addEventListener("pointercancel", (e) => activePointers.delete(e.pointerId));

  el.canvas.addEventListener("wheel", (e) => {
    if (state.mode !== "3d") return;
    e.preventDefault();
    camTween = null;
    if (state.stage === "outside" || (state.stage === "room" && state.roomViewMode === "cutaway")) {
      orbit.radius = Math.max(orbit.minR, Math.min(orbit.maxR, orbit.radius + e.deltaY * 0.008));
    } else if (state.stage === "hallway") {
      const fwd = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
      walk.pos.addScaledVector(fwd, -e.deltaY * 0.004);
      updateHallwayWalkAndStairs();
    } else if (state.stage === "room" && state.roomViewMode === "inside") {
      const rm = getRoom();
      const fwd = new THREE.Vector3(-Math.sin(roomInsideLook.yaw), 0, -Math.cos(roomInsideLook.yaw));
      roomWalk.pos.addScaledVector(fwd, -e.deltaY * 0.003);
      if (rm) resolveRoomCollision(roomWalk.pos, rm);
    }
  }, { passive: false });

  window.addEventListener("keydown", (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });

  el.walkDpad.querySelectorAll("button").forEach((btn) => {
    const dir = btn.dataset.move;
    const on = (e) => { e.preventDefault(); dpadState[dir] = true; walk.targetMove = null; roomWalk.targetMove = null; };
    const off = () => { dpadState[dir] = false; };
    btn.addEventListener("pointerdown", on);
    btn.addEventListener("pointerup", off);
    btn.addEventListener("pointerleave", off);
    btn.addEventListener("pointercancel", off);
  });

  // =========================================================================
  // TOOLBAR & STATIC BUTTON BINDINGS
  // =========================================================================
  function bindStaticControls() {
    el.btnBranch1.addEventListener("click", () => {
      state.branchId = "branch1";
      state.roomId = null;
      if (state.webglReady) enterOutsideStage();
      else { renderFloorPlan2D(); updateSidebar(); }
    });
    el.btnBranch2.addEventListener("click", () => {
      state.branchId = "branch2";
      state.roomId = null;
      if (state.webglReady) enterOutsideStage();
      else { renderFloorPlan2D(); updateSidebar(); }
    });

    [el.btnFloor1, el.btnFloor2].forEach((btn, idx) => {
      btn.addEventListener("click", () => {
        state.floor = idx + 1;
        if (state.mode === "2d") {
          renderFloorPlan2D();
          syncUI();
          return;
        }
        if (state.stage === "hallway" && state.webglReady) {
          walk.stairLane = null; walk.climb = null;
          walk.pos.set(0, 1.56, 4.15);
          walk.yaw = 0;
          walk.targetMove = null;
          buildHallwayStage();
          syncUI();
        } else if (state.stage === "room" && state.webglReady) {
          const first = getFloorRooms()[0];
          if (first) enterRoomStage(first.id);
        } else {
          syncUI();
        }
      });
    });

    el.btnMode3D.addEventListener("click", () => {
      if (!state.webglReady) return;
      setMode("3d");
      syncUI();
    });
    el.btnMode2D.addEventListener("click", () => setMode("2d"));

    el.stageOutsideBtn.addEventListener("click", () => {
      if (!state.webglReady) return;
      setMode("3d");
      enterOutsideStage();
    });
    el.stageHallBtn.addEventListener("click", () => {
      if (!state.webglReady) return;
      setMode("3d");
      enterHallwayStage();
    });
    el.stageRoomBtn.addEventListener("click", () => {
      if (!state.webglReady || !state.roomId) return;
      setMode("3d");
      enterRoomStage(state.roomId);
    });

    el.btnToggleLabels.addEventListener("click", () => {
      state.showLabels = !state.showLabels;
      syncUI();
    });

    el.btnRoomViewMode.addEventListener("click", () => {
      state.roomViewMode = state.roomViewMode === "cutaway" ? "inside" : "cutaway";
      if (roomWallGroups._ceiling) roomWallGroups._ceiling.visible = state.roomViewMode === "inside";
      if (state.roomViewMode === "inside") {
        Object.entries(roomWallGroups).forEach(([k, wg]) => {
          if (k !== "_ceiling" && wg.upper) { wg.upper.visible = true; wg.upper.scale.y = 1; }
        });
      }
      applyRoomPresetCamera("corner", true);
      syncUI();
    });

    el.btnResetView.addEventListener("click", () => {
      if (state.stage === "outside") enterOutsideStage();
      else if (state.stage === "hallway") enterHallwayStage();
      else if (state.stage === "room") { clearSelectedItem(); applyRoomPresetCamera("corner", false); }
    });

    el.anglePills.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        el.anglePills.querySelectorAll("button").forEach((x) => x.classList.remove("active"));
        btn.classList.add("active");
        applyRoomPresetCamera(btn.dataset.angle, false);
      });
    });

    el.itemInspClose.addEventListener("click", clearSelectedItem);
    el.btnPrevItem.addEventListener("click", () => {
      if (!roomItemRegistry.length) return;
      const cur = roomItemRegistry.findIndex((i) => i.id === state.selectedItemId);
      const next = (cur - 1 + roomItemRegistry.length) % roomItemRegistry.length;
      selectRoomItem(roomItemRegistry[next].id, true);
    });
    el.btnNextItem.addEventListener("click", () => {
      if (!roomItemRegistry.length) return;
      const cur = roomItemRegistry.findIndex((i) => i.id === state.selectedItemId);
      const next = (cur + 1) % roomItemRegistry.length;
      selectRoomItem(roomItemRegistry[next].id, true);
    });
  }

  bindStaticControls();

  // =========================================================================
  // RESIZE & MAIN ANIMATION LOOP
  // =========================================================================
  function handleResize() {
    const w = Math.max(200, el.viewportCard.clientWidth);
    const h = Math.max(200, el.viewportCard.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener("resize", handleResize);

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    if (state.mode !== "3d") return;

    // 1. Camera fly-through tween
    if (camTween) {
      camTween.elapsed += dt;
      const k = Math.min(1, camTween.elapsed / camTween.duration);
      const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(camTween.fromPos, camTween.toPos, ease);
      const curTarget = new THREE.Vector3().lerpVectors(camTween.fromTarget, camTween.toTarget, ease);
      camera.lookAt(curTarget);
      if (k >= 1) {
        const done = camTween.onDone;
        camTween = null;
        if (done) done();
      }
    } else if (state.stage === "outside") {
      applyOrbitCamera();
    } else if (state.stage === "hallway" && walk.climb) {
      updateStairClimb(dt);
      applyWalkCamera(walk.pos, walk.yaw, walk.pitch);
    } else if (state.stage === "hallway") {
      // WASD + Arrow + Mobile D-pad walking
      const speed = 2.6;
      const turnSpeed = 1.9;
      if (dpadState.left || keys.arrowleft) walk.yaw += turnSpeed * dt;
      if (dpadState.right || keys.arrowright) walk.yaw -= turnSpeed * dt;
      const fwd = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw));
      const right = new THREE.Vector3(Math.cos(walk.yaw), 0, -Math.sin(walk.yaw));
      let moved = false;
      if (keys.w || keys.arrowup || dpadState.fwd) { walk.pos.addScaledVector(fwd, speed * dt); moved = true; }
      if (keys.s || keys.arrowdown || dpadState.back) { walk.pos.addScaledVector(fwd, -speed * dt); moved = true; }
      if (keys.a) { walk.pos.addScaledVector(right, -speed * dt); moved = true; }
      if (keys.d) { walk.pos.addScaledVector(right, speed * dt); moved = true; }
      if (moved) walk.targetMove = null;
      if (walk.targetMove) {
        const diff = new THREE.Vector3(walk.targetMove.x - walk.pos.x, 0, walk.targetMove.z - walk.pos.z);
        if (diff.length() < 0.08) walk.targetMove = null;
        else walk.pos.addScaledVector(diff.normalize(), Math.min(diff.length(), speed * 1.15 * dt));
      }
      updateHallwayWalkAndStairs();
      applyWalkCamera(walk.pos, walk.yaw, walk.pitch);
    } else if (state.stage === "room") {
      if (state.roomViewMode === "cutaway") {
        applyOrbitCamera();
      } else {
        const rm = getRoom();
        const rSpeed = 1.9;
        const turnSpeed = 1.9;
        if (dpadState.left || keys.arrowleft) roomInsideLook.yaw += turnSpeed * dt;
        if (dpadState.right || keys.arrowright) roomInsideLook.yaw -= turnSpeed * dt;
        const fwd = new THREE.Vector3(-Math.sin(roomInsideLook.yaw), 0, -Math.cos(roomInsideLook.yaw));
        const right = new THREE.Vector3(Math.cos(roomInsideLook.yaw), 0, -Math.sin(roomInsideLook.yaw));
        let moved = false;
        if (keys.w || keys.arrowup || dpadState.fwd) { roomWalk.pos.addScaledVector(fwd, rSpeed * dt); moved = true; }
        if (keys.s || keys.arrowdown || dpadState.back) { roomWalk.pos.addScaledVector(fwd, -rSpeed * dt); moved = true; }
        if (keys.a) { roomWalk.pos.addScaledVector(right, -rSpeed * dt); moved = true; }
        if (keys.d) { roomWalk.pos.addScaledVector(right, rSpeed * dt); moved = true; }
        if (moved) roomWalk.targetMove = null;
        if (roomWalk.targetMove) {
          const diff = new THREE.Vector3(roomWalk.targetMove.x - roomWalk.pos.x, 0, roomWalk.targetMove.z - roomWalk.pos.z);
          if (diff.length() < 0.06) roomWalk.targetMove = null;
          else roomWalk.pos.addScaledVector(diff.normalize(), Math.min(diff.length(), rSpeed * dt));
        }
        if (rm) resolveRoomCollision(roomWalk.pos, rm);
        applyWalkCamera(roomWalk.pos, roomInsideLook.yaw, roomInsideLook.pitch);
      }
    }

    if (autoLook) {
      orbit.theta += dt * 0.25;
      if (state.stage === "hallway") walk.yaw += dt * 0.25;
      if (state.stage === "room") roomInsideLook.yaw += dt * 0.25;
    }

    // 2. SMART 360° CUTAWAY WALLS — auto-lower any wall blocking the camera!
    if (state.stage === "room" && state.roomViewMode === "cutaway") {
      const camDir = camera.position.clone().sub(new THREE.Vector3(0, 0.9, 0)).normalize();
      Object.entries(roomWallGroups).forEach(([k, wg]) => {
        if (k === "_ceiling" || !wg.upper) return;
        const dot = camDir.dot(wg.normal);
        const targetS = dot > 0.26 ? 0.001 : 1.0;
        wg.curScale += (targetS - wg.curScale) * Math.min(1, dt * 10);
        wg.upper.scale.y = Math.max(0.001, wg.curScale);
        wg.upper.visible = wg.curScale > 0.03;
      });
    }

    // 3. Subtle pulse on selected item ring
    if (selectionRing && selectionRing.visible) {
      const s = 1 + Math.sin(t * 4.5) * 0.09;
      selectionRing.scale.set(s, s, 1);
    }

    const stageKey = [state.stage, state.floor, state.roomId, state.roomViewMode].join();
    if (stageKey !== fadeKey) {
      fadeKey = stageKey;
      if (state.stage === "outside") stageGroups.outside.traverse((o) => {
        if (o.isMesh && o.material.isMeshStandardMaterial && !o.material.transparent) o.castShadow = o.receiveShadow = true;
      });
      applyMood();
    }
    const fov = state.stage === "room" && state.roomViewMode === "inside" ? 70 : 48;
    if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    renderer.render(scene, camera);
    renderFloatingLabels();
  }

  // Soft indoor reflections
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x4a3d33);
  const skylight = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ color: 0xfff1dd, side: THREE.DoubleSide }));
  skylight.position.y = 4;
  skylight.rotation.x = Math.PI / 2;
  envScene.add(skylight);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(envScene, 0.04).texture;

  const bar = document.createElement("div");
  bar.className = "tour-bar";
  el.viewportCard.parentElement.before(bar);
  function addTool(text, onClick) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "stage-btn";
    b.textContent = text;
    b.onclick = () => onClick(b);
    bar.append(b);
  }
  const flip = (b) => b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true") || b.getAttribute("aria-pressed") === "true";
  addTool("Auto look around", (b) => { autoLook = flip(b); });
  addTool("Lighting: Day", (b) => {
    const names = Object.keys(MOODS);
    mood = names[(names.indexOf(mood) + 1) % names.length];
    b.textContent = "Lighting: " + mood;
    applyMood();
  });
  addTool("Save photo", () => {
    renderer.render(scene, camera);
    const link = document.createElement("a");
    link.href = el.canvas.toDataURL("image/png");
    link.download = "e3z-kost.png";
    link.click();
  });
  if (el.viewportCard.requestFullscreen) {
    addTool("Full screen", () => el.viewportCard.requestFullscreen());
    document.addEventListener("fullscreenchange", handleResize);
  }

  // Boot Explorer!
  handleResize();
  if (initialRoomParam && getRoom(initialRoomParam)) {
    const r = getRoom(initialRoomParam);
    state.floor = r.floor;
    enterRoomStage(r.id);
  } else {
    enterOutsideStage();
  }
  el.loadingOverlay.classList.add("hidden");
  animate();
})();
