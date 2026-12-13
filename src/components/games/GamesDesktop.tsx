"use client";

import { ROUND_LENGTH } from "@/lib/ear/progress";
import { useGamesSessionStore } from "@/lib/ear/gamesStore";
import { GamesView } from "./GamesView";
import { TodayPanel } from "./TodayPanel";
import { MonoLabel } from "./ui";
import { useT } from "@/lib/i18n";

// Desktop: game in the main column, TODAY + round stats + keys in the
// 400px right panel (DesktopShell's [196px_1fr_400px] grid).
export function GamesDesktop() {
  const t = useT().games;
  const round = useGamesSessionStore((s) => s.round);
  const screen = useGamesSessionStore((s) => s.screen);
  const right = round ? round.answered.filter((a) => a.correct).length : 0;

  return (
    <>
      <div className="flex min-h-0 flex-col">
        <GamesView showToday={false} />
      </div>
      <div className="flex min-h-0 flex-col overflow-y-auto border-l-2 border-ink">
        <div className="border-b-2 border-ink px-[18px] py-3 font-mono-rf text-[10px] tracking-[.14em]">{t.practiceLog}</div>
        <div className="border-b-2 border-divider">
          <TodayPanel compact />
        </div>
        {screen === "round" && round && (
          <div className="border-b-2 border-divider px-[18px] py-[14px]">
            <MonoLabel>{t.thisRound}</MonoLabel>
            <div className="mt-1 font-sans text-[34px] font-extrabold leading-none tracking-[-.03em]">
              {right} / {round.answered.length}
            </div>
            <div className="mt-1 font-mono-rf text-[10px] text-neutral-700">
              {t.toGoReplays(ROUND_LENGTH - round.answered.length, round.replays)}
            </div>
          </div>
        )}
        <div className="px-[18px] py-[14px] text-[11px] leading-[1.6] text-neutral-700">
          {screen === "round" ? (
            <>
              <b>1</b>–<b>9</b> {t.roundKeys[0]}
              <b>R</b>
              {t.roundKeys[1]}
              <b>{t.keySpace}</b>
              {t.roundKeys[2]}
              <b>{t.keyEnter}</b>
              {t.roundKeys[3]}
            </>
          ) : (
            <>{t.idleHint}</>
          )}
        </div>
      </div>
    </>
  );
}
