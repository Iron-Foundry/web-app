import { useEffect, useRef } from "react";
import { registerStage } from "./three/runtime";
import type { StageKind, StageModel, StageView } from "./three/stage";

interface Props {
  models: StageModel[];
  kind: StageKind;
  view: StageView;
  team: string;
  label: string;
  size: string;
  turn?: boolean;
}

/** A box the shared WebGL canvas draws the models into, over a wash in the team colour. */
export function PlayerStage({ models, kind, view, team, label, size, turn = false }: Props): React.ReactElement {
  const ref = useRef<HTMLDivElement>(null);
  const key = models.map((m) => m.url).join(",");
  useEffect(() => {
    const el = ref.current;
    if (!el || models.length === 0) return;
    return registerStage(el, { models, kind, view, team, turn });
  }, [key, kind, view, team, turn]);
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      className={`relative ${size} overflow-hidden`}
      style={{ background: `radial-gradient(60% 70% at 50% 70%, ${team}55, transparent 72%)` }}
    />
  );
}
