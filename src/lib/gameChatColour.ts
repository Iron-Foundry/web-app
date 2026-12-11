/** Game chat colours that read on the parchment chat box and the dark one. */
export const GAME_CHAT_COLOURS = [
  { name: "Orange", hex: "c95f00" },
  { name: "Red", hex: "c81e1e" },
  { name: "Amber", hex: "a86a00" },
  { name: "Green", hex: "2f8f37" },
  { name: "Blue", hex: "0b5fb0" },
  { name: "Purple", hex: "7a2fb0" },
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
