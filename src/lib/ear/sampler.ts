// Piano playback for the Games tool: Salamander Grand Piano samples
// (CC-BY 3.0, Alexander Holm) recorded every minor third from C2 to C6,
// pitch-shifted by at most ±1.5 semitones to reach any note in between.
// Falls back to a soft synthesized tone if the samples can't be loaded.
import { ensureContext, masterOutput } from "../audioContext";
import { midiToFreq } from "../music";
import type { AudioSpec } from "./games/types";

const SAMPLE_NOTES: [string, number][] = [
  ["C2", 36], ["Ds2", 39], ["Fs2", 42], ["A2", 45],
  ["C3", 48], ["Ds3", 51], ["Fs3", 54], ["A3", 57],
  ["C4", 60], ["Ds4", 63], ["Fs4", 66], ["A4", 69],
  ["C5", 72], ["Ds5", 75], ["Fs5", 78], ["A5", 81],
  ["C6", 84],
];

export type PianoStatus = "idle" | "loading" | "ready" | "fallback";

const buffers = new Map<number, AudioBuffer>();
let loadPromise: Promise<PianoStatus> | null = null;
let status: PianoStatus = "idle";
const listeners = new Set<(s: PianoStatus, progress: number) => void>();

export function getPianoStatus(): PianoStatus {
  return status;
}

export function onPianoStatus(fn: (s: PianoStatus, progress: number) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(progress: number) {
  listeners.forEach((fn) => fn(status, progress));
}

/** Loads all samples once; later calls return the same promise. */
export function loadPiano(): Promise<PianoStatus> {
  if (loadPromise) return loadPromise;
  const audio = ensureContext();
  status = "loading";
  let done = 0;
  emit(0);
  loadPromise = Promise.all(
    SAMPLE_NOTES.map(async ([name, midi]) => {
      const res = await fetch(`/samples/piano/${name}.mp3`);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${name}`);
      const data = await res.arrayBuffer();
      const buf = await new Promise<AudioBuffer>((resolve, reject) => audio.decodeAudioData(data, resolve, reject));
      buffers.set(midi, buf);
      done++;
      emit(done / SAMPLE_NOTES.length);
    })
  )
    .then(() => {
      status = "ready";
      emit(1);
      return status;
    })
    .catch((err) => {
      console.warn("sampler: piano samples failed to load, using synthesized tone", err);
      status = "fallback";
      emit(1);
      return status;
    });
  return loadPromise;
}

// Everything currently sounding, so a new prompt can cut the previous one.
const active = new Set<{ stop: (at: number) => void }>();

export function stopAll() {
  if (typeof window === "undefined" || active.size === 0) return;
  const now = ensureContext().currentTime;
  active.forEach((v) => v.stop(now));
  active.clear();
}

function nearestSample(midi: number): number {
  let best = SAMPLE_NOTES[0][1];
  for (const [, m] of SAMPLE_NOTES) if (Math.abs(m - midi) < Math.abs(best - midi)) best = m;
  return best;
}

/** Schedules one note at `when` (AudioContext time) for `dur` seconds. */
export function playNote(midi: number, when: number, dur: number, velocity = 0.7) {
  const audio = ensureContext();
  const out = audio.createGain();
  out.connect(masterOutput(audio));
  const release = 0.35;

  let src: AudioScheduledSourceNode;
  let sustain: number;
  if (status === "ready") {
    const base = nearestSample(midi);
    const s = audio.createBufferSource();
    s.buffer = buffers.get(base)!;
    s.playbackRate.value = Math.pow(2, (midi - base) / 12);
    sustain = velocity;
    out.gain.setValueAtTime(sustain, when);
    src = s;
  } else {
    const o = audio.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(midiToFreq(midi), when);
    out.gain.setValueAtTime(0.0001, when);
    out.gain.exponentialRampToValueAtTime(velocity * 0.35, when + 0.01);
    sustain = velocity * 0.18;
    out.gain.exponentialRampToValueAtTime(sustain, when + 0.3);
    src = o;
  }
  out.gain.setValueAtTime(sustain, when + dur);
  out.gain.exponentialRampToValueAtTime(0.0001, when + dur + release);
  src.connect(out);
  src.start(when);
  src.stop(when + dur + release + 0.05);

  const voice = {
    stop: (at: number) => {
      try {
        out.gain.cancelScheduledValues(at);
        out.gain.setValueAtTime(out.gain.value, at);
        out.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
        src.stop(at + 0.06);
      } catch {
        // already stopped
      }
    },
  };
  active.add(voice);
  src.onended = () => active.delete(voice);
}

export type ChordPlayback = "block" | "arp" | "both";

/** Plays an AudioSpec now. Returns its length in seconds. */
export function playSpec(spec: AudioSpec, chordMode: ChordPlayback = "block"): number {
  if (spec.kind === "none") return 0;
  stopAll();
  const audio = ensureContext();
  const t0 = audio.currentTime + 0.03;

  if (spec.kind === "chord") {
    const vel = Math.min(0.7, 1.6 / spec.midis.length);
    let t = t0;
    if (chordMode === "block" || chordMode === "both") {
      spec.midis.forEach((m) => playNote(m, t, 1.6, vel));
      t += 1.9;
    }
    if (chordMode === "arp" || chordMode === "both") {
      spec.midis.forEach((m, i) => playNote(m, t + i * 0.32, (spec.midis.length - i) * 0.32 + 0.6, vel * 1.1));
      t += spec.midis.length * 0.32 + 1.0;
    }
    return t - t0;
  }

  if (spec.harmonic) {
    playNote(spec.a, t0, 1.8, 0.55);
    playNote(spec.b, t0, 1.8, 0.55);
    return 2.1;
  }
  playNote(spec.a, t0, 0.9, 0.7);
  playNote(spec.b, t0 + 1.0, 1.2, 0.7);
  return 2.4;
}
