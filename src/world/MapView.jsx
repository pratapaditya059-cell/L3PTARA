import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import World from "./World";
import { locations } from "./islands";
import { Vector3 } from "three";
const origin = new Vector3();
function Camera({ selected }) {
  const controls = useRef();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useFrame(({ invalidate }, dt) => {
    if (!controls.current) return;
    const target = controls.current.target;
    const goal = selected ? locations[selected] : origin;
    if (target.distanceTo(goal) < 0.001) return;
    target.lerp(goal, reduced ? 1 : 1 - Math.exp(-8 * Math.min(dt, 0.06)));
    controls.current.update();
    invalidate();
  });
  return (
    <OrbitControls
      ref={controls}
      enablePan={false}
      enabled={!selected}
      minDistance={7}
      maxDistance={48}
      maxPolarAngle={1.42}
      minPolarAngle={0.45}
    />
  );
}
export default function MapView({ realms, open, selected, paused }) {
  const aspect = window.innerWidth / window.innerHeight;
  const distance = Math.max(1, 1.04 / aspect);
  const position = [2.8 * distance, 8.8 * distance, 10.8 * distance];
  return (
    <Canvas
      camera={{ position, fov: 48 }}
      frameloop="demand"
      dpr={[1, 1.25]}
      fallback={
        <p className="map-fallback">
          Choose List view to explore without WebGL.
        </p>
      }
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[-3, 6, 4]} intensity={2.3} color="#ffe5c9" />
      <World paused={paused} realms={realms} onRealmClick={open} />
      <Camera selected={selected} />
    </Canvas>
  );
}
