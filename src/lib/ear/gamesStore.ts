import { create } from "zustand";
import { persist } from "zustand/middleware";
import { generateChordQuestion } from "./games/chordGuess";
import { generateIntervalQuestion } from "./games/noteDistance";
import { generateTriviaQuestion } from "./games/trivia";
import type { GenerateArgs, Question } from "./games/types";
import { createGamesIndexedDbStorage, GAMES_STORAGE_KEY } from "./gamesPersistence";
import {
  applyRound,
  emptyProgress,
  GameId,
  GAME_IDS,
  GamesProgress,
  GamesSettings,
  MAX_LEVEL,
  ROUND_LENGTH,
} from "./progress";

// ---------------------------------------------------------------------------
// Persisted progress
// ---------------------------------------------------------------------------

interface ProgressState {
  progress: GamesProgress;
  hydrated: boolean;
  persistenceError: string | null;
  setSelectedLevel: (game: GameId, level: number) => void;
  updateSettings: (patch: Partial<GamesSettings>) => void;
  replaceProgress: (p: GamesProgress) => void;
  resetProgress: () => void;
}

let reportError: (message: string) => void = () => {};

export const useGamesProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      progress: emptyProgress(),
      hydrated: false,
      persistenceError: null,
      setSelectedLevel: (game, level) =>
        set((s) => {
          const lv = s.progress.levels[game];
          const selected = Math.max(1, Math.min(lv.unlocked, level));
          return { progress: { ...s.progress, levels: { ...s.progress.levels, [game]: { ...lv, selected } } } };
        }),
      updateSettings: (patch) =>
        set((s) => ({ progress: { ...s.progress, settings: { ...s.progress.settings, ...patch } } })),
      replaceProgress: (progress) => set({ progress }),
      resetProgress: () => set({ progress: emptyProgress() }),
    }),
    {
      name: GAMES_STORAGE_KEY,
      version: 1,
      storage: createGamesIndexedDbStorage((m) => reportError(m)),
      partialize: (s) => ({ progress: s.progress }),
      // Fill in fields added after a save was written.
      merge: (persisted, current) => {
        const p = (persisted as { progress?: GamesProgress } | undefined)?.progress;
        if (!p) return current;
        const base = emptyProgress();
        return {
          ...current,
          progress: {
            ...base,
            ...p,
            levels: { ...base.levels, ...p.levels },
            settings: { ...base.settings, ...p.settings },
          },
        };
      },
      onRehydrateStorage: () => () => useGamesProgressStore.setState({ hydrated: true }),
    }
  )
);

reportError = (message) => {
  if (useGamesProgressStore.getState().persistenceError === message) return;
  useGamesProgressStore.setState({ persistenceError: message });
};

// ---------------------------------------------------------------------------
// Runtime session (not persisted)
// ---------------------------------------------------------------------------

export type GamesScreen = "home" | "intro" | "round" | "summary" | "stats";

export interface AnsweredQuestion {
  question: Question;
  chosenKey: string;
  correct: boolean;
}

export interface RoundState {
  game: GameId;
  level: number;
  startedAt: number;
  current: Question;
  index: number; // 0-based question number
  answered: AnsweredQuestion[];
  phase: "asking" | "answered";
  replays: number;
}

export interface RoundSummary {
  game: GameId;
  level: number;
  correct: number;
  total: number;
  xp: number;
  leveledUpTo: number | null;
  goalJustMet: boolean;
  missed: AnsweredQuestion[];
}

interface SessionState {
  screen: GamesScreen;
  game: GameId;
  dailyQueue: GameId[] | null; // remaining games in a daily practice run
  round: RoundState | null;
  summary: RoundSummary | null;
  goHome: () => void;
  openStats: () => void;
  openIntro: (game: GameId) => void;
  startRound: (game: GameId, level?: number) => void;
  startDaily: () => void;
  continueDaily: () => void;
  answer: (choiceKey: string) => void;
  next: () => void;
  countReplay: () => void;
  quitRound: () => void;
  finishDaily: () => void;
}

const GENERATORS: Record<GameId, (a: GenerateArgs) => Question> = {
  chord: generateChordQuestion,
  interval: generateIntervalQuestion,
  trivia: generateTriviaQuestion,
};

export const GAME_TITLES: Record<GameId, string> = {
  chord: "CHORD GUESS",
  interval: "NOTE DISTANCE",
  trivia: "HARMONY TRIVIA",
};

function makeQuestion(game: GameId, level: number, history: string[]): Question {
  const { progress } = useGamesProgressStore.getState();
  return GENERATORS[game]({ level, stats: progress.itemStats, history, now: Date.now(), rng: Math.random });
}

export const useGamesSessionStore = create<SessionState>((set, get) => ({
  screen: "home",
  game: "chord",
  dailyQueue: null,
  round: null,
  summary: null,

  goHome: () => set({ screen: "home", round: null, dailyQueue: null }),
  openStats: () => set({ screen: "stats" }),
  openIntro: (game) => set({ screen: "intro", game, dailyQueue: null }),

  startRound: (game, level) => {
    const lv = useGamesProgressStore.getState().progress.levels[game];
    const chosen = Math.max(1, Math.min(level ?? lv.selected, lv.unlocked, MAX_LEVEL[game]));
    if (level !== undefined) useGamesProgressStore.getState().setSelectedLevel(game, chosen);
    set({
      screen: "round",
      game,
      summary: null,
      round: {
        game,
        level: chosen,
        startedAt: Date.now(),
        current: makeQuestion(game, chosen, []),
        index: 0,
        answered: [],
        phase: "asking",
        replays: 0,
      },
    });
  },

  startDaily: () => {
    const [first, ...rest] = GAME_IDS;
    set({ dailyQueue: rest });
    get().startRound(first);
  },

  continueDaily: () => {
    const queue = get().dailyQueue;
    if (!queue || queue.length === 0) return;
    const [nextGame, ...rest] = queue;
    set({ dailyQueue: rest });
    get().startRound(nextGame);
  },

  answer: (choiceKey) => {
    const r = get().round;
    if (!r || r.phase !== "asking") return;
    const correct = choiceKey === r.current.answerKey;
    set({
      round: { ...r, phase: "answered", answered: [...r.answered, { question: r.current, chosenKey: choiceKey, correct }] },
    });
  },

  next: () => {
    const r = get().round;
    if (!r || r.phase !== "answered") return;
    if (r.answered.length < ROUND_LENGTH) {
      const history = r.answered.map((a) => a.question.itemKey);
      set({ round: { ...r, index: r.index + 1, phase: "asking", current: makeQuestion(r.game, r.level, history) } });
      return;
    }
    // Round finished: record it.
    const store = useGamesProgressStore.getState();
    const now = Date.now();
    const outcome = applyRound(
      store.progress,
      {
        id: crypto.randomUUID(),
        game: r.game,
        level: r.level,
        startedAt: r.startedAt,
        durationMs: now - r.startedAt,
        answers: r.answered.map((a) => ({
          itemKey: a.question.itemKey,
          correct: a.correct,
          // Confusions only make sense where choices are stable item keys.
          chosenKey: a.question.game === "trivia" ? undefined : a.chosenKey,
        })),
      },
      now
    );
    store.replaceProgress(outcome.progress);
    set({
      screen: "summary",
      round: null,
      summary: {
        game: r.game,
        level: r.level,
        correct: outcome.correct,
        total: outcome.total,
        xp: outcome.xp,
        leveledUpTo: outcome.leveledUpTo,
        goalJustMet: outcome.goalJustMet,
        missed: r.answered.filter((a) => !a.correct),
      },
    });
  },

  countReplay: () => {
    const r = get().round;
    if (r) set({ round: { ...r, replays: r.replays + 1 } });
  },

  quitRound: () => set({ screen: "home", round: null, dailyQueue: null }),
  finishDaily: () => set({ screen: "home", dailyQueue: null, summary: null }),
}));

/** True while a round is on screen — Shell uses it to mute tool shortcuts. */
export function selectInRound(s: SessionState): boolean {
  return s.screen === "round";
}
