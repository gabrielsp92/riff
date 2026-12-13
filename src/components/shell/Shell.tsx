"use client";

import { useEffect } from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useMetronomeEngine } from "@/hooks/useMetronomeEngine";
import { useSetlistStore, useToolStore, useTransportStore } from "@/lib/store";
import { ToolId } from "@/lib/tools";
import { selectInRound, useGamesSessionStore } from "@/lib/ear/gamesStore";
import { stopAll } from "@/lib/ear/sampler";
import { detectLocale, getMessages, useLocaleStore } from "@/lib/i18n";
import { MobileShell } from "./MobileShell";
import { DesktopShell } from "./DesktopShell";

const KEY_TO_TOOL: Record<string, ToolId> = {
  Digit1: "tuner",
  Digit2: "metronome",
  Digit3: "games",
  Digit4: "sheets",
  Digit5: "setlist",
  Digit6: "concepts",
  Digit7: "loop",
  Digit8: "beats",
};

export function Shell() {
  const tool = useToolStore((s) => s.tool);
  const setTool = useToolStore((s) => s.setTool);
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  useMetronomeEngine();

  // Load saved set lists (localStorage) once the client has mounted.
  useEffect(() => {
    useSetlistStore.persist.rehydrate();
  }, []);

  // Pick the UI language from the browser's settings. Done after mount so
  // the static (English) prerender and the first client render match.
  const locale = useLocaleStore((s) => s.locale);
  useEffect(() => {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    useLocaleStore.getState().setLocale(detectLocale(langs));
  }, []);
  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt-BR" : locale;
    document.title = getMessages(locale).shell.appTitle;
  }, [locale]);

  const toggleRunning = useTransportStore((s) => s.toggleRunning);
  const nudgeBpm = useTransportStore((s) => s.nudgeBpm);
  // A game round owns the number keys and Space (answers / replay).
  const inGameRound = useGamesSessionStore(selectInRound) && tool === "games";

  // Leaving the Games tool cuts any piano still ringing.
  useEffect(() => {
    if (tool !== "games") stopAll();
  }, [tool]);

  useEffect(() => {
    if (!isDesktop || inGameRound) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const nextTool = KEY_TO_TOOL[e.code];
      if (nextTool) {
        setTool(nextTool);
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        toggleRunning();
      } else if (e.key === "[") {
        nudgeBpm(-1);
      } else if (e.key === "]") {
        nudgeBpm(1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isDesktop, inGameRound, toggleRunning, nudgeBpm, setTool]);

  return isDesktop ? (
    <DesktopShell tool={tool} setTool={setTool} />
  ) : (
    <MobileShell tool={tool} setTool={setTool} />
  );
}
