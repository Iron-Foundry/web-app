import { Link } from "@tanstack/react-router";
import { short } from "@/components/graph/scales";
import { STATE_TEXT } from "@/lib/frenzyCard";
import { cn } from "@/lib/utils";
import { FrenzyCardImage } from "../FrenzyCardImage";
import { FrenzyCardMultiplier } from "../FrenzyCardMultiplier";
import { FrenzyRatePopover } from "../FrenzyRatePopover";
import { SourceFlagButton } from "../plan/FrenzyTeamPlanContext";
import { SubmitEntryButton } from "../submit/FrenzySubmitEntry";
import { TeamIcon } from "../TeamIcon";
import { pointsOf, tierCount, useCardArt, whole, type CardView, type ItemView, type TeamSheet, type TierView } from "./cards";

export interface BoardProps {
  tiers: TierView[];
  hasTeam: boolean;
  /** With sheets the board has a column for each team. */
  sheets?: TeamSheet[];
}

/** The boss of a card. The image of the card stands in for a source without a still. */
function CardStill({ card: { source } }: { card: CardView }): React.ReactElement {
  const { still } = useCardArt()(source.name);
  const src = still ?? source.icon_url;
  return src ? <img src={src} alt={source.name} loading="lazy" className={cn("fz-still", !still && "is-sprite")} /> : <span className="fz-still"><FrenzyCardImage source={source} /></span>;
}

/** The image and the name of an item, and the Submit button on the viewer's own team. */
export function ItemName({ card, view: { item, held, tone }, hasTeam }: { card: CardView; view: ItemView; hasTeam: boolean }): React.ReactElement {
  return (
    <span className="fd-name" data-held={!hasTeam || held > 0 || undefined}>
      {item.icon_url ? <img src={item.icon_url} alt={item.name} loading="lazy" /> : <i />}
      <span className={tone}>{item.name}</span>
      <SubmitEntryButton entry={{ kind: "item", name: item.name, tier: card.tier, source: card.source.name, icon: item.icon_url, unit: null }} />
    </span>
  );
}

/** The boss with its progress, its multipliers, its rates and its flag. */
export function BossName({ card, hasTeam }: { card: CardView; hasTeam: boolean }): React.ReactElement {
  const { source, isFrenzy, state, held, done, factor, tier } = card;
  return (
    <span className="fd-boss" title={source.hovertext || undefined}>
      <CardStill card={card} />
      <b className={cn("font-rs-bold", isFrenzy ? "lava-hot" : STATE_TEXT[state])}>{source.name}</b>
      <span className="fz-facts">
        {hasTeam && <span>{done}/{held.length}</span>}
        {factor > 1 && <span className="text-mk-yellow">{factor.toFixed(2)}x</span>}
        {hasTeam && <FrenzyCardMultiplier held={held.filter((count) => count > 0).length} total={held.length} />}
        <FrenzyRatePopover source={source} />
        <SourceFlagButton tier={tier} sourceName={source.name} />
      </span>
    </span>
  );
}

/** A figure in full, and in its short form on a phone. */
export const Points = ({ value }: { value: number }): React.ReactElement => <><span className="max-sm:hidden">{value ? whole(value) : "-"}</span><span className="sm:hidden">{value ? short(value) : "-"}</span></>;

/** The name of a tier with its counts, or with the points of each team. */
export function TierRow({ tier, hasTeam, sheets }: Omit<BoardProps, "tiers"> & { tier: TierView }): React.ReactElement {
  const values = sheets && pointsOf(tier.cards, sheets);
  const best = Math.max(...(values ?? []));
  return (
    <div className="fd-row is-tier">
      <h3 className="font-rs-bold">{tier.icon && <img src={tier.icon} alt={`${tier.name} icon`} />}{tier.name}</h3>
      {values ? (
        <>
          <span className="fd-extra" />
          {values.map((value, i) => <span key={i} className={cn("fz-cell font-rs-bold", value > 0 && value === best && "is-best", !value && "is-none")}><Points value={value} /></span>)}
        </>
      ) : <span className="fd-count">{tierCount(tier, hasTeam)}</span>}
    </div>
  );
}

/** The teams in their order, as the heads of their columns. */
export function TeamHeads({ sheets }: { sheets: TeamSheet[] }): React.ReactElement {
  return (
    <div className="fd-row is-heads">
      <span>Boss</span><span className="fd-extra">Items and their value</span>
      {sheets.map(({ team }, i) => (
        <Link key={team.id} to="/activities/frenzy/$teamSlug" params={{ teamSlug: team.slug }} data-place={i + 1}>
          <TeamIcon team={team} className="fz-emblem" />
          <span>{team.name}</span>
          <b className="font-rs-bold"><Points value={team.total_points} /></b>
          {team.pending_points > 0 && <small className="text-mk-blue">+{whole(team.pending_points)} pending</small>}
        </Link>
      ))}
    </div>
  );
}
