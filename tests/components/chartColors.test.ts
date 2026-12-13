import { expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const SRC = join(import.meta.dir, "../../src");

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

// The theme tokens in styles/globals.css hold hex colours, and hsl(#ff9a2e) is not a colour, so the chart draws nothing.
test("no chart colour wraps a theme token in hsl()", () => {
  const hits = sourceFiles(SRC).filter((path) => readFileSync(path, "utf8").includes("hsl(var(--"));
  expect(hits).toEqual([]);
});
