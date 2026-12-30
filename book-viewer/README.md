# Merry Christmas Card — HI BABI!!

Saki's handmade Christmas pop-up card, digitalized as a 3D book website.
Built on the exact base code of AD757/3D-Book-threejs
(https://github.com/AD757/3D-Book-threejs) — React + three.js / React Three
Fiber + Tailwind + Vite. Book geometry, page bending, page-flip audio,
rotate/zoom and nav kept; content changed to the card: cover, inside pages
with polaroids + handwritten notes, accordion tree page, gallery pages with
all 48 photos, letter, envelope/pocket, back cover. Additions: left/right
screen tap zones + swipe, "A Jsign" watermark on every page, real loading
progress bar. Personal use.

All assets are separate files in public/ (public/textures/*.jpg,
public/audios/page-flip.mp3) — no base64 blobs. Page textures are generated
from the original photos by scripts/make-textures.py.

## Deploy on Vercel
1. Unzip, drag the merry-christmas-card folder into vercel.com/new
   (or push to GitHub and Import).
2. Framework preset: Vite (auto-detected).
3. Build command: npm run build · Output directory: dist (defaults).

## Run locally
npm install
npm run dev
