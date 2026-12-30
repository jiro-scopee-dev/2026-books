import { atom, useAtom } from "jotai";
import { useEffect, useRef } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { CounterChip, LetterClip, letterOpenAtom, useCollected } from "./Letters";
import { LETTERS } from "../letters-data";

// Based on AD757/3D-Book-threejs (https://github.com/AD757/3D-Book-threejs),
// content changed for Saki's Merry Christmas Card. Personal use.
export const pageAtom = atom(0);

// Each zip = one book (Saki). Shelf order by date: Jul 5 Dagat na una, Aug 2 Spiderman, Oct 17, Oct 25 Dagat (Oct 22 skipped, video only), Nov 13/28/29, Dec 4/7/19/20, Christmas last.
// Each sheet: front face / back face (full texture URLs, separate asset files).
const christmasSheets = [
  ["cover", "inside-left"], ["tree", "inside-right"],
  ["inside-extra", "gallery-01"], ["gallery-02", "gallery-03"],
  ["gallery-04", "gallery-05"], ["gallery-06", "gallery-07"],
  ["gallery-08", "gallery-09"], ["gallery-10", "gallery-11"],
  ["gallery-12", "letter"], ["envelope", "back"],
].map(([front, back]) => ({ front: `/textures/${front}.jpg`, back: `/textures/${back}.jpg` }));

// Compilation books: proper cover sheet first, then page JPGs (1200x1800)
// paired into sheets; last sheet back is the designed back cover.
const compilationSheets = (id, pageCount) => {
  const faces = [
    `/books/${id}/cover.jpg`,
    ...Array.from({ length: pageCount }, (_, i) =>
      `/books/${id}/page_${String(i + 1).padStart(3, "0")}.jpg`),
  ];
  return Array.from({ length: Math.ceil(faces.length / 2) }, (_, i) => ({
    front: faces[i * 2],
    back: faces[i * 2 + 1] ?? `/books/${id}/back.jpg`,
  }));
};

export const BOOKS = {
  "dagat-na-una": {
    title: "Dagat na una", subtitle: "JULY 5, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dagat-na-una", 42),
    cover: "/books/dagat-na-una/cover.jpg",
  },
  "spiderman": {
    title: "Spiderman", subtitle: "AUGUST 2, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("spiderman", 29),
    cover: "/books/spiderman/cover.jpg",
  },
  "oct-17": {
    title: "Oct 17", subtitle: "OCTOBER 17, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("oct-17", 24),
    cover: "/books/oct-17/cover.jpg",
  },
  "dagat-oct-25": {
    title: "Dagat Oct 25", subtitle: "OCTOBER 25, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dagat-oct-25", 44),
    cover: "/books/dagat-oct-25/cover.jpg",
  },
  "nov-13-2026": {
    title: "Nov 13 2026", subtitle: "NOVEMBER 13, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("nov-13-2026", 5),
    cover: "/books/nov-13-2026/cover.jpg",
  },
  "nov-28-eco-park": {
    title: "Nov 28 Eco Park", subtitle: "NOVEMBER 28, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("nov-28-eco-park", 3),
    cover: "/books/nov-28-eco-park/cover.jpg",
  },
  "nov-29-lighting-sa-plaza": {
    title: "Nov 29 Lighting sa Plaza", subtitle: "NOVEMBER 29, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("nov-29-lighting-sa-plaza", 16),
    cover: "/books/nov-29-lighting-sa-plaza/cover.jpg",
  },
  "dec-4-2026-dagat": {
    title: "Dec 4 2026 Dagat", subtitle: "DECEMBER 4, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dec-4-2026-dagat", 25),
    cover: "/books/dec-4-2026-dagat/cover.jpg",
  },
  "dec-7-luelco": {
    title: "Dec 7 Luelco", subtitle: "DECEMBER 7, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dec-7-luelco", 49),
    cover: "/books/dec-7-luelco/cover.jpg",
  },
  "dec-19-baguio": {
    title: "Dec 19 Baguio", subtitle: "DECEMBER 19, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dec-19-baguio", 25),
    cover: "/books/dec-19-baguio/cover.jpg",
  },
  "dec-20-iphone-shots": {
    title: "Dec 20 iPhone shots", subtitle: "DECEMBER 20, 2026", loading: "Loading memories...",
    hint: "tap the right side to open the book", pages: compilationSheets("dec-20-iphone-shots", 50),
    cover: "/books/dec-20-iphone-shots/cover.jpg",
  },
  "final-letter": {
    title: "Happy New Year", subtitle: "ONE LAST LETTER", loading: "Loading memories...",
    hint: "the pen is writing", pages: [{ front: "/books/final-letter/cover.jpg", back: "/books/final-letter/back.jpg" }],
    cover: "/books/final-letter/cover.jpg",
  },
  "merry-christmas-card": {
    title: "HI BABI!!", subtitle: "MERRY CHRISTMAS", loading: "Loading memories...",
    hint: "tap the right side to open the card", pages: christmasSheets,
    cover: "/textures/cover.jpg",
  },
};

const bookId = new URLSearchParams(window.location.search).get("book");
export const activeBookId = BOOKS[bookId] ? bookId : "merry-christmas-card";
export const activeBook = BOOKS[activeBookId];
export const pages = activeBook.pages;

export const textureUrls = [
  ...new Set(pages.flatMap((p) => [p.front, p.back])),
  "/textures/book-cover-roughness.jpg",
];

export const UI = () => {
  const [page, setPage] = useAtom(pageAtom);
  const [letterOpen] = useAtom(letterOpenAtom);
  const { collected } = useCollected();
  const hasLetter = LETTERS.some((l) => l.id === activeBookId);
  const letterHint = !hasLetter ? null
    : collected.includes(activeBookId)
      ? "✉ letter collected ✓"
      : "✉ a letter is tucked somewhere in this book — keep flipping";
  const touch = useRef(null);

  useEffect(() => {
    if (page === 0) return;
    const audio = new Audio("/audios/page-flip.mp3");
    audio.volume = 0.5;
    audio.play().catch(() => {});
  }, [page]);

  // While a letter is open, nothing may flip the book (Saki bug fix).
  const go = (n) => { if (!letterOpen) setPage(Math.max(0, Math.min(pages.length, n))); };

  const btn = (label, pageNum) => (
    <button
      key={label}
      className={`border-transparent hover:border-white motion-btn px-2.5 py-1.5 md:px-4 md:py-2.5 rounded-full text-[11px] md:text-sm uppercase shrink-0 border ${
        pageNum === page ? "bg-white/90 text-black" : "bg-black/35 text-white"
      }`}
      onClick={() => go(pageNum)}
    >
      {label}
    </button>
  );

  return (
    <main className="pointer-events-none select-none z-10 fixed inset-0 flex justify-between flex-col">
      {/* page progress bar */}
      <div className="fixed top-0 left-0 right-0 h-1.5 bg-black/30 z-20">
        <div
          className="h-full origin-left bg-gradient-to-r from-pink-400 via-rose-300 to-amber-300"
          style={{ transform: `scaleX(${page / pages.length})`, transition: "transform 520ms cubic-bezier(0.22,1,0.36,1)" }}
        />
      </div>

      {/* left / right tap zones + swipe */}
      <div
        className="fixed inset-y-0 left-0 w-[18%] z-[5]"
        style={{ pointerEvents: letterOpen ? "none" : "auto" }}
        aria-hidden={letterOpen}
        aria-label="Previous page"
        onClick={() => go(page - 1)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current != null && e.changedTouches[0].clientX - touch.current > 40) go(page - 1);
          touch.current = null;
        }}
      />
      <div
        className="fixed inset-y-0 right-0 w-[18%] z-[5]"
        style={{ pointerEvents: letterOpen ? "none" : "auto" }}
        aria-hidden={letterOpen}
        aria-label="Next page"
        onClick={() => go(page + 1)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touch.current != null && touch.current - e.changedTouches[0].clientX > 40) go(page + 1);
          touch.current = null;
        }}
      />

      <header className="mt-5 ml-5 mr-24 md:mt-10 md:ml-10 text-[#fff2df] drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)]">
        <div className="text-[26px] leading-tight md:text-5xl font-serif italic">{activeBook.title}</div>
        <div className="tracking-[0.35em] text-[11px] md:text-sm text-pink-200 mt-1">{activeBook.subtitle}</div>
        <div className="mt-2 inline-block bg-black/35 rounded-full px-3 py-1 text-[11px] md:text-xs tracking-widest">
          {page === 0 ? "COVER" : page === pages.length ? "BACK" : `PAGE ${page} / ${pages.length}`}
        </div>
      </header>

      <div className="w-full pointer-events-auto flex flex-col items-center gap-2 px-3 pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-10">
        <p className="text-[#ffeeda] font-serif italic text-sm md:text-lg drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)] text-center">
          {page === 0
            ? activeBook.hint
            : "tap right side for next page · left side to go back"}
          {letterHint && (
            <span className="block text-[12px] md:text-sm text-pink-200/95 mt-0.5">{letterHint}</span>
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-1.5 md:gap-3 max-w-full">
          <button
            className={`bg-black/35 text-white border-transparent hover:border-white motion-btn px-2.5 py-1.5 md:px-4 md:py-2.5 rounded-full text-[11px] md:text-sm shrink-0 border ${
              page === 0 ? "opacity-40" : ""
            }`}
            onClick={() => go(page - 1)}
            disabled={page === 0}
            aria-label="Previous page"
          >
            <FaChevronLeft />
          </button>
          {btn("Cover", 0)}
          {pages.length > 12
            ? btn(`${Math.min(page, pages.length)} / ${pages.length}`, page)
            : pages.slice(1).map((_, i) => btn(String(i + 1), i + 1))}
          {btn("Back", pages.length)}
          <button
            className={`bg-black/35 text-white border-transparent hover:border-white motion-btn px-2.5 py-1.5 md:px-4 md:py-2.5 rounded-full text-[11px] md:text-sm shrink-0 border ${
              page === pages.length ? "opacity-40" : ""
            }`}
            onClick={() => go(page + 1)}
            disabled={page === pages.length}
            aria-label="Next page"
          >
            <FaChevronRight />
          </button>
        </div>
      </div>
      <CounterChip />
      <LetterClip bookId={activeBookId} page={page} totalPages={pages.length} />
    <div className="fixed bottom-2 right-3 z-[6] text-[11px] tracking-widest text-white/70 drop-shadow-[0_1px_4px_rgba(0,0,0,0.6)]">A Jsign</div>
    </main>
  );
};
