"use client";

import Link from "next/link";
import { setStoredMode } from "@/lib/immersive-storage";

type Props = {
  /** True when WebGL is missing: no override, normal mode is the only option. */
  hard: boolean;
  onContinue: () => void;
  /** WebGL context lost: offers "Reload scene" instead of "Continue anyway". */
  contextLost?: boolean;
  onReload?: () => void;
};

/**
 * Non-blocking eligibility notice. Recommends normal mode; offers "Continue
 * anyway" for soft signals (reduced motion, save-data, low-end device) and
 * always offers the exit to normal mode.
 */
export default function ImmersiveNotice({
  hard,
  onContinue,
  contextLost = false,
  onReload,
}: Props) {
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-[calc(env(safe-area-inset-top)+7.5rem)] z-[45] mx-auto w-full max-w-md px-3 sm:top-20"
    >
      <div className="rounded-[4px] border border-border bg-card p-4 text-card-foreground">
        <p className="text-sm leading-relaxed text-foreground">
          {contextLost
            ? "The 3D scene stopped responding. Reload the scene or use normal mode."
            : "Your device may not run 3D mode smoothly. Normal mode is recommended."}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {contextLost && onReload && (
            <button
              type="button"
              onClick={onReload}
              className="inline-flex h-11 items-center justify-center rounded-[4px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-primary/90 cursor-pointer"
            >
              Reload scene
            </button>
          )}
          {!hard && !contextLost && (
            <button
              type="button"
              onClick={onContinue}
              className="inline-flex h-11 items-center justify-center rounded-[4px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-primary/90 cursor-pointer"
            >
              Continue anyway
            </button>
          )}
          <Link
            href="/"
            onClick={() => setStoredMode("normal")}
            className="inline-flex h-11 items-center justify-center rounded-[4px] border border-border px-4 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
          >
            Exit to normal mode
          </Link>
        </div>
      </div>
    </div>
  );
}
