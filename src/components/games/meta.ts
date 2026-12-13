import type { Messages } from "@/lib/i18n";
import type { GameId, RoundKind } from "@/lib/ear/progress";

/** Title, blurb and level descriptions of each game, in the current language. */
export function gameMeta(t: Messages, game: GameId): { title: string; blurb: string; levels: string[] } {
  const levels = { chord: t.ear.chordLevels, interval: t.ear.intervalLevels, trivia: t.ear.triviaLevels }[game];
  return { ...t.games.games[game], levels };
}

/** Header title for a round: a game, or "SHUFFLE". */
export function roundTitle(t: Messages, kind: RoundKind): string {
  return kind === "shuffle" ? t.games.shuffle.title : t.games.games[kind].title;
}
