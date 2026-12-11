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

/** The sources staff can trust, so a sure submission from them is approved without review. */
export const TRUSTABLE_SOURCES: FrenzySubmissionSource[] = ["clansocket", "web"];

/** The trusted sources with `source` added or removed; any other trusted source stays. */
export function withTrustedSource(trusted: string[], source: string, on: boolean): string[] {
  const rest = trusted.filter((s) => s !== source);
  return on ? [...rest, source] : rest;
}

/** The label of a stored source, or the source itself when the web-app does not name it. */
export function sourceLabel(source: string): string {
  return (SOURCE_LABELS as Record<string, string>)[source] ?? source;
}

interface Claim {
  submission_type: string;
  payload: Record<string, unknown>;
}

/** The claimed name, the rest (` from Zulrah` or `: 85`), and the detail (`Tier 2 · x1 · KC 312`). */
export function claimParts(sub: Claim): { name: string; rest: string; detail: string } {
  const p = sub.payload;
  if (sub.submission_type === "item") {
    const kc = p.kc != null ? ` · KC ${p.kc}` : "";
    return { name: String(p.item_name), rest: ` from ${p.source_name}`, detail: `${p.tier} · x${p.quantity ?? 1}${kc}` };
  }
  const kind = sub.submission_type === "activity" ? "Activity" : "Milestone";
  return { name: String(p.name), rest: `: ${p.value}`, detail: kind };
}

/** The source the game named for a ClanSocket drop, or null for any other submission. */
export function gameSource(sub: Claim & { source: string }): string | null {
  const value = sub.payload.loot_source;
  return sub.source === "clansocket" && typeof value === "string" && value ? value : null;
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
