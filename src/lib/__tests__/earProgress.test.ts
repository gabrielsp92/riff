import { describe, expect, it } from "vitest";
import {
  addDays,
  applyRound,
  bestStreak,
  currentStreak,
  DayRecord,
  emptyProgress,
  exportProgress,
  importProgress,
  isPlausibleProgress,
  localDayKey,
  pickWeighted,
  RoundResult,
  shouldLevelUp,
  topConfusions,
  weakSpots,
  xpForRound,
} from "@/lib/ear/progress";
import { seededRng } from "@/lib/ear/theory";

const met = (goalMet = true): DayRecord => ({ xp: 100, sessions: 1, goalMet });

function round(correct: number, total = 10, level = 1, game: RoundResult["game"] = "chord"): RoundResult {
  return {
    id: crypto.randomUUID(),
    game,
    level,
    startedAt: 0,
    durationMs: 60_000,
    answers: Array.from({ length: total }, (_, i) => ({
      itemKey: i < correct ? "chord:dom7" : "chord:maj7",
      correct: i < correct,
      chosenKey: i < correct ? undefined : "chord:maj",
    })),
  };
}

describe("dates and streaks", () => {
  it("uses local calendar days and steps across month and DST boundaries", () => {
    expect(localDayKey(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    // US DST starts 2026-03-08 and EU on 2026-03-29; day math must not skip or repeat.
    expect(addDays("2026-03-07", 1)).toBe("2026-03-08");
    expect(addDays("2026-03-08", 1)).toBe("2026-03-09");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
    expect(addDays("2026-11-01", 1)).toBe("2026-11-02");
  });

  it("counts a streak ending today, or yesterday while today is unfinished", () => {
    const days = { "2026-11-28": met(), "2026-11-29": met(), "2026-11-30": met() };
    expect(currentStreak(days, "2026-11-30")).toBe(3);
    expect(currentStreak(days, "2026-12-01")).toBe(3);
    expect(currentStreak({ ...days, "2026-12-01": met(false) }, "2026-12-01")).toBe(3);
    expect(currentStreak(days, "2026-12-02")).toBe(0);
  });

  it("breaks the streak on a missed day", () => {
    const days = { "2026-11-26": met(), "2026-11-28": met(), "2026-11-29": met() };
    expect(currentStreak(days, "2026-11-29")).toBe(2);
    expect(bestStreak({ ...days, "2026-11-20": met(), "2026-11-21": met(), "2026-11-22": met() })).toBe(3);
  });
});

describe("xp and levels", () => {
  it("gives 10 XP per correct answer plus a bonus at 90%", () => {
    expect(xpForRound(10, 8)).toBe(80);
    expect(xpForRound(10, 9)).toBe(110);
    expect(xpForRound(10, 10)).toBe(120);
  });

  it("needs 20 answers at ≥80% to level up", () => {
    expect(shouldLevelUp(Array(10).fill(true))).toBe(false);
    expect(shouldLevelUp([...Array(4).fill(false), ...Array(16).fill(true)])).toBe(true);
    expect(shouldLevelUp([...Array(5).fill(false), ...Array(15).fill(true)])).toBe(false);
  });

  it("unlocks the next level after two strong rounds at the top level", () => {
    const now = new Date(2026, 10, 30, 12).getTime();
    let p = emptyProgress();
    let out = applyRound(p, round(9), now);
    expect(out.leveledUpTo).toBeNull();
    p = out.progress;
    out = applyRound(p, round(9), now);
    expect(out.leveledUpTo).toBe(2);
    expect(out.progress.levels.chord).toEqual({ unlocked: 2, selected: 2, recent: [] });
  });

  it("ignores rounds played below the top unlocked level for level-up", () => {
    const now = Date.now();
    const p = emptyProgress();
    p.levels.chord = { unlocked: 3, selected: 1, recent: [] };
    const out = applyRound(p, round(10, 10, 1), now);
    expect(out.progress.levels.chord.recent).toEqual([]);
  });

  it("records item stats, confusions, sessions and the day's goal", () => {
    const now = new Date(2026, 10, 30, 12).getTime();
    const p = emptyProgress();
    const out = applyRound(p, round(6), now);
    expect(out.xp).toBe(60);
    expect(out.goalJustMet).toBe(false);
    const again = applyRound(out.progress, round(6), now);
    expect(again.goalJustMet).toBe(true);
    expect(again.progress.days["2026-11-30"]).toEqual({ xp: 120, sessions: 2, goalMet: true });
    expect(again.progress.sessions).toHaveLength(2);
    expect(again.progress.itemStats["chord:dom7"].seen).toBe(12);
    expect(topConfusions(again.progress.confusion, "chord:")[0]).toEqual({ actual: "chord:maj7", chosen: "chord:maj", count: 8 });
    expect(weakSpots(again.progress.itemStats, "chord:")[0].itemKey).toBe("chord:maj7");
  });
});

describe("pickWeighted", () => {
  it("never picks the same item three times in a row", () => {
    const rng = seededRng(1);
    const history: string[] = [];
    for (let i = 0; i < 500; i++) {
      history.push(pickWeighted(["a", "b"], {}, history, 0, rng));
      const n = history.length;
      if (n >= 3) expect(history[n - 1] === history[n - 2] && history[n - 2] === history[n - 3]).toBe(false);
    }
  });

  it("favours weak items", () => {
    const rng = seededRng(2);
    const now = 1_000_000;
    const stats = {
      weak: { seen: 20, correct: 5, lastSeen: now, box: 0 },
      strong: { seen: 20, correct: 20, lastSeen: now, box: 4 },
    };
    const counts = { weak: 0, strong: 0 };
    for (let i = 0; i < 2000; i++) counts[pickWeighted(["weak", "strong"], stats, [], now, rng) as "weak"]++;
    expect(counts.weak).toBeGreaterThan(counts.strong * 2);
  });
});

describe("export / import", () => {
  it("round-trips", () => {
    const out = applyRound(emptyProgress(), round(7), Date.now());
    const res = importProgress(exportProgress(out.progress));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.progress).toEqual(out.progress);
  });

  it("rejects garbage and foreign files", () => {
    expect(importProgress("nope").ok).toBe(false);
    expect(importProgress(JSON.stringify({ format: "other" })).ok).toBe(false);
    expect(importProgress(JSON.stringify({ format: "riff-games-progress", version: 1, progress: { levels: {} } })).ok).toBe(false);
    expect(isPlausibleProgress(emptyProgress())).toBe(true);
    expect(isPlausibleProgress({ ...emptyProgress(), sessions: "x" })).toBe(false);
  });
});
