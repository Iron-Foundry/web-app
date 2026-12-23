/** Reads the board, the mode and the team size out of the name of a timed activity. */

export interface ActivityPlace {
  board: string;
  mode: string;
  size: string;
}

/** A fixed text, or the number of the group of the pattern that holds it. */
type Part = string | number;

const SIZE = String.raw`\((?:Team Size|team size): ([^)]+)\)`;
const rule = (pattern: string, board: Part, mode: Part, size: Part): { pattern: RegExp; parts: [Part, Part, Part] } =>
  ({ pattern: new RegExp(`^(?:${pattern})$`), parts: [board, mode, size] });

const RULES = [
  rule(`Chambers of Xeric ${SIZE}`, "Chambers of Xeric", "Normal", 1),
  rule(`Chambers of Xeric Challenge Mode ${SIZE}`, "Chambers of Xeric", "Challenge Mode", 1),
  rule(`Theatre of Blood ${SIZE}`, "Theatre of Blood", "Normal", 1),
  rule(`Theatre of Blood: Entry mode ${SIZE}`, "Theatre of Blood", "Entry", 1),
  rule(`Theatre of Blood: Hard mode ${SIZE}`, "Theatre of Blood", "Hard", 1),
  rule(String.raw`Tombs of Amascut ${SIZE} (\w+) mode`, "Tombs of Amascut", 2, 1),
  rule(String.raw`The Fractured Archive ${SIZE} \w+ mode`, "The Fractured Archive", "", 1),
  rule(String.raw`Nightmare\(([^)]+)\)`, "Nightmare", "", 1),
  rule(String.raw`(Colossal Wyrm|Shayzien Rooftops|Hallowed Sepulchre) \(([^)]+)\)`, 1, 2, ""),
  rule(String.raw`(Gwenith Glide|Jubbly Jive|Tempor Tantrum) (\w+)`, 1, 2, ""),
  rule(String.raw`TzHaar-Ket-Rak's (\w+)(?: Challenge)?`, "TzHaar-Ket-Rak's Challenges", 1, ""),
  rule("(Doom of Mokhaiotl) (delve level .+)", 1, 2, ""),
  rule(String.raw`(.+) \(Awakened\)`, 1, "Awakened", ""),
];

const AWAKENED = new Set(["Duke Sucellus", "Leviathan", "Vardorvis", "Whisperer"]);
const ORDER = [
  "Entry", "Normal", "Hard", "Expert", "Challenge Mode", "Awakened", "Overall", "Basic", "Advanced", "low", "high",
  "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Swordfish", "Shark", "Marlin",
];

function sizeLabel(size: string): string {
  if (!size) return "";
  const number = size.toLowerCase().replace(/ players$/, "");
  return number === "solo" || number === "1" ? "Solo" : number;
}

export function placeOfActivity(activity: string): ActivityPlace {
  for (const { pattern, parts } of RULES) {
    const found = pattern.exec(activity);
    if (!found) continue;
    const [board, mode, size] = parts.map((part) => (typeof part === "number" ? found[part] ?? "" : part));
    return { board: board!, mode: mode!, size: sizeLabel(size!) };
  }
  return { board: activity, mode: AWAKENED.has(activity) ? "Normal" : "", size: "" };
}

/** The place of a mode in the row of modes. A mode this list does not know goes last. */
export function modeOrder(mode: string): number {
  const at = ORDER.indexOf(mode);
  return at < 0 ? ORDER.length : at;
}

/** The fewest and the most players of a team size such as "3", "11-15" or "24+". */
export function sizeBounds(size: string): { least: number; most: number } {
  const numbers = (size.match(/\d+/g) ?? ["1"]).map(Number);
  const least = numbers[0]!;
  return { least, most: size.includes("+") ? Infinity : numbers[1] ?? least };
}
