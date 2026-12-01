"use client";

import { useRef, useState } from "react";
import {
  addDays,
  bestStreak,
  currentStreak,
  DAILY_GOAL_OPTIONS,
  exportProgress,
  GAME_IDS,
  importProgress,
  localDayKey,
  topConfusions,
  totalPracticeMs,
  weakSpots,
} from "@/lib/ear/progress";
import { itemLabel } from "@/lib/ear/labels";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import type { SessionRecord } from "@/lib/ear/progress";
import { GAME_META, SHUFFLE_META } from "./meta";
import { BackButton, MonoLabel } from "./ui";

const WEEKS = 5;
const PREFIX = { chord: "chord:", interval: "interval:", trivia: "trivia:" } as const;

function RecentBars({ sessions: recent }: { sessions: SessionRecord[] }) {
  if (recent.length === 0) return null;
  return (
    <div className="mt-2 flex h-[56px] items-end gap-[3px] border-b-2 border-ink" aria-label="Accuracy of recent rounds">
      {Array.from({ length: 14 - recent.length }, (_, i) => (
        <div key={`empty-${i}`} className="flex-1" />
      ))}
      {recent.map((s) => {
        const pct = s.correct / s.total;
        return (
          <div
            key={s.id}
            title={`${Math.round(pct * 100)}%${s.game === "shuffle" ? "" : ` · LV ${s.level}`}`}
            className={`flex-1 ${pct >= 0.9 ? "bg-accent" : "bg-neutral-500"}`}
            style={{ height: `${Math.max(4, pct * 100)}%` }}
          />
        );
      })}
    </div>
  );
}

function formatDuration(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} MIN`;
  return `${Math.floor(min / 60)} H ${min % 60} MIN`;
}

export function GamesStats() {
  const progress = useGamesProgressStore((s) => s.progress);
  const updateSettings = useGamesProgressStore((s) => s.updateSettings);
  const replaceProgress = useGamesProgressStore((s) => s.replaceProgress);
  const resetProgress = useGamesProgressStore((s) => s.resetProgress);
  const goHome = useGamesSessionStore((s) => s.goHome);
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);

  const today = localDayKey(new Date());
  const totalXp = Object.values(progress.days).reduce((a, d) => a + d.xp, 0);

  // Calendar: WEEKS full weeks ending with the week that contains today (Mon-first).
  const todayDow = (new Date().getDay() + 6) % 7; // 0 = Monday
  const start = addDays(today, -(WEEKS * 7 - 1) + (6 - todayDow));
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i));

  const onExport = () => {
    const blob = new Blob([exportProgress(progress)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `riff-games-progress-${today}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onImport = async (file: File) => {
    const res = importProgress(await file.text());
    if (!res.ok) {
      setMessage(res.error);
      return;
    }
    if (window.confirm("Replace your current games progress with this file?")) {
      replaceProgress(res.progress);
      setMessage("Progress imported.");
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <BackButton onClick={goHome} />
      <div className="px-[18px] pt-[14px]">
        <MonoLabel>YOUR PRACTICE</MonoLabel>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">PROGRESS</h1>
      </div>

      <div className="mt-[14px] grid grid-cols-2 border-y-2 border-ink">
        {[
          ["CURRENT STREAK", `${currentStreak(progress.days, today)} DAYS`],
          ["BEST STREAK", `${bestStreak(progress.days)} DAYS`],
          ["TOTAL XP", String(totalXp)],
          ["TIME PRACTICED", formatDuration(totalPracticeMs(progress.sessions))],
        ].map(([label, value], i) => (
          <div key={label} className={`py-[12px] pl-[18px] ${i % 2 === 0 ? "border-r-2 border-ink" : ""} ${i < 2 ? "border-b-2 border-divider" : ""}`}>
            <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">{label}</div>
            <div className="mt-1 font-sans text-[20px] font-extrabold">{value}</div>
          </div>
        ))}
      </div>

      <div className="border-b-2 border-divider px-[18px] py-[14px]">
        <div className="mb-2 flex justify-between">
          <MonoLabel>LAST {WEEKS} WEEKS</MonoLabel>
          <MonoLabel>■ GOAL MET · ▫ PRACTICED</MonoLabel>
        </div>
        <div className="grid grid-cols-7 border-l-2 border-t-2 border-ink">
          {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
            <div key={i} className="border-b-2 border-r-2 border-ink py-1 pl-1 font-mono-rf text-[9px] text-neutral-600">
              {d}
            </div>
          ))}
          {cells.map((key) => {
            const d = progress.days[key];
            const future = key > today;
            return (
              <div
                key={key}
                title={`${key}${d ? ` · ${d.xp} XP` : ""}`}
                className={`h-[34px] border-b-2 border-r-2 border-ink pl-1 pt-[2px] font-mono-rf text-[9px] ${
                  d?.goalMet ? "bg-accent text-white" : d ? "bg-neutral-300" : future ? "bg-neutral-200 text-neutral-400" : "text-neutral-600"
                } ${key === today ? "outline outline-2 -outline-offset-4 outline-ink" : ""}`}
              >
                {Number(key.slice(8))}
              </div>
            );
          })}
        </div>
      </div>

      {GAME_IDS.map((g) => {
        const recent = progress.sessions.filter((s) => s.game === g).slice(-14);
        const weak = weakSpots(progress.itemStats, PREFIX[g], 3, 4);
        const conf = g === "trivia" ? [] : topConfusions(progress.confusion, PREFIX[g], 3);
        return (
          <div key={g} className="border-b-2 border-divider px-[18px] py-[14px]">
            <div className="flex justify-between">
              <span className="font-sans text-[15px] font-extrabold">{GAME_META[g].title}</span>
              <MonoLabel>
                LV {progress.levels[g].unlocked} UNLOCKED · {recent.length ? `${recent.length} RECENT ROUNDS` : "NO ROUNDS YET"}
              </MonoLabel>
            </div>
            <RecentBars sessions={recent} />
            {weak.length > 0 && (
              <div className="mt-3">
                <MonoLabel className="mb-1">WEAK SPOTS</MonoLabel>
                {weak.map((w) => (
                  <div key={w.itemKey} className="flex justify-between gap-3 py-[3px] text-[12px]">
                    <span className="truncate">{itemLabel(w.itemKey)}</span>
                    <span className="shrink-0 font-mono-rf text-[10px] text-neutral-700">
                      {Math.round(w.accuracy * 100)}% · {w.seen}×
                    </span>
                  </div>
                ))}
              </div>
            )}
            {conf.length > 0 && (
              <div className="mt-2">
                <MonoLabel className="mb-1">MIX-UPS</MonoLabel>
                {conf.map((c) => (
                  <div key={c.actual + c.chosen} className="flex justify-between gap-3 py-[3px] text-[12px]">
                    <span>
                      {itemLabel(c.actual)} heard as {itemLabel(c.chosen)}
                    </span>
                    <span className="font-mono-rf text-[10px] text-neutral-700">{c.count}×</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })}

      {(() => {
        const recent = progress.sessions.filter((s) => s.game === "shuffle").slice(-14);
        return (
          <div className="border-b-2 border-divider px-[18px] py-[14px]">
            <div className="flex justify-between">
              <span className="font-sans text-[15px] font-extrabold">{SHUFFLE_META.title}</span>
              <MonoLabel>{recent.length ? `${recent.length} RECENT ROUNDS` : "NO ROUNDS YET"}</MonoLabel>
            </div>
            <RecentBars sessions={recent} />
            <p className="mt-2 text-[11px] text-neutral-700">Shuffle answers also count in each game above.</p>
          </div>
        );
      })()}

      <div className="border-b-2 border-divider px-[18px] py-[14px]">
        <MonoLabel className="mb-2">DAILY GOAL</MonoLabel>
        <div className="grid grid-cols-3 border-2 border-ink">
          {DAILY_GOAL_OPTIONS.map((g, i) => (
            <button
              key={g}
              onClick={() => updateSettings({ dailyGoalXp: g })}
              className={`min-h-[44px] py-2 pl-3 text-left font-sans text-[13px] font-extrabold ${i > 0 ? "border-l-2 border-ink" : ""} ${
                progress.settings.dailyGoalXp === g ? "bg-accent text-white" : ""
              }`}
            >
              {g} XP
            </button>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-neutral-700">10 XP per right answer, +20 for a round at 90% or better.</p>
      </div>

      <div className="px-[18px] py-[14px]">
        <MonoLabel className="mb-2">BACKUP · PROGRESS LIVES ON THIS DEVICE</MonoLabel>
        <div className="grid grid-cols-3 border-2 border-ink">
          <button onClick={onExport} className="min-h-[44px] py-2 pl-3 text-left font-sans text-[11px] font-extrabold tracking-[.08em]">
            EXPORT
          </button>
          <button onClick={() => fileRef.current?.click()} className="border-l-2 border-ink py-2 pl-3 text-left font-sans text-[11px] font-extrabold tracking-[.08em]">
            IMPORT
          </button>
          <button
            onClick={() => {
              if (window.confirm("Erase all games progress, streaks and stats? This can't be undone.")) resetProgress();
            }}
            className="border-l-2 border-ink py-2 pl-3 text-left font-sans text-[11px] font-extrabold tracking-[.08em] text-accent-700"
          >
            RESET
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void onImport(f);
            e.target.value = "";
          }}
        />
        {message && <p className="mt-2 text-[12px] text-neutral-800">{message}</p>}
      </div>
    </div>
  );
}
