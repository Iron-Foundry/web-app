import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { groupMembers, groupName } from "@/lib/frenzyEntryNames";
import { BossPicker } from "./BossPicker";

interface Props {
  /** The milestone name: one boss, or a group such as `Callisto / Artio`. */
  value: string;
  /** Lowercased names already on the card, the row's own excluded. */
  taken: ReadonlySet<string>;
  onChange: (name: string) => void;
}

function withName(taken: ReadonlySet<string>, name: string | undefined): ReadonlySet<string> {
  return name ? new Set([...taken, name.toLowerCase()]) : taken;
}

/** A KC milestone's boss, and with Group a second boss whose kills count towards the same tiers. */
export function BossGroupPicker({ value, taken, onChange }: Props): React.ReactElement {
  const [first = "", second] = groupMembers(value);
  const [adding, setAdding] = useState(false);
  const grouped = second !== undefined || adding;

  function ungroup(): void {
    setAdding(false);
    onChange(first);
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        <div className="flex-1">
          <BossPicker value={first} taken={withName(taken, second)} placeholder="Boss name..."
            onSelect={(b) => onChange(groupName([b.name, second ?? ""]))} />
        </div>
        <Button type="button" variant="outline" size="sm" aria-pressed={grouped}
          className={`h-8 ${grouped ? "text-primary" : ""}`} disabled={!first}
          onClick={() => (grouped ? ungroup() : setAdding(true))}>
          Group
        </Button>
      </div>
      {grouped && (
        <>
          <p className="text-xs text-muted-foreground">and</p>
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <BossPicker value={second ?? ""} taken={withName(taken, first)} placeholder="Boss name..."
                onSelect={(b) => onChange(groupName([first, b.name]))} />
            </div>
            <Button type="button" size="icon" variant="ghost" className="h-8 w-8 shrink-0 text-muted-foreground"
              aria-label="Remove boss" onClick={ungroup}>
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
