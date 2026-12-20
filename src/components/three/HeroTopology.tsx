"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import TopologyPlaceholder from "./TopologyPlaceholder";

const TopologyScene = dynamic(() => import("./TopologyScene"), {
  ssr: false,
  loading: () => <TopologyPlaceholder />,
});

/**
 * Mounts the WebGL scene only after the hero copy has painted (idle callback).
 * Until then, or if the chunk fails to load, the static SVG placeholder shows.
 */
export default function HeroTopology() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let idleId: number | undefined;
    let timeoutId: number | undefined;

    const start = () => setReady(true);

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 300 });
    } else {
      timeoutId = window.setTimeout(start, 150);
    }

    return () => {
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    };
  }, []);

  return ready ? <TopologyScene /> : <TopologyPlaceholder />;
}
