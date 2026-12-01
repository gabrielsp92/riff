// One shared AudioContext for tones that aren't the metronome's own clock
// (tuner reference tones, the Games piano). Created lazily on first use so
// it's always born inside a user gesture (required on iOS Safari).
let ctx: AudioContext | null = null;

// Overall loudness boost applied to everything the app plays (~+10 dB).
// A limiter right after it catches the peaks so the boost doesn't clip.
const MASTER_BOOST = 3.2;

const masters = new WeakMap<BaseAudioContext, AudioNode>();

/**
 * The node every sound should connect to instead of `ctx.destination`:
 * a gain boost followed by a fast limiter, created once per context.
 */
export function masterOutput(audio: BaseAudioContext): AudioNode {
  let node = masters.get(audio);
  if (!node) {
    const boost = audio.createGain();
    boost.gain.value = MASTER_BOOST;
    const limiter = audio.createDynamicsCompressor();
    limiter.threshold.value = -3;
    limiter.knee.value = 2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.12;
    boost.connect(limiter);
    limiter.connect(audio.destination);
    masters.set(audio, boost);
    node = boost;
  }
  return node;
}

/**
 * iOS Safari plays Web Audio through the quieter "ambient" session by
 * default (also muted by the silent switch). Ask for "playback" so sound
 * goes through the media channel at full volume. No-op where unsupported.
 */
export function preferPlaybackSession() {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session && session.type !== "playback") {
    try {
      session.type = "playback";
    } catch {
      // not supported
    }
  }
}

export function ensureContext(): AudioContext {
  if (!ctx) {
    preferPlaybackSession();
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
