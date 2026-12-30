export type ToolId = "tuner" | "metronome" | "games" | "sheets" | "setlist" | "concepts" | "loop" | "beats";

// Desktop rail order (and the 1–8 keyboard shortcuts). Labels live in the
// i18n dictionaries (src/lib/i18n/messages/shell.ts → `tools`).
export const TOOL_IDS: ToolId[] = ["tuner", "metronome", "games", "sheets", "setlist", "concepts", "loop", "beats"];

// Mobile bottom bar: three direct tools + a MENU tab that lists the rest.
export type MobileTabId = "tuner" | "metronome" | "games" | "menu";

export const MOBILE_TABS: MobileTabId[] = ["tuner", "metronome", "games", "menu"];

export const MENU_TOOLS: ToolId[] = ["sheets", "setlist", "concepts", "loop", "beats"];
