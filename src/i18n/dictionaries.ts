import en from "./locales/en.json";
import ar from "./locales/ar.json";
import fr from "./locales/fr.json";
import type { Locale } from "./config";

/** Shape of the English dictionary; every locale file must mirror these keys. */
export type Dictionary = typeof en;

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  ar: ar as Dictionary,
  fr: fr as Dictionary,
};
