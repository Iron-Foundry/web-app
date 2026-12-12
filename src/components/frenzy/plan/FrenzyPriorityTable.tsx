import { useMemo } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSavePriorities } from "@/hooks/useTeamPlan";
import { choiceEntry, entryKey, entryLabel, moveEntry, removeEntry, type PlanChoice } from "@/lib/frenzyTeamPlan";
import type { PriorityEntry, TeamPlan } from "@/types/frenzyTeamPlan";
import { FrenzyPlanImage } from "./FrenzyPlanImage";
import { FrenzyPriorityAdd } from "./FrenzyPriorityAdd";

interface Props {
  eventId: number;
  plan: TeamPlan;
  choices: PlanChoice[];
}

const HEAD = "py-2 pr-3 text-left font-medium text-muted-foreground";

function Tool({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: React.ReactNode }): React.ReactElement {
  return (
    <Button type="button" variant="ghost" size="icon-sm" aria-label={label} className="h-7 w-7 text-muted-foreground" onClick={onClick} disabled={disabled}>
      {children}
    </Button>
  );
}

/** The team's priority list in order. The captain moves, removes and adds entries. */
export function FrenzyPriorityTable({ eventId, plan, choices }: Props): React.ReactElement {
  const save = useSavePriorities(eventId);
  const icons = useMemo(() => new Map(choices.map((c) => [entryKey(c), c.icon])), [choices]);
  const entries = plan.priorities;
  const edit = plan.can_edit_priorities;

  function change(next: PriorityEntry[]): void {
    save.mutate(next, { onError: (err) => toast.error(err.message) });
  }

  return (
    <>
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">No priorities yet.</p>
      ) : (
        <table className="w-full text-sm">
          <thead><tr><th className={HEAD}>#</th><th className={HEAD}>Entry</th><th className={HEAD}>Card</th><th /></tr></thead>
          <tbody>
            {entries.map((entry, index) => (
              <tr key={entryKey(entry)} className="border-t border-border">
                <td className="py-2 pr-3 tabular-nums">{index + 1}</td>
                <td className="py-2 pr-3">
                  <span className="flex items-center gap-2"><FrenzyPlanImage src={icons.get(entryKey(entry))} alt={entryLabel(entry)} />{entryLabel(entry)}</span>
                </td>
                <td className="py-2 pr-3 text-muted-foreground">{entry.tier} · {entry.source_name}</td>
                <td className="py-2 text-right whitespace-nowrap">
                  {edit && (
                    <>
                      <Tool label="Move up" onClick={() => change(moveEntry(entries, index, -1))} disabled={save.isPending || index === 0}><ChevronUp className="h-4 w-4" /></Tool>
                      <Tool label="Move down" onClick={() => change(moveEntry(entries, index, 1))} disabled={save.isPending || index === entries.length - 1}><ChevronDown className="h-4 w-4" /></Tool>
                      <Tool label="Remove" onClick={() => change(removeEntry(entries, index))} disabled={save.isPending}><X className="h-4 w-4" /></Tool>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {edit && <FrenzyPriorityAdd choices={choices} taken={entries} disabled={save.isPending} onAdd={(c) => change([...entries, choiceEntry(c)])} />}
    </>
  );
}
