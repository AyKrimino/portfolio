"use client";

import dynamic from "next/dynamic";
import ImmersiveLoadingScreen from "./ImmersiveLoadingScreen";
import { IMMERSIVE_ENABLED } from "@/lib/features";

/**
 * Code-splits the immersive experience: the shell and all of its imports
 * (three, R3F, drei) live outside the normal-mode bundle. The static loading
 * view shows while the chunk loads and always links back to normal mode.
 * When NEXT_PUBLIC_HIDE_3D is true, the dynamic import is dropped from the
 * build and nothing renders.
 */
const ImmersiveShell = IMMERSIVE_ENABLED
  ? dynamic(() => import("./ImmersiveShell"), {
      ssr: false,
      loading: () => <ImmersiveLoadingScreen />,
    })
  : null;

export default function ImmersiveEntry() {
  if (!ImmersiveShell) return null;
  return <ImmersiveShell />;
}
