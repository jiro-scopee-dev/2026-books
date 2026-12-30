import { Float, OrbitControls } from "@react-three/drei";
import { Book } from "./Book";

// Based on AD757/3D-Book-threejs Experience; lighting/scale tuned so the
// whole book fits a portrait phone with margins and pages never go black
// (no remote Environment HDR fetch — plain lights only).
const SHADOW_MAP_SIZE = 1024;
const FLOOR_SIZE = 100;

export const Experience = ({ portrait }) => {
  const scale = portrait ? 0.88 : 1.2;
  return (
    <>
      <Float rotation-x={-Math.PI / 10} floatIntensity={0.55} speed={1.4} rotationIntensity={0.55}>
        <Book scale={scale} position-y={portrait ? 0.18 : 0} />
      </Float>

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={10}
        minPolarAngle={Math.PI / 3.2}
        maxPolarAngle={Math.PI / 1.7}
        minAzimuthAngle={-0.65}
        maxAzimuthAngle={0.65}
      />

      <ambientLight intensity={1.5} />
      <directionalLight
        position={[2, 5, 3]}
        intensity={1.6}
        castShadow
        shadow-mapSize={[SHADOW_MAP_SIZE, SHADOW_MAP_SIZE]}
        shadow-bias={-0.0001}
      />
      <directionalLight position={[-3, 2, 4]} intensity={0.7} color="#ffd9c4" />

      <mesh position-y={-1.5} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[FLOOR_SIZE, FLOOR_SIZE]} />
        <shadowMaterial transparent opacity={0.18} />
      </mesh>
    </>
  );
};
