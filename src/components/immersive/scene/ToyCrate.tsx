"use client";

import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

export type ToyCrateProps = {
  position?: [number, number, number];
  palette?: unknown;
};

export default function ToyCrate({ position = [0, 0, 0] }: ToyCrateProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const vel = useRef(new THREE.Vector3());

  const kick = () => {
    vel.current.set(
      (Math.random() - 0.5) * 4,
      3 + Math.random() * 2,
      (Math.random() - 0.5) * 4,
    );
  };

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dt = Math.min(delta, 0.05);
    vel.current.y -= 9.8 * dt;
    mesh.position.x += vel.current.x * dt;
    mesh.position.y += vel.current.y * dt;
    mesh.position.z += vel.current.z * dt;
    if (mesh.position.y < 0.25) {
      mesh.position.y = 0.25;
      vel.current.y = -vel.current.y * 0.4;
      vel.current.x *= 0.8;
      vel.current.z *= 0.8;
    }
    mesh.rotation.x += vel.current.z * dt * 0.5;
    mesh.rotation.z -= vel.current.x * dt * 0.5;
  });

  return (
    <mesh ref={meshRef} position={position} onClick={(e) => { e.stopPropagation(); kick(); }}>
      <boxGeometry args={[0.5, 0.5, 0.5]} />
      <meshStandardMaterial color="#c8a67a" roughness={0.7} />
    </mesh>
  );
}
