import { toast } from "sonner";
import { useMoveMember } from "@/hooks/useFrenzyDraft";
import { useDropSignup } from "@/hooks/useFrenzySignupStaff";
import type { DraftMember, DraftView } from "@/types/frenzyDraft";
import { SubPicker } from "./SubPicker";
import { TeamRoster } from "./TeamRoster";
import type { ViewerZone } from "./ZoneOffset";

interface Props {
  view: DraftView;
  isStaff: boolean;
  signupCount: number;
  viewer: ViewerZone;
  freshPick: number | null;
}

const toastError = (err: unknown): void => {
  toast.error(err instanceof Error ? err.message : "The team could not be changed.");
};

/** Every team's full roster side by side; once the draft is complete staff move, drop and sub members. */
export function DraftTeams({ view, isStaff, signupCount, viewer, freshPick }: Props): React.ReactElement {
  const move = useMoveMember(view.event_id);
  const drop = useDropSignup(view.event_id);
  const target = Math.ceil(signupCount / view.teams.length);
  const canEdit = isStaff && view.state === "complete";

  function dropMember(member: DraftMember): void {
    if (!confirm(`Drop ${member.rsn} from the event?`)) return;
    drop.mutate(member.signup_id, { onError: toastError });
  }

  return (
    <section className="space-y-3">
      <h2 className="font-rs-bold text-2xl text-foreground">Teams</h2>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {view.teams.map((team) => (
          <TeamRoster
            key={team.team_id}
            team={team}
            target={target}
            pickingNow={view.state === "picking" && view.picking_team_id === team.team_id ? view.next_pick : null}
            freshPick={freshPick}
            moveTargets={canEdit ? view.teams.filter((t) => t.team_id !== team.team_id) : null}
            viewer={viewer}
            onMove={(member, teamId) => move.mutate({ signupId: member.signup_id, teamId }, { onError: toastError })}
            onDrop={dropMember}
            headerAction={canEdit ? <SubPicker eventId={view.event_id} team={team} /> : undefined}
          />
        ))}
      </div>
    </section>
  );
}
