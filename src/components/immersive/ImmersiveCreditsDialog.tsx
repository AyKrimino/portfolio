"use client";

import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { CREDITS } from "./credits";

/**
 * Credits panel. Lists external assets from the register (empty while all
 * geometry is procedural). Focus moves to Close on open, Esc closes, and
 * focus returns to the trigger on close.
 */
export default function ImmersiveCreditsDialog({
  onClose,
}: {
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-background/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="immersive-credits-title"
        className="relative w-full max-w-md rounded-[4px] border border-border bg-card p-5 text-card-foreground"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="immersive-credits-title" className="text-subheading">
            Model credits
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="inline-flex h-11 items-center gap-1.5 rounded-[4px] border border-border px-3 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Close
          </button>
        </div>

        {CREDITS.length > 0 && (
          <ul className="mt-4 space-y-2 text-sm">
            {CREDITS.map((entry, index) => (
              <li key={index} className="text-foreground">
                {entry.text}
                {entry.url && (
                  <>
                    {" "}
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all text-signal-ink underline underline-offset-2"
                    >
                      Source
                    </a>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
