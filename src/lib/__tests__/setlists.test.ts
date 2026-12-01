import { beforeEach, describe, expect, it, vi } from "vitest";
import { webcrypto } from "node:crypto";
import {
  SHOWCASE_SETLIST_ID,
  addSong,
  createSetlist,
  deleteSetlist,
  getActiveSetlist,
  moveSong,
  parseChords,
  removeSong,
  renameSetlist,
  sanitizeSetlistData,
  seedSetlistData,
  setActiveSetlist,
  updateSong,
} from "@/lib/setlists";

// store.ts also builds the IndexedDB-backed sheets store; keep it quiet here.
vi.mock("idb-keyval", () => ({
  get: vi.fn().mockResolvedValue(undefined),
  set: vi.fn().mockResolvedValue(undefined),
  del: vi.fn().mockResolvedValue(undefined),
}));

if (typeof globalThis.crypto === "undefined" || typeof globalThis.crypto.randomUUID !== "function") {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (globalThis as any).crypto = webcrypto;
}

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
    m,
  };
}

describe("seed", () => {
  it("has one active showcase set list with the demo songs and chords", () => {
    const d = seedSetlistData();
    expect(d.setlists).toHaveLength(1);
    expect(d.activeId).toBe(SHOWCASE_SETLIST_ID);
    const active = getActiveSetlist(d)!;
    expect(active.songs.map((s) => [s.title, s.bpm])).toEqual([
      ["DEAD AIR ON THE HIGHWAY", 96],
      ["CHEAP AMPLIFIER", 112],
      ["SIDE ONE, TRACK TWO", 84],
      ["NIGHT SHIFT BLUES", 72],
      ["BASEMENT TAPE", 128],
    ]);
    expect(active.songs.every((s) => s.chords.length > 0)).toBe(true);
  });

  it("returns a fresh copy each call", () => {
    const a = seedSetlistData();
    a.setlists[0].songs[0].chords.push("X");
    expect(seedSetlistData().setlists[0].songs[0].chords).not.toContain("X");
  });
});

describe("parseChords", () => {
  it("splits on spaces, commas and bars and drops empties", () => {
    expect(parseChords(" E5  G5, A5 | D5 ")).toEqual(["E5", "G5", "A5", "D5"]);
    expect(parseChords("")).toEqual([]);
    expect(parseChords(["Am", " ", "F "])).toEqual(["Am", "F"]);
  });
});

describe("set list CRUD", () => {
  it("creates with a trimmed name and a fallback for blank names", () => {
    let d = createSetlist(seedSetlistData(), "a", "  Friday gig ");
    d = createSetlist(d, "b", "   ");
    expect(d.setlists.map((l) => l.name)).toEqual(["SHOWCASE SET", "Friday gig", "UNTITLED SET"]);
    expect(d.activeId).toBe(SHOWCASE_SETLIST_ID); // creating doesn't steal active
  });

  it("makes the first set list active when none exist", () => {
    const d = createSetlist({ setlists: [], activeId: null }, "a", "New");
    expect(d.activeId).toBe("a");
  });

  it("renames, ignoring blank names", () => {
    let d = renameSetlist(seedSetlistData(), SHOWCASE_SETLIST_ID, "Demo");
    expect(d.setlists[0].name).toBe("Demo");
    d = renameSetlist(d, SHOWCASE_SETLIST_ID, "  ");
    expect(d.setlists[0].name).toBe("Demo");
  });

  it("sets active only for known ids", () => {
    const d = createSetlist(seedSetlistData(), "a", "A");
    expect(setActiveSetlist(d, "a").activeId).toBe("a");
    expect(setActiveSetlist(d, "missing").activeId).toBe(SHOWCASE_SETLIST_ID);
  });

  it("deleting the active list moves active to a neighbour, then null", () => {
    let d = createSetlist(seedSetlistData(), "a", "A");
    d = createSetlist(d, "b", "B");
    d = setActiveSetlist(d, "a");
    d = deleteSetlist(d, "a");
    expect(d.activeId).toBe("b"); // took its place
    d = deleteSetlist(d, "b");
    expect(d.activeId).toBe(SHOWCASE_SETLIST_ID); // the one before
    d = deleteSetlist(d, SHOWCASE_SETLIST_ID);
    expect(d).toEqual({ setlists: [], activeId: null });
  });

  it("deleting an inactive list keeps the active one", () => {
    const d = deleteSetlist(createSetlist(seedSetlistData(), "a", "A"), "a");
    expect(d.activeId).toBe(SHOWCASE_SETLIST_ID);
    expect(deleteSetlist(d, "missing")).toBe(d);
  });
});

describe("song CRUD", () => {
  const L = SHOWCASE_SETLIST_ID;

  it("adds a song with clamped tempo and parsed chords", () => {
    const d = addSong(seedSetlistData(), L, "s", { title: " New ", bpm: 400.4, chords: "Am F C G" });
    const song = d.setlists[0].songs.at(-1)!;
    expect(song).toEqual({ id: "s", title: "New", bpm: 240, chords: ["Am", "F", "C", "G"] });
    expect(addSong(seedSetlistData(), L, "t", { title: "", bpm: 5 }).setlists[0].songs.at(-1)).toMatchObject({
      title: "UNTITLED SONG",
      bpm: 30,
      chords: [],
    });
  });

  it("updates only the given fields", () => {
    const d = updateSong(seedSetlistData(), L, "seed-1", { bpm: 100 });
    expect(d.setlists[0].songs[0]).toMatchObject({ title: "DEAD AIR ON THE HIGHWAY", bpm: 100, chords: ["E5", "G5", "A5", "D5"] });
    const e = updateSong(d, L, "seed-1", { chords: "E D" });
    expect(e.setlists[0].songs[0].chords).toEqual(["E", "D"]);
  });

  it("removes and reorders songs", () => {
    let d = removeSong(seedSetlistData(), L, "seed-2");
    expect(d.setlists[0].songs.map((s) => s.id)).toEqual(["seed-1", "seed-3", "seed-4", "seed-5"]);
    d = moveSong(d, L, "seed-1", 1);
    expect(d.setlists[0].songs.map((s) => s.id)).toEqual(["seed-3", "seed-1", "seed-4", "seed-5"]);
    expect(moveSong(d, L, "seed-3", -1)).toEqual(d); // already first
  });

  it("leaves other set lists untouched", () => {
    let d = createSetlist(seedSetlistData(), "a", "A");
    d = addSong(d, "a", "x", { title: "X", bpm: 90 });
    expect(d.setlists[0].songs).toHaveLength(5);
    expect(d.setlists[1].songs.map((s) => s.title)).toEqual(["X"]);
  });
});

describe("sanitizeSetlistData", () => {
  it("accepts valid data and repairs a dangling activeId", () => {
    const d = seedSetlistData();
    expect(sanitizeSetlistData(d)).toEqual(d);
    expect(sanitizeSetlistData({ ...d, activeId: "gone" })?.activeId).toBe(SHOWCASE_SETLIST_ID);
    expect(sanitizeSetlistData({ setlists: [], activeId: "x" })).toEqual({ setlists: [], activeId: null });
  });

  it("rejects garbage", () => {
    expect(sanitizeSetlistData(null)).toBeNull();
    expect(sanitizeSetlistData({ songs: [] })).toBeNull();
    expect(sanitizeSetlistData({ setlists: [{ id: "a", name: "A", songs: [{ id: 1 }] }] })).toBeNull();
  });
});

describe("useSetlistStore", () => {
  let storage: ReturnType<typeof memoryStorage>;

  beforeEach(() => {
    vi.resetModules();
    storage = memoryStorage();
    vi.stubGlobal("localStorage", storage);
  });

  async function load() {
    const mod = await import("@/lib/store");
    await mod.useSetlistStore.persist.rehydrate();
    return mod;
  }

  it("starts from the seed and persists changes to localStorage", async () => {
    const { useSetlistStore, selectActiveSetlist, SETLISTS_STORAGE_KEY } = await load();
    const st = useSetlistStore.getState();
    expect(selectActiveSetlist(st)?.id).toBe(SHOWCASE_SETLIST_ID);

    const id = st.createSetlist("Gig");
    useSetlistStore.getState().addSong(id, { title: "Opener", bpm: 140, chords: "E A B" });
    useSetlistStore.getState().setActiveSetlist(id);

    const saved = JSON.parse(storage.getItem(SETLISTS_STORAGE_KEY)!);
    expect(saved.state.activeId).toBe(id);
    expect(saved.state.setlists[1].songs[0]).toMatchObject({ title: "Opener", bpm: 140, chords: ["E", "A", "B"] });
    // Actions are not written to storage.
    expect(saved.state.addSong).toBeUndefined();
  });

  it("restores saved set lists on rehydrate", async () => {
    storage.setItem(
      "riff-setlists-v1",
      JSON.stringify({
        state: { setlists: [{ id: "a", name: "Saved", songs: [{ id: "s", title: "T", bpm: 80, chords: [] }] }], activeId: "a" },
        version: 1,
      })
    );
    const { useSetlistStore, selectActiveSetlist } = await load();
    expect(selectActiveSetlist(useSetlistStore.getState())?.name).toBe("Saved");
  });

  it("keeps the seed when stored data is corrupt", async () => {
    storage.setItem("riff-setlists-v1", JSON.stringify({ state: { setlists: "nope" }, version: 1 }));
    const { useSetlistStore } = await load();
    expect(useSetlistStore.getState().activeId).toBe(SHOWCASE_SETLIST_ID);
    expect(typeof useSetlistStore.getState().addSong).toBe("function");
  });
});
