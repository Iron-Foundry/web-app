import { describe, expect, test } from "bun:test";
import { grownLine, ribbon, taper, twig } from "@/components/content/flow/flowShapes";
import { topFolderOf, type CategoryTree } from "@/lib/contentTree";
import { hasSectionRail } from "@/lib/navigation";

const folder = (slug: string, children: CategoryTree[] = []): CategoryTree => ({ id: slug, label: slug, slug, sort_order: 0, parent_id: null, children, entries: [] });

test("topFolderOf finds a deep folder", () => {
  const tree = [folder("gwd"), folder("raids", [folder("tob", [folder("nylo")])])];
  expect(topFolderOf(tree, ({ slug }) => slug === "nylo")?.slug).toBe("raids");
  expect(topFolderOf(tree, ({ slug }) => slug === "cox")).toBeUndefined();
});

test.each([
  ["/members/tickets", true],
  ["/staff-portal", true],
  ["/staff-portal/resources/ranks", false],
  ["/resources", false],
])("the rail on %p is %p", (path, has) => {
  expect(hasSectionRail(path)).toBe(has);
});

describe("guide lines", () => {
  test("a twig ends at the text", () => {
    expect(twig(12, 40, 100).at(-1)).toEqual([40, 100]);
  });
  test("a lying line runs both ways", () => {
    expect(grownLine(200, 900, 50).at(-1)![0]).toBeCloseTo(900);
    expect(grownLine(200, 0, 50).at(-1)![0]).toBeCloseTo(0);
  });
  test("an outline holds real numbers", () => {
    expect(ribbon(twig(12, 40, 100), taper(2))).toMatch(/^M[-\d.\sL]+Z$/);
  });
});
