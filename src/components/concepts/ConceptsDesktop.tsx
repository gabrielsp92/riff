"use client";

import { CONCEPT_TOPICS, findConcept } from "@/lib/concepts";
import { ConceptDetail, ConceptsIndex, useConceptsNavStore } from "./ConceptsParts";

// Desktop: fills DesktopShell's [196px_1fr_400px] grid — the open concept
// (default: the first one) in the main pane, topics + concepts on the right.
export function ConceptsDesktop() {
  const openId = useConceptsNavStore((s) => s.openId);
  const found = (openId && findConcept(openId)) || {
    topic: CONCEPT_TOPICS[0],
    concept: CONCEPT_TOPICS[0].concepts[0],
  };

  return (
    <>
      <ConceptDetail topic={found.topic} concept={found.concept} />
      <div className="flex min-h-0 flex-col border-l-2 border-ink">
        <ConceptsIndex highlightId={found.concept.id} />
      </div>
    </>
  );
}
