import { useState } from "react";
import { Button } from "@/components/ui/button";
import { templateNames } from "@/lib/frenzyMultiplierImport";
import type { FrenzyMultiplier, FrenzyTierData } from "@/types/frenzyTemplate";
import { FileJson, Plus } from "lucide-react";
import { MultiplierImportDialog } from "./MultiplierImportDialog";
import { MultiplierRow } from "./MultiplierRow";

interface Props {
  multipliers: FrenzyMultiplier[];
  tiers: Record<string, FrenzyTierData>;
  onChange: (multipliers: FrenzyMultiplier[]) => void;
}

export function MultiplierEditor({ multipliers, tiers, onChange }: Props): React.ReactElement {
  const [importing, setImporting] = useState(false);
  const names = templateNames(tiers);

  function update(index: number, updated: FrenzyMultiplier): void {
    const next = [...multipliers];
    next[index] = updated;
    onChange(next);
  }

  function remove(index: number): void {
    onChange(multipliers.filter((_, i) => i !== index));
  }

  function add(): void {
    onChange([
      ...multipliers,
      { name: "", description: "", affects: [], factor: 1.25, requirement: [] },
    ]);
  }

  return (
    <div className="space-y-2">
      {multipliers.map((m, i) => (
        <MultiplierRow
          key={i}
          mult={m}
          sourceNames={names.sources}
          itemNames={names.items}
          onUpdate={(updated) => update(i, updated)}
          onRemove={() => remove(i)}
        />
      ))}
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={add}>
          <Plus className="h-4 w-4 mr-2" />
          Add Multiplier
        </Button>
        <Button variant="outline" size="sm" onClick={() => setImporting(true)}>
          <FileJson className="h-4 w-4 mr-2" />
          Import JSON
        </Button>
      </div>
      <MultiplierImportDialog
        open={importing}
        onOpenChange={setImporting}
        current={multipliers}
        names={names}
        onImport={onChange}
      />
    </div>
  );
}
