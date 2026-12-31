====================================================================
E3Z KOST TEBET — MULTI-PAGE WEBSITE + 3D EXPLORER PACKAGE (v4)
====================================================================

Thank you for using the E3Z Kost Tebet website package. All 10 files
live cleanly at the root of this archive — no build step, npm install,
or bundler is required.

PACKAGE CONTENTS (10 ROOT FILES)
--------------------------------
1. index.html      - Landing page with hero preview, branch cards,
                     featured rooms, facilities, and FAQ accordion.
2. profile.html    - Branch filter, room cards, comparison matrix,
                     and house rules.
3. owner.html      - Owner profile (Annisa Nur) & prefilled WhatsApp
                     booking inquiry builder.
4. locations.html  - Full Tebet Barat street addresses, copy buttons,
                     embedded maps, and nearby commute landmarks.
5. explorer.html   - Interactive 3-stage 3D Explorer & synced 2D SVG
                     floor plan fallback.
6. styles.css      - Pastel orange soft minimalist design system
                     (#fdf8f3 background, #f6c19f peach, #a8552d
                     terracotta; Fraunces + Inter fonts).
7. data.js         - CENTRAL CONFIGURATION FILE for all property info,
                     prices, room statuses, rules & owner WhatsApp.
8. site.js         - Shared navigation, footer, mobile menu, WhatsApp
                     CTA links & dynamic page renderers.
9. explorer.js     - Three.js r147 3D engine with procedural PBR
                     textures, continuous 2-story hallway & U-turn
                     stairs, inward-swinging clickable doors, room
                     presets (tipe-a, tipe-b, exclusive, gym), and
                     real-time synced 2D SVG floor plan.
10. README.txt     - This setup & deployment guide.

HOW TO EDIT PRICES, STATUSES & BRANCH DETAILS
---------------------------------------------
Open `data.js` in any text editor (or directly on GitHub). You only
need to edit this single file — changes update every page AND the
3D Explorer + 2D floor plan automatically:
  * status: 'available' | 'limited' | 'full'
  * price:  monthly rate in Rupiah (integer, e.g. 1350000)
  * owner.whatsappNumber: country-code format (e.g. "6289527862779")
  * branches[].address / shortAddress / highlights

LOCAL TESTING
-------------
Option A: Double-click `index.html` to open directly in your browser.
Option B (recommended for best font/module behavior):
  python -m http.server 8000
  Then visit http://localhost:8000/

DEPLOYMENT OPTIONS (FREE STATIC HOSTING)
----------------------------------------
1. GitHub Pages (shodeqq/e3zkostebet or E3Z-Kost/tebet):
   - Upload all 10 files at the REPOSITORY ROOT (not inside a subfolder).
   - Go to Repository Settings -> Pages.
   - Under Build and deployment -> Source: Deploy from a branch.
   - Select Branch: `main` and Folder: `/ (root)`, then click Save.

2. Netlify Drop:
   - Extract this ZIP to a folder on your computer.
   - Drag the extracted folder onto https://app.netlify.com/drop.

3. Cloudflare Pages:
   - Connect your GitHub repo (shodeqq/e3zkostebet or E3Z-Kost/tebet),
     leave build command blank, set output directory to `/`, and deploy.

3D EXPLORER ARCHITECTURE NOTES
------------------------------
- Pins Three.js r147 UMD + global OrbitControls via jsDelivr with an
  automatic unpkg fallback (r147 is the last release shipping non-module
  `examples/js/controls/OrbitControls.js`).
- All floor tiles, oak wood planks, plaster stucco, woven fabrics,
  roof shingles, and rubber gym textures are generated procedurally on
  offscreen canvases, so zero external image files can break.
- If opened offline or on a device without WebGL, `explorer.html`
  gracefully presents the interactive 2D SVG floor plan fallback.

====================================================================
