import { useEffect } from "react";
import { createLogsScene, type LogStand } from "@/components/leaderboards/stage/logsScene";
import { useStageScene } from "@/hooks/useStageScene";

interface LogsStageProps {
  max: number;
  count: number;
  /** The highest logs, or null until the gear is known. */
  stands: LogStand[] | null;
}

/** The highest collection logs on pillars. */
export function LogsStage({ max, count, stands }: LogsStageProps): React.ReactElement | null {
  const { host, scene, hasFailed } = useStageScene((box) => createLogsScene(box, max, count), `${max} ${count}`);
  useEffect(() => {
    if (scene && stands) scene.show(stands);
  }, [scene, stands]);
  return hasFailed ? null : <div ref={host} className="board-scene is-wide" />;
}
