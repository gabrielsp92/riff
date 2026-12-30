"use client";

import { Permission } from "@/lib/store";
import { useT } from "@/lib/i18n";

// The Tuner's start screen. The mic never switches on by itself: first-time
// users get the explainer + "ENABLE MICROPHONE"; once access is remembered
// (`remembered`) it's a plain "START TUNER" button.
export function MicGate({
  permission,
  remembered,
  onRequest,
}: {
  permission: Permission;
  remembered: boolean;
  onRequest: () => void;
}) {
  const t = useT().tuner;
  const denied = permission === "denied";
  const requesting = permission === "requesting";
  return (
    <div className="m-4 flex flex-1 flex-col items-center justify-center gap-4 border-2 border-divider p-8 text-center">
      <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">
        {denied ? t.micBlocked : remembered ? t.tunerOff : t.micRequired}
      </div>
      {denied ? (
        <p className="max-w-[280px] text-sm text-neutral-700">
          {t.micBlockedBody}
        </p>
      ) : (
        <>
          <p className="max-w-[280px] text-sm text-neutral-700">
            {remembered ? t.micRememberedBody : t.micFirstBody}
          </p>
          <button
            onClick={onRequest}
            disabled={requesting}
            className="bg-accent px-4 py-3 font-sans text-xs font-extrabold tracking-[.1em] text-white hover:bg-accent-600 active:bg-accent-700 disabled:opacity-60"
          >
            {requesting ? (remembered ? t.starting : t.requesting) : remembered ? t.startTuner : t.enableMic}
          </button>
        </>
      )}
    </div>
  );
}
