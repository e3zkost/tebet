=====================================================================
E3Z KOST TEBET — WEBSITE PACKAGE (10 FILES)
=====================================================================

Included files (upload ALL 10 directly to the root of your repo):
  1. index.html      -> Interactive 5-slide guided welcome journey:
                        (1) Time-aware greeting + vibe picker
                        (2) Slide to explore E3Z Kost branches
                        (3) Meet the owner (Annisa Nur)
                        (4) Interactive room types & filters + modal
                        (5) 3D walkthrough launch portal
  2. profile.html    -> Normal website: About E3Z Kost, facilities, rules
  3. owner.html      -> Normal website: Owner profile, FAQ, WhatsApp builder
  4. locations.html  -> Normal website: Addresses, Google Maps & comparison table
  5. explorer.html   -> Full interactive 3D Explorer (Three.js r188) + 2D floor plan
                        Includes persistent "← Back to Website" buttons
  6. styles.css      -> Pastel orange minimalist joyful design system
  7. data.js         -> EDIT ALL PRICES, ROOMS, STATUS, PHONE & LINKS HERE
  8. site.js         -> Shared navigation, EN/ID language switch, slide deck & UI
  9. explorer.js     -> Interactive 3D building engine + synced 2D SVG floor plan
 10. README.txt      -> This deployment & editing guide

---------------------------------------------------------------------
HOW TO PUBLISH WITHOUT YOUR PERSONAL NAME IN THE URL (FREE!)
---------------------------------------------------------------------
Option A — GitHub Organization (recommended for .github.io)
  1. Sign in to GitHub (or your partners' new account) and click "+"
     -> "New organization" -> choose the Free plan.
  2. Name the organization e.g.  e3zkostebet
  3. Create a PUBLIC repository named:  e3zkostebet.github.io
  4. Upload all 10 files (extracted from the ZIP, NOT the ZIP itself)
     into the root of that repository.
  5. Go to Settings -> Pages -> Source: "Deploy from a branch"
     -> Branch: main / (root) -> Save.
  6. Live address: https://e3zkostebet.github.io

Option B — Netlify (fastest drag-and-drop or GitHub sync)
  - Connect your GitHub repo on netlify.com and rename your site to
    e3zkostebet -> https://e3zkostebet.netlify.app

Option C — Cloudflare Pages
  - Connect your GitHub repo on pages.cloudflare.com and pick project
    name e3zkostebet -> https://e3zkostebet.pages.dev

---------------------------------------------------------------------
IMPORTANT NOTE ABOUT 3D EXPLORER
---------------------------------------------------------------------
Because explorer.html uses modern ES Modules (Three.js 0.188.0 via CDN),
opening explorer.html by double-clicking it offline (file://) may be
blocked by browser CORS security. Once uploaded to GitHub Pages, Netlify,
Cloudflare Pages, or served via a local server (e.g. `python -m http.server`),
the full 3D WebGL view loads automatically. The interactive 2D floor plan
works everywhere!

---------------------------------------------------------------------
BEFORE SHARING PUBLICLY
---------------------------------------------------------------------
Open data.js in any text editor and double-check:
  - Room status values ("available", "limited", "full")
  - Room prices marked with isSample: true (especially A+ AC and Exclusive rooms)
  - WhatsApp number (currently 0895-2786-2779 -> 6289527862779)
  - Google Maps links and branch addresses
=====================================================================
