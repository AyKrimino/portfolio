"use client";

import Link from "next/link";
import ModeToggle from "@/components/ModeToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { setStoredMode } from "@/lib/immersive-storage";
import { cn } from "@/lib/utils";
import { STATIONS, STATION_COUNT } from "./stations";

type Props = {
  station: number;
  progress: number;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onSelectStation: (index: number) => void;
  onFitAll: () => void;
  onOpenCredits: () => void;
};

const HUD_BUTTON =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[4px] border border-border bg-background/85 px-3 text-sm font-medium text-foreground backdrop-blur-md transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent cursor-pointer";

export default function ImmersiveHud({
  station,
  progress,
  menuOpen,
  onToggleMenu,
  onSelectStation,
  onFitAll,
  onOpenCredits,
}: Props) {
  const percent = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  const currentLabel = STATIONS[station].label;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-start justify-between gap-2">
          <ModeToggle mode="3d" className="bg-background/85 backdrop-blur-md" />

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            <ThemeToggle className="h-11 w-11 border border-border bg-background/85 text-foreground backdrop-blur-md hover:bg-accent" />
            <button type="button" onClick={onOpenCredits} className={HUD_BUTTON}>
              Credits
            </button>
            <Link
              href="/"
              onClick={() => setStoredMode("normal")}
              className={HUD_BUTTON}
            >
              Exit to normal mode
            </Link>
          </div>
        </div>
      </header>

      <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 lg:flex-row lg:items-end lg:justify-between">
          <div className="w-full rounded-[4px] border border-border bg-background/85 px-3 py-2.5 backdrop-blur-md lg:w-auto lg:min-w-72">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="font-medium text-foreground">{currentLabel}</span>
              <span
                id="immersive-progress-label"
                className="tabular-nums text-muted-foreground"
              >
                Station {station + 1} of {STATION_COUNT}
              </span>
            </div>
            <div
              role="progressbar"
              aria-labelledby="immersive-progress-label"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-muted lg:min-w-72"
            >
              <div
                className="h-full bg-signal transition-[width] duration-[var(--duration-fast)] ease-out"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>

          <div className="flex flex-col items-stretch gap-2 lg:items-end">
            <nav
              id="immersive-station-menu"
              aria-labelledby="immersive-progress-label"
              className={cn(
                "rounded-[4px] border border-border bg-background/85 p-1.5 backdrop-blur-md",
                menuOpen ? "block" : "hidden sm:block",
              )}
            >
              <ul className="flex flex-col gap-0.5 sm:flex-row sm:flex-wrap sm:items-center">
                {STATIONS.map((item, index) => {
                  const current = index === station;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectStation(index)}
                        aria-current={current ? "step" : undefined}
                        className={cn(
                          "inline-flex h-11 w-full items-center gap-2 rounded-[4px] px-3 text-left text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard cursor-pointer sm:w-auto",
                          current
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground",
                        )}
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-1.5 w-1.5 shrink-0 rounded-full",
                            current ? "bg-signal" : "bg-muted-foreground/60",
                          )}
                        />
                        {item.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <button
              type="button"
              onClick={onFitAll}
              className={HUD_BUTTON}
            >
              Fit all
            </button>
            <button
              type="button"
              onClick={onToggleMenu}
              aria-expanded={menuOpen}
              aria-controls="immersive-station-menu"
              className={cn(HUD_BUTTON, "sm:hidden")}
            >
              Open station menu
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
