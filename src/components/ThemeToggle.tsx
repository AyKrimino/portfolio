"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/i18n/I18nProvider";

export function ThemeToggle({ className }: { className?: string } = {}) {
  const { setTheme, resolvedTheme } = useTheme();
  const { t } = useI18n();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className={cn("h-10 w-10", className)} />;

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      aria-label={t("nav.toggleTheme")}
      className={cn(
        "inline-flex h-10 w-10 items-center justify-center rounded-[4px] text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent hover:text-foreground cursor-pointer",
        className,
      )}
    >
      {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}
