# Combined site (Saki, 2026-12-30)
- Shelf (this repo, GithubAnant/bookshelf) = storage only: one book.
- Book viewer = first project (AD757/3D-Book-threejs based merry-christmas-card),
  source copied literal into `book-viewer/`, built with Vite `base: '/book/'`.
- Open button on the shelf -> `/book/` -> first project's viewing style.
- Built viewer output lives in `public/book/` (+ `public/textures/`, `public/audios/`
  at the absolute paths the viewer code already uses). Separate asset files, no blobs.
- Rebuild viewer: `cd book-viewer && npm ci && npm run build`, then copy
  `dist/index.html` + `dist/assets` to `../public/book/`, `dist/textures` and
  `dist/audios` to `../public/`.
- Only additions: Open button/flow, cover image from the book, back-to-shelf link,
  one-book catalog/content. ShelfEngine and book mechanics untouched.
- Transition layer (2026-12-30): Open lifts/scales the cover with camera-push
  (canvas scale/blur), warm backdrop crossfade to viewer colours, cover
  continuity overlay in viewer index.html, reverse on back-to-shelf
  (/?from=book). Prefetch /book/, reduced-motion respected. Engines untouched.
- 2026 compilations (each zip = one book, Christmas last): Dagat na una
  (42p), Dagat Oct 25 (44p), Dec 4 2026 Dagat (25p + generated back),
  Dec 19 Baguio (25p + generated back), Merry Christmas last. Viewer
  selects book via /book/?book=<id>; pages are separate JPGs under
  public/books/<id>/ (originals, 1200x1800), paired into sheets.
  A Jsign watermark overlay in viewer UI.
- Added Nov 13 2026 (5p), Dec 7 Luelco (49p), Dec 20 iPhone shots (50p).
  Final order: Dagat na una, Dagat Oct 25, Nov 13 2026, Dec 4 2026 Dagat,
  Dec 7 Luelco, Dec 19 Baguio, Dec 20 iPhone shots, Merry Christmas last.
- Added Spiderman (29p, undated), Oct 17 (24p), Nov 28 Eco Park (3p),
  Nov 29 Lighting sa Plaza (16p). Sorted by date, Christmas last:
  Dagat na una (undated, first), Spiderman (undated), Oct 17, Dagat Oct 25,
  Nov 13, Nov 28, Nov 29, Dec 4, Dec 7, Dec 19, Dec 20, Merry Christmas.
- Proper covers (2026-12-30, Saki style: small title, BIG date): scripts/make-covers.py
  generates public/books/<id>/cover.jpg + back.jpg (1200x1800, NO picture (Saki: no picture muna),
  small title top, BIG date centered, A Jsign small; coverImage ?v=2 cache-bust) for the 11 compilation books;
  Christmas keeps his cover. Shelf coverImage + viewer cover use cover.jpg; viewer
  prepends cover sheet, designed back.jpg last. Cream spine/back in catalog.
- Dates confirmed (2026-12-30): Dagat na una July 5, 2026; Spiderman Aug 2, 2026;
  Oct 17, Dagat Oct 25 (Dagat Oct 22 skipped, video only — no book), Nov 13/28/29,
  Dec 4/7/19/20; Christmas last. No-picture covers regenerated big-date, coverImage ?v=3.
