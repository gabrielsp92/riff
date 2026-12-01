import { describe, expect, it } from "vitest";
import {
  buildChordMidis,
  CHORD_QUALITIES,
  ChordQualityId,
  diatonicChord,
  diatonicChords,
  findDiatonicPair,
  INTERVALS,
  MAJOR_KEYS,
  pitchClassOf,
  prettyNote,
  relativeMinor,
  seededRng,
  spellChord,
  spellMajorScale,
  spellNote,
} from "@/lib/ear/theory";

describe("spelling", () => {
  it("spells notes by degree, not just pitch", () => {
    expect(spellNote("C", 7, 9)).toBe("Bbb");
    expect(spellNote("C", 5, 8)).toBe("G#");
    expect(spellNote("F#", 7, 11)).toBe("E#");
    expect(spellNote("Eb", 3, 4)).toBe("G");
  });

  it("spells all 12 major scales with 7 distinct letters and the right pitches", () => {
    for (const key of MAJOR_KEYS) {
      const scale = spellMajorScale(key);
      expect(new Set(scale.map((n) => n[0])).size).toBe(7);
      const pcs = scale.map((n) => (pitchClassOf(n) - pitchClassOf(key) + 12) % 12);
      expect(pcs).toEqual([0, 2, 4, 5, 7, 9, 11]);
      expect(scale.every((n) => !n.includes("bb") && !n.includes("##"))).toBe(true);
    }
    expect(spellMajorScale("Eb")).toEqual(["Eb", "F", "G", "Ab", "Bb", "C", "D"]);
  });

  it("pretty-prints accidentals", () => {
    expect(prettyNote("Bb")).toBe("B♭");
    expect(prettyNote("F#")).toBe("F♯");
  });
});

describe("chords", () => {
  it("every quality spells to the pitches of its intervals", () => {
    for (const id of Object.keys(CHORD_QUALITIES) as ChordQualityId[]) {
      const q = CHORD_QUALITIES[id];
      expect(q.intervals.length).toBe(q.degrees.length);
      for (const root of ["C", "F#", "Bb", "E"]) {
        const spelled = spellChord(root, id);
        spelled.forEach((n, i) => {
          expect(pitchClassOf(n)).toBe((pitchClassOf(root) + q.intervals[i]) % 12);
        });
      }
    }
    expect(spellChord("C", "dim7")).toEqual(["C", "Eb", "Gb", "Bbb"]);
    expect(spellChord("A", "min7")).toEqual(["A", "C", "E", "G"]);
  });

  it("builds inversions ascending", () => {
    expect(buildChordMidis(60, "maj")).toEqual([60, 64, 67]);
    expect(buildChordMidis(60, "maj", 1)).toEqual([64, 67, 72]);
    expect(buildChordMidis(60, "dom7", 3)).toEqual([70, 72, 76, 79]);
  });

  it("knows the diatonic chords of a major key", () => {
    expect(diatonicChords("C").map((c) => c.name)).toEqual(["C", "Dm", "Em", "F", "G", "Am", "Bdim"]);
    expect(diatonicChords("C", true).map((c) => c.name)).toEqual(["Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7♭5"]);
    expect(diatonicChord("Bb", 5, true).name).toBe("F7");
    expect(diatonicChord("G", 5).fn).toBe("Dominant");
    expect(diatonicChords("D").filter((c) => c.quality === "min").length).toBe(3);
    expect(relativeMinor("Eb")).toBe("C");
  });
});

describe("findDiatonicPair", () => {
  it("returns two notes of the key that are the requested distance apart", () => {
    const rng = seededRng(7);
    for (const key of MAJOR_KEYS) {
      const scale = spellMajorScale(key);
      for (const interval of INTERVALS) {
        const pair = findDiatonicPair(key, interval.semitones, rng)!;
        expect(pair).not.toBeNull();
        expect(scale).toContain(pair.first.name);
        expect(scale).toContain(pair.second.name);
        const up = (pitchClassOf(pair.second.name) - pitchClassOf(pair.first.name) + 12) % 12 || 12;
        expect(up).toBe(interval.semitones);
      }
    }
  });

  it("finds the major key's only tritone, between degrees 4 and 7", () => {
    const rng = seededRng(5);
    for (let i = 0; i < 20; i++) {
      const pair = findDiatonicPair("C", 6, rng)!;
      expect([["F", "B"], ["B", "F"]]).toContainEqual([pair.first.name, pair.second.name]);
    }
  });
});
