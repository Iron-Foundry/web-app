import { RankGem } from "@/components/leaderboards/PlayerName";
import { GEM_RANK_COLOR } from "@/lib/leaderboardRanks";
import type { RankedMember } from "@/lib/leaderboards/ranking";
import { GEM_ICON } from "@/lib/rankGems";

/** The clan rank of a player with its gem. A rank that is no gem shows its name alone. */
export function ClanRank({ player: { gem, clan_rank } }: { player: RankedMember }): React.ReactElement | null {
  const rank = gem ?? clan_rank;
  if (!rank) return null;
  return (
    <span className="ranking-ranks">
      {GEM_ICON[rank] && <RankGem rank={rank} />}
      <span className={GEM_RANK_COLOR[rank] ?? "text-muted-foreground"}>{rank}</span>
    </span>
  );
}
