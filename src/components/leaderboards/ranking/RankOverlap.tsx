import { ALL_WOM_RANKS, GEM_RANK_HEX, WOM_RANK_COLOR } from "@/lib/leaderboardRanks";
import type { RankingStats } from "@/types/leaderboard";
import { ShareBar } from "./ShareBar";

/** Which clan ranks the players of each WOM rank hold, and how their points split on average. */
export function RankOverlap({ stats }: { stats: RankingStats }): React.ReactElement {
  return (
    <section className="ranking-overlap">
      <h2 className="font-rs-bold">Rank overlap</h2>
      {ALL_WOM_RANKS.filter((rank) => stats.rank_distribution[rank]).map((rank) => {
        const held = stats.rank_overlap[rank] ?? {};
        const parts = Object.entries(GEM_RANK_HEX).flatMap(([gem, color]) => (held[gem] ? [{ label: gem, value: held[gem], color }] : []));
        return (
          <div key={rank}>
            <span className={WOM_RANK_COLOR[rank]}>{rank}</span>
            {parts.length ? <ShareBar parts={parts} /> : <span className="text-muted-foreground">No clan ranks</span>}
            <span className="text-muted-foreground">{parts.reduce((sum, { value }) => sum + value, 0)}</span>
          </div>
        );
      })}
      <p className="text-muted-foreground">
        Average points: <b className="font-rs-bold font-normal text-foreground">{stats.avg_boss_pct}%</b> PvM,{" "}
        <b className="font-rs-bold font-normal text-foreground">{stats.avg_skill_pct}%</b> Skilling
      </p>
    </section>
  );
}
