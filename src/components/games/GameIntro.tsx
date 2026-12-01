"use client";

import { ensureContext } from "@/lib/audioContext";
import { loadPiano } from "@/lib/ear/sampler";
import { LEVEL_UP_ACCURACY, LEVEL_UP_WINDOW, MAX_LEVEL } from "@/lib/ear/progress";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import { GAME_META } from "./meta";
import { BackButton, Meter, MonoLabel, PrimaryButton } from "./ui";

const PLAYBACK_LABEL = { block: "BLOCK", arp: "ARPEGGIO", both: "BLOCK + ARPEGGIO" } as const;

export function GameIntro() {
  const game = useGamesSessionStore((s) => s.game);
  const goHome = useGamesSessionStore((s) => s.goHome);
  const startRound = useGamesSessionStore((s) => s.startRound);
  const lv = useGamesProgressStore((s) => s.progress.levels[game]);
  const settings = useGamesProgressStore((s) => s.progress.settings);
  const setSelectedLevel = useGamesProgressStore((s) => s.setSelectedLevel);
  const updateSettings = useGamesProgressStore((s) => s.updateSettings);
  const meta = GAME_META[game];

  const recentCorrect = lv.recent.filter(Boolean).length;
  const atMax = lv.unlocked >= MAX_LEVEL[game];

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <BackButton onClick={goHome} />
      <div className="px-[18px] pt-[14px]">
        <MonoLabel>CHOOSE A LEVEL</MonoLabel>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">{meta.title}</h1>
        <p className="mb-[14px] mt-2 text-[13px] leading-[1.5] text-neutral-700">{meta.blurb} 10 questions per round.</p>
      </div>

      <div className="flex flex-col border-t-2 border-ink">
        {meta.levels.map((desc, i) => {
          const level = i + 1;
          const locked = level > lv.unlocked;
          const selected = level === lv.selected;
          return (
            <button
              key={level}
              disabled={locked}
              onClick={() => setSelectedLevel(game, level)}
              className={`flex min-h-[52px] items-baseline gap-3 border-b-2 border-divider px-[18px] py-3 text-left ${
                selected ? "bg-accent text-white" : locked ? "text-neutral-500" : ""
              }`}
            >
              <span className="w-[56px] shrink-0 font-sans text-[13px] font-extrabold">LV {level}</span>
              <span className="text-[13px] leading-[1.4]">
                {desc}
                {locked && (
                  <span className="block font-mono-rf text-[9px] tracking-[.1em]">
                    LOCKED · {Math.round(LEVEL_UP_ACCURACY * 100)}% OVER {LEVEL_UP_WINDOW} ANSWERS AT LV {level - 1}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {!atMax && (
        <div className="border-b-2 border-divider px-[18px] py-[14px]">
          <div className="mb-[10px] flex justify-between">
            <MonoLabel>NEXT LEVEL · PLAY LV {lv.unlocked}</MonoLabel>
            <MonoLabel>
              {recentCorrect}/{LEVEL_UP_WINDOW} RIGHT · NEED {Math.ceil(LEVEL_UP_ACCURACY * LEVEL_UP_WINDOW)}
            </MonoLabel>
          </div>
          <Meter value={recentCorrect / (LEVEL_UP_ACCURACY * LEVEL_UP_WINDOW)} />
        </div>
      )}

      {game === "chord" && (
        <button
          onClick={() =>
            updateSettings({
              chordPlayback: settings.chordPlayback === "both" ? "block" : settings.chordPlayback === "block" ? "arp" : "both",
            })
          }
          className="border-b-2 border-divider px-[18px] py-[14px] text-left"
        >
          <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">CHORD PLAYBACK · TAP TO CHANGE</div>
          <div className="mt-1 font-sans text-[17px] font-extrabold">{PLAYBACK_LABEL[settings.chordPlayback]}</div>
        </button>
      )}

      <div className="flex-1" />
      <PrimaryButton
        onClick={() => {
          ensureContext();
          void loadPiano();
          startRound(game, lv.selected);
        }}
      >
        START LEVEL {lv.selected}
      </PrimaryButton>
    </div>
  );
}
