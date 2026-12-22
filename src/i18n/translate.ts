import { DEFAULT_LOCALE, type Locale } from "./config";
import { DICTIONARIES } from "./dictionaries";

export type TranslationParams = Record<string, string | number>;

function lookup(dictionary: unknown, key: string): string | undefined {
  let current: unknown = dictionary;
  for (const part of key.split(".")) {
    if (current === null || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === "string" ? current : undefined;
}

export function interpolate(
  template: string,
  params?: TranslationParams,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => {
    const value = params[name];
    return value === undefined ? match : String(value);
  });
}

/** Translate a key. Falls back to English, then to the key itself. */
export function translate(
  locale: Locale,
  key: string,
  params?: TranslationParams,
): string {
  const value =
    lookup(DICTIONARIES[locale], key) ??
    lookup(DICTIONARIES[DEFAULT_LOCALE], key) ??
    key;
  return interpolate(value, params);
}

/** Translate a key, falling back to a base (English) value from data files. */
export function translateOr(
  locale: Locale,
  key: string,
  fallback: string,
  params?: TranslationParams,
): string {
  const value =
    lookup(DICTIONARIES[locale], key) ??
    lookup(DICTIONARIES[DEFAULT_LOCALE], key) ??
    fallback;
  return interpolate(value, params);
}
