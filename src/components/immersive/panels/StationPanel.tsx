"use client";

import { useState, type ReactNode } from "react";

type Snap = "peek" | "half" | "full";

type Props = {
  /** Unique panel id; the heading gets `${id}-title`. */
  id: string;
  title: string;
  onClose: () => void;
  /** Move focus to the Close button on mount (opened from a control). */
  focusOnMount?: boolean;
  /** Link target for "Open this section in normal mode". */
  normalHref?: string;
  /** Short summary shown in the peek state. */
  summary?: ReactNode;
  children: ReactNode;
};

const SNAP_HEIGHT: Record<Snap, string> = {
  peek: "max-h-[12rem]",
  half: "max-h-[45svh]",
  full: "max-h-[min(85svh,calc(100svh-13rem))]",
};

/**
 * Docked, non-modal info dock: right-side panel on desktop, bottom sheet on
 * mobile, with peek / half / full snap states. Never traps focus.
 */
export default function StationPanel({
  id,
  title,
  onClose,
  normalHref,
  summary,
  children,
}: Props) {
  const [snap, setSnap] = useState<Snap>("full");

  const expand = () => setSnap((current) => (current === "peek" ? "half" : "full"));
  const collapse = () => setSnap((current) => (current === "full" ? "half" : "peek"));

  return (
    <aside
      id={id}
      role="complementary"
      aria-labelledby={`${id}-title`}
      className={`fixed left-3 right-3 bottom-[calc(7.75rem+env(safe-area-inset-bottom))] z-30 flex flex-col rounded-[4px] border border-border bg-card/95 text-card-foreground shadow-lg backdrop-blur-md motion-safe:animate-[immersive-sheet-in_240ms_var(--ease-out)] sm:left-auto sm:right-6 sm:top-24 sm:bottom-44 sm:w-[21rem] sm:motion-safe:animate-[immersive-panel-in_240ms_var(--ease-out)] lg:bottom-28 xl:w-[23rem] ${SNAP_HEIGHT[snap]} sm:max-h-none`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <h2 id={`${id}-title`} className="text-heading text-foreground">
          {title}
        </h2>
        <div className="flex items-center gap-2">
          {snap !== "peek" && (
            <button
              type="button"
              onClick={collapse}
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-[4px] border border-border px-3 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
            >
              Collapse
            </button>
          )}
          {snap !== "full" && (
            <button
              type="button"
              onClick={expand}
              className="inline-flex h-11 min-w-11 items-center justify-center rounded-[4px] border border-border px-3 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
            >
              Read more
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-[4px] border border-border px-3 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {snap === "peek" ? (
          <div className="space-y-3">
            {summary ?? (
              <p className="text-sm text-muted-foreground">
                Tap to read the full section.
              </p>
            )}
            <button
              type="button"
              onClick={expand}
              className="inline-flex h-11 items-center justify-center rounded-[4px] border border-border px-4 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
            >
              Read more
            </button>
          </div>
        ) : (
          children
        )}
        {normalHref && (
          <div className="mt-4 border-t border-border pt-3">
            <a
              href={normalHref}
              className="text-sm font-medium text-signal-ink underline-offset-2 hover:underline"
            >
              Open this section in normal mode
            </a>
          </div>
        )}
      </div>
    </aside>
  );
}
