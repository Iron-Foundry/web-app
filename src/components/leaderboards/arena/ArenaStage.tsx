import { useEffect, useState } from "react";
import type { ArenaCast } from "@/components/leaderboards/stage/arenaCast";
import { createArenaScene } from "@/components/leaderboards/stage/arenaScene";
import { useStageScene } from "@/hooks/useStageScene";
import { cn } from "@/lib/utils";

interface ArenaStageProps {
  /** Null until the models are known. */
  cast: ArenaCast | null;
  still: string | null;
}

/** The 3D arena of a board. The still image stands in where the model or the 3D canvas does not load. */
export function ArenaStage({ cast, still }: ArenaStageProps): React.ReactElement {
  const [hasSubject, setSubject] = useState(true);
  const { host, scene, hasFailed } = useStageScene((box) => createArenaScene(box, setSubject), "arena");
  useEffect(() => {
    if (scene && cast) scene.show(cast);
  }, [scene, cast]);
  const showsStill = still !== null && (hasFailed || !hasSubject);
  return (
    <div className="arena-fight">
      <div ref={host} className={cn("absolute inset-0", showsStill && "invisible")} />
      {showsStill && <img src={still} alt={cast?.title ?? "The boss of this board"} className="arena-still" />}
    </div>
  );
}
