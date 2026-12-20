"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "immersive-coachmark-dismissed";

/**
 * One-time dismissible coachmark: "Tap objects to explore". Stored in
 * localStorage so it only shows on the first visit.
 */
export default function ImmersiveCoachmark() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "1") return;
    } catch {
      return;
    }
    const timer = window.setTimeout(() => setVisible(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // ignore
    }
  };

  return (
    <div
      role="status"
      className="fixed bottom-[calc(9.5rem+env(safe-area-inset-bottom))] left-1/2 z-40 -translate-x-1/2 rounded-[4px] border border-border bg-card/95 px-4 py-2 text-sm font-medium text-card-foreground shadow-lg backdrop-blur-md sm:bottom-40"
    >
      <span>Tap objects to explore</span>
      <button
        type="button"
        onClick={dismiss}
        className="ml-3 inline-flex h-8 min-w-8 items-center justify-center rounded-[4px] border border-border px-2 text-xs font-medium text-foreground hover:bg-accent cursor-pointer"
        aria-label="Dismiss"
      >
        OK
      </button>
    </div>
  );
}
