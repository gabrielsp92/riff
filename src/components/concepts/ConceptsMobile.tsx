"use client";

import { findConcept } from "@/lib/concepts";
import { useLocale } from "@/lib/i18n";
import { ConceptDetail, ConceptsIndex, useConceptsNavStore } from "./ConceptsParts";

// Mobile: the topic/concept index, or one concept full-screen.
export function ConceptsMobile() {
  const locale = useLocale();
  const openId = useConceptsNavStore((s) => s.openId);
  const open = useConceptsNavStore((s) => s.open);
  const found = openId ? findConcept(openId, locale) : null;

  if (found) return <ConceptDetail topic={found.topic} concept={found.concept} onBack={() => open(null)} />;
  return <ConceptsIndex />;
}
