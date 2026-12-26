import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CalendarEvent, EventKind } from "@/api/calendar";
import clanMark from "@/assets/LogoTSPSmall-320x320.png";
import { metricArt } from "@/components/competitions/metricArt";
import { useLeaderboardModels } from "@/hooks/useReference";
import { assetUrl } from "@/lib/assetUrl";
import { zoneText } from "./calendarDays";
import { artMetrics } from "./EventPlaces";

export const KIND_NAME: Record<EventKind, string> = { competition: "Competition", frenzy: "PVM Frenzy", tilerace: "Tile Race", discord: "Discord event" };

const KINDS: [EventKind | null, string][] = [[null, "All events"], ["competition", "Competitions"], ["frenzy", KIND_NAME.frenzy], ["tilerace", KIND_NAME.tilerace], ["discord", "Discord events"]];

/** The key of an event. The id alone repeats between a competition, a frenzy and a tile race. */
export const eventKey = ({ kind, id }: CalendarEvent): string => `${kind}-${id}`;

/** The banner of an event. The site serves its own from the API, and Discord serves its covers. */
export const bannerOf = ({ banner_url }: Pick<CalendarEvent, "banner_url">): string | null => (banner_url?.startsWith("/") ? assetUrl(banner_url) : banner_url ?? null);

/** The boss or the cape of a metric. The clan's mark stands in for an event that has none. */
export function EventArt({ metric, title }: { metric: string | undefined; title: string }): React.ReactElement {
  const { data: models } = useLeaderboardModels();
  const [failed, setFailed] = useState<string | null>(null);
  const still = metric ? metricArt(metric, models).still : null;
  const isMark = !still || still === failed;
  return <img className={isMark ? "is-mark" : undefined} src={isMark ? clanMark : still} alt={title} loading="lazy" onError={() => setFailed(still)} />;
}

/** A small image of an event: its banner, or its art. */
export function EventThumb({ event }: { event: CalendarEvent }): React.ReactElement {
  const banner = bannerOf(event);
  return <span className="cal-thumb">{banner ? <img className="is-banner" src={banner} alt={`${event.title} banner`} loading="lazy" /> : <EventArt metric={artMetrics(event)[0]} title={event.title} />}</span>;
}

export function KindFilter({ kind, setKind }: { kind: EventKind | null; setKind: (kind: EventKind | null) => void }): React.ReactElement {
  return (
    <div className="cal-kinds" role="group" aria-label="Event type">
      {KINDS.map(([value, label]) => <button key={label} type="button" className="board-choice" aria-pressed={value === kind} onClick={() => setKind(value)}>{label}</button>)}
    </div>
  );
}

export function StepButtons({ unit, step, toToday }: { unit: string; step: (by: number) => void; toToday: () => void }): React.ReactElement {
  return (
    <div className="cal-steps">
      <button type="button" aria-label={`Previous ${unit}`} onClick={() => step(-1)}><ChevronLeft /></button>
      <button type="button" className="cal-today" onClick={toToday}>Today</button>
      <button type="button" aria-label={`Next ${unit}`} onClick={() => step(1)}><ChevronRight /></button>
    </div>
  );
}

export const ZoneLine = (): React.ReactElement => <p className="cal-zone">Times in {zoneText()}</p>;

export const NoEvents = (): React.ReactElement => <p className="cal-none">No events are scheduled.</p>;
