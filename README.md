# RIFF

A tuner-first practice PWA for bedroom songwriters and self-teaching players. One shell, six practice tools — **Tuner, Metronome, Games, Chord sheets, Loop station, Beat maker** — sharing a single mobile / desktop layout, no backend required.

Design system: **Modernist** — flat, architectural, near-mono, no rounded corners, sparing red accent. Full design spec and tokens: [`docs/DESIGN.md`](docs/DESIGN.md).

## Status

| Tool | Status |
| --- | --- |
| Tuner | ✅ Built — live mic pitch detection, cent meter, string/tuning presets |
| Metronome | ✅ Built — Web Audio-scheduled click, tap tempo, tempo trainer |
| Games | ✅ Built — daily ear training: Chord Guess, Note Distance, Harmony Trivia; levels, XP, streaks and stats saved on device |
| Chord sheets | ✅ Built — chord sheets with tab and piano voicings, saved on device |
| Loop station | ⏳ Not built |
| Beat maker | ⏳ Not built |

Unbuilt tools are reachable from the nav and show a placeholder screen. On mobile the bottom bar is `TUNE · TEMPO · GAMES · MENU`; Chord sheets, Loop station and Beat maker live under MENU.

## Games

A five-minute daily routine for ear and theory, tracked on the device (IndexedDB, with JSON export/import as backup):

- **Chord Guess** — hear a chord, name its quality. Level 1: major, minor, maj7, min7. Level 2 adds dim, aug, dom7; level 3 half-diminished, dim7, sus2/4; level 4 sixths and ninths; level 5 random inversions.
- **Note Distance** — two notes from the same major scale; name the interval. Levels grow from 3rds/4ths/5ths ascending to every interval up, down and played together.
- **Harmony Trivia** — 108 hand-written functional-harmony questions plus generators that compute answers in all 12 keys (V7 of E♭, relative minors, secondary dominants, tritone subs…).

Rounds are 10 questions. 10 XP per right answer (+20 at ≥90%). A level unlocks once your last 20 answers at your top level are ≥80% right. Hitting the daily XP goal extends the streak. Missed items come back more often.

## Stack

React (Next.js App Router) + TypeScript + Tailwind CSS + Zustand, with the Web Audio API driving all pitch detection and click scheduling. No backend, no database — everything runs client-side.

## Getting started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). The Tuner needs mic access — grant it when prompted.

```bash
npm run build   # production build
npm run lint     # eslint
```

## Project structure

```
src/
  app/                 Next.js App Router entry (layout, page, fonts, globals.css)
  components/
    shell/              Responsive shell — mobile bottom tabs / desktop left rail
    tuner/               Tuner screens (mobile + desktop) and shared display logic
    metronome/           Metronome screens (mobile + desktop)
    games/               Games screens: home, level picker, round, summary, stats
    shared/              PianoStrip (used by Chord sheets and Games)
  hooks/                useTuner (mic + pitch detection), useMetronomeEngine, useMediaQuery
  lib/
    music.ts             Note/frequency/tuning math
    pitch.ts             Autocorrelation pitch detector
    metronomeEngine.ts   Lookahead Web Audio click scheduler
    store.ts             Shared Zustand state (tuner + transport)
    tools.ts, tempo.ts   Nav metadata, tempo-marking helper
    ear/                 Games: theory.ts (spelling, chords, intervals, diatonic harmony),
                         progress.ts (XP, levels, streaks, adaptive picking), games/*,
                         sampler.ts (piano playback), gamesStore.ts
docs/
  DESIGN.md              Full design handoff: screens, tokens, interaction spec, state shape
```

## Credits

Games piano sound: [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), via the Tone.js audio repository (`public/samples/piano/`).

## Design reference

`RIFF - Musician PWA.dc.html` and `modernist.css` in the repo root are the original high-fidelity design prototype and token sheet — see [`docs/DESIGN.md`](docs/DESIGN.md) for how to read them.
