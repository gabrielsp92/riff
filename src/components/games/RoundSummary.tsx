"use client";

import { playSpec } from "@/lib/ear/sampler";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import { GAME_META } from "./meta";
import { MonoLabel, PrimaryButton } from "./ui";

export function RoundSummary() {
  const summary = useGamesSessionStore((s) => s.summary);
  const dailyQueue = useGamesSessionStore((s) => s.dailyQueue);
  const continueDaily = useGamesSessionStore((s) => s.continueDaily);
  const startRound = useGamesSessionStore((s) => s.startRound);
  const finishDaily = useGamesSessionStore((s) => s.finishDaily);
  const chordPlayback = useGamesProgressStore((s) => s.progress.settings.chordPlayback);
  if (!summary) return null;

  const pct = Math.round((summary.correct / summary.total) * 100);
  const inDaily = dailyQueue !== null;
  const moreDaily = inDaily && dailyQueue.length > 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="px-[18px] pt-4">
        <MonoLabel>
          {GAME_META[summary.game].title} · LV {summary.level} · ROUND DONE
        </MonoLabel>
      </div>
      <div className="flex items-end gap-3 px-[18px] pb-[14px] pt-[6px]">
        <span className="font-sans text-[120px] font-extrabold leading-[.8] tracking-[-.05em]">{summary.correct}</span>
        <span className="pb-[10px] font-mono-rf text-base font-bold text-neutral-600">
          / {summary.total} · {pct}%
        </span>
      </div>

      <div className="grid grid-cols-2 border-y-2 border-ink">
        <div className="border-r-2 border-ink py-[14px] pl-[18px]">
          <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">XP EARNED</div>
          <div className="mt-1 font-sans text-[22px] font-extrabold">+{summary.xp}</div>
        </div>
        <div className="py-[14px] pl-[18px]">
          <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">RATING</div>
          <div className="mt-1 font-sans text-[22px] font-extrabold">
            {pct >= 90 ? "SHARP" : pct >= 70 ? "SOLID" : pct >= 50 ? "GETTING THERE" : "KEEP AT IT"}
          </div>
        </div>
      </div>

      {(summary.leveledUpTo || summary.goalJustMet) && (
        <div className="border-b-2 border-ink bg-ink px-[18px] py-3 font-sans text-[13px] font-extrabold tracking-[.1em] text-bg">
          {summary.leveledUpTo && <div>LEVEL {summary.leveledUpTo} UNLOCKED</div>}
          {summary.goalJustMet && <div className="text-accent-400">DAILY GOAL MET · STREAK EXTENDED</div>}
        </div>
      )}

      {summary.missed.length > 0 && (
        <div className="px-[18px] py-[14px]">
          <MonoLabel className="mb-2">REVIEW YOUR MISSES</MonoLabel>
          {summary.missed.map((m, i) => {
            const chosen = m.question.choices.find((c) => c.key === m.chosenKey)?.label;
            const audio = m.question.audio;
            return (
              <div key={i} className="flex items-center justify-between gap-3 border-b-2 border-divider py-2">
                <div className="min-w-0">
                  <div className="font-sans text-[13px] font-extrabold">{m.question.reveal.title}</div>
                  <div className="truncate text-[11px] text-neutral-700">
                    {audio.kind === "none" ? m.question.prompt : `You said ${chosen}`}
                  </div>
                </div>
                {audio.kind !== "none" && (
                  <button
                    onClick={() => playSpec(audio, chordPlayback)}
                    className="min-h-[36px] shrink-0 border-2 border-ink px-3 font-sans text-[10px] font-extrabold tracking-[.1em]"
                  >
                    ▶ HEAR
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      <div className="flex-1" />
      {moreDaily ? (
        <PrimaryButton onClick={continueDaily}>NEXT: {GAME_META[dailyQueue[0]].title}</PrimaryButton>
      ) : (
        <div className="grid grid-cols-2 border-t-2 border-ink">
          <button
            onClick={() => {
              useGamesSessionStore.setState({ dailyQueue: null });
              startRound(summary.game);
            }}
            className="min-h-[52px] border-r-2 border-ink py-4 pl-[18px] text-left font-sans text-[13px] font-extrabold tracking-[.12em]"
          >
            PLAY AGAIN
          </button>
          <button
            onClick={finishDaily}
            className="bg-accent py-4 pl-[18px] text-left font-sans text-[13px] font-extrabold tracking-[.12em] text-white"
          >
            {inDaily ? "FINISH DAILY" : "DONE"}
          </button>
        </div>
      )}
    </div>
  );
}
