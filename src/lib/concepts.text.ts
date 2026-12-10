// Portuguese and Spanish text for the Concepts tool (concepts.ts holds the
// English and the structure: ids, examples, MIDI). Keyed by topic and
// concept id. `facts` replaces the fact values in order; `example` replaces
// the example's label. Note names (C, E♭, B°) stay in letter notation.
import type { Locale } from "./i18n/locales";

export interface ConceptText {
  name: string;
  summary: string;
  body: string[];
  facts?: string[];
  example?: string;
}

export interface TopicText {
  name: string;
  description: string;
  concepts: Record<string, ConceptText>;
}

export interface ConceptsText {
  factLabels: Record<string, string>;
  topics: Record<string, TopicText>;
}

const pt: ConceptsText = {
  factLabels: { DEGREE: "GRAU", FORMULA: "FÓRMULA", STEPS: "TONS", "IN C": "EM C", CHORDS: "ACORDES" },
  topics: {
    "greek-modes": {
      name: "Modos gregos",
      description:
        "Os sete modos da escala maior. Cada um começa em um grau diferente do mesmo conjunto de notas, o que dá a cada um sua própria cor.",
      concepts: {
        ionian: {
          name: "Jônio",
          summary: "A escala maior. Brilhante, estável, resolvida.",
          facts: ["1º modo da maior", "1 2 3 4 5 6 7", "T T S T T T S", "C D E F G A B"],
          body: [
            "O jônio é a própria escala maior, e a referência com que os outros modos são comparados.",
            "A 3ª maior dá o som brilhante. A 7ª maior, meio tom abaixo da fundamental, puxa com força de volta para casa.",
            "Usado na maioria das músicas pop, folk e infantis.",
          ],
          example: "C jônio",
        },
        dorian: {
          name: "Dórico",
          summary: "Menor com a 6ª elevada. Soul, jazzístico, não muito sombrio.",
          facts: ["2º modo da maior", "1 2 ♭3 4 5 6 ♭7", "T S T T T S T", "C D E♭ F G A B♭"],
          body: [
            "O dórico é uma escala menor com 6ª maior. Essa única nota deixa o clima mais leve que o da menor natural.",
            "É o som preferido para vamps menores no funk, no jazz e no rock, muitas vezes sobre um groove i7–IV7.",
            "Exemplos: \"Oye Como Va\" e \"So What\".",
          ],
          example: "C dórico",
        },
        phrygian: {
          name: "Frígio",
          summary: "Menor com a 2ª abaixada. Sombrio, espanhol, tenso.",
          facts: ["3º modo da maior", "1 ♭2 ♭3 4 5 ♭6 ♭7", "S T T T S T T", "C D♭ E♭ F G A♭ B♭"],
          body: [
            "A ♭2, meio tom acima da fundamental, é a marca do frígio. Soa sombria e exótica.",
            "Aparece no flamenco (muitas vezes com uma 3ª maior acrescentada, o chamado frígio dominante) e em riffs de metal.",
          ],
          example: "C frígio",
        },
        lydian: {
          name: "Lídio",
          summary: "Maior com a 4ª elevada. Sonhador, flutuante, cinematográfico.",
          facts: ["4º modo da maior", "1 2 3 ♯4 5 6 7", "T T T S T T S", "C D E F♯ G A B"],
          body: [
            "O lídio é maior com ♯4. Elevar essa nota tira a atração da escala maior em direção à 4ª, então ele soa suspenso.",
            "Compositores de trilha sonora o usam para encantamento e voo. Combina com um vamp de acordes maiores I–II.",
          ],
          example: "C lídio",
        },
        mixolydian: {
          name: "Mixolídio",
          summary: "Maior com a 7ª abaixada. Blues, rock, descontraído.",
          facts: ["5º modo da maior", "1 2 3 4 5 6 ♭7", "T T S T T S T", "C D E F G A B♭"],
          body: [
            "O mixolídio é maior com ♭7, a escala que encaixa num acorde dominante com 7.",
            "O movimento ♭VII–I (B♭ para C) está em todo lugar no rock clássico. Pense em \"Sweet Home Alabama\" ou \"Norwegian Wood\".",
          ],
          example: "C mixolídio",
        },
        aeolian: {
          name: "Eólio",
          summary: "A escala menor natural. Triste, séria, épica.",
          facts: ["6º modo da maior", "1 2 ♭3 4 5 ♭6 ♭7", "T S T T S T T", "C D E♭ F G A♭ B♭"],
          body: [
            "O eólio é a escala menor natural, a relativa menor de uma tonalidade maior (A menor é a relativa menor de C).",
            "A ♭6 dá o peso melancólico em comparação com o dórico. A progressão i–♭VI–♭VII é um clássico do rock e das trilhas de cinema.",
          ],
          example: "C eólio",
        },
        locrian: {
          name: "Lócrio",
          summary: "2ª e 5ª abaixadas. Instável, raramente é a tonalidade principal.",
          facts: ["7º modo da maior", "1 ♭2 ♭3 4 ♭5 ♭6 ♭7", "S T T S T T T", "C D♭ E♭ F G♭ A♭ B♭"],
          body: [
            "O lócrio é o único modo com 5ª diminuta, então seu acorde de tônica é diminuto e nunca soa em repouso.",
            "Poucas músicas ficam nele. É usado principalmente sobre acordes m7♭5 (meio-diminutos) no jazz, e em parte do heavy metal.",
          ],
          example: "C lócrio",
        },
      },
    },
    "functional-harmony": {
      name: "Harmonia funcional",
      description:
        "Os acordes de uma tonalidade fazem um de três trabalhos: repousar (tônica), se afastar (subdominante) ou criar uma tensão que quer resolver (dominante).",
      concepts: {
        tonic: {
          name: "Tônica",
          summary: "Casa. O acorde onde a tensão resolve.",
          body: [
            "A função de tônica é a estabilidade. O acorde I é a base. As músicas costumam começar e terminar nele.",
            "Os acordes vi e iii compartilham duas notas com o I, então podem substituí-lo com uma cor mais suave ou mais escura. Ir para o vi em vez do I é uma cadência deceptiva.",
          ],
        },
        subdominant: {
          name: "Subdominante",
          summary: "Partida. Sai de casa e vai em direção à dominante.",
          body: [
            "Os acordes subdominantes afastam a música de casa sem muita tensão. Costumam ser o passo antes da dominante.",
            "ii e IV compartilham duas notas, então se trocam livremente. ii–V–I é a progressão mais comum do jazz.",
            "O IV voltando direto para o I é a cadência plagal do \"amém\".",
          ],
          example: "I – IV – I (plagal)",
        },
        dominant: {
          name: "Dominante",
          summary: "Tensão. Puxa com força de volta para a tônica.",
          body: [
            "A dominante cria a atração mais forte para casa. No V7, a 3ª (a sensível, B) quer subir para C, e a 7ª (F) quer descer para E.",
            "Essas duas notas formam um trítono, o intervalo instável que impulsiona a resolução. O vii° tem o mesmo trítono, então também funciona como dominante.",
            "V–I é a cadência perfeita (autêntica), o final mais forte da música tonal.",
          ],
        },
      },
    },
  },
};

const es: ConceptsText = {
  factLabels: { DEGREE: "GRADO", FORMULA: "FÓRMULA", STEPS: "PASOS", "IN C": "EN C", CHORDS: "ACORDES" },
  topics: {
    "greek-modes": {
      name: "Modos griegos",
      description:
        "Los siete modos de la escala mayor. Cada uno empieza en un grado distinto del mismo conjunto de notas, lo que le da a cada uno su propio color.",
      concepts: {
        ionian: {
          name: "Jónico",
          summary: "La escala mayor. Brillante, estable, resuelta.",
          facts: ["1er modo de la mayor", "1 2 3 4 5 6 7", "T T S T T T S", "C D E F G A B"],
          body: [
            "El jónico es la propia escala mayor, y la referencia con la que se comparan los demás modos.",
            "La 3ª mayor le da su sonido brillante. La 7ª mayor, medio tono por debajo de la fundamental, tira con fuerza de vuelta a casa.",
            "Se usa en la mayoría de las canciones pop, folk e infantiles.",
          ],
          example: "C jónico",
        },
        dorian: {
          name: "Dórico",
          summary: "Menor con la 6ª elevada. Soul, jazzero, no demasiado oscuro.",
          facts: ["2º modo de la mayor", "1 2 ♭3 4 5 6 ♭7", "T S T T T S T", "C D E♭ F G A B♭"],
          body: [
            "El dórico es una escala menor con 6ª mayor. Esa sola nota levanta el ánimo frente a la menor natural.",
            "Es el sonido de referencia para vamps menores en el funk, el jazz y el rock, a menudo sobre un groove i7–IV7.",
            "Ejemplos: \"Oye Como Va\" y \"So What\".",
          ],
          example: "C dórico",
        },
        phrygian: {
          name: "Frigio",
          summary: "Menor con la 2ª bajada. Oscuro, español, tenso.",
          facts: ["3er modo de la mayor", "1 ♭2 ♭3 4 5 ♭6 ♭7", "S T T T S T T", "C D♭ E♭ F G A♭ B♭"],
          body: [
            "La ♭2, medio tono por encima de la fundamental, es la seña del frigio. Suena oscura y exótica.",
            "Se escucha en el flamenco (a menudo con una 3ª mayor añadida, el llamado frigio dominante) y en riffs de metal.",
          ],
          example: "C frigio",
        },
        lydian: {
          name: "Lidio",
          summary: "Mayor con la 4ª elevada. Soñador, flotante, cinematográfico.",
          facts: ["4º modo de la mayor", "1 2 3 ♯4 5 6 7", "T T T S T T S", "C D E F♯ G A B"],
          body: [
            "El lidio es mayor con ♯4. Elevar esa nota quita la atracción de la escala mayor hacia la 4ª, así que suena suspendido.",
            "Los compositores de cine lo usan para el asombro y el vuelo. Le va bien un vamp de acordes mayores I–II.",
          ],
          example: "C lidio",
        },
        mixolydian: {
          name: "Mixolidio",
          summary: "Mayor con la 7ª bajada. Bluesero, rockero, relajado.",
          facts: ["5º modo de la mayor", "1 2 3 4 5 6 ♭7", "T T S T T S T", "C D E F G A B♭"],
          body: [
            "El mixolidio es mayor con ♭7, la escala que encaja con un acorde de dominante 7.",
            "El movimiento ♭VII–I (B♭ a C) está por todas partes en el rock clásico. Piensa en \"Sweet Home Alabama\" o \"Norwegian Wood\".",
          ],
          example: "C mixolidio",
        },
        aeolian: {
          name: "Eólico",
          summary: "La escala menor natural. Triste, seria, épica.",
          facts: ["6º modo de la mayor", "1 2 ♭3 4 5 ♭6 ♭7", "T S T T S T T", "C D E♭ F G A♭ B♭"],
          body: [
            "El eólico es la escala menor natural, el relativo menor de una tonalidad mayor (A menor es el relativo menor de C).",
            "La ♭6 le da su peso melancólico frente al dórico. La progresión i–♭VI–♭VII es un clásico del rock y de la música de cine.",
          ],
          example: "C eólico",
        },
        locrian: {
          name: "Locrio",
          summary: "2ª y 5ª bajadas. Inestable, casi nunca es la tonalidad principal.",
          facts: ["7º modo de la mayor", "1 ♭2 ♭3 4 ♭5 ♭6 ♭7", "S T T S T T T", "C D♭ E♭ F G♭ A♭ B♭"],
          body: [
            "El locrio es el único modo con 5ª disminuida, así que su acorde de tónica es disminuido y nunca suena en reposo.",
            "Pocas canciones se quedan en él. Se usa sobre todo sobre acordes m7♭5 (semidisminuidos) en el jazz, y en algo de heavy metal.",
          ],
          example: "C locrio",
        },
      },
    },
    "functional-harmony": {
      name: "Armonía funcional",
      description:
        "Los acordes de una tonalidad cumplen uno de tres papeles: reposar (tónica), alejarse (subdominante) o crear una tensión que quiere resolver (dominante).",
      concepts: {
        tonic: {
          name: "Tónica",
          summary: "Casa. El acorde donde la tensión resuelve.",
          body: [
            "La función de tónica es la estabilidad. El acorde I es la base. Las canciones suelen empezar y terminar en él.",
            "Los acordes vi e iii comparten dos notas con el I, así que pueden sustituirlo con un color más suave o más oscuro. Ir al vi en lugar del I es una cadencia rota.",
          ],
        },
        subdominant: {
          name: "Subdominante",
          summary: "Partida. Se aleja de casa y va hacia la dominante.",
          body: [
            "Los acordes de subdominante alejan la música de casa sin mucha tensión. Suelen ser el paso previo a la dominante.",
            "ii y IV comparten dos notas, así que se intercambian libremente. ii–V–I es la progresión más común del jazz.",
            "El IV volviendo directo al I es la cadencia plagal del \"amén\".",
          ],
          example: "I – IV – I (plagal)",
        },
        dominant: {
          name: "Dominante",
          summary: "Tensión. Tira con fuerza de vuelta a la tónica.",
          body: [
            "La dominante crea la atracción más fuerte hacia casa. En el V7, la 3ª (la sensible, B) quiere subir a C, y la 7ª (F) quiere bajar a E.",
            "Esas dos notas forman un tritono, el intervalo inestable que impulsa la resolución. El vii° tiene el mismo tritono, así que también funciona como dominante.",
            "V–I es la cadencia perfecta (auténtica), el final más fuerte de la música tonal.",
          ],
        },
      },
    },
  },
};

export const CONCEPTS_TEXT: Partial<Record<Locale, ConceptsText>> = { pt, es };
