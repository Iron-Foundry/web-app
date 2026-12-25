import { useEffect, useRef, useState } from "react";
import { npcImageUrl, npcModelUrl } from "@/api/osrsAssets";
import { openFigureYard } from "./figureYard";

export interface NpcPlan {
  npc: number;
  /** The animation it repeats. */
  idle: number;
  tall: number;
  name: string;
}

/** One animated model on a clear ground. A browser without WebGL gets the still, or nothing without one. */
export function ModelFigure({ url, still, tall, name }: { url: string; still?: string; tall: number; name: string }): React.ReactElement | null {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [isFlat, setFlat] = useState(false);
  useEffect(() => {
    if (!canvas.current) return;
    const yard = openFigureYard();
    if (!yard) return setFlat(true);
    void yard.add(canvas.current, [{ url, alt: name, tall }]);
    return () => yard.dispose();
  }, [url, tall, name]);
  if (isFlat && !still) return null;
  return <div className="fb-figure">{isFlat ? <img src={still} alt={name} /> : <canvas ref={canvas} role="img" aria-label={name} />}</div>;
}

export const NpcFigure = ({ npc, idle, tall, name }: NpcPlan): React.ReactElement => <ModelFigure url={npcModelUrl(npc, idle)} still={npcImageUrl(npc)} tall={tall} name={name} />;
