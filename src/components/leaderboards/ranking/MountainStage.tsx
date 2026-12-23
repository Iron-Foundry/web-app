import { useEffect, useMemo } from "react";
import { createMountainScene } from "@/components/leaderboards/stage/mountainScene";
import { useStageScene } from "@/hooks/useStageScene";
import { GEM_RANK_HEX } from "@/lib/leaderboardRanks";
import { playerOutfit, type GearModels } from "@/lib/leaderboards/outfits";
import { passesRanking, type RankedMember, type RankingFilter } from "@/lib/leaderboards/ranking";
import { GEM_ICON } from "@/lib/rankGems";

/** The top of a column whose player holds no gem. */
const BARE = "#6d4a3c";

interface MountainStageProps {
  players: RankedMember[];
  gear: GearModels | undefined;
  isReady: boolean;
  /** The players that stand up, by place. */
  standing: number[];
  filter: RankingFilter;
  onPick: (index: number) => void;
}

/** The ranking mountain. A press on a column raises its player. */
export function MountainStage({ players, gear, isReady, standing, filter, onPick }: MountainStageProps): React.ReactElement | null {
  const ranked = useMemo(
    () => (isReady ? players.map(({ rsn, points, gem }) => ({
      name: rsn, points, model: playerOutfit(gear, { rank: gem }), cap: (gem && GEM_ICON[gem] && GEM_RANK_HEX[gem]) || BARE,
    })) : null),
    [players, gear, isReady],
  );
  const { host, scene, hasFailed } = useStageScene((box) => createMountainScene(box, ranked ?? [], onPick), ranked);
  useEffect(() => scene?.choose(standing), [scene, standing]);
  useEffect(() => scene?.filter((index) => passesRanking(players[index]!, filter)), [scene, players, filter]);
  return hasFailed ? null : <div ref={host} className="board-scene" />;
}
