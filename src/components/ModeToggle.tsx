"use client";

import Link from "next/link";
import { setStoredMode } from "@/lib/immersive-storage";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

type Props = {
  mode: "normal" | "3d";
  /** Single-link compact form for tight nav widths. */
  compact?: boolean;
  className?: string;
};

const ITEM_BASE =
  "inline-flex h-11 items-center justify-center rounded-[4px] px-3 text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard";

const ITEM_ACTIVE = "bg-primary text-primary-foreground";
const ITEM_IDLE =
  "text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer";

/**
 * "Normal | 3D" mode switch. The current mode is a plain span; the other mode
 * is a link to its route. Compact form renders only the link to the other mode.
 */
export default function ModeToggle({ mode, compact, className }: Props) {
  const { t } = useI18n();
  const isNormal = mode === "normal";
  const normalLabel = t("nav.normalMode");
  const threeDLabel = t("nav.mode3d");

  if (compact) {
    return (
      <Link
        href={isNormal ? "/immersive" : "/"}
        onClick={() => setStoredMode(isNormal ? "3d" : "normal")}
        className={cn(
          ITEM_BASE,
          "border border-border bg-background/60 text-foreground hover:bg-accent",
          className,
        )}
      >
        {isNormal ? threeDLabel : normalLabel}
      </Link>
    );
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[4px] border border-border bg-background/60 p-0.5",
        className,
      )}
    >
      {isNormal ? (
        <span aria-current="page" className={cn(ITEM_BASE, ITEM_ACTIVE)}>
          {normalLabel}
        </span>
      ) : (
        <Link
          href="/"
          onClick={() => setStoredMode("normal")}
          className={cn(ITEM_BASE, ITEM_IDLE)}
        >
          {normalLabel}
        </Link>
      )}
      {isNormal ? (
        <Link
          href="/immersive"
          onClick={() => setStoredMode("3d")}
          className={cn(ITEM_BASE, ITEM_IDLE)}
        >
          {threeDLabel}
        </Link>
      ) : (
        <span aria-current="page" className={cn(ITEM_BASE, ITEM_ACTIVE)}>
          {threeDLabel}
        </span>
      )}
    </div>
  );
}
