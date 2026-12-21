"use client";

import { Check, Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LOCALES, LOCALE_META } from "@/i18n/config";
import { useI18n } from "@/i18n/I18nProvider";
import { cn } from "@/lib/utils";

/** Compact dropdown switcher for the navigation bar. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.changeLanguage")}
          className={cn(
            "inline-flex h-11 items-center justify-center gap-1.5 rounded-[4px] px-2 text-sm font-medium text-muted-foreground transition-colors duration-[var(--duration-fast)] ease-standard hover:bg-accent hover:text-foreground cursor-pointer",
            className,
          )}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          <span className="hidden lg:inline">{LOCALE_META[locale].shortLabel}</span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-36">
        {LOCALES.map((code) => (
          <DropdownMenuItem
            key={code}
            onSelect={() => setLocale(code)}
            aria-current={locale === code ? "true" : undefined}
            className="cursor-pointer gap-3"
          >
            <span lang={LOCALE_META[code].htmlLang} className="flex-1">
              {LOCALE_META[code].label}
            </span>
            {locale === code && (
              <Check className="h-4 w-4 text-signal-ink" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Inline three-button group used inside the mobile navigation sheet. */
export function LanguageSwitcherGroup({ className }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();

  return (
    <div
      role="group"
      aria-label={t("nav.changeLanguage")}
      className={cn("flex flex-wrap gap-1.5", className)}
    >
      {LOCALES.map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            lang={LOCALE_META[code].htmlLang}
            onClick={() => setLocale(code)}
            aria-pressed={active}
            className={cn(
              "inline-flex h-11 flex-1 items-center justify-center rounded-[4px] border px-3 text-sm font-medium transition-colors duration-[var(--duration-fast)] ease-standard cursor-pointer",
              active
                ? "border-signal/40 bg-accent text-foreground"
                : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
            )}
          >
            {LOCALE_META[code].label}
          </button>
        );
      })}
    </div>
  );
}
