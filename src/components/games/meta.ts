import { CHORD_LEVEL_INFO } from "@/lib/ear/games/chordGuess";
import { INTERVAL_LEVEL_INFO } from "@/lib/ear/games/noteDistance";
import { TRIVIA_LEVEL_INFO } from "@/lib/ear/games/trivia";
import type { GameId } from "@/lib/ear/progress";

export const GAME_META: Record<GameId, { title: string; blurb: string; levels: string[] }> = {
  chord: {
    title: "CHORD GUESS",
    blurb: "Hear a chord and name its quality.",
    levels: CHORD_LEVEL_INFO,
  },
  interval: {
    title: "NOTE DISTANCE",
    blurb: "Hear two notes from the same scale and name the interval.",
    levels: INTERVAL_LEVEL_INFO,
  },
  trivia: {
    title: "HARMONY TRIVIA",
    blurb: "Functional harmony questions, from scale steps to secondary dominants.",
    levels: TRIVIA_LEVEL_INFO,
  },
};
