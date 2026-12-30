"use client";

import { ensureContext } from "@/lib/audioContext";
import { loadPiano } from "@/lib/ear/sampler";
import { GAME_IDS, MAX_LEVEL, localDayKey } from "@/lib/ear/progress";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import { gameMeta } from "./meta";
import { useT } from "@/lib/i18n";
import { GAMES_STORAGE_UNAVAILABLE } from "@/lib/ear/gamesPersistence";
import { TodayPanel } from "./TodayPanel";
import { MonoLabel, PrimaryButton } from "./ui";

export function GamesHome({ showToday = true }: { showToday?: boolean }) {
  const T = useT();
  const t = T.games;
  const progress = useGamesProgressStore((s) => s.progress);
  const persistenceError = useGamesProgressStore((s) => s.persistenceError);
  const openIntro = useGamesSessionStore((s) => s.openIntro);
  const openStats = useGamesSessionStore((s) => s.openStats);
  const startDaily = useGamesSessionStore((s) => s.startDaily);
  const goalMet = progress.days[localDayKey(new Date())]?.goalMet ?? false;

  const lastAccuracy = (game: string) => {
    const s = [...progress.sessions].reverse().find((x) => x.game === game);
    return s ? t.lastAccuracy(Math.round((s.correct / s.total) * 100)) : t.notPlayedYet;
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {persistenceError && (
        <div className="border-b-2 border-ink bg-accent-100 px-[18px] py-2 font-mono-rf text-[10px] tracking-[.1em] text-accent-700">
          {(persistenceError === GAMES_STORAGE_UNAVAILABLE ? t.storageUnavailable : persistenceError).toUpperCase()}
        </div>
      )}
      {showToday && (
        <div className="border-b-2 border-ink">
          <TodayPanel />
        </div>
      )}

      <div className="px-[18px] pt-[14px]">
        <MonoLabel>{t.earTrainingTheory}</MonoLabel>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">{t.dailyPractice}</h1>
        <p className="mb-[14px] mt-2 max-w-[440px] text-[13px] leading-[1.5] text-neutral-700">
          {t.dailyBlurb}
        </p>
      </div>

      <div className="flex flex-col border-t-2 border-ink">
        {GAME_IDS.map((g) => {
          const lv = progress.levels[g];
          return (
            <button
              key={g}
              onClick={() => openIntro(g)}
              className="flex min-h-[64px] items-center justify-between border-b-2 border-divider px-[18px] py-3 text-left"
            >
              <span>
                <span className="block font-sans text-[17px] font-extrabold">{gameMeta(T, g).title}</span>
                <span className="mt-[2px] block text-[12px] text-neutral-700">{gameMeta(T, g).blurb}</span>
              </span>
              <span className="ml-3 shrink-0 text-right font-mono-rf text-[10px] tracking-[.12em] text-neutral-700">
                <span className="block font-bold text-ink">
                  {t.lv(`${lv.selected}/${MAX_LEVEL[g]}`)}
                </span>
                <span className="block">{lastAccuracy(g)}</span>
              </span>
            </button>
          );
        })}
        <button
          onClick={() => openIntro("shuffle")}
          className="flex min-h-[64px] items-center justify-between border-b-2 border-ink px-[18px] py-3 text-left"
        >
          <span>
            <span className="block font-sans text-[17px] font-extrabold">
              {t.shuffle.title}
            </span>
            <span className="mt-[2px] block text-[12px] text-neutral-700">{t.shuffle.blurb}</span>
          </span>
          <span className="ml-3 shrink-0 text-right font-mono-rf text-[10px] tracking-[.12em] text-neutral-700">
            <span className="block font-bold text-ink">{t.allGames}</span>
            <span className="block">{lastAccuracy("shuffle")}</span>
          </span>
        </button>
        <button
          onClick={openStats}
          className="flex min-h-[52px] items-center justify-between border-b-2 border-ink px-[18px] py-3 text-left font-sans text-[13px] font-extrabold tracking-[.08em]"
        >
          <span>{t.progressStats}</span>
          <span className="font-mono-rf text-[10px] text-neutral-700">{t.rounds(progress.sessions.length)}</span>
        </button>
      </div>

      <div className="flex-1" />
      <PrimaryButton
        onClick={() => {
          ensureContext();
          void loadPiano();
          startDaily();
        }}
      >
        {goalMet ? t.practiceAgain : t.startDaily}
      </PrimaryButton>
    </div>
  );
}
