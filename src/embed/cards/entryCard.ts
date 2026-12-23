import type { EntryDetail } from "@/types/content";
import { markdownExcerpt } from "../utils";
import { monthYear, type Card } from "./card";

export type ContentPageType = "resource" | "plugin";

const EXCERPT_MAX = 100;

/** A guide or a plugin page. */
export function entryCard(pageType: ContentPageType, entry: EntryDetail | null): Card {
  const kicker = pageType === "plugin" ? "Plugin" : "Guide";
  if (!entry) return { loop: "lake", text: { kicker, title: "Entry not found" } };
  const author = entry.author?.rsn ?? entry.author?.discord_username;
  const updated = entry.updated_at ? `Updated ${monthYear(entry.updated_at)}` : "";
  return {
    loop: "guide",
    text: { kicker, title: entry.title, line: markdownExcerpt(entry.body, EXCERPT_MAX), facts: author ? [{ value: author, label: updated }] : [] },
  };
}
