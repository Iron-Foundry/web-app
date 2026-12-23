import { RankGem } from "@/components/leaderboards/PlayerName";
import { GEM_RANKS } from "@/lib/leaderboardRanks";
import { GEM_ICON } from "@/lib/rankGems";

const HIGHEST_FIRST = [...GEM_RANKS].reverse();

interface RankFilterListProps {
  active: string | null;
  onChange: (rank: string | null) => void;
  counts: Record<string, number>;
}

/** The ranks a board can be filtered by, each with its gem and how many records hold it. */
export function RankFilterList({ active, onChange, counts }: RankFilterListProps): React.ReactElement {
  const ranks = HIGHEST_FIRST.filter((rank) => GEM_ICON[rank] || counts[rank]);
  return (
    <div className="board-ranks">
      {[null, ...ranks].map((rank) => (
        <button key={rank ?? "all"} type="button" aria-pressed={active === rank} onClick={() => onChange(rank)}>
          <RankGem rank={rank} />
          <span>{rank ?? "All ranks"}</span>
          <span className="text-muted-foreground">{rank ? (counts[rank] ?? 0).toLocaleString("en-US") : ""}</span>
        </button>
      ))}
    </div>
  );
}
