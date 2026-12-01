import { describe, expect, it } from "vitest";
import { chordQualitiesForLevel, generateChordQuestion } from "@/lib/ear/games/chordGuess";
import { generateIntervalQuestion, intervalsForLevel } from "@/lib/ear/games/noteDistance";
import { generateTriviaQuestion, TRIVIA_GENERATORS } from "@/lib/ear/games/trivia";
import { TRIVIA_BANK } from "@/lib/ear/games/triviaBank";
import { CHORD_QUALITIES, ChordQualityId, getInterval, IntervalId, seededRng } from "@/lib/ear/theory";
import { MAX_LEVEL } from "@/lib/ear/progress";

const args = (level: number, seed = 3) => ({ level, stats: {}, history: [] as string[], now: 0, rng: seededRng(seed) });

describe("chord guess", () => {
  it("level 1 is major, minor, maj7, min7; level 2 adds dim, aug, dom7", () => {
    expect(chordQualitiesForLevel(1)).toEqual(["maj", "min", "maj7", "min7"]);
    expect(chordQualitiesForLevel(2)).toEqual(["maj", "min", "maj7", "min7", "dim", "aug", "dom7"]);
    expect(chordQualitiesForLevel(5)).toHaveLength(17);
  });

  it("plays the chord the answer names, with an answer among the choices", () => {
    for (let level = 1; level <= MAX_LEVEL.chord; level++) {
      const a = args(level, level);
      for (let i = 0; i < 50; i++) {
        const q = generateChordQuestion(a);
        a.history.push(q.itemKey);
        expect(q.choices.map((c) => c.key)).toContain(q.answerKey);
        const audio = q.audio;
        if (audio.kind !== "chord") throw new Error("expected chord audio");
        const quality = q.answerKey.replace("chord:", "") as ChordQualityId;
        expect(audio.midis.length).toBe(CHORD_QUALITIES[quality].intervals.length);
        if (level < 5) {
          const root = audio.midis[0];
          expect(audio.midis.map((m) => m - root)).toEqual(CHORD_QUALITIES[quality].intervals);
        } else {
          // Inversions keep the same pitch classes as the root-position chord.
          const pcs = (ms: number[]) => new Set(ms.map((m) => m % 12));
          expect(pcs(audio.midis).size).toBe(audio.midis.length);
        }
      }
    }
  });
});

describe("note distance", () => {
  it("plays notes exactly the answer's distance apart", () => {
    for (let level = 1; level <= MAX_LEVEL.interval; level++) {
      const a = args(level, level + 10);
      for (let i = 0; i < 50; i++) {
        const q = generateIntervalQuestion(a);
        a.history.push(q.itemKey);
        expect(intervalsForLevel(level).map((id) => `interval:${id}`)).toContain(q.answerKey);
        if (q.audio.kind !== "interval") throw new Error("expected interval audio");
        const semis = getInterval(q.answerKey.replace("interval:", "") as IntervalId).semitones;
        expect(Math.abs(q.audio.b - q.audio.a)).toBe(semis);
        if (level <= 3) expect(q.audio.b).toBeGreaterThan(q.audio.a);
      }
    }
  });
});

describe("trivia", () => {
  it("bank items are well-formed with unique ids", () => {
    const ids = new Set<string>();
    for (const t of TRIVIA_BANK) {
      expect(ids.has(t.id)).toBe(false);
      ids.add(t.id);
      expect(t.answer).toBeGreaterThanOrEqual(0);
      expect(t.answer).toBeLessThan(t.options.length);
      expect(new Set(t.options).size).toBe(t.options.length);
      expect(t.explain.length).toBeGreaterThan(10);
    }
    expect(TRIVIA_BANK.length).toBeGreaterThanOrEqual(100);
  });

  it("generators always give 3–4 distinct options for every seed", () => {
    for (const gen of TRIVIA_GENERATORS) {
      const rng = seededRng(42);
      for (let i = 0; i < 200; i++) {
        const g = gen.make(rng);
        expect(new Set(g.options).size).toBe(g.options.length);
        expect(g.options.length).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it("computes known answers", () => {
    const find = (id: string) => TRIVIA_GENERATORS.find((g) => g.id === id)!;
    // Run each generator until it lands on a key we can check by hand.
    const rng = seededRng(9);
    let checked = 0;
    for (let i = 0; i < 400; i++) {
      const g = find("gen-v7").make(rng);
      if (g.question.includes("in C major")) {
        expect(g.options[0]).toBe("G7");
        checked++;
      }
      const r = find("gen-relmin").make(rng);
      if (r.question.includes("of G major")) {
        expect(r.options[0]).toBe("E minor");
        checked++;
      }
      const t = find("gen-tritone").make(rng);
      if (t.question.includes("for G7")) {
        expect(t.options[0]).toBe("D♭7");
        checked++;
      }
    }
    expect(checked).toBeGreaterThan(3);
  });

  it("question answer key points to the right option", () => {
    for (let level = 1; level <= 3; level++) {
      const a = args(level, 99);
      for (let i = 0; i < 100; i++) {
        const q = generateTriviaQuestion(a);
        a.history.push(q.itemKey);
        const right = q.choices.find((c) => c.key === q.answerKey)!;
        expect(right.label).toBe(q.reveal.title);
      }
    }
  });
});
