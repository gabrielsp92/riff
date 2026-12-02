"use client";

import { useState } from "react";
import { create } from "zustand";
import { ensureContext } from "@/lib/audioContext";
import { loadPiano, playNote, stopAll } from "@/lib/ear/sampler";
import { Concept, CONCEPT_TOPICS, ConceptExample, ConceptTopic, exampleMidis } from "@/lib/concepts";
import { PianoStrip } from "../shared/PianoStrip";

// Which concept is open, and which topics the user has expanded or
// collapsed. A tiny store (not local state) so both survive switching tools.
// A topic the user hasn't toggled starts expanded only if it holds the
// highlighted concept.
export const useConceptsNavStore = create<{
  openId: string | null;
  expanded: Record<string, boolean>;
  open: (id: string | null) => void;
  setExpanded: (topicId: string, value: boolean) => void;
}>((set) => ({
  openId: null,
  expanded: {},
  open: (openId) => set({ openId }),
  setExpanded: (topicId, value) => set((s) => ({ expanded: { ...s.expanded, [topicId]: value } })),
}));

const primaryBtn =
  "bg-accent px-3 py-2 font-sans text-[11px] font-extrabold tracking-[.08em] text-white hover:bg-accent-600 active:bg-accent-700 disabled:opacity-60";
const outlineBtn =
  "border-2 border-ink px-3 py-[6px] font-sans text-[11px] font-extrabold tracking-[.08em] hover:bg-accent-100 active:bg-accent-200";
const monoLabel = "font-mono-rf text-[10px] tracking-[.12em] text-neutral-700";

// ---------------------------------------------------------------------------
// Index: topics, each with its concepts.
// ---------------------------------------------------------------------------

export function ConceptsIndex({ highlightId }: { highlightId?: string | null }) {
  const open = useConceptsNavStore((s) => s.open);
  const expanded = useConceptsNavStore((s) => s.expanded);
  const setExpanded = useConceptsNavStore((s) => s.setExpanded);

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="border-b-2 border-ink px-[18px] py-4">
        <div className={monoLabel}>MUSIC THEORY</div>
        <span className="font-sans text-[22px] font-extrabold tracking-[-.02em]">CONCEPTS</span>
      </div>
      {CONCEPT_TOPICS.map((topic) => (
        <TopicSection
          key={topic.id}
          topic={topic}
          highlightId={highlightId}
          onOpen={open}
          isOpen={expanded[topic.id] ?? topic.concepts.some((c) => c.id === highlightId)}
          onToggle={(value) => setExpanded(topic.id, value)}
        />
      ))}
    </div>
  );
}

function TopicSection({
  topic,
  highlightId,
  onOpen,
  isOpen,
  onToggle,
}: {
  topic: ConceptTopic;
  highlightId?: string | null;
  onOpen: (id: string) => void;
  isOpen: boolean;
  onToggle: (value: boolean) => void;
}) {
  const panelId = `concepts-topic-${topic.id}`;
  return (
    <section className="border-b-2 border-ink">
      <h2>
        <button
          onClick={() => onToggle(!isOpen)}
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 px-[18px] py-3 text-left hover:bg-accent-100"
        >
          <span>
            <span className="block font-sans text-[15px] font-extrabold tracking-[.04em]">
              {topic.name.toUpperCase()}
            </span>
            <span className={monoLabel}>
              {topic.concepts.length} CONCEPT{topic.concepts.length === 1 ? "" : "S"}
            </span>
          </span>
          <span aria-hidden className="font-sans text-[20px] font-extrabold leading-none">
            {isOpen ? "−" : "+"}
          </span>
        </button>
      </h2>
      {isOpen && (
        <div id={panelId}>
          <p className="px-[18px] pb-3 text-[12px] leading-[1.5] text-neutral-700">{topic.description}</p>
          <ul>
            {topic.concepts.map((c) => {
              const active = c.id === highlightId;
              return (
                <li key={c.id}>
                  <button
                    onClick={() => onOpen(c.id)}
                    className={`flex min-h-[52px] w-full flex-col border-t-2 border-divider px-[18px] py-[10px] text-left ${
                      active ? "bg-accent text-white" : "hover:bg-accent-100"
                    }`}
                  >
                    <span className="font-sans text-[14px] font-extrabold">{c.name}</span>
                    <span className={`text-[12px] ${active ? "text-white" : "text-neutral-700"}`}>{c.summary}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Detail: one concept.
// ---------------------------------------------------------------------------

export function ConceptDetail({
  topic,
  concept,
  onBack,
}: {
  topic: ConceptTopic;
  concept: Concept;
  onBack?: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="border-b-2 border-ink px-[22px] py-4">
        {onBack && (
          <button onClick={onBack} className={`${outlineBtn} mb-3`}>
            ← CONCEPTS
          </button>
        )}
        <div className={monoLabel}>{topic.name.toUpperCase()}</div>
        <h1 className="mt-1 font-sans text-[30px] font-extrabold leading-none tracking-[-.02em]">{concept.name}</h1>
        <p className="mt-2 text-[14px] text-neutral-800">{concept.summary}</p>
      </div>

      {concept.facts && concept.facts.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] border-b-2 border-ink">
          {concept.facts.map((f, i) => (
            <div key={f.label} className="contents">
              <dt className={`${monoLabel} px-[22px] py-[10px] ${i > 0 ? "border-t-2 border-divider" : ""}`}>{f.label}</dt>
              <dd
                className={`font-mono-rf py-[10px] pr-[22px] text-[13px] ${i > 0 ? "border-t-2 border-divider" : ""}`}
              >
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      )}

      {concept.example && <ExamplePanel key={concept.id} example={concept.example} />}

      <div className="flex max-w-[620px] flex-col gap-3 px-[22px] py-5 text-[14px] leading-[1.6] text-neutral-800">
        {concept.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

function ExamplePanel({ example }: { example: ConceptExample }) {
  const [loading, setLoading] = useState(false);

  const play = async () => {
    ensureContext();
    setLoading(true);
    await loadPiano();
    setLoading(false);
    playExample(example);
  };

  return (
    <div className="flex flex-col gap-3 border-b-2 border-ink px-[22px] py-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className={monoLabel}>EXAMPLE</div>
          <div className="font-sans text-[15px] font-extrabold">{example.label}</div>
        </div>
        <button onClick={play} disabled={loading} className={primaryBtn}>
          {loading ? "LOADING…" : "▶ PLAY"}
        </button>
      </div>
      {example.kind === "chords" && (
        <div className="flex flex-wrap gap-[2px]">
          {example.chords.map((c, i) => (
            <span key={i} className="font-mono-rf border-2 border-ink px-2 py-1 text-[12px]">
              {c.name}
            </span>
          ))}
        </div>
      )}
      <PianoStrip midis={exampleMidis(example)} height={70} />
    </div>
  );
}

function playExample(example: ConceptExample) {
  stopAll();
  const t0 = ensureContext().currentTime + 0.03;
  if (example.kind === "scale") {
    example.midis.forEach((m, i) => playNote(m, t0 + i * 0.32, 0.5, 0.6));
    return;
  }
  example.chords.forEach((chord, i) => {
    const vel = Math.min(0.6, 1.6 / chord.midis.length);
    chord.midis.forEach((m) => playNote(m, t0 + i * 1.1, 1.0, vel));
  });
}
