import type { Stage } from "./stage";

/** Turn the stage's view with a horizontal drag; `moved` runs per move, `done` at the end. */
export function turning(stage: Stage, moved: () => void, done: () => void): void {
  let from: number | null = null;
  stage.el.addEventListener("pointerdown", (e) => {
    from = e.clientX;
    stage.el.setPointerCapture(e.pointerId);
  });
  stage.el.addEventListener("pointermove", (e) => {
    if (from === null) return;
    stage.view.yaw -= (e.clientX - from) * 0.01;
    from = e.clientX;
    moved();
  });
  stage.el.addEventListener("pointerup", () => {
    from = null;
    done();
  });
}
