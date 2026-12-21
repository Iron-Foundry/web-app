import { useEffect, useRef } from "react";
import { stageBackground } from "@/lib/frenzyPlayerStage";
import { registerStage } from "./three/runtime";
import type { StageKind, StageModel, StageView } from "./three/stage";
import type { StageDrop } from "./three/wisps";

interface Props {
  models: StageModel[];
  kind: StageKind;
  view: StageView;
  team: string;
  label: string;
  size: string;
  turn?: boolean;
  drops?: StageDrop[];
}

/** A box the shared WebGL canvas draws the models into, over its backdrop in the team colour. */
export function PlayerStage({ models, kind, view, team, label, size, turn = false, drops }: Props): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const key = models.map((m) => m.url).join(",");
  const dropKey = (drops ?? []).map((d) => d.iconUrl).join(",");
  useEffect(() => {
    const el = ref.current;
    if (!el || models.length === 0) return;
    return registerStage(el, { models, kind, view, team, turn, drops });
  }, [key, dropKey, kind, view, team, turn]);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`relative ${size} overflow-hidden`}
      style={stageBackground(view, team)}
    />
  );
}
