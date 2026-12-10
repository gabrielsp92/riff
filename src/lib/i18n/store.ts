import { create } from "zustand";
import type { Locale } from "./locales";

interface LocaleState {
  locale: Locale;
  setLocale: (l: Locale) => void;
}

// Starts as English so the static prerender and the first client render
// match; Shell switches it to the browser's language after mount.
export const useLocaleStore = create<LocaleState>((set) => ({
  locale: "en",
  setLocale: (locale) => set({ locale }),
}));

/** Current locale, for non-React code (e.g. starting a game round). */
export function currentLocale(): Locale {
  return useLocaleStore.getState().locale;
}
