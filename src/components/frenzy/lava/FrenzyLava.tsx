import { useEffect, useRef } from "react";
import { showLava } from "./lavaPainter";

/** The neighbours that have Frenzy too. Only a team cell has neighbours beside it. */
export interface Neighbours { above: boolean; below: boolean; left: boolean; right: boolean }

/** The neighbours of a place that have Frenzy, from a check that answers false outside the table. */
export const neighboursOf = (has: (row: number, team: number) => boolean, row: number, team: number): Neighbours => ({ above: has(row - 1, team), below: has(row + 1, team), left: has(row, team - 1), right: has(row, team + 1) });

/** The class of a row or a cell with Frenzy. */
export const lavaHost = ({ above, below, right }: Neighbours): string => `fx-host${below ? " has-below" : ""}${above ? " has-above" : ""}${right ? " has-right" : ""}`;

/** The part of the lava that lies in a boss row, or in the cell of one team. Rows and cells that touch show parts of the same body. */
export function FrenzyLava(): React.ReactElement {
  const warmth = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (canvas.current && warmth.current ? showLava({ canvas: canvas.current, warmth: warmth.current }) : undefined), []);
  return (
    <>
      <canvas ref={warmth} className="fx fx-warmth" aria-hidden="true" />
      <canvas ref={canvas} className="fx" aria-hidden="true" />
    </>
  );
}
