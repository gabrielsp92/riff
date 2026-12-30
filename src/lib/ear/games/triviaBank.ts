// Hand-written functional-harmony trivia. `options[answer]` is correct.
// Multiple-choice options are shuffled at play time; true/false keep order.
// Questions whose answer depends on a key are NOT written here — those come
// from the generators in trivia.ts so their answers are computed.
//
// The English text lives here; Portuguese and Spanish live in
// triviaBank.text.{pt,es}.ts, keyed by item id, with the same option order
// (so `answer` is shared across languages).
import type { Locale } from "../../i18n/locales";
import { ear } from "../../i18n/messages/ear";
import { TRIVIA_TEXT_PT } from "./triviaBank.text.pt";
import { TRIVIA_TEXT_ES } from "./triviaBank.text.es";

export type TriviaTopic =
  | "Scales"
  | "Intervals"
  | "Chords"
  | "Keys"
  | "Functions"
  | "Cadences"
  | "Diatonic"
  | "Minor keys"
  | "Secondary dominants"
  | "Borrowed chords"
  | "Substitution"
  | "Modes"
  | "Modulation";

export interface TriviaItem {
  id: string;
  level: 1 | 2 | 3;
  topic: TriviaTopic;
  question: string;
  options: string[];
  answer: number;
  explain: string;
  shuffle: boolean;
  /** True/false items: the bare statement, without the "True or false:" prefix. */
  statement?: string;
}

/** Translated text of one bank item: multiple choice (q/o) or true/false (s). */
export type TriviaText = { q: string; o: string[]; e: string } | { s: string; e: string };

function mc(
  id: string,
  level: 1 | 2 | 3,
  topic: TriviaTopic,
  question: string,
  options: [string, string, string, string],
  explain: string
): TriviaItem {
  return { id, level, topic, question, options, answer: 0, explain, shuffle: true };
}

function tf(id: string, level: 1 | 2 | 3, topic: TriviaTopic, statement: string, truth: boolean, explain: string): TriviaItem {
  return {
    id,
    level,
    topic,
    question: ear.en.trueOrFalse(statement),
    options: [ear.en.true, ear.en.false],
    answer: truth ? 0 : 1,
    explain,
    shuffle: false,
    statement,
  };
}

export const TRIVIA_BANK: TriviaItem[] = [
  // ---------------------------------------------------------------- Level 1
  mc("b-01", 1, "Scales", "How many different notes are in a major scale (not counting the octave)?", ["7", "5", "8", "12"], "A major scale has seven notes; the eighth is the tonic again an octave up."),
  mc("b-02", 1, "Scales", "Which step pattern builds a major scale?", ["W-W-H-W-W-W-H", "W-H-W-W-H-W-W", "W-W-W-H-W-W-H", "H-W-W-W-H-W-W"], "Whole, whole, half, whole, whole, whole, half — the half steps fall between degrees 3–4 and 7–8."),
  mc("b-03", 1, "Scales", "Which step pattern builds a natural minor scale?", ["W-H-W-W-H-W-W", "W-W-H-W-W-W-H", "W-H-W-W-W-H-W", "H-W-W-H-W-W-W"], "Natural minor is the major pattern started from its 6th degree: W-H-W-W-H-W-W."),
  mc("b-04", 1, "Intervals", "How many semitones make a whole step?", ["2", "1", "3", "4"], "A whole step (whole tone) is two half steps."),
  mc("b-05", 1, "Intervals", "How many half steps are in an octave?", ["12", "7", "8", "10"], "The chromatic scale divides the octave into 12 equal half steps."),
  mc("b-06", 1, "Chords", "Which intervals build a major triad?", ["Root, major 3rd, perfect 5th", "Root, minor 3rd, perfect 5th", "Root, major 3rd, augmented 5th", "Root, perfect 4th, perfect 5th"], "Major = 1, 3, 5: a major third (4 semitones) and a perfect fifth (7)."),
  mc("b-07", 1, "Chords", "Which intervals build a minor triad?", ["Root, minor 3rd, perfect 5th", "Root, major 3rd, perfect 5th", "Root, minor 3rd, diminished 5th", "Root, major 2nd, perfect 5th"], "Minor = 1, ♭3, 5. Only the third changes compared with major."),
  mc("b-08", 1, "Chords", "Which intervals build a diminished triad?", ["Root, minor 3rd, diminished 5th", "Root, major 3rd, augmented 5th", "Root, minor 3rd, perfect 5th", "Root, perfect 4th, diminished 5th"], "Diminished = 1, ♭3, ♭5: two stacked minor thirds."),
  mc("b-09", 1, "Chords", "Which intervals build an augmented triad?", ["Root, major 3rd, augmented 5th", "Root, minor 3rd, diminished 5th", "Root, major 3rd, perfect 5th", "Root, perfect 4th, augmented 5th"], "Augmented = 1, 3, ♯5: two stacked major thirds."),
  mc("b-10", 1, "Diatonic", "How many major triads occur naturally in a major key?", ["3", "2", "4", "1"], "I, IV and V are the major triads of a major key."),
  mc("b-11", 1, "Diatonic", "How many minor triads occur naturally in a major key?", ["3", "2", "4", "1"], "ii, iii and vi are minor — e.g. Dm, Em and Am in C major."),
  mc("b-12", 1, "Diatonic", "Which degree of a major key has a diminished triad?", ["vii", "ii", "iii", "iv"], "The triad on the 7th degree (B–D–F in C) is diminished."),
  mc("b-13", 1, "Keys", "What is the relative minor of C major?", ["A minor", "E minor", "D minor", "C minor"], "A minor uses exactly the same notes as C major, starting on A."),
  mc("b-14", 1, "Keys", "The relative minor starts on which degree of the major scale?", ["6th", "2nd", "3rd", "5th"], "Count up to the 6th degree (or down a minor third) from the major tonic."),
  mc("b-15", 1, "Keys", "Which major key has no sharps or flats?", ["C major", "G major", "F major", "D major"], "C major uses only the white keys."),
  mc("b-16", 1, "Intervals", "What interval is C up to G?", ["Perfect 5th", "Perfect 4th", "Major 6th", "Major 3rd"], "C–D–E–F–G spans five letter names and 7 semitones: a perfect fifth."),
  mc("b-17", 1, "Intervals", "What interval is C up to E?", ["Major 3rd", "Minor 3rd", "Perfect 4th", "Major 2nd"], "Three letter names, 4 semitones: a major third."),
  mc("b-18", 1, "Intervals", "What interval is C up to E♭?", ["Minor 3rd", "Major 3rd", "Major 2nd", "Augmented 2nd"], "Three letter names, 3 semitones: a minor third."),
  mc("b-19", 1, "Intervals", "Inverting a major 3rd gives which interval?", ["Minor 6th", "Minor 3rd", "Major 6th", "Perfect 5th"], "Inversions add up to 9 (3 + 6) and major becomes minor."),
  mc("b-20", 1, "Intervals", "Inverting a perfect 4th gives which interval?", ["Perfect 5th", "Perfect 4th", "Major 5th", "Minor 5th"], "4 + 5 = 9, and perfect intervals stay perfect when inverted."),
  mc("b-21", 1, "Intervals", "How many semitones are in a tritone?", ["6", "5", "7", "4"], "Three whole tones = 6 semitones, exactly half an octave."),
  tf("b-22", 1, "Chords", "a major 7 chord has a major 7th above its root.", true, "Cmaj7 = C E G B; B is a major seventh above C."),
  tf("b-23", 1, "Chords", "a dominant 7 chord and a major 7 chord are built on the same triad.", true, "Both start from a major triad; they differ only in the seventh (♭7 vs 7)."),
  tf("b-24", 1, "Chords", "a minor 7 chord contains a major 7th.", false, "Minor 7 = 1, ♭3, 5, ♭7. A minor triad with a major 7th is a minor-major 7 chord."),
  mc("b-25", 1, "Chords", "Which notes form a C major triad?", ["C · E · G", "C · E♭ · G", "C · E · G♯", "C · F · G"], "Root C, major third E, perfect fifth G."),
  mc("b-26", 1, "Chords", "Which notes form an A minor triad?", ["A · C · E", "A · C♯ · E", "A · C · E♭", "A · D · E"], "Root A, minor third C, perfect fifth E."),
  mc("b-27", 1, "Chords", "What is the root of a chord?", ["The note it is built on and named after", "Always the lowest note played", "The highest note", "The loudest note"], "The root names the chord; in an inversion it isn't the lowest note."),
  tf("b-28", 1, "Chords", "a chord in first inversion has its 3rd in the bass.", true, "First inversion = 3rd in the bass (C/E); second inversion = 5th in the bass (C/G)."),
  mc("b-29", 1, "Chords", "In a second-inversion triad, which chord tone is in the bass?", ["The 5th", "The 3rd", "The root", "The 7th"], "C/G is C major in second inversion — the fifth, G, is lowest."),
  mc("b-30", 1, "Scales", "What is scale degree 1 called?", ["Tonic", "Dominant", "Subdominant", "Leading tone"], "The tonic is home — the note the key is named after."),
  mc("b-31", 1, "Scales", "What is scale degree 5 called?", ["Dominant", "Subdominant", "Mediant", "Submediant"], "The dominant is the strongest note after the tonic, a fifth above it."),
  mc("b-32", 1, "Scales", "What is scale degree 4 called?", ["Subdominant", "Dominant", "Supertonic", "Mediant"], "Sub-dominant: a fifth below the tonic, just as the dominant is a fifth above."),
  mc("b-33", 1, "Scales", "What is the 7th degree of a major scale called?", ["Leading tone", "Subtonic", "Supertonic", "Mediant"], "It sits a half step below the tonic and 'leads' up to it. A whole step below it's called the subtonic."),
  mc("b-34", 1, "Scales", "What is scale degree 2 called?", ["Supertonic", "Subdominant", "Submediant", "Leading tone"], "Super-tonic: the step just above the tonic."),
  mc("b-35", 1, "Scales", "What is scale degree 3 called?", ["Mediant", "Submediant", "Dominant", "Supertonic"], "The mediant is halfway between tonic and dominant."),
  mc("b-36", 1, "Scales", "What is scale degree 6 called?", ["Submediant", "Mediant", "Subdominant", "Leading tone"], "The submediant is halfway between the tonic and the subdominant below it."),
  tf("b-37", 1, "Keys", "moving clockwise around the circle of fifths adds one sharp each step.", true, "C (0) → G (1♯) → D (2♯) → A (3♯)…"),
  mc("b-38", 1, "Keys", "Which key is a perfect fifth above C major?", ["G major", "F major", "D major", "A major"], "C → G is a fifth, and G major has one sharp."),
  mc("b-39", 1, "Keys", "Which major key has one flat?", ["F major", "B♭ major", "G major", "D minor"], "F major has B♭. (D minor shares it, but it's a minor key.)"),
  mc("b-40", 1, "Keys", "How many major keys are there, counting enharmonic spellings once?", ["12", "7", "15", "24"], "One for each of the 12 pitch classes; 15 if you count spellings like F♯/G♭ separately."),

  // ---------------------------------------------------------------- Level 2
  mc("f-01", 2, "Functions", "What is a dominant chord?", ["The chord on the 5th degree; its tension wants to resolve to the tonic", "The chord on the 4th degree; it feels like home", "Any chord that contains a 7th", "The loudest chord in a song"], "V (often V7) pulls strongly to I — that pull is 'dominant function'."),
  mc("f-02", 2, "Functions", "What gives a V7 chord its strong tension?", ["A tritone between its 3rd and 7th", "A minor third on the bottom", "It contains the tonic note", "It's usually played in inversion"], "In G7, B and F form a tritone; it resolves inward to C and E."),
  mc("f-03", 2, "Functions", "In V7 → I, where does the 3rd of V7 (the leading tone) usually go?", ["Up a half step to the tonic", "Down a whole step", "It stays put", "Up to the 5th of I"], "In G7 → C, B rises to C."),
  mc("f-04", 2, "Functions", "In V7 → I, where does the 7th of V7 usually go?", ["Down a step to the 3rd of I", "Up a step to the tonic", "Up a fifth", "It stays put"], "In G7 → C, F falls to E."),
  mc("f-05", 2, "Functions", "What are the three main harmonic functions?", ["Tonic, subdominant (predominant), dominant", "Major, minor, diminished", "Root, third, fifth", "Intro, verse, chorus"], "Most tonal progressions move tonic → predominant → dominant → tonic."),
  mc("f-06", 2, "Functions", "Which chords of a major key have tonic function?", ["I, iii, vi", "I, IV, V", "ii, IV", "V, vii°"], "They share notes with I and feel stable. iii is the weakest of the three."),
  mc("f-07", 2, "Functions", "Which chords of a major key have subdominant (predominant) function?", ["ii and IV", "V and vii°", "I and vi", "iii and V"], "ii and IV share two notes and both lead naturally to V."),
  mc("f-08", 2, "Functions", "Which chords of a major key have dominant function?", ["V and vii°", "ii and IV", "I and iii", "IV and vi"], "Both contain the leading tone and the 4th degree — the tritone."),
  mc("f-09", 2, "Cadences", "What is an authentic cadence?", ["V → I", "IV → I", "I → V", "V → vi"], "Dominant to tonic: the strongest, most final-sounding cadence."),
  mc("f-10", 2, "Cadences", "What is a plagal cadence?", ["IV → I", "V → I", "ii → V", "V → vi"], "The 'Amen' cadence at the end of hymns."),
  mc("f-11", 2, "Cadences", "A half cadence ends on which chord?", ["V", "I", "IV", "vi"], "Stopping on V sounds open, like a question."),
  mc("f-12", 2, "Cadences", "What is a deceptive cadence?", ["V → vi", "V → I", "IV → I", "I → IV"], "The ear expects I after V; vi shares two of its notes, so it's a soft surprise."),
  tf("f-13", 2, "Cadences", "a perfect authentic cadence has both chords in root position and the tonic in the top voice at the end.", true, "Any other V → I is an imperfect authentic cadence."),
  mc("f-14", 2, "Functions", "Why can vi stand in for I?", ["They share two of their three notes", "They have the same root", "vi is a dominant chord", "vi contains the leading tone"], "In C: C E G vs A C E — C and E are common to both."),
  mc("f-15", 2, "Functions", "The vii° chord in a major key often acts like…", ["A V7 without its root", "A IV chord with a 7th", "A tonic substitute", "A borrowed chord"], "B–D–F are the top three notes of G7 (G–B–D–F)."),
  mc("f-16", 2, "Diatonic", "In C major, which chord is V7?", ["G7", "Gmaj7", "Gm7", "D7"], "Built on G with notes from C major: G B D F."),
  mc("f-17", 2, "Diatonic", "In C major, which chord is ii7?", ["Dm7", "D7", "Dmaj7", "Dm7♭5"], "D F A C — all white keys."),
  mc("f-18", 2, "Diatonic", "What kind of seventh chord sits on IV in a major key?", ["Major 7", "Dominant 7", "Minor 7", "Half-diminished"], "In C: F A C E = Fmaj7."),
  mc("f-19", 2, "Diatonic", "What kind of seventh chord sits on vii in a major key?", ["Half-diminished (m7♭5)", "Diminished 7", "Dominant 7", "Minor 7"], "In C: B D F A = Bm7♭5. The fully-diminished vii°7 needs the harmonic minor."),
  mc("f-20", 2, "Diatonic", "What kind of seventh chord sits on I in a major key?", ["Major 7", "Dominant 7", "Minor 7", "Major 6"], "In C: C E G B = Cmaj7."),
  mc("f-21", 2, "Diatonic", "Which degrees of a major key carry minor 7 chords?", ["ii, iii, vi", "ii, IV, V", "I, IV, V", "iii, V, vii"], "Dm7, Em7 and Am7 in C major."),
  mc("f-22", 2, "Diatonic", "How many dominant 7 chords occur naturally in a major key?", ["1", "2", "3", "0"], "Only V7 — the only major triad that gets a ♭7 from the scale."),
  mc("f-23", 2, "Functions", "Which progression follows predominant → dominant → tonic?", ["ii–V–I", "I–V–ii", "V–IV–I", "vi–I–V"], "ii–V–I is the backbone of jazz and countless pop songs."),
  mc("f-24", 2, "Diatonic", "In C major, I–V–vi–IV is…", ["C – G – Am – F", "C – G – Em – F", "C – F – Am – G", "C – G – A – F"], "The 'four-chord song' progression."),
  mc("f-25", 2, "Diatonic", "A 12-bar blues is built mainly from which chords?", ["I, IV, V", "ii, V, I", "I, vi, IV", "iii, vi, ii"], "Usually all three played as dominant 7 chords."),
  tf("f-26", 2, "Minor keys", "in a minor key, V is usually made major by raising the 7th degree.", true, "That creates a leading tone a half step below the tonic, so V → i resolves strongly."),
  mc("f-27", 2, "Minor keys", "Natural minor with a raised 7th is called…", ["Harmonic minor", "Melodic minor (descending)", "Dorian", "Major"], "Raising the 7th gives the leading tone — and the scale's signature augmented 2nd."),
  mc("f-28", 2, "Minor keys", "In A harmonic minor, the V chord is…", ["E major (E G♯ B)", "E minor", "G major", "D minor"], "G♯ is the raised 7th of A minor."),
  mc("f-29", 2, "Functions", "What role does the tonic chord play?", ["Home — rest and stability", "Maximum tension", "A bridge between keys", "Decoration only"], "Progressions leave the tonic and return to it."),
  tf("f-30", 2, "Functions", "subdominant chords usually move to the dominant or back to the tonic.", true, "IV → V → I or IV → I (plagal)."),
  mc("f-31", 2, "Scales", "What is the leading tone in G major?", ["F♯", "F", "G♯", "E"], "The 7th degree of G major, a half step below G."),
  mc("f-32", 2, "Diatonic", "In C major, vi–ii–V–I is…", ["Am – Dm – G – C", "Am – D – G – C", "A – Dm – G – C", "Em – Am – D – G"], "Each root falls a fifth: the circle-of-fifths progression."),
  mc("f-33", 2, "Cadences", "Which cadence sounds unfinished, like a question?", ["Half cadence", "Authentic cadence", "Plagal cadence", "Picardy third"], "Ending on V leaves the tension unresolved."),
  mc("f-34", 2, "Cadences", "Which cadence sounds like a surprise?", ["Deceptive cadence", "Plagal cadence", "Authentic cadence", "Half cadence"], "V → vi sidesteps the expected tonic."),
  tf("f-35", 2, "Diatonic", "the IV chord contains the tonic note.", true, "In C, F A C contains C — part of why IV → I sounds smooth."),
  mc("f-36", 2, "Functions", "Which two scale degrees form the tritone of a major key?", ["4 and 7", "1 and 5", "3 and 6", "2 and 5"], "In C: F and B. Both sit in V7 and vii°."),

  // ---------------------------------------------------------------- Level 3
  mc("a-01", 3, "Secondary dominants", "What is a secondary dominant?", ["The dominant of a chord other than the tonic (e.g. V/V)", "V played in second inversion", "The second dominant chord in a song", "A minor V chord"], "It briefly makes another chord sound like a temporary tonic."),
  mc("a-02", 3, "Secondary dominants", "In C major, what is V/V?", ["D7", "G7", "A7", "Dm7"], "V of G is D; as a dominant 7, D F♯ A C."),
  mc("a-03", 3, "Secondary dominants", "In C major, what is V/vi?", ["E7", "A7", "Em7", "B7"], "vi is Am; its dominant is E7 (with G♯)."),
  mc("a-04", 3, "Secondary dominants", "In C major, what is V/ii?", ["A7", "D7", "Am7", "E7"], "ii is Dm; its dominant is A7 (with C♯)."),
  mc("a-05", 3, "Secondary dominants", "In C major, what is V/IV?", ["C7", "F7", "G7", "Cmaj7"], "Adding a ♭7 (B♭) to the tonic turns it into the dominant of F."),
  tf("a-06", 3, "Secondary dominants", "a secondary dominant usually brings in a note from outside the key.", true, "D7 in C major adds F♯, the leading tone of G."),
  mc("a-07", 3, "Secondary dominants", "Where does V7/V usually resolve?", ["To V", "To I", "To IV", "To vi"], "It's the dominant of V, so it resolves to V."),
  mc("a-08", 3, "Borrowed chords", "What is a borrowed chord (modal interchange)?", ["A chord taken from the parallel mode, e.g. C minor chords in C major", "A chord taken from the relative minor", "Another name for a secondary dominant", "A chord quoted from another song"], "Same tonic, different mode: C major borrows from C minor."),
  mc("a-09", 3, "Borrowed chords", "In C major, the borrowed iv chord is…", ["Fm", "F", "Dm", "Am"], "From C minor; the A♭ gives that bittersweet sound."),
  mc("a-10", 3, "Borrowed chords", "In C major, the borrowed ♭VII chord is…", ["B♭ major", "B diminished", "B major", "A minor"], "From C minor/Mixolydian — a rock staple."),
  mc("a-11", 3, "Borrowed chords", "In C major, the borrowed ♭VI chord is…", ["A♭ major", "A minor", "A major", "E♭ major"], "From C minor: A♭ C E♭."),
  mc("a-12", 3, "Borrowed chords", "What is a Picardy third?", ["Ending a minor-key piece on a major tonic chord", "A third added above the melody", "A chord built on the 3rd degree", "A cadence that skips the dominant"], "A Renaissance and Baroque favourite: the final chord brightens to major."),
  mc("a-13", 3, "Substitution", "A tritone substitution replaces V7 with…", ["The dominant 7 a tritone away (D♭7 for G7)", "A diminished 7 on the same root", "The minor chord a tritone away", "The IV chord"], "D♭7 → C gives a chromatic bass line: D♭ to C."),
  mc("a-14", 3, "Substitution", "Why does a tritone substitution work?", ["Both chords share the same tritone (their 3rd and 7th swap)", "They have the same root", "They have the same fifth", "Both are diatonic to the key"], "G7 has B and F; D♭7 has F and C♭ (= B)."),
  mc("a-15", 3, "Modes", "Which mode is a major scale with a raised 4th?", ["Lydian", "Mixolydian", "Dorian", "Ionian"], "Lydian's ♯4 gives that dreamy, floating sound."),
  mc("a-16", 3, "Modes", "Which mode is a major scale with a flat 7th?", ["Mixolydian", "Lydian", "Aeolian", "Locrian"], "It's the scale of a dominant 7 chord — think classic rock riffs."),
  mc("a-17", 3, "Modes", "Which mode is natural minor with a raised 6th?", ["Dorian", "Phrygian", "Aeolian", "Lydian"], "Dorian's major 6th makes it a 'brighter' minor."),
  mc("a-18", 3, "Modes", "Which mode is natural minor with a flat 2nd?", ["Phrygian", "Dorian", "Locrian", "Mixolydian"], "The ♭2 gives Phrygian its Spanish/flamenco colour."),
  mc("a-19", 3, "Modes", "Which mode starts on the 7th degree of the major scale?", ["Locrian", "Lydian", "Phrygian", "Aeolian"], "B to B on the white keys: its tonic triad is diminished."),
  mc("a-20", 3, "Modes", "Which mode starts on the 2nd degree of the major scale?", ["Dorian", "Phrygian", "Lydian", "Mixolydian"], "D to D on the white keys."),
  mc("a-21", 3, "Modes", "Aeolian is another name for…", ["The natural minor scale", "The major scale", "Harmonic minor", "The blues scale"], "A to A on the white keys."),
  mc("a-22", 3, "Modes", "Ionian is another name for…", ["The major scale", "Natural minor", "Dorian", "The pentatonic scale"], "C to C on the white keys."),
  mc("a-23", 3, "Diatonic", "In B♭ major, the ii–V–I is…", ["Cm7 – F7 – B♭maj7", "Cm7 – F7 – B♭m7", "Dm7 – G7 – Cmaj7", "Fm7 – B♭7 – E♭maj7"], "C, F and B♭ are degrees 2, 5 and 1 of B♭ major."),
  mc("a-24", 3, "Minor keys", "In a minor-key ii–V–i, the ii chord is usually…", ["Half-diminished (m7♭5)", "Minor 7", "Dominant 7", "Major 7"], "e.g. Bm7♭5 – E7 – Am."),
  mc("a-25", 3, "Substitution", "A diminished 7 chord is symmetrical. As a vii°7, how many different tonics can it lead to?", ["4", "1", "2", "3"], "It's stacked minor thirds, so any of its four notes can act as the leading tone."),
  tf("a-26", 3, "Secondary dominants", "turning I into I7 creates a strong pull toward IV.", true, "C7 is V7 of F — a classic blues and gospel move."),
  mc("a-27", 3, "Functions", "What is a pedal point?", ["A note (usually in the bass) held while the harmony changes above it", "A chord played with the sustain pedal", "A cadence ending on IV", "A fast repeated chord"], "Tonic and dominant pedals are the most common."),
  mc("a-28", 3, "Borrowed chords", "Which progression is the 'backdoor' resolution in C?", ["Fm7 – B♭7 – C", "Dm7 – G7 – C", "D♭7 – C", "Am – F – C"], "iv7 – ♭VII7 – I: it arrives at the tonic without V."),
  tf("a-29", 3, "Keys", "moving from C major to its relative minor (A minor) changes the key signature.", false, "Relative keys share a key signature; parallel keys (C major / C minor) don't."),
  mc("a-30", 3, "Modulation", "A pivot-chord modulation uses…", ["A chord that belongs to both keys", "A chromatic chord outside both keys", "A bar of silence", "A sudden key change up a step"], "e.g. Am is vi in C and ii in G, so it can smoothly bridge the two."),
  mc("a-31", 3, "Modulation", "What is a Neapolitan chord?", ["A major chord on the flat 2nd degree (♭II), often in first inversion", "A minor chord on the 6th degree", "A dominant 7 on the 2nd degree", "A diminished chord on the 4th degree"], "In C: D♭ major, usually as D♭/F leading to V."),
  mc("a-32", 3, "Modulation", "What is the most common modulation in a major-key piece?", ["To the dominant key (V)", "To the key a tritone away", "To the parallel minor", "To the key a half step down"], "It only adds one sharp, so most chords are shared."),
];

const TRANSLATIONS: Partial<Record<Locale, Record<string, TriviaText>>> = { pt: TRIVIA_TEXT_PT, es: TRIVIA_TEXT_ES };

/** Question, options and explanation of a bank item in `locale` (English if untranslated). */
export function localizeTriviaItem(
  item: TriviaItem,
  locale: Locale
): { question: string; options: string[]; explain: string } {
  const text = TRANSLATIONS[locale]?.[item.id];
  if (!text) return item;
  const t = ear[locale];
  if ("s" in text) return { question: t.trueOrFalse(text.s), options: [t.true, t.false], explain: text.e };
  return { question: text.q, options: text.o, explain: text.e };
}
