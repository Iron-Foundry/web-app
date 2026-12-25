import { grownLine, ribbon, shoot, taper, twig, upright, type Drawing } from "./flowShapes";

interface Leaf { left: number; middle: number; isOpen: boolean }
interface Folder extends Leaf { top: number; depth: number; leaves: Leaf[] }

/** The main stem stands left of the folder icons. */
const STEM = 12;

/** The folders in reading order. A folder holds its guides and the sub-folders right under it as leaves. */
function readFolders(box: HTMLElement, openSlug: string | undefined): Folder[] {
  const origin = box.getBoundingClientRect();
  const leaf = (element: Element): Leaf => {
    const { left, top, height } = element.getBoundingClientRect();
    const href = element.getAttribute("href");
    return { left: left - origin.left + parseFloat(getComputedStyle(element).paddingLeft), middle: top - origin.top + height / 2, isOpen: openSlug !== undefined && href !== null && href.endsWith(`/${encodeURIComponent(openSlug)}`) };
  };
  const folders = Array.from(box.querySelectorAll<HTMLElement>(".side-branch"), (branch): Folder => ({
    ...leaf(branch.querySelector(".side-folder")!),
    top: branch.getBoundingClientRect().top - origin.top,
    depth: Number(branch.dataset.depth),
    leaves: Array.from(branch.querySelectorAll(".side-guide"), leaf),
  }));
  folders.forEach((folder, i) => {
    folders.slice(0, i).reverse().find(({ depth }) => depth < folder.depth)?.leaves.push({ ...folder, isOpen: false });
  });
  return folders;
}

/** The vine of the sidebar: one stem past all folders with a twig to each, and a thin stem with twigs under each folder. */
export const drawSidebar = (openSlug: string | undefined) => (box: HTMLElement): Drawing => {
  const { width, height } = box.getBoundingClientRect();
  const folders = readFolders(box, openSlug);
  const tops = folders.filter(({ depth }) => depth === 0);
  const drawing: Drawing = { width, height, solid: [], lying: [], open: [], full: [0, 0.35] };
  if (!tops.length) return drawing;

  drawing.solid.push(ribbon(upright(STEM, 2, tops.at(-1)!.middle - 16), taper(1.7)), ...tops.map(({ left, middle }) => ribbon(twig(STEM, left - 4, middle), shoot(1.1))));
  drawing.lying.push(...tops.slice(1).map(({ top }) => ribbon(grownLine(STEM, width - 24, top), shoot(1))));
  for (const { left, middle, leaves, depth } of folders.filter((folder) => folder.leaves.length > 0)) {
    const x = left + (depth === 0 ? 11 : 5);
    const last = Math.max(...leaves.map((leaf) => leaf.middle));
    drawing.solid.push(ribbon(upright(x, middle + 11, Math.max(middle + 13, last - 16)), taper(0.8)));
    for (const leaf of leaves) (leaf.isOpen ? drawing.open : drawing.solid).push(ribbon(twig(x, leaf.left - 4, leaf.middle), shoot(leaf.isOpen ? 1.6 : 0.8)));
  }
  return drawing;
};
