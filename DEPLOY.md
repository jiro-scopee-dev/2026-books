# Deploy (Vercel)

Full source: bookshelf (storage) + book-viewer (viewing), 12 books, Christmas last.

1. Unzip. Import the unzipped folder root into Vercel (or drag the folder).
2. Framework preset: Other / null (vercel.json already sets this).
3. Install command: `npm ci`  ·  Build command: `npm run build:vercel`
4. Node >= 22.13 (see package.json engines).
5. Assets are separate files under `public/` (books/, book/, textures/, audios/) — no blobs.

Rebuild the book viewer only if you change it: see INTEGRATION.md.
