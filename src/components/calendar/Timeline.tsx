import { useLayoutEffect, useMemo, useRef } from "react";
import type { CalendarEvent } from "@/api/calendar";
import { addDays, daysIn, isSameDay, mondayOf, placesOf, shortMonthText, weekdayText } from "./calendarDays";
import { Ledge } from "./Ledge";
import { eventKey, NoEvents, StepButtons, ZoneLine } from "./parts";

const WEEKS_BEFORE = 6;
const COUNT = 13 * 7;
/** The days a short event takes on its lane, so its text has room. */
const ROOM = 7;
/** The days in view before today. */
const LEAD = 2;

interface TimelineProps { events: CalendarEvent[]; now: Date; openEvent: (event: CalendarEvent) => void }

/** Thirteen weeks on one line. Each event is a ledge as long as its days, and its boss stands on it. */
export function Timeline({ events, now, openEvent }: TimelineProps): React.ReactElement {
  const box = useRef<HTMLDivElement>(null);
  const monday = mondayOf(now).getTime();
  const first = useMemo(() => addDays(new Date(monday), -7 * WEEKS_BEFORE), [monday]);
  const days = useMemo(() => Array.from({ length: COUNT }, (_, i) => addDays(first, i)), [first]);
  const places = placesOf(events, { first, count: COUNT, room: ROOM, now });
  const today = daysIn(first, now);
  const dayWidth = (): number => (box.current ? box.current.scrollWidth / COUNT : 0);
  const toToday = (behavior: ScrollBehavior): void => void box.current?.scrollTo({ left: (today - LEAD) * dayWidth(), behavior });
  // Chrome returns a promise from `scrollTo`, and React would call it as the cleanup.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { toToday("instant"); }, [first]);
  return (
    <section aria-label="Timeline">
      <div className="cal-viewbar"><StepButtons unit="week" step={(by) => box.current?.scrollBy({ left: by * 7 * dayWidth(), behavior: "smooth" })} toToday={() => toToday("smooth")} /><ZoneLine /></div>
      {places.length === 0 && <NoEvents />}
      <div className="cal-line" ref={box} tabIndex={0} role="region" aria-label="Weeks">
        <div className="cal-track" style={{ "--days": COUNT, "--lanes": Math.max(1, ...places.map(({ lane }) => lane + 1)), "--now": today } as React.CSSProperties}>
          <ol className="cal-scale">
            {days.map((day, i) => (
              <li key={i} data-week={day.getDay() === 1 || undefined} data-today={isSameDay(day, now) || undefined}>
                {(i === 0 || day.getDate() === 1) && <b className="font-rs-bold font-normal">{shortMonthText(day)}</b>}
                <span>{weekdayText(day).slice(0, 2)}</span>{day.getDate()}
              </li>
            ))}
          </ol>
          <div className="cal-lanes">
            <i className="cal-now" aria-hidden="true" />
            {places.map((place) => <Ledge key={eventKey(place.event)} place={place} room={ROOM} now={now} open={() => openEvent(place.event)} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
