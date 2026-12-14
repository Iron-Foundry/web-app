import type { FrenzySubmissionStats as Stats } from "@/types/frenzy";

const LABELS: [keyof Stats, string][] = [
  ["total", "Total Submissions"],
  ["rejected", "Rejected Submissions"],
  ["auto_accepted", "Auto Accepted Submissions"],
  ["manual_accepted", "Manual Submissions Accepted"],
];

/** The event's submission counts, a strip at the foot of the standings card. */
export function FrenzySubmissionStats({ stats }: { stats: Stats }): React.ReactElement {
  return (
    <div className="border-t px-4 py-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
      {LABELS.map(([key, label]) => (
        <div key={key}>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="font-rs-bold text-lg tabular-nums">{stats[key].toLocaleString()}</p>
        </div>
      ))}
    </div>
  );
}
