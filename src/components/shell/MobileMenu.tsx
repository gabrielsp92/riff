"use client";

import { useState } from "react";
import { getTool, MENU_TOOLS, ToolId } from "@/lib/tools";

const DESCRIPTIONS: Partial<Record<ToolId, string>> = {
  sheets: "Chord sheets with tab and piano voicings.",
  setlist: "Your set lists: each song's tempo and chords, feeding the Tempo page.",
  concepts: "Music theory explained: modes, harmony and more.",
  loop: "Layer loops over a click. Not built yet.",
  beats: "Step-sequence drum patterns. Not built yet.",
};

export function MobileMenu({ tool, setTool }: { tool: ToolId; setTool: (t: ToolId) => void }) {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="px-[18px] pb-[14px] pt-4">
        <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-700">MORE TOOLS</div>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">MENU</h1>
      </div>
      <div className="flex flex-col border-t-2 border-ink">
        {MENU_TOOLS.map((id) => {
          const t = getTool(id);
          return (
            <button
              key={id}
              onClick={() => setTool(id)}
              className={`min-h-[64px] border-b-2 border-divider px-[18px] py-3 text-left ${tool === id ? "bg-accent text-white" : ""}`}
            >
              <span className="block font-sans text-[17px] font-extrabold">{t.desktopLabel}</span>
              <span className={`mt-[2px] block text-[12px] ${tool === id ? "text-white" : "text-neutral-700"}`}>{DESCRIPTIONS[id]}</span>
            </button>
          );
        })}
        <button
          onClick={() => setAboutOpen((o) => !o)}
          className="min-h-[52px] border-b-2 border-ink px-[18px] py-3 text-left font-sans text-[13px] font-extrabold tracking-[.08em]"
        >
          ABOUT &amp; CREDITS {aboutOpen ? "−" : "+"}
        </button>
        {aboutOpen && <Credits />}
      </div>
    </div>
  );
}

export function Credits() {
  return (
    <div className="px-[18px] py-[14px] text-[12px] leading-[1.6] text-neutral-800">
      <p>RIFF is a practice app that runs entirely on your device. Nothing you do is uploaded.</p>
      <p className="mt-2">
        Piano sound: <b>Salamander Grand Piano</b> by Alexander Holm, licensed{" "}
        <a className="underline" href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
          CC BY 3.0
        </a>
        . Samples are from the Tone.js audio repository, unmodified.
      </p>
    </div>
  );
}
