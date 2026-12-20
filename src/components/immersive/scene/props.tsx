"use client";


import type { ScenePalette } from "./palette";
import type { QualityTier } from "./quality";

type BaseProps = {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  palette: ScenePalette;
  tier: QualityTier;
  reduced?: boolean;
  onClick?: () => void;
};

function wrap(onClick?: () => void) {
  return onClick
    ? {
        onClick: (e: { stopPropagation: () => void }) => {
          e.stopPropagation();
          onClick();
        },
        onPointerOver: () => {
          if (typeof document !== "undefined") document.body.style.cursor = "pointer";
        },
        onPointerOut: () => {
          if (typeof document !== "undefined") document.body.style.cursor = "";
        },
      }
    : {};
}

export function Rock({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} {...wrap(onClick)}>
      <dodecahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color={palette.surfaceAlt} roughness={0.9} metalness={0.05} />
    </mesh>
  );
}

export function Crate({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <mesh position={position} rotation={rotation} scale={scale} {...wrap(onClick)}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color={palette.warm} roughness={0.7} metalness={0.1} />
    </mesh>
  );
}

export function Tree({ position = [0, 0, 0], scale = 1, palette, tier, onClick }: BaseProps) {
  const seg = tier === "low" ? 6 : 10;
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.06, 0.1, 1.0, seg]} />
        <meshStandardMaterial color={palette.warm} roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.3, 0]}>
        <coneGeometry args={[0.45, 0.9, seg]} />
        <meshStandardMaterial color={palette.signal} roughness={0.6} />
      </mesh>
    </group>
  );
}

export function Cloud({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 8, 6]} />
        <meshStandardMaterial color={palette.paper} roughness={0.9} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.45, -0.1, 0]}>
        <sphereGeometry args={[0.35, 8, 6]} />
        <meshStandardMaterial color={palette.paper} roughness={0.9} transparent opacity={0.85} />
      </mesh>
      <mesh position={[-0.4, -0.05, 0.1]}>
        <sphereGeometry args={[0.3, 8, 6]} />
        <meshStandardMaterial color={palette.paper} roughness={0.9} transparent opacity={0.85} />
      </mesh>
    </group>
  );
}

export function Mug({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh>
        <cylinderGeometry args={[0.12, 0.1, 0.22, 12]} />
        <meshStandardMaterial color={palette.paper} roughness={0.5} />
      </mesh>
      <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.07, 0.02, 6, 12]} />
        <meshStandardMaterial color={palette.paper} roughness={0.5} />
      </mesh>
    </group>
  );
}

export function RubberDuck({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.12, 0]}>
        <sphereGeometry args={[0.16, 10, 8]} />
        <meshStandardMaterial color={palette.warm} roughness={0.4} />
      </mesh>
      <mesh position={[0.1, 0.22, 0]}>
        <sphereGeometry args={[0.1, 8, 6]} />
        <meshStandardMaterial color={palette.warm} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Lamp({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.8, 8]} />
        <meshStandardMaterial color={palette.edge} roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, 0.85, 0]}>
        <sphereGeometry args={[0.12, 8, 6]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Antenna({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 1.2, 6]} />
        <meshStandardMaterial color={palette.edge} roughness={0.5} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Flower({ position = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.3, 6]} />
        <meshStandardMaterial color={palette.edge} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.32, 0]}>
        <sphereGeometry args={[0.08, 8, 6]} />
        <meshBasicMaterial color={palette.signal} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Signpost({ position = [0, 0, 0], rotation = [0, 0, 0], scale = 1, palette, onClick }: BaseProps) {
  return (
    <group position={position} rotation={rotation} scale={scale} {...wrap(onClick)}>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 1.2, 6]} />
        <meshStandardMaterial color={palette.edge} roughness={0.6} />
      </mesh>
      <mesh position={[0.25, 1.1, 0]}>
        <boxGeometry args={[0.5, 0.18, 0.04]} />
        <meshStandardMaterial color={palette.paper} roughness={0.5} />
      </mesh>
    </group>
  );
}
