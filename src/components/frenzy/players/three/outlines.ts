// The one outline of each model set (stageKey): the first stage of a set measures it, the others
// wait for it. A set whose models fail to load counts as measured with no outline, so its kind
// still draws (settledFrame).
import type { Shape } from "./stage";

const pending = new Map<string, Promise<Shape | undefined>>();

/** The outlines measured so far, by stageKey; a key is here once its measure has ended. */
export const outlines = new Map<string, Shape | undefined>();

/** The outline of the set `key`: `measure` runs only for the first stage of the set. */
export function outlineFor(key: string, measure: () => Promise<Shape | undefined>): Promise<Shape | undefined> {
  const held = pending.get(key);
  if (held) return held;
  const next = measure().catch(() => undefined).then((shape) => {
    outlines.set(key, shape);
    return shape;
  });
  pending.set(key, next);
  return next;
}
