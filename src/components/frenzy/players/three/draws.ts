// One frame of the players page: the page's stages on the canvas over the page, or the open
// dialog's stages, each copied into its own box (copies.ts).
import { copyInto } from "./copies";
import { aimOf, distanceOf } from "./fit";
import type { Gl, View } from "./gl";
import type { Stage } from "./stage";

export type FrameOf = (stage: Stage) => { across: number; top: number } | null;

export interface Frame {
  gl: Gl;
  view: View;
  delta: number;
  moving: boolean;
  frameOf: FrameOf;
}

// Draw the stage into the renderer at (x, y) from the canvas's bottom left, in CSS pixels.
function drawOne({ gl, delta, moving, frameOf }: Frame, stage: Stage, rect: DOMRect, x: number, y: number): boolean {
  const { renderer, camera, clock } = gl;
  const frame = frameOf(stage);
  if (!frame || frame.across === 0) return false;
  if (moving) stage.parts.forEach((p) => p.mixer.update(delta));
  if (moving) stage.drops?.move(clock.elapsedTime);
  const { yaw, pitch } = stage.view;
  const aspect = rect.width / rect.height;
  const radius = distanceOf(stage, frame, aspect);
  const centre = aimOf(stage, frame);
  const level = Math.cos(pitch) * radius;
  camera.position.set(centre.x + Math.sin(yaw) * level, centre.y + Math.sin(pitch) * radius, centre.z + Math.cos(yaw) * level);
  Object.assign(camera, { aspect, near: radius / 100, far: radius * 12 });
  camera.updateProjectionMatrix();
  camera.lookAt(centre);
  renderer.setViewport(x, y, rect.width, rect.height);
  renderer.setScissor(x, y, rect.width, rect.height);
  renderer.clear();
  renderer.render(stage.scene, camera);
  return true;
}

const inView = (rect: DOMRect, view: View): boolean =>
  rect.width > 0 && rect.bottom > view.top && rect.top < view.top + view.height;

/** The size of the largest stage in the open dialog, which the hidden canvas must hold. */
export function largestStage(dialog: Element, stages: Iterable<Stage>): { width: number; height: number } {
  const size = { width: 1, height: 1 };
  for (const stage of stages) {
    if (!dialog.contains(stage.el)) continue;
    const rect = stage.el.getBoundingClientRect();
    size.width = Math.max(size.width, rect.width);
    size.height = Math.max(size.height, rect.height);
  }
  return size;
}

/** Each page stage draws where it shows, on the canvas over the page. */
export function drawPage(frame: Frame, stages: Iterable<Stage>): void {
  const { view, gl } = frame;
  gl.renderer.setScissor(0, 0, view.width, view.height);
  gl.renderer.clear();
  for (const stage of stages) {
    const rect = stage.el.getBoundingClientRect();
    if (inView(rect, view)) drawOne(frame, stage, rect, rect.left - view.left, view.top + view.height - rect.bottom);
  }
}

/** Each stage of the open dialog draws at the canvas's corner and is copied into its own box. */
export function drawDialog(frame: Frame, stages: Iterable<Stage>, dialog: Element): void {
  for (const stage of stages) {
    const rect = stage.el.getBoundingClientRect();
    if (!dialog.contains(stage.el) || !inView(rect, frame.view)) continue;
    if (drawOne(frame, stage, rect, 0, 0)) {
      copyInto(stage.el, frame.gl.canvas, rect.width, rect.height, frame.gl.renderer.getPixelRatio());
    }
  }
}
