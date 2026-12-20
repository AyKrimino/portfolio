"use client";

import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

export type BeetleProps = {
  reducedMotion?: boolean;
  onClick?: (event?: { stopPropagation?: () => void }) => void;
};

export default function Beetle({ reducedMotion = false, onClick }: BeetleProps) {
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
      group.rotation.y = 0;
      return;
    }
    const scuttle = Math.sin(t * 4) * 0.05;
    group.position.x = scuttle;
    group.rotation.y = Math.sin(t * 2) * 0.2;
    const now = t;
    if (squashUntil > now) {
      const k = Math.max(0, squashUntil - now) / 0.3;
      group.scale.set(1 + 0.15 * k, 1 - 0.2 * k, 1 + 0.15 * k);
    } else {
      group.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={groupRef} onClick={handleClick} scale={0.8}>
      {/* Shell */}
      <mesh position={[0, 0.22, -0.05]} rotation={[Math.PI / 6, 0, 0]}>
        <sphereGeometry args={[0.24, 12, 10]} />
        <meshStandardMaterial color="#22c55e" roughness={0.5} metalness={0.1} />
      </mesh>
      {/* Shell line */}
      <mesh position={[0, 0.24, -0.05]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.01, 0.01, 0.4, 6]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      {/* Head */}
      <mesh position={[0, 0.2, 0.22]}>
        <sphereGeometry args={[0.12, 10, 8]} />
        <meshStandardMaterial color="#16a34a" roughness={0.5} />
      </mesh>
      {/* Eyes */}
      <mesh position={[-0.06, 0.24, 0.3]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.06, 0.24, 0.3]}>
        <sphereGeometry args={[0.035, 8, 6]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Antennae */}
      <mesh position={[-0.05, 0.3, 0.28]} rotation={[0.6, 0, -0.3]}>
        <cylinderGeometry args={[0.01, 0.01, 0.18, 6]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      <mesh position={[0.05, 0.3, 0.28]} rotation={[0.6, 0, 0.3]}>
        <cylinderGeometry args={[0.01, 0.01, 0.18, 6]} />
        <meshStandardMaterial color="#15803d" roughness={0.6} />
      </mesh>
      {/* Legs */}
      {[-0.18, 0, 0.18].map((x, i) => (
        <mesh key={i} position={[x, 0.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.18, 6]} />
          <meshStandardMaterial color="#15803d" roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}
