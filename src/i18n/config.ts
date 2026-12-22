export const LOCALES = ["en", "ar", "fr"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_STORAGE_KEY = "portfolio:locale";

export type Direction = "ltr" | "rtl";

export type LocaleMeta = {
  /** Native name shown in the language switcher. */
  label: string;
  /** Short code shown in the compact switcher. */
  shortLabel: string;
  dir: Direction;
  /** Value for the <html lang> attribute. */
  htmlLang: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: { label: "English", shortLabel: "EN", dir: "ltr", htmlLang: "en" },
  ar: { label: "العربية", shortLabel: "AR", dir: "rtl", htmlLang: "ar" },
  fr: { label: "Français", shortLabel: "FR", dir: "ltr", htmlLang: "fr" },
};

export function isLocale(value: unknown): value is Locale {
  return (
    typeof value === "string" && (LOCALES as readonly string[]).includes(value)
  );
}

/** Normalize an unknown value (storage, html lang) to a supported locale. */
export function normalizeLocale(value: string | null | undefined): Locale {
  if (!value) return DEFAULT_LOCALE;
  const base = value.toLowerCase().split("-")[0];
  return isLocale(base) ? base : DEFAULT_LOCALE;
}

export function getLocaleDir(locale: Locale): Direction {
  return LOCALE_META[locale].dir;
}
