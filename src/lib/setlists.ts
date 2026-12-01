// Set lists: pure data helpers behind `useSetlistStore` (store.ts).
//
// A user keeps any number of set lists; each holds an ordered list of songs
// (title, tempo, chords). Exactly one set list is "active" — the Tempo
// page's SETLIST TEMPOS section shows its songs. Every function here is a
// pure transform of `SetlistData` so the store stays a thin wrapper and the
// rules are unit-testable without zustand or storage.

export interface SetlistSong {
  id: string;
  title: string;
  bpm: number;
  chords: string[]; // e.g. ["E5", "G5", "A5", "D5"], in play order, duplicates allowed
}

export interface Setlist {
  id: string;
  name: string;
  songs: SetlistSong[];
}

export interface SetlistData {
  setlists: Setlist[];
  activeId: string | null; // null only when there are no set lists
}

export type SongInput = { title: string; bpm: number; chords?: string[] | string };

export const MIN_BPM = 30;
export const MAX_BPM = 240;
export const DEFAULT_SETLIST_NAME = "UNTITLED SET";
export const DEFAULT_SONG_TITLE = "UNTITLED SONG";

export function clampSongBpm(v: number): number {
  if (!Number.isFinite(v)) return 120;
  return Math.min(MAX_BPM, Math.max(MIN_BPM, Math.round(v)));
}

/** Splits free text like "E5 G5, A5 | D5" into chord ids. */
export function parseChords(input: string | string[]): string[] {
  const parts = Array.isArray(input) ? input : input.split(/[\s,|]+/);
  return parts.map((c) => c.trim()).filter((c) => c.length > 0);
}

export function formatChords(chords: string[]): string {
  return chords.join(" ");
}

function cleanName(name: string, fallback: string): string {
  const t = name.trim();
  return t.length > 0 ? t : fallback;
}

function normalizeSong(id: string, input: SongInput): SetlistSong {
  return {
    id,
    title: cleanName(input.title, DEFAULT_SONG_TITLE),
    bpm: clampSongBpm(input.bpm),
    chords: parseChords(input.chords ?? []),
  };
}

export const SHOWCASE_SETLIST_ID = "setlist-showcase";

export const SHOWCASE_SETLIST: Setlist = {
  id: SHOWCASE_SETLIST_ID,
  name: "SHOWCASE SET",
  songs: [
    { id: "seed-1", title: "DEAD AIR ON THE HIGHWAY", bpm: 96, chords: ["E5", "G5", "A5", "D5"] },
    { id: "seed-2", title: "CHEAP AMPLIFIER", bpm: 112, chords: ["A", "D", "E", "F#m"] },
    { id: "seed-3", title: "SIDE ONE, TRACK TWO", bpm: 84, chords: ["D", "Bm", "G", "A"] },
    { id: "seed-4", title: "NIGHT SHIFT BLUES", bpm: 72, chords: ["G7", "C7", "G7", "D7"] },
    { id: "seed-5", title: "BASEMENT TAPE", bpm: 128, chords: ["C", "Am", "F", "G"] },
  ],
};

export function seedSetlistData(): SetlistData {
  return {
    setlists: [{ ...SHOWCASE_SETLIST, songs: SHOWCASE_SETLIST.songs.map((s) => ({ ...s, chords: [...s.chords] })) }],
    activeId: SHOWCASE_SETLIST_ID,
  };
}

export function getActiveSetlist(data: SetlistData): Setlist | null {
  return data.setlists.find((l) => l.id === data.activeId) ?? null;
}

export function createSetlist(data: SetlistData, id: string, name: string): SetlistData {
  const list: Setlist = { id, name: cleanName(name, DEFAULT_SETLIST_NAME), songs: [] };
  return {
    setlists: [...data.setlists, list],
    // The first set list a user creates becomes active automatically.
    activeId: data.activeId ?? id,
  };
}

export function renameSetlist(data: SetlistData, id: string, name: string): SetlistData {
  return {
    ...data,
    setlists: data.setlists.map((l) =>
      l.id === id ? { ...l, name: cleanName(name, l.name) } : l
    ),
  };
}

export function deleteSetlist(data: SetlistData, id: string): SetlistData {
  const index = data.setlists.findIndex((l) => l.id === id);
  if (index === -1) return data;
  const setlists = data.setlists.filter((l) => l.id !== id);
  let activeId = data.activeId;
  if (activeId === id) {
    // Fall to the neighbour that took its place, else the one before it.
    activeId = (setlists[index] ?? setlists[index - 1])?.id ?? null;
  }
  return { setlists, activeId };
}

export function setActiveSetlist(data: SetlistData, id: string): SetlistData {
  if (!data.setlists.some((l) => l.id === id)) return data;
  return { ...data, activeId: id };
}

function mapList(data: SetlistData, listId: string, fn: (l: Setlist) => Setlist): SetlistData {
  return { ...data, setlists: data.setlists.map((l) => (l.id === listId ? fn(l) : l)) };
}

export function addSong(data: SetlistData, listId: string, songId: string, input: SongInput): SetlistData {
  return mapList(data, listId, (l) => ({ ...l, songs: [...l.songs, normalizeSong(songId, input)] }));
}

export function updateSong(
  data: SetlistData,
  listId: string,
  songId: string,
  patch: Partial<SongInput>
): SetlistData {
  return mapList(data, listId, (l) => ({
    ...l,
    songs: l.songs.map((s) =>
      s.id === songId
        ? normalizeSong(s.id, {
            title: patch.title ?? s.title,
            bpm: patch.bpm ?? s.bpm,
            chords: patch.chords ?? s.chords,
          })
        : s
    ),
  }));
}

export function removeSong(data: SetlistData, listId: string, songId: string): SetlistData {
  return mapList(data, listId, (l) => ({ ...l, songs: l.songs.filter((s) => s.id !== songId) }));
}

export function moveSong(data: SetlistData, listId: string, songId: string, delta: number): SetlistData {
  return mapList(data, listId, (l) => {
    const from = l.songs.findIndex((s) => s.id === songId);
    const to = from + delta;
    if (from === -1 || to < 0 || to >= l.songs.length) return l;
    const songs = [...l.songs];
    const [song] = songs.splice(from, 1);
    songs.splice(to, 0, song);
    return { ...l, songs };
  });
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function isPlausibleSong(v: unknown): v is SetlistSong {
  return (
    isPlainObject(v) &&
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    typeof v.bpm === "number" &&
    Array.isArray(v.chords) &&
    v.chords.every((c) => typeof c === "string")
  );
}

/**
 * Validates data read back from storage. Returns null for anything that
 * doesn't look like a saved `SetlistData`, so the store keeps its seed.
 * A dangling `activeId` is repaired to the first set list.
 */
export function sanitizeSetlistData(v: unknown): SetlistData | null {
  if (!isPlainObject(v) || !Array.isArray(v.setlists)) return null;
  const ok = v.setlists.every(
    (l) =>
      isPlainObject(l) &&
      typeof l.id === "string" &&
      typeof l.name === "string" &&
      Array.isArray(l.songs) &&
      l.songs.every(isPlausibleSong)
  );
  if (!ok) return null;
  const setlists = v.setlists as Setlist[];
  const activeId =
    typeof v.activeId === "string" && setlists.some((l) => l.id === v.activeId)
      ? v.activeId
      : setlists[0]?.id ?? null;
  return { setlists, activeId };
}
