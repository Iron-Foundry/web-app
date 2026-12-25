import { groupBoxes, type Box } from "./groupBoxes";
import { paintLiquid } from "./liquidPaint";
import { liquidShape, type LavaShape, type RowSpace } from "./liquidShape";
import { paintEmbers, paintStreaks } from "./sparks";
import { BLEED, paintWarmth } from "./warmth";

/** The canvas of one row, or of the cell of one team, and the canvas under it for the warm light. */
export interface LavaTarget { canvas: HTMLCanvasElement; warmth: HTMLCanvasElement }

interface Prepared { key: string; shape: LavaShape }
interface Member { target: LavaTarget; box: Box }

const FRAME_MS = 33;
/** What the lava never covers. */
const CONTENT = ".fd-lead, .fd-cells > li, .fd-last, span, small";

/** All drawn rows, because a group also has rows that are out of view. */
const all = new Set<LavaTarget>();
const inView = new Set<LavaTarget>();
const prepared = new WeakMap<LavaTarget, Prepared>();
let last = 0;
let isRunning = false;

/** The place in its list, which does not change while the list scrolls. */
function placeInList(node: Element): Box {
  const list = node.closest(".vl-lines")!.getBoundingClientRect();
  const { left, top, right, bottom } = node.getBoundingClientRect();
  return { left: left - list.left, top: top - list.top, right: right - list.left, bottom: bottom - list.top };
}

/** The empty place of a row that is best for a crossing. Rows below each other take different ends of a wide one. */
export function crossingOf(filled: [from: number, to: number][], width: number, row: number): RowSpace["crossing"] {
  const free: [number, number][] = [];
  let from = 0;
  for (const [start, end] of [...filled].sort((a, b) => a[0] - b[0])) {
    if (start > from) free.push([from, start]);
    from = Math.max(from, end);
  }
  if (from < width) free.push([from, width]);
  const widest = free.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
  if (!widest || widest[1] - widest[0] < 9) return null;
  const room = widest[1] - widest[0];
  const part = room < 90 ? 0.5 : row % 2 ? 0.76 : 0.24;
  return { x: widest[0] + room * part, room: 2 * room * Math.min(part, 1 - part) };
}

function rowsOf(group: Box, members: Member[]): RowSpace[] {
  const tops = [...new Set(members.map(({ box }) => Math.round(box.top)))].sort((a, b) => a - b);
  return tops.map((top, row) => {
    const cells = members.filter(({ box }) => Math.round(box.top) === top);
    const filled = cells.flatMap(({ target }) => Array.from(target.canvas.parentElement!.querySelectorAll(CONTENT), placeInList)).filter(({ left, right }) => right > left).map(({ left, right }): [number, number] => [left - group.left - 4, right - group.left + 4]);
    return { bottom: cells[0]!.box.bottom - group.top, crossing: crossingOf(filled, group.right - group.left, row) };
  });
}

/** Sizes the canvases of a row for its place in the group, and draws its warm light, which stands still. */
function prepareCanvases({ canvas, warmth }: LavaTarget, shape: LavaShape, box: Box, group: Box): void {
  const scale = Math.min(devicePixelRatio, 2);
  Object.assign(canvas, { width: Math.round((box.right - box.left) * scale), height: Math.round((box.bottom - box.top) * scale) });
  canvas.getContext("2d")!.setTransform(scale, 0, 0, scale, (group.left - box.left) * scale, (group.top - box.top) * scale);
  const bleed = box.bottom < group.bottom - 4 ? 0 : BLEED;
  paintWarmth(warmth, shape, { width: group.right - group.left, height: group.bottom - group.top }, { left: box.left - group.left, top: box.top - group.top, width: box.right - box.left, height: box.bottom - box.top + bleed });
}

function paintFrame({ canvas }: LavaTarget, shape: LavaShape, box: Box, group: Box, seconds: number): void {
  const ctx = canvas.getContext("2d")!;
  ctx.save();
  ctx.resetTransform();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
  paintLiquid(ctx, { left: Math.round(box.left - group.left), top: Math.round(box.top - group.top), width: Math.ceil(box.right - box.left), height: Math.ceil(box.bottom - box.top) }, shape, seconds);
  paintStreaks(ctx, shape, seconds);
  paintEmbers(ctx, shape, seconds);
}

function step(now: number): void {
  if (!inView.size) {
    isRunning = false;
    return;
  }
  requestAnimationFrame(step);
  if (now - last < FRAME_MS - 4) return;
  last = now;
  const members = [...all].map((target): Member => ({ target, box: placeInList(target.canvas) }));
  const groups = groupBoxes(members.map(({ box }) => box));
  const shapes = new Map<Box, LavaShape>();
  members.forEach(({ target, box }, i) => {
    if (!inView.has(target) || box.right <= box.left) return;
    const group = groups[i]!;
    const key = `${[...Object.values(group), ...Object.values(box)].map(Math.round).join()} ${devicePixelRatio}`;
    let one = prepared.get(target);
    if (one?.key !== key) {
      const shape = shapes.get(group) ?? liquidShape(group.right - group.left, rowsOf(group, members.filter((_, k) => groups[k] === group)));
      shapes.set(group, shape);
      prepareCanvases(target, shape, box, group);
      one = { key, shape };
      prepared.set(target, one);
    }
    paintFrame(target, one.shape, box, group, now / 1000);
  });
}

/** Draws the lava while its canvas is on screen. Returns the stop. */
export function showLava(target: LavaTarget): () => void {
  all.add(target);
  const watch = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return void inView.delete(target);
    inView.add(target);
    if (isRunning) return;
    isRunning = true;
    requestAnimationFrame(step);
  });
  watch.observe(target.canvas);
  return () => {
    watch.disconnect();
    all.delete(target);
    inView.delete(target);
  };
}
