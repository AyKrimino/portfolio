"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type TuxProps = {
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

export default function Tux({ reducedMotion = false, onClick }: TuxProps) {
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
    const waddle = Math.sin(t * 2) * 0.05;
    group.rotation.z = waddle;
    group.position.y = Math.abs(Math.sin(t * 2)) * 0.05;
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.3;
      group.scale.set(1 + 0.15 * k, 1 - 0.2 * k, 1 + 0.15 * k);
    } else {
      group.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={groupRef} onClick={handleClick} scale={0.9}>
      {/* Body */}
      <mesh position={[0, 0.5, 0]}>
        <sphereGeometry args={[0.35, 12, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      {/* Belly */}
      <mesh position={[0, 0.45, 0.28]}>
        <sphereGeometry args={[0.22, 10, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.7} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.95, 0]}>
        <sphereGeometry args={[0.28, 12, 10]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
      </mesh>
      {/* Beak */}
      <mesh position={[0, 0.9, 0.28]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.08, 0.18, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.09, 1.0, 0.22]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.09, 1.0, 0.22]}>
        <sphereGeometry args={[0.05, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Feet */}
      <mesh position={[-0.12, 0.08, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.1, 0.12, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
      <mesh position={[0.12, 0.08, 0.1]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.1, 0.12, 8]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.5} />
      </mesh>
    </group>
  );
}
