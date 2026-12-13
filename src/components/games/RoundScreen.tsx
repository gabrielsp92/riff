"use client";

import { useCallback, useEffect, useRef } from "react";
import { playSpec, stopAll } from "@/lib/ear/sampler";
import { ROUND_LENGTH } from "@/lib/ear/progress";
import { useGamesProgressStore, useGamesSessionStore } from "@/lib/ear/gamesStore";
import type { AudioSpec } from "@/lib/ear/games/types";
import { PianoStrip } from "../shared/PianoStrip";
import { gameMeta } from "./meta";
import { useT } from "@/lib/i18n";
import { usePiano } from "./usePiano";
import { MonoLabel, PrimaryButton } from "./ui";

export function RoundScreen() {
  const T = useT();
  const t = T.games;
  const round = useGamesSessionStore((s) => s.round)!;
  const dailyQueue = useGamesSessionStore((s) => s.dailyQueue);
  const answer = useGamesSessionStore((s) => s.answer);
  const next = useGamesSessionStore((s) => s.next);
  const countReplay = useGamesSessionStore((s) => s.countReplay);
  const quitRound = useGamesSessionStore((s) => s.quitRound);
  const chordPlayback = useGamesProgressStore((s) => s.progress.settings.chordPlayback);
  const { status, progress } = usePiano();

  const q = round.current;
  const hasAudio = q.audio.kind !== "none";
  const audioReady = status === "ready" || status === "fallback";
  const last = round.answered[round.answered.length - 1];
  const answered = round.phase === "answered" ? last : null;

  const play = useCallback(
    (spec: AudioSpec, mode = chordPlayback) => {
      if (audioReady) playSpec(spec, mode);
    },
    [audioReady, chordPlayback]
  );

  // Auto-play each new question once the piano is ready.
  const playedFor = useRef<string | null>(null);
  useEffect(() => {
    const id = `${round.startedAt}-${round.index}`;
    if (!hasAudio || !audioReady || playedFor.current === id) return;
    playedFor.current = id;
    play(q.audio);
  }, [round.startedAt, round.index, hasAudio, audioReady, play, q.audio]);

  useEffect(() => () => stopAll(), []);

  const replay = useCallback(() => {
    if (!hasAudio) return;
    countReplay();
    play(q.audio);
  }, [hasAudio, countReplay, play, q.audio]);

  // Keyboard: 1–9 answer, R / Space replay, Enter next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      const digit = /^Digit([1-9])$/.exec(e.code);
      if (digit && round.phase === "asking") {
        const choice = q.choices[Number(digit[1]) - 1];
        if (choice) answer(choice.key);
      } else if (e.code === "Space" || e.key === "r" || e.key === "R") {
        e.preventDefault();
        replay();
      } else if (e.key === "Enter" && round.phase === "answered") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [round.phase, q.choices, answer, replay, next]);

  const isLast = round.answered.length >= ROUND_LENGTH && round.phase === "answered";
  const chosenAudio = answered && !answered.correct ? q.choiceAudio?.[answered.chosenKey] : undefined;
  const chosenLabel = answered ? q.choices.find((c) => c.key === answered.chosenKey)?.label : undefined;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex items-baseline justify-between px-[18px] pt-4">
        <MonoLabel>
          {round.kind === "shuffle" && `${t.shuffle.title} · `}
          {gameMeta(T, round.game).title} · {t.lv(round.level)}
          {dailyQueue ? ` · ${t.daily(3 - dailyQueue.length)}` : ""}
        </MonoLabel>
        <button onClick={quitRound} className="min-h-[32px] font-mono-rf text-[10px] font-bold tracking-[.14em] text-neutral-700">
          {t.quit}
        </button>
      </div>

      <div className="mt-2 grid grid-cols-10 border-y-2 border-ink">
        {Array.from({ length: ROUND_LENGTH }, (_, i) => {
          const a = round.answered[i];
          const current = i === round.index && round.phase === "asking";
          return (
            <div
              key={i}
              className={`h-[22px] pl-1 pt-[2px] font-sans text-[9px] font-extrabold ${i < ROUND_LENGTH - 1 ? "border-r-2 border-ink" : ""} ${
                a ? (a.correct ? "bg-accent text-white" : "bg-ink text-bg") : current ? "bg-neutral-300" : "text-neutral-500"
              }`}
            >
              {i + 1}
            </div>
          );
        })}
      </div>

      <div className="px-[18px] pb-[14px] pt-[14px]">
        <MonoLabel>
          {t.questionOf(round.index + 1, ROUND_LENGTH)}
        </MonoLabel>
        <p className={`mt-2 font-sans font-extrabold leading-[1.15] tracking-[-.01em] ${hasAudio ? "text-[22px]" : "text-[20px]"}`}>{q.prompt}</p>
      </div>

      {hasAudio && (
        <div className="grid grid-cols-2 border-y-2 border-ink">
          <button
            onClick={replay}
            disabled={!audioReady}
            className="min-h-[64px] border-r-2 border-ink py-[14px] pl-[18px] text-left disabled:text-neutral-500"
          >
            <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">
              {audioReady ? (status === "fallback" ? t.basicSound : t.piano) : t.loading(Math.round(progress * 100))}
            </div>
            <div className="mt-1 font-sans text-[17px] font-extrabold">{t.replay}</div>
          </button>
          {q.audio.kind === "chord" ? (
            <button onClick={() => play(q.audio, "arp")} disabled={!audioReady} className="py-[14px] pl-[18px] text-left">
              <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">{t.oneNoteAtATime}</div>
              <div className="mt-1 font-sans text-[17px] font-extrabold">{t.arpeggiate}</div>
            </button>
          ) : q.context ? (
            <button onClick={() => play(q.context!, "block")} disabled={!audioReady} className="py-[14px] pl-[18px] text-left">
              <div className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">{t.hearKeysChord}</div>
              <div className="mt-1 font-sans text-[17px] font-extrabold">{t.playKey}</div>
            </button>
          ) : (
            <div />
          )}
        </div>
      )}

      <div className={`grid ${q.choices.length > 4 ? "grid-cols-2" : q.audio.kind === "none" ? "grid-cols-1" : "grid-cols-2"} border-b-2 border-ink`}>
        {q.choices.map((c, i) => {
          const isAnswer = c.key === q.answerKey;
          const isChosen = answered?.chosenKey === c.key;
          let cls = "";
          if (answered) {
            if (isAnswer) cls = "bg-accent text-white";
            else if (isChosen) cls = "bg-ink text-bg";
            else cls = "text-neutral-500";
          }
          return (
            <button
              key={c.key}
              onClick={() => answer(c.key)}
              disabled={!!answered}
              className={`flex min-h-[52px] items-baseline gap-2 border-b-2 border-divider py-3 pl-[18px] pr-2 text-left font-sans text-[14px] font-extrabold ${
                i % 2 === 0 && q.audio.kind !== "none" ? "border-r-2" : ""
              } ${cls}`}
            >
              <span className="font-mono-rf text-[9px] font-bold opacity-60">{i + 1}</span>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="flex flex-col gap-3 px-[18px] py-[14px]">
          <MonoLabel className={answered.correct ? "!text-accent-700" : ""}>
            {answered.correct ? t.correct : t.notQuite(chosenLabel?.toUpperCase() ?? "")}
          </MonoLabel>
          <div className="font-sans text-[26px] font-extrabold leading-none tracking-[-.02em]">{q.reveal.title}</div>
          {q.reveal.lines.map((l) => (
            <p key={l} className="text-[13px] leading-[1.5] text-neutral-800">
              {l}
            </p>
          ))}
          {q.reveal.midis && <PianoStrip midis={q.reveal.midis} height={64} />}
          {hasAudio && (
            <div className="grid grid-cols-2 border-2 border-ink">
              <button onClick={() => play(q.audio)} className="min-h-[44px] border-r-2 border-ink py-2 pl-3 text-left font-sans text-[11px] font-extrabold tracking-[.08em]">
                {q.reveal.title.length > 14 ? t.hearAnswer : t.hear(q.reveal.title.toUpperCase())}
              </button>
              {chosenAudio ? (
                <button onClick={() => play(chosenAudio)} className="py-2 pl-3 text-left font-sans text-[11px] font-extrabold tracking-[.08em]">
                  {t.hear(chosenLabel?.toUpperCase() ?? "")}
                </button>
              ) : (
                <div className="py-2 pl-3 font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">
                  {round.replays > 0 ? t.replays(round.replays) : ""}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="flex-1" />
      {answered && <PrimaryButton onClick={next}>{isLast ? t.seeResults : t.nextQuestion}</PrimaryButton>}
    </div>
  );
}
