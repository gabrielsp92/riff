"use client";

import { ToolId, TOOL_IDS } from "@/lib/tools";
import { useT } from "@/lib/i18n";
import { selectActiveSetlist, useSetlistStore, useTransportStore, useTunerStore } from "@/lib/store";
import { formatSemitoneShift } from "@/lib/music";
import { TunerDesktop } from "../tuner/TunerDesktop";
import { MetronomeDesktop } from "../metronome/MetronomeDesktop";
import { SheetsDesktop } from "../sheets/SheetsDesktop";
import { GamesDesktop } from "../games/GamesDesktop";
import { SetlistDesktop } from "../setlist/SetlistDesktop";
import { ConceptsDesktop } from "../concepts/ConceptsDesktop";
import { Placeholder } from "./Placeholder";

export function DesktopShell({
  tool,
  setTool,
}: {
  tool: ToolId;
  setTool: (t: ToolId) => void;
}) {
  const t = useT();
  const s = t.shell;
  const activeLabel = s.tools[tool].desktop;
  const bpm = useTransportStore((s) => s.bpm);
  const tuning = useTunerStore((s) => s.tuning);
  const activeSetlist = useSetlistStore(selectActiveSetlist);
  const shiftLabel = formatSemitoneShift(useTunerStore((s) => s.semitoneShift));

  const sessionLabel = s.session(
    tool === "tuner"
      ? `${t.tuner.tunings[tuning]}${shiftLabel ? ` ${shiftLabel}` : ""}`
      : tool === "metronome"
      ? `${bpm} BPM`
      : tool === "games"
      ? s.sessionEarTraining
      : tool === "concepts"
      ? s.sessionTheory
      : tool === "setlist"
      ? activeSetlist
        ? activeSetlist.name.toUpperCase()
        : s.sessionNoActiveSet
      : "RIFF"
  );

  return (
    <div className="flex h-dvh w-full flex-col bg-bg">
      <header className="flex h-[60px] items-center justify-between border-b-2 border-ink px-5">
        <div className="flex items-baseline gap-4">
          <span className="font-sans text-[26px] font-black leading-none tracking-[-.03em]">RIFF</span>
          <span className="font-mono-rf text-[10px] tracking-[.16em] text-neutral-700">
            {s.practiceDesk} · {activeLabel}
          </span>
        </div>
        <div className="flex gap-[2px]">
          <span className="bg-ink px-3 py-[9px] font-sans text-[10px] font-extrabold tracking-[.1em] text-bg">
            {sessionLabel}
          </span>
          <span className="border-2 border-ink px-3 py-[9px] font-sans text-[10px] font-extrabold tracking-[.1em]">
            {s.installApp}
          </span>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[196px_1fr_400px]">
        <div className="flex min-h-0 flex-col border-r-2 border-ink">
          {TOOL_IDS.map((id, i) => (
            <button
              key={id}
              onClick={() => setTool(id)}
              className={`py-[14px] pl-4 pr-2 text-left font-sans text-[13px] font-extrabold ${
                tool === id
                  ? "border-b-2 border-ink bg-accent text-white"
                  : `border-b-2 ${i === TOOL_IDS.length - 1 ? "border-ink" : "border-divider"}`
              }`}
            >
              {s.tools[id].desktop}
            </button>
          ))}
          <p className="p-4 text-[11px] leading-[1.5] text-neutral-700">
            {tool === "metronome" ? (
              <>
                {s.hintMetronome[0]}
                <b>[</b>
                {s.hintMetronome[1]}
                <b>]</b>
                {s.hintMetronome[2]}
              </>
            ) : (
              <>
                {s.hintGeneral[0]}
                <b>1</b>–<b>8</b>
                {s.hintGeneral[1]}
                <b>{s.hintSpace}</b>
                {s.hintGeneral[2]}
              </>
            )}
          </p>
        </div>

        {tool === "tuner" && <TunerDesktop />}
        {tool === "metronome" && <MetronomeDesktop />}
        {tool === "sheets" && <SheetsDesktop />}
        {tool === "games" && <GamesDesktop />}
        {tool === "setlist" && <SetlistDesktop />}
        {tool === "concepts" && <ConceptsDesktop />}
        {(tool === "loop" || tool === "beats") && (
          <>
            <Placeholder label={activeLabel} />
            <div className="border-l-2 border-ink" />
          </>
        )}
      </div>
    </div>
  );
}
