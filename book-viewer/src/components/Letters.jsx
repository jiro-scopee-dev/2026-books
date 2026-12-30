import { useCallback, useEffect, useState } from "react";
import { LETTERS, LETTER_STORAGE_KEY } from "../letters-data";

// Clipped-letter collection (Saki): one small letter per book, tap the
// paper-clipped note to unfold it; collecting all 12 unlocks the final book.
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

export function LetterClip({ bookId }) {
  const letter = LETTERS.find((l) => l.id === bookId);
  const { collected, collect } = useCollected();
  const [open, setOpen] = useState(false);
  const [justUnlocked, setJustUnlocked] = useState(false);
  if (!letter) return null;
  const isCollected = collected.includes(bookId);

  const openLetter = () => {
    const before = readCollected().length;
    const next = collect(bookId);
    if (before < LETTERS.length && next.length >= LETTERS.length) setJustUnlocked(true);
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        className={`letter-clip ${isCollected ? "is-collected" : ""}`}
        onClick={openLetter}
        aria-label={isCollected ? `Read the letter in this book again (${letter.title})` : `Open the clipped letter in this book (${letter.title})`}
      >
        <span className="letter-clip__pin" aria-hidden="true" />
        <span className="letter-clip__note">
          <span className="letter-clip__for">for Babi</span>
          <span className="letter-clip__state">{isCollected ? "✓ collected" : "a letter ✉"}</span>
        </span>
      </button>

      {open && (
        <div className="letter-overlay" role="dialog" aria-modal="true" aria-label={`Letter: ${letter.title}`}>
          <button type="button" className="letter-overlay__backdrop" aria-label="Close letter" onClick={() => setOpen(false)} />
          <article className="letter-card">
            <span className="letter-card__pin" aria-hidden="true" />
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
            <button type="button" className="letter-card__close" onClick={() => setOpen(false)}>
              Fold it back
            </button>
          </article>
        </div>
      )}
    </>
  );
}
