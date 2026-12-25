import { useState } from "react";
import { Link } from "@tanstack/react-router";
import type { FrenzyActiveEvent, FrenzyTeamDetail } from "@/types/frenzy";
import { whole } from "../board/cards";
import { TeamIcon } from "../TeamIcon";
import { rankedTeams, scoreParts } from "./standings";

const FIRST = 12;

function Participants({ names }: { names: string[] }): React.ReactElement | null {
  const [isWhole, setWhole] = useState(false);
  if (!names.length) return null;
  return <p className="fz-names">{(isWhole ? names : names.slice(0, FIRST)).join(", ")}{names.length > FIRST && <button type="button" className="ml-2 text-primary hover:underline" onClick={() => setWhole(!isWhole)}>{isWhole ? "show less" : `+${names.length - FIRST} more`}</button>}</p>;
}

/** The team: emblem, name, points, place, players, the parts of its score, and a way to the other teams. */
export function TeamHead({ event, detail }: { event: FrenzyActiveEvent; detail: FrenzyTeamDetail }): React.ReactElement {
  const teams = rankedTeams(event.teams);
  const place = teams.findIndex(({ slug }) => slug === detail.slug);
  return (
    <section className="fz-team">
      <nav aria-label="Teams" className="fz-tabs">{teams.map(({ id, slug, name }) => <Link key={id} to="/activities/frenzy/$teamSlug" params={{ teamSlug: slug }} className="board-choice [&.active]:border-primary [&.active]:text-foreground">{name}</Link>)}</nav>
      <div>
        <h2 className="font-rs-bold"><TeamIcon team={detail} className="fz-emblem" />{detail.name}</h2>
        <dl className="mb-facts">
          <div><dt>Points</dt><dd className="font-rs-bold">{whole(detail.scores.total)}{detail.pending_points > 0 && <small className="text-mk-blue">+{whole(detail.pending_points)} pending</small>}</dd></div>
          {place >= 0 && <div><dt>Place</dt><dd className="font-rs-bold">{place + 1}<small>of {teams.length}</small></dd></div>}
          {place >= 0 && scoreParts(teams[place]!).map(([name, points]) => <div key={name} className="is-part"><dt>{name}</dt><dd className="font-rs-bold">{whole(points)}</dd></div>)}
        </dl>
        <Participants names={detail.participants} />
      </div>
    </section>
  );
}
