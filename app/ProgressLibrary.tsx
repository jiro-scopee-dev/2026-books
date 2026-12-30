"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { catalog, finalBook } from "./catalog";
import { LETTERS, LETTER_STORAGE_KEY } from "./letters-data";
import type { ShelfMode } from "./ShelfEngine";
import { siteConfig } from "./site-config";

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <span aria-hidden="true" className={`arrow-icon arrow-icon--${direction}`}>
      <span />
    </span>
  );
}

export function ProgressLibrary() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<import("./ShelfEngine").ShelfEngine | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<ShelfMode>("browse");
  const [ready, setReady] = useState(false);
  const [transition, setTransition] = useState<"opening" | "returning" | null>(null);
  // Letters quest (Saki): intro -> real loading -> shelf + task prompt;
  // collecting all 12 clipped letters reveals a 13th final book.
  const [collected, setCollected] = useState<string[]>([]);
  const [phase, setPhase] = useState<"intro" | "loading" | "shelf">("intro");
  const [loadProgress, setLoadProgress] = useState(0);
  const [showPrompt, setShowPrompt] = useState(false);
  const [showReveal, setShowReveal] = useState(false);
  // Final-book cutscene (Saki): 0 notes scatter in -> 1 notes assemble ->
  // 2 book forms + screen shake + caption -> 3 settle beside Christmas ->
  // 4 actions. QA: ?reveal=final&cutscene=0..4 freezes a phase for testing.
  const [cutPhase, setCutPhase] = useState(0);
  const [cutSkipped, setCutSkipped] = useState(false);
  const unlocked = collected.length >= LETTERS.length;
  const books = useMemo(() => (unlocked ? [...catalog, finalBook] : catalog), [unlocked]);

  // Transition layer only (Saki): shelf book lifts/scales, camera push,
  // crossfade into the /book/ viewer cover. Base engines untouched.
  const openBook = (url: string) => {
    if (transition) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.location.href = url;
      return;
    }
    try { sessionStorage.setItem("fromShelf", "1"); } catch {}
    setTransition("opening");
    window.setTimeout(() => { window.location.href = url; }, 1180);
  };

  useEffect(() => {
    // Prefetch viewer so the crossfade lands on a ready cover.
    const link = document.createElement("link");
    link.rel = "prefetch"; link.href = catalog[0].url;
    document.head.appendChild(link);
    // Reverse transition when coming back from the viewer.
    if (new URLSearchParams(window.location.search).get("from") === "book" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTransition("returning");
      const t = window.setTimeout(() => {
        setTransition(null);
        window.history.replaceState(null, "", window.location.pathname);
      }, 1050);
      return () => window.clearTimeout(t);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const returning = params.get("from") === "book";
    const reveal = params.get("reveal") === "final";
    let got: string[] = [];
    try { got = JSON.parse(localStorage.getItem(LETTER_STORAGE_KEY) || "[]"); } catch {}
    got = Array.isArray(got) ? got.filter((id) => LETTERS.some((l) => l.id === id)) : [];
    setCollected(got);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (returning || reveal) setPhase("shelf");
    else if (reduced) setPhase("loading");
    // Real loading progress: decode every cover before the shelf settles.
    let done = 0; let cancelled = false;
    const covers = [...catalog.map((b) => b.coverImage), finalBook.coverImage].filter(Boolean) as string[];
    covers.forEach((src) => {
      const img = new Image();
      const tick = () => { done += 1; if (!cancelled) setLoadProgress(Math.round((done / covers.length) * 100)); };
      img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(tick);
      img.onerror = tick;
      img.src = src;
    });
    if (reveal && got.length >= LETTERS.length) {
      const t = window.setTimeout(() => setShowReveal(true), reduced ? 60 : 700);
      return () => { cancelled = true; window.clearTimeout(t); };
    }
    return () => { cancelled = true; };
  }, []);

  // Intro holds for its slow settle, then loading, then shelf + task prompt.
  useEffect(() => {
    if (phase !== "intro") return;
    const t = window.setTimeout(() => setPhase("loading"), 3400);
    return () => window.clearTimeout(t);
  }, [phase]);
  useEffect(() => {
    if (phase !== "loading") return;
    if (loadProgress >= 100 && ready) {
      const t = window.setTimeout(() => {
        setPhase("shelf");
        try {
          if (!sessionStorage.getItem("lettersPromptSeen")) setShowPrompt(true);
        } catch { setShowPrompt(true); }
      }, 450);
      return () => window.clearTimeout(t);
    }
    const cap = window.setTimeout(() => setPhase("shelf"), 9000); // never trap
    return () => window.clearTimeout(cap);
  }, [phase, loadProgress, ready]);

  // Cutscene timeline: one clear main action at a time (staging), each
  // phase long enough to read, short enough to never trap. Tap/Skip jumps
  // to the settled state; reduced-motion goes straight there, no shake.
  useEffect(() => {
    if (!showReveal) return;
    const params = new URLSearchParams(window.location.search);
    const qa = params.get("cutscene");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setCutPhase(4); return; }
    if (qa !== null && /^[0-4]$/.test(qa)) { setCutPhase(Number(qa)); return; }
    setCutPhase(0);
    const timers = [
      window.setTimeout(() => setCutPhase(1), 1500),
      window.setTimeout(() => setCutPhase(2), 4300),
      window.setTimeout(() => setCutPhase(3), 6100),
      window.setTimeout(() => setCutPhase(4), 7600),
    ];
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [showReveal]);

  // Impact sound at formation, only if the browser allows it (user has
  // already interacted by collecting the 12th letter). Existing asset only.
  useEffect(() => {
    if (!showReveal || cutPhase !== 2 || cutSkipped) return;
    try {
      const audio = new Audio("/audios/page-flip.mp3");
      audio.volume = 0.3;
      void audio.play().catch(() => {});
    } catch {}
  }, [showReveal, cutPhase, cutSkipped]);

  const skipCutscene = () => {
    if (cutPhase >= 4) return;
    setCutSkipped(true);
    setCutPhase(4);
  };

  const dismissPrompt = () => {
    setShowPrompt(false);
    try { sessionStorage.setItem("lettersPromptSeen", "1"); } catch {}
  };

  const activeBook = books[Math.min(activeIndex, books.length - 1)];
  const selectedBook = useMemo(
    () => (selectedIndex === null ? null : books[selectedIndex]),
    [selectedIndex, books],
  );
  const isFocused = mode !== "browse";

  useEffect(() => {
    let cancelled = false;
    let engine: import("./ShelfEngine").ShelfEngine | null = null;

    async function start() {
      if (!canvasRef.current) return;
      const [{ ShelfEngine }] = await Promise.all([
        import("./ShelfEngine"),
        document.fonts.ready,
      ]);
      if (cancelled || !canvasRef.current) return;

      engine = new ShelfEngine(canvasRef.current, books, {
        onActiveIndex: setActiveIndex,
        onMode: (nextMode, index) => {
          setMode(nextMode);
          setSelectedIndex(index);
        },
        onReady: () => setReady(true),
      });
      engineRef.current = engine;
    }

    void start();
    return () => {
      cancelled = true;
      engine?.dispose();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [books.length]);

  return (
    <main
      className={`press-experience ${ready ? "is-ready" : ""} ${
        isFocused ? "is-focused" : "is-browsing"
      } ${transition ? `is-${transition}` : ""}`}
    >
      <canvas
        ref={canvasRef}
        className="shelf-canvas"
        data-testid="shelf-canvas"
        role="application"
        tabIndex={0}
        aria-label={`Interactive three-dimensional shelf of ${books.length} books. Drag or use the arrow keys to browse. Press Enter to inspect the selected book.`}
      />

      <header className="site-header">
        <div
          className="wordmark"
          aria-label={`${siteConfig.wordmark}, ${siteConfig.collectionName}`}
        >
          <span>{siteConfig.wordmark}</span>
          <span className="wordmark__divider" />
          <span>{siteConfig.collectionName}</span>
        </div>
      </header>

      <div className="letters-chip" aria-label={`${collected.length} of ${LETTERS.length} letters collected`}>
        <span aria-hidden="true">✉</span>
        <span>{unlocked ? "All letters found" : `Letters ${collected.length}/${LETTERS.length}`}</span>
        <span className="letters-chip__dots" aria-hidden="true">
          {LETTERS.map((l) => <i key={l.id} className={collected.includes(l.id) ? "is-on" : ""} />)}
        </span>
      </div>

      <section
        className="browse-caption"
        aria-hidden={isFocused}
        data-testid="browse-caption"
      >
        <p className="eyebrow">
          <span>{String(activeIndex + 1).padStart(2, "0")}</span>
          <span className="eyebrow__line" />
          <span>{String(books.length).padStart(2, "0")}</span>
        </p>
        <h1>{activeBook.shortTitle}</h1>
        <p className="browse-caption__author">{activeBook.author}</p>
        <p className="browse-caption__letter">
          {activeBook.id === "final-letter"
            ? "✉ the final letter is inside"
            : collected.includes(activeBook.id)
              ? "✉ letter collected ✓"
              : "✉ a letter is tucked between the pages somewhere in this book — flip through to find it"}
        </p>
        <button
          type="button"
          className="inspect-button"
          data-testid="inspect-active"
          disabled={isFocused}
          onClick={() => openBook(activeBook.url)}
          aria-label={`Open ${activeBook.title}`}
        >
          <span>Open</span>
          <span aria-hidden="true">↗</span>
        </button>
      </section>

      <button
        type="button"
        className="shelf-arrow shelf-arrow--left"
        data-testid="browse-previous"
        aria-label="Previous book"
        disabled={isFocused || activeIndex === 0}
        onClick={() => engineRef.current?.browseBy(-1)}
      >
        <ArrowIcon direction="left" />
      </button>
      <button
        type="button"
        className="shelf-arrow shelf-arrow--right"
        data-testid="browse-next"
        aria-label="Next book"
        disabled={isFocused || activeIndex === books.length - 1}
        onClick={() => engineRef.current?.browseBy(1)}
      >
        <ArrowIcon direction="right" />
      </button>

      <nav className="shelf-index" aria-label="Catalog position">
        <div className="shelf-index__ticks" style={{ gridTemplateColumns: `repeat(${books.length}, 1fr)` }}>
          {books.map((book, index) => (
            <button
              key={book.id}
              type="button"
              className={index === activeIndex ? "is-active" : ""}
              aria-label={`Browse to ${book.title}`}
              aria-current={index === activeIndex ? "true" : undefined}
              disabled={isFocused}
              onClick={() => engineRef.current?.browseTo(index)}
            >
              <span />
            </button>
          ))}
        </div>
        <div className="input-hint" aria-hidden="true">
          <span>DRAG</span>
          <i />
          <span>SCROLL</span>
          <i />
          <span>ARROW KEYS</span>
        </div>
      </nav>

      <aside
        className="book-details"
        aria-hidden={!isFocused}
        aria-label={selectedBook ? `Details for ${selectedBook.title}` : "Book details"}
        data-testid="book-details"
      >
        {selectedBook ? (
          <div className="book-details__inner">
            <button
              type="button"
              className="back-button"
              data-testid="return-to-shelf"
              onClick={() => engineRef.current?.returnToShelf()}
            >
              <ArrowIcon direction="left" />
              <span>Return to shelf</span>
            </button>

            <div className="book-details__position">
              <span>{String(selectedIndex! + 1).padStart(2, "0")}</span>
              <span>{String(books.length).padStart(2, "0")}</span>
            </div>

            <div className="book-details__copy">
              <p className="eyebrow">{siteConfig.editionEyebrow}</p>
              <h2>{selectedBook.title}</h2>
              <p className="book-details__author">{selectedBook.author}</p>
              <p className="book-details__description">
                {selectedBook.description}
              </p>

              <blockquote>
                <p>“{selectedBook.quote}”</p>
                <cite>{selectedBook.quoteBy}</cite>
              </blockquote>

              <dl>
                <div>
                  <dt>Format</dt>
                  <dd>{selectedBook.format}</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>{selectedBook.availability}</dd>
                </div>
              </dl>

              <a
                className="official-link"
                data-testid="official-link"
                href={selectedBook.url}
                onClick={(e) => { e.preventDefault(); openBook(selectedBook.url); }}
              >
                <span>
                  {selectedBook.linkLabel ?? siteConfig.bookLinkLabel}
                </span>
                <span aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="focus-controls" aria-label="Inspection controls">
              <span>Drag to orbit</span>
              <span>Pinch or scroll to zoom</span>
              <button
                type="button"
                data-testid="reset-view"
                onClick={() => engineRef.current?.resetFocusView()}
              >
                Reset view
              </button>
            </div>
          </div>
        ) : null}
      </aside>

      {phase !== "shelf" && (
        <div className={`intro-screen intro-screen--${phase}`}
             role="button" tabIndex={0} aria-label="Tap to continue"
             onClick={() => phase === "intro" && setPhase("loading")}
             onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setPhase("loading"); }}>
          <div className="intro-snow" aria-hidden="true">
            {Array.from({ length: 26 }).map((_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 9) * 0.9}s`, animationDuration: `${7 + (i % 5)}s` }} />)}
          </div>
          <p className="intro-screen__opening">Opening…</p>
          <h2 className="intro-screen__title">
            <span>Hi Babi:</span>
            <span>Our Memories</span>
          </h2>
          <p className="intro-screen__from">From Jearo</p>
          {phase === "loading" ? (
            <div className="intro-loading" aria-live="polite">
              <div className="intro-loading__bar">
                <div style={{ transform: `scaleX(${Math.max(loadProgress, ready ? 100 : loadProgress) / 100})` }} />
              </div>
              <p>Loading memories… {ready ? 100 : loadProgress}%</p>
            </div>
          ) : (
            <p className="intro-screen__tap">tap to begin</p>
          )}
          <span className="intro-screen__mark">A Jsign</span>
        </div>
      )}

      {showPrompt && phase === "shelf" && (
        <div className="letters-prompt" role="dialog" aria-modal="false" aria-label="Your task: find the twelve letters">
          <p className="letters-prompt__kicker">A little task for you ✉</p>
          <h2>Find the 12 letters</h2>
          <p>
            Every book on this shelf has a small letter tucked between its pages, somewhere inside.
            Open each book, flip through until you find the clipped note, tap it, and collect all{" "}
            <strong>12 letters</strong> — then one last book will appear,
            with a final letter written just for you.
          </p>
          <p className="letters-prompt__count">{collected.length}/{LETTERS.length} collected so far</p>
          <button type="button" onClick={dismissPrompt}>Begin</button>
        </div>
      )}

      {showReveal && unlocked && (
        <div
          className={`final-reveal cut-${cutPhase}${cutSkipped ? " is-skipped" : ""}`}
          role="dialog" aria-modal="true" aria-label="One more book has appeared"
          onClick={skipCutscene}
        >
          <div className="final-reveal__bar final-reveal__bar--top" aria-hidden="true" />
          <div className="final-reveal__bar final-reveal__bar--bottom" aria-hidden="true" />
          <div className="final-reveal__shake">
            <div className="final-reveal__glow" aria-hidden="true" />
            <p className="final-reveal__wait">
              {cutPhase === 0 ? "Wait…" : cutPhase === 1 ? "Your 12 letters…" : " "}
            </p>
            <div className="final-reveal__stage" aria-hidden="true">
              {/* The 12 collected notes assemble into the 13th book. */}
              {LETTERS.map((letter, i) => {
                const angle = (i / LETTERS.length) * Math.PI * 2 - Math.PI / 2;
                const sx = Math.cos(angle) * 118;
                const sy = Math.sin(angle) * 132;
                const sr = ((i * 47) % 41) - 20;
                const ex = (i - 5.5) * 1.6;
                const ey = (5.5 - i) * 1.1;
                const er = ((i * 29) % 9) - 4;
                return (
                  <span
                    key={letter.id}
                    className="cut-note"
                    style={{
                      "--sx": `${sx.toFixed(1)}px`, "--sy": `${sy.toFixed(1)}px`, "--sr": `${sr}deg`,
                      "--mx": `${(sx * 0.42).toFixed(1)}px`, "--my": `${(sy * 0.42 - 34).toFixed(1)}px`,
                      "--ex": `${ex.toFixed(1)}px`, "--ey": `${ey.toFixed(1)}px`, "--er": `${er}deg`,
                      "--d": `${i * 95}ms`, zIndex: i + 1,
                    } as React.CSSProperties}
                  >
                    <span className="cut-note__inner">
                      <i className="cut-note__clip" />
                      <b>{letter.n}</b>
                      <em>{letter.title}</em>
                      <small>{letter.date || "Dec 25"}</small>
                    </span>
                  </span>
                );
              })}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="final-reveal__christmas" src="/textures/cover.jpg" alt="" />
              <span className="final-reveal__bookwrap">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="final-reveal__book" src="/books/final-letter/cover.jpg" alt="" />
                <span className="final-reveal__spine" />
                <span className="final-reveal__sheen" />
              </span>
              <span className="cut-burst" aria-hidden="true">
                {Array.from({ length: 14 }).map((_, i) => (
                  <i key={i} style={{ "--a": `${(i / 14) * 360}deg`, "--r": `${86 + (i % 4) * 22}px` } as React.CSSProperties} />
                ))}
              </span>
            </div>
            <p className="final-reveal__caption" aria-live="polite">
              {cutPhase >= 2 && cutPhase < 4 ? "Something’s new is here…" : " "}
            </p>
            <h2>After the Christmas book,<br />there is one more.</h2>
            <p className="final-reveal__sub">Your 12 letters became this book. It holds only the final letter.</p>
            <div className="final-reveal__actions">
              <button type="button" className="final-reveal__open"
                onClick={(e) => { e.stopPropagation(); openBook(finalBook.url); }}>
                Open the final letter
              </button>
              <button type="button" className="final-reveal__later"
                onClick={(e) => { e.stopPropagation(); setShowReveal(false); engineRef.current?.browseTo(books.length - 1); }}>
                See it on the shelf
              </button>
            </div>
          </div>
          {cutPhase < 4 && (
            <button type="button" className="final-reveal__skip"
              onClick={(e) => { e.stopPropagation(); skipCutscene(); }}>
              Skip
            </button>
          )}
        </div>
      )}

      {transition ? (
        <div className={`book-transition book-transition--${transition}`} aria-hidden="true">
          <div className="book-transition__glow" />
          <div className="book-transition__book">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeBook.coverImage ?? "/textures/cover.jpg"} alt="" />
            <span className="book-transition__spine" />
            <span className="book-transition__sheen" />
          </div>
          <p className="book-transition__label">
            {transition === "opening" ? "Opening your book…" : "Back to the shelf…"}
          </p>
        </div>
      ) : null}

      <p className="independent-note">{siteConfig.independentNote}</p>

      <div className="sr-only" aria-live="polite">
        {isFocused && selectedBook
          ? `Inspecting ${selectedBook.title} by ${selectedBook.author}.`
          : `Selected ${activeBook.title} by ${activeBook.author}.`}
      </div>
    </main>
  );
}
