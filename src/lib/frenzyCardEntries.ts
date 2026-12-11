import { orderedTiers } from "@/lib/frenzyCard";
import type { MySubmissionBody } from "@/types/frenzySubmission";
import type { FrenzyActivity, FrenzyMilestone, FrenzyTierData } from "@/types/frenzyTemplate";

/** One thing on the card a player can submit: an item from a source, an activity or a milestone. */
export interface CardEntry {
  kind: "item" | "activity" | "milestone";
  name: string;
  tier: string | null;
  source: string | null;
  icon: string | null;
  unit: string | null;
}

interface Board {
  tiers: Record<string, FrenzyTierData>;
  activities: FrenzyActivity[];
  milestones: Record<string, FrenzyMilestone[]>;
}

/** Every submittable entry of a card, items in board order first. */
export function cardEntries(board: Board): CardEntry[] {
  const items = orderedTiers(board.tiers).flatMap(([tier, data]) =>
    data.sources.flatMap((source) =>
      source.items.map((item): CardEntry => ({
        kind: "item", name: item.name, tier, source: source.name, icon: item.icon_url, unit: null,
      })),
    ),
  );
  const activities = board.activities.map((a): CardEntry => ({
    kind: "activity", name: a.name, tier: null, source: null, icon: null, unit: a.unit,
  }));
  const milestones = Object.values(board.milestones).flat().map((m): CardEntry => ({
    kind: "milestone", name: m.name, tier: null, source: null, icon: null, unit: m.unit,
  }));
  return [...items, ...activities, ...milestones];
}

/** Where an entry sits on the card, such as `Zulrah · Tier 2` or `Activity`. */
export function entryWhere(entry: CardEntry): string {
  if (entry.kind === "item") return `${entry.source} · ${entry.tier}`;
  return entry.kind === "activity" ? "Activity" : "Milestone";
}

/** The entries whose name or source holds the query, at most `limit`. An empty query finds none. */
export function searchEntries(entries: CardEntry[], query: string, limit = 8): CardEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return entries
    .filter((e) => e.name.toLowerCase().includes(q) || (e.source ?? "").toLowerCase().includes(q))
    .slice(0, limit);
}

/** The request body for an entry: quantity and kill count for an item, a value otherwise. */
export function entryBody(
  entry: CardEntry,
  amount: number,
  killCount: number | null,
  proofIds: string[],
): MySubmissionBody {
  if (entry.kind === "item") {
    return {
      submission_type: "item",
      tier: entry.tier,
      source_name: entry.source,
      item_name: entry.name,
      quantity: amount,
      kc: killCount,
      proof_asset_ids: proofIds,
    };
  }
  return { submission_type: entry.kind, name: entry.name, value: amount, quantity: 1, proof_asset_ids: proofIds };
}
