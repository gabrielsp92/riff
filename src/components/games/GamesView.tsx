"use client";

import { useGamesSessionStore } from "@/lib/ear/gamesStore";
import { GameIntro } from "./GameIntro";
import { GamesHome } from "./GamesHome";
import { GamesStats } from "./GamesStats";
import { RoundScreen } from "./RoundScreen";
import { RoundSummary } from "./RoundSummary";

/** Routes the Games tool's screens. `showToday` is off on desktop, where the right panel shows it. */
export function GamesView({ showToday }: { showToday: boolean }) {
  const screen = useGamesSessionStore((s) => s.screen);
  const hasRound = useGamesSessionStore((s) => s.round !== null);
  if (screen === "round" && hasRound) return <RoundScreen />;
  if (screen === "summary") return <RoundSummary />;
  if (screen === "intro") return <GameIntro />;
  if (screen === "stats") return <GamesStats />;
  return <GamesHome showToday={showToday} />;
}
