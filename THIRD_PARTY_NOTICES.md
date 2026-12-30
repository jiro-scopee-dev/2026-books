# Third-party notices

The project source depends on open-source packages listed in `package.json` and
`package-lock.json`. Their licenses remain their own.

## Mint Three.js Skills

The repository vendors Mint Three.js Skills under
`.agents/skills/mint-threejs-skills`. Its MIT license is included at
`.agents/skills/mint-threejs-skills/LICENSE`.

## Upstream projects

Parts of this repository derive from the following projects:

- [AD757/3D-Book-threejs](https://github.com/AD757/3D-Book-threejs) — a 3D
  animated book built with Three.js, React, and Tailwind CSS. The 3D book
  viewer under `book-viewer/` is built on its base code (book geometry, page
  bending, page-flip audio, rotate/zoom, and page navigation), with content
  and additions of our own. Used here with credit to the original author.

- [GithubAnant/bookshelf](https://github.com/GithubAnant/bookshelf) — a
  performance-optimized fork of
  [mintdotgg/bookshelf](https://github.com/mintdotgg/bookshelf), an
  interactive Three.js editorial bookshelf. The shelf application in this
  repository derives from it.

Neither upstream repository includes an explicit license file. This project
credits them as the origin of code and ideas it uses and does not claim those
projects under this repository's MIT license. Their authors retain all rights
to their work.

## Runtime libraries, data, and fonts

Three.js is distributed under the MIT License. The Inter and Newsreader font
packages are distributed under the SIL Open Font License 1.1. Sharp is
distributed under the Apache License 2.0; its platform packages can include
libvips under the GNU Lesser General Public License 3.0 or later. Caniuse data
used by the build toolchain is distributed under Creative Commons Attribution
4.0. All dependencies retain their upstream copyright notices and license
terms.

## Demo catalog and marks

The demo catalog refers factually to Stripe Press books and links to their
official product pages. Stripe, Stripe Press, the Stripe word mark, book titles,
cover designs, and related marks and artwork belong to their respective owners.
The project is independent and is not endorsed by Stripe.

The project license does not grant rights to third-party trademarks, book
covers, book text, PDFs, website source, compiled JavaScript, or 3D assets.

## Excluded local assets

`public/assets/stripe-press/` is intentionally gitignored. A contributor may
keep separately licensed local files there for private development, but those
files are not part of this repository and must not be included in a release or
deployment without permission from the relevant rights holders.
