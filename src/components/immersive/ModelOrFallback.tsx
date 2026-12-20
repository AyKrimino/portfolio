"use client";

import { Component, Suspense, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import { withBasePath } from "@/lib/base-path";
import { MODEL_CONFIG, type ModelConfig, type ModelId } from "./model-config";

type BoundaryProps = {
  fallback: ReactNode;
  children: ReactNode;
};

/** A failed model load keeps the procedural stand-in; no error UI is shown. */
class ModelErrorBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    // Intentionally silent: the procedural stand-in is the fallback.
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedModel({ config }: { config: ModelConfig }) {
  const gltf = useGLTF(withBasePath(config.file));
  const object = useMemo(() => gltf.scene.clone(true), [gltf.scene]);

  return (
    <group
      position={config.offset}
      rotation={config.rotation}
      scale={config.scale}
    >
      {/* dispose={null}: geometry stays owned by the drei loader cache */}
      <primitive object={object} dispose={null} />
    </group>
  );
}

type Props = {
  id: ModelId;
  /** Procedural stand-in (R3F nodes) shown while no GLB exists or on failure. */
  fallback: ReactNode;
};

export default function ModelOrFallback({ id, fallback }: Props) {
  const config = MODEL_CONFIG[id];

  if (!config.available) return <>{fallback}</>;

  return (
    <ModelErrorBoundary key={id} fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedModel config={config} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
