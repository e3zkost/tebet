/**
 * E3Z Kost Tebet — Interactive 3-Stage 3D Explorer (v4)
 * Engine: Three.js r147 (UMD + global OrbitControls)
 * Features:
 *   - Procedural CanvasTexture PBR materials (tile, oak wood, stucco, rug, rubber gym floor)
 *   - Real-time PCFSoft shadows & warm pastel-terracotta architectural lighting
 *   - Continuous 2-story building with walkable U-turn staircase
 *   - Clickable inward-swinging hinged room doors (Raycaster animated)
 *   - Furniture presets: tipe-a, tipe-b, exclusive, gym
 *   - 3 stages: (1) Exterior Overview, (2) 2-Story Hallway Walkthrough, (3) Room Cutaway / Eye-Level Free-Walk
 *   - Synchronized 2D SVG floor plan with live player dot & heading cone + graceful offline fallback
 */
(function () {
  "use strict";

  const DATA = window.E3Z_DATA;
  const UI = window.E3Z_UI;

  // Read URL query params
  const params = new URLSearchParams(window.location.search);
  const initialBranchId = DATA.branches.some(b => b.id === params.get("branch"))
    ? params.get("branch")
    : DATA.branches[0].id;
  const initialRoomParam = params.get("room") || null;

  const state = {
    branchId: initialBranchId,
    stage: "exterior",      // 'exterior' | 'hallway' | 'room'
    floorFilter: "all",     // 'all' | '1' | '2'
    fpFloor: 1,
    selectedRoomId: null,
    roofCutaway: false,
    roomWalkMode: false,    // Inside Stage 3: false = 360 cutaway orbit, true = eye-level free-walk
    hasWebGL: false
  };

  // DOM refs
  const container = document.getElementById("explorer-canvas-container");
  const fallbackEl = document.getElementById("webgl-fallback");
  const branchSwitcher = document.getElementById("branch-switcher");
  const stageSwitcher = document.getElementById("stage-switcher");
  const floorSwitcher = document.getElementById("floor-switcher");
  const fpBtn1 = document.getElementById("fp-btn-1");
  const fpBtn2 = document.getElementById("fp-btn-2");
  const fpFloorLabel = document.getElementById("fp-floor-label");
  const fpWrap = document.getElementById("floorplan-svg-wrap");
  const toggleRoofBtn = document.getElementById("toggle-roof-btn");
  const hudHelp = document.getElementById("hud-help");
  const touchDpad = document.getElementById("touch-dpad");
  const roomListMini = document.getElementById("room-list-mini");
  const roomCountLabel = document.getElementById("room-count-label");
  const btnToggleDoor = document.getElementById("btn-toggle-door");
  const btnRoomWalk = document.getElementById("btn-room-walk");
  const btnInquireRoom = document.getElementById("btn-inquire-room");

  // Three.js references
  let renderer, scene, camera, controls, raycaster, pointer;
  let buildingGroup = null;
  let floorGroups = { 1: null, 2: null };
  let roofGroup = null;
  let exteriorShellGroup = null;
  let doorEntries = [];     // { roomId, pivot, hitMesh, open, targetAngle, openSign }
  let floorHitMeshes = [];  // Room floor meshes clickable to select
  let textures = null;
  let animId = null;

  // Walkthrough / free-walk physics
  const walk = {
    pos: { x: 2.8, y: 1.55, z: 0.0 },
    yaw: Math.PI / 2,   // Facing -X down hallway
    pitch: -0.05,
    floorY: 0,
    keys: {},
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  function getBranch() {
    return DATA.branches.find(b => b.id === state.branchId) || DATA.branches[0];
  }

  function getSelectedRoom() {
    const b = getBranch();
    return b.rooms.find(r => r.id === state.selectedRoomId) || null;
  }

  /* =========================================================================
     Procedural PBR Texture Factory (CanvasTexture — Zero external assets)
     ========================================================================= */
  function makeCanvasTexture(drawFn, size, repeatX, repeatY, isColor) {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX || 1, repeatY || 1);
    if (isColor !== false && THREE.sRGBEncoding) {
      tex.encoding = THREE.sRGBEncoding;
    }
    return tex;
  }

  function createTextures() {
    const tileMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#f2e5d7";
      ctx.fillRect(0, 0, s, s);
      const step = s / 4;
      for (let y = 0; y < 4; y++) {
        for (let x = 0; x < 4; x++) {
          const shade = ((x + y) % 2 === 0 ? 4 : -4) + (Math.random() * 6 - 3);
          ctx.fillStyle = `rgb(${242 + shade}, ${229 + shade}, ${214 + shade})`;
          ctx.fillRect(x * step + 2, y * step + 2, step - 4, step - 4);
        }
      }
      ctx.strokeStyle = "#d9c5b2";
      ctx.lineWidth = 3;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(s, i * step); ctx.stroke();
      }
    }, 512, 3, 3, true);

    const tileBump = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#d8d8d8";
      ctx.fillRect(0, 0, s, s);
      const step = s / 4;
      ctx.strokeStyle = "#505050";
      ctx.lineWidth = 4;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * step, 0); ctx.lineTo(i * step, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * step); ctx.lineTo(s, i * step); ctx.stroke();
      }
    }, 256, 3, 3, false);

    const oakMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#c99f77";
      ctx.fillRect(0, 0, s, s);
      const planks = 6;
      const ph = s / planks;
      for (let i = 0; i < planks; i++) {
        const delta = Math.round(Math.sin(i * 1.9) * 14);
        ctx.fillStyle = `rgb(${198 + delta}, ${156 + delta}, ${114 + delta})`;
        ctx.fillRect(0, i * ph, s, ph - 2);
        // Subtle grain lines
        ctx.strokeStyle = "rgba(110,72,42,0.16)";
        ctx.lineWidth = 1.5;
        for (let g = 0; g < 10; g++) {
          const gy = i * ph + (g + 0.5) * (ph / 10);
          ctx.beginPath();
          ctx.moveTo(0, gy);
          ctx.bezierCurveTo(s * 0.3, gy + Math.sin(g) * 3, s * 0.7, gy - Math.cos(g) * 3, s, gy);
          ctx.stroke();
        }
        ctx.fillStyle = "rgba(85,54,30,0.35)";
        ctx.fillRect(0, (i + 1) * ph - 2, s, 2);
      }
    }, 512, 2, 2, true);

    const plasterMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#faf3eb";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 4000; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const a = Math.random() * 0.045;
        ctx.fillStyle = Math.random() > 0.5 ? `rgba(180,145,115,${a})` : `rgba(255,255,255,${a})`;
        ctx.fillRect(x, y, 3, 3);
      }
    }, 256, 2, 1, true);

    const rubberGymMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#313235";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 3600; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        ctx.fillStyle = Math.random() > 0.85 ? "#d79f79" : (Math.random() > 0.5 ? "#4a4b4f" : "#222326");
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    }, 256, 3, 2, true);

    const courtyardMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#e6d8c9";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(168,125,92,0.08)" : "rgba(255,255,255,0.08)";
        ctx.fillRect(x, y, 4, 4);
      }
      ctx.strokeStyle = "rgba(168,85,45,0.12)";
      ctx.lineWidth = 2;
      for (let i = 0; i < s; i += 64) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }, 256, 6, 6, true);

    const fabricMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#f4ece3";
      ctx.fillRect(0, 0, s, s);
      ctx.strokeStyle = "rgba(168,85,45,0.07)";
      ctx.lineWidth = 1;
      for (let i = 0; i < s; i += 4) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, s); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(s, i); ctx.stroke();
      }
    }, 128, 3, 3, true);

    const roofMap = makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = "#b05c34";
      ctx.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 32) {
        for (let x = 0; x < s; x += 48) {
          ctx.fillStyle = (Math.floor(y / 32) % 2 === 0 ? "#a9562f" : "#bb663c");
          ctx.fillRect(x + 2, y + 2, 44, 28);
          ctx.strokeStyle = "rgba(68,26,10,0.28)";
          ctx.strokeRect(x + 2, y + 2, 44, 28);
        }
      }
    }, 256, 5, 3, true);

    return { tileMap, tileBump, oakMap, plasterMap, rubberGymMap, courtyardMap, fabricMap, roofMap };
  }

  /* =========================================================================
     Helper Builders
     ========================================================================= */
  function addBox(parent, w, h, d, mat, x, y, z, cast = true, receive = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    parent.add(mesh);
    return mesh;
  }

  function buildPottedPlant(x, y, z, scale = 1) {
    const g = new THREE.Group();
    const potMat = new THREE.MeshStandardMaterial({ color: 0xd08962, roughness: 0.78 });
    const soilMat = new THREE.MeshStandardMaterial({ color: 0x4b382a, roughness: 0.95 });
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x5c8058, roughness: 0.65 });
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.13 * scale, 0.28 * scale, 12), potMat);
    pot.position.y = 0.14 * scale; pot.castShadow = true; g.add(pot);
    const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * scale, 0.16 * scale, 0.04 * scale, 10), soilMat);
    soil.position.y = 0.27 * scale; g.add(soil);
    for (let i = 0; i < 6; i++) {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.13 * scale, 8, 6), leafMat);
      const ang = (i / 6) * Math.PI * 2;
      leaf.scale.set(0.75, 1.35, 0.45);
      leaf.position.set(Math.cos(ang) * 0.11 * scale, 0.44 * scale + (i % 2) * 0.08 * scale, Math.sin(ang) * 0.11 * scale);
      leaf.rotation.z = -Math.cos(ang) * 0.35;
      leaf.rotation.x = Math.sin(ang) * 0.35;
      leaf.castShadow = true;
      g.add(leaf);
    }
    g.position.set(x, y, z);
    return g;
  }

  function buildWallAC(parent, x, y, z, rotY = 0) {
    const ac = new THREE.Group();
    const body = addBox(ac, 0.85, 0.25, 0.2, new THREE.MeshStandardMaterial({ color: 0xf9f9f9, roughness: 0.35 }), 0, 0, 0);
    addBox(ac, 0.72, 0.04, 0.04, new THREE.MeshStandardMaterial({ color: 0xd0d0d0 }), 0, -0.08, 0.09, false, false);
    ac.position.set(x, y, z);
    ac.rotation.y = rotY;
    parent.add(ac);
    return body;
  }

  function buildDeskAndChair(parent, x, y, z, rotY, woodMat, darkMat) {
    const g = new THREE.Group();
    // Tabletop
    addBox(g, 1.08, 0.045, 0.56, woodMat, 0, 0.73, 0);
    // Legs
    [[-0.48, -0.22], [0.48, -0.22], [-0.48, 0.22], [0.48, 0.22]].forEach(([lx, lz]) => {
      addBox(g, 0.045, 0.72, 0.045, darkMat, lx, 0.36, lz);
    });
    // Lamp
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.32, 8), darkMat);
    stem.position.set(-0.36, 0.91, -0.14); g.add(stem);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 12), new THREE.MeshStandardMaterial({ color: 0xf6c19f, emissive: 0xffc696, emissiveIntensity: 0.35 }));
    shade.position.set(-0.36, 1.09, -0.14); g.add(shade);
    // Laptop
    addBox(g, 0.34, 0.018, 0.24, darkMat, 0.05, 0.76, 0.05, false, true);
    const scr = addBox(g, 0.34, 0.22, 0.014, darkMat, 0.05, 0.87, -0.07, false, false);
    scr.rotation.x = -0.15;
    // Chair
    const cMat = new THREE.MeshStandardMaterial({ color: 0xa8552d, roughness: 0.75 });
    addBox(g, 0.42, 0.045, 0.42, cMat, 0, 0.45, 0.48);
    addBox(g, 0.42, 0.38, 0.045, cMat, 0, 0.66, 0.68);
    [[-0.17, 0.31], [0.17, 0.31], [-0.17, 0.65], [0.17, 0.65]].forEach(([cx, cz]) => {
      addBox(g, 0.035, 0.44, 0.035, darkMat, cx, 0.22, cz);
    });
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
  }

  function buildBed(parent, x, y, z, w, len, woodMat, sheetMat, blanketColor, pillowCount) {
    const g = new THREE.Group();
    // Base frame
    addBox(g, w + 0.08, 0.22, len + 0.08, woodMat, 0, 0.14, 0);
    // Headboard
    addBox(g, w + 0.1, 0.88, 0.07, woodMat, 0, 0.46, -len / 2 - 0.02);
    // Mattress
    addBox(g, w, 0.22, len, sheetMat, 0, 0.36, 0);
    // Folded blanket
    const bMat = new THREE.MeshStandardMaterial({ color: blanketColor, roughness: 0.85 });
    addBox(g, w + 0.02, 0.08, len * 0.58, bMat, 0, 0.47, len * 0.19);
    // Pillows
    const pMat = new THREE.MeshStandardMaterial({ color: 0xfffdf9, roughness: 0.9 });
    if (pillowCount === 2) {
      addBox(g, w * 0.42, 0.1, 0.36, pMat, -w * 0.23, 0.52, -len / 2 + 0.28);
      addBox(g, w * 0.42, 0.1, 0.36, pMat, w * 0.23, 0.52, -len / 2 + 0.28);
    } else {
      addBox(g, w * 0.64, 0.1, 0.36, pMat, 0, 0.52, -len / 2 + 0.28);
    }
    g.position.set(x, y, z);
    parent.add(g);
  }

  function buildWardrobe(parent, x, y, z, rotY, woodMat, handleMat) {
    const g = new THREE.Group();
    addBox(g, 0.96, 1.92, 0.54, woodMat, 0, 0.96, 0);
    addBox(g, 0.015, 1.84, 0.02, handleMat, 0, 0.96, 0.275, false, false);
    addBox(g, 0.025, 0.22, 0.03, handleMat, -0.07, 1.0, 0.28, false, false);
    addBox(g, 0.025, 0.22, 0.03, handleMat, 0.07, 1.0, 0.28, false, false);
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    parent.add(g);
  }

  function buildEnSuiteBath(parent, cornerX, cornerZ, yBase, hasHeater) {
    const g = new THREE.Group();
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xe6f2f5, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.1 });
    const whiteCer = new THREE.MeshStandardMaterial({ color: 0xfafafa, roughness: 0.25 });
    const bathFloor = new THREE.MeshStandardMaterial({ color: 0xdccbc0, roughness: 0.65 });
    const metalMat = new THREE.MeshStandardMaterial({ color: 0x8f8a86, metalness: 0.65, roughness: 0.3 });

    // Raised tile pad
    addBox(g, 1.25, 0.04, 1.45, bathFloor, 0, 0.02, 0, false, true);
    // Frosted glass shower partition
    addBox(g, 1.25, 1.85, 0.03, glassMat, 0, 0.95, 0.72, false, false);
    addBox(g, 0.03, 1.85, 0.72, glassMat, 0.61, 0.95, -0.36, false, false);
    // Toilet
    addBox(g, 0.36, 0.38, 0.44, whiteCer, -0.36, 0.23, 0.28);
    addBox(g, 0.38, 0.42, 0.16, whiteCer, -0.36, 0.54, 0.44);
    // Vanity sink
    addBox(g, 0.44, 0.16, 0.34, whiteCer, 0.34, 0.82, -0.45);
    addBox(g, 0.36, 0.5, 0.025, new THREE.MeshStandardMaterial({ color: 0xcfe2eb, metalness: 0.75, roughness: 0.1 }), 0.34, 1.38, -0.68, false, false);
    // Rain shower rod
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.65, 8), metalMat);
    rod.position.set(-0.42, 1.05, -0.58); g.add(rod);
    addBox(g, 0.22, 0.025, 0.22, metalMat, -0.42, 1.9, -0.45, false, false);
    if (hasHeater) {
      const htr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.42, 12), whiteCer);
      htr.position.set(-0.08, 1.92, -0.52); g.add(htr);
    }
    g.position.set(cornerX, yBase, cornerZ);
    parent.add(g);
  }

  function populateFurniture(parent, room, yBase) {
    const woodOak = new THREE.MeshStandardMaterial({ map: textures.oakMap, roughness: 0.62 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.45, metalness: 0.35 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xc59a5f, roughness: 0.3, metalness: 0.7 });
    const sheetMat = new THREE.MeshStandardMaterial({ map: textures.fabricMap, roughness: 0.88 });
    const signZ = room.doorSide === "south" ? -1 : 1; // Back wall is opposite door

    if (room.preset === "gym") {
      // Rubber flooring already laid; add mirror wall, dumbbell rack, bench, squat rack, treadmill, mats
      const mirror = addBox(parent, room.w - 0.5, 1.95, 0.04, new THREE.MeshStandardMaterial({ color: 0xdbe6ec, metalness: 0.86, roughness: 0.08 }), room.x, yBase + 1.15, room.z + signZ * (room.d / 2 - 0.14), false, false);
      mirror.name = "gymMirror";
      // Dumbbell rack
      const rx = room.x - 1.35;
      const rz = room.z + signZ * (room.d / 2 - 0.55);
      addBox(parent, 1.35, 0.08, 0.38, darkMetal, rx, yBase + 0.52, rz);
      addBox(parent, 1.35, 0.08, 0.38, darkMetal, rx, yBase + 0.84, rz);
      [-1.1, -0.45, 0.2, 0.85].forEach(ox => {
        const db = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.28, 10), darkMetal);
        db.rotation.z = Math.PI / 2;
        db.position.set(rx + ox * 0.45, yBase + 0.92, rz);
        parent.add(db);
      });
      // Adjustable bench
      addBox(parent, 0.34, 0.08, 1.18, new THREE.MeshStandardMaterial({ color: 0xa8552d, roughness: 0.65 }), room.x - 0.3, yBase + 0.44, room.z);
      addBox(parent, 0.08, 0.4, 0.08, darkMetal, room.x - 0.3, yBase + 0.2, room.z - 0.42);
      addBox(parent, 0.08, 0.4, 0.08, darkMetal, room.x - 0.3, yBase + 0.2, room.z + 0.42);
      // Power / Squat rack
      const sx = room.x + 1.25;
      const sz = room.z + signZ * 0.45;
      [[-0.55, -0.42], [0.55, -0.42], [-0.55, 0.42], [0.55, 0.42]].forEach(([px, pz]) => {
        addBox(parent, 0.07, 2.05, 0.07, darkMetal, sx + px, yBase + 1.025, sz + pz);
      });
      addBox(parent, 1.18, 0.06, 0.06, darkMetal, sx, yBase + 2.02, sz - 0.42);
      // Barbell + terracotta bumper plates
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.75, 10), new THREE.MeshStandardMaterial({ color: 0xbcbcbc, metalness: 0.85, roughness: 0.2 }));
      bar.rotation.z = Math.PI / 2; bar.position.set(sx, yBase + 1.32, sz - 0.35); parent.add(bar);
      [-0.75, 0.75].forEach(px => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 16), new THREE.MeshStandardMaterial({ color: 0xa8552d, roughness: 0.55 }));
        plate.rotation.z = Math.PI / 2; plate.position.set(sx + px, yBase + 1.32, sz - 0.35); parent.add(plate);
      });
      // Treadmill
      const tx = room.x + 1.35;
      const tz = room.z - signZ * 0.95;
      addBox(parent, 0.72, 0.14, 1.48, darkMetal, tx, yBase + 0.07, tz);
      addBox(parent, 0.66, 0.06, 1.28, new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.9 }), tx, yBase + 0.15, tz + 0.04);
      addBox(parent, 0.06, 1.12, 0.06, darkMetal, tx - 0.31, yBase + 0.65, tz - 0.62);
      addBox(parent, 0.06, 1.12, 0.06, darkMetal, tx + 0.31, yBase + 0.65, tz - 0.62);
      addBox(parent, 0.68, 0.24, 0.16, darkMetal, tx, yBase + 1.18, tz - 0.58);
      // Yoga mats
      addBox(parent, 0.65, 0.025, 1.55, new THREE.MeshStandardMaterial({ color: 0x7b9882, roughness: 0.88 }), room.x - 1.55, yBase + 0.015, room.z - signZ * 0.65, false, true);
      buildWallAC(parent, room.x, yBase + 2.45, room.z + signZ * (room.d / 2 - 0.18), signZ < 0 ? 0 : Math.PI);
      parent.add(buildPottedPlant(room.x - room.w / 2 + 0.42, yBase, room.z - signZ * (room.d / 2 - 0.42), 1.1));
      return;
    }

    if (room.preset === "tipe-a") {
      buildBed(parent, room.x - 0.88, yBase, room.z + signZ * 0.45, 1.02, 1.98, woodOak, sheetMat, 0xe8ab83, 1);
      buildDeskAndChair(parent, room.x + 0.78, yBase, room.z + signZ * 0.85, signZ < 0 ? 0 : Math.PI, woodOak, darkMetal);
      buildWardrobe(parent, room.x + 1.15, yBase, room.z - signZ * 0.8, signZ < 0 ? -Math.PI / 2 : Math.PI / 2, woodOak, brassMat);
      // Minimalist framed artwork
      addBox(parent, 0.65, 0.8, 0.03, new THREE.MeshStandardMaterial({ color: 0xf2c8aa, roughness: 0.6 }), room.x - 0.85, yBase + 1.52, room.z + signZ * (room.d / 2 - 0.1), false, false);
      parent.add(buildPottedPlant(room.x - room.w / 2 + 0.35, yBase, room.z - signZ * 0.9, 0.85));
      return;
    }

    if (room.preset === "tipe-b") {
      buildBed(parent, room.x - 0.95, yBase, room.z + signZ * 0.42, 1.18, 2.0, woodOak, sheetMat, 0xc97b4c, 1);
      buildDeskAndChair(parent, room.x + 0.08, yBase, room.z + signZ * 1.05, signZ < 0 ? 0 : Math.PI, woodOak, darkMetal);
      buildWardrobe(parent, room.x + 1.25, yBase, room.z - signZ * 0.92, signZ < 0 ? -Math.PI / 2 : Math.PI / 2, woodOak, brassMat);
      buildEnSuiteBath(parent, room.x + room.w / 2 - 0.74, room.z + signZ * (room.d / 2 - 0.86), yBase, false);
      buildWallAC(parent, room.x - 0.65, yBase + 2.48, room.z + signZ * (room.d / 2 - 0.18), signZ < 0 ? 0 : Math.PI);
      return;
    }

    // Exclusive / Corner Suite preset
    buildBed(parent, room.x - 0.78, yBase, room.z + signZ * 0.35, 1.55, 2.02, woodOak, sheetMat, 0xa8552d, 2);
    // Soft woven area rug beneath bed
    addBox(parent, 2.15, 0.016, 1.85, new THREE.MeshStandardMaterial({ color: 0xf4dfd0, roughness: 0.95 }), room.x - 0.78, yBase + 0.01, room.z + signZ * 0.2, false, true);
    buildDeskAndChair(parent, room.x + 0.88, yBase, room.z - signZ * 0.45, signZ < 0 ? Math.PI : 0, woodOak, darkMetal);
    buildWardrobe(parent, room.x - 1.55, yBase, room.z - signZ * 0.85, Math.PI / 2, woodOak, brassMat);
    // Smart TV panel opposite bed
    addBox(parent, 0.98, 0.56, 0.045, darkMetal, room.x - 0.78, yBase + 1.38, room.z - signZ * (room.d / 2 - 0.14), false, false);
    buildEnSuiteBath(parent, room.x + room.w / 2 - 0.74, room.z + signZ * (room.d / 2 - 0.84), yBase, true);
    buildWallAC(parent, room.x - 0.55, yBase + 2.52, room.z + signZ * (room.d / 2 - 0.18), signZ < 0 ? 0 : Math.PI);
    parent.add(buildPottedPlant(room.x - room.w / 2 + 0.38, yBase, room.z + signZ * (room.d / 2 - 0.4), 1.0));
  }

  /* =========================================================================
     Build Complete 2-Story House with U-Turn Stairs & Openable Doors
     ========================================================================= */
  function buildBranchScene(branch) {
    if (buildingGroup) {
      scene.remove(buildingGroup);
      buildingGroup.traverse(obj => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
          else obj.material.dispose();
        }
      });
    }

    buildingGroup = new THREE.Group();
    floorGroups = { 1: new THREE.Group(), 2: new THREE.Group() };
    roofGroup = new THREE.Group();
    exteriorShellGroup = new THREE.Group();
    doorEntries = [];
    floorHitMeshes = [];

    const spec = branch.buildingSpec;
    const W = spec.width;
    const D = spec.depth;
    const FH = spec.floorHeight;

    const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterMap, color: 0xfffaf4, roughness: 0.9 });
    const wallTrimMat = new THREE.MeshStandardMaterial({ color: 0xe6c1a5, roughness: 0.75 });
    const tileFloorMat = new THREE.MeshStandardMaterial({ map: textures.tileMap, bumpMap: textures.tileBump, bumpScale: 0.015, roughness: 0.55 });
    const oakFloorMat = new THREE.MeshStandardMaterial({ map: textures.oakMap, roughness: 0.5 });
    const gymFloorMat = new THREE.MeshStandardMaterial({ map: textures.rubberGymMap, roughness: 0.85 });
    const courtyardMat = new THREE.MeshStandardMaterial({ map: textures.courtyardMap, roughness: 0.92 });
    const roofMat = new THREE.MeshStandardMaterial({ map: textures.roofMap, roughness: 0.72 });
    const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0xa8643e, roughness: 0.55 });
    const darkMetal = new THREE.MeshStandardMaterial({ color: 0x3b2f2a, roughness: 0.4, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0xe9f3f7, transparent: true, opacity: 0.36, roughness: 0.08 });

    // Courtyard ground pad
    addBox(buildingGroup, W + 9, 0.25, D + 9, courtyardMat, 0, -0.14, 0, false, true);
    // Parking bay markings
    for (let i = 0; i < 3; i++) {
      addBox(buildingGroup, 1.35, 0.02, 2.2, new THREE.MeshStandardMaterial({ color: 0xdcc5b2, roughness: 0.95 }), -3.4 + i * 1.65, 0.01, D / 2 + 1.85, false, true);
    }
    // Landscaping
    buildingGroup.add(buildPottedPlant(-W / 2 - 1.2, 0, D / 2 + 1.2, 1.55));
    buildingGroup.add(buildPottedPlant(W / 2 + 1.2, 0, D / 2 + 1.1, 1.45));
    buildingGroup.add(buildPottedPlant(-W / 2 - 1.1, 0, -D / 2 - 0.9, 1.6));

    // Build both floors
    [1, 2].forEach(floorNum => {
      const fg = floorGroups[floorNum];
      const yBase = (floorNum - 1) * FH;

      // Floor slab (cut out stairwell opening on Floor 2!)
      if (floorNum === 1) {
        addBox(fg, W, 0.16, D, tileFloorMat, 0, yBase - 0.08, 0, false, true);
      } else {
        // West main slab + east thin landing around stairwell
        addBox(fg, W - 2.6, 0.16, D, tileFloorMat, -1.3, yBase - 0.08, 0, true, true);
        addBox(fg, 2.6, 0.16, 2.8, tileFloorMat, W / 2 - 1.3, yBase - 0.08, -D / 2 + 1.4, true, true);
        addBox(fg, 2.6, 0.16, 2.8, tileFloorMat, W / 2 - 1.3, yBase - 0.08, D / 2 - 1.4, true, true);
        // Balcony overhang + terracotta railing on front (+Z)
        addBox(fg, W - 0.2, 0.14, 1.05, wallTrimMat, 0, yBase - 0.07, D / 2 + 0.5, true, true);
        addBox(fg, W - 0.2, 0.06, 0.08, darkMetal, 0, yBase + 0.95, D / 2 + 0.96, false, false);
        for (let bx = -W / 2 + 0.4; bx <= W / 2 - 0.4; bx += 0.9) {
          addBox(fg, 0.04, 0.96, 0.04, darkMetal, bx, yBase + 0.48, D / 2 + 0.96, false, false);
        }
      }

      // Perimeter walls (low translucent / slim outer shell on cutaway)
      const hOuter = 2.65;
      addBox(fg, W, hOuter, 0.16, wallMat, 0, yBase + hOuter / 2, -D / 2, true, true); // Back wall (-Z)
      addBox(fg, 0.16, hOuter, D, wallMat, -W / 2, yBase + hOuter / 2, 0, true, true); // West wall (-X)
      addBox(fg, 0.16, hOuter, D, wallMat, W / 2, yBase + hOuter / 2, 0, true, true);  // East wall (+X)

      // Front facade wall (+Z) with warm window strips & doorway
      const frontLeft = addBox(fg, W * 0.48, hOuter, 0.16, wallMat, -W * 0.26, yBase + hOuter / 2, D / 2, true, true);
      const frontRight = addBox(fg, W * 0.34, hOuter, 0.16, wallMat, W * 0.33, yBase + hOuter / 2, D / 2, true, true);
      // Warm glass window inserts
      addBox(fg, 2.2, 1.15, 0.06, glassMat, -W * 0.26, yBase + 1.4, D / 2 + 0.06, false, false);
      addBox(fg, 1.6, 1.15, 0.06, glassMat, W * 0.33, yBase + 1.4, D / 2 + 0.06, false, false);
      exteriorShellGroup.add(frontLeft, frontRight);

      // Build rooms on this floor
      const floorRooms = branch.rooms.filter(r => r.floor === floorNum);
      floorRooms.forEach(room => {
        const isGym = room.preset === "gym";
        const isExcl = room.preset === "exclusive";
        const fMat = isGym ? gymFloorMat : (isExcl ? oakFloorMat : tileFloorMat);

        // Room floor overlay (clickable hit mesh)
        const rFloor = addBox(fg, room.w - 0.12, 0.03, room.d - 0.12, fMat, room.x, yBase + 0.015, room.z, false, true);
        rFloor.userData.roomId = room.id;
        floorHitMeshes.push(rFloor);

        // Partition walls around room
        const partH = 2.48;
        const doorW = 0.88;
        const wallZ = room.doorSide === "south" ? room.z + room.d / 2 : room.z - room.d / 2;
        const segW = (room.w - doorW) / 2;

        // Left & Right wall segments facing hallway
        addBox(fg, segW, partH, 0.12, wallMat, room.x - room.w / 2 + segW / 2, yBase + partH / 2, wallZ, true, true);
        addBox(fg, segW, partH, 0.12, wallMat, room.x + room.w / 2 - segW / 2, yBase + partH / 2, wallZ, true, true);
        // Header lintel above door
        addBox(fg, doorW + 0.08, 0.42, 0.14, wallTrimMat, room.x, yBase + 2.27, wallZ, false, false);
        // Side partitions between adjacent rooms
        addBox(fg, 0.12, partH, room.d, wallMat, room.x - room.w / 2, yBase + partH / 2, room.z, true, true);
        addBox(fg, 0.12, partH, room.d, wallMat, room.x + room.w / 2, yBase + partH / 2, room.z, true, true);

        // Hinged INWARD-SWINGING door
        const pivot = new THREE.Group();
        const hingeX = room.x - doorW / 2;
        pivot.position.set(hingeX, yBase, wallZ);
        const doorMesh = addBox(pivot, doorW - 0.04, 2.02, 0.055, doorWoodMat, doorW / 2 - 0.02, 1.01, 0, true, true);
        doorMesh.userData.doorRoomId = room.id;
        // Handle
        addBox(pivot, 0.11, 0.035, 0.12, new THREE.MeshStandardMaterial({ color: 0xc59a5f, metalness: 0.75, roughness: 0.25 }), doorW - 0.16, 0.96, 0, false, false);
        fg.add(pivot);

        // Inward swing sign: south-facing door opens toward -Z (+angle), north-facing opens toward +Z (-angle)
        const openSign = room.doorSide === "south" ? 1 : -1;
        doorEntries.push({
          roomId: room.id,
          pivot,
          hitMesh: doorMesh,
          open: false,
          angle: 0,
          targetAngle: 0,
          openSign
        });

        // Subtle overhead status plaque
        const plaqueColor = room.status === "available" ? 0x2f7d4d : (room.status === "limited" ? 0xc0771e : 0xa63c32);
        addBox(fg, 0.24, 0.08, 0.04, new THREE.MeshStandardMaterial({ color: plaqueColor, roughness: 0.4 }), room.x + doorW / 2 + 0.18, yBase + 1.55, wallZ + (room.doorSide === "south" ? 0.08 : -0.08), false, false);

        // Populate sculpted interior furniture
        populateFurniture(fg, room, yBase);
      });

      buildingGroup.add(fg);
    });

    // Build Continuous Walkable U-Turn Staircase on East Side (+X)
    buildUTurnStairs(buildingGroup, spec, oakFloorMat, darkMetal);

    // Pitched Terracotta Roof (toggled via Cutaway Roof / Stage 2 & 3)
    const roofPeak = 1.65;
    const roofL = new THREE.Mesh(new THREE.BoxGeometry(W + 1.1, 0.18, D * 0.62), roofMat);
    roofL.position.set(0, FH * 2 + 0.55, -D * 0.25);
    roofL.rotation.x = 0.28;
    roofL.castShadow = true;
    roofGroup.add(roofL);

    const roofR = new THREE.Mesh(new THREE.BoxGeometry(W + 1.1, 0.18, D * 0.62), roofMat);
    roofR.position.set(0, FH * 2 + 0.55, D * 0.25);
    roofR.rotation.x = -0.28;
    roofR.castShadow = true;
    roofGroup.add(roofR);

    addBox(roofGroup, W + 1.15, 0.22, 0.22, wallTrimMat, 0, FH * 2 + roofPeak - 0.34, 0, true, false);
    buildingGroup.add(roofGroup);

    scene.add(buildingGroup);
  }

  function buildUTurnStairs(parent, spec, treadMat, railMat) {
    const g = new THREE.Group();
    const FH = spec.floorHeight;
    const midY = FH / 2;
    const stepsPerFlight = 8;
    const startX = spec.stairX - 0.85;
    const flightLen = 2.6;
    const treadD = flightLen / stepsPerFlight;

    // Flight 1: Ground -> Mid-landing (z goes from +0.8 to -1.8 along lane x = stairX - 0.45)
    for (let i = 0; i < stepsPerFlight; i++) {
      const h = (i + 1) * (midY / stepsPerFlight);
      const z = 1.15 - i * treadD;
      addBox(g, 0.92, h, treadD * 0.94, treadMat, startX + 0.4, h / 2, z, true, true);
    }
    // Mid-landing platform connecting both flights
    addBox(g, 2.05, 0.14, 1.05, treadMat, spec.stairX, midY - 0.07, -1.65, true, true);

    // Flight 2: Mid-landing -> Floor 2 (z goes from -1.15 back to +1.45 along lane x = stairX + 0.58)
    for (let i = 0; i < stepsPerFlight; i++) {
      const topY = midY + (i + 1) * (midY / stepsPerFlight);
      const z = -1.0 + i * treadD;
      addBox(g, 0.92, 0.12, treadD * 0.96, treadMat, startX + 1.44, topY - 0.06, z, true, true);
    }

    // Center dividing handrail
    addBox(g, 0.05, 0.95, 0.05, railMat, spec.stairX + 0.08, 0.47, 1.15, false, false);
    addBox(g, 0.05, 0.95, 0.05, railMat, spec.stairX + 0.08, midY + 0.47, -1.15, false, false);
    const rail = addBox(g, 0.05, 0.06, flightLen + 0.2, railMat, spec.stairX + 0.08, midY * 0.72 + 0.7, -0.05, false, false);
    rail.rotation.x = 0.52;

    parent.add(g);
  }

  /* Continuous stair height lookup so walking up/down feels smooth */
  function getElevationAt(x, z) {
    const spec = getBranch().buildingSpec;
    if (x >= spec.stairX - 0.95 && x <= spec.stairX + 1.15 && z <= 1.55 && z >= -2.1) {
      if (z <= -1.15) return spec.floorHeight / 2;
      if (x < spec.stairX + 0.08) {
        const t = Math.max(0, Math.min(1, (1.15 - z) / 2.3));
        return t * (spec.floorHeight / 2);
      } else {
        const t = Math.max(0, Math.min(1, (z + 1.0) / 2.3));
        return spec.floorHeight / 2 + t * (spec.floorHeight / 2);
      }
    }
    return walk.floorY;
  }

  /* =========================================================================
     2D Synchronized SVG Floor Plan
     ========================================================================= */
  function renderFloorPlan() {
    const branch = getBranch();
    const spec = branch.buildingSpec;
    const floor = state.fpFloor;
    const pad = 16;
    const scale = 22;
    const vw = spec.width * scale + pad * 2;
    const vh = spec.depth * scale + pad * 2;
    const tx = x => (x + spec.width / 2) * scale + pad;
    const ty = z => (z + spec.depth / 2) * scale + pad;

    const floorRooms = branch.rooms.filter(r => r.floor === floor);
    const roomRects = floorRooms.map(r => {
      const rx = tx(r.x - r.w / 2);
      const ry = ty(r.z - r.d / 2);
      const rw = r.w * scale;
      const rh = r.d * scale;
      const isSelected = r.id === state.selectedRoomId;
      let fill = "#fff9f3";
      if (r.preset === "gym") fill = "#e7e5e4";
      else if (r.status === "available") fill = "#e7f4ec";
      else if (r.status === "limited") fill = "#fbf0df";
      else if (r.status === "full") fill = "#fae9e7";
      if (isSelected) fill = "#f6c19f";
      return `
        <g class="fp-room" data-fp-room="${r.id}">
          <rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="5" fill="${fill}" stroke="${isSelected ? "#a8552d" : "#c7a387"}" stroke-width="${isSelected ? 2.5 : 1.2}" />
          <text x="${rx + rw / 2}" y="${ry + rh / 2 - 4}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2c2019">${UI.escapeHtml(r.code)}</text>
          <text x="${rx + rw / 2}" y="${ry + rh / 2 + 8}" text-anchor="middle" font-size="7.2" fill="#5f4f45">${UI.escapeHtml(r.preset === "gym" ? "GYM" : r.type.replace("Suite", "").trim())}</text>
        </g>
      `;
    }).join("");

    // Stairwell box
    const sx = tx(spec.stairX - 0.9);
    const sy = ty(-2.1);
    const sw = 2.0 * scale;
    const sh = 3.6 * scale;
    let stepsSvg = "";
    for (let i = 0; i < 6; i++) {
      stepsSvg += `<line x1="${sx + 4}" y1="${sy + 14 + i * 11}" x2="${sx + sw / 2 - 2}" y2="${sy + 14 + i * 11}" stroke="#a8552d" stroke-width="1"/>`;
      stepsSvg += `<line x1="${sx + sw / 2 + 2}" y1="${sy + 14 + i * 11}" x2="${sx + sw - 4}" y2="${sy + 14 + i * 11}" stroke="#a8552d" stroke-width="1"/>`;
    }

    fpFloorLabel.textContent = "Lantai " + floor;
    fpBtn1.classList.toggle("active", floor === 1);
    fpBtn2.classList.toggle("active", floor === 2);

    fpWrap.innerHTML = `
      <svg viewBox="0 0 ${vw} ${vh}" id="floorplan-svg" role="img" aria-label="Floor ${floor} layout for ${UI.escapeHtml(branch.name)}">
        <rect x="${pad}" y="${pad}" width="${spec.width * scale}" height="${spec.depth * scale}" rx="7" fill="#f3e3d3" stroke="#a8552d" stroke-width="1.5"/>
        <text x="${vw / 2 - 20}" y="${ty(0) + 3}" text-anchor="middle" font-size="8" font-weight="600" fill="#8a786d" letter-spacing="1">HALLWAY</text>
        <rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="4" fill="#fae4d4" stroke="#a8552d" stroke-width="1" stroke-dasharray="3 2"/>
        ${stepsSvg}
        <text x="${sx + sw / 2}" y="${sy + 10}" text-anchor="middle" font-size="6.8" font-weight="700" fill="#85401f">U-STAIR</text>
        ${roomRects}
        <g id="fp-player-marker" style="display:none;">
          <polygon id="fp-player-cone" points="0,-16 -8,4 8,4" fill="rgba(168,85,45,0.28)"/>
          <circle r="5" fill="#a8552d" stroke="#fff" stroke-width="1.6"/>
        </g>
      </svg>
    `;

    fpWrap.querySelectorAll("[data-fp-room]").forEach(node => {
      node.addEventListener("click", () => selectRoom(node.dataset.fpRoom, true));
    });
  }

  function updateFloorPlanMarker() {
    const marker = document.getElementById("fp-player-marker");
    if (!marker || !camera) return;
    if (state.stage === "exterior") {
      marker.style.display = "none";
      return;
    }
    const spec = getBranch().buildingSpec;
    const pad = 16;
    const scale = 22;
    const px = (camera.position.x + spec.width / 2) * scale + pad;
    const py = (camera.position.z + spec.depth / 2) * scale + pad;
    const deg = -(walk.yaw * 180) / Math.PI;
    marker.style.display = "inline";
    marker.setAttribute("transform", `translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${deg.toFixed(1)})`);
  }

  /* =========================================================================
     UI Rendering & Camera Stage Transitions
     ========================================================================= */
  function renderBranchButtons() {
    branchSwitcher.innerHTML = DATA.branches.map(b => `
      <button type="button" class="exp-pill${b.id === state.branchId ? " active" : ""}" data-branch="${b.id}">
        ${UI.escapeHtml(b.shortName)}
      </button>
    `).join("");
    branchSwitcher.querySelectorAll("[data-branch]").forEach(btn => {
      btn.addEventListener("click", () => switchBranch(btn.dataset.branch));
    });
  }

  function renderRoomList() {
    const b = getBranch();
    roomCountLabel.textContent = b.rooms.length + " spaces";
    roomListMini.innerHTML = b.rooms.map(r => {
      const st = UI.statusMeta(r.status);
      return `
        <button type="button" class="room-mini-btn${r.id === state.selectedRoomId ? " active" : ""}" data-room-btn="${r.id}">
          <span>
            <strong>${UI.escapeHtml(r.label)}</strong>
            <small>Floor ${r.floor} · ${UI.formatIDR(r.price)}</small>
          </span>
          <span class="badge ${st.cls}" style="font-size:0.68rem;">${st.label}</span>
        </button>
      `;
    }).join("");
    roomListMini.querySelectorAll("[data-room-btn]").forEach(btn => {
      btn.addEventListener("click", () => selectRoom(btn.dataset.roomBtn, true));
    });
  }

  function updateInspector() {
    const b = getBranch();
    const r = getSelectedRoom();
    const badge = document.getElementById("inspector-badge");
    const title = document.getElementById("inspector-title");
    const price = document.getElementById("inspector-price");
    const desc = document.getElementById("inspector-desc");
    const chips = document.getElementById("inspector-chips");

    if (!r) {
      badge.innerHTML = `<span class="badge badge-neutral">${b.floors} Floors</span>`;
      title.textContent = b.name;
      price.textContent = b.priceRange + " / mo";
      desc.textContent = b.address;
      chips.innerHTML = b.highlights.map(h => `<li class="chip">${UI.escapeHtml(h)}</li>`).join("");
      btnToggleDoor.style.display = "none";
      btnRoomWalk.style.display = "none";
      btnInquireRoom.href = UI.buildWhatsAppUrl(`Halo Kak ${DATA.owner.name}, saya tertarik survei ${b.name} (${b.shortAddress}).`);
      return;
    }

    const st = UI.statusMeta(r.status);
    badge.innerHTML = `<span class="badge ${st.cls}">${st.label}</span>`;
    title.textContent = r.label;
    price.textContent = r.price > 0 ? UI.formatIDR(r.price) + " / month" : "Included for residents";
    desc.textContent = r.description;
    chips.innerHTML = [r.size, r.cooling, r.bathroom, ...r.amenities.slice(0, 3)].map(c => `<li class="chip">${UI.escapeHtml(c)}</li>`).join("");
    btnToggleDoor.style.display = state.hasWebGL ? "inline-flex" : "none";
    btnRoomWalk.style.display = state.hasWebGL ? "inline-flex" : "none";
    btnRoomWalk.textContent = state.roomWalkMode ? "360° Cutaway" : "Eye-Level Walk";
    btnInquireRoom.href = UI.buildWhatsAppUrl(`Halo Kak ${DATA.owner.name}, saya baru melihat ${r.label} di 3D Explorer (${b.name}, ${UI.formatIDR(r.price)}/bulan). Apakah masih tersedia?`);
  }

  function applyVisibility() {
    if (!state.hasWebGL || !buildingGroup) return;
    const hideRoof = state.roofCutaway || state.stage !== "exterior" || state.floorFilter !== "all";
    roofGroup.visible = !hideRoof;
    if (state.floorFilter === "1") {
      floorGroups[1].visible = true;
      floorGroups[2].visible = false;
    } else if (state.floorFilter === "2") {
      floorGroups[1].visible = true;
      floorGroups[2].visible = true;
    } else {
      floorGroups[1].visible = true;
      floorGroups[2].visible = true;
    }
    exteriorShellGroup.visible = state.stage === "exterior" && !state.roofCutaway;
    toggleRoofBtn.classList.toggle("active", hideRoof);
    toggleRoofBtn.textContent = hideRoof ? "Show Roof" : "Cutaway Roof";
  }

  function setStage(stage) {
    state.stage = stage;
    stageSwitcher.querySelectorAll("[data-stage]").forEach(b => b.classList.toggle("active", b.dataset.stage === stage));

    const branch = getBranch();
    const spec = branch.buildingSpec;
    const isWalk = stage === "hallway" || (stage === "room" && state.roomWalkMode);
    touchDpad.classList.toggle("visible", isWalk);

    if (stage === "exterior") {
      state.roomWalkMode = false;
      hudHelp.innerHTML = "<strong>Drag</strong> to orbit · <strong>Scroll</strong> to zoom · <strong>Click doors</strong> to swing open";
      if (state.hasWebGL) {
        controls.enabled = true;
        camera.position.set(13.5, 11.2, 16.5);
        controls.target.set(0, 2.5, 0);
        controls.update();
      }
    } else if (stage === "hallway") {
      state.roomWalkMode = false;
      hudHelp.innerHTML = "<strong>WASD / Arrows</strong> to walk hallway &amp; U-turn stairs · <strong>Drag</strong> to look around";
      if (state.hasWebGL) {
        controls.enabled = false;
        const fl = state.fpFloor === 2 ? 2 : 1;
        walk.floorY = (fl - 1) * spec.floorHeight;
        walk.pos.x = fl === 1 ? 2.4 : 2.1;
        walk.pos.z = 0;
        walk.pos.y = walk.floorY + 1.55;
        walk.yaw = Math.PI / 2; // look West down hallway
        walk.pitch = -0.04;
      }
    } else if (stage === "room") {
      if (!state.selectedRoomId) {
        state.selectedRoomId = branch.rooms[0].id;
      }
      const r = getSelectedRoom();
      state.fpFloor = r.floor;
      renderFloorPlan();
      renderRoomList();
      updateInspector();

      if (state.hasWebGL) {
        const yBase = (r.floor - 1) * spec.floorHeight;
        // Auto-open door when entering a room
        const dEntry = doorEntries.find(d => d.roomId === r.id);
        if (dEntry) {
          dEntry.open = true;
          dEntry.targetAngle = dEntry.openSign * 1.48;
        }
        if (state.roomWalkMode) {
          hudHelp.innerHTML = "<strong>WASD / Arrows</strong> to free-walk inside room · <strong>Drag</strong> to look 360°";
          controls.enabled = false;
          walk.floorY = yBase;
          walk.pos.x = r.x;
          walk.pos.z = r.z + (r.doorSide === "south" ? 1.15 : -1.15);
          walk.pos.y = yBase + 1.55;
          walk.yaw = r.doorSide === "south" ? 0 : Math.PI;
          walk.pitch = -0.06;
        } else {
          hudHelp.innerHTML = "<strong>360° Cutaway:</strong> Drag to inspect room · <strong>Click door</strong> to toggle";
          controls.enabled = true;
          camera.position.set(r.x + 2.8, yBase + 4.4, r.z + (r.doorSide === "south" ? 4.1 : -4.1));
          controls.target.set(r.x, yBase + 0.9, r.z);
          controls.update();
        }
      }
    }

    applyVisibility();
    updateInspector();
  }

  function selectRoom(roomId, enterStage) {
    const r = getBranch().rooms.find(item => item.id === roomId);
    if (!r) return;
    state.selectedRoomId = r.id;
    state.fpFloor = r.floor;
    if (r.floor === 1 && state.floorFilter === "2") state.floorFilter = "all";
    renderFloorPlan();
    renderRoomList();
    updateInspector();
    if (enterStage) {
      setStage("room");
    }
  }

  function switchBranch(branchId) {
    state.branchId = branchId;
    state.selectedRoomId = null;
    state.fpFloor = 1;
    state.floorFilter = "all";
    floorSwitcher.querySelectorAll("[data-floor]").forEach(b => b.classList.toggle("active", b.dataset.floor === "all"));
    renderBranchButtons();
    renderFloorPlan();
    renderRoomList();
    if (state.hasWebGL) {
      buildBranchScene(getBranch());
    }
    setStage("exterior");
  }

  /* =========================================================================
     Three.js Engine Initialization & Animation Loop
     ========================================================================= */
  function initThree() {
    if (typeof window.THREE === "undefined" || typeof THREE.OrbitControls === "undefined") {
      fallbackEl.classList.add("visible");
      state.hasWebGL = false;
      return;
    }

    try {
      scene = new THREE.Scene();
      scene.background = new THREE.Color(0xf6ebe0);
      scene.fog = new THREE.Fog(0xf6ebe0, 26, 62);

      const w = container.clientWidth || 800;
      const h = container.clientHeight || 540;
      camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 120);
      camera.position.set(13.5, 11.2, 16.5);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
      if (THREE.ACESFilmicToneMapping) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.06;
      }

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      controls = new THREE.OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.minDistance = 2.6;
      controls.maxDistance = 38;

      // Soft warm architectural lighting
      const hemi = new THREE.HemisphereLight(0xfff6ec, 0xd8b79e, 0.85);
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfff1de, 0.95);
      sun.position.set(14, 22, 12);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 2;
      sun.shadow.camera.far = 55;
      const d = 14;
      sun.shadow.camera.left = -d;
      sun.shadow.camera.right = d;
      sun.shadow.camera.top = d;
      sun.shadow.camera.bottom = -d;
      sun.shadow.bias = -0.0005;
      scene.add(sun);

      const bounce = new THREE.DirectionalLight(0xf6c19f, 0.35);
      bounce.position.set(-10, 8, -10);
      scene.add(bounce);

      raycaster = new THREE.Raycaster();
      pointer = new THREE.Vector2();
      textures = createTextures();

      state.hasWebGL = true;
      fallbackEl.classList.remove("visible");

      buildBranchScene(getBranch());
      attachCanvasInteractions();

      window.addEventListener("resize", onResize);
      animate();
    } catch (err) {
      console.warn("WebGL init error:", err);
      state.hasWebGL = false;
      fallbackEl.classList.add("visible");
    }
  }

  function onResize() {
    if (!renderer || !camera) return;
    const w = container.clientWidth || 800;
    const h = container.clientHeight || 540;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function attachCanvasInteractions() {
    const dom = renderer.domElement;
    let downPos = { x: 0, y: 0 };

    dom.addEventListener("pointerdown", e => {
      downPos = { x: e.clientX, y: e.clientY };
      if (!controls.enabled) {
        walk.dragging = true;
        walk.lastX = e.clientX;
        walk.lastY = e.clientY;
      }
    });

    window.addEventListener("pointermove", e => {
      if (walk.dragging && !controls.enabled) {
        const dx = e.clientX - walk.lastX;
        const dy = e.clientY - walk.lastY;
        walk.lastX = e.clientX;
        walk.lastY = e.clientY;
        walk.yaw -= dx * 0.0055;
        walk.pitch = Math.max(-0.65, Math.min(0.65, walk.pitch - dy * 0.0045));
      }
    });

    window.addEventListener("pointerup", e => {
      walk.dragging = false;
      // Treat as click if minimal drag
      if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) < 6) {
        const rect = dom.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);

        const doorHits = raycaster.intersectObjects(doorEntries.map(d => d.hitMesh), false);
        if (doorHits.length > 0) {
          const rid = doorHits[0].object.userData.doorRoomId;
          toggleDoor(rid);
          return;
        }
        const fHits = raycaster.intersectObjects(floorHitMeshes, false);
        if (fHits.length > 0 && state.stage === "exterior") {
          selectRoom(fHits[0].object.userData.roomId, true);
        }
      }
    });

    window.addEventListener("keydown", e => {
      const k = e.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) {
        walk.keys[k] = true;
      }
    });
    window.addEventListener("keyup", e => {
      walk.keys[e.key.toLowerCase()] = false;
    });

    touchDpad.querySelectorAll("[data-move]").forEach(btn => {
      const dir = btn.dataset.move;
      const start = (ev) => { ev.preventDefault(); walk.keys["dpad_" + dir] = true; };
      const stop = () => { walk.keys["dpad_" + dir] = false; };
      btn.addEventListener("pointerdown", start);
      btn.addEventListener("pointerup", stop);
      btn.addEventListener("pointerleave", stop);
      btn.addEventListener("pointercancel", stop);
    });
  }

  function toggleDoor(roomId) {
    const entry = doorEntries.find(d => d.roomId === roomId);
    if (!entry) return;
    entry.open = !entry.open;
    entry.targetAngle = entry.open ? entry.openSign * 1.48 : 0;
    UI.showToast(entry.open ? "Door opened" : "Door closed");
  }

  function updateWalkthrough() {
    if (controls.enabled) return;
    const speed = 0.065;
    let fwd = 0;
    let turn = 0;
    if (walk.keys["w"] || walk.keys["arrowup"] || walk.keys["dpad_forward"]) fwd += 1;
    if (walk.keys["s"] || walk.keys["arrowdown"] || walk.keys["dpad_back"]) fwd -= 1;
    if (walk.keys["a"] || walk.keys["arrowleft"] || walk.keys["dpad_left"]) turn += 1;
    if (walk.keys["d"] || walk.keys["arrowright"] || walk.keys["dpad_right"]) turn -= 1;

    walk.yaw += turn * 0.032;
    const spec = getBranch().buildingSpec;
    if (fwd !== 0) {
      const nx = walk.pos.x - Math.sin(walk.yaw) * fwd * speed;
      const nz = walk.pos.z - Math.cos(walk.yaw) * fwd * speed;
      walk.pos.x = Math.max(-spec.width / 2 + 0.45, Math.min(spec.width / 2 - 0.45, nx));
      walk.pos.z = Math.max(-spec.depth / 2 + 0.45, Math.min(spec.depth / 2 - 0.45, nz));
      if (state.stage === "hallway") {
        const elev = getElevationAt(walk.pos.x, walk.pos.z);
        walk.pos.y += (elev + 1.55 - walk.pos.y) * 0.22;
        if (elev > spec.floorHeight * 0.72) {
          walk.floorY = spec.floorHeight;
          if (state.fpFloor !== 2) { state.fpFloor = 2; renderFloorPlan(); }
        } else if (elev < spec.floorHeight * 0.28) {
          walk.floorY = 0;
          if (state.fpFloor !== 1) { state.fpFloor = 1; renderFloorPlan(); }
        }
      }
    }

    camera.position.set(walk.pos.x, walk.pos.y, walk.pos.z);
    const lookX = walk.pos.x - Math.sin(walk.yaw) * Math.cos(walk.pitch);
    const lookY = walk.pos.y + Math.sin(walk.pitch);
    const lookZ = walk.pos.z - Math.cos(walk.yaw) * Math.cos(walk.pitch);
    camera.lookAt(lookX, lookY, lookZ);
  }

  function animate() {
    animId = requestAnimationFrame(animate);
    // Smooth hinged door animations
    for (let i = 0; i < doorEntries.length; i++) {
      const d = doorEntries[i];
      if (Math.abs(d.targetAngle - d.angle) > 0.002) {
        d.angle += (d.targetAngle - d.angle) * 0.14;
        d.pivot.rotation.y = d.angle;
      }
    }
    if (controls && controls.enabled) {
      controls.update();
    } else {
      updateWalkthrough();
    }
    updateFloorPlanMarker();
    renderer.render(scene, camera);
  }

  /* =========================================================================
     Bind UI Event Listeners & Boot
     ========================================================================= */
  stageSwitcher.querySelectorAll("[data-stage]").forEach(btn => {
    btn.addEventListener("click", () => setStage(btn.dataset.stage));
  });

  floorSwitcher.querySelectorAll("[data-floor]").forEach(btn => {
    btn.addEventListener("click", () => {
      state.floorFilter = btn.dataset.floor;
      floorSwitcher.querySelectorAll("[data-floor]").forEach(b => b.classList.toggle("active", b === btn));
      if (state.floorFilter === "1" || state.floorFilter === "2") {
        state.fpFloor = Number(state.floorFilter);
        renderFloorPlan();
      }
      applyVisibility();
    });
  });

  fpBtn1.addEventListener("click", () => { state.fpFloor = 1; renderFloorPlan(); });
  fpBtn2.addEventListener("click", () => { state.fpFloor = 2; renderFloorPlan(); });
  toggleRoofBtn.addEventListener("click", () => { state.roofCutaway = !state.roofCutaway; applyVisibility(); });
  btnToggleDoor.addEventListener("click", () => { if (state.selectedRoomId) toggleDoor(state.selectedRoomId); });
  btnRoomWalk.addEventListener("click", () => { state.roomWalkMode = !state.roomWalkMode; setStage("room"); });

  const retryBtn = document.getElementById("retry-3d-btn");
  if (retryBtn) retryBtn.addEventListener("click", () => initThree());

  renderBranchButtons();
  renderFloorPlan();
  renderRoomList();
  updateInspector();
  initThree();

  if (initialRoomParam) {
    selectRoom(initialRoomParam, true);
  } else {
    setStage("exterior");
  }
})();
