import { NOTE_NAMES } from "@/lib/music";

// Schematic piano strip: a chromatic run of cells around the sounding notes,
// sounding notes in accent, black keys in ink. Shared by Chord Sheets
// (ChordDetail) and the Games reveal panel.

const BLACK_KEY_PITCH_CLASSES = new Set([1, 3, 6, 8, 10]);

export interface PianoCell {
  midi: number;
  label: string;
  isBlackKey: boolean;
  sounding: boolean;
}

export function buildPianoCells(midis: number[], minCells = 8): PianoCell[] {
  if (midis.length === 0) return [];
  const soundingSet = new Set(midis);
  let low = Math.min(...midis) - 1;
  let high = Math.max(...midis) + 1;
  while (high - low + 1 < minCells) {
    low -= 1;
    high += 1;
  }
  const cells: PianoCell[] = [];
  for (let midi = low; midi <= high; midi++) {
    const pitchClass = ((midi % 12) + 12) % 12;
    cells.push({
      midi,
      label: `${NOTE_NAMES[pitchClass]}${Math.floor(midi / 12) - 1}`,
      isBlackKey: BLACK_KEY_PITCH_CLASSES.has(pitchClass),
      sounding: soundingSet.has(midi),
    });
  }
  return cells;
}

export function PianoStrip({ midis, height = 90 }: { midis: number[]; height?: number }) {
  const cells = buildPianoCells(midis);
  if (cells.length === 0) return null;
  return (
    <div className="flex border-2 border-ink" style={{ height }}>
      {cells.map((cell, i) => (
        <div
          key={cell.midi}
          title={cell.label}
          className={`h-full flex-1 ${i > 0 ? "border-l-2 border-ink" : ""} ${
            cell.sounding ? "bg-accent" : cell.isBlackKey ? "bg-ink" : "bg-bg"
          }`}
        />
      ))}
    </div>
  );
}
