import type { Stage } from "./runtime";

interface PointerPlan {
  /** The player whose column is under the pointer, or -1. */
  playerAt: (event: MouseEvent) => number;
  onPoint: (index: number) => void;
  onPick: (index: number) => void;
  /** The reader takes hold of the mountain, so a turn of its own stops. */
  onGrab: () => void;
}

/** Points at columns with the pointer, and picks one with a press that did not turn the mountain. */
export function watchColumns(stage: Stage, { playerAt, onPoint, onPick, onGrab }: PointerPlan): void {
  const { canvas, signal } = stage;
  canvas.addEventListener("pointermove", (event) => {
    if (event.buttons) return;
    const at = playerAt(event);
    canvas.style.cursor = at >= 0 ? "pointer" : "";
    onPoint(at);
  }, { signal });
  canvas.addEventListener("pointerleave", () => onPoint(-1), { signal });
  canvas.addEventListener("pointerdown", onGrab, { signal });
  canvas.addEventListener("click", (event) => {
    const at = stage.moved ? -1 : playerAt(event);
    if (at < 0) return;
    onPoint(-1);
    onPick(at);
  }, { signal });
}
