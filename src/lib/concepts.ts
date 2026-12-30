// Static reference content for the Concepts tool: topics, each holding a list
// of concepts. Add a topic or a concept by appending to CONCEPT_TOPICS — the
// UI renders whatever is here. Examples are written in C so they line up with
// the piano strip; MIDI 60 = middle C.
//
// This file holds the English text; Portuguese and Spanish live in
// concepts.text.ts, keyed by the same ids. Use getConceptTopics(locale).
import type { Locale } from "./i18n/locales";
import { CONCEPTS_TEXT } from "./concepts.text";

export type ConceptExample =
  // Notes played one after another (a scale or melody), shown together on the strip.
  | { kind: "scale"; label: string; midis: number[] }
  // Chords played one after another (a progression or cadence).
  | { kind: "chords"; label: string; chords: { name: string; midis: number[] }[] };

export interface Concept {
  id: string;
  name: string;
  /** One line shown in lists. */
  summary: string;
  /** Short facts shown as label/value rows (formula, degrees, chords…). */
  facts?: { label: string; value: string }[];
  /** Explanation paragraphs. */
  body: string[];
  example?: ConceptExample;
}

export interface ConceptTopic {
  id: string;
  name: string;
  description: string;
  concepts: Concept[];
}

const C4 = 60;
const scaleFrom = (steps: number[], root = C4) => [...steps.map((s) => root + s), root + 12];

export const CONCEPT_TOPICS: ConceptTopic[] = [
  {
    id: "greek-modes",
    name: "Greek Modes",
    description:
      "The seven modes of the major scale. Each starts on a different degree of the same set of notes, which gives each one its own colour.",
    concepts: [
      {
        id: "ionian",
        name: "Ionian",
        summary: "The major scale. Bright, stable, resolved.",
        facts: [
          { label: "DEGREE", value: "1st mode of major" },
          { label: "FORMULA", value: "1 2 3 4 5 6 7" },
          { label: "STEPS", value: "W W H W W W H" },
          { label: "IN C", value: "C D E F G A B" },
        ],
        body: [
          "Ionian is the major scale itself, and the reference the other modes are measured against.",
          "The major 3rd gives it its bright sound. The major 7th, a half step under the root, pulls strongly back home.",
          "Used in most pop, folk and children's songs.",
        ],
        example: { kind: "scale", label: "C Ionian", midis: scaleFrom([0, 2, 4, 5, 7, 9, 11]) },
      },
      {
        id: "dorian",
        name: "Dorian",
        summary: "Minor with a raised 6th. Soulful, jazzy, not too dark.",
        facts: [
          { label: "DEGREE", value: "2nd mode of major" },
          { label: "FORMULA", value: "1 2 ♭3 4 5 6 ♭7" },
          { label: "STEPS", value: "W H W W W H W" },
          { label: "IN C", value: "C D E♭ F G A B♭" },
        ],
        body: [
          "Dorian is a minor scale with a major 6th. That one note lifts the mood compared with natural minor.",
          "It is the go-to sound for minor vamps in funk, jazz and rock, often over a i7–IV7 groove.",
          "Examples: \"Oye Como Va\" and \"So What\".",
        ],
        example: { kind: "scale", label: "C Dorian", midis: scaleFrom([0, 2, 3, 5, 7, 9, 10]) },
      },
      {
        id: "phrygian",
        name: "Phrygian",
        summary: "Minor with a flat 2nd. Dark, Spanish, tense.",
        facts: [
          { label: "DEGREE", value: "3rd mode of major" },
          { label: "FORMULA", value: "1 ♭2 ♭3 4 5 ♭6 ♭7" },
          { label: "STEPS", value: "H W W W H W W" },
          { label: "IN C", value: "C D♭ E♭ F G A♭ B♭" },
        ],
        body: [
          "The ♭2, a half step above the root, is Phrygian's signature. It sounds dark and exotic.",
          "It is heard in flamenco (often with a major 3rd added, called Phrygian dominant) and in metal riffs.",
        ],
        example: { kind: "scale", label: "C Phrygian", midis: scaleFrom([0, 1, 3, 5, 7, 8, 10]) },
      },
      {
        id: "lydian",
        name: "Lydian",
        summary: "Major with a raised 4th. Dreamy, floating, cinematic.",
        facts: [
          { label: "DEGREE", value: "4th mode of major" },
          { label: "FORMULA", value: "1 2 3 ♯4 5 6 7" },
          { label: "STEPS", value: "W W W H W W H" },
          { label: "IN C", value: "C D E F♯ G A B" },
        ],
        body: [
          "Lydian is major with a ♯4. Raising that note removes the major scale's pull toward the 4th, so it feels suspended.",
          "Film composers use it for wonder and flight. It suits a I–II major-chord vamp.",
        ],
        example: { kind: "scale", label: "C Lydian", midis: scaleFrom([0, 2, 4, 6, 7, 9, 11]) },
      },
      {
        id: "mixolydian",
        name: "Mixolydian",
        summary: "Major with a flat 7th. Bluesy, rock, laid-back.",
        facts: [
          { label: "DEGREE", value: "5th mode of major" },
          { label: "FORMULA", value: "1 2 3 4 5 6 ♭7" },
          { label: "STEPS", value: "W W H W W H W" },
          { label: "IN C", value: "C D E F G A B♭" },
        ],
        body: [
          "Mixolydian is major with a ♭7, the scale that fits a dominant 7th chord.",
          "The ♭VII–I move (B♭ to C) is everywhere in classic rock. Think \"Sweet Home Alabama\" or \"Norwegian Wood\".",
        ],
        example: { kind: "scale", label: "C Mixolydian", midis: scaleFrom([0, 2, 4, 5, 7, 9, 10]) },
      },
      {
        id: "aeolian",
        name: "Aeolian",
        summary: "The natural minor scale. Sad, serious, epic.",
        facts: [
          { label: "DEGREE", value: "6th mode of major" },
          { label: "FORMULA", value: "1 2 ♭3 4 5 ♭6 ♭7" },
          { label: "STEPS", value: "W H W W H W W" },
          { label: "IN C", value: "C D E♭ F G A♭ B♭" },
        ],
        body: [
          "Aeolian is the natural minor scale, the relative minor of a major key (A minor is the relative minor of C).",
          "The ♭6 gives it its melancholy weight compared with Dorian. The i–♭VI–♭VII progression is a staple of rock and film music.",
        ],
        example: { kind: "scale", label: "C Aeolian", midis: scaleFrom([0, 2, 3, 5, 7, 8, 10]) },
      },
      {
        id: "locrian",
        name: "Locrian",
        summary: "Flat 2nd and flat 5th. Unstable, rarely the home key.",
        facts: [
          { label: "DEGREE", value: "7th mode of major" },
          { label: "FORMULA", value: "1 ♭2 ♭3 4 ♭5 ♭6 ♭7" },
          { label: "STEPS", value: "H W W H W W W" },
          { label: "IN C", value: "C D♭ E♭ F G♭ A♭ B♭" },
        ],
        body: [
          "Locrian is the only mode with a diminished 5th, so its tonic chord is diminished and never sounds at rest.",
          "Few songs stay in it. It is mostly used over m7♭5 (half-diminished) chords in jazz, and in some heavy metal.",
        ],
        example: { kind: "scale", label: "C Locrian", midis: scaleFrom([0, 1, 3, 5, 6, 8, 10]) },
      },
    ],
  },
  {
    id: "functional-harmony",
    name: "Functional Harmony",
    description:
      "Chords in a key do one of three jobs: rest (tonic), move away (subdominant) or create tension that wants to resolve (dominant).",
    concepts: [
      {
        id: "tonic",
        name: "Tonic",
        summary: "Home. The chord where tension resolves.",
        facts: [
          { label: "CHORDS", value: "I · iii · vi" },
          { label: "IN C", value: "C · Em · Am" },
        ],
        body: [
          "The tonic function is stability. The I chord is home base. Songs usually start and end there.",
          "The vi and iii chords share two notes with I, so they can stand in for it with a softer or darker colour. Going to vi instead of I is a deceptive cadence.",
        ],
        example: {
          kind: "chords",
          label: "I – vi – iii – I",
          chords: [
            { name: "C", midis: [60, 64, 67] },
            { name: "Am", midis: [57, 60, 64] },
            { name: "Em", midis: [59, 64, 67] },
            { name: "C", midis: [60, 64, 67] },
          ],
        },
      },
      {
        id: "subdominant",
        name: "Subdominant",
        summary: "Departure. Moves away from home and toward the dominant.",
        facts: [
          { label: "CHORDS", value: "IV · ii" },
          { label: "IN C", value: "F · Dm" },
        ],
        body: [
          "Subdominant chords move the music away from home without much tension. They are often the step before the dominant.",
          "ii and IV share two notes, so they swap freely. ii–V–I is the most common progression in jazz.",
          "IV going straight back to I is the plagal \"amen\" cadence.",
        ],
        example: {
          kind: "chords",
          label: "I – IV – I (plagal)",
          chords: [
            { name: "C", midis: [60, 64, 67] },
            { name: "F", midis: [60, 65, 69] },
            { name: "C", midis: [60, 64, 67] },
          ],
        },
      },
      {
        id: "dominant",
        name: "Dominant",
        summary: "Tension. Pulls strongly back to the tonic.",
        facts: [
          { label: "CHORDS", value: "V · V7 · vii°" },
          { label: "IN C", value: "G · G7 · B°" },
        ],
        body: [
          "The dominant creates the strongest pull home. In V7 the 3rd (the leading tone, B) wants to rise to C, and the 7th (F) wants to fall to E.",
          "Those two notes form a tritone, the unstable interval that drives the resolution. vii° holds the same tritone, so it works as a dominant too.",
          "V–I is the perfect (authentic) cadence, the strongest ending in tonal music.",
        ],
        example: {
          kind: "chords",
          label: "ii – V7 – I",
          chords: [
            { name: "Dm", midis: [62, 65, 69] },
            { name: "G7", midis: [59, 62, 65, 67] },
            { name: "C", midis: [60, 64, 67] },
          ],
        },
      },
    ],
  },
];

const localized = new Map<Locale, ConceptTopic[]>();

/** CONCEPT_TOPICS with names, summaries, facts and explanations in `locale`. */
export function getConceptTopics(locale: Locale = "en"): ConceptTopic[] {
  const text = CONCEPTS_TEXT[locale];
  if (!text) return CONCEPT_TOPICS;
  let topics = localized.get(locale);
  if (!topics) {
    topics = CONCEPT_TOPICS.map((topic) => {
      const tt = text.topics[topic.id];
      if (!tt) return topic;
      return {
        ...topic,
        name: tt.name,
        description: tt.description,
        concepts: topic.concepts.map((concept) => {
          const ct = tt.concepts[concept.id];
          if (!ct) return concept;
          return {
            ...concept,
            name: ct.name,
            summary: ct.summary,
            body: ct.body,
            facts: concept.facts?.map((f, i) => ({
              label: text.factLabels[f.label] ?? f.label,
              value: ct.facts?.[i] ?? f.value,
            })),
            example: concept.example && ct.example ? { ...concept.example, label: ct.example } : concept.example,
          };
        }),
      };
    });
    localized.set(locale, topics);
  }
  return topics;
}

export function findConcept(
  conceptId: string,
  locale: Locale = "en"
): { topic: ConceptTopic; concept: Concept } | null {
  for (const topic of getConceptTopics(locale)) {
    const concept = topic.concepts.find((c) => c.id === conceptId);
    if (concept) return { topic, concept };
  }
  return null;
}

/** Every distinct note in an example, low to high, for the piano strip. */
export function exampleMidis(example: ConceptExample): number[] {
  const all = example.kind === "scale" ? example.midis : example.chords.flatMap((c) => c.midis);
  return Array.from(new Set(all)).sort((a, b) => a - b);
}
