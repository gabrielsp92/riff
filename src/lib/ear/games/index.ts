import type { GameId } from "../progress";
import { generateChordQuestion } from "./chordGuess";
import { generateIntervalQuestion } from "./noteDistance";
import { generateTriviaQuestion } from "./trivia";
import type { GenerateArgs, Question } from "./types";

/** One question generator per game — shared by single-game and shuffle rounds. */
export const GENERATORS: Record<GameId, (a: GenerateArgs) => Question> = {
  chord: generateChordQuestion,
  interval: generateIntervalQuestion,
  trivia: generateTriviaQuestion,
};
