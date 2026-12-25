import { useMemo } from "react";
import type { GoalList } from "@/api/goals";
import { ModelFigure } from "@/components/lava/NpcFigure";
import { VirtualLines } from "@/components/lists/VirtualLines";
import { useLeaderboardModels } from "@/hooks/useReference";
import { resolveFilterRank } from "@/lib/leaderboardRanks";
import { playerOutfit } from "@/lib/leaderboards/outfits";
import { doneIn } from "./goalLists";
import { GoalLines } from "./GoalLines";

/** The player in the gear of their gem, as on the leaderboards. */
export function PlayerFigure({ list }: { list: GoalList }): React.ReactElement | null {
  const { data: models } = useLeaderboardModels();
  const url = playerOutfit(models?.gear, { rank: resolveFilterRank(list) });
  return url ? <ModelFigure key={list.rsn} url={url} tall={1.95} name={`${list.rsn} in the gear of their rank`} /> : null;
}

export const Tally = ({ list }: { list: GoalList }): React.ReactElement => <span className="cg-tally">{doneIn(list.goals)} of {list.goals.length} complete</span>;

/** All players at the left, and the goals of the open one at the right. */
export function PlayerReader({ lists, openRsn, onOpen }: { lists: GoalList[]; openRsn: string | null; onOpen: (rsn: string) => void }): React.ReactElement | null {
  const named = useMemo(() => lists.toSorted((a, b) => a.rsn.localeCompare(b.rsn)), [lists]);
  const read = named.find(({ rsn }) => rsn === openRsn) ?? named[0];
  if (!read) return null;
  return (
    <div className="fb-reader">
      <div className="vl-fill">
        <VirtualLines items={named} keyOf={({ rsn }) => rsn} size={37} openKey={openRsn}>
          {(list) => <div className="vl-line is-pair" data-open={list === read || undefined}><button type="button" className="font-rs-bold" aria-current={list === read || undefined} onClick={() => onOpen(list.rsn)}>{list.rsn}</button><Tally list={list} /></div>}
        </VirtualLines>
      </div>
      <article className="fb-page">
        <header className="cg-player"><div><h2 className="font-rs-bold">{read.rsn}</h2><Tally list={read} /></div><PlayerFigure list={read} /></header>
        <GoalLines goals={read.goals} />
      </article>
    </div>
  );
}
