import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { rateLine, tierPointsFromRate, type MilestoneRate } from "@/lib/frenzyEhbPoints";
import type { FrenzyMilestone } from "@/types/frenzyTemplate";
import { TierPointsFields } from "./TierPointsFields";

const THRESHOLDS = ["tier1", "tier2", "tier3", "tier4"] as const;

interface Props {
  milestone: FrenzyMilestone;
  nameInput: React.ReactNode;
  /** The WOM rate kind this category uses; null for a category with no rate, such as clue scrolls. */
  rateKind: "ehb" | "ehp" | null;
  rate: MilestoneRate | null;
  pointsPerEhb: number | null;
  onUpdate: (m: FrenzyMilestone) => void;
  onRemove: () => void;
}

function RateNote({ rateKind, rate }: { rateKind: "ehb" | "ehp"; rate: MilestoneRate | null }): React.ReactElement {
  if (rate) return <p className="text-xs text-muted-foreground">{rateLine(rate)}</p>;
  return <p className="text-xs text-yellow-500">No {rateKind.toUpperCase()} rate. Set the points by hand.</p>;
}

/** One milestone: name, rate, thresholds, tier points, multiplier and unit. Calculate fills the tier points. */
export function MilestoneRow({ milestone, nameInput, rateKind, rate, pointsPerEhb, onUpdate, onRemove }: Props): React.ReactElement {
  function set<K extends keyof FrenzyMilestone>(key: K, value: FrenzyMilestone[K]): void {
    onUpdate({ ...milestone, [key]: value });
  }

  const canCalculate = rate !== null && pointsPerEhb !== null && pointsPerEhb > 0;
  return (
    <div className="rounded-lg border bg-card p-3 space-y-2">
      <div className="flex items-start gap-2">
        <div className="flex-1">{nameInput}</div>
        {rateKind && (
          <Button type="button" variant="outline" size="sm" className="h-8" disabled={!canCalculate}
            onClick={() => rate && pointsPerEhb && onUpdate({ ...milestone, ...tierPointsFromRate(milestone, rate.rate, pointsPerEhb) })}>
            Calculate
          </Button>
        )}
        <Button size="icon" variant="ghost" className="h-8 w-8 shrink-0" aria-label="Remove milestone" onClick={onRemove}>
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </div>
      {rateKind && milestone.name && <RateNote rateKind={rateKind} rate={rate} />}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {THRESHOLDS.map((t, i) => (
          <div key={t}>
            <Label className="text-xs text-muted-foreground">T{i + 1} threshold</Label>
            <Input type="number" value={milestone[t]} onChange={(e) => set(t, Number(e.target.value))} className="h-7 text-xs" />
          </div>
        ))}
      </div>
      <TierPointsFields value={milestone} onChange={(points) => onUpdate({ ...milestone, ...points })} />
      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs text-muted-foreground">T4 multiplier</Label>
          <Input type="number" step="0.1" value={milestone.multiplier} onChange={(e) => set("multiplier", Number(e.target.value))} className="h-7 text-xs" />
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Unit</Label>
          <Input value={milestone.unit} onChange={(e) => set("unit", e.target.value)} className="h-7 text-xs" />
        </div>
      </div>
    </div>
  );
}
