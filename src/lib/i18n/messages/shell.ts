import type { Locale } from "../locales";
import type { ToolId } from "../../tools";

type ToolText = { mobile: string; desktop: string; chip: string; description: string };

const en = {
  appTitle: "RIFF — Practice",
  tools: {
    tuner: { mobile: "TUNE", desktop: "TUNER", chip: "TUNER", description: "Chromatic tuner." },
    metronome: { mobile: "TEMPO", desktop: "METRONOME", chip: "METRONOME", description: "Click track and tempo trainer." },
    games: { mobile: "GAMES", desktop: "GAMES", chip: "EAR GAMES", description: "Ear-training games." },
    sheets: { mobile: "SHEETS", desktop: "CHORD SHEETS", chip: "CHORD SHEET", description: "Chord sheets with tab and piano voicings." },
    setlist: { mobile: "SETS", desktop: "SET LISTS", chip: "SET LIST", description: "Your set lists: each song's tempo and chords, feeding the Tempo page." },
    concepts: { mobile: "CONCEPTS", desktop: "CONCEPTS", chip: "CONCEPTS", description: "Music theory explained: modes, harmony and more." },
    loop: { mobile: "LOOP", desktop: "LOOP STATION", chip: "LOOP STATION", description: "Layer loops over a click. Not built yet." },
    beats: { mobile: "BEATS", desktop: "BEAT MAKER", chip: "BEAT MAKER", description: "Step-sequence drum patterns. Not built yet." },
  } as Record<ToolId, ToolText>,
  menu: "MENU",
  moreTools: "MORE TOOLS",
  aboutCredits: "ABOUT & CREDITS",
  creditsPrivacy: "RIFF is a practice app that runs entirely on your device. Nothing you do is uploaded.",
  creditsPianoPrefix: "Piano sound:",
  creditsPianoBy: "by Alexander Holm, licensed",
  creditsPianoSuffix: ". Samples are from the Tone.js audio repository, unmodified.",
  practiceDesk: "PRACTICE DESK",
  installApp: "INSTALL APP",
  session: (s: string) => `SESSION: ${s}`,
  sessionEarTraining: "EAR TRAINING",
  sessionTheory: "THEORY",
  sessionNoActiveSet: "NO ACTIVE SET",
  hintMetronome: ["Space starts and stops the click. ", " and ", " nudge tempo by one BPM."],
  hintGeneral: ["Keyboard: ", " switches tool, ", " starts the click."],
  hintSpace: "space",
  notBuiltYet: "NOT BUILT YET",
  notBuiltBody: "This tool isn't built yet. Tuner, Metronome, Games and Chord Sheets are ready to use.",
};

export type ShellMessages = typeof en;

const pt: ShellMessages = {
  appTitle: "RIFF — Prática",
  tools: {
    tuner: { mobile: "AFINAR", desktop: "AFINADOR", chip: "AFINADOR", description: "Afinador cromático." },
    metronome: { mobile: "TEMPO", desktop: "METRÔNOMO", chip: "METRÔNOMO", description: "Clique e treinador de andamento." },
    games: { mobile: "JOGOS", desktop: "JOGOS", chip: "JOGOS DE OUVIDO", description: "Jogos de percepção musical." },
    sheets: { mobile: "CIFRAS", desktop: "CIFRAS", chip: "CIFRA", description: "Cifras com tablatura e voicings de piano." },
    setlist: { mobile: "SETS", desktop: "SET LISTS", chip: "SET LIST", description: "Seus set lists: andamento e acordes de cada música, alimentando a página Tempo." },
    concepts: { mobile: "TEORIA", desktop: "CONCEITOS", chip: "CONCEITOS", description: "Teoria musical explicada: modos, harmonia e mais." },
    loop: { mobile: "LOOP", desktop: "LOOP STATION", chip: "LOOP STATION", description: "Sobreponha loops sobre um clique. Ainda não disponível." },
    beats: { mobile: "BATIDAS", desktop: "BATERIA", chip: "BATERIA", description: "Padrões de bateria em sequenciador. Ainda não disponível." },
  },
  menu: "MENU",
  moreTools: "MAIS FERRAMENTAS",
  aboutCredits: "SOBRE & CRÉDITOS",
  creditsPrivacy: "O RIFF é um app de prática que roda inteiramente no seu dispositivo. Nada do que você faz é enviado.",
  creditsPianoPrefix: "Som de piano:",
  creditsPianoBy: "de Alexander Holm, licença",
  creditsPianoSuffix: ". As amostras vêm do repositório de áudio do Tone.js, sem modificações.",
  practiceDesk: "MESA DE PRÁTICA",
  installApp: "INSTALAR APP",
  session: (s: string) => `SESSÃO: ${s}`,
  sessionEarTraining: "PERCEPÇÃO",
  sessionTheory: "TEORIA",
  sessionNoActiveSet: "SEM SET ATIVO",
  hintMetronome: ["Espaço liga e desliga o clique. ", " e ", " ajustam o andamento em 1 BPM."],
  hintGeneral: ["Teclado: ", " troca a ferramenta, ", " liga o clique."],
  hintSpace: "espaço",
  notBuiltYet: "AINDA NÃO DISPONÍVEL",
  notBuiltBody: "Esta ferramenta ainda não foi construída. Afinador, Metrônomo, Jogos e Cifras já estão prontos.",
};

const es: ShellMessages = {
  appTitle: "RIFF — Práctica",
  tools: {
    tuner: { mobile: "AFINAR", desktop: "AFINADOR", chip: "AFINADOR", description: "Afinador cromático." },
    metronome: { mobile: "TEMPO", desktop: "METRÓNOMO", chip: "METRÓNOMO", description: "Clic y entrenador de tempo." },
    games: { mobile: "JUEGOS", desktop: "JUEGOS", chip: "JUEGOS DE OÍDO", description: "Juegos de entrenamiento auditivo." },
    sheets: { mobile: "HOJAS", desktop: "CANCIONEROS", chip: "CANCIONERO", description: "Hojas de acordes con tablatura y voicings de piano." },
    setlist: { mobile: "SETS", desktop: "SET LISTS", chip: "SET LIST", description: "Tus set lists: tempo y acordes de cada canción, que alimentan la página Tempo." },
    concepts: { mobile: "TEORÍA", desktop: "CONCEPTOS", chip: "CONCEPTOS", description: "Teoría musical explicada: modos, armonía y más." },
    loop: { mobile: "LOOP", desktop: "LOOP STATION", chip: "LOOP STATION", description: "Superpone loops sobre un clic. Aún no disponible." },
    beats: { mobile: "RITMOS", desktop: "BATERÍA", chip: "BATERÍA", description: "Patrones de batería por pasos. Aún no disponible." },
  },
  menu: "MENÚ",
  moreTools: "MÁS HERRAMIENTAS",
  aboutCredits: "ACERCA DE & CRÉDITOS",
  creditsPrivacy: "RIFF es una app de práctica que funciona totalmente en tu dispositivo. Nada de lo que haces se sube.",
  creditsPianoPrefix: "Sonido de piano:",
  creditsPianoBy: "de Alexander Holm, licencia",
  creditsPianoSuffix: ". Las muestras provienen del repositorio de audio de Tone.js, sin modificar.",
  practiceDesk: "MESA DE PRÁCTICA",
  installApp: "INSTALAR APP",
  session: (s: string) => `SESIÓN: ${s}`,
  sessionEarTraining: "OÍDO",
  sessionTheory: "TEORÍA",
  sessionNoActiveSet: "SIN SET ACTIVO",
  hintMetronome: ["Espacio inicia y detiene el clic. ", " y ", " ajustan el tempo en 1 BPM."],
  hintGeneral: ["Teclado: ", " cambia de herramienta, ", " inicia el clic."],
  hintSpace: "espacio",
  notBuiltYet: "AÚN NO DISPONIBLE",
  notBuiltBody: "Esta herramienta aún no está construida. Afinador, Metrónomo, Juegos y Cancioneros ya están listos.",
};

export const shell: Record<Locale, ShellMessages> = { en, pt, es };
