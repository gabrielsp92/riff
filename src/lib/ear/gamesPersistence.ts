// IndexedDB adapter for useGamesProgressStore — same contract as
// sheetsPersistence.ts: backend failures are reported through
// `onPersistenceError`; corrupt data is logged and treated as "nothing saved".
import { del, get, set } from "idb-keyval";
import type { PersistStorage, StorageValue } from "zustand/middleware";
import { GamesProgress, isPlausibleProgress } from "./progress";

export const GAMES_STORAGE_KEY = "riff-games-v1";
export const GAMES_STORAGE_UNAVAILABLE = "Storage unavailable — progress won't be saved this session.";

export type PersistedGamesState = { progress: GamesProgress };

function isPlausiblePersisted(v: unknown): v is StorageValue<PersistedGamesState> {
  if (typeof v !== "object" || v === null) return false;
  const state = (v as { state?: unknown }).state;
  if (typeof state !== "object" || state === null) return false;
  return isPlausibleProgress((state as { progress?: unknown }).progress);
}

export function createGamesIndexedDbStorage(
  onPersistenceError: (message: string) => void
): PersistStorage<PersistedGamesState> {
  return {
    getItem: async (name) => {
      let raw: unknown;
      try {
        raw = await get(name);
      } catch (err) {
        console.warn(`gamesPersistence: failed to read "${name}"`, err);
        onPersistenceError(GAMES_STORAGE_UNAVAILABLE);
        return null;
      }
      if (raw === undefined || raw === null) return null;
      if (!isPlausiblePersisted(raw)) {
        console.warn(`gamesPersistence: discarding unrecognized value for "${name}"`, raw);
        return null;
      }
      return raw;
    },
    setItem: async (name, value) => {
      try {
        await set(name, value);
      } catch (err) {
        console.warn(`gamesPersistence: failed to write "${name}"`, err);
        onPersistenceError(GAMES_STORAGE_UNAVAILABLE);
      }
    },
    removeItem: async (name) => {
      try {
        await del(name);
      } catch (err) {
        console.warn(`gamesPersistence: failed to remove "${name}"`, err);
        onPersistenceError(GAMES_STORAGE_UNAVAILABLE);
      }
    },
  };
}
