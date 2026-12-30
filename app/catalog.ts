export type BookMotif =
  | "lattice"
  | "corrosion"
  | "efficiency"
  | "network"
  | "boom"
  | "organization"
  | "schematic"
  | "flight"
  | "circuit"
  | "orbit"
  | "branches"
  | "wave"
  | "runner"
  | "gather"
  | "maze"
  | "fracture"
  | "continuum"
  | "windows"
  | "steps";

export type CatalogBook = {
  id: string;
  title: string;
  shortTitle: string;
  author: string;
  description: string;
  quote: string;
  quoteBy: string;
  format: string;
  availability: string;
  url: string;
  cover: string;
  accent: string;
  ink: string;
  motif: BookMotif;
  height: number;
  thickness: number;
  /**
   * Optional browser URL for contributor-owned front-cover art. Put local
   * images under `public/books/<id>/` and use a URL such as
   * `/books/<id>/cover.webp`.
   */
  coverImage?: string;
  linkLabel?: string;
  living?: boolean;
};

export const catalog: CatalogBook[] = [
  {
    id: "dagat-na-una",
    title: "Dagat na una",
    shortTitle: "Dagat na una",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 42 pages. Tap Open to read it.",
    quote: "Dagat na una",
    quoteBy: "A Jsign",
    format: "July 5, 2026 · 42 pages",
    availability: "First on the shelf",
    url: "/book/?book=dagat-na-una",
    coverImage: "/books/dagat-na-una/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "wave",
    height: 2.2,
    thickness: 0.34,
    linkLabel: "Open",
  },
  {
    id: "spiderman",
    title: "Spiderman",
    shortTitle: "Spiderman",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 29 pages. Tap Open to read it.",
    quote: "Spiderman",
    quoteBy: "A Jsign",
    format: "August 2, 2026 · 29 pages",
    availability: "Second on the shelf",
    url: "/book/?book=spiderman",
    coverImage: "/books/spiderman/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "fracture",
    height: 2.2,
    thickness: 0.34,
    linkLabel: "Open",
  },
  {
    id: "oct-17",
    title: "Oct 17",
    shortTitle: "Oct 17",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 24 pages. Tap Open to read it.",
    quote: "Oct 17",
    quoteBy: "A Jsign",
    format: "October 17, 2026 · 24 pages",
    availability: "Third on the shelf",
    url: "/book/?book=oct-17",
    coverImage: "/books/oct-17/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "steps",
    height: 2.2,
    thickness: 0.3,
    linkLabel: "Open",
  },
  {
    id: "dagat-oct-25",
    title: "Dagat Oct 25",
    shortTitle: "Dagat Oct 25",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 44 pages. Tap Open to read it.",
    quote: "Dagat Oct 25",
    quoteBy: "A Jsign",
    format: "October 25, 2026 · 44 pages",
    availability: "Fourth on the shelf",
    url: "/book/?book=dagat-oct-25",
    coverImage: "/books/dagat-oct-25/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#f0d9a0",
    ink: "#2b2620",
    motif: "wave",
    height: 2.2,
    thickness: 0.36,
    linkLabel: "Open",
  },
  {
    id: "nov-13-2026",
    title: "Nov 13 2026",
    shortTitle: "Nov 13 2026",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 5 pages. Tap Open to read it.",
    quote: "Nov 13 2026",
    quoteBy: "A Jsign",
    format: "November 13, 2026 · 5 pages",
    availability: "Fifth on the shelf",
    url: "/book/?book=nov-13-2026",
    coverImage: "/books/nov-13-2026/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "steps",
    height: 2.2,
    thickness: 0.22,
    linkLabel: "Open",
  },
  {
    id: "nov-28-eco-park",
    title: "Nov 28 Eco Park",
    shortTitle: "Nov 28 Eco Park",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 3 pages. Tap Open to read it.",
    quote: "Nov 28 Eco Park",
    quoteBy: "A Jsign",
    format: "November 28, 2026 · 3 pages",
    availability: "Sixth on the shelf",
    url: "/book/?book=nov-28-eco-park",
    coverImage: "/books/nov-28-eco-park/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "branches",
    height: 2.2,
    thickness: 0.2,
    linkLabel: "Open",
  },
  {
    id: "nov-29-lighting-sa-plaza",
    title: "Nov 29 Lighting sa Plaza",
    shortTitle: "Nov 29 Lighting sa Plaza",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 16 pages. Tap Open to read it.",
    quote: "Nov 29 Lighting sa Plaza",
    quoteBy: "A Jsign",
    format: "November 29, 2026 · 16 pages",
    availability: "Seventh on the shelf",
    url: "/book/?book=nov-29-lighting-sa-plaza",
    coverImage: "/books/nov-29-lighting-sa-plaza/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "windows",
    height: 2.2,
    thickness: 0.26,
    linkLabel: "Open",
  },
  {
    id: "dec-4-2026-dagat",
    title: "Dec 4 2026 Dagat",
    shortTitle: "Dec 4 2026 Dagat",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 25 pages. Tap Open to read it.",
    quote: "Dec 4 2026 Dagat",
    quoteBy: "A Jsign",
    format: "December 4, 2026 · 25 pages",
    availability: "Eighth on the shelf",
    url: "/book/?book=dec-4-2026-dagat",
    coverImage: "/books/dec-4-2026-dagat/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "wave",
    height: 2.2,
    thickness: 0.3,
    linkLabel: "Open",
  },
  {
    id: "dec-7-luelco",
    title: "Dec 7 Luelco",
    shortTitle: "Dec 7 Luelco",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 49 pages. Tap Open to read it.",
    quote: "Dec 7 Luelco",
    quoteBy: "A Jsign",
    format: "December 7, 2026 · 49 pages",
    availability: "Ninth on the shelf",
    url: "/book/?book=dec-7-luelco",
    coverImage: "/books/dec-7-luelco/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "circuit",
    height: 2.2,
    thickness: 0.38,
    linkLabel: "Open",
  },
  {
    id: "dec-19-baguio",
    title: "Dec 19 Baguio",
    shortTitle: "Dec 19 Baguio",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 25 pages. Tap Open to read it.",
    quote: "Dec 19 Baguio",
    quoteBy: "A Jsign",
    format: "December 19, 2026 · 25 pages",
    availability: "Tenth on the shelf",
    url: "/book/?book=dec-19-baguio",
    coverImage: "/books/dec-19-baguio/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "branches",
    height: 2.2,
    thickness: 0.3,
    linkLabel: "Open",
  },
  {
    id: "dec-20-iphone-shots",
    title: "Dec 20 iPhone shots",
    shortTitle: "Dec 20 iPhone shots",
    author: "A Jsign",
    description: "Saki's 2026 picture compilation — 50 pages. Tap Open to read it.",
    quote: "Dec 20 iPhone shots",
    quoteBy: "A Jsign",
    format: "December 20, 2026 · 50 pages",
    availability: "Eleventh on the shelf",
    url: "/book/?book=dec-20-iphone-shots",
    coverImage: "/books/dec-20-iphone-shots/cover.jpg?v=3",
    cover: "#f3eee4",
    accent: "#e8c98a",
    ink: "#2b2620",
    motif: "windows",
    height: 2.2,
    thickness: 0.38,
    linkLabel: "Open",
  },
  {
    id: "merry-christmas-card",
    title: "Merry Christmas",
    shortTitle: "Merry Christmas",
    author: "A Jsign",
    description: "Saki's Christmas card book — last on this shelf. Tap Open to read it.",
    quote: "HI BABI!!",
    quoteBy: "A Jsign",
    format: "Christmas card book",
    availability: "Last on the shelf",
    url: "/book/?book=merry-christmas-card",
    coverImage: "/textures/cover.jpg",
    cover: "#7a1f2b",
    accent: "#d5a756",
    ink: "#f7ead2",
    motif: "steps",
    height: 2.2,
    thickness: 0.3,
    linkLabel: "Open",
  },
];

// 13th book (Saki): appears only after all 12 clipped letters are collected.
// Contains only the final Happy New Year letter, written by the 3D pen.
export const finalBook: CatalogBook = {
  id: "final-letter",
  title: "Happy New Year",
  shortTitle: "Happy New Year",
  author: "From Jearo",
  description: "One last book — the final letter, written for you.",
  quote: "Still you.",
  quoteBy: "Jearo",
  format: "One last letter",
  availability: "After the Christmas book",
  url: "/book/?book=final-letter",
  coverImage: "/books/final-letter/cover.jpg",
  cover: "#f3eee4",
  accent: "#e8c98a",
  ink: "#2b2620",
  motif: "steps",
  height: 2.2,
  thickness: 0.2,
  linkLabel: "Open the final letter",
};
