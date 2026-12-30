import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";
import { Experience } from "./components/Experience";
import { UI, textureUrls, activeBook, activeBookId } from "./components/UI";
import FinalLetter from "./components/FinalLetter";

// Based on AD757/3D-Book-threejs; content changed for Saki's card.
// All page textures are decoded BEFORE the Canvas mounts, so no sheet can
// be uploaded to the GPU before its JPEG is ready (the black-pages bug).
function useDecodedTextures() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let done = 0;
    let cancelled = false;
    const tick = () => {
      done += 1;
      if (!cancelled) setProgress(Math.round((done / textureUrls.length) * 100));
    };
    Promise.all(
      textureUrls.map(
        (url) =>
          new Promise((resolve) => {
            const img = new Image();
            img.onload = () => (img.decode ? img.decode().catch(() => {}) : Promise.resolve()).then(() => { tick(); resolve(); });
            img.onerror = () => { tick(); resolve(); };
            img.src = url;
          })
      )
    ).then(() => !cancelled && setReady(true));
    return () => { cancelled = true; };
  }, []);
  return { progress, ready };
}

function App() {
  const { progress, ready } = useDecodedTextures();
  const [aspect, setAspect] = useState(() => window.innerWidth / window.innerHeight);
  useEffect(() => {
    const onResize = () => setAspect(window.innerWidth / window.innerHeight);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const portrait = aspect < 1;
  if (activeBookId === "final-letter") return <FinalLetter />;

  if (!ready) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-5 text-[#fff2df] px-8"
           style={{ background: "radial-gradient(120% 90% at 50% 30%, #9a5f4c 0%, #6b4038 55%, #40262e 100%)" }}>
        <div className="text-4xl font-serif italic drop-shadow">{activeBook.title}</div>
        <div className="tracking-[0.35em] text-xs text-pink-200">{activeBook.subtitle}</div>
        <div className="w-full max-w-xs h-3 rounded-full bg-black/40 overflow-hidden border border-white/25">
          <div className="h-full origin-left bg-gradient-to-r from-pink-400 via-rose-300 to-amber-300"
               style={{ transform: `scaleX(${progress / 100})`, transition: "transform 420ms cubic-bezier(0.22,1,0.36,1)" }} />
        </div>
        <div className="text-sm font-serif italic">{activeBook.loading} {progress}%</div>
      </div>
    );
  }

  return (
    <>
      <UI />
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ antialias: true }}
        camera={{ position: portrait ? [0, 0.4, 6.4] : [-0.5, 1, 4.4], fov: 45, near: 0.1, far: 60 }}
      >
        <color attach="background" args={["#5a363c"]} />
        <group position-y={0}>
          <Suspense fallback={null}>
            <Experience portrait={portrait} />
          </Suspense>
        </group>
      </Canvas>
    </>
  );
}

export default App;
