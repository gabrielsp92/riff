import { describe, expect, it } from "vitest";
import { buildShuffleRound, planShuffle } from "@/lib/ear/games/shuffle";
import { applyRound, emptyProgress, GAME_IDS, GameId, ROUND_LENGTH, RoundAnswer } from "@/lib/ear/progress";
import { seededRng } from "@/lib/ear/theory";

const LEVELS: Record<GameId, number> = { chord: 2, interval: 3, trivia: 1 };

describe("shuffle plan", () => {
  it("has the right length and an even share of every game", () => {
    for (let seed = 1; seed <= 50; seed++) {
      const plan = planShuffle(ROUND_LENGTH, seededRng(seed));
      expect(plan).toHaveLength(ROUND_LENGTH);
      for (const g of GAME_IDS) {
        const n = plan.filter((x) => x === g).length;
        expect(n).toBeGreaterThanOrEqual(Math.floor(ROUND_LENGTH / GAME_IDS.length));
        expect(n).toBeLessThanOrEqual(Math.ceil(ROUND_LENGTH / GAME_IDS.length));
      }
    }
  });

  it("never asks the same game three times in a row", () => {
    for (let seed = 1; seed <= 200; seed++) {
      const plan = planShuffle(ROUND_LENGTH, seededRng(seed));
      for (let i = 2; i < plan.length; i++) {
        expect(plan[i] === plan[i - 1] && plan[i] === plan[i - 2]).toBe(false);
      }
    }
  });

  it("actually varies the order between rounds", () => {
    const orders = new Set(Array.from({ length: 20 }, (_, s) => planShuffle(ROUND_LENGTH, seededRng(s + 1)).join()));
    expect(orders.size).toBeGreaterThan(10);
  });
});

describe("shuffle round", () => {
  it("builds valid questions from every game, each at that game's level", () => {
    for (let seed = 1; seed <= 30; seed++) {
      const round = buildShuffleRound({ levels: LEVELS, stats: {}, now: 0, rng: seededRng(seed) });
      expect(round).toHaveLength(ROUND_LENGTH);
      expect(new Set(round.map((r) => r.game))).toEqual(new Set(GAME_IDS));
      for (const { game, level, question: q } of round) {
        expect(level).toBe(LEVELS[game]);
        expect(q.game).toBe(game);
        expect(q.itemKey.startsWith(`${game}:`)).toBe(true);
        expect(q.choices.map((c) => c.key)).toContain(q.answerKey);
        expect(new Set(q.choices.map((c) => c.key)).size).toBe(q.choices.length);
        // Ear games keep their audio; trivia stays silent — each renders with its own UI.
        expect(q.audio.kind).toBe(game === "chord" ? "chord" : game === "interval" ? "interval" : "none");
      }
    }
  });

  it("honours a custom length", () => {
    expect(buildShuffleRound({ levels: LEVELS, stats: {}, now: 0, rng: seededRng(9), length: 4 })).toHaveLength(4);
  });
});

describe("recording a shuffle round", () => {
  const now = new Date(2026, 11, 1, 12).getTime();
  const answers = (n: number, game: GameId, level: number, correct = true): RoundAnswer[] =>
    Array.from({ length: n }, (_, i) => ({ itemKey: `${game}:item${i % 2}`, correct, game, level }));

  it("credits item stats and level progress to each source game, and logs one shuffle session", () => {
    const out = applyRound(
      emptyProgress(),
      {
        id: "s1",
        game: "shuffle",
        level: 0,
        startedAt: now - 60000,
        durationMs: 60000,
        answers: [...answers(4, "chord", 1), ...answers(3, "interval", 1, false), ...answers(3, "trivia", 1)],
      },
      now
    );
    expect(out.total).toBe(10);
    expect(out.correct).toBe(7);
    expect(out.xp).toBe(70);
    expect(out.progress.itemStats["chord:item0"].seen).toBe(2);
    expect(out.progress.itemStats["interval:item0"].correct).toBe(0);
    expect(out.progress.levels.chord.recent).toEqual([true, true, true, true]);
    expect(out.progress.levels.interval.recent).toEqual([false, false, false]);
    expect(out.progress.sessions).toHaveLength(1);
    expect(out.progress.sessions[0].game).toBe("shuffle");
    expect(out.progress.sessions[0].breakdown).toEqual({
      chord: { total: 4, correct: 4 },
      interval: { total: 3, correct: 0 },
      trivia: { total: 3, correct: 3 },
    });
    expect(out.leveledUpTo).toBeNull();
  });

  it("only feeds a game's level-up window with answers at its top unlocked level, and can unlock several games", () => {
    const p = emptyProgress();
    p.levels.chord = { unlocked: 2, selected: 1, recent: [] };
    p.levels.trivia = { unlocked: 1, selected: 1, recent: Array(19).fill(true) };
    p.levels.interval = { unlocked: 1, selected: 1, recent: Array(19).fill(true) };
    const out = applyRound(
      p,
      {
        id: "s2",
        game: "shuffle",
        level: 0,
        startedAt: now,
        durationMs: 1,
        answers: [...answers(3, "chord", 1), ...answers(1, "trivia", 1), ...answers(1, "interval", 1)],
      },
      now
    );
    expect(out.progress.levels.chord.recent).toEqual([]); // played below top level
    expect(out.levelUps).toEqual({ trivia: 2, interval: 2 });
    expect(out.progress.levels.trivia).toEqual({ unlocked: 2, selected: 2, recent: [] });
  });

  it("single-game rounds behave as before", () => {
    const out = applyRound(
      emptyProgress(),
      { id: "c", game: "chord", level: 1, startedAt: now, durationMs: 1, answers: [{ itemKey: "chord:maj", correct: true }] },
      now
    );
    expect(out.progress.levels.chord.recent).toEqual([true]);
    expect(out.progress.levels.interval.recent).toEqual([]);
    expect(out.progress.sessions[0].breakdown).toBeUndefined();
  });
});
