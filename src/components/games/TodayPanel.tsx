"use client";

import { currentStreak, localDayKey } from "@/lib/ear/progress";
import { useGamesProgressStore } from "@/lib/ear/gamesStore";
import { Meter, MonoLabel } from "./ui";
import { useT } from "@/lib/i18n";

/** Today's XP toward the daily goal + current streak. */
export function TodayPanel({ compact = false }: { compact?: boolean }) {
  const t = useT().games;
  const progress = useGamesProgressStore((s) => s.progress);
  const today = localDayKey(new Date());
  const day = progress.days[today];
  const xp = day?.xp ?? 0;
  const goal = progress.settings.dailyGoalXp;
  const streak = currentStreak(progress.days, today);

  return (
    <div className="px-[18px] py-[14px]">
      <div className="flex items-baseline justify-between">
        <MonoLabel>
          {t.today} · {day?.goalMet ? t.goalMet : t.xpToGoal(Math.max(0, goal - xp))}
        </MonoLabel>
        <MonoLabel>
          {xp} / {goal} XP
        </MonoLabel>
      </div>
      <Meter value={xp / goal} className="mt-[10px]" />
      <div className="mt-3 flex items-end gap-3">
        <span className={`font-sans font-extrabold leading-[.8] tracking-[-.05em] ${compact ? "text-[56px]" : "text-[84px]"}`}>
          {streak}
        </span>
        <span className="pb-[6px] font-mono-rf text-[11px] font-bold tracking-[.12em] text-neutral-600">
          {t.dayStreak}
          {streak > 0 && !day?.goalMet ? ` · ${t.playTodayToKeep}` : ""}
        </span>
      </div>
    </div>
  );
}
