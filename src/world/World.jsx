import { realms } from "./islands";
import { Html, useCursor } from "@react-three/drei";
import { useMemo, useState } from "react";
import { landscape } from "./scenery";
import Sky from "./Sky";
function Island({ realm, progress, onRealmClick }) {
  const [hovered, setHovered] = useState(false);
  const { id, position, color } = realm;
  useCursor(hovered);
  const geometry = useMemo(
    () => landscape(id, progress.count),
    [id, progress.count],
  );
  return (
    <group position={position}>
      <Html center position={[0, 1.95, 0]} zIndexRange={[4, 3]}>
        <button
          className={"marker " + (hovered ? "active" : "")}
          onClick={() => onRealmClick(id)}
        >
          {progress.name}{" "}
          <span>
            {progress.count}/{progress.problems.length}
          </span>
        </button>
      </Html>
      <mesh geometry={geometry}>
        <meshStandardMaterial
          vertexColors
          roughness={0.83}
          emissive={color}
          emissiveIntensity={hovered ? 0.17 : 0}
        />
      </mesh>
      {progress.crest && (
        <mesh position={[0, 2, 0]}>
          <cylinderGeometry args={[0.012, 0.08, 2.5, 16]} />
          <meshBasicMaterial color={color} transparent opacity={0.72} />
        </mesh>
      )}
      {hovered && (
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.19, 1.215, 80]} />
          <meshBasicMaterial color={color} side={2} />
        </mesh>
      )}
      <mesh
        position={[0, 0.14, 0]}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(event) => {
          event.stopPropagation();
          if (event.delta < 5) onRealmClick(id);
        }}
      >
        <cylinderGeometry args={[1.08, 1.08, 3.12, 24]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

export default function World({ realms: progress, onRealmClick, paused }) {
  return (
    <>
      <Sky paused={paused} />
      {realms.map((realm) => (
        <Island
          key={realm.id}
          realm={realm}
          progress={progress.find((r) => r.id === realm.id)}
          onRealmClick={onRealmClick}
        />
      ))}
    </>
  );
}
