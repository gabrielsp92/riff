"use client";

import { findConcept, getConceptTopics } from "@/lib/concepts";
import { useLocale } from "@/lib/i18n";
import { ConceptDetail, ConceptsIndex, useConceptsNavStore } from "./ConceptsParts";

// Desktop: fills DesktopShell's [196px_1fr_400px] grid — the open concept
// (default: the first one) in the main pane, topics + concepts on the right.
export function ConceptsDesktop() {
  const locale = useLocale();
  const openId = useConceptsNavStore((s) => s.openId);
  const topics = getConceptTopics(locale);
  const found = (openId && findConcept(openId, locale)) || {
    topic: topics[0],
    concept: topics[0].concepts[0],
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
