import { Link } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { useControlPanel } from "@/context/ControlPanelContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { useActiveEvent } from "@/hooks/useFrenzy";
import { useFrenzyDraft } from "@/hooks/useFrenzyDraft";
import { useNowTick } from "@/hooks/useNowTick";
import { hasTeamsPlaying } from "@/lib/frenzyDraft";
import { formatLocalDateTime } from "@/lib/localDateTime";
import { countdownText } from "@/lib/timeLeft";
import type { FrenzyActiveEvent } from "@/types/frenzy";
import { FrenzySignup } from "../FrenzySignup";

const TAB = "board-choice font-rs-bold [&.active]:border-primary [&.active]:text-foreground";

function datesOf({ starts_at, ends_at }: FrenzyActiveEvent): string {
  if (starts_at && ends_at) return ` · ${formatLocalDateTime(starts_at)} - ${formatLocalDateTime(ends_at)}`;
  return ends_at ? ` · Ends ${formatLocalDateTime(ends_at)}` : "";
}

function Clock({ event: { starts_at, ends_at } }: { event: FrenzyActiveEvent }): React.ReactElement | null {
  const now = Date.now();
  const isComing = starts_at !== null && Date.parse(starts_at) > now;
  const next = isComing ? starts_at : ends_at && Date.parse(ends_at) > now ? ends_at : null;
  useNowTick(next !== null);
  if (!next) return ends_at ? <p className="comp-clock"><b className="font-rs-bold font-normal text-muted-foreground">Ended</b></p> : null;
  return <p className="comp-clock"><span className="text-muted-foreground">{isComing ? "Starts in" : "Ends in"}</span><b className="lava-hot font-rs-bold font-normal tabular-nums">{countdownText(next, now)}</b></p>;
}

/** The pages of the event, as text. Board and Players come with the teams, and Draft with the draft. */
function Pages({ isPlaying, hasDraft }: { isPlaying: boolean; hasDraft: boolean }): React.ReactElement {
  return (
    <nav aria-label="PVM Frenzy" className="fz-tabs">
      <Link to="/activities/frenzy" activeOptions={{ exact: true }} className={TAB}>Event</Link>
      {isPlaying && <Link to="/activities/frenzy/board" className={TAB}>Board</Link>}
      {isPlaying && <Link to="/activities/frenzy/players" className={TAB}>Players</Link>}
      {hasDraft && <Link to="/activities/frenzy/draft" className={TAB}>Draft</Link>}
    </nav>
  );
}

/** The frame of all frenzy pages: the event, its clock, the signup, and the pages. Only the event page has the large title. */
export function FrenzyFrame({ isEvent = false, children }: { isEvent?: boolean; children: React.ReactNode }): React.ReactElement {
  const { user } = useAuth();
  const roles = useEffectiveRoles(user?.effective_roles ?? []);
  const canManage = usePermissions().hasPermission("frenzy.admin", "edit", roles);
  const { openPanel } = useControlPanel();
  const { data: event, isLoading } = useActiveEvent();
  const { data: draft } = useFrenzyDraft(event?.id);
  const isPlaying = event ? hasTeamsPlaying(event.signups_open, draft) : false;
  return (
    <div className="lava-page comp fz">
      <div className="lava-inner pt-6">
        <div className="comp-flow is-once is-side">
          <header className={isEvent ? "fz-head" : "fz-head is-small"}>
            <div className="comp-title">
              <p className="text-muted-foreground">PVM Frenzy{event && datesOf(event)}</p>
              <h1 className="font-rs-bold">{event?.name ?? "PVM Frenzy"}</h1>
              {event && <Clock event={event} />}
            </div>
            <div className="fz-acts">
              {user && event && <FrenzySignup event={event} draft={draft} />}
              {canManage && <button type="button" className="text-primary hover:underline" onClick={() => openPanel("frenzy")}>Manage</button>}
            </div>
            <Pages isPlaying={isPlaying} hasDraft={Boolean(draft)} />
          </header>
          {isLoading && <p className="text-muted-foreground">Loading event...</p>}
          {!isLoading && !event && <p className="text-lg text-muted-foreground">No active event right now. Check back later!</p>}
          {!isLoading && children}
        </div>
      </div>
    </div>
  );
}
