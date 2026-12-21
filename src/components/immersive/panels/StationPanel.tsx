"use client";

import { useEffect, useRef, type ReactNode } from "react";

type Props = {
  /** Unique panel id; the heading gets `${id}-title`. */
  id: string;
  title: string;
  onClose: () => void;
  /** Move focus to the Close button on mount (opened from a control). */
  focusOnMount?: boolean;
  /** Link target for "Open this section in normal mode". */
  normalHref?: string;
  children: ReactNode;
};

/**
 * Docked, non-modal info panel: right-side panel on desktop, bottom sheet on
 * mobile, placed above the bottom HUD. Never traps focus.
 */
export default function StationPanel({
  id,
  title,
  onClose,
  focusOnMount = false,
  normalHref,
  children,
}: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (focusOnMount) closeRef.current?.focus();
  }, [focusOnMount]);

  return (
    <aside
      id={id}
      role="complementary"
      aria-labelledby={`${id}-title`}
      className="fixed left-3 right-3 bottom-[calc(7.75rem+env(safe-area-inset-bottom))] z-30 flex max-h-[min(58svh,calc(100svh-13rem))] flex-col rounded-[4px] border border-border bg-card/95 text-card-foreground shadow-lg backdrop-blur-md motion-safe:animate-[immersive-sheet-in_280ms_var(--ease-spring)] sm:left-auto sm:right-6 sm:top-24 sm:bottom-44 sm:max-h-none sm:w-[21rem] sm:motion-safe:animate-[immersive-panel-in_280ms_var(--ease-spring)] lg:bottom-28 xl:w-[23rem]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-2.5">
        <h2 id={`${id}-title`} className="text-heading text-foreground">
          {title}
        </h2>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded-[4px] border border-border px-3 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
        >
          Close
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
        {children}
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
