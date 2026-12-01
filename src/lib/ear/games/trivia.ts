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
import { TRIVIA_BANK, TriviaItem } from "./triviaBank";
import type { GenerateArgs, Question } from "./types";

export const TRIVIA_LEVEL_INFO = [
  "Basics: scales, intervals, triads, keys",
  "Functions: tonic, subdominant, dominant & cadences",
  "Applied: secondary dominants, borrowed chords, modes",
];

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
  make: (rng: () => number) => Generated;
}

const ROOTS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

const notes = (names: string[]) => names.map(prettyNote).join(" · ");
const keyLabel = (k: string) => `${prettyNote(k)} major`;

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
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const rel = relativeMinor(key);
      return {
        question: `What is the relative minor of ${keyLabel(key)}?`,
        options: uniqueOptions(`${prettyNote(rel)} minor`, [scale[2], scale[1], scale[0], scale[4]].map((n) => `${prettyNote(n)} minor`)),
        explain: `Count up to the 6th degree of ${keyLabel(key)}: ${notes(scale)}. ${prettyNote(rel)} minor shares the same notes.`,
      };
    },
  },
  {
    id: "gen-keysig",
    level: 1,
    make: (rng) => {
      const key = pick(MAJOR_KEYS.filter((k) => k !== "C"), rng);
      const scale = spellMajorScale(key);
      const sharps = scale.filter((n) => n.includes("#")).length;
      const flats = scale.filter((n) => n.includes("b")).length;
      const kind = sharps > 0 ? "sharps" : "flats";
      const count = sharps || flats;
      const altered = scale.filter((n) => n.length > 1).map(prettyNote);
      const nums = [count + 1, count - 1, count + 2, count - 2].filter((n) => n >= 0 && n <= 7).map(String);
      return {
        question: `How many ${kind} are in the key of ${keyLabel(key)}?`,
        options: uniqueOptions(String(count), nums),
        explain: `${keyLabel(key)} = ${notes(scale)} → ${count} ${kind} (${altered.join(", ")}).`,
      };
    },
  },
  {
    id: "gen-leading",
    level: 1,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const flat7 = spellNote(key, 7, 10);
      return {
        question: `What is the leading tone (7th degree) of ${keyLabel(key)}?`,
        options: uniqueOptions(prettyNote(scale[6]), [flat7, scale[5], scale[1], scale[4]].map(prettyNote)),
        explain: `The leading tone sits a half step below the tonic: ${prettyNote(scale[6])} → ${prettyNote(key)}.`,
      };
    },
  },
  {
    id: "gen-triad",
    level: 1,
    make: (rng) => {
      const root = pick(ROOTS, rng);
      const quality = pick<ChordQualityId>(["maj", "min", "dim", "aug"], rng);
      const others = (["maj", "min", "dim", "aug", "sus4"] as ChordQualityId[]).filter((q) => q !== quality);
      return {
        question: `Which notes spell ${chordName(root, quality)}${quality === "maj" ? " (major)" : ""}?`,
        options: uniqueOptions(notes(spellChord(root, quality)), others.map((q) => notes(spellChord(root, q)))),
        explain: `${CHORD_QUALITIES[quality].label} = ${CHORD_QUALITIES[quality].formula}.`,
      };
    },
  },
  {
    id: "gen-roman",
    level: 2,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const degree = 1 + Math.floor(rng() * 7);
      const chords = diatonicChords(key);
      const target = chords[degree - 1];
      return {
        question: `In ${keyLabel(key)}, which chord is ${target.roman}?`,
        options: uniqueOptions(target.name, shuffle(chords.filter((c) => c.degree !== degree), rng).map((c) => c.name)),
        explain: `${keyLabel(key)}: ${chords.map((c) => `${c.roman} ${c.name}`).join(", ")}.`,
      };
    },
  },
  {
    id: "gen-function",
    level: 2,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const degree = pick([1, 2, 4, 5, 6, 7], rng); // iii is ambiguous, leave it out
      const c = diatonicChord(key, degree);
      const fns = ["Tonic", "Subdominant", "Dominant"];
      return {
        question: `In ${keyLabel(key)}, what function does ${c.roman} (${c.name}) usually have?`,
        options: uniqueOptions(c.fn, fns),
        explain: "Tonic: I, vi (and iii). Subdominant: ii, IV. Dominant: V, vii°.",
      };
    },
  },
  {
    id: "gen-v7",
    level: 2,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const scale = spellMajorScale(key);
      const v7 = diatonicChord(key, 5, true);
      return {
        question: `What is the V7 chord in ${keyLabel(key)}?`,
        options: uniqueOptions(v7.name, [chordName(scale[4], "maj7"), chordName(scale[3], "dom7"), chordName(scale[1], "dom7"), chordName(scale[4], "min7")]),
        explain: `Build a seventh chord on ${prettyNote(scale[4])} using only notes of the key: ${notes(v7.notes)}.`,
      };
    },
  },
  {
    id: "gen-ii7",
    level: 2,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const ii = diatonicChord(key, 2, true);
      return {
        question: `Spell the ii7 chord in ${keyLabel(key)}.`,
        options: uniqueOptions(notes(ii.notes), [3, 6, 4].map((d) => notes(diatonicChord(key, d, true).notes))),
        explain: `ii7 in ${keyLabel(key)} is ${ii.name}: ${notes(ii.notes)}.`,
      };
    },
  },
  {
    id: "gen-secdom",
    level: 3,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const targets = [2, 3, 4, 5, 6];
      const degree = pick(targets, rng);
      const target = diatonicChord(key, degree);
      const secDomOf = (d: number) => chordName(spellNote(diatonicChord(key, d).root, 5, 7), "dom7");
      const correct = secDomOf(degree);
      return {
        question: `In ${keyLabel(key)}, what is V7/${target.roman}?`,
        options: uniqueOptions(
          correct,
          shuffle(targets.filter((d) => d !== degree), rng).map(secDomOf),
          [chordName(target.root, "dom7")]
        ),
        explain: `${target.roman} is ${target.name}; a perfect 5th above ${prettyNote(target.root)} is ${correct.replace(/7$/, "")}, so its dominant is ${correct}.`,
      };
    },
  },
  {
    id: "gen-tritone",
    level: 3,
    make: (rng) => {
      const root = pick(ROOTS, rng);
      // Conventional spelling by pitch class (avoids "A♭♭7").
      const up = (semis: number) => ROOTS.find((r) => pitchClassOf(r) === (pitchClassOf(root) + semis) % 12)!;
      const sub = up(6);
      return {
        question: `What is the tritone substitute for ${chordName(root, "dom7")}?`,
        options: uniqueOptions(chordName(sub, "dom7"), [up(5), up(1), up(9), up(7)].map((r) => chordName(r, "dom7"))),
        explain: `${prettyNote(sub)} is a tritone from ${prettyNote(root)}; both dominant 7s share the same 3rd–7th tritone.`,
      };
    },
  },
  {
    id: "gen-251",
    level: 3,
    make: (rng) => {
      const key = pick(MAJOR_KEYS, rng);
      const prog = (k: string) => [2, 5, 1].map((d) => diatonicChord(k, d, true).name).join(" – ");
      const up = spellMajorScale(key)[4];
      const down = spellMajorScale(key)[3];
      const ii = diatonicChord(key, 2, true).name;
      const v = diatonicChord(key, 5, true).name;
      return {
        question: `What is the ii–V–I in ${keyLabel(key)}?`,
        options: uniqueOptions(prog(key), [prog(up), prog(down), `${ii} – ${v} – ${chordName(key, "min7")}`]),
        explain: `Degrees 2, 5 and 1 of ${keyLabel(key)} as seventh chords.`,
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

export function triviaLabelForKey(itemKey: string): string {
  const id = itemKey.replace(/^trivia:/, "");
  const bank = TRIVIA_BANK.find((t) => t.id === id);
  if (bank) return bank.question.length > 60 ? bank.question.slice(0, 57) + "…" : bank.question;
  const gen = TRIVIA_GENERATORS.find((g) => g.id === id);
  if (gen) {
    return {
      "gen-relmin": "Relative minors",
      "gen-keysig": "Key signatures",
      "gen-leading": "Leading tones",
      "gen-triad": "Spelling triads",
      "gen-roman": "Roman numerals → chords",
      "gen-function": "Chord functions",
      "gen-v7": "Finding V7",
      "gen-ii7": "Spelling ii7",
      "gen-secdom": "Secondary dominants",
      "gen-tritone": "Tritone substitutions",
      "gen-251": "ii–V–I in every key",
    }[gen.id]!;
  }
  return itemKey;
}

export function generateTriviaQuestion({ level, stats, history, now, rng }: GenerateArgs): Question {
  const gens = triviaGeneratorsFor(level);
  if (gens.length > 0 && rng() < GENERATED_SHARE) {
    const key = pickWeighted(gens.map((g) => `trivia:${g.id}`), stats, history, now, rng);
    const gen = gens.find((g) => `trivia:${g.id}` === key)!;
    const g = gen.make(rng);
    return toQuestion(key, g.question, g.options, 0, g.explain, true, rng);
  }
  const bank = triviaBankFor(level);
  const asked = new Set(history);
  const fresh = bank.filter((t) => !asked.has(`trivia:${t.id}`));
  const pool = fresh.length > 0 ? fresh : bank;
  const key = pickWeighted(pool.map((t) => `trivia:${t.id}`), stats, history, now, rng);
  const item = pool.find((t) => `trivia:${t.id}` === key)!;
  return toQuestion(key, item.question, item.options, item.answer, item.explain, item.shuffle, rng);
}
