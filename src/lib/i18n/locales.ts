export type Locale = "en" | "pt" | "es";

export const LOCALES: Locale[] = ["en", "pt", "es"];

/**
 * Picks the app language from the browser's preferred languages
 * (`navigator.languages`): the first Portuguese or Spanish entry wins,
 * and anything else falls back to English.
 */
export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const prefix = lang.toLowerCase().split(/[-_]/)[0];
    if (prefix === "en") return "en";
    if (prefix === "pt") return "pt";
    if (prefix === "es") return "es";
  }
  return "en";
}
