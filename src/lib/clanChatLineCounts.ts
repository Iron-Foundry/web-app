import type { MetricRecord } from "@/types/services";

const TOTAL_KEY = "total_lines";

const KIND_COLORS: Record<string, string> = {
  chat: "#6366f1",
  loot: "#f59e0b",
  level_up: "#22c55e",
  pet: "#ec4899",
  xp_milestone: "#14b8a6",
  quest: "#8b5cf6",
  combat_achievement: "#f97316",
  collection_log: "#06b6d4",
  personal_best: "#84cc16",
  new_member: "#10b981",
  coffer_donation: "#eab308",
  coffer_withdrawal: "#ef4444",
  left_clan: "#6b7280",
  expelled: "#dc2626",
  pk: "#b91c1c",
  loot_key: "#d97706",
  clue_item: "#7c3aed",
  hcim_death: "#991b1b",
  diary: "#0ea5e9",
  unknown: "#374151",
};

const KIND_LABELS: Record<string, string> = {
  chat: "Chat",
  loot: "Loot",
  level_up: "Level Up",
  pet: "Pet",
  xp_milestone: "XP Milestone",
  quest: "Quest",
  combat_achievement: "Combat Achievement",
  collection_log: "Collection Log",
  personal_best: "Personal Best",
  new_member: "New Member",
  coffer_donation: "Coffer Donation",
  coffer_withdrawal: "Coffer Withdrawal",
  left_clan: "Left Clan",
  expelled: "Expelled",
  pk: "PK",
  loot_key: "Loot Key",
  clue_item: "Clue Item",
  hcim_death: "HCIM Death",
  diary: "Diary",
  unknown: "Unknown",
};

export const CHART_KINDS = [
  "chat", "loot", "level_up", "pet", "xp_milestone", "quest",
  "combat_achievement", "collection_log", "personal_best",
];

export function kindColor(kind: string): string {
  return KIND_COLORS[kind] ?? "#6b7280";
}

export function kindLabel(kind: string): string {
  return KIND_LABELS[kind] ?? kind.replace(/_/g, " ");
}

function kindCounts(record: MetricRecord): [string, number][] {
  return Object.entries(record.metrics).filter(
    (entry): entry is [string, number] => entry[0] !== TOTAL_KEY && typeof entry[1] === "number",
  );
}

/** One chart row a record, oldest first, with the kinds outside `CHART_KINDS` summed as `other`. */
export function chartRows(records: MetricRecord[]): Record<string, string | number>[] {
  return [...records].reverse().map((record) => {
    const counts = new Map(kindCounts(record));
    const other = [...counts].reduce((sum, [kind, n]) => (CHART_KINDS.includes(kind) ? sum : sum + n), 0);
    return {
      t: record.recorded_at,
      ...Object.fromEntries(CHART_KINDS.map((kind) => [kind, counts.get(kind) ?? 0])),
      other,
    };
  });
}

/** The lines of each kind across the records, most first. */
export function kindTotals(records: MetricRecord[]): [string, number][] {
  const totals = new Map<string, number>();
  for (const [kind, n] of records.flatMap(kindCounts)) totals.set(kind, (totals.get(kind) ?? 0) + n);
  return [...totals].sort(([, a], [, b]) => b - a);
}
