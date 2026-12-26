import { useState } from "react";
import type { CalendarEvent, EventKind } from "@/api/calendar";
import { HotTitle } from "@/components/lava/HotTitle";
import { AreaNote } from "@/components/members/AreaHead";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { useCalendarEvents } from "@/hooks/useCalendar";
import { Agenda } from "./Agenda";
import { newDraft, type EventDraft } from "./eventDraft";
import { EventForm } from "./EventForm";
import { eventKey, KindFilter } from "./parts";
import { StaffSheet, useCan, type StaffTools } from "./StaffSheet";
import { Timeline } from "./Timeline";

type View = "timeline" | "list";

const VIEWS: [View, string][] = [["timeline", "Timeline"], ["list", "List"]];
const isWideWindow = (): boolean => window.matchMedia("(min-width: 64rem)").matches;

/** The timeline, or the list with its reader. An event opens in a window, or in the reader of a wide list. */
export function CalendarPage(): React.ReactElement {
  const { data, dataUpdatedAt, isError } = useCalendarEvents();
  const { user } = useAuth();
  const can = useCan();
  const [view, setView] = useState<View>("timeline");
  const [kind, setKind] = useState<EventKind | null>(null);
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [hasWindow, setWindow] = useState(false);
  const [draft, setDraft] = useState<EventDraft | null>(null);
  const tools: StaffTools = { can, host: user?.username ?? null, draft, setDraft };
  const now = new Date(dataUpdatedAt);
  const events = (data?.events ?? []).filter((event) => !kind || event.kind === kind);
  const open = events.find((event) => eventKey(event) === openKey);
  const openEvent = (event: CalendarEvent): void => {
    setOpenKey(eventKey(event));
    if (view === "timeline" || !isWideWindow()) setWindow(true);
  };
  const closeWindow = (): void => {
    setWindow(false);
    setDraft(null);
  };
  /** A press beside the window closes an event, and never throws away a draft. */
  const keepDraft = (press: Event): void => { if (draft) press.preventDefault(); };
  return (
    <div className="lava-inner cal is-wide">
      <header className="cal-head">
        <HotTitle words={["Clan", "Calendar"]} />
        <div className="cal-looks" role="group" aria-label="View">
          {VIEWS.map(([value, label]) => <button key={value} type="button" className="board-choice" aria-pressed={view === value} onClick={() => setView(value)}>{label}</button>)}
        </div>
      </header>
      <div className="cal-tools"><KindFilter kind={kind} setKind={setKind} />{data && can("create") && <Button type="button" onClick={() => setDraft(newDraft(new Date()))}>Create event</Button>}</div>
      {!data && <AreaNote>{isError ? "The calendar could not be loaded. Try again later." : "Loading..."}</AreaNote>}
      {data && view === "timeline" && <Timeline events={events} now={now} openEvent={openEvent} />}
      {data && view === "list" && <Agenda events={events} now={now} tools={tools} openKey={openKey} openEvent={openEvent} />}
      <Dialog open={hasWindow} onOpenChange={closeWindow}>
        {open && <DialogContent className="cal-window" aria-describedby={undefined} onInteractOutside={keepDraft}><StaffSheet event={open} now={now} tools={tools} isWide title={DialogTitle} /></DialogContent>}
      </Dialog>
      <Dialog open={draft !== null && !draft.event} onOpenChange={() => setDraft(null)}>
        <DialogContent className="cal-window" aria-describedby={undefined} onInteractOutside={keepDraft}>
          <DialogTitle className="sr-only">Create event</DialogTitle>
          {draft && <EventForm draft={draft} setDraft={setDraft} host={tools.host} canUpload={can("edit")} isWide />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
