import type { GameId } from "../progress";
import type { Locale } from "../../i18n/locales";

export type AudioSpec =
  | { kind: "chord"; midis: number[] }
  | { kind: "interval"; a: number; b: number; harmonic: boolean }
  | { kind: "none" };

export interface Choice {
  key: string;
  label: string;
}

export interface Question {
  game: GameId;
  itemKey: string; // stats key, e.g. "chord:maj7"
  answerKey: string; // which Choice.key is correct
  prompt: string;
  choices: Choice[];
  audio: AudioSpec;
  // Audio of each choice built on the same root/first note, for the A/B
  // "hear what you picked" compare after a wrong answer.
  choiceAudio?: Record<string, AudioSpec>;
  context?: AudioSpec; // optional "PLAY KEY" cadence/tonic
  reveal: {
    title: string; // "C♯m7", "Perfect 4th", or the right trivia answer
    lines: string[]; // explanation lines
    midis?: number[]; // notes to light on the piano strip
  };
}

export interface GenerateArgs {
  level: number;
  stats: Record<string, import("../progress").ItemStat>;
  history: string[]; // item keys already asked this round
  now: number;
  rng: () => number;
  locale?: Locale; // language of the question text; defaults to English
}
