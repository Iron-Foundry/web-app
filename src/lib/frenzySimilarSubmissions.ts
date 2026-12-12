import { sourceLabel } from "@/lib/frenzySubmission";
import type { MySubmission } from "@/types/frenzySubmission";

/** How far back a submission for the same item counts as recent. */
export const SIMILAR_WINDOW_MS = 30 * 60 * 1000;

function itemKey(value: unknown): string {
  return String(value ?? "").trim().toLowerCase();
}

/** The player's own item submissions for `itemName` from the last 30 minutes that count or wait for review. */
export function similarSubmissions(mine: MySubmission[], itemName: string, now: Date = new Date()): MySubmission[] {
  const wanted = itemKey(itemName);
  return mine.filter((sub) =>
    sub.submission_type === "item"
    && sub.status !== "rejected"
    && itemKey(sub.payload.item_name) === wanted
    && now.getTime() - new Date(sub.submitted_at).getTime() <= SIMILAR_WINDOW_MS,
  );
}

function outcome(sub: MySubmission): string {
  if (sub.status === "pending") return "held for review";
  return sub.auto_approved ? "auto accepted" : "approved by staff";
}

function detail(sub: MySubmission, locale: string | undefined): string {
  const from = String(sub.payload.loot_source ?? sub.payload.source_name ?? "a drop");
  const when = new Date(sub.submitted_at).toLocaleString(locale);
  return `${String(sub.payload.item_name)} from ${from}, ${outcome(sub)} (${sourceLabel(sub.source)}, ${when})`;
}

/** The question the player answers before a submission for an item they already sent. */
export function similarWarning(similar: MySubmission[], locale?: string): string {
  const details = similar.map((sub) => detail(sub, locale)).join("\n");
  return `A similar submission from your account already exists for this item: ${details}\n\nSend anyways?`;
}
