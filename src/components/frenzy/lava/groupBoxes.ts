/** A box in the list, in CSS px. */
export interface Box { left: number; top: number; right: number; bottom: number }

/** The widest gap between two team cells that still touch, and the gap that rounding can leave between two rows. */
const BESIDE = 18;
const UNDER = 2;

const touches = (a: Box, b: Box): boolean => {
  const isUnder = a.left < b.right && b.left < a.right && Math.max(a.top, b.top) - Math.min(a.bottom, b.bottom) <= UNDER;
  const isBeside = a.top < b.bottom - UNDER && b.top < a.bottom - UNDER && Math.max(a.left, b.left) - Math.min(a.right, b.right) <= BESIDE;
  return isUnder || isBeside;
};

const around = (boxes: Box[]): Box => ({
  left: Math.min(...boxes.map(({ left }) => left)), top: Math.min(...boxes.map(({ top }) => top)),
  right: Math.max(...boxes.map(({ right }) => right)), bottom: Math.max(...boxes.map(({ bottom }) => bottom)),
});

/** For each box, the box around all that it touches, directly or through others. */
export function groupBoxes(boxes: Box[]): Box[] {
  const found: Box[] = [];
  const open = new Set(boxes.keys());
  for (const first of boxes.keys()) {
    if (!open.delete(first)) continue;
    const members = [first];
    for (const member of members) for (const other of open) if (touches(boxes[member]!, boxes[other]!)) { open.delete(other); members.push(other); }
    const group = around(members.map((member) => boxes[member]!));
    for (const member of members) found[member] = group;
  }
  return found;
}
