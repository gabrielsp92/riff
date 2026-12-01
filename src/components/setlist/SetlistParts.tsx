"use client";

import { useState } from "react";
import { create } from "zustand";
import { Setlist, SetlistSong, useSetlistStore, useToolStore, useTransportStore } from "@/lib/store";
import { formatChords, MAX_BPM, MIN_BPM } from "@/lib/setlists";

// Which set list is open in the Set List tool. A tiny store (not local
// state) so the open list survives switching tools, like the other tools.
export const useSetlistNavStore = create<{
  openId: string | null;
  open: (id: string | null) => void;
}>((set) => ({ openId: null, open: (openId) => set({ openId }) }));

const inputClass =
  "w-full border-2 border-ink bg-transparent px-2 py-2 font-mono-rf text-[13px] text-ink outline-none focus-visible:outline-2 focus-visible:outline-accent";
const primaryBtn =
  "bg-accent px-3 py-2 font-sans text-[11px] font-extrabold tracking-[.08em] text-white hover:bg-accent-600 active:bg-accent-700";
const outlineBtn =
  "border-2 border-ink px-3 py-[6px] font-sans text-[11px] font-extrabold tracking-[.08em] hover:bg-accent-100 active:bg-accent-200";
const monoLabel = "font-mono-rf text-[10px] tracking-[.12em] text-neutral-700";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="font-mono-rf text-[10px] tracking-[.12em] text-neutral-600">{label}</span>
      {children}
    </label>
  );
}

function songCount(n: number) {
  return `${n} SONG${n === 1 ? "" : "S"}`;
}

// ---------------------------------------------------------------------------
// Index: every set list, with create + set-active.
// ---------------------------------------------------------------------------

export function SetlistIndex({ highlightId }: { highlightId?: string | null }) {
  const setlists = useSetlistStore((s) => s.setlists);
  const activeId = useSetlistStore((s) => s.activeId);
  const createSetlist = useSetlistStore((s) => s.createSetlist);
  const setActive = useSetlistStore((s) => s.setActiveSetlist);
  const open = useSetlistNavStore((s) => s.open);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");

  const submit = () => {
    const id = createSetlist(name);
    setName("");
    setCreating(false);
    open(id);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b-2 border-ink px-[18px] py-4">
        <span className="font-sans text-[22px] font-extrabold tracking-[-.02em]">SET LISTS</span>
        {!creating && (
          <button onClick={() => setCreating(true)} className={primaryBtn}>
            + NEW SET LIST
          </button>
        )}
      </div>

      {creating && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
          className="flex flex-col gap-3 border-b-2 border-ink px-[18px] py-4"
        >
          <Field label="NAME">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Friday gig"
              className={inputClass}
            />
          </Field>
          <div className="flex gap-2">
            <button type="submit" className={primaryBtn}>
              CREATE
            </button>
            <button type="button" onClick={() => setCreating(false)} className={outlineBtn}>
              CANCEL
            </button>
          </div>
        </form>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto">
        {setlists.length === 0 ? (
          <div className="flex flex-col items-start gap-2 px-[18px] py-8">
            <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">NO SET LISTS YET</div>
            <p className="max-w-[280px] text-sm text-neutral-700">
              Create a set list to keep each song&rsquo;s tempo and chords one tap away on the Tempo page.
            </p>
          </div>
        ) : (
          setlists.map((l) => {
            const active = l.id === activeId;
            const highlighted = l.id === highlightId;
            return (
              <div
                key={l.id}
                className={`flex items-stretch border-b-2 border-divider ${highlighted ? "bg-neutral-200" : ""}`}
              >
                <button
                  onClick={() => open(l.id)}
                  className="min-h-[56px] min-w-0 flex-1 px-[18px] py-3 text-left hover:bg-accent-100 active:bg-accent-200"
                >
                  <span className="block truncate font-sans text-[15px] font-extrabold">{l.name}</span>
                  <span className="mt-[2px] block font-mono-rf text-[10px] tracking-[.1em] text-neutral-700">
                    {songCount(l.songs.length)}
                  </span>
                </button>
                {active ? (
                  <span className="flex items-center bg-accent px-3 font-mono-rf text-[10px] tracking-[.12em] text-white">
                    ACTIVE
                  </span>
                ) : (
                  <button
                    onClick={() => {
                      // Desktop shows the active list by default; pin the
                      // one being viewed so it doesn't jump away.
                      if (highlightId) open(highlightId);
                      setActive(l.id);
                    }}
                    className="border-l-2 border-divider px-3 font-mono-rf text-[10px] tracking-[.12em] text-neutral-700 hover:bg-accent-100"
                    aria-label={`Make ${l.name} the active set list`}
                  >
                    SET ACTIVE
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Detail: one set list — rename/delete/activate, songs CRUD, import stub.
// ---------------------------------------------------------------------------

export function SetlistDetail({ list, onBack }: { list: Setlist; onBack?: () => void }) {
  const activeId = useSetlistStore((s) => s.activeId);
  const rename = useSetlistStore((s) => s.renameSetlist);
  const remove = useSetlistStore((s) => s.deleteSetlist);
  const setActive = useSetlistStore((s) => s.setActiveSetlist);
  const open = useSetlistNavStore((s) => s.open);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState(list.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const active = list.id === activeId;

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col">
      {onBack && (
        <button
          onClick={onBack}
          className="border-b-2 border-ink px-[18px] py-3 text-left font-mono-rf text-[10px] tracking-[.14em] text-neutral-700 hover:bg-accent-100"
        >
          ← ALL SET LISTS
        </button>
      )}

      <div className="border-b-2 border-ink px-[18px] pb-4 pt-4">
        <div className={monoLabel}>
          SET LIST · {songCount(list.songs.length)}
          {active ? " · ACTIVE ON TEMPO" : ""}
        </div>
        {renaming ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              rename(list.id, nameDraft);
              setRenaming(false);
            }}
            className="mt-2 flex gap-2"
          >
            <input
              autoFocus
              value={nameDraft}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setNameDraft(e.target.value)}
              aria-label="Set list name"
              className={inputClass}
            />
            <button type="submit" className={primaryBtn}>
              SAVE
            </button>
            <button type="button" onClick={() => setRenaming(false)} className={outlineBtn}>
              CANCEL
            </button>
          </form>
        ) : (
          <h1 className="mt-1 break-words font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">
            {list.name}
          </h1>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {active ? (
            <span className="bg-accent px-3 py-2 font-sans text-[11px] font-extrabold tracking-[.08em] text-white">
              ACTIVE
            </span>
          ) : (
            <button onClick={() => setActive(list.id)} className={primaryBtn}>
              SET ACTIVE
            </button>
          )}
          {!renaming && (
            <button
              onClick={() => {
                setNameDraft(list.name);
                setRenaming(true);
              }}
              className={outlineBtn}
            >
              RENAME
            </button>
          )}
          {confirmDelete ? (
            <>
              <button
                onClick={() => {
                  remove(list.id);
                  open(null);
                }}
                className="bg-ink px-3 py-2 font-sans text-[11px] font-extrabold tracking-[.08em] text-bg"
              >
                DELETE SET LIST
              </button>
              <button onClick={() => setConfirmDelete(false)} className={outlineBtn}>
                KEEP
              </button>
            </>
          ) : (
            <button onClick={() => setConfirmDelete(true)} className={outlineBtn}>
              DELETE
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {list.songs.length === 0 && editing !== "new" && (
          <div className="px-[18px] py-6">
            <div className="font-mono-rf text-[10px] tracking-[.14em] text-neutral-600">NO SONGS YET</div>
            <p className="mt-1 max-w-[300px] text-sm text-neutral-700">
              Add a song with its tempo and chords. Tap it on the Tempo page to set the click.
            </p>
          </div>
        )}

        {list.songs.map((song, i) =>
          editing === song.id ? (
            <SongForm
              key={song.id}
              listId={list.id}
              song={song}
              canMoveUp={i > 0}
              canMoveDown={i < list.songs.length - 1}
              onDone={() => setEditing(null)}
            />
          ) : (
            <SongRow key={song.id} index={i} song={song} onEdit={() => setEditing(song.id)} />
          )
        )}

        {editing === "new" && <SongForm listId={list.id} onDone={() => setEditing(null)} />}

        <div className="flex flex-col gap-3 px-[18px] py-4">
          {editing !== "new" && (
            <button onClick={() => setEditing("new")} className={`${primaryBtn} self-start`}>
              + ADD SONG
            </button>
          )}
          <ImportSongStub />
        </div>
      </div>
    </div>
  );
}

function ChordChips({ chords }: { chords: string[] }) {
  if (chords.length === 0) {
    return <span className="font-mono-rf text-[10px] tracking-[.1em] text-neutral-500">NO CHORDS</span>;
  }
  return (
    <span className="flex flex-wrap gap-[2px]">
      {chords.map((c, i) => (
        <span
          key={`${c}-${i}`}
          className="border-2 border-ink px-[6px] py-[1px] font-mono-rf text-[10px] font-bold text-accent-700"
        >
          {c}
        </span>
      ))}
    </span>
  );
}

function SongRow({ song, index, onEdit }: { song: SetlistSong; index: number; onEdit: () => void }) {
  const setBpm = useTransportStore((s) => s.setBpm);
  const setTool = useToolStore((s) => s.setTool);
  return (
    <div className="flex items-stretch border-b-2 border-divider">
      <button
        onClick={onEdit}
        className="min-w-0 flex-1 px-[18px] py-3 text-left hover:bg-accent-100 active:bg-accent-200"
        aria-label={`Edit ${song.title}`}
      >
        <span className="flex items-baseline justify-between gap-3">
          <span className="truncate font-sans text-[13px] font-extrabold tracking-[.01em]">
            <span className="mr-2 font-mono-rf text-[10px] text-neutral-600">{String(index + 1).padStart(2, "0")}</span>
            {song.title}
          </span>
          <span className="shrink-0 font-mono-rf text-[11px] text-neutral-700">{song.bpm} BPM</span>
        </span>
        <span className="mt-2 block">
          <ChordChips chords={song.chords} />
        </span>
      </button>
      <button
        onClick={() => {
          setBpm(song.bpm);
          setTool("metronome");
        }}
        className="border-l-2 border-divider px-3 font-mono-rf text-[10px] tracking-[.12em] text-neutral-700 hover:bg-accent-100"
        aria-label={`Set tempo to ${song.bpm} BPM and open the metronome`}
      >
        ▶ TEMPO
      </button>
    </div>
  );
}

function SongForm({
  listId,
  song,
  canMoveUp,
  canMoveDown,
  onDone,
}: {
  listId: string;
  song?: SetlistSong;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onDone: () => void;
}) {
  const addSong = useSetlistStore((s) => s.addSong);
  const updateSong = useSetlistStore((s) => s.updateSong);
  const removeSong = useSetlistStore((s) => s.removeSong);
  const moveSong = useSetlistStore((s) => s.moveSong);
  const [title, setTitle] = useState(song?.title ?? "");
  const [bpm, setBpm] = useState(String(song?.bpm ?? 120));
  const [chords, setChords] = useState(song ? formatChords(song.chords) : "");

  const save = () => {
    const input = { title, bpm: Number(bpm), chords };
    if (song) updateSong(listId, song.id, input);
    else addSong(listId, input);
    onDone();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-col gap-3 border-b-2 border-ink bg-neutral-200 px-[18px] py-4"
    >
      <div className={monoLabel}>{song ? "EDIT SONG" : "NEW SONG"}</div>
      <Field label="TITLE">
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Song title"
          className={inputClass}
        />
      </Field>
      <div className="grid grid-cols-[110px_1fr] gap-3">
        <Field label={`TEMPO (${MIN_BPM}–${MAX_BPM})`}>
          <input
            type="number"
            inputMode="numeric"
            min={MIN_BPM}
            max={MAX_BPM}
            value={bpm}
            onChange={(e) => setBpm(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="CHORDS (SPACE-SEPARATED)">
          <input
            value={chords}
            onChange={(e) => setChords(e.target.value)}
            placeholder="e.g. E5 G5 A5 D5"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className={inputClass}
          />
        </Field>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={primaryBtn}>
          {song ? "SAVE" : "ADD"}
        </button>
        <button type="button" onClick={onDone} className={outlineBtn}>
          CANCEL
        </button>
        {song && (
          <>
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={() => moveSong(listId, song.id, -1)}
              className={`${outlineBtn} disabled:opacity-40`}
              aria-label="Move song up"
            >
              ↑
            </button>
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={() => moveSong(listId, song.id, 1)}
              className={`${outlineBtn} disabled:opacity-40`}
              aria-label="Move song down"
            >
              ↓
            </button>
            <button
              type="button"
              onClick={() => {
                removeSong(listId, song.id);
                onDone();
              }}
              className="ml-auto bg-ink px-3 py-2 font-sans text-[11px] font-extrabold tracking-[.08em] text-bg"
            >
              DELETE SONG
            </button>
          </>
        )}
      </div>
    </form>
  );
}

// Placeholder for the future AI import (tempo, chords and lyrics from a
// song name). Deliberately inert: no logic behind it yet.
function ImportSongStub() {
  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        disabled
        aria-describedby="import-song-note"
        className="cursor-not-allowed border-2 border-divider px-3 py-[6px] font-sans text-[11px] font-extrabold tracking-[.08em] text-neutral-500"
      >
        IMPORT SONG
      </button>
      <span id="import-song-note" className="font-mono-rf text-[9px] tracking-[.12em] text-neutral-600">
        COMING SOON · AI FETCHES TEMPO, CHORDS AND LYRICS
      </span>
    </div>
  );
}
