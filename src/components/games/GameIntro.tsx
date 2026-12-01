"use client";

import { ensureContext } from "@/lib/audioContext";
import { loadPiano } from "@/lib/ear/sampler";
import { GAME_IDS, GameId, LEVEL_UP_ACCURACY, LEVEL_UP_WINDOW, MAX_LEVEL, ROUND_LENGTH } from "@/lib/ear/progress";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import { GAME_META, SHUFFLE_META } from "./meta";
import { BackButton, Meter, MonoLabel, PrimaryButton } from "./ui";

const PLAYBACK_LABEL = { block: "BLOCK", arp: "ARPEGGIO", both: "BLOCK + ARPEGGIO" } as const;

export function GameIntro() {
  const game = useGamesSessionStore((s) => s.game);
  return game === "shuffle" ? <ShuffleIntro /> : <LevelIntro game={game} />;
}

function ChordPlaybackToggle() {
  const settings = useGamesProgressStore((s) => s.progress.settings);
  const updateSettings = useGamesProgressStore((s) => s.updateSettings);
  return (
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
  );
}

function ShuffleIntro() {
  const goHome = useGamesSessionStore((s) => s.goHome);
  const startRound = useGamesSessionStore((s) => s.startRound);
  const openIntro = useGamesSessionStore((s) => s.openIntro);
  const levels = useGamesProgressStore((s) => s.progress.levels);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <BackButton onClick={goHome} />
      <div className="px-[18px] pt-[14px]">
        <MonoLabel>ALL GAMES · MIXED</MonoLabel>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">{SHUFFLE_META.title}</h1>
        <p className="mb-[14px] mt-2 max-w-[440px] text-[13px] leading-[1.5] text-neutral-700">
          {SHUFFLE_META.blurb} {ROUND_LENGTH} questions, an even share from each game, in random order. Every answer counts
          toward its own game&apos;s stats and level progress.
        </p>
      </div>

      <div className="border-t-2 border-ink px-[18px] pb-1 pt-[14px]">
        <MonoLabel>IN THE MIX · AT YOUR CHOSEN LEVEL</MonoLabel>
      </div>
      <div className="flex flex-col">
        {GAME_IDS.map((g) => (
          <button
            key={g}
            onClick={() => openIntro(g)}
            className="flex min-h-[52px] items-baseline justify-between gap-3 border-b-2 border-divider px-[18px] py-3 text-left"
          >
            <span className="font-sans text-[15px] font-extrabold">{GAME_META[g].title}</span>
            <span className="shrink-0 font-mono-rf text-[10px] tracking-[.12em] text-neutral-700">
              <b className="text-ink">LV {levels[g].selected}</b> · CHANGE →
            </span>
          </button>
        ))}
      </div>

      <ChordPlaybackToggle />

      <div className="flex-1" />
      <PrimaryButton
        onClick={() => {
          ensureContext();
          void loadPiano();
          startRound("shuffle");
        }}
      >
        START SHUFFLE
      </PrimaryButton>
    </div>
  );
}

function LevelIntro({ game }: { game: GameId }) {
  const goHome = useGamesSessionStore((s) => s.goHome);
  const startRound = useGamesSessionStore((s) => s.startRound);
  const lv = useGamesProgressStore((s) => s.progress.levels[game]);
  const setSelectedLevel = useGamesProgressStore((s) => s.setSelectedLevel);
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

      {game === "chord" && <ChordPlaybackToggle />}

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
