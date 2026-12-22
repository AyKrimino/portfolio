"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  type Direction,
  type Locale,
} from "./config";
import { translate, translateOr, type TranslationParams } from "./translate";

type I18nContextValue = {
  locale: Locale;
  dir: Direction;
  setLocale: (locale: Locale) => void;
  /** Translate a key (falls back to English, then the key). */
  t: (key: string, params?: TranslationParams) => string;
  /** Translate a key, falling back to a base value from data files. */
  tr: (key: string, fallback: string, params?: TranslationParams) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * Client-side locale provider. English is the default on first visit; the
 * chosen locale is stored in localStorage (`portfolio:locale`) and applied to
 * <html lang> and <html dir>. Works with the static export (no server runtime).
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    } catch {
      // storage unavailable: keep the default locale
    }
    const initial = normalizeLocale(stored ?? document.documentElement.lang);
    if (initial !== DEFAULT_LOCALE) setLocaleState(initial);
  }, []);

  useEffect(() => {
    const meta = LOCALE_META[locale];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // storage unavailable: language choice simply is not remembered
    }
  }, []);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      dir: LOCALE_META[locale].dir,
      setLocale,
      t: (key, params) => translate(locale, key, params),
      tr: (key, fallback, params) => translateOr(locale, key, fallback, params),
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useI18n must be used inside I18nProvider");
  }
  return context;
}
