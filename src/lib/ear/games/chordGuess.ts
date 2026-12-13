import { pickWeighted } from "../progress";
import {
  buildChordMidis,
  CHORD_QUALITIES,
  ChordQualityId,
  chordName,
  midiAtOrAbove,
  pick,
  prettyNote,
  spellChord,
} from "../theory";
import type { AudioSpec, GenerateArgs, Question } from "./types";
import type { Locale } from "../../i18n/locales";
import { ear } from "../../i18n/messages/ear";

// Cumulative: each level adds qualities on top of the previous one.
const LEVEL_ADDS: ChordQualityId[][] = [
  ["maj", "min", "maj7", "min7"],
  ["dim", "aug", "dom7"],
  ["m7b5", "dim7", "sus2", "sus4"],
  ["6", "m6", "add9", "dom9", "maj9", "min9"],
  [], // level 5: same set, but inversions + wider register
];


export function chordQualitiesForLevel(level: number): ChordQualityId[] {
  return LEVEL_ADDS.slice(0, Math.max(1, Math.min(level, LEVEL_ADDS.length))).flat();
}

// Conventional spellings for a random root.
const ROOTS = ["C", "Db", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];

export function chordItemKey(q: ChordQualityId): string {
  return `chord:${q}`;
}

export function chordLabelForKey(itemKey: string, locale: Locale = "en"): string {
  const id = itemKey.replace(/^chord:/, "") as ChordQualityId;
  return ear[locale].chordQualities[id] ?? itemKey;
}

export function generateChordQuestion({ level, stats, history, now, rng, locale = "en" }: GenerateArgs): Question {
  const t = ear[locale];
  const qualities = chordQualitiesForLevel(level);
  const keys = qualities.map(chordItemKey);
  const itemKey = pickWeighted(keys, stats, history, now, rng);
  const quality = itemKey.replace("chord:", "") as ChordQualityId;

  const root = pick(ROOTS, rng);
  const advanced = level >= 5;
  // Root register: G2–G3 normally, A2–A3 at level 5 (where inversions lift it).
  let rootMidi = midiAtOrAbove(root, advanced ? 45 : 48);
  if (!advanced && rootMidi > 55) rootMidi -= 12;
  const toneCount = CHORD_QUALITIES[quality].intervals.length;
  const inversion = advanced ? Math.floor(rng() * Math.min(toneCount, 4)) : 0;

  const build = (qid: ChordQualityId): AudioSpec => ({
    kind: "chord",
    midis: buildChordMidis(rootMidi, qid, Math.min(inversion, CHORD_QUALITIES[qid].intervals.length - 1)),
  });
  const audio = build(quality);
  const choiceAudio: Record<string, AudioSpec> = {};
  for (const qid of qualities) choiceAudio[chordItemKey(qid)] = build(qid);

  const cq = CHORD_QUALITIES[quality];
  const notes = spellChord(root, quality).map(prettyNote);
  const label = t.chordQualities[quality];
  const inversionText = t.inversions[inversion];

  return {
    game: "chord",
    itemKey,
    answerKey: itemKey,
    prompt: t.chordPrompt,
    choices: qualities.map((qid) => ({ key: chordItemKey(qid), label: t.chordQualities[qid] })),
    audio,
    choiceAudio,
    reveal: {
      title: chordName(root, quality),
      lines: [`${label} · ${cq.formula}`, `${notes.join(" · ")}${advanced ? ` · ${inversionText}` : ""}`],
      midis: audio.kind === "chord" ? audio.midis : undefined,
    },
  };
}
