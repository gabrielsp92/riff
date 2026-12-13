import type { Locale } from "../locales";

const en = {
  musicTheory: "MUSIC THEORY",
  concepts: "CONCEPTS",
  example: "EXAMPLE",
  loading: "LOADING…",
  play: "▶ PLAY",
};

export type ConceptsMessages = typeof en;

const pt: ConceptsMessages = {
  musicTheory: "TEORIA MUSICAL",
  concepts: "CONCEITOS",
  example: "EXEMPLO",
  loading: "CARREGANDO…",
  play: "▶ TOCAR",
};

const es: ConceptsMessages = {
  musicTheory: "TEORÍA MUSICAL",
  concepts: "CONCEPTOS",
  example: "EJEMPLO",
  loading: "CARGANDO…",
  play: "▶ TOCAR",
};

export const concepts: Record<Locale, ConceptsMessages> = { en, pt, es };
