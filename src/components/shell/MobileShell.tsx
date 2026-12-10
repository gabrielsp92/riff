"use client";

import { MENU_TOOLS, MOBILE_TABS, ToolId } from "@/lib/tools";
import { useT } from "@/lib/i18n";
import { useToolStore } from "@/lib/store";
import { TunerMobile } from "../tuner/TunerMobile";
import { MetronomeMobile } from "../metronome/MetronomeMobile";
import { SheetsMobile } from "../sheets/SheetsMobile";
import { GamesMobile } from "../games/GamesMobile";
import { SetlistMobile } from "../setlist/SetlistMobile";
import { ConceptsMobile } from "../concepts/ConceptsMobile";
import { MobileMenu } from "./MobileMenu";
import { Placeholder } from "./Placeholder";

export function MobileShell({
  tool,
  setTool,
}: {
  tool: ToolId;
  setTool: (t: ToolId) => void;
}) {
  const menuOpen = useToolStore((s) => s.mobileMenuOpen);
  const openMenu = useToolStore((s) => s.openMenu);
  const s = useT().shell;
  const active = s.tools[tool];
  const inMenuTool = MENU_TOOLS.includes(tool);
  const activeTab = menuOpen || inMenuTool ? "menu" : tool;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col bg-bg pb-[calc(46px+env(safe-area-inset-bottom))]">
      <header className="flex items-center justify-between border-b-2 border-ink px-[18px] py-4">
        <span className="font-sans text-[22px] font-black leading-none tracking-[-.03em]">RIFF</span>
        <span
          className={`font-mono-rf px-2 py-[5px] text-[10px] tracking-[.14em] ${
            tool === "loop" && !menuOpen ? "bg-accent text-white" : "bg-ink text-bg"
          }`}
        >
          {menuOpen ? s.menu : active.chip}
        </span>
      </header>

      <main className="flex min-h-0 flex-1 flex-col">
        {menuOpen ? (
          <MobileMenu tool={tool} setTool={setTool} />
        ) : (
          <>
            {tool === "tuner" && <TunerMobile />}
            {tool === "metronome" && <MetronomeMobile />}
            {tool === "games" && <GamesMobile />}
            {tool === "sheets" && <SheetsMobile />}
            {tool === "setlist" && <SetlistMobile />}
            {tool === "concepts" && <ConceptsMobile />}
            {(tool === "loop" || tool === "beats") && <Placeholder label={active.desktop} />}
          </>
        )}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 mx-auto grid w-full max-w-[560px] grid-cols-4 border-t-2 border-ink bg-bg pb-[env(safe-area-inset-bottom)]">
        {MOBILE_TABS.map((id, i) => (
          <button
            key={id}
            onClick={() => (id === "menu" ? openMenu() : setTool(id))}
            className={`min-h-[44px] py-3 pl-2 text-left font-sans text-[10px] font-extrabold tracking-[.1em] ${
              i > 0 ? "border-l-2 border-ink" : ""
            } ${activeTab === id ? "bg-accent text-white" : ""}`}
          >
            {id === "menu" ? s.menu : s.tools[id].mobile}
          </button>
        ))}
      </nav>
    </div>
  );
}
