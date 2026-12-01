"use client";

import { Permission } from "@/lib/store";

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
  const denied = permission === "denied";
  const requesting = permission === "requesting";
  return (
    <div className="m-4 flex flex-1 flex-col items-center justify-center gap-4 border-2 border-divider p-8 text-center">
      <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">
        {denied ? "MICROPHONE BLOCKED" : remembered ? "TUNER OFF" : "MICROPHONE ACCESS REQUIRED"}
      </div>
      {denied ? (
        <p className="max-w-[280px] text-sm text-neutral-700">
          Enable microphone access for this site in your browser settings, then reload.
        </p>
      ) : (
        <>
          <p className="max-w-[280px] text-sm text-neutral-700">
            {remembered
              ? "Start the tuner to listen through your mic. Nothing is recorded or leaves your device."
              : "RIFF listens through your mic to detect pitch. Nothing is recorded or leaves your device."}
          </p>
          <button
            onClick={onRequest}
            disabled={requesting}
            className="bg-accent px-4 py-3 font-sans text-xs font-extrabold tracking-[.1em] text-white hover:bg-accent-600 active:bg-accent-700 disabled:opacity-60"
          >
            {requesting ? (remembered ? "STARTING…" : "REQUESTING…") : remembered ? "START TUNER" : "ENABLE MICROPHONE"}
          </button>
        </>
      )}
    </div>
  );
}
