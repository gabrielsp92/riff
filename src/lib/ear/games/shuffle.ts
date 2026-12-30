// SHUFFLE: one round mixing questions from every game. The round is built up
// front from the existing generators — item stats don't change mid-round, so
// eager generation picks exactly what lazy generation would.
import { GAME_IDS, GameId, ItemStat, ROUND_LENGTH } from "../progress";
import { GENERATORS } from "./index";
import type { Question } from "./types";
import type { Locale } from "../../i18n/locales";

export interface ShuffleItem {
  game: GameId;
  level: number;
  question: Question;
}

function shuffled<T>(items: T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function hasTripleRun(plan: GameId[]): boolean {
  return plan.some((g, i) => i >= 2 && g === plan[i - 1] && g === plan[i - 2]);
}

/**
 * Which game each question comes from: every game gets an even share (the
 * remainder goes to random games), in random order with no game three times
 * in a row. For an even split nearly every order qualifies, so a few retries
 * always find one.
 */
export function planShuffle(length: number, rng: () => number, games: GameId[] = GAME_IDS): GameId[] {
  const base = Math.floor(length / games.length);
  const extra = new Set(shuffled(games, rng).slice(0, length % games.length));
  const pool = games.flatMap((g) => Array<GameId>(base + (extra.has(g) ? 1 : 0)).fill(g));
  let plan = shuffled(pool, rng);
  for (let tries = 0; tries < 100 && hasTripleRun(plan); tries++) plan = shuffled(pool, rng);
  return plan;
}

export interface BuildShuffleArgs {
  levels: Record<GameId, number>; // level to ask each game at
  stats: Record<string, ItemStat>;
  now: number;
  rng: () => number;
  length?: number;
  locale?: Locale;
}

export function buildShuffleRound({ levels, stats, now, rng, length = ROUND_LENGTH, locale = "en" }: BuildShuffleArgs): ShuffleItem[] {
  const history: Record<GameId, string[]> = { chord: [], interval: [], trivia: [] };
  return planShuffle(length, rng).map((game) => {
    const level = levels[game];
    const question = GENERATORS[game]({ level, stats, history: history[game], now, rng, locale });
    history[game].push(question.itemKey);
    return { game, level, question };
  });
}
