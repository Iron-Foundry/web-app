import { Link } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { CalendarEvent } from "@/api/calendar";
import { TeamIcon } from "@/components/frenzy/TeamIcon";
import { Button } from "@/components/ui/button";
import { fmtCompetitionLabel } from "@/lib/competitions";
import { BannerControls } from "./BannerControls";
import { isOver, stateText, whenText, zoneText } from "./calendarDays";
import { artMetrics, EventPlaces, trackedMetrics, type EventPlace } from "./EventPlaces";
import { bannerOf, EventArt, KIND_NAME } from "./parts";

/** The banner of an event, or the art of all its metrics side by side. */
function Cover({ event }: { event: CalendarEvent }): React.ReactElement {
  const banner = bannerOf(event);
  if (banner) return <div className="sheet-cover is-banner"><img src={banner} alt={`${event.title} banner`} /></div>;
  const metrics = artMetrics(event);
  if (!metrics.length) return <div className="sheet-cover"><EventArt metric={undefined} title={event.title} /></div>;
  return <div className="sheet-cover">{metrics.map((metric) => <EventArt key={metric} metric={metric} title={fmtCompetitionLabel(metric)} />)}</div>;
}

function boardFacts({ board }: CalendarEvent): [string, string][] {
  if (!board) return [];
  return [["Team size", String(board.team_size)], ["Board", `${board.grid_cols} x ${board.grid_rows}`], ["Dice", `${board.dice_count}d${board.dice_sides}`]];
}

function Facts({ event, players }: { event: CalendarEvent; players: number | null }): React.ReactElement {
  const rows: [string, string | null | undefined][] = [
    ["When", whenText(event)], ["Where", event.where], ["Host", event.host],
    ["Tracks", event.kind === "competition" ? trackedMetrics(event).map(fmtCompetitionLabel).join(", ") : null],
    ["Players", players ? String(players) : null], ...boardFacts(event),
  ];
  return (
    <dl className="cal-facts">
      {rows.map(([name, value]) => value && <div key={name}><dt>{name}</dt><dd>{value}{name === "When" && <small>{zoneText()}</small>}</dd></div>)}
    </dl>
  );
}

function OpenLink({ event }: { event: CalendarEvent }): React.ReactElement | null {
  if (event.kind === "competition") return <Link to="/competitions/$compId" params={{ compId: event.id }} search={{ tab: undefined }}>Open competition</Link>;
  if (event.kind === "frenzy") return <Link to="/activities/frenzy">Open PVM Frenzy</Link>;
  if (event.kind === "tilerace") return <Link to="/activities/tilerace">Open Tile Race</Link>;
  return <a href={event.discord_url ?? undefined} target="_blank" rel="noreferrer">Open in Discord</a>;
}

function Places({ title, places }: { title: string; places: EventPlace[] }): React.ReactElement | null {
  if (!places.length) return null;
  return (
    <section>
      <h3 className="font-rs-bold">{title}</h3>
      <ol className="sheet-places">
        {places.map(({ place, name, score, icon }) => (
          <li key={name} data-place={place}><b className="font-rs-bold font-normal">{place}</b>{icon !== undefined && <TeamIcon team={{ name, icon_url: icon }} className="h-7 w-7" />}<span>{name}</span><em>{score}</em></li>
        ))}
      </ol>
    </section>
  );
}

function People({ event: { interested, interested_names: names } }: { event: CalendarEvent }): React.ReactElement | null {
  if (!interested) return null;
  const left = interested - names.length;
  return (
    <section>
      <h3 className="font-rs-bold">{interested} interested</h3>
      {names.length > 0 && <p className="sheet-people">{names.join(", ")}{left > 0 && <span> and {left} more</span>}</p>}
    </section>
  );
}

/** Members write the text of a Discord event, so raw HTML in it is dropped. */
const RichText = ({ text }: { text: string }): React.ReactElement => <div className="sheet-text"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml>{text}</ReactMarkdown></div>;

interface EventSheetProps { event: CalendarEvent; now: Date; canEdit: boolean; isWide: boolean; title?: React.ElementType; actions?: React.ReactNode }

/** All an event holds. `isWide` puts the text and the facts side by side. */
export function EventSheet({ event, now, canEdit, isWide, title: Title = "h2", actions }: EventSheetProps): React.ReactElement {
  return (
    <article className={`sheet ${isWide ? "is-spread" : ""}`}>
      <header>
        <Cover event={event} />
        {canEdit && <BannerControls event={event} />}
        <div className="sheet-head">
          <p className={`cal-kind is-${event.kind}`}>{KIND_NAME[event.kind]}</p>
          <Title className="cal-name font-rs-bold font-normal">{event.title}</Title>
          <p className="cal-state font-rs-bold lava-hot">{stateText(event, now)}</p>
        </div>
      </header>
      <EventPlaces event={event} now={now} isShown>
        {({ places, players }) => (
          <div className="sheet-main">
            <aside><Facts event={event} players={players} /><Button asChild className="w-fit">{OpenLink({ event })}</Button>{actions}</aside>
            <div className="sheet-body">{event.text && <RichText text={event.text} />}<Places title={isOver(event, now) ? "Result" : "Standings"} places={places} /><People event={event} /></div>
          </div>
        )}
      </EventPlaces>
    </article>
  );
}
