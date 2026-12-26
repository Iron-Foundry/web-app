import { User, Users } from "lucide-react";
import type { CalendarEvent } from "@/api/calendar";
import { useSeen } from "@/hooks/useSeen";
import { clockText, isOver, shortDayText, stateText, type LedgePlace } from "./calendarDays";
import { artMetrics, EventPlaces, type EventPlace } from "./EventPlaces";
import { bannerOf, EventArt, KIND_NAME } from "./parts";

const TOP = 3;
/** A ledge of many weeks is wider than a phone, so a small part of it in view is enough. */
const SEEN_SHARE = 0.01;

function datesText({ kind, starts_at, ends_at }: CalendarEvent): string {
  if (kind !== "discord" && ends_at) return `${shortDayText(starts_at)} - ${shortDayText(ends_at)}`;
  return `${shortDayText(starts_at)}, ${clockText(starts_at)}${ends_at ? ` - ${clockText(ends_at)}` : ""}`;
}

/** The host and the interested members of a Discord event, or the number of players. */
function Who({ event, players }: { event: CalendarEvent; players: number | null }): React.ReactElement | null {
  if (event.kind === "discord") return <span className="ledge-who">{event.host && <><User aria-label="Host" />{event.host}</>}<Users aria-label="Interested" />{event.interested ?? 0}</span>;
  return players ? <span className="ledge-who"><Users aria-label="Players" />{players}</span> : null;
}

function Top({ places }: { places: EventPlace[] }): React.ReactElement | null {
  if (!places.length) return null;
  return (
    <span className="ledge-top">
      {places.slice(0, TOP).map(({ place, name, score }) => <span key={name}><b className="font-rs-bold font-normal">{place}</b><span>{name}</span><em>{score}</em></span>)}
    </span>
  );
}

interface LedgeProps { place: LedgePlace; room: number; now: Date; open: () => void }

/** One event on the line, with its main facts on it and its boss at its end. */
export function Ledge({ place: { event, from, long, lane, isShort }, room, now, open }: LedgeProps): React.ReactElement {
  const [box, isSeen] = useSeen<HTMLButtonElement>(SEEN_SHARE);
  const banner = bannerOf(event);
  return (
    <button ref={box} type="button" className={`ledge is-${event.kind}`} data-short={isShort || undefined} data-banner={banner ? true : undefined} data-over={isOver(event, now) || undefined} style={{ "--from": from, "--long": long, "--room": Math.max(long, room), "--lane": lane } as React.CSSProperties} aria-label={`${event.title}, ${KIND_NAME[event.kind]}`} onClick={open}>
      <span className="ledge-in">
        <span className="ledge-art">
          {banner && <img className="ledge-banner" src={banner} alt={`${event.title} banner`} loading="lazy" />}
          <span className="ledge-boss"><EventArt metric={artMetrics(event)[0]} title={event.title} /></span>
        </span>
        <EventPlaces event={event} now={now} isShown={isSeen}>
          {({ places, players }) => (
            <span className="ledge-info">
              <b className="ledge-title font-rs-bold font-normal">{event.title}</b>
              <span className="ledge-facts"><span>{datesText(event)}</span><span className="ledge-state">{stateText(event, now)}</span><Who event={event} players={players} /></span>
              <Top places={places} />
            </span>
          )}
        </EventPlaces>
      </span>
      <i className="ledge-bar" aria-hidden="true" />
    </button>
  );
}
