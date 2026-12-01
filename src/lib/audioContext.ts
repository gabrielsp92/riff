// One shared AudioContext for tones that aren't the metronome's own clock
// (tuner reference tones, the Games piano). Created lazily on first use so
// it's always born inside a user gesture (required on iOS Safari).
let ctx: AudioContext | null = null;

export function ensureContext(): AudioContext {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
