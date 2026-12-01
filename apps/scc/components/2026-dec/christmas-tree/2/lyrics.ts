// The words of the song. RAW is left empty here: whoever holds the right to show them pastes the
// whole lyric sheet between the backticks, as it comes ([Chorus] and the other headings, the echoes
// in brackets, whatever else the page it was copied from put in). Only the first four lines under the
// first [Chorus] are used: the tune in music.ts is those four phrases, round and round. With nothing
// pasted nothing is shown and the choir sings syllables of its own (SCAT).
//
// Each syllable goes to the next note of the tune. Its vowel shapes the choir's voice; its consonants
// and vowel together are the visemes the heads' mouths go through while the note lasts; and the line
// it belongs to is shown under the tree while it is sung.
const RAW = ``;

const PHRASES = 4;
/** The chorus's lines out of a pasted sheet: what follows the first [Chorus] up to the next heading, echoes in brackets left out. */
function chorusOf(sheet: string): string[] {
  const rows = sheet.split("\n").map((row) => row.replace(/\([^)]*\)/g, "").trim());
  const from = rows.findIndex((row) => /^\[chorus/i.test(row));
  const lines: string[] = [];
  // a sheet with no headings is taken from its top
  for (const row of rows.slice(from + 1)) {
    if (row.startsWith("[") || lines.length === PHRASES) break;
    if (row) lines.push(row);
  }
  return lines;
}
export const LINES: readonly string[] = chorusOf(RAW);

/** Sung with no words: a syllable a note, round and round. */
const SCAT = "fa la lee lo da ba do la pa rum pum pum lo dee doo wah";

export type VowelKey = "ah" | "oh" | "eh" | "ee" | "oo";
/**
 * What a consonant does to the lips, as it is seen: shut (b, m, p), the lower lip under the teeth
 * (f, v), rounded forward (w, r, and the hushing sounds), or only narrowed (the tongue's consonants).
 */
export type Lip = "shut" | "bite" | "round" | "narrow" | "none";
export type Syllable = {
  onset: Lip;
  vowel: VowelKey;
  /** a vowel that ends as another: "my" goes from ah to ee */
  glide: VowelKey | null;
  coda: Lip;
  line: number;
};

function lipOf(consonants: string): Lip {
  if (!consonants) return "none";
  // the lips' own consonants show whatever else is in the cluster
  if (/[bmp]/.test(consonants) && !consonants.includes("ph")) return "shut";
  if (/[fv]|ph/.test(consonants)) return "bite";
  if (/[wr]|sh|ch|j|qu/.test(consonants)) return "round";
  return "narrow";
}

type Sound = { vowel: VowelKey; glide: VowelKey | null };
const just = (vowel: VowelKey): Sound => ({ vowel, glide: null });
// Common words whose spelling says something else than they sound: the vowel of each of their syllables.
const SAID: Record<string, readonly Sound[]> = {
  to: [just("oo")], do: [just("oo")], you: [just("oo")], your: [just("oh")], who: [just("oo")], two: [just("oo")], through: [just("oo")],
  the: [just("ah")], a: [just("ah")], of: [just("ah")], was: [just("ah")], what: [just("ah")], but: [just("ah")], love: [just("ah")], come: [just("ah")],
  some: [just("ah")], one: [just("ah")], once: [just("ah")], someone: [just("ah"), just("ah")], heart: [just("ah")], are: [just("ah")],
  ill: [{ vowel: "ah", glide: "ee" }], im: [{ vowel: "ah", glide: "ee" }], ive: [{ vowel: "ah", glide: "ee" }], eye: [{ vowel: "ah", glide: "ee" }], eyes: [{ vowel: "ah", glide: "ee" }],
  year: [just("ee")], tears: [just("ee")], been: [just("ee")], said: [just("eh")], again: [just("ah"), just("eh")], special: [just("eh"), just("ah")],
};

// English spelling to a sung vowel, roughly: enough to tell a round mouth from a wide or a spread one.
function vowelOf(group: string, last: boolean, open: boolean): Sound {
  if (group.includes("oo") || group === "ue" || group === "ui" || group === "ew" || (group === "ou" && last)) return { vowel: "oo", glide: null };
  if (group === "ou" || group === "ow") return { vowel: "ah", glide: "oo" };
  if (group === "oy" || group === "oi") return { vowel: "oh", glide: "ee" };
  if (group.startsWith("o") || group === "au" || group === "aw") return { vowel: "oh", glide: null };
  if (group === "ay" || group === "ai" || group === "ei" || group === "ey") return { vowel: "eh", glide: "ee" };
  if (group.startsWith("a") || group.startsWith("u")) return { vowel: "ah", glide: null };
  if (group === "e") return { vowel: open && last ? "ee" : "eh", glide: null };
  // a y or an i that ends a short word says its name: my, by, I
  if ((group === "y" || group === "i") && last && open) return { vowel: "ah", glide: "ee" };
  return { vowel: "ee", glide: null };
}

/** The syllables of a word: each run of vowel letters, less a silent final e, with the consonants round it. */
function syllablesOf(word: string, line: number): Syllable[] {
  const letters = word.toLowerCase().replace(/[^a-z]/g, "");
  // a y that starts a word is a consonant
  const groups = [...letters.matchAll(/[aeiouy]+/g)]
    .map((match) => ({ text: match[0], from: match.index ?? 0, end: (match.index ?? 0) + match[0].length }))
    .filter((group) => !(group.from === 0 && group.text === "y" && letters.length > 1));
  const final = groups[groups.length - 1];
  const silent = groups.length > 1 && final.text === "e" && final.end === letters.length && !letters.endsWith("le");
  if (silent) groups.pop();
  const said = SAID[letters]?.length === groups.length ? SAID[letters] : null;
  return groups.map((group, i) => {
    const before = letters.slice(i === 0 ? 0 : groups[i - 1].end, group.from);
    const lastOne = i === groups.length - 1;
    // consonants between two vowels start the later syllable; only the word's last syllable keeps its own
    const after = lastOne ? letters.slice(group.end).replace(/e$/, "") : "";
    const single = groups.length === 1;
    // a silent e makes the vowel before it say its name: gave, time, home
    const named: Sound | null = silent && lastOne ? (group.text === "a" ? { vowel: "eh", glide: "ee" } : group.text === "i" ? { vowel: "ah", glide: "ee" } : group.text === "o" ? just("oh") : null) : null;
    return { onset: lipOf(before), ...(said?.[i] ?? named ?? vowelOf(group.text, group.end === letters.length, single && after === "")), coda: lipOf(after), line };
  });
}

/** Every syllable in the order sung. */
export const SYLLABLES: readonly Syllable[] = LINES.length
  ? LINES.flatMap((line, index) => line.split(/\s+/).flatMap((word) => syllablesOf(word, index)))
  : SCAT.split(" ").flatMap((word) => syllablesOf(word, -1));
/** With words, the notes left over hold the last syllable; without, the scat goes round. */
export const syllableAt = (note: number) => (LINES.length ? SYLLABLES[Math.min(note, SYLLABLES.length - 1)] : SYLLABLES[note % SYLLABLES.length]);
