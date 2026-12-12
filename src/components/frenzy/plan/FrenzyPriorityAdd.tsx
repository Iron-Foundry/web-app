import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { entryKey, entryLabel, searchChoices, type PlanChoice } from "@/lib/frenzyTeamPlan";
import type { PriorityEntry } from "@/types/frenzyTeamPlan";
import { FrenzyPlanImage } from "./FrenzyPlanImage";

interface Props {
  choices: PlanChoice[];
  taken: PriorityEntry[];
  disabled: boolean;
  onAdd: (choice: PlanChoice) => void;
}

/** The captain's field under the priority list: search an item or a whole source, then add it. */
export function FrenzyPriorityAdd({ choices, taken, disabled, onAdd }: Props): React.ReactElement {
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<PlanChoice | null>(null);
  const results = useMemo(() => searchChoices(choices, query, taken), [choices, query, taken]);

  function add(): void {
    if (!picked) return;
    onAdd(picked);
    setPicked(null);
    setQuery("");
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input value={query} placeholder="Add an item or a whole source" aria-label="Add a priority" onChange={(e) => { setQuery(e.target.value); setPicked(null); }} />
        <Button type="button" variant="outline" onClick={add} disabled={!picked || disabled}>Add</Button>
      </div>
      <ul className="space-y-0.5">
        {results.map((choice) => (
          <li key={entryKey(choice)}>
            <button
              type="button"
              onClick={() => setPicked(choice)}
              className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted/40 ${picked && entryKey(picked) === entryKey(choice) ? "bg-muted" : ""}`}
            >
              <FrenzyPlanImage src={choice.icon} alt={entryLabel(choice)} />
              <span className="flex-1 truncate">{entryLabel(choice)}</span>
              <span className="text-xs text-muted-foreground">{choice.tier} · {choice.source_name}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
