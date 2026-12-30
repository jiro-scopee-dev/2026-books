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
- Letters quest (2026-12-30, Saki): intro (Opening… / Hi Babi: Our Memories /
  From Jearo, slow anticipation settle + snow, tap to skip) -> real cover-decode
  loading bar -> shelf + task prompt; persistent Letters n/12 counter (shelf +
  viewer, localStorage hi-babi-letters-v1). Each of 12 books has a paper-clipped
  note in the viewer; tap unfolds the verbatim letter (app/letters-data.ts +
  book-viewer/src/letters-data.js, generated from ~/workspace/bookshelf/letters-final.md)
  and marks it collected. 12/12 unlocks cutscene (?reveal=final: Christmas book,
  then one more book arcs in) and a 13th shelf book "Happy New Year"
  (public/books/final-letter/cover.jpg+back.jpg, no-picture big-title style)
  containing only the final letter: real three.js pen (primitives) writes it
  word by word on a canvas-texture paper (Caveat font, @fontsource/caveat),
  3-5 random mistakes per play scratched out, 1x/2x + skip + replay,
  reduced-motion shows finished letter. Motion tokens/easing per Saki's
  professional-animation-quality-standards.md; preview screenshots in
  ~/workspace/bookshelf/preview/letters/. No zip yet — preview first.
- Pen correction style (2026-12-30, Saki): each mistake misspells the actual
  next word, pen pauses, scratches the misspelling out (light 2-stroke
  scribble, wrong spelling still readable), then writes the proper spelling
  immediately beside it; both stay visible on the finished/reduced-motion
  letter. Layout reserves misspelling+correct width before wrapping.
  Preview: preview/letters/11-pen-mistake-correction.png,
  12-final-letter-corrections.png. QA params: ?seed=&mistake=N&hold=1 / ?done=1.
- Note between pages + close fix (2026-12-30, Saki): clipped note moved from
  right edge to peeking out at the top of the center fold, bottom tucked
  behind page-edge strip (nudged onto cover/back top near spine when closed).
  Bug root cause: letter overlay inherited pointer-events:none from UI shell,
  taps fell through to page-flip zones. Fix: overlay portaled to body,
  pointer-events:auto, all pointer/touch/click/wheel stopped, tap zones
  disabled + go() guarded while letter open (letterOpenAtom), close via
  48px X / Fold it back / tap outside / Esc, fold-back close animation.
  Verified Playwright touch 390x844 + mouse 1280x800, 29 checks ALL PASS
  (open/close every path, page index + counter unchanged). Preview:
  preview/letters/13-note-between-pages-phone.png, 13a-...-phone-cover.png,
  14-note-between-pages-pc.png, 15-letter-open-close-phone.png,
  16-letter-open-pc.png. No zip yet — preview first.
- Notes randomly in pages (2026-12-30, Saki): each book's clipped letter is
  tucked between a random pair of pages — fixed fraction per book id in
  Letters.jsx NOTE_SPREAD_FRACTION (stable across reloads, early/middle/late
  mix, exact page never shown in UI). Note peeks out (peek-in animation with
  anticipation/overshoot, reduced-motion safe) only on its spread, hidden on
  cover/other spreads/back; collected state shows on revisit. Hints updated:
  shelf caption + task prompt + viewer footer "a letter is tucked somewhere
  in this book — keep flipping". Assigned spreads (PAGE x / sheets, for
  Saki testing only): dagat-na-una 15/22, spiderman 4/15, oct-17 10/13,
  dagat-oct-25 10/23, nov-13 2/3, nov-28 1/2, nov-29 6/9, dec-4 4/13,
  dec-7 14/25, dec-19 11/13, dec-20 5/26, christmas 5/10. Verified
  Playwright phone touch 390x844 + PC 1280x800 (absent wrong spread, present
  its spread in 4 books, open/close no flip, counter, collected revisit),
  viewer build + build:vercel pass. Preview: preview/letters/17-note-random-page-*.png.
  No zip yet — preview first.
- Cutscene upgrade (Saki): collecting 12th letter -> 12 clipped notes scatter
  in a ring, assemble (anticipation/arc/stagger) into a stack, form the 13th
  book with decaying screen shake + letterbox caption "Something's new is
  here…" + sparkle burst + page-flip sound, settle beside Christmas book,
  Open/See-on-shelf. Tap/Skip skips; reduced-motion = settled, no shake.
  QA replay: /?reveal=final&cutscene=0..4 freezes a phase.


## V3 deploy (2026-12-30)
Includes 13th-book cutscene: 12 notes assemble, screen shake, "Something's new is here…" caption. Unzip, import/drag the 2026-books-letters-v3 folder at vercel.com/new. Framework Other/null, install npm ci, build npm run build:vercel, no output directory (Vercel/Nitro preset), Node >=22.13.
