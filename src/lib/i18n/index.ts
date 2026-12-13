import type { Locale } from "./locales";
import { useLocaleStore } from "./store";
import { shell } from "./messages/shell";
import { tuner } from "./messages/tuner";
import { metronome } from "./messages/metronome";
import { games } from "./messages/games";
import { ear } from "./messages/ear";
import { concepts } from "./messages/concepts";
import { setlist } from "./messages/setlist";
import { sheets } from "./messages/sheets";

export type { Locale } from "./locales";
export { detectLocale, LOCALES } from "./locales";
export { useLocaleStore, currentLocale } from "./store";

// One dictionary per UI area; each area file holds en/pt/es side by side and
// types pt/es against en, so a missing or extra key fails the build.
const AREAS = { shell, tuner, metronome, games, ear, concepts, setlist, sheets };

type Areas = typeof AREAS;
export type Messages = { [K in keyof Areas]: Areas[K]["en"] };

const cache = new Map<Locale, Messages>();

export function getMessages(locale: Locale): Messages {
  let m = cache.get(locale);
  if (!m) {
    m = Object.fromEntries(
      Object.entries(AREAS).map(([k, area]) => [k, area[locale]])
    ) as Messages;
    cache.set(locale, m);
  }
  return m;
}

export function useLocale(): Locale {
  return useLocaleStore((s) => s.locale);
}

/** UI strings for the current locale. */
export function useT(): Messages {
  return getMessages(useLocale());
}
