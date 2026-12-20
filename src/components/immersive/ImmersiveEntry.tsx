"use client";

import dynamic from "next/dynamic";
import ImmersiveLoadingScreen from "./ImmersiveLoadingScreen";

/**
 * Code-splits the immersive experience: the shell and all of its imports
 * (three, R3F, drei) live outside the normal-mode bundle. The static loading
 * view shows while the chunk loads and always links back to normal mode.
 */
const ImmersiveShell = dynamic(() => import("./ImmersiveShell"), {
  ssr: false,
  loading: () => <ImmersiveLoadingScreen />,
});

export default function ImmersiveEntry() {
  return <ImmersiveShell />;
}
