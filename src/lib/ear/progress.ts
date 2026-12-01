// Pure progress model for the Games tool: XP, levels, streaks, adaptive item
// picking and weak-spot stats. The zustand store (gamesStore.ts) is a thin
// wrapper around `applyRound`, so every rule here is unit-testable.

export type GameId = "chord" | "interval" | "trivia";

export const GAME_IDS: GameId[] = ["chord", "interval", "trivia"];

export const MAX_LEVEL: Record<GameId, number> = { chord: 5, interval: 5, trivia: 3 };

export const ROUND_LENGTH = 10;
export const XP_PER_CORRECT = 10;
export const PERFECT_ROUND_BONUS = 20; // round accuracy ≥ 90%
export const LEVEL_UP_WINDOW = 20; // last N answers at the highest unlocked level…
export const LEVEL_UP_ACCURACY = 0.85; // …must be at least this accurate
export const MAX_SESSIONS = 1000;
export const DAILY_GOAL_OPTIONS = [50, 100, 200] as const;
export type DailyGoal = (typeof DAILY_GOAL_OPTIONS)[number];

export interface LevelState {
  unlocked: number; // highest level available, 1-based
  selected: number; // level the player last chose
  recent: boolean[]; // answers given at `unlocked`, newest last, capped at LEVEL_UP_WINDOW
}

export interface ItemStat {
  seen: number;
  correct: number;
  lastSeen: number; // epoch ms
  box: number; // Leitner box 0–4: right answer moves up, wrong resets to 0
}

export interface SessionRecord {
  id: string;
  game: GameId;
  level: number;
  startedAt: number; // epoch ms
  durationMs: number;
  total: number;
  correct: number;
  xp: number;
}

export interface DayRecord {
  xp: number;
  sessions: number;
  goalMet: boolean;
}

export interface GamesSettings {
  dailyGoalXp: DailyGoal;
  chordPlayback: "block" | "arp" | "both";
  autoAdvance: boolean;
}

export interface GamesProgress {
  levels: Record<GameId, LevelState>;
  itemStats: Record<string, ItemStat>;
  confusion: Record<string, number>; // "chord:maj7>dom7" → times maj7 was answered as dom7
  sessions: SessionRecord[];
  days: Record<string, DayRecord>; // local "YYYY-MM-DD"
  settings: GamesSettings;
}

export function emptyProgress(): GamesProgress {
  return {
    levels: {
      chord: { unlocked: 1, selected: 1, recent: [] },
      interval: { unlocked: 1, selected: 1, recent: [] },
      trivia: { unlocked: 1, selected: 1, recent: [] },
    },
    itemStats: {},
    confusion: {},
    sessions: [],
    days: {},
    settings: { dailyGoalXp: 100, chordPlayback: "both", autoAdvance: false },
  };
}

// ---------------------------------------------------------------------------
// Dates (local time — a "day" is the player's calendar day)
// ---------------------------------------------------------------------------

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function localDayKey(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** Calendar-day arithmetic that is safe across DST changes. */
export function addDays(key: string, delta: number): string {
  const d = parseDayKey(key);
  d.setDate(d.getDate() + delta);
  return localDayKey(d);
}

/**
 * Consecutive goal-met days ending today — or ending yesterday if today's
 * goal isn't met yet (an unfinished today never breaks a streak).
 */
export function currentStreak(days: Record<string, DayRecord>, today: string): number {
  let cursor = days[today]?.goalMet ? today : addDays(today, -1);
  let streak = 0;
  while (days[cursor]?.goalMet) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export function bestStreak(days: Record<string, DayRecord>): number {
  const met = Object.keys(days)
    .filter((k) => days[k].goalMet)
    .sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const key of met) {
    run = prev !== null && addDays(prev, 1) === key ? run + 1 : 1;
    best = Math.max(best, run);
    prev = key;
  }
  return best;
}

// ---------------------------------------------------------------------------
// XP & levels
// ---------------------------------------------------------------------------

export function xpForRound(total: number, correct: number): number {
  const base = correct * XP_PER_CORRECT;
  return total > 0 && correct / total >= 0.9 ? base + PERFECT_ROUND_BONUS : base;
}

export function shouldLevelUp(recent: boolean[]): boolean {
  if (recent.length < LEVEL_UP_WINDOW) return false;
  const window = recent.slice(-LEVEL_UP_WINDOW);
  return window.filter(Boolean).length / LEVEL_UP_WINDOW >= LEVEL_UP_ACCURACY;
}

// ---------------------------------------------------------------------------
// Applying a finished round
// ---------------------------------------------------------------------------

export interface RoundAnswer {
  itemKey: string; // e.g. "chord:maj7"
  correct: boolean;
  chosenKey?: string; // what the player picked, for the confusion table
}

export interface RoundResult {
  id: string;
  game: GameId;
  level: number;
  startedAt: number;
  durationMs: number;
  answers: RoundAnswer[];
}

export interface RoundOutcome {
  progress: GamesProgress;
  xp: number;
  correct: number;
  total: number;
  leveledUpTo: number | null;
  goalJustMet: boolean;
}

export function applyRound(prev: GamesProgress, result: RoundResult, now: number): RoundOutcome {
  const total = result.answers.length;
  const correct = result.answers.filter((a) => a.correct).length;
  const xp = xpForRound(total, correct);

  const itemStats = { ...prev.itemStats };
  const confusion = { ...prev.confusion };
  for (const a of result.answers) {
    const s = itemStats[a.itemKey] ?? { seen: 0, correct: 0, lastSeen: 0, box: 0 };
    itemStats[a.itemKey] = {
      seen: s.seen + 1,
      correct: s.correct + (a.correct ? 1 : 0),
      lastSeen: now,
      box: a.correct ? Math.min(4, s.box + 1) : 0,
    };
    if (!a.correct && a.chosenKey) {
      const ck = `${a.itemKey}>${a.chosenKey}`;
      confusion[ck] = (confusion[ck] ?? 0) + 1;
    }
  }

  const lvl = prev.levels[result.game];
  let levelState: LevelState = lvl;
  let leveledUpTo: number | null = null;
  if (result.level === lvl.unlocked && lvl.unlocked < MAX_LEVEL[result.game]) {
    const recent = [...lvl.recent, ...result.answers.map((a) => a.correct)].slice(-LEVEL_UP_WINDOW);
    if (shouldLevelUp(recent)) {
      leveledUpTo = lvl.unlocked + 1;
      levelState = { unlocked: leveledUpTo, selected: leveledUpTo, recent: [] };
    } else {
      levelState = { ...lvl, recent };
    }
  }

  const dayKey = localDayKey(new Date(now));
  const day = prev.days[dayKey] ?? { xp: 0, sessions: 0, goalMet: false };
  const dayXp = day.xp + xp;
  const goalMet = day.goalMet || dayXp >= prev.settings.dailyGoalXp;

  const session: SessionRecord = {
    id: result.id,
    game: result.game,
    level: result.level,
    startedAt: result.startedAt,
    durationMs: result.durationMs,
    total,
    correct,
    xp,
  };

  return {
    progress: {
      ...prev,
      levels: { ...prev.levels, [result.game]: levelState },
      itemStats,
      confusion,
      sessions: [...prev.sessions, session].slice(-MAX_SESSIONS),
      days: { ...prev.days, [dayKey]: { xp: dayXp, sessions: day.sessions + 1, goalMet } },
    },
    xp,
    correct,
    total,
    leveledUpTo,
    goalJustMet: goalMet && !day.goalMet,
  };
}

// ---------------------------------------------------------------------------
// Adaptive item selection
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;

export function itemWeight(stat: ItemStat | undefined, now: number): number {
  if (!stat || stat.seen === 0) return 2.5;
  const accuracy = stat.correct / stat.seen;
  const staleness = Math.min(2, (now - stat.lastSeen) / DAY_MS);
  const boxBoost = stat.box <= 1 ? 1 : 0;
  return 1 + 3 * (1 - accuracy) + boxBoost + staleness * 0.5;
}

/**
 * Weighted random choice favouring weak and long-unseen items. Never returns
 * the same item three times in a row (`history` = keys picked so far this
 * round, newest last), and damps an immediate repeat.
 */
export function pickWeighted(
  keys: string[],
  stats: Record<string, ItemStat>,
  history: string[],
  now: number,
  rng: () => number = Math.random
): string {
  if (keys.length === 1) return keys[0];
  const last = history[history.length - 1];
  const tripleBlocked = history.length >= 2 && history[history.length - 2] === last ? last : null;
  const weights = keys.map((k) => {
    if (k === tripleBlocked) return 0;
    const w = itemWeight(stats[k], now);
    return k === last ? w * 0.35 : w;
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  let r = rng() * sum;
  for (let i = 0; i < keys.length; i++) {
    r -= weights[i];
    if (r < 0 && weights[i] > 0) return keys[i];
  }
  return keys.filter((_, i) => weights[i] > 0).pop()!;
}

// ---------------------------------------------------------------------------
// Stats for the STATS screen
// ---------------------------------------------------------------------------

export interface WeakSpot {
  itemKey: string;
  accuracy: number;
  seen: number;
}

export function weakSpots(stats: Record<string, ItemStat>, prefix: string, minSeen = 3, limit = 5): WeakSpot[] {
  return Object.entries(stats)
    .filter(([k, s]) => k.startsWith(prefix) && s.seen >= minSeen)
    .map(([itemKey, s]) => ({ itemKey, accuracy: s.correct / s.seen, seen: s.seen }))
    .filter((w) => w.accuracy < 1)
    .sort((a, b) => a.accuracy - b.accuracy || b.seen - a.seen)
    .slice(0, limit);
}

export interface Confusion {
  actual: string; // item key
  chosen: string; // chosen key (same namespace without prefix)
  count: number;
}

export function topConfusions(confusion: Record<string, number>, prefix: string, limit = 5): Confusion[] {
  return Object.entries(confusion)
    .filter(([k]) => k.startsWith(prefix))
    .map(([k, count]) => {
      const [actual, chosen] = k.split(">");
      return { actual, chosen, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function totalPracticeMs(sessions: SessionRecord[]): number {
  return sessions.reduce((a, s) => a + s.durationMs, 0);
}

// ---------------------------------------------------------------------------
// Validation, export & import
// ---------------------------------------------------------------------------

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isLevelState(v: unknown): v is LevelState {
  return (
    isObj(v) &&
    typeof v.unlocked === "number" &&
    typeof v.selected === "number" &&
    Array.isArray(v.recent) &&
    v.recent.every((x) => typeof x === "boolean")
  );
}

export function isPlausibleProgress(v: unknown): v is GamesProgress {
  if (!isObj(v)) return false;
  if (!isObj(v.levels) || !GAME_IDS.every((g) => isLevelState((v.levels as Record<string, unknown>)[g]))) return false;
  if (!isObj(v.itemStats) || !isObj(v.confusion) || !isObj(v.days)) return false;
  if (!Array.isArray(v.sessions)) return false;
  if (!isObj(v.settings) || typeof v.settings.dailyGoalXp !== "number") return false;
  for (const s of Object.values(v.itemStats)) {
    if (!isObj(s) || typeof s.seen !== "number" || typeof s.correct !== "number") return false;
  }
  for (const d of Object.values(v.days)) {
    if (!isObj(d) || typeof d.xp !== "number" || typeof d.goalMet !== "boolean") return false;
  }
  return true;
}

export const EXPORT_FORMAT = "riff-games-progress";
export const EXPORT_VERSION = 1;

export function exportProgress(p: GamesProgress, now = new Date()): string {
  return JSON.stringify({ format: EXPORT_FORMAT, version: EXPORT_VERSION, exportedAt: now.toISOString(), progress: p }, null, 2);
}

export type ImportResult = { ok: true; progress: GamesProgress } | { ok: false; error: string };

export function importProgress(json: string): ImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: "That file isn't valid JSON." };
  }
  if (!isObj(parsed) || parsed.format !== EXPORT_FORMAT) {
    return { ok: false, error: "That file isn't a RIFF games progress export." };
  }
  if (typeof parsed.version !== "number" || parsed.version > EXPORT_VERSION) {
    return { ok: false, error: "That export is from a newer version of RIFF." };
  }
  if (!isPlausibleProgress(parsed.progress)) {
    return { ok: false, error: "The progress data in that file is incomplete or corrupt." };
  }
  const base = emptyProgress();
  return {
    ok: true,
    progress: { ...base, ...parsed.progress, settings: { ...base.settings, ...parsed.progress.settings } },
  };
}
