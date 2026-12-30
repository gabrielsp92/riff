"use client";

import { useState } from "react";
import { MENU_TOOLS, ToolId } from "@/lib/tools";
import { useT } from "@/lib/i18n";

export function MobileMenu({ tool, setTool }: { tool: ToolId; setTool: (t: ToolId) => void }) {
  const [aboutOpen, setAboutOpen] = useState(false);
  const s = useT().shell;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="px-[18px] pb-[14px] pt-4">
        <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-700">{s.moreTools}</div>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">{s.menu}</h1>
      </div>
      <div className="flex flex-col border-t-2 border-ink">
        {MENU_TOOLS.map((id) => {
          const t = s.tools[id];
          return (
            <button
              key={id}
              onClick={() => setTool(id)}
              className={`min-h-[64px] border-b-2 border-divider px-[18px] py-3 text-left ${tool === id ? "bg-accent text-white" : ""}`}
            >
              <span className="block font-sans text-[17px] font-extrabold">{t.desktop}</span>
              <span className={`mt-[2px] block text-[12px] ${tool === id ? "text-white" : "text-neutral-700"}`}>{t.description}</span>
            </button>
          );
        })}
        <button
          onClick={() => setAboutOpen((o) => !o)}
          className="min-h-[52px] border-b-2 border-ink px-[18px] py-3 text-left font-sans text-[13px] font-extrabold tracking-[.08em]"
        >
          {s.aboutCredits} {aboutOpen ? "−" : "+"}
        </button>
        {aboutOpen && <Credits />}
      </div>
    </div>
  );
}

export function Credits() {
  const s = useT().shell;
  return (
    <div className="px-[18px] py-[14px] text-[12px] leading-[1.6] text-neutral-800">
      <p>{s.creditsPrivacy}</p>
      <p className="mt-2">
        {s.creditsPianoPrefix} <b>Salamander Grand Piano</b> {s.creditsPianoBy}{" "}
        <a className="underline" href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noreferrer">
          CC BY 3.0
        </a>
        {s.creditsPianoSuffix}
      </p>
    </div>
  );
}
