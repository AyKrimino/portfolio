import Link from "next/link";

type Props = {
  /** Real loading percentage (0–100). Omitted for the static chunk fallback. */
  progress?: number;
};

/**
 * Loading screen for `/immersive`. Always offers the escape to normal mode.
 * With a number it shows real progress; without one it shows an indeterminate
 * bar while the immersive shell chunk is still downloading.
 */
export default function ImmersiveLoadingScreen({ progress }: Props) {
  const hasProgress = typeof progress === "number";
  const pct = hasProgress
    ? Math.min(100, Math.max(0, Math.round(progress)))
    : null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground"
    >
      <p id="immersive-loading-label" className="text-sm font-medium">
        Loading 3D experience…
      </p>

      {hasProgress ? (
        <>
          <div
            role="progressbar"
            aria-labelledby="immersive-loading-label"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct ?? 0}
            className="h-1 w-56 max-w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full bg-signal transition-[width] duration-[var(--duration-base)] ease-out"
              style={{ width: `${pct ?? 0}%` }}
            />
          </div>
          <p aria-hidden="true" className="text-xs tabular-nums text-muted-foreground">
            {pct}%
          </p>
        </>
      ) : (
        <div
          aria-hidden="true"
          className="h-1 w-56 max-w-full overflow-hidden rounded-full bg-muted"
        >
          <div className="h-full w-1/3 animate-pulse-signal bg-signal" />
        </div>
      )}

      <Link
        href="/"
        className="inline-flex h-11 items-center justify-center rounded-[4px] border border-border px-4 text-sm font-medium text-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent"
      >
        Switch to normal mode
      </Link>
    </div>
  );
}
