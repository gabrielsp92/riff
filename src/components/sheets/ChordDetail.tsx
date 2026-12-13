"use client";

import { resolveChordDisplay } from "@/lib/chords";
import { NOTE_NAMES, NoteName, noteToMidi } from "@/lib/music";
import { Sheet } from "@/lib/store";
import { PianoStrip } from "../shared/PianoStrip";
import { useT } from "@/lib/i18n";

// Guitar string readout + piano voicing strip for a single written chord id
// (sheets-icd-v2.md §4). `guitarFrets`/`ResolvedChordDisplay.guitarFrets` are
// stored low-to-high ([E2,A2,D3,G3,B3,E4], matching music.ts's
// TUNINGS["Standard E"]) but a chord diagram must read high-to-low, top row
// first (e,B,G,D,A,E) — Assumption I, §4.1. This is the opposite of the
// Tuner's own string row, which stays in storage order — do not copy that
// pattern here.
const STRING_LABELS = ["e", "B", "G", "D", "A", "E"];

interface ChordDetailProps {
  writtenChordId: string;
  sheet: Pick<Sheet, "chordOverrides" | "capo" | "transposeSemitones">;
}

function parsePianoKey(key: string): number | null {
  const match = /^([A-G]#?)(-?\d+)$/.exec(key);
  if (!match) return null;
  const [, note, octaveStr] = match;
  if (!(NOTE_NAMES as readonly string[]).includes(note)) return null;
  return noteToMidi(note as NoteName, Number(octaveStr));
}

export function ChordDetail({ writtenChordId, sheet }: ChordDetailProps) {
  const t = useT().sheets;
  const resolved = resolveChordDisplay(writtenChordId, sheet);

  if (resolved.resolvedFrom === "unknown") {
    // Existing repo convention for an undrawn/failed lookup (Placeholder.tsx
    // pattern) — mono-caption + 2px-ruled block, no tab/piano diagram
    // (ICD §4.2).
    return (
      <div className="flex flex-col items-center justify-center gap-3 border-2 border-divider p-6 text-center">
        <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">{t.chordNotRecognized}</div>
        <div className="font-sans text-lg font-extrabold">{writtenChordId}</div>
      </div>
    );
  }

  const displayFrets = [...(resolved.guitarFrets ?? [])].reverse();
  const pianoMidis = (resolved.pianoKeys ?? []).map(parsePianoKey).filter((m): m is number => m !== null);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex items-baseline justify-between">
        <span className="font-sans text-lg font-extrabold">{writtenChordId}</span>
        <span className="font-mono-rf text-[10px] tracking-[.12em] text-neutral-600">
          {resolved.resolvedFrom === "override" ? t.override : t.dictionary}
        </span>
      </div>

      <div>
        <div className="mb-1 font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">{t.tablature}</div>
        <div className="font-mono-rf flex flex-col text-[13px] font-bold leading-[1.7]">
          {STRING_LABELS.map((label, i) => (
            <div key={label + i}>
              {label} |--{displayFrets[i] ?? "x"}--|
            </div>
          ))}
        </div>
      </div>

      {pianoMidis.length > 0 && (
        <div>
          <div className="mb-1 font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">{t.pianoVoicing}</div>
          <PianoStrip midis={pianoMidis} />
          <div className="mt-1 font-mono-rf text-[10px] text-neutral-700">
            {(resolved.pianoKeys ?? []).join(" · ")}
          </div>
        </div>
      )}
    </div>
  );
}
