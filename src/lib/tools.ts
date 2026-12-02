export type ToolId = "tuner" | "metronome" | "games" | "sheets" | "setlist" | "concepts" | "loop" | "beats";

export interface ToolMeta {
  id: ToolId;
  mobileLabel: string;
  desktopLabel: string;
  headerChip: string;
}

// Desktop rail order (and the 1–8 keyboard shortcuts).
export const TOOLS: ToolMeta[] = [
  { id: "tuner", mobileLabel: "TUNE", desktopLabel: "TUNER", headerChip: "TUNER" },
  { id: "metronome", mobileLabel: "TEMPO", desktopLabel: "METRONOME", headerChip: "METRONOME" },
  { id: "games", mobileLabel: "GAMES", desktopLabel: "GAMES", headerChip: "EAR GAMES" },
  { id: "sheets", mobileLabel: "SHEETS", desktopLabel: "CHORD SHEETS", headerChip: "CHORD SHEET" },
  { id: "setlist", mobileLabel: "SETS", desktopLabel: "SET LISTS", headerChip: "SET LIST" },
  { id: "concepts", mobileLabel: "CONCEPTS", desktopLabel: "CONCEPTS", headerChip: "CONCEPTS" },
  { id: "loop", mobileLabel: "LOOP", desktopLabel: "LOOP STATION", headerChip: "LOOP STATION" },
  { id: "beats", mobileLabel: "BEATS", desktopLabel: "BEAT MAKER", headerChip: "BEAT MAKER" },
];

// Mobile bottom bar: three direct tools + a MENU tab that lists the rest.
export type MobileTabId = "tuner" | "metronome" | "games" | "menu";

export const MOBILE_TABS: { id: MobileTabId; label: string }[] = [
  { id: "tuner", label: "TUNE" },
  { id: "metronome", label: "TEMPO" },
  { id: "games", label: "GAMES" },
  { id: "menu", label: "MENU" },
];

export const MENU_TOOLS: ToolId[] = ["sheets", "setlist", "concepts", "loop", "beats"];

export function getTool(id: ToolId): ToolMeta {
  return TOOLS.find((t) => t.id === id)!;
}
