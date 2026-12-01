// Helpers for remembering microphone access across app launches.
//
// The browser owns the real permission; we just (a) ask it via the
// Permissions API when available, and (b) keep a localStorage flag as a
// fallback for browsers that don't expose mic state there (older iOS
// Safari), so after the first successful grant the Tuner shows a plain
// "START TUNER" button instead of the "ENABLE MICROPHONE" explainer. The
// tuner never switches the mic on by itself: the user always taps to start.

export type MicPermissionState = "granted" | "denied" | "prompt" | "unknown";

export const MIC_GRANTED_KEY = "riff:micGranted";

/** Returns the PermissionStatus for the mic, or null if the API isn't usable. */
export async function getMicPermissionStatus(): Promise<PermissionStatus | null> {
  try {
    if (typeof navigator === "undefined" || !navigator.permissions?.query) return null;
    return await navigator.permissions.query({ name: "microphone" as PermissionName });
  } catch {
    return null;
  }
}

export async function queryMicPermission(): Promise<MicPermissionState> {
  const status = await getMicPermissionStatus();
  if (!status) return "unknown";
  const s = status.state;
  return s === "granted" || s === "denied" || s === "prompt" ? s : "unknown";
}

export function getMicGrantedFlag(): boolean {
  try {
    return localStorage.getItem(MIC_GRANTED_KEY) === "1";
  } catch {
    return false;
  }
}

export function setMicGrantedFlag(): void {
  try {
    localStorage.setItem(MIC_GRANTED_KEY, "1");
  } catch {
    // storage unavailable (private mode etc.) — nothing to remember
  }
}

export function clearMicGrantedFlag(): void {
  try {
    localStorage.removeItem(MIC_GRANTED_KEY);
  } catch {
    // ignore
  }
}

export type MicGateMode = "ready" | "denied" | "gate";

/**
 * Decide which start screen the Tuner shows on mount (it never auto-starts):
 * - "ready": access was granted before — show a "START TUNER" button
 * - "denied": show the blocked state
 * - "gate": first time — explain the mic use and show "ENABLE MICROPHONE"
 */
export function decideMicGate(state: MicPermissionState, flag: boolean): MicGateMode {
  if (state === "granted") return "ready";
  if (state === "denied") return "denied";
  return flag ? "ready" : "gate";
}
