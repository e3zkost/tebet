E3Z KOST TEBET — STATIC WEBSITE PACKAGE v4 (10 FILES)
=====================================================

Included Files (place all 10 files directly at the root of your repository):
1.  index.html      — Home page (hero, owner tenure badge, branch cards, facilities, CTA)
2.  profile.html    — About E3Z, house rules, branch comparison table
3.  owner.html      — Owner profile (Annisa Nur), auto-calculated tenure, WhatsApp, Instagram, FAQ
4.  locations.html  — Both Tebet Barat branches, Maps links, room links
5.  explorer.html   — Interactive 3-Stage 3D Explorer & 2D SVG Floor Plan
6.  styles.css      — Shared pastel-orange soft minimalist design system (+ v4 stair/toast styles)
7.  data.js         — CENTRAL CONFIG (edit owner info, foundedYear, prices, rooms, rules here)
8.  site.js         — Shared nav, FAQ accordion, owner tenure calculation, WhatsApp links
9.  explorer.js     — Three.js 3D scenes (Outside -> Hallway + U-turn Stairs -> 360°/Walkable Room)
10. README.txt      — This setup, editing & deployment guide

What's New in v4:
- Natural touch/mouse swipe direction fixed in Hallway & Inside Room views (drag right
  pulls the scene right like Street View; drag down pulls ceiling down).
- Inward-swinging room doors fixed for both left and right corridor walls, with warm
  recessed interior doorway depth behind each door frame.
- Walkable 2-story U-turn staircase connecting 1F and 2F inside the hallway stairwell
  bay (walk step-by-step via WASD / D-pad / tap-to-walk on treads, OR tap the floating
  "Stairs to 2F / 1F" shortcut pin or top 1F/2F toolbar buttons).
- Walkable Inside Eye-Level Room mode with real-time furniture & wall collision detection
  (WASD / D-pad / tap-to-walk around beds, desks, wardrobes, bathrooms, and gym gear).
- Paired procedural PBR bump maps (oak, planks, ceramic tiles, bath tiles, stucco,
  gym rubber, quilted mattress) + soft radial contact shadows under major props.
- Calibrated 3-point lighting rig (hemisphere + key sun + cool fill + warm rim light)
  with mobile-adaptive pixel ratio & shadow resolution (1024px mobile / 2048px desktop).
- Configurable owner tenure (`foundedYear` in `data.js`) and direct "← Main Site"
  button inside the 3D Explorer toolbar.

How to Update Prices, Rooms, Owner Info & Tenure:
- Open `data.js` in any text editor (or edit directly on GitHub).
- Set `brand.owner.foundedYear` to a 4-digit year (e.g., `2021`) to auto-calculate
  years of management on `index.html` and `owner.html`. Leave `null` until confirmed.
- Edit `branches[i].rooms` for status ("available" / "occupied" / "facility"), price,
  width, depth, and summary text.
- Note: Sample prices, room dimensions, and availability should be confirmed with
  the owner before publishing.

How to Deploy to GitHub Pages (No package.json / No Build Step Needed):
1. Extract this ZIP and upload all 10 files directly to the root folder of your
   GitHub repository (e.g., `E3Z-Kost/tebet` or `shodeqq/e3zkostebet`).
2. Confirm `index.html` is at the top level (NOT inside a nested folder).
3. Go to Settings -> Pages in your repository.
4. Under Build and deployment -> Source, select "Deploy from a branch".
5. Choose branch `main` and folder `/(root)`, then click Save.
6. Wait 1-2 minutes and refresh Settings -> Pages to open your live site.

Custom Domain (`e3zkostebet.com`) & Fixing `InvalidDNSError`:
- This ZIP intentionally omits a hardcoded `CNAME` file so your default `github.io`
  preview always works cleanly. Once DNS is ready, add `e3zkostebet.com` inside
  GitHub Settings -> Pages -> Custom domain (GitHub creates the `CNAME` file automatically).
- At your domain registrar DNS panel, configure:
  * 4 apex `A` records (`@`):
      185.199.108.153
      185.199.109.153
      185.199.110.153
      185.199.111.153
  * `www` `CNAME` record pointing to `<your-username>.github.io` (e.g. `e3z-kost.github.io`)
  * Remove conflicting `AAAA`, wildcard, or URL-redirect records on `@` / `www`.
  * Lower TTL to 300-600s while testing; verify domain ownership under Account/Org
    Settings -> Pages -> Verified domains (TXT record).
- If GitHub caches `InvalidDNSError`, remove the custom domain in Settings -> Pages,
  save, wait a minute (or longer if stuck), re-enter `e3zkostebet.com`, and save again.
  Enable "Enforce HTTPS" once the DNS check turns green and TLS is issued.

Alternative Free Hosts:
- Netlify Drop: drag the extracted folder onto app.netlify.com/drop
- Cloudflare Pages: upload the extracted folder in Direct Upload mode
