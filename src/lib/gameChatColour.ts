/**
 * Game chat colours, darkest shade first in each hue. The bright shades read
 * best on the dark chat box, the dark ones on the parchment chat box.
 */
export const GAME_CHAT_COLOURS = [
  { name: "Dark red", hex: "800000" },
  { name: "Crimson", hex: "c81e1e" },
  { name: "Red", hex: "ff0000" },
  { name: "Burnt orange", hex: "c95f00" },
  { name: "Orange", hex: "ff9040" },
  { name: "Amber", hex: "a86a00" },
  { name: "Gold", hex: "ffb000" },
  { name: "Yellow", hex: "ffff00" },
  { name: "Dark green", hex: "006400" },
  { name: "Green", hex: "2f8f37" },
  { name: "Lime", hex: "00ff00" },
  { name: "Teal", hex: "008080" },
  { name: "Cyan", hex: "00ffff" },
  { name: "Navy", hex: "000080" },
  { name: "Blue", hex: "0b5fb0" },
  { name: "Sky", hex: "3fa9f5" },
  { name: "Purple", hex: "7a2fb0" },
  { name: "Magenta", hex: "ff00ff" },
  { name: "Pink", hex: "ff69b4" },
  { name: "Brown", hex: "7f4f24" },
  { name: "Black", hex: "000000" },
  { name: "Grey", hex: "808080" },
  { name: "White", hex: "ffffff" },
] as const;

export interface ColouredText {
  text: string;
  caret: number;
}

export interface ChatSegment {
  text: string;
  hex: string | null;
}

const TAG = /<col=([0-9a-fA-F]{6})>|<\/col>/g;

/**
 * Wraps the selection `start..end` in a game colour tag. An empty selection
 * puts an empty tag pair at the caret, with the caret inside it. Returns null
 * when the result would pass `max` characters.
 */
export function wrapInColour(text: string, start: number, end: number, hex: string, max: number): ColouredText | null {
  const open = `<col=${hex}>`;
  const result = `${text.slice(0, start)}${open}${text.slice(start, end)}</col>${text.slice(end)}`;
  if (result.length > max) return null;
  return { text: result, caret: start === end ? start + open.length : end + open.length + "</col>".length };
}

export function stripColours(text: string): string {
  return text.replace(TAG, "");
}

/** The text split at each colour tag, the way the game draws it. */
export function chatSegments(text: string): ChatSegment[] {
  const segments: ChatSegment[] = [];
  let hex: string | null = null;
  let from = 0;
  for (const match of text.matchAll(TAG)) {
    if (match.index > from) segments.push({ text: text.slice(from, match.index), hex });
    hex = match[1] ? match[1].toLowerCase() : null;
    from = match.index + match[0].length;
  }
  if (from < text.length) segments.push({ text: text.slice(from), hex });
  return segments;
}
