E3Z KOST TEBET — STATIC WEBSITE PACKAGE (10 FILES)
==================================================

Included Files (place all 10 files at the root of your repository):
1.  index.html      — Home page (hero, branch cards, facilities, CTA)
2.  profile.html    — About E3Z, house rules, branch comparison table
3.  owner.html      — Owner profile (Annisa Nur), WhatsApp, Instagram, FAQ
4.  locations.html  — Both Tebet Barat branches, Maps links, room links
5.  explorer.html   — Interactive 3-Stage 3D Explorer & 2D SVG Floor Plan
6.  styles.css      — Shared pastel-orange soft minimalist design system
7.  data.js         — CENTRAL CONFIG (edit prices, rooms, rules, owner here)
8.  site.js         — Shared nav, FAQ accordion, WhatsApp links, hydration
9.  explorer.js     — Three.js 3D scenes (Outside -> Hallway -> 360° Room) + 2D Plan
10. README.txt      — This setup & deployment guide

What's Upgraded in the 3D Explorer:
- Sculpted, non-boxy geometry: beveled rounded furniture, curved tubular
  chair frames, scooter handlebars, squat rack bars, turned lamps, ceramic
  vases, rolled yoga mat, pillows, bolsters, tufted headboard, roster
  breeze-block screen, teak wood louvers, and procedural wood/tile/linen/
  asphalt/rubber/artwork canvas textures with soft shadows.
- 3-Stage Seamless Journey:
  1) Outside (Street View): Golden-hour Tebet street with trees, carport,
     2 sculpted scooters, open slatted gate, glowing sign, and "Enter Building".
  2) Inside Hallway: First-person walkthrough with drag-to-look, WASD/Arrows,
     tap-to-walk on the floor, mobile D-pad, water dispenser nook, 1F/2F
     switcher, and clickable room doors with availability dots.
  3) Room 360° View: Smart 360° Cutaway (outer walls automatically drop to
     a clean sill when between camera and room center) + Inside Eye-Level
     mode, quick camera pills, floating numbered labels (Labels ON/OFF),
     direct clicking on any 3D object, and an Item Details Card explaining
     what every piece of furniture/gym equipment is for (with Prev/Next tour).
- Built-in 2D SVG Floor Plan toggle (and automatic fallback if WebGL or CDN
  is unavailable).

How to Update Prices, Rooms & Owner Info:
- Open `data.js` in any text editor (or directly on GitHub).
- Update `brand.owner` for contact details, or `branches[i].rooms` for
  status ("available" / "occupied" / "facility"), price, width, depth,
  and summary text.
- Note: Sample prices, room dimensions, and availability should be confirmed
  with the owner before publishing.

How to Deploy to GitHub Pages (No package.json / No Build Step Needed):
1. Upload all 10 files directly to the root folder of your repository
   (e.g., `e3zkost/tebet`).
2. Make sure `index.html` is at the top level (not inside a nested subfolder).
3. Go to Settings -> Pages in your GitHub repository.
4. Under Build and deployment -> Source, select "Deploy from a branch".
5. Choose branch `main` and folder `/(root)`, then click Save.
6. Wait 1–2 minutes and refresh Settings -> Pages to open your live link!

Alternative Free Hosts:
- Netlify Drop: drag the extracted folder onto app.netlify.com/drop
- Cloudflare Pages: upload the folder directly in Direct Upload mode
