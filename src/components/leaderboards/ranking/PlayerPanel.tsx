import { useState } from "react";
import type { LeaderboardModels } from "@/api/reference";
import { PlayerName } from "@/components/leaderboards/PlayerName";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import { WOM_RANK_COLOR } from "@/lib/leaderboardRanks";
import { pointsParts, shareOf, timeAgo, type RankedMember } from "@/lib/leaderboards/ranking";
import { formatNumber } from "@/lib/leaderboards/recordValues";
import { BreakdownDialog } from "./BreakdownDialog";
import { ClanRank } from "./ClanRank";
import { ShareBar } from "./ShareBar";

interface PlayerPanelProps {
  players: RankedMember[];
  /** The place of the one player that stands up, or -1 for several or none. */
  chosen: number;
  matches: number;
  models: LeaderboardModels | undefined;
}

/** The raised player: their place, ranks, points and what the points are made of. For several players it counts the matches. */
export function PlayerPanel({ players, chosen, matches, models }: PlayerPanelProps): React.ReactElement {
  const ownRsns = useOwnRsns();
  const [isOpen, setOpen] = useState(false);
  const player = players[chosen];
  if (!player) {
    return (
      <section className="ranking-player" aria-live="polite">
        <p className="text-muted-foreground">Matching players</p>
        <h2 className="font-rs-bold">{formatNumber(matches)}</h2>
        <p className="text-muted-foreground">of {formatNumber(players.length)}</p>
      </section>
    );
  }
  const parts = pointsParts(player);
  return (
    <section className="ranking-player" aria-live="polite">
      <p className="text-muted-foreground">Place {chosen + 1} of {formatNumber(players.length)}</p>
      <h2 className="font-rs-bold"><PlayerName name={player.rsn} ownRsns={ownRsns} /></h2>
      <p className="ranking-held"><ClanRank player={player} /><span className={WOM_RANK_COLOR[player.rank]}>{player.rank}</span></p>
      <p className="ranking-points font-rs-bold lava-hot">{formatNumber(player.points)}</p>
      <p className="text-muted-foreground">points, updated {timeAgo(player.updated_at)}</p>
      <ShareBar parts={parts} />
      <dl>
        {parts.map(({ label, value, color }) => (
          <div key={label}>
            <dt><i style={{ background: color }} />{label}</dt>
            <dd className="font-rs-bold">{formatNumber(value)}</dd>
            <dd className="text-muted-foreground">{shareOf(value, player.points)}%</dd>
          </div>
        ))}
      </dl>
      {player.username && <p className="mt-3 text-muted-foreground">Discord: <span className="text-foreground">{player.username}</span></p>}
      {player.alts.length > 0 && <p className="mt-3 text-muted-foreground">Known alts: <span className="text-foreground">{player.alts.join(", ")}</span></p>}
      <button type="button" className="mt-3 text-muted-foreground hover:text-foreground" onClick={() => setOpen(true)}>View breakdown</button>
      <BreakdownDialog player={player} isOpen={isOpen} onOpenChange={setOpen} models={models} />
    </section>
  );
}
