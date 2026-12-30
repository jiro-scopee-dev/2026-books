import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { atom, useSetAtom } from "jotai";
import { LETTERS, LETTER_STORAGE_KEY } from "../letters-data";

// True while a letter overlay is open; UI page-flip handlers check this and
// refuse to flip, so an open letter can never turn the book (Saki bug fix).
export const letterOpenAtom = atom(false);

// Clipped-letter collection (Saki): one small letter per book, tucked
// between the pages and peeking out at the center fold; tap it to pull it
// out and unfold it. Collecting all 12 unlocks the final book.
export function readCollected() {
  try {
    const raw = JSON.parse(localStorage.getItem(LETTER_STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((id) => LETTERS.some((l) => l.id === id)) : [];
  } catch { return []; }
}

export function useCollected() {
  const [collected, setCollected] = useState(readCollected);
  useEffect(() => {
    const sync = () => setCollected(readCollected());
    window.addEventListener("letters-updated", sync);
    window.addEventListener("storage", sync);
    return () => { window.removeEventListener("letters-updated", sync); window.removeEventListener("storage", sync); };
  }, []);
  const collect = useCallback((id) => {
    const next = [...new Set([...readCollected(), id])];
    try { localStorage.setItem(LETTER_STORAGE_KEY, JSON.stringify(next)); } catch {}
    window.dispatchEvent(new Event("letters-updated"));
    return next;
  }, []);
  return { collected, collect };
}

export function CounterChip() {
  const { collected } = useCollected();
  const done = collected.length >= LETTERS.length;
  return (
    <div className="letter-counter" aria-label={`${collected.length} of ${LETTERS.length} letters collected`}>
      <span aria-hidden="true">✉</span>
      <span>{done ? "All letters found" : `Letters ${collected.length}/${LETTERS.length}`}</span>
      <span className="letter-counter__dots" aria-hidden="true">
        {LETTERS.map((l) => (
          <i key={l.id} className={collected.includes(l.id) ? "is-on" : ""} />
        ))}
      </span>
    </div>
  );
}

const stop = (e) => e.stopPropagation();

// Random page per book (Saki): each letter is tucked between a random pair
// of pages, so she finds it while flipping through. The fraction is fixed
// per book id (stable across reloads/visits — otherwise unfindable) and
// spread across early/middle/late pages; the exact spread is never shown
// in the UI. Spread = open-book page index (0 cover, totalPages back).
const NOTE_SPREAD_FRACTION = {
  "dagat-na-una": 0.68,        // late
  "spiderman": 0.23,           // early
  "oct-17": 0.81,              // late
  "dagat-oct-25": 0.42,        // middle
  "nov-13-2026": 0.72,         // late (tiny book)
  "nov-28-eco-park": 0.5,      // only one spread exists
  "nov-29-lighting-sa-plaza": 0.74,
  "dec-4-2026-dagat": 0.31,    // early-middle
  "dec-7-luelco": 0.58,        // middle-late
  "dec-19-baguio": 0.86,       // very late
  "dec-20-iphone-shots": 0.17, // early
  "merry-christmas-card": 0.55,
};

export function noteSpreadFor(bookId, totalPages) {
  const spreads = Math.max(1, totalPages - 1); // open spreads: 1..totalPages-1
  const f = NOTE_SPREAD_FRACTION[bookId] ?? 0.5;
  return Math.min(spreads, 1 + Math.floor(f * spreads));
}

export function LetterClip({ bookId, page = 0, totalPages = 0 }) {
  const letter = LETTERS.find((l) => l.id === bookId);
  const { collected, collect } = useCollected();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  const setLetterOpen = useSetAtom(letterOpenAtom);
  const clipRef = useRef(null);
  const closeRef = useRef(null);
  const closeTimer = useRef(null);

  const closeLetter = useCallback(() => {
    setClosing((already) => {
      if (already) return already;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      closeTimer.current = setTimeout(() => {
        setOpen(false);
        setClosing(false);
        setLetterOpen(false);
        clipRef.current?.focus({ preventScroll: true });
      }, reduced ? 0 : 280);
      return true;
    });
  }, [setLetterOpen]);

  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closeLetter(); }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, closeLetter]);

  useEffect(() => () => {
    clearTimeout(closeTimer.current);
    setLetterOpen(false);
  }, [setLetterOpen]);

  if (!letter) return null;
  const isCollected = collected.includes(bookId);
  // The note lives between one specific (random, stable) pair of pages:
  // hidden/tucked inside on every other spread, peeking out only there.
  const noteSpread = noteSpreadFor(bookId, totalPages);
  if (!open && page !== noteSpread) return null;
  const bookState = "is-open-book";

  const openLetter = (e) => {
    stop(e);
    const before = readCollected().length;
    const next = collect(bookId);
    if (before < LETTERS.length && next.length >= LETTERS.length) setJustUnlocked(true);
    setLetterOpen(true);
    setOpen(true);
  };

  const onClose = (e) => { stop(e); closeLetter(); };

  return (
    <>
      <button
        ref={clipRef}
        type="button"
        className={`letter-clip ${bookState} ${isCollected ? "is-collected" : ""}`}
        onPointerDown={stop}
        onTouchStart={stop}
        onClick={openLetter}
        aria-label={isCollected ? `Read the letter between the pages again (${letter.title})` : `Pull out the letter tucked between the pages (${letter.title})`}
      >
        <span className="letter-clip__pin" aria-hidden="true" />
        <span className="letter-clip__note">
          <span className="letter-clip__for">for Babi</span>
          <span className="letter-clip__state">{isCollected ? "✓ collected" : "a letter ✉"}</span>
        </span>
        <span className="letter-clip__tuck" aria-hidden="true" />
      </button>

      {open && createPortal(
        <div
          className={`letter-overlay ${closing ? "is-closing" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label={`Letter: ${letter.title}`}
          onPointerDown={stop}
          onPointerMove={stop}
          onPointerUp={stop}
          onTouchStart={stop}
          onTouchMove={stop}
          onTouchEnd={stop}
          onClick={stop}
          onWheel={stop}
        >
          <button
            type="button"
            className="letter-overlay__backdrop"
            aria-label="Close letter"
            onPointerDown={stop}
            onTouchStart={stop}
            onClick={onClose}
          />
          <article
            className="letter-card"
            onPointerDown={stop}
            onTouchStart={stop}
            onTouchMove={stop}
            onClick={stop}
          >
            <span className="letter-card__pin" aria-hidden="true" />
            <button
              ref={closeRef}
              type="button"
              className="letter-card__x"
              aria-label="Close letter"
              onPointerDown={stop}
              onTouchStart={stop}
              onClick={onClose}
            >
              ×
            </button>
            <p className="letter-card__kicker">
              Letter {letter.n} of {LETTERS.length}{letter.date ? ` · ${letter.date}` : ""}
            </p>
            <h2>{letter.title}</h2>
            {letter.body.split("\n\n").map((para, i) => (
              <p key={i} className="letter-card__body">{para}</p>
            ))}
            <p className="letter-card__sign">— Jearo <span>A Jsign</span></p>
            {justUnlocked ? (
              <div className="letter-card__unlock">
                <p>12/12 — you found every letter. Wait… there is one more book.</p>
                <a className="letter-card__cta" href="/?reveal=final">See the last book →</a>
              </div>
            ) : (
              <p className="letter-card__count">
                {collected.length}/{LETTERS.length} letters collected
                {collected.length < LETTERS.length ? " — keep opening the books." : ""}
              </p>
            )}
            <button
              type="button"
              className="letter-card__close"
              onPointerDown={stop}
              onTouchStart={stop}
              onClick={onClose}
            >
              Fold it back
            </button>
          </article>
        </div>,
        document.body
      )}
    </>
  );
}
