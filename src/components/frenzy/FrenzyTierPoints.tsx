import type { FrenzyTierEntry } from "@/types/frenzyTemplate";

export function formatThreshold(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}m`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}k`;
  return value.toLocaleString();
}

/** One cell per tier, the threshold over the points it pays; T4 also shows the multiplier. Reached tiers are green. */
export function FrenzyTierPoints({ entry, current }: { entry: FrenzyTierEntry; current: number }): React.ReactElement {
  const tiers = [
    [entry.tier1, entry.tier1_points],
    [entry.tier2, entry.tier2_points],
    [entry.tier3, entry.tier3_points],
    [entry.tier4, entry.tier4_points],
  ] as const;
  return (
    <div className="grid grid-cols-4 gap-1">
      {tiers.map(([threshold, points], i) => {
        const tone = current >= threshold ? "text-green-500" : "text-muted-foreground";
        return (
          <div key={i} className="text-center">
            <p className={`text-[10px] ${tone}`}>{formatThreshold(threshold)}</p>
            <p className={`text-xs font-semibold tabular-nums ${tone}`}>
              +{points}
              {i === 3 && entry.multiplier > 1 && <span className="text-yellow-500"> x{entry.multiplier}</span>}
            </p>
          </div>
        );
      })}
    </div>
  );
}
