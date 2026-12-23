"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  dismiss3dCard,
  getStoredMode,
  is3dCardDismissed,
  setStoredMode,
} from "@/lib/immersive-storage";
import { useI18n } from "@/i18n/I18nProvider";
import { IMMERSIVE_ENABLED } from "@/lib/features";

/**
 * Dismissible, non-blocking first-visit card. Shown once on `/` until the
 * user dismisses it, or again when they last chose 3D mode. Renders nothing
 * until mounted and never redirects.
 */
export default function ModeReturnCard() {
  const [visible, setVisible] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    if (!IMMERSIVE_ENABLED) return;
    if (is3dCardDismissed()) return;
    const mode = getStoredMode();
    if (mode === "3d" || mode === null) setVisible(true);
  }, []);

  if (!IMMERSIVE_ENABLED || !visible) return null;

  const dismiss = () => {
    dismiss3dCard();
    setVisible(false);
  };

  return (
    <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] start-[max(1rem,env(safe-area-inset-left))] rtl:start-[max(1rem,env(safe-area-inset-right))] z-40 flex max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-[4px] border border-border bg-card p-3 text-card-foreground sm:flex-row sm:items-center sm:gap-2">
      <Link
        href="/immersive"
        onClick={() => {
          setStoredMode("3d");
          dismiss3dCard();
        }}
        className="inline-flex h-11 items-center justify-center rounded-[4px] bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-primary/90"
      >
        {t("mode.continue3d")}
      </Link>
      <button
        type="button"
        onClick={dismiss}
        className="inline-flex h-11 items-center justify-center rounded-[4px] px-3 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent hover:text-foreground cursor-pointer"
      >
        {t("mode.notNow")}
      </button>
    </div>
  );
}
