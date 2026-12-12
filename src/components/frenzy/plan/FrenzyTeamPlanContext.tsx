import { createContext, useContext, useMemo } from "react";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useMyTeamPlan, useToggleSourceFlag } from "@/hooks/useTeamPlan";
import { flagsBySource, sourceKey } from "@/lib/frenzyTeamPlan";
import type { PlanSource, SourceFlag, TeamPlan } from "@/types/frenzyTeamPlan";

interface TeamPlanState {
  eventId: number;
  plan: TeamPlan | undefined;
  flags: Map<string, SourceFlag[]>;
  toggle: (source: PlanSource) => void;
}

/** The viewer's own team plan. Null off the viewer's own team page, so no flag marker shows. */
const TeamPlanContext = createContext<TeamPlanState | null>(null);

export function useTeamPlanState(): TeamPlanState | null {
  return useContext(TeamPlanContext);
}

/** Loads the viewer's team plan once for the Plan section and every flag marker on the page. */
export function FrenzyTeamPlanProvider({ eventId, children }: { eventId: number; children: React.ReactNode }): React.ReactElement {
  const { data: plan } = useMyTeamPlan(eventId);
  const toggleFlag = useToggleSourceFlag(eventId);
  const flags = useMemo(() => flagsBySource(plan?.flags ?? []), [plan]);

  function toggle(source: PlanSource): void {
    const flagged = (flags.get(sourceKey(source)) ?? []).some((f) => f.is_mine);
    toggleFlag.mutate({ source, flagged }, { onError: (err) => toast.error(err.message) });
  }

  return <TeamPlanContext.Provider value={{ eventId, plan, flags, toggle }}>{children}</TeamPlanContext.Provider>;
}

/** The flag marker beside a source card's name: the viewer needs items from this source. */
export function SourceFlagButton({ tier, sourceName }: { tier: string; sourceName: string }): React.ReactElement | null {
  const state = useTeamPlanState();
  if (!state) return null;
  const source = { tier, source_name: sourceName };
  const mine = (state.flags.get(sourceKey(source)) ?? []).some((f) => f.is_mine);
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label="Need items from this source"
      aria-pressed={mine}
      className={`h-7 w-7 ${mine ? "text-primary" : "text-muted-foreground"}`}
      onClick={() => state.toggle(source)}
    >
      <Flag className="h-4 w-4" fill={mine ? "currentColor" : "none"} />
    </Button>
  );
}
