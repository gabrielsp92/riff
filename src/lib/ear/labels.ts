import { chordLabelForKey } from "./games/chordGuess";
import { intervalLabelForKey } from "./games/noteDistance";
import { triviaLabelForKey } from "./games/trivia";
import type { Locale } from "../i18n/locales";

/** Human label for any stats item key ("chord:maj7" → "Major 7"). */
export function itemLabel(itemKey: string, locale: Locale = "en"): string {
  if (itemKey.startsWith("chord:")) return chordLabelForKey(itemKey, locale);
  if (itemKey.startsWith("interval:")) return intervalLabelForKey(itemKey, locale);
  if (itemKey.startsWith("trivia:")) return triviaLabelForKey(itemKey, locale);
  return itemKey;
}
