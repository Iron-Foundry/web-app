import { grownLine, ribbon, shoot, taper, through, twig, upright, type Drawing, type Point } from "./flowShapes";

interface Place { left: number; top: number; bottom: number; width: number }

/** The middle of the first line of text in a row, from the top of the row. */
const GUIDE_LINE = 11;

const level = (from: number, to: number, y: number): Point[] => through([[from, y], [from + (to - from) * 0.33, y + 2], [from + (to - from) * 0.66, y - 2], [to, y]]);

/** The line under the title of a guide. It bends down beside the contents and follows the text to its end. */
function titleLine(y: number, end: number, x: number): string {
  const line: Point[] = [[0, y], [x * 0.33, y + 2], [x * 0.66, y - 2], [x - 70, y], [x - 24, y + 7], [x - 5, y + 26], ...upright(x, y + 60, Math.max(y + 120, end))];
  return ribbon(through(line), (u) => 0.5 + 1.9 * Math.min(1, u * 3) * (1 - u) ** 0.8);
}

/** The lines of a page: the title line of a guide, and the vine beside the folder names with a twig to each line of guides. */
export function drawPage(box: HTMLElement): Drawing {
  const origin = box.getBoundingClientRect();
  const place = (element: Element): Place => {
    const { left, top, bottom, width } = element.getBoundingClientRect();
    return { left: left - origin.left, top: top - origin.top, bottom: bottom - origin.top, width };
  };
  const { width, height } = origin;
  const drawing: Drawing = { width, height, solid: [], lying: [], open: [], full: [0, 0.4] };
  const { solid, lying } = drawing;

  const [head, read, contents, foot] = [".wiki-head", ".wiki-read", ".wiki-toc", ":scope > footer"].map((query) => box.querySelector(query));
  if (box.classList.contains("wiki-article") && head) {
    const beside = contents && place(contents);
    if (read && beside?.width) solid.push(titleLine(place(head).bottom, place(read).bottom, beside.left));
    else lying.push(ribbon(level(0, width * 0.95, place(head).bottom), taper(1.8)));
    if (foot) lying.push(ribbon(level(0, width * 0.95, place(foot).top), taper(1.4)));
  }

  const rows = Array.from(box.querySelectorAll(".wiki-navbox > section"), (section) => ({ ...place(section), name: place(section.children[0]!), guides: place(section.children[1]!), lines: Array.from(section.children[1]!.children, place) }));
  const first = rows[0];
  if (!first) return drawing;
  if (first.name.bottom <= first.guides.top + 1) {
    lying.push(...rows.slice(1).map(({ top }) => ribbon(level(0, width * 0.95, top), taper(1.6))));
    return drawing;
  }

  const stem = first.guides.left;
  drawing.full = [(stem * 0.55) / width, (stem + (width - stem) * 0.3) / width];
  solid.push(ribbon(upright(stem, first.top - 4, rows.at(-1)!.bottom), taper(2.4)));
  rows.forEach(({ top, lines }, i) => {
    if (i > 0) lying.push(ribbon(grownLine(stem, width * 0.95, top), shoot(1.6)));
    solid.push(...lines.map((line) => ribbon(twig(stem, stem + 24, line.top + GUIDE_LINE), shoot(1.4))));
  });
  return drawing;
}
