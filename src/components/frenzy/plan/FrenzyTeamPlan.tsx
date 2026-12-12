import { useMemo } from "react";
import { entryKey, flagNames, planChoices } from "@/lib/frenzyTeamPlan";
import type { FrenzyBoard } from "@/types/frenzy";
import { sectionId } from "../FrenzyTeamRail";
import { FrenzyPlanImage } from "./FrenzyPlanImage";
import { FrenzyPriorityTable } from "./FrenzyPriorityTable";
import { useTeamPlanState } from "./FrenzyTeamPlanContext";

const HEAD = "py-2 pr-3 text-left font-medium text-muted-foreground";

/** The Plan section of the viewer's own team page: the priority list and the needed sources. */
export function FrenzyTeamPlan({ board }: { board: FrenzyBoard }): React.ReactElement | null {
  const state = useTeamPlanState();
  const choices = useMemo(() => planChoices(board.tiers), [board]);
  const sourceIcons = useMemo(
    () => new Map(choices.filter((c) => c.item_name === null).map((c) => [entryKey(c), c.icon])),
    [choices],
  );
  if (!state?.plan) return null;
  const needs = [...state.flags.values()];

  return (
    <section id={sectionId("Plan")} className="scroll-mt-4 space-y-3">
      <h2 className="font-rs-bold text-2xl text-primary">Plan</h2>
      <div className="grid gap-5 xl:grid-cols-2">
        <div id={sectionId("Priorities")} className="scroll-mt-4 rounded-xl border bg-card p-5 space-y-3">
          <h3 className="font-rs-bold text-xl">Priorities</h3>
          <FrenzyPriorityTable eventId={state.eventId} plan={state.plan} choices={choices} />
        </div>
        <div id={sectionId("Needs")} className="scroll-mt-4 rounded-xl border bg-card p-5 space-y-3">
          <h3 className="font-rs-bold text-xl">Needs</h3>
          {needs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No member needs a source yet.</p>
          ) : (
            <table className="w-full text-sm">
              <thead><tr><th className={HEAD}>Source</th><th className={HEAD}>Needed by</th></tr></thead>
              <tbody>
                {needs.map((flags) => {
                  const first = flags[0];
                  if (!first) return null;
                  const { tier, source_name } = first;
                  return (
                    <tr key={`${tier}:${source_name}`} className="border-t border-border">
                      <td className="py-2 pr-3">
                        <span className="flex items-center gap-2">
                          <FrenzyPlanImage src={sourceIcons.get(entryKey({ tier, source_name, item_name: null }))} alt={source_name} />
                          {source_name}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-muted-foreground">{flagNames(flags)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
