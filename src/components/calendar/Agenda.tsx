import { useState } from "react";
import type { CalendarEvent } from "@/api/calendar";
import { UnderlineTabs } from "@/components/layout/UnderlineTabs";
import { useSeen } from "@/hooks/useSeen";
import { byStart, clockText, hasStarted, isOver, isRunning, isSameDay, monthText, shortDayText, startOfDay, stateText, weekdayText } from "./calendarDays";
import { EventPlaces, type EventPlace } from "./EventPlaces";
import { eventKey, EventThumb, KIND_NAME, NoEvents, ZoneLine } from "./parts";
import { StaffSheet, type StaffTools } from "./StaffSheet";

type Side = "upcoming" | "past";
interface DayGroup { day: Date; events: CalendarEvent[] }

/** The events under the day each one starts on, in the order they come in. */
function groupByDay(events: CalendarEvent[]): DayGroup[] {
  return events.reduce<DayGroup[]>((groups, event) => {
    const day = startOfDay(new Date(event.starts_at));
    const last = groups.at(-1);
    return last && isSameDay(last.day, day) ? [...groups.slice(0, -1), { day, events: [...last.events, event] }] : [...groups, { day, events: [event] }];
  }, []);
}

function timesText({ kind, starts_at, ends_at }: CalendarEvent): string {
  if (!ends_at) return clockText(starts_at);
  return kind === "discord" ? `${clockText(starts_at)} - ${clockText(ends_at)}` : `${clockText(starts_at)}, until ${shortDayText(ends_at)}`;
}

/** The place, the host and the interested members, or the winner. */
function briefText(event: CalendarEvent, [first]: EventPlace[], now: Date): string | null {
  if (event.kind === "discord") return [event.where, event.host && `hosted by ${event.host}`, `${event.interested ?? 0} interested`].filter(Boolean).join(", ");
  return first ? `${isOver(event, now) ? "Won by" : "Led by"} ${first.name}, ${first.score}` : null;
}

interface RowProps { event: CalendarEvent; now: Date; isOpen: boolean; open: () => void }

function Row({ event, now, isOpen, open }: RowProps): React.ReactElement {
  const [box, isSeen] = useSeen<HTMLLIElement>();
  return (
    <li ref={box} className="cal-row" data-open={isOpen || undefined}>
      <EventThumb event={event} />
      <div>
        <button type="button" className="fb-open" onClick={open}>{event.title}</button>
        <p><span className={`cal-kind is-${event.kind}`}>{KIND_NAME[event.kind]}</span> {isRunning(event, now) ? stateText(event, now) : timesText(event)}</p>
        <EventPlaces event={event} now={now} isShown={isSeen}>
          {({ places }) => { const brief = briefText(event, places, now); return brief && <p>{brief}</p>; }}
        </EventPlaces>
      </div>
    </li>
  );
}

interface AgendaProps { events: CalendarEvent[]; now: Date; tools: StaffTools; openKey: string | null; openEvent: (event: CalendarEvent) => void }

/** The events by day at the left, and the open one at the right with all its details. */
export function Agenda({ events, now, tools, openKey, openEvent }: AgendaProps): React.ReactElement {
  const sorted = [...events].sort(byStart);
  const [side, setSide] = useState<Side>(() => (sorted.some((event) => eventKey(event) === openKey && isOver(event, now)) ? "past" : "upcoming"));
  const running = sorted.filter((event) => isRunning(event, now));
  const listed = side === "past" ? sorted.filter((event) => isOver(event, now)).reverse() : sorted.filter((event) => !hasStarted(event, now));
  const shown = side === "past" ? listed : [...listed, ...running];
  const open = shown.find((event) => eventKey(event) === openKey) ?? shown[0];
  const row = (event: CalendarEvent): React.ReactElement => <Row key={eventKey(event)} event={event} now={now} isOpen={event === open} open={() => openEvent(event)} />;
  return (
    <section aria-label="List">
      <div className="cal-viewbar"><UnderlineTabs className="border-b-0" tabs={[{ value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }]} value={side} onChange={setSide} label="Events" /><ZoneLine /></div>
      <div className="cal-agenda">
        <div>
          {shown.length === 0 && <NoEvents />}
          {side === "upcoming" && running.length > 0 && <section className="cal-date"><h2 className="font-rs-bold">On now</h2><ul>{running.map(row)}</ul></section>}
          {groupByDay(listed).map(({ day, events: started }) => (
            <section key={day.getTime()} className="cal-date" data-today={isSameDay(day, now) || undefined}>
              <h2 className="font-rs-bold"><b className="font-normal">{day.getDate()}</b><span>{isSameDay(day, now) ? "Today" : weekdayText(day)}<small>{monthText(day)}</small></span></h2>
              <ul>{started.map(row)}</ul>
            </section>
          ))}
        </div>
        {open && <div className="cal-reader"><StaffSheet key={eventKey(open)} event={open} now={now} tools={tools} isWide={false} /></div>}
      </div>
    </section>
  );
}
