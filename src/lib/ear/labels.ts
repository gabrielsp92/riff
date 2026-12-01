import { chordLabelForKey } from "./games/chordGuess";
import { intervalLabelForKey } from "./games/noteDistance";
import { triviaLabelForKey } from "./games/trivia";

/** Human label for any stats item key ("chord:maj7" → "Major 7"). */
export function itemLabel(itemKey: string): string {
  if (itemKey.startsWith("chord:")) return chordLabelForKey(itemKey);
  if (itemKey.startsWith("interval:")) return intervalLabelForKey(itemKey);
  if (itemKey.startsWith("trivia:")) return triviaLabelForKey(itemKey);
  return itemKey;
}
