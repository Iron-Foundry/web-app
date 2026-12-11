import { Button } from "@/components/ui/button";
import { type TemplateNames, unmatchedNames } from "@/lib/frenzyMultiplierImport";
import type { FrenzyMultiplier } from "@/types/frenzyTemplate";
import { MultiplierRow } from "./MultiplierRow";

interface Props {
  mult: FrenzyMultiplier;
  index: number;
  total: number;
  names: TemplateNames;
  onChange: (mult: FrenzyMultiplier) => void;
  onBack: () => void;
  onDecide: (keep: boolean) => void;
  onKeepRest: () => void;
}

export function MultiplierImportStep({ mult, index, total, names, onChange, onBack, onDecide, onKeepRest }: Props): React.ReactElement {
  const unmatched = unmatchedNames([mult], names);
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Multiplier {index + 1} of {total}
      </p>
      <MultiplierRow
        mult={mult}
        sourceNames={names.sources}
        itemNames={names.items}
        onUpdate={onChange}
        onRemove={() => onDecide(false)}
      />
      {unmatched.length > 0 && (
        <ul className="space-y-0.5 text-xs">
          {unmatched.map((u) => (
            <li key={`${u.kind}|${u.name}`}>
              <span className="text-muted-foreground">No {u.kind} on this template: </span>
              <span className="text-yellow-500">"{u.name}"</span>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap justify-between gap-2">
        <Button variant="outline" size="sm" disabled={index === 0} onClick={onBack}>
          Back
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onKeepRest}>
            Keep Rest
          </Button>
          <Button variant="outline" size="sm" onClick={() => onDecide(false)}>
            Skip
          </Button>
          <Button size="sm" onClick={() => onDecide(true)}>
            Keep
          </Button>
        </div>
      </div>
    </div>
  );
}
