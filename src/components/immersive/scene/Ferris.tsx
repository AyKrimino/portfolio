"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type FerrisProps = {
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

export default function Ferris({ reducedMotion = false, onClick }: FerrisProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [squashUntil, setSquashUntil] = useState(0);

  const handleClick = (e?: { stopPropagation?: () => void }) => {
    e?.stopPropagation?.();
    setSquashUntil(performance.now() / 1000 + 0.3);
    onClick?.(e);
  };

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const t = state.clock.elapsedTime;
    if (reducedMotion) {
      group.scale.set(1, 1, 1);
      group.position.y = 0;
      return;
    }
    const scuttle = Math.sin(t * 3) * 0.04;
    group.position.x = scuttle;
    group.rotation.y = Math.sin(t * 1.5) * 0.15;
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.3;
      group.scale.set(1 + 0.1 * k, 1 - 0.15 * k, 1 + 0.1 * k);
    } else {
      group.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={groupRef} onClick={handleClick} scale={0.8}>
      {/* Body */}
      <mesh position={[0, 0.25, 0]}>
        <sphereGeometry args={[0.25, 12, 10]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      {/* Eyes on stalks */}
      <mesh position={[-0.12, 0.5, 0.1]}>
        <cylinderGeometry args={[0.02, 0.02, 0.15, 6]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      <mesh position={[0.12, 0.5, 0.1]}>
        <cylinderGeometry args={[0.02, 0.02, 0.15, 6]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      <mesh position={[-0.12, 0.6, 0.1]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.12, 0.6, 0.1]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Claws */}
      <mesh position={[-0.35, 0.25, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.15, 0.05, 0.05]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      <mesh position={[0.35, 0.25, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.15, 0.05, 0.05]} />
        <meshStandardMaterial color="#ea580c" roughness={0.5} />
      </mesh>
      {/* Legs */}
      {[-0.15, 0, 0.15].map((x, i) => (
        <mesh key={i} position={[x, 0.05, -0.15]}>
          <boxGeometry args={[0.04, 0.04, 0.12]} />
          <meshStandardMaterial color="#ea580c" roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}
