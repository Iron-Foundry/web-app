import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TierPoints } from "@/lib/frenzyEhbPoints";

const KEYS = ["tier1_points", "tier2_points", "tier3_points", "tier4_points"] as const;

/** The four tier points of an activity or a milestone. */
export function TierPointsFields({ value, onChange }: { value: TierPoints; onChange: (next: TierPoints) => void }): React.ReactElement {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
      {KEYS.map((key, i) => (
        <div key={key}>
          <Label className="text-xs text-muted-foreground">T{i + 1} points</Label>
          <Input
            type="number"
            min={0}
            value={value[key]}
            onChange={(e) => onChange({ ...value, [key]: Number(e.target.value) })}
            className="h-7 text-xs"
          />
        </div>
      ))}
    </div>
  );
}
