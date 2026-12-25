import { useState } from "react";
import { Choices } from "@/components/graph/Choices";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { FRENZY_FACTOR } from "@/lib/frenzyCard";
import { cn } from "@/lib/utils";
import type { FrenzyActiveEvent } from "@/types/frenzy";
import { FrenzyLava, lavaHost, neighboursOf } from "../lava/FrenzyLava";
import { TeamIcon } from "../TeamIcon";
import { BossName, ItemName, Points, TeamHeads, TierRow, type BoardProps } from "./BoardParts";
import { itemsOf, teamItems, useTeamSheets, whole, type CardView, type ItemView, type TeamSheet, type TierView } from "./cards";

const ALL = "All";
/** The usual height of a boss row in px. */
const ROW = 190;

type Line = { key: string; tier: TierView; card?: CardView };

/** The teams that hold an item, by emblem, with their copies. */
function Holders({ views, sheets }: { views: ItemView[]; sheets: TeamSheet[] }): React.ReactElement {
  return <span className="fd-holders">{views.map(({ held, tone }, i) => held > 0 && <span key={i} title={`${sheets[i]!.team.name}: ${held}`} className={tone}><TeamIcon team={sheets[i]!.team} className="fz-emblem" />{held}</span>)}</span>;
}

/** The points of each team on a boss. The cell of a team with Frenzy active holds lava. */
function TeamCells({ card, tier, sheets }: { card: CardView; tier: TierView; sheets: TeamSheet[] }): React.ReactElement {
  const row = tier.cards.indexOf(card);
  const hasFrenzy = (at: number, team: number): boolean => {
    const own = tier.cards[at];
    return !!own && !!sheets[team]?.cards.get(own.key)?.isFrenzy;
  };
  const points = sheets.map((sheet) => sheet.cards.get(card.key)?.points ?? 0);
  const best = Math.max(...points);
  return (
    <>
      {points.map((value, i) => {
        const isFrenzy = hasFrenzy(row, i);
        return (
          <span key={i} className={cn("fz-cell font-rs-bold", value > 0 && value === best && "is-best", !value && "is-none", isFrenzy && lavaHost(neighboursOf(hasFrenzy, row, i)))}>
            {isFrenzy && <FrenzyLava />}
            <Points value={value} />
            {isFrenzy && <small title={`${sheets[i]!.team.name} has Frenzy, ${FRENZY_FACTOR}x`}>Frenzy</small>}
          </span>
        );
      })}
    </>
  );
}

function Items({ card, hasTeam, sheets }: Omit<BoardProps, "tiers"> & { card: CardView }): React.ReactElement {
  return (
    <ul className="fd-cells">
      {itemsOf(card).map((view, i) => (
        <li key={view.item.name}>
          <ItemName card={card} view={view} hasTeam={hasTeam} />
          <p>
            <b className="fd-value">{whole(view.value)}</b>
            {sheets ? <Holders views={teamItems(card, i, sheets)} sheets={sheets} /> : <span className={view.tone}>{hasTeam ? `${view.held}/${view.need}` : `x${view.need}`}</span>}
            {hasTeam && view.earned > 0 && <span className="fd-earned">+{whole(view.earned)}</span>}
          </p>
        </li>
      ))}
    </ul>
  );
}

/** A boss with all of its items and their values beside it. The row of a team with Frenzy active holds lava. */
function BossRow({ card, tier, hasTeam, sheets }: Omit<BoardProps, "tiers"> & { card: CardView; tier: TierView }): React.ReactElement {
  const row = tier.cards.indexOf(card);
  const hasFrenzy = (at: number, column: number): boolean => hasTeam && column === 0 && !!tier.cards[at]?.isFrenzy;
  const isFrenzy = hasFrenzy(row, 0);
  return (
    <div className={cn("fd-row is-wide", isFrenzy && lavaHost(neighboursOf(hasFrenzy, row, 0)))}>
      <div className="fd-lead"><BossName card={card} hasTeam={hasTeam} /></div>
      <Items card={card} hasTeam={hasTeam} sheets={sheets} />
      {sheets ? <TeamCells card={card} tier={tier} sheets={sheets} /> : hasTeam && <b className="fd-last font-rs-bold">{whole(card.points)}</b>}
      {isFrenzy && <FrenzyLava />}
    </div>
  );
}

/** The board as a table of bosses. The name, the value and the copies of all items stay in view, and a tier can stand alone. */
export function FrenzyTable({ tiers, hasTeam, sheets }: BoardProps): React.ReactElement {
  const [tier, setTier] = useState(ALL);
  const names = [ALL, ...tiers.map(({ name }) => name)].map((name): [string, string] => [name, name]);
  const shown = tier === ALL ? tiers : tiers.filter(({ name }) => name === tier);
  const lines = shown.flatMap((one): Line[] => [{ key: one.name, tier: one }, ...one.cards.map((card): Line => ({ key: card.key, tier: one, card }))]);
  return (
    <section className={cn("fd", sheets ? "is-versus" : !hasTeam && "is-board")} style={{ "--teams": sheets?.length ?? 0 } as React.CSSProperties}>
      <Choices label="Tier" names={names} open={tier} onOpen={setTier} />
      <VirtualLines items={lines} keyOf={({ key }) => key} size={ROW} head={sheets && <TeamHeads sheets={sheets} />}>
        {({ tier: one, card }) => (card ? <BossRow card={card} tier={one} hasTeam={hasTeam} sheets={sheets} /> : <TierRow tier={one} hasTeam={hasTeam} sheets={sheets} />)}
      </VirtualLines>
    </section>
  );
}

/** The board with a column for each team. */
export function EventTable({ event, tiers }: { event: FrenzyActiveEvent; tiers: TierView[] }): React.ReactElement {
  const { sheets, isError } = useTeamSheets(event.teams);
  if (isError) return <p className="text-destructive">The teams did not load.</p>;
  if (!sheets) return <p className="text-muted-foreground">Loading the teams...</p>;
  return <FrenzyTable tiers={tiers} hasTeam={false} sheets={sheets.length ? sheets : undefined} />;
}
