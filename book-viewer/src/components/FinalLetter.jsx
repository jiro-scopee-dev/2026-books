import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import { FINAL_LETTER } from "../letters-data";

// The 13th book contains only this letter. A real three.js pen (primitives:
// nib, grip, barrel, band, clip) writes it slowly on a paper plane whose
// canvas texture is redrawn as ink appears. 3-5 mistakes per play at random
// spots, like a real handwritten correction (Saki, 2026-12-30): the pen
// misspells the actual next word, pauses, scratches the misspelling out,
// then writes the proper spelling immediately beside it. Both stay visible
// on the finished letter — nothing fades or gets overwritten. Layout
// reserves the extra width up front so following words never overlap.
// Motion: pen arcs with lift between words, eases in/out, pauses at
// punctuation/paragraphs. Reduced motion shows the finished letter with
// the same scratched corrections visible.

const CW = 1024, CH = 2240;               // paper canvas
const PAPER_W = 2.42, PAPER_H = PAPER_W * (CH / CW);
const NAMES = new Set(["July", "August", "October", "November", "December", "Spiderman", "Baguio", "Eco", "Park", "Luelco", "Babi", "Jearo"]);

// Plausible misspelling of the real word: letter swap, dropped vowel,
// doubled letter, or a phonetic variant — readable, clearly wrong.
function misspell(word, rand) {
  const cap = /^[A-Z]/.test(word);
  const w = word.toLowerCase();
  const tries = [];
  for (let i = 1; i < w.length - 1; i++) tries.push(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2)); // swap
  for (let i = 1; i < w.length - 1; i++) if ("aeiou".includes(w[i])) tries.push(w.slice(0, i) + w.slice(i + 1)); // drop vowel
  for (let i = 1; i < w.length - 1; i++) if (!"aeiou".includes(w[i])) tries.push(w.slice(0, i) + w[i] + w.slice(i)); // double
  if (w.includes("ie")) tries.push(w.replace("ie", "ei"));
  if (w.includes("ei")) tries.push(w.replace("ei", "ie"));
  if (w.endsWith("er")) tries.push(w.slice(0, -2) + "re");
  if (w.endsWith("y")) tries.push(w.slice(0, -1) + "i");
  if (w.endsWith("e")) tries.push(w.slice(0, -1));
  if (w.includes("ph")) tries.push(w.replace("ph", "f"));
  if (w.includes("ck")) tries.push(w.replace("ck", "k"));
  if (w.includes("ight")) tries.push(w.replace("ight", "ite"));
  const good = tries.filter((t) => t !== w && t.length >= 3);
  const pick = good.length ? good[Math.floor(rand() * good.length)] : w + w[w.length - 1];
  return cap ? pick[0].toUpperCase() + pick.slice(1) : pick;
}

// Choose mistake spots before layout so the extra width can be reserved.
function chooseMistakes(seed) {
  const flat = FINAL_LETTER.body.split(/\s+/);
  const rand = rng(seed);
  const count = 3 + Math.floor(rand() * 3); // 3-5 mistakes
  const eligible = flat.map((word, i) => ({ word, i }))
    .filter(({ word, i }) => i > 12 && i < flat.length - 12 && /^[A-Za-z]{4,}$/.test(word) && !NAMES.has(word));
  const spots = new Map();
  let guard = 0;
  while (spots.size < count && guard++ < 800 && eligible.length) {
    const { word, i } = eligible[Math.floor(rand() * eligible.length)];
    if ([...spots.keys()].every((s) => Math.abs(s - i) > 26)) spots.set(i, misspell(word, rand));
  }
  return spots;
}

function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function layoutLetter(ctx, mistakes) {
  const margin = 86, maxW = CW - margin * 2;
  ctx.font = "500 43px Caveat, cursive";
  const spaceW = ctx.measureText(" ").width;
  const words = [];
  let y = 262;
  const paras = FINAL_LETTER.body.split("\n\n");
  paras.forEach((para, pi) => {
    let x = margin;
    para.split(/\s+/).forEach((word) => {
      const i = words.length;
      const w = ctx.measureText(word).width;
      // A corrected word takes: ~~misspelling~~ + gap + correct spelling.
      const wrong = mistakes.get(i);
      const wrongW = wrong ? ctx.measureText(wrong).width : 0;
      const advance = (wrong ? wrongW + 20 + w : w) + spaceW;
      if (x + advance > margin + maxW && x > margin) { x = margin; y += 55; }
      words.push({
        word, x, y, w, paraEnd: false,
        wrong: wrong || null, wrongW,
        correctX: wrong ? x + wrongW + 20 : x,
      });
      x += advance;
    });
    words[words.length - 1].paraEnd = true;
    y += pi === 0 ? 84 : 80;
  });
  return { words, signY: Math.min(y + 30, CH - 120) };
}

function buildTimeline(words, mistakes) {
  const segs = [{ type: "title", dur: 2.4 }];
  words.forEach((wd, i) => {
    const punct = /[.,:]$/.test(wd.word) ? 0.42 : 0;
    if (mistakes.has(i)) {
      // Misspell -> pause -> scratch out -> arc beside it -> correct spelling.
      // The correct word is written inside this segment, beside the scratch.
      segs.push({ type: "mistake", i, dur: 3.6 });
    } else {
      segs.push({ type: "word", i, dur: (0.30 + wd.word.length * 0.042) * 0.86 });
    }
    if (punct) segs.push({ type: "pause", i, dur: punct });
    if (wd.paraEnd) segs.push({ type: "pause", i, dur: 1.05 });
  });
  segs.push({ type: "sign", dur: 2.2 });
  let t = 0; segs.forEach((s) => { s.start = t; t += s.dur; s.end = t; });
  return { segs, total: t, mistakeCount: mistakes.size };
}

const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

function drawPaper(ctx, layout, tl, time) {
  ctx.fillStyle = "#f7f0df"; ctx.fillRect(0, 0, CW, CH);
  ctx.strokeStyle = "rgba(160,130,90,0.16)"; ctx.lineWidth = 1;
  for (let y = 300; y < CH - 70; y += 57) { ctx.beginPath(); ctx.moveTo(64, y + 12); ctx.lineTo(CW - 64, y + 12); ctx.stroke(); }
  ctx.strokeStyle = "rgba(190,160,105,0.55)"; ctx.lineWidth = 3; ctx.strokeRect(34, 34, CW - 68, CH - 68);
  ctx.fillStyle = "#3a2c22"; ctx.textBaseline = "alphabetic";

  const segAt = tl.segs.find((s) => time >= s.start && time < s.end);
  const prog = segAt ? (time - segAt.start) / segAt.dur : 1;
  let pen = { x: CW / 2, y: 150, lift: 1, scratch: 0 };

  // Title
  const titleSeg = tl.segs[0];
  const tp = Math.min(1, time / titleSeg.dur);
  if (tp > 0) {
    ctx.save(); ctx.font = "700 84px Caveat, cursive"; ctx.textAlign = "center";
    const tw = ctx.measureText(FINAL_LETTER.title).width;
    ctx.beginPath(); ctx.rect(CW / 2 - tw / 2 - 6, 70, (tw + 12) * easeInOut(tp), 110); ctx.clip();
    ctx.fillText(FINAL_LETTER.title, CW / 2, 168); ctx.restore(); ctx.textAlign = "left";
    pen = { x: CW / 2 - tw / 2 + tw * easeInOut(tp), y: 160, lift: 0, scratch: 0 };
  }

  ctx.font = "500 43px Caveat, cursive";
  const drawn = new Set();
  for (const s of tl.segs) {
    if (s.type === "word" && time >= s.end) { const wd = layout.words[s.i]; ctx.fillText(wd.word, wd.x, wd.y); drawn.add(s.i); }
    if (s.type === "mistake" && time >= s.start) {
      // Phases: 0-.28 write misspelling · .28-.40 pause (pen lifts, arcs
      // back) · .40-.64 scratch it out · .64-.74 lift/arc to beside it ·
      // .74-1 write the proper spelling beside the scratch. Both stay.
      const wd = layout.words[s.i];
      const p = Math.min(1, (time - s.start) / s.dur);
      const writeP = Math.min(1, p / 0.28);
      ctx.save(); ctx.fillStyle = "rgba(58,44,34,0.88)";
      ctx.beginPath(); ctx.rect(wd.x - 4, wd.y - 44, (wd.wrongW + 8) * easeInOut(writeP), 56); ctx.clip();
      ctx.fillText(wd.wrong, wd.x, wd.y); ctx.restore();
      if (p > 0.40) { // scratch-out strokes over the misspelling only
        const sp = Math.min(1, (p - 0.40) / 0.24);
        ctx.save(); ctx.strokeStyle = "rgba(58,44,34,0.78)"; ctx.lineWidth = 2.7; ctx.lineCap = "round";
        const rows = 2;
        for (let r = 0; r < rows; r++) {
          const rp = Math.max(0, Math.min(1, sp * rows - r));
          if (rp <= 0) continue;
          const yy = wd.y - 21 + r * 12;
          ctx.beginPath();
          const steps = 14;
          for (let k = 0; k <= steps * rp; k++) {
            const xx = wd.x - 3 + ((wd.wrongW + 8) * k) / steps;
            const yv = yy + Math.sin(k * 2.4 + r) * 3.2;
            k === 0 ? ctx.moveTo(xx, yv) : ctx.lineTo(xx, yv);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      if (p > 0.74) { // proper spelling, immediately beside the scratch
        const cp = easeInOut(Math.min(1, (p - 0.74) / 0.26));
        ctx.save();
        ctx.beginPath(); ctx.rect(wd.correctX - 4, wd.y - 46, (wd.w + 8) * cp, 58); ctx.clip();
        ctx.fillText(wd.word, wd.correctX, wd.y); ctx.restore();
      }
      if (segAt === s) {
        if (p < 0.28) pen = { x: wd.x + wd.wrongW * easeInOut(writeP), y: wd.y - 8 + Math.sin(writeP * Math.PI * 3) * 2.5, lift: 0, scratch: 0 };
        else if (p < 0.40) { const q = easeInOut((p - 0.28) / 0.12); pen = { x: wd.x + wd.wrongW + (wd.x - 3 - wd.x - wd.wrongW) * q, y: wd.y - 8 - 18 * Math.sin(q * Math.PI) - 10 * q, lift: Math.sin(q * Math.PI), scratch: 0 }; }
        else if (p < 0.64) { const sp = (p - 0.40) / 0.24; pen = { x: wd.x - 3 + (wd.wrongW + 8) * ((sp * 2) % 1), y: wd.y - 21 + Math.floor(Math.min(sp, 0.999) * 2) * 12, lift: 0, scratch: 1 }; }
        else if (p < 0.74) { const q = easeInOut((p - 0.64) / 0.10); pen = { x: wd.x + wd.wrongW + 5 + (wd.correctX - wd.x - wd.wrongW - 5) * q, y: wd.y - 8 - 16 * Math.sin(q * Math.PI), lift: Math.sin(q * Math.PI), scratch: 0 }; }
        else { const cp = easeInOut(Math.min(1, (p - 0.74) / 0.26)); pen = { x: wd.correctX + wd.w * cp, y: wd.y - 8 + Math.sin(cp * Math.PI * 3) * 2.5, lift: 0, scratch: 0 }; }
      }
    }
  }
  if (segAt?.type === "word") {
    const wd = layout.words[segAt.i]; const p = easeInOut(prog);
    ctx.save(); ctx.beginPath(); ctx.rect(wd.x - 4, wd.y - 46, (wd.w + 8) * p, 58); ctx.clip();
    ctx.fillText(wd.word, wd.x, wd.y); ctx.restore();
    pen = { x: wd.x + wd.w * p, y: wd.y - 8 + Math.sin(prog * Math.PI * 3) * 2.5, lift: 0, scratch: 0 };
  } else if (segAt?.type === "pause") {
    const wd = layout.words[segAt.i];
    const next = layout.words[Math.min(segAt.i + 1, layout.words.length - 1)];
    const p = easeInOut(prog);
    const endX = wd.correctX + wd.w;
    pen = { x: endX + (next.x - endX) * p, y: wd.y - 8 + (next.y - wd.y) * p, lift: Math.sin(prog * Math.PI), scratch: 0 };
  } else if (segAt?.type === "sign" || time >= tl.total) {
    const p = segAt?.type === "sign" ? easeInOut(prog) : 1;
    ctx.save(); ctx.font = "700 58px Caveat, cursive";
    const label = "From Jearo"; const sw = ctx.measureText(label).width;
    ctx.beginPath(); ctx.rect(CW - 120 - sw - 6, layout.signY - 58, (sw + 12) * p, 76); ctx.clip();
    ctx.fillText(label, CW - 120 - sw, layout.signY); ctx.restore();
    ctx.save(); ctx.globalAlpha = p; ctx.font = "500 34px Caveat, cursive"; ctx.fillStyle = "rgba(122,31,43,0.75)";
    ctx.fillText("A Jsign", CW - 120 - sw, layout.signY + 44); ctx.restore();
    pen = { x: CW - 120 - sw + sw * p, y: layout.signY - 10, lift: time >= tl.total ? 1 : 0, scratch: 0 };
  }
  return pen;
}

function Pen() {
  return (
    <group rotation={[0.42, 0, -0.58]}>
      {/* nib */}
      <mesh position={[0, 0.055, 0]} rotation={[Math.PI, 0, 0]} castShadow>
        <coneGeometry args={[0.032, 0.13, 24]} />
        <meshStandardMaterial color="#c9a24d" metalness={0.85} roughness={0.28} />
      </mesh>
      {/* grip */}
      <mesh position={[0, 0.19, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.05, 0.16, 24]} />
        <meshStandardMaterial color="#2b2620" roughness={0.55} />
      </mesh>
      {/* barrel */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.056, 0.048, 0.92, 28]} />
        <meshStandardMaterial color="#7a1f2b" roughness={0.32} metalness={0.12} />
      </mesh>
      {/* gold band + cap top */}
      <mesh position={[0, 1.13, 0]} castShadow>
        <cylinderGeometry args={[0.059, 0.059, 0.07, 28]} />
        <meshStandardMaterial color="#c9a24d" metalness={0.85} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.24, 0]} castShadow>
        <sphereGeometry args={[0.052, 24, 18]} />
        <meshStandardMaterial color="#7a1f2b" roughness={0.32} />
      </mesh>
      {/* clip */}
      <mesh position={[0.062, 0.98, 0]} castShadow>
        <boxGeometry args={[0.016, 0.42, 0.03]} />
        <meshStandardMaterial color="#c9a24d" metalness={0.85} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Scene({ shared, reduced }) {
  const penRef = useRef();
  const texRef = useRef();
  const canvas = useMemo(() => { const c = document.createElement("canvas"); c.width = CW; c.height = CH; return c; }, []);
  const texture = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, [canvas]);
  texRef.current = texture;

  useFrame((state, delta) => {
    const s = shared.current;
    if (!s.layout) return;
    if (s.playing && s.time < s.tl.total) s.time = Math.min(s.tl.total, s.time + delta * s.speed);
    const ctx = canvas.getContext("2d");
    const pen = drawPaper(ctx, s.layout, s.tl, s.time);
    texture.needsUpdate = true;
    s.done = s.time >= s.tl.total;
    if (penRef.current) {
      const tx = (pen.x / CW - 0.5) * PAPER_W;
      const ty = (0.5 - pen.y / CH) * PAPER_H + 0.16;
      const tz = 0.05 + pen.lift * 0.3;
      const k = 1 - Math.exp(-14 * Math.min(delta, 0.05));
      penRef.current.position.x += (tx - penRef.current.position.x) * k;
      penRef.current.position.y += (ty - penRef.current.position.y) * k;
      penRef.current.position.z += (tz - penRef.current.position.z) * k;
      penRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 7) * (pen.scratch ? 0.05 : 0.012);
      penRef.current.visible = !reduced && !s.done;
    }
    // gentle camera drift, staged on the paper
    state.camera.position.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.08;
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <ambientLight intensity={1.35} />
      <directionalLight position={[2.2, 3.4, 4]} intensity={1.7} castShadow
        shadow-mapSize={[1024, 1024]} shadow-bias={-0.0002} />
      <directionalLight position={[-3, 1.5, 3]} intensity={0.5} color="#ffd9c4" />
      <mesh position={[0, 0.16, -0.02]} receiveShadow>
        <boxGeometry args={[PAPER_W + 0.09, PAPER_H + 0.09, 0.035]} />
        <meshStandardMaterial color="#7a1f2b" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.16, 0.001]} receiveShadow>
        <planeGeometry args={[PAPER_W, PAPER_H]} />
        <meshBasicMaterial map={texture} />
      </mesh>
      <group ref={penRef} position={[0, 1.4, 0.3]} scale={0.74}>
        <Pen />
      </group>
    </>
  );
}

export default function FinalLetter() {
  const params = new URLSearchParams(window.location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [seed, setSeed] = useState(() => Number(params.get("seed")) || Math.floor(Math.random() * 1e9));
  const [speed, setSpeed] = useState(1);
  const [ui, setUi] = useState({ progress: 0, done: false, mistakes: 0 });
  const shared = useRef({ time: 0, speed: 1, playing: true, layout: null, tl: null, done: false });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try { await document.fonts.load("700 84px Caveat"); await document.fonts.load("500 43px Caveat"); } catch {}
      if (cancelled) return;
      const c = document.createElement("canvas"); const ctx = c.getContext("2d");
      const mistakes = chooseMistakes(seed);
      const layout = layoutLetter(ctx, mistakes);
      const tl = buildTimeline(layout.words, mistakes);
      let seek = Number(params.get("seek")) || 0;
      if (params.get("mistake")) { // preview/QA: land mid-correction
        const ms = tl.segs.filter((s) => s.type === "mistake");
        const m = ms[Math.min(Number(params.get("mistake")) - 1 || 0, ms.length - 1)];
        if (m) seek = m.start + m.dur * 0.9;
      }
      shared.current = {
        layout, tl, speed,
        playing: !reduced && !params.get("hold"),
        time: reduced || params.get("done") ? tl.total : Math.min(seek, tl.total),
        done: false,
      };
      setUi({ progress: shared.current.time / tl.total, done: shared.current.time >= tl.total, mistakes: tl.mistakeCount });
    })();
    const iv = setInterval(() => {
      const s = shared.current;
      if (s.tl) setUi((u) => ({ ...u, progress: s.time / s.tl.total, done: s.time >= s.tl.total }));
    }, 250);
    return () => { cancelled = true; clearInterval(iv); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed]);

  useEffect(() => { shared.current.speed = speed; }, [speed]);

  const skip = () => { if (shared.current.tl) shared.current.time = shared.current.tl.total; };
  const replay = () => setSeed(Math.floor(Math.random() * 1e9));

  return (
    <div className="final-letter">
      <header className="final-letter__head">
        <div className="final-letter__title">One last book</div>
        <div className="final-letter__sub">HAPPY NEW YEAR · FROM JEARO</div>
      </header>
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}
        camera={{ position: [0, 0.02, 8.1], fov: 45, near: 0.1, far: 40 }}>
        <color attach="background" args={["#5a363c"]} />
        <Scene shared={shared} reduced={reduced} />
      </Canvas>
      <div className="final-letter__bar" aria-hidden="true">
        <div style={{ transform: `scaleX(${ui.progress})` }} />
      </div>
      <div className="final-letter__controls">
        {ui.done ? (
          <>
            <span className="final-letter__done">Still you. — Jearo</span>
            <button type="button" onClick={replay}>Watch it write again</button>
            <a href="/?from=book">Back to the shelf</a>
          </>
        ) : (
          <>
            <span className="final-letter__hint">The pen is writing…</span>
            <button type="button" onClick={() => setSpeed((v) => (v === 1 ? 2 : 1))}>{speed}× speed</button>
            <button type="button" onClick={skip}>Skip to the end</button>
          </>
        )}
      </div>
      <div className="final-letter__mark">A Jsign</div>
    </div>
  );
}
