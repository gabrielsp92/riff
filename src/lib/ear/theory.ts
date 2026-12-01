// Pure music-theory helpers for the Games tool: chord qualities, intervals,
// correctly-spelled major scales and diatonic harmony. Everything here is
// deterministic (randomness is injected) so it can be unit-tested and so the
// trivia generators compute their answers instead of hand-typing them.

// ---------------------------------------------------------------------------
// Note spelling
// ---------------------------------------------------------------------------

const LETTERS = ["C", "D", "E", "F", "G", "A", "B"] as const;
const NATURAL_PC = [0, 2, 4, 5, 7, 9, 11];

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

/** Pitch class (0–11) of a spelled note name like "C", "F#", "Bb", "Ebb". */
export function pitchClassOf(name: string): number {
  const letterIdx = LETTERS.indexOf(name[0].toUpperCase() as (typeof LETTERS)[number]);
  if (letterIdx === -1) throw new Error(`Bad note name: ${name}`);
  let pc = NATURAL_PC[letterIdx];
  for (const ch of name.slice(1)) {
    if (ch === "#") pc += 1;
    else if (ch === "b") pc -= 1;
  }
  return mod(pc, 12);
}

/**
 * Spells the note `semitones` above `root` that sits on scale-step `degree`
 * (1 = unison, 3 = third, 9 = ninth…). The letter comes from the degree and
 * the accidental from the semitone count, so a diminished seventh above C is
 * "Bbb", not "A".
 */
export function spellNote(root: string, degree: number, semitones: number): string {
  const rootLetter = LETTERS.indexOf(root[0].toUpperCase() as (typeof LETTERS)[number]);
  const letterIdx = mod(rootLetter + degree - 1, 7);
  const targetPc = mod(pitchClassOf(root) + semitones, 12);
  let diff = mod(targetPc - NATURAL_PC[letterIdx], 12);
  if (diff > 6) diff -= 12;
  const accidental = diff > 0 ? "#".repeat(diff) : "b".repeat(-diff);
  return LETTERS[letterIdx] + accidental;
}

/** "F#" → "F♯", "Bbb" → "B♭♭". Display only. */
export function prettyNote(name: string): string {
  return name[0] + name.slice(1).replace(/#/g, "♯").replace(/b/g, "♭");
}

/** MIDI number for a spelled pitch class placed at or just above `minMidi`. */
export function midiAtOrAbove(name: string, minMidi: number): number {
  const pc = pitchClassOf(name);
  return minMidi + mod(pc - minMidi, 12);
}

// ---------------------------------------------------------------------------
// Chord qualities
// ---------------------------------------------------------------------------

export type ChordQualityId =
  | "maj"
  | "min"
  | "maj7"
  | "min7"
  | "dim"
  | "aug"
  | "dom7"
  | "m7b5"
  | "dim7"
  | "sus2"
  | "sus4"
  | "6"
  | "m6"
  | "add9"
  | "dom9"
  | "maj9"
  | "min9";

export interface ChordQuality {
  id: ChordQualityId;
  label: string; // answer-button text
  symbol: string; // appended to a root, e.g. "C" + "m7"
  intervals: number[]; // semitones above the root
  degrees: number[]; // scale step of each tone, parallel to `intervals`
  formula: string; // "1 3 5 ♭7"
}

function q(
  id: ChordQualityId,
  label: string,
  symbol: string,
  intervals: number[],
  degrees: number[],
  formula: string
): ChordQuality {
  return { id, label, symbol, intervals, degrees, formula };
}

export const CHORD_QUALITIES: Record<ChordQualityId, ChordQuality> = {
  maj: q("maj", "Major", "", [0, 4, 7], [1, 3, 5], "1 3 5"),
  min: q("min", "Minor", "m", [0, 3, 7], [1, 3, 5], "1 ♭3 5"),
  maj7: q("maj7", "Major 7", "maj7", [0, 4, 7, 11], [1, 3, 5, 7], "1 3 5 7"),
  min7: q("min7", "Minor 7", "m7", [0, 3, 7, 10], [1, 3, 5, 7], "1 ♭3 5 ♭7"),
  dim: q("dim", "Diminished", "dim", [0, 3, 6], [1, 3, 5], "1 ♭3 ♭5"),
  aug: q("aug", "Augmented", "aug", [0, 4, 8], [1, 3, 5], "1 3 ♯5"),
  dom7: q("dom7", "Dominant 7", "7", [0, 4, 7, 10], [1, 3, 5, 7], "1 3 5 ♭7"),
  m7b5: q("m7b5", "Half-dim (m7♭5)", "m7♭5", [0, 3, 6, 10], [1, 3, 5, 7], "1 ♭3 ♭5 ♭7"),
  dim7: q("dim7", "Diminished 7", "dim7", [0, 3, 6, 9], [1, 3, 5, 7], "1 ♭3 ♭5 ♭♭7"),
  sus2: q("sus2", "Sus 2", "sus2", [0, 2, 7], [1, 2, 5], "1 2 5"),
  sus4: q("sus4", "Sus 4", "sus4", [0, 5, 7], [1, 4, 5], "1 4 5"),
  "6": q("6", "Major 6", "6", [0, 4, 7, 9], [1, 3, 5, 6], "1 3 5 6"),
  m6: q("m6", "Minor 6", "m6", [0, 3, 7, 9], [1, 3, 5, 6], "1 ♭3 5 6"),
  add9: q("add9", "Add 9", "add9", [0, 4, 7, 14], [1, 3, 5, 9], "1 3 5 9"),
  dom9: q("dom9", "Dominant 9", "9", [0, 4, 7, 10, 14], [1, 3, 5, 7, 9], "1 3 5 ♭7 9"),
  maj9: q("maj9", "Major 9", "maj9", [0, 4, 7, 11, 14], [1, 3, 5, 7, 9], "1 3 5 7 9"),
  min9: q("min9", "Minor 9", "m9", [0, 3, 7, 10, 14], [1, 3, 5, 7, 9], "1 ♭3 5 ♭7 9"),
};

/** Spelled chord tones, root first: spellChord("C", "dim7") → ["C","Eb","Gb","Bbb"]. */
export function spellChord(root: string, quality: ChordQualityId): string[] {
  const cq = CHORD_QUALITIES[quality];
  return cq.intervals.map((semi, i) => spellNote(root, cq.degrees[i], semi));
}

/** "C" + "min7" → "Cm7" (display form, pretty accidentals). */
export function chordName(root: string, quality: ChordQualityId): string {
  return prettyNote(root) + CHORD_QUALITIES[quality].symbol;
}

/**
 * MIDI notes for a chord from `rootMidi`. `inversion` k lifts the lowest k
 * chord tones by an octave (0 = root position). Returned ascending.
 */
export function buildChordMidis(rootMidi: number, quality: ChordQualityId, inversion = 0): number[] {
  const notes = CHORD_QUALITIES[quality].intervals.map((i) => rootMidi + i);
  const k = Math.max(0, Math.min(inversion, notes.length - 1));
  for (let i = 0; i < k; i++) notes[i] += 12;
  return notes.sort((a, b) => a - b);
}

// ---------------------------------------------------------------------------
// Intervals
// ---------------------------------------------------------------------------

export type IntervalId = "m2" | "M2" | "m3" | "M3" | "P4" | "TT" | "P5" | "m6" | "M6" | "m7" | "M7" | "P8";

export interface IntervalInfo {
  id: IntervalId;
  semitones: number;
  name: string; // "Minor 3rd"
  short: string; // "m3"
  degree: number; // generic scale-step size (3 for any third)
  song: string; // well-known ascending reference
}

export const INTERVALS: IntervalInfo[] = [
  { id: "m2", semitones: 1, name: "Minor 2nd", short: "m2", degree: 2, song: "Jaws theme" },
  { id: "M2", semitones: 2, name: "Major 2nd", short: "M2", degree: 2, song: "Happy Birthday" },
  { id: "m3", semitones: 3, name: "Minor 3rd", short: "m3", degree: 3, song: "Greensleeves" },
  { id: "M3", semitones: 4, name: "Major 3rd", short: "M3", degree: 3, song: "When the Saints Go Marching In" },
  { id: "P4", semitones: 5, name: "Perfect 4th", short: "P4", degree: 4, song: "Here Comes the Bride" },
  { id: "TT", semitones: 6, name: "Tritone", short: "TT", degree: 4, song: "The Simpsons theme" },
  { id: "P5", semitones: 7, name: "Perfect 5th", short: "P5", degree: 5, song: "Twinkle Twinkle Little Star" },
  { id: "m6", semitones: 8, name: "Minor 6th", short: "m6", degree: 6, song: "The Entertainer (opening leap)" },
  { id: "M6", semitones: 9, name: "Major 6th", short: "M6", degree: 6, song: "My Bonnie Lies Over the Ocean" },
  { id: "m7", semitones: 10, name: "Minor 7th", short: "m7", degree: 7, song: "Somewhere (West Side Story)" },
  { id: "M7", semitones: 11, name: "Major 7th", short: "M7", degree: 7, song: "Take On Me (chorus leap)" },
  { id: "P8", semitones: 12, name: "Octave", short: "P8", degree: 8, song: "Somewhere Over the Rainbow" },
];

export function getInterval(id: IntervalId): IntervalInfo {
  return INTERVALS.find((i) => i.id === id)!;
}

// ---------------------------------------------------------------------------
// Major keys & diatonic harmony
// ---------------------------------------------------------------------------

export const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];

/** The 12 major keys with their conventional spelling (no double accidentals). */
export const MAJOR_KEYS = ["C", "G", "D", "A", "E", "B", "F#", "Db", "Ab", "Eb", "Bb", "F"] as const;
export type MajorKey = (typeof MAJOR_KEYS)[number];

/** Spelled major scale: spellMajorScale("Eb") → ["Eb","F","G","Ab","Bb","C","D"]. */
export function spellMajorScale(key: string): string[] {
  return MAJOR_SCALE.map((semi, i) => spellNote(key, i + 1, semi));
}

export type HarmonicFunction = "Tonic" | "Subdominant" | "Dominant";

const TRIAD_QUALITIES: ChordQualityId[] = ["maj", "min", "min", "maj", "maj", "min", "dim"];
const SEVENTH_QUALITIES: ChordQualityId[] = ["maj7", "min7", "min7", "maj7", "dom7", "min7", "m7b5"];
const ROMAN_TRIADS = ["I", "ii", "iii", "IV", "V", "vi", "vii°"];
const ROMAN_SEVENTHS = ["Imaj7", "ii7", "iii7", "IVmaj7", "V7", "vi7", "viiø7"];
const FUNCTIONS: HarmonicFunction[] = ["Tonic", "Subdominant", "Tonic", "Subdominant", "Dominant", "Tonic", "Dominant"];

export interface DiatonicChord {
  degree: number; // 1–7
  roman: string;
  root: string;
  quality: ChordQualityId;
  name: string; // pretty, e.g. "B♭m7"
  notes: string[]; // spelled chord tones
  fn: HarmonicFunction;
}

export function romanNumeral(degree: number, seventh = false): string {
  return (seventh ? ROMAN_SEVENTHS : ROMAN_TRIADS)[degree - 1];
}

export function functionOf(degree: number): HarmonicFunction {
  return FUNCTIONS[degree - 1];
}

export function diatonicChord(key: string, degree: number, seventh = false): DiatonicChord {
  const root = spellMajorScale(key)[degree - 1];
  const quality = (seventh ? SEVENTH_QUALITIES : TRIAD_QUALITIES)[degree - 1];
  return {
    degree,
    roman: romanNumeral(degree, seventh),
    root,
    quality,
    name: chordName(root, quality),
    notes: spellChord(root, quality),
    fn: functionOf(degree),
  };
}

export function diatonicChords(key: string, seventh = false): DiatonicChord[] {
  return [1, 2, 3, 4, 5, 6, 7].map((d) => diatonicChord(key, d, seventh));
}

export function relativeMinor(key: string): string {
  return spellMajorScale(key)[5];
}

export interface DiatonicPair {
  key: string;
  first: { name: string; degree: number }; // degree 1–7
  second: { name: string; degree: number };
}

/**
 * Picks two notes of `key`'s major scale that are `semitones` apart
 * (ascending, within an octave — 12 means the same degree an octave up).
 * Returns null if no pair exists (every interval 1–12 exists in a major
 * scale, so this only happens for bad input).
 */
export function findDiatonicPair(key: string, semitones: number, rng: () => number = Math.random): DiatonicPair | null {
  const scale = spellMajorScale(key);
  const candidates: [number, number][] = [];
  for (let a = 0; a < 7; a++) {
    for (let b = 0; b < 7; b++) {
      const up = mod(MAJOR_SCALE[b] - MAJOR_SCALE[a], 12) || 12;
      const wanted = semitones === 12 ? a === b : a !== b && up === semitones;
      if (wanted) candidates.push([a, b]);
    }
  }
  if (candidates.length === 0) return null;
  const [a, b] = candidates[Math.floor(rng() * candidates.length)];
  return {
    key,
    first: { name: scale[a], degree: a + 1 },
    second: { name: scale[b], degree: b + 1 },
  };
}

// ---------------------------------------------------------------------------
// Small random helpers (rng injected for tests)
// ---------------------------------------------------------------------------

export function pick<T>(items: readonly T[], rng: () => number = Math.random): T {
  return items[Math.floor(rng() * items.length)];
}

export function shuffle<T>(items: readonly T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Deterministic PRNG for tests (mulberry32). */
export function seededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
