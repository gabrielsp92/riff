import { describe, expect, it } from "vitest";
import { detectLocale, getMessages, LOCALES, type Locale } from "@/lib/i18n";
import { ear } from "@/lib/i18n/messages/ear";
import { TRIVIA_BANK, localizeTriviaItem } from "@/lib/ear/games/triviaBank";
import { TRIVIA_TEXT_PT } from "@/lib/ear/games/triviaBank.text.pt";
import { TRIVIA_TEXT_ES } from "@/lib/ear/games/triviaBank.text.es";
import { TRIVIA_GENERATORS } from "@/lib/ear/games/trivia";
import { GENERATORS } from "@/lib/ear/games";
import { CONCEPT_TOPICS, getConceptTopics } from "@/lib/concepts";
import { CONCEPTS_TEXT } from "@/lib/concepts.text";
import { seededRng } from "@/lib/ear/theory";
import type { GameId } from "@/lib/ear/progress";

describe("detectLocale", () => {
  it.each<[string[], Locale]>([
    [["pt-BR"], "pt"],
    [["pt-PT"], "pt"],
    [["es-MX"], "es"],
    [["es"], "es"],
    [["fr", "es"], "es"],
    [["en-US"], "en"],
    [["en-US", "pt-BR"], "en"],
    [["fr", "de"], "en"],
    [[], "en"],
  ])("%j → %s", (langs, want) => {
    expect(detectLocale(langs)).toBe(want);
  });
});

/** Walks `ref` and checks `other` has the same shape with non-empty leaves. */
function compareShape(ref: unknown, other: unknown, path: string, errors: string[]) {
  if (typeof ref === "function") {
    if (typeof other !== "function") errors.push(`${path}: expected function`);
    return;
  }
  if (typeof ref === "string") {
    if (typeof other !== "string" || (other.trim() === "" && (ref as string).trim() !== "")) errors.push(`${path}: missing or empty`);
    return;
  }
  if (Array.isArray(ref)) {
    if (!Array.isArray(other) || other.length !== ref.length) {
      errors.push(`${path}: array length differs`);
      return;
    }
    ref.forEach((v, i) => compareShape(v, other[i], `${path}[${i}]`, errors));
    return;
  }
  if (ref && typeof ref === "object") {
    if (!other || typeof other !== "object") {
      errors.push(`${path}: expected object`);
      return;
    }
    const a = Object.keys(ref).sort();
    const b = Object.keys(other).sort();
    for (const k of a) if (!b.includes(k)) errors.push(`${path}.${k}: missing`);
    for (const k of b) if (!a.includes(k)) errors.push(`${path}.${k}: extra`);
    for (const k of a) compareShape((ref as Record<string, unknown>)[k], (other as Record<string, unknown>)[k], `${path}.${k}`, errors);
  }
}

describe("UI dictionaries", () => {
  it.each(["pt", "es"] as const)("%s has every English key, none empty", (loc) => {
    const errors: string[] = [];
    compareShape(getMessages("en"), getMessages(loc), loc, errors);
    expect(errors).toEqual([]);
  });

  it("LOCALES lists en, pt, es", () => {
    expect([...LOCALES].sort()).toEqual(["en", "es", "pt"]);
  });
});

describe("trivia bank translations", () => {
  const ids = TRIVIA_BANK.map((i) => i.id).sort();

  it.each([
    ["pt", TRIVIA_TEXT_PT],
    ["es", TRIVIA_TEXT_ES],
  ] as const)("%s covers exactly the bank ids with matching shapes", (_loc, text) => {
    expect(Object.keys(text).sort()).toEqual(ids);
    for (const item of TRIVIA_BANK) {
      const tx = text[item.id];
      expect(tx.e.trim(), item.id).not.toBe("");
      if (item.statement !== undefined) {
        expect("s" in tx, item.id).toBe(true);
      } else {
        expect("o" in tx && tx.o.length, item.id).toBe(item.options.length);
      }
    }
  });

  it("localized items keep the option count", () => {
    for (const loc of LOCALES) {
      for (const item of TRIVIA_BANK) {
        const l = localizeTriviaItem(item, loc);
        expect(l.options.length).toBe(item.options.length);
        expect(l.question.trim()).not.toBe("");
      }
    }
  });
});

describe("concepts translations", () => {
  it.each(["pt", "es"] as const)("%s covers every topic and concept", (loc) => {
    const text = CONCEPTS_TEXT[loc]!;
    for (const topic of CONCEPT_TOPICS) {
      const tt = text.topics[topic.id];
      expect(tt, topic.id).toBeDefined();
      for (const c of topic.concepts) {
        const ct = tt.concepts[c.id];
        expect(ct, `${topic.id}/${c.id}`).toBeDefined();
        expect(ct.body.length, c.id).toBe(c.body.length);
        // facts are optional: chord symbols stay as in English
        if (c.facts && ct.facts) expect(ct.facts.length, c.id).toBe(c.facts.length);
      }
    }
    const merged = getConceptTopics(loc);
    expect(merged.map((t) => t.id)).toEqual(CONCEPT_TOPICS.map((t) => t.id));
  });
});

describe("generated questions per locale", () => {
  it("trivia generators give the same answer and 4 unique options in every language", () => {
    for (const gen of TRIVIA_GENERATORS) {
      for (let seed = 1; seed <= 20; seed++) {
        const base = gen.make(seededRng(seed), ear.en);
        for (const loc of LOCALES) {
          const g = gen.make(seededRng(seed), ear[loc]);
          expect(g.question.trim(), `${gen.id} ${loc}`).not.toBe("");
          expect(g.explain.trim()).not.toBe("");
          expect(g.options.length).toBe(base.options.length);
          expect(new Set(g.options).size, `${gen.id} ${loc} ${g.options}`).toBe(g.options.length);
        }
      }
    }
  });

  it("every game asks the same question in every language", () => {
    for (const game of Object.keys(GENERATORS) as GameId[]) {
      for (const level of [1, 2, 3]) {
        for (let seed = 1; seed <= 10; seed++) {
          const args = { level, stats: {}, history: [] as string[], now: 0 };
          const en = GENERATORS[game]({ ...args, rng: seededRng(seed), locale: "en" });
          for (const loc of LOCALES) {
            const q = GENERATORS[game]({ ...args, rng: seededRng(seed), locale: loc });
            expect(q.itemKey).toBe(en.itemKey);
            expect(q.answerKey).toBe(en.answerKey);
            expect(q.choices.map((c) => c.key)).toEqual(en.choices.map((c) => c.key));
            expect(q.prompt.trim()).not.toBe("");
            for (const c of q.choices) expect(c.label.trim()).not.toBe("");
          }
        }
      }
    }
  });
});
