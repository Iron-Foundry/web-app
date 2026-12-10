import type { FrenzySubmission, FrenzySubmissionSource } from "@/types/frenzySubmission";

export const SOURCE_LABELS: Record<FrenzySubmissionSource, string> = {
  trackscape: "Trackscape",
  discord_ocr: "Discord OCR",
  discord_manual: "Discord Manual",
  web: "Web",
  clansocket: "ClanSocket",
};

export const SOURCE_OPTIONS: { value: string; label: string }[] = Object.entries(SOURCE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/** The label of a stored source, or the source itself when the web-app does not name it. */
export function sourceLabel(source: string): string {
  return (SOURCE_LABELS as Record<string, string>)[source] ?? source;
}

/** One line that names what a submission claims. */
export function payloadSummary(sub: FrenzySubmission): string {
  const p = sub.payload as Record<string, unknown>;
  if (sub.submission_type === "item") {
    const qty = p.quantity != null ? ` x${p.quantity}` : "";
    return `${p.tier} / ${p.source_name} / ${p.item_name}${qty}`;
  }
  if (sub.submission_type === "activity" || sub.submission_type === "milestone") {
    return `${p.name}: ${p.value}`;
  }
  return JSON.stringify(p);
}
