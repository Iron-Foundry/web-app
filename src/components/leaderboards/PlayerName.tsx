import { AccountHoverCard } from "@/components/accounts/accountHoverCard";
import { GEM_ICON } from "@/lib/rankGems";
import { cn } from "@/lib/utils";

/** The gem of a rank. A rank that is no gem leaves the space empty. */
export function RankGem({ rank }: { rank: string | null }): React.ReactElement {
  const gem = rank ? GEM_ICON[rank] : undefined;
  return gem ? <img src={gem} alt={`${rank} gem`} title={rank ?? undefined} className="board-gem" /> : <span className="board-gem" />;
}

interface PlayerNameProps {
  name: string;
  ownRsns: Set<string>;
  className?: string;
}

/** A player's name with their card on hover, in its own colour when it is the reader's own account. */
export function PlayerName({ name, ownRsns, className }: PlayerNameProps): React.ReactElement {
  return <AccountHoverCard rsn={name} className={cn(className, ownRsns.has(name.toLowerCase()) && "own-rsn")}>{name}</AccountHoverCard>;
}
