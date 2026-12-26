import type { CalendarEvent } from "@/api/calendar";
import { useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import type { PermAction } from "@/types/permissions";
import { draftOf, type EventDraft } from "./eventDraft";
import { EventForm } from "./EventForm";
import { EventSheet } from "./EventSheet";
import { StaffActions } from "./StaffActions";

/** What the member may do on the calendar, and the Discord event they write. */
export interface StaffTools {
  can: (action: PermAction) => boolean;
  host: string | null;
  draft: EventDraft | null;
  setDraft: (draft: EventDraft | null) => void;
}

export function useCan(): StaffTools["can"] {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const roles = useEffectiveRoles(user?.effective_roles ?? []);
  return (action) => Boolean(user) && hasPermission("calendar", action, roles);
}

interface StaffSheetProps { event: CalendarEvent; now: Date; tools: StaffTools; isWide: boolean; title?: React.ElementType }

/** An open event with the controls of staff, or its fields in its place while they edit it. */
export function StaffSheet({ event, now, tools, isWide, title: Title }: StaffSheetProps): React.ReactElement {
  const { can, host, draft, setDraft } = tools;
  if (draft?.event && draft.event.id === event.id) {
    return (
      <>
        {Title && <Title className="sr-only">Edit event</Title>}
        <EventForm draft={draft} setDraft={setDraft} host={host} canUpload={can("edit")} isWide={isWide} />
      </>
    );
  }
  const actions = <StaffActions event={event} now={now} canEdit={can("edit")} canCancel={can("delete")} edit={() => setDraft(draftOf(event))} />;
  return <EventSheet event={event} now={now} canEdit={can("edit")} isWide={isWide} title={Title} actions={actions} />;
}
