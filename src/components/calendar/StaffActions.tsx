import { useState } from "react";
import type { CalendarEvent } from "@/api/calendar";
import { Button } from "@/components/ui/button";
import { useCancelEvent } from "@/hooks/useDiscordEvents";
import { isOver } from "./calendarDays";

interface StaffActionsProps { event: CalendarEvent; now: Date; canEdit: boolean; canCancel: boolean; edit: () => void }

/** Edit and cancel, for an event that lives in Discord. A cancelled event cannot come back, so it asks first. */
export function StaffActions({ event, now, canEdit, canCancel, edit }: StaffActionsProps): React.ReactElement | null {
  const [isAsking, setAsking] = useState(false);
  const { mutate: cancel, isPending } = useCancelEvent();
  if (event.kind !== "discord" || isOver(event, now) || !(canEdit || canCancel)) return null;
  if (isAsking) {
    return (
      <div className="ef-ask">
        <p>Cancel this event in Discord? It cannot be restored.</p>
        <Button type="button" size="sm" variant="destructive" disabled={isPending} onClick={() => cancel(event)}>Cancel event</Button>
        <Button type="button" size="sm" variant="ghost" disabled={isPending} onClick={() => setAsking(false)}>Keep event</Button>
      </div>
    );
  }
  return (
    <div className="ef-ask">
      {canEdit && <Button type="button" size="sm" variant="secondary" onClick={edit}>Edit event</Button>}
      {canCancel && <Button type="button" size="sm" variant="ghost" onClick={() => setAsking(true)}>Cancel event</Button>}
    </div>
  );
}
