import { pickWeighted } from "../progress";
import {
  buildChordMidis,
  findDiatonicPair,
  getInterval,
  IntervalId,
  INTERVALS,
  MAJOR_KEYS,
  midiAtOrAbove,
  pick,
  prettyNote,
} from "../theory";
import type { AudioSpec, GenerateArgs, Question } from "./types";
import type { Locale } from "../../i18n/locales";
import { ear } from "../../i18n/messages/ear";

const LEVEL_ADDS: IntervalId[][] = [
  ["m3", "M3", "P4", "P5"],
  ["M2", "M6", "P8"],
  ["m2", "m6", "m7", "M7"],
  ["TT"],
  [],
];


export function intervalsForLevel(level: number): IntervalId[] {
  const set = LEVEL_ADDS.slice(0, Math.max(1, Math.min(level, LEVEL_ADDS.length))).flat();
  // Keep answer buttons in size order.
  return INTERVALS.map((i) => i.id).filter((id) => set.includes(id));
}

export function intervalItemKey(id: IntervalId): string {
  return `interval:${id}`;
}

export function intervalLabelForKey(itemKey: string, locale: Locale = "en"): string {
  const id = itemKey.replace(/^interval:/, "") as IntervalId;
  return ear[locale].intervals[id] ?? itemKey;
}

type Mode = "up" | "down" | "together";

function modeForLevel(level: number, rng: () => number): Mode {
  if (level <= 3) return "up";
  if (level === 4) return rng() < 0.5 ? "up" : "down";
  return pick<Mode>(["up", "down", "together"], rng);
}

export function generateIntervalQuestion({ level, stats, history, now, rng, locale = "en" }: GenerateArgs): Question {
  const t = ear[locale];
  const ids = intervalsForLevel(level);
  const itemKey = pickWeighted(ids.map(intervalItemKey), stats, history, now, rng);
  const interval = getInterval(itemKey.replace("interval:", "") as IntervalId);

  const key = pick(MAJOR_KEYS, rng);
  const pair = findDiatonicPair(key, interval.semitones, rng)!;
  const low = midiAtOrAbove(pair.first.name, 55); // G3–F#4
  const high = low + interval.semitones;
  const mode = modeForLevel(level, rng);

  const play = (semis: number): AudioSpec =>
    mode === "down"
      ? { kind: "interval", a: low + semis, b: low, harmonic: false }
      : { kind: "interval", a: low, b: low + semis, harmonic: mode === "together" };

  const audio = play(interval.semitones);
  const choiceAudio: Record<string, AudioSpec> = {};
  for (const id of ids) choiceAudio[intervalItemKey(id)] = play(getInterval(id).semitones);

  const [firstNote, secondNote] = mode === "down" ? [pair.second, pair.first] : [pair.first, pair.second];
  const arrow = mode === "down" ? "↓" : mode === "together" ? "+" : "↑";
  const modeText = t.intervalModes[mode];
  const name = t.intervals[interval.id];

  return {
    game: "interval",
    itemKey,
    answerKey: itemKey,
    prompt:
      mode === "together" ? t.intervalPromptTogether : t.intervalPrompt(modeText),
    choices: ids.map((id) => ({ key: intervalItemKey(id), label: t.intervals[id] })),
    audio,
    choiceAudio,
    context: { kind: "chord", midis: buildChordMidis(midiAtOrAbove(key, 48), "maj") },
    reveal: {
      title: name,
      lines: [
        t.intervalInKey(
          t.major(prettyNote(key)),
          `${prettyNote(firstNote.name)} (${firstNote.degree}) ${arrow} ${prettyNote(secondNote.name)} (${secondNote.degree})`,
          interval.semitones
        ),
        t.think(t.intervalSongs[interval.id], mode !== "up"),
      ],
      midis: [low, high],
    },
  };
}
