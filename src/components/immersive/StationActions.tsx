"use client";

export type StationAction = {
  /** Stable id used to restore focus after a panel closes. */
  id: string;
  label: string;
  onSelect: () => void;
};

type Props = {
  actions: StationAction[];
};

/**
 * DOM controls that mirror the clickable canvas objects of the current
 * station (accessible names from IMMERSIVE_PLAN §8). Shown when the station
 * panel is closed; selecting one opens the panel and moves focus into it.
 */
export default function StationActions({ actions }: Props) {
  if (actions.length === 0) return null;

  return (
    <div className="fixed left-3 right-3 bottom-[calc(7.75rem+env(safe-area-inset-bottom))] z-30 flex flex-wrap gap-2 sm:left-6 sm:right-auto sm:bottom-44 lg:bottom-28">
      {actions.map((action) => (
        <button
          key={action.id}
          id={action.id}
          type="button"
          onClick={action.onSelect}
          className="inline-flex h-11 items-center justify-center rounded-[4px] border border-border bg-background/85 px-3 text-sm font-medium text-foreground backdrop-blur-md transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer"
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}
