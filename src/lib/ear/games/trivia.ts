import { pickWeighted } from "../progress";
import {
  chordName,
  CHORD_QUALITIES,
  ChordQualityId,
  diatonicChord,
  diatonicChords,
  MAJOR_KEYS,
  pick,
  pitchClassOf,
  prettyNote,
  relativeMinor,
  shuffle,
  spellChord,
  spellMajorScale,
  spellNote,
} from "../theory";
import { localizeTriviaItem, TRIVIA_BANK, TriviaItem } from "./triviaBank";
import type { Locale } from "../../i18n/locales";
import { ear, type EarMessages } from "../../i18n/messages/ear";
import type { GenerateArgs, Question } from "./types";

const GENERATED_SHARE = 0.4;

// A generated question: options[0] is always the correct one.
interface Generated {
  question: string;
  options: string[];
  explain: string;
}

interface Generator {
  id: string;
  level: 1 | 2 | 3;
  // `t` only supplies words: every rng call and computed answer is the same
  // in every language.
  make: (rng: () => number, t?: EarMessages) => Generated;
}

const ROOTS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

const notes = (names: string[]) => names.map(prettyNote).join(" · ");
const keyLabel = (t: EarMessages, k: string) => t.major(prettyNote(k));

/** Keeps the first occurrence of each option, then tops up from `extras`. */
function uniqueOptions(correct: string, distractors: string[], extras: string[] = [], count = 4): string[] {
  const out = [correct];
  for (const d of [...distractors, ...extras]) {
    if (out.length >= count) break;
    if (!out.includes(d)) out.push(d);
  }
  return out;
}

export const TRIVIA_GENERATORS: Generator[] = [
  {
    id: "gen-relmin",
    level: 1,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const rel = relativeMinor(key);
      return {
        question: t.gen.relminQ(keyLabel(t, key)),
        options: uniqueOptions(t.minor(prettyNote(rel)), [scale[2], scale[1], scale[0], scale[4]].map((n) => t.minor(prettyNote(n)))),
        explain: t.gen.relminExplain(keyLabel(t, key), notes(scale), t.minor(prettyNote(rel))),
      };
    },
  },
  {
    id: "gen-keysig",
    level: 1,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS.filter((k) => k !== "C"), rng);
      const scale = spellMajorScale(key);
      const sharps = scale.filter((n) => n.includes("#")).length;
      const flats = scale.filter((n) => n.includes("b")).length;
      const kind = sharps > 0 ? t.gen.sharps : t.gen.flats;
      const count = sharps || flats;
      const altered = scale.filter((n) => n.length > 1).map(prettyNote);
      const nums = [count + 1, count - 1, count + 2, count - 2].filter((n) => n >= 0 && n <= 7).map(String);
      return {
        question: t.gen.keysigQ(kind, keyLabel(t, key)),
        options: uniqueOptions(String(count), nums),
        explain: t.gen.keysigExplain(keyLabel(t, key), notes(scale), count, kind, altered.join(", ")),
      };
    },
  },
  {
    id: "gen-leading",
    level: 1,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const flat7 = spellNote(key, 7, 10);
      return {
        question: t.gen.leadingQ(keyLabel(t, key)),
        options: uniqueOptions(prettyNote(scale[6]), [flat7, scale[5], scale[1], scale[4]].map(prettyNote)),
        explain: t.gen.leadingExplain(prettyNote(scale[6]), prettyNote(key)),
      };
    },
  },
  {
    id: "gen-triad",
    level: 1,
    make: (rng, t = ear.en) => {
      const root = pick(ROOTS, rng);
      const quality = pick<ChordQualityId>(["maj", "min", "dim", "aug"], rng);
      const others = (["maj", "min", "dim", "aug", "sus4"] as ChordQualityId[]).filter((q) => q !== quality);
      return {
        question: t.gen.triadQ(chordName(root, quality), quality === "maj"),
        options: uniqueOptions(notes(spellChord(root, quality)), others.map((q) => notes(spellChord(root, q)))),
        explain: `${t.chordQualities[quality]} = ${CHORD_QUALITIES[quality].formula}.`,
      };
    },
  },
  {
    id: "gen-roman",
    level: 2,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const degree = 1 + Math.floor(rng() * 7);
      const chords = diatonicChords(key);
      const target = chords[degree - 1];
      return {
        question: t.gen.romanQ(keyLabel(t, key), target.roman),
        options: uniqueOptions(target.name, shuffle(chords.filter((c) => c.degree !== degree), rng).map((c) => c.name)),
        explain: `${keyLabel(t, key)}: ${chords.map((c) => `${c.roman} ${c.name}`).join(", ")}.`,
      };
    },
  },
  {
    id: "gen-function",
    level: 2,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const degree = pick([1, 2, 4, 5, 6, 7], rng); // iii is ambiguous, leave it out
      const c = diatonicChord(key, degree);
      const fns = (["Tonic", "Subdominant", "Dominant"] as const).map((f) => t.functions[f]);
      return {
        question: t.gen.functionQ(keyLabel(t, key), c.roman, c.name),
        options: uniqueOptions(t.functions[c.fn], fns),
        explain: t.gen.functionExplain,
      };
    },
  },
  {
    id: "gen-v7",
    level: 2,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const v7 = diatonicChord(key, 5, true);
      return {
        question: t.gen.v7Q(keyLabel(t, key)),
        options: uniqueOptions(v7.name, [chordName(scale[4], "maj7"), chordName(scale[3], "dom7"), chordName(scale[1], "dom7"), chordName(scale[4], "min7")]),
        explain: t.gen.v7Explain(prettyNote(scale[4]), notes(v7.notes)),
      };
    },
  },
  {
    id: "gen-ii7",
    level: 2,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const ii = diatonicChord(key, 2, true);
      return {
        question: t.gen.ii7Q(keyLabel(t, key)),
        options: uniqueOptions(notes(ii.notes), [3, 6, 4].map((d) => notes(diatonicChord(key, d, true).notes))),
        explain: t.gen.ii7Explain(keyLabel(t, key), ii.name, notes(ii.notes)),
      };
    },
  },
  {
    id: "gen-secdom",
    level: 3,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const targets = [2, 3, 4, 5, 6];
      const degree = pick(targets, rng);
      const target = diatonicChord(key, degree);
      const secDomOf = (d: number) => chordName(spellNote(diatonicChord(key, d).root, 5, 7), "dom7");
      const correct = secDomOf(degree);
      return {
        question: t.gen.secdomQ(keyLabel(t, key), target.roman),
        options: uniqueOptions(
          correct,
          shuffle(targets.filter((d) => d !== degree), rng).map(secDomOf),
          [chordName(target.root, "dom7")]
        ),
        explain: t.gen.secdomExplain(target.roman, target.name, prettyNote(target.root), correct.replace(/7$/, ""), correct),
      };
    },
  },
  {
    id: "gen-tritone",
    level: 3,
    make: (rng, t = ear.en) => {
      const root = pick(ROOTS, rng);
      // Conventional spelling by pitch class (avoids "A♭♭7").
      const up = (semis: number) => ROOTS.find((r) => pitchClassOf(r) === (pitchClassOf(root) + semis) % 12)!;
      const sub = up(6);
      return {
        question: t.gen.tritoneQ(chordName(root, "dom7")),
        options: uniqueOptions(chordName(sub, "dom7"), [up(5), up(1), up(9), up(7)].map((r) => chordName(r, "dom7"))),
        explain: t.gen.tritoneExplain(prettyNote(sub), prettyNote(root)),
      };
    },
  },
  {
    id: "gen-251",
    level: 3,
    make: (rng, t = ear.en) => {
      const key = pick(MAJOR_KEYS, rng);
      const prog = (k: string) => [2, 5, 1].map((d) => diatonicChord(k, d, true).name).join(" – ");
      const up = spellMajorScale(key)[4];
      const down = spellMajorScale(key)[3];
      const ii = diatonicChord(key, 2, true).name;
      const v = diatonicChord(key, 5, true).name;
      return {
        question: t.gen.twoFiveOneQ(keyLabel(t, key)),
        options: uniqueOptions(prog(key), [prog(up), prog(down), `${ii} – ${v} – ${chordName(key, "min7")}`]),
        explain: t.gen.twoFiveOneExplain(keyLabel(t, key)),
      };
    },
  },
];

export function triviaBankFor(level: number): TriviaItem[] {
  return TRIVIA_BANK.filter((t) => t.level <= level);
}

export function triviaGeneratorsFor(level: number): Generator[] {
  return TRIVIA_GENERATORS.filter((g) => g.level <= level);
}

function toQuestion(itemKey: string, question: string, options: string[], answer: number, explain: string, doShuffle: boolean, rng: () => number): Question {
  const indexed = options.map((label, i) => ({ label, correct: i === answer }));
  const ordered = doShuffle ? shuffle(indexed, rng) : indexed;
  const choices = ordered.map((o, i) => ({ key: `opt-${i}`, label: o.label }));
  const answerIdx = ordered.findIndex((o) => o.correct);
  return {
    game: "trivia",
    itemKey,
    answerKey: `opt-${answerIdx}`,
    prompt: question,
    choices,
    audio: { kind: "none" },
    reveal: { title: options[answer], lines: [explain] },
  };
}

export function triviaLabelForKey(itemKey: string, locale: Locale = "en"): string {
  const id = itemKey.replace(/^trivia:/, "");
  const bank = TRIVIA_BANK.find((t) => t.id === id);
  if (bank) {
    const { question } = localizeTriviaItem(bank, locale);
    return question.length > 60 ? question.slice(0, 57) + "…" : question;
  }
  const gen = TRIVIA_GENERATORS.find((g) => g.id === id);
  if (gen) return ear[locale].generatorLabels[gen.id] ?? gen.id;
  return itemKey;
}

export function generateTriviaQuestion({ level, stats, history, now, rng, locale = "en" }: GenerateArgs): Question {
  const gens = triviaGeneratorsFor(level);
  if (gens.length > 0 && rng() < GENERATED_SHARE) {
    const key = pickWeighted(gens.map((g) => `trivia:${g.id}`), stats, history, now, rng);
    const gen = gens.find((g) => `trivia:${g.id}` === key)!;
    const g = gen.make(rng, ear[locale]);
    return toQuestion(key, g.question, g.options, 0, g.explain, true, rng);
  }
  const bank = triviaBankFor(level);
  const asked = new Set(history);
  const fresh = bank.filter((t) => !asked.has(`trivia:${t.id}`));
  const pool = fresh.length > 0 ? fresh : bank;
  const key = pickWeighted(pool.map((t) => `trivia:${t.id}`), stats, history, now, rng);
  const item = pool.find((t) => `trivia:${t.id}` === key)!;
  const text = localizeTriviaItem(item, locale);
  return toQuestion(key, text.question, text.options, item.answer, text.explain, item.shuffle, rng);
}
