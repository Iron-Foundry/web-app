import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PlayerName } from "@/components/leaderboards/PlayerName";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import { WOM_RANK_COLOR } from "@/lib/leaderboardRanks";
import { shareOf, type RankedMember } from "@/lib/leaderboards/ranking";
import { formatNumber } from "@/lib/leaderboards/recordValues";
import { ClanRank } from "./ClanRank";

const PAGE_SIZE = 50;

interface PlayerTableProps {
  players: RankedMember[];
  /** The places that match the filter. */
  found: number[];
  chosen: number;
  onPick: (index: number) => void;
}

/** The players that match, fifty a page. A press on a row raises that player on the mountain. */
export function PlayerTable({ players, found, chosen, onPick }: PlayerTableProps): React.ReactElement {
  const ownRsns = useOwnRsns();
  const top = useRef<HTMLElement>(null);
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(found.length / PAGE_SIZE));
  const turn = (by: number): void => {
    setPage(page + by);
    top.current?.scrollIntoView({ block: "start" });
  };
  return (
    <section ref={top} className="ranking-table">
      <table>
        <thead>
          <tr><th>#</th><th>RSN</th><th>Clan rank</th><th>WOM rank</th><th>Points</th><th className="ranking-more">PvM</th><th className="ranking-more">Skilling</th></tr>
        </thead>
        <tbody>
          {found.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((index) => {
            const player = players[index]!;
            const { rsn, rank, points, boss_points: pvm, skill_points: skill } = player;
            return (
              <tr key={index} aria-selected={index === chosen} onClick={() => onPick(index)}>
                <td className="text-muted-foreground">{index + 1}</td>
                <td><button type="button"><PlayerName name={rsn} ownRsns={ownRsns} /></button></td>
                <td>{player.gem || player.clan_rank ? <ClanRank player={player} /> : <span className="text-muted-foreground">-</span>}</td>
                <td className={WOM_RANK_COLOR[rank]}>{rank}</td>
                <td className="font-rs-bold">{formatNumber(points)}</td>
                <td className="ranking-more">{formatNumber(pvm)} <small className="text-muted-foreground">{shareOf(pvm, pvm + skill)}%</small></td>
                <td className="ranking-more">{formatNumber(skill)} <small className="text-muted-foreground">{shareOf(skill, pvm + skill)}%</small></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {found.length === 0 && <p className="mt-8 text-muted-foreground">No players match this filter.</p>}
      {pages > 1 && (
        <div className="mt-5 flex items-center justify-center gap-6">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => turn(-1)}>Previous</Button>
          <span>Page {page + 1} of {pages}</span>
          <Button variant="outline" size="sm" disabled={page === pages - 1} onClick={() => turn(1)}>Next</Button>
        </div>
      )}
    </section>
  );
}
