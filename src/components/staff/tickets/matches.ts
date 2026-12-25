export interface TextPart {
  text: string;
  isMatch: boolean;
}

/** The text cut at each place that holds the search, in any case of letters. */
export function splitMatches(text: string, search: string): TextPart[] {
  if (!search) return [{ text, isMatch: false }];
  const plain = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return text.split(new RegExp(`(${plain})`, "gi")).map((part, i) => ({ text: part, isMatch: i % 2 === 1 })).filter((part) => part.text);
}
