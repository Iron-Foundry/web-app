import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GROUP_MAX, groupMembers, groupName } from "@/lib/frenzyEntryNames";
import { BossPicker } from "./BossPicker";

interface Props {
  /** The milestone name: one boss, or a group such as `Callisto / Artio`. */
  value: string;
  /** Lowercased names already on the card, the row's own excluded. */
  taken: ReadonlySet<string>;
  onChange: (name: string) => void;
}

/** A KC milestone's boss. Group adds up to two more bosses whose kills count towards the same tiers. */
export function BossGroupPicker({ value, taken, onChange }: Props): React.ReactElement {
  const members = groupMembers(value);
  const [open, setOpen] = useState(Math.max(members.length, 1));
  const fields = Math.max(open, members.length, 1);
  const names = Array.from({ length: fields }, (_, i) => members[i] ?? "");
  const canGroup = fields < GROUP_MAX && names.every(Boolean);

  function pick(index: number, name: string): void {
    onChange(groupName(names.map((n, i) => (i === index ? name : n))));
  }

  function remove(index: number): void {
    setOpen(fields - 1);
    onChange(groupName(names.filter((_, i) => i !== index)));
  }

  function takenFor(index: number): ReadonlySet<string> {
    return new Set([...taken, ...names.filter((n, i) => n && i !== index).map((n) => n.toLowerCase())]);
  }

  return (
    <div className="space-y-1.5">
      {names.map((name, i) => (
        <div key={`${i}-${name}`} className="space-y-1.5">
          {i > 0 && <p className="text-xs text-muted-foreground">and</p>}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <BossPicker value={name} taken={takenFor(i)} placeholder="Boss name..." onSelect={(b) => pick(i, b.name)} />
            </div>
            {i === 0 ? (
              <Button type="button" variant="outline" size="sm" aria-pressed={fields > 1}
                className={`h-8 ${fields > 1 ? "text-primary" : ""}`} disabled={!canGroup}
                onClick={() => setOpen(fields + 1)}>
                Group
              </Button>
            ) : (
              <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-muted-foreground"
                aria-label="Remove boss" onClick={() => remove(i)}>
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
