import { useEffect } from "react";
import { itemModelUrl } from "@/api/osrsAssets";
import { createStepsScene, type TierLeader } from "@/components/leaderboards/stage/stepsScene";
import { useIsPhone } from "@/hooks/useIsPhone";
import { useStageScene } from "@/hooks/useStageScene";
import { casketOf, type ClueBoard } from "@/lib/leaderboards/clues";

interface StepsStageProps {
  boards: ClueBoard[];
  chosen: number;
  /** The first player of each step, or null until the gear is known. */
  leaders: (TierLeader | null)[] | null;
  onPick: (index: number) => void;
}

/** The casket steps. A press on a step raises it. */
export function StepsStage({ boards, chosen, leaders, onPick }: StepsStageProps): React.ReactElement | null {
  const isPhone = useIsPhone();
  const names = boards.map(({ name }) => name);
  const caskets = boards.slice(0, -1).flatMap(({ key }) => casketOf(key) ?? []).map(itemModelUrl);
  const { host, scene, hasFailed } = useStageScene((box) => createStepsScene(box, { names, caskets, isPhone, onPick }), `${isPhone} ${names.join()}`);
  useEffect(() => scene?.choose(chosen), [scene, chosen]);
  useEffect(() => {
    if (scene && leaders) scene.showLeaders(leaders);
  }, [scene, leaders]);
  return hasFailed ? null : <div ref={host} className="board-scene is-wide is-steps" />;
}
