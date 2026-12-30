import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { FrenzyBroadcastField } from "@/components/frenzy/admin/FrenzyBroadcastField";
import { Facts } from "@/components/staff/PortalParts";
import { Button } from "@/components/ui/button";
import { useEvent, useEvents } from "@/hooks/useFrenzyEvents";
import { registerPage } from "@/lib/permissions";
import type { FrenzyEventSummary } from "@/types/frenzy";
import { datesOf, EVENT_PARTS, EventPartBody, NewEvent, TemplateBody, TemplateLines, useQueueOf, type EventPart } from "./parts";
import { Submissions } from "./Submissions";

registerPage({
  id: "frenzy.admin",
  label: "PVM Frenzy Admin",
  description: "Manage PVM Frenzy templates and events.",
});

const OTHER = ["Game broadcast", "Templates"] as const;
type OtherPart = (typeof OTHER)[number];
type Tab = "Submissions" | EventPart | OtherPart;
type EditTemplate = (id: number | null) => void;

/** The active event, or the newest one. */
const currentOf = (events: FrenzyEventSummary[]): FrenzyEventSummary | undefined => events.find((one) => one.is_active) ?? events[0];

const OtherBody = ({ part, edit }: { part: OtherPart; edit: EditTemplate }): React.ReactElement => (part === "Game broadcast" ? <FrenzyBroadcastField /> : <div className="cp-stack"><Button variant="outline" size="sm" onClick={() => edit(null)}>New Template</Button><TemplateLines open={edit} /></div>);

const Titles = <T extends Tab>({ tabs, tab, pick }: { tabs: readonly T[]; tab: Tab; pick: (tab: T) => void }): React.ReactElement => (
  <div className="cp-part-titles is-event">{tabs.map((one) => <button key={one} type="button" className="font-rs-bold" aria-current={one === tab ? "true" : undefined} onClick={() => pick(one)}>{one}</button>)}</div>
);

/** One event with all its parts under one row of titles. */
function OneEvent({ event, tab, setTab, edit, onGone }: { event: FrenzyEventSummary; tab: Tab; setTab: (tab: Tab) => void; edit: EditTemplate; onGone: () => void }): React.ReactElement {
  const queue = useQueueOf(event);
  const { data: detail } = useEvent(event.id);
  const part = EVENT_PARTS.find((one) => one === tab);
  const other = OTHER.find((one) => one === tab);
  return (
    <>
      <Facts facts={[{ label: "State", value: event.is_active ? "Active" : "Not active" }, { label: "Dates", value: datesOf(event) }, { label: "Teams", value: detail?.teams.length ?? "-" }, { label: "Signups", value: event.signups_open ? "Open" : "Closed" }]} />
      <Titles tabs={["Submissions", ...EVENT_PARTS, ...OTHER]} tab={tab} pick={setTab} />
      <div key={`${event.id}-${tab}`}>
        {part ? <EventPartBody event={event} part={part} onGone={onGone} /> : other ? <OtherBody part={other} edit={edit} /> : <Submissions {...queue} />}
      </div>
    </>
  );
}

/** Without an event, the broadcast and the templates stay in reach: a new event needs a template. */
function NoEvent({ edit }: { edit: EditTemplate }): React.ReactElement {
  const [part, setPart] = useState<OtherPart>("Templates");
  return <><Titles tabs={OTHER} tab={part} pick={setPart} /><OtherBody part={part} edit={edit} /></>;
}

/** One event fills the page. A row above changes the event. */
function Events({ events }: { events: FrenzyEventSummary[] }): React.ReactElement {
  const [id, setId] = useState<number | "new" | null>(null);
  const [tab, setTab] = useState<Tab>("Submissions");
  const [editing, setEditing] = useState<{ template: number | null } | null>(null);
  const event = events.find((one) => one.id === id) ?? currentOf(events);
  const edit: EditTemplate = (template) => setEditing({ template });
  const close = (): void => setEditing(null);
  if (editing) return <><button type="button" className="cp-back is-shown" onClick={close}><ArrowLeft aria-hidden="true" />PVM Frenzy</button><TemplateBody id={editing.template} onDone={close} /></>;
  const isNew = id === "new" || !event;
  return (
    <>
      <div className="cp-words">{events.map((one) => <button key={one.id} type="button" aria-pressed={!isNew && one === event} onClick={() => setId(one.id)}>{one.name}</button>)}<button type="button" aria-pressed={isNew} onClick={() => setId("new")}>New Event</button></div>
      {isNew ? <NewEvent onDone={() => setId(null)} /> : <OneEvent event={event} tab={tab} setTab={setTab} edit={edit} onGone={() => { setId(null); setTab("Submissions"); }} />}
      {!event && <NoEvent edit={edit} />}
    </>
  );
}

export function StaffFrenzyPage(): React.ReactElement {
  const { data: events, isError } = useEvents();
  return (
    <div className="cp-new is-frenzy">
      <div className="cp-head"><div><h1>PVM Frenzy</h1></div></div>
      {events ? <Events events={events} /> : <p className={isError ? "text-destructive" : undefined}>{isError ? "Failed to load the events." : "Loading..."}</p>}
    </div>
  );
}
