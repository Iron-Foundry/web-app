import { memo } from "react";

type Point = [number, number];

const ROCK: [number, number, number][] = [[92, 56, 46], [104, 64, 52], [82, 49, 41], [98, 59, 47]];
const TOP_STONE = "rgb(138,84,69)";
const STONE = { least: 14, spread: 26 };
export const DEPTH = 11;
export const LAVA = 34;
export const RIM = 30;

/** The same numbers for the same seed, so a pillar keeps its stones between two drawings. */
function seeded(seed: number): () => number {
  let state = seed * 9301 + 49297;
  return () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };
}

function rock(random: () => number, shade: number): string {
  const color = ROCK[Math.floor(random() * ROCK.length)]!;
  const by = shade * (0.9 + random() * 0.2);
  return `rgb(${color.map((part) => Math.round(part * by)).join(",")})`;
}

function Shape({ points, fill }: { points: Point[]; fill: string }): React.ReactElement {
  return <polygon points={points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ")} fill={fill} stroke={fill} strokeWidth={0.6} />;
}

/** One face of a pillar as rough stones of uneven height. */
function faceStones(random: () => number, [x1, y1]: Point, [x2, y2]: Point, tall: number, shade: number): React.ReactElement[] {
  const stones: React.ReactElement[] = [];
  for (let from = 0; from < tall;) {
    const to = Math.min(tall, from + STONE.least + random() * STONE.spread);
    stones.push(<Shape key={`${x1} ${from}`} points={[[x1, y1 + from], [x2, y2 + from], [x2, y2 + to], [x1, y1 + to]]} fill={rock(random, shade)} />);
    from = to;
  }
  return stones;
}

/** A six-sided pillar. Its top is at y 0, and it goes down for `tall`. */
export const Pillar = memo(function Pillar({ wide, tall, seed }: { wide: number; tall: number; seed: number }): React.ReactElement {
  const random = seeded(seed);
  const [half, inner] = [wide / 2, wide / 4];
  return (
    <>
      {faceStones(random, [-half, 0], [-inner, DEPTH], tall, 0.72)}
      {faceStones(random, [inner, DEPTH], [half, 0], tall, 0.56)}
      {faceStones(random, [-inner, DEPTH], [inner, DEPTH], tall, 1)}
      <Shape points={[[-half, 0], [-inner, -DEPTH], [inner, -DEPTH], [half, 0], [inner, DEPTH], [-inner, DEPTH]]} fill={TOP_STONE} />
    </>
  );
});

function crustPieces(width: number, level: number, random: () => number): React.ReactElement[] {
  const pieces: React.ReactElement[] = [];
  for (let x = 8; x < width - 30; x += 44 + random() * 60) {
    const [w, y] = [24 + random() * 34, level + 8 + random() * 12];
    pieces.push(<Shape key={x} points={[[x, y], [x + w * 0.35, y - 5], [x + w, y - 2], [x + w * 0.85, y + 6], [x + w * 0.3, y + 7]]} fill={random() > 0.4 ? "#7a1c08" : "#b93a0c"} />);
  }
  return pieces;
}

function rimStones(width: number, level: number, random: () => number): React.ReactElement[] {
  const stones: React.ReactElement[] = [];
  const foot = level + LAVA + RIM;
  for (let x = 0; x < width;) {
    const wide = Math.min(width - x, 22 + random() * 24);
    const top = level + LAVA - 8 + random() * 9;
    const [a, b] = [x + wide * 0.25, x + wide * 0.75];
    stones.push(
      <Shape key={`side ${x}`} points={[[x, top], [a, top - 5], [b, top - 5], [x + wide, top], [x + wide, foot], [x, foot]]} fill={rock(random, 0.62)} />,
      <Shape key={`top ${x}`} points={[[x, top], [a, top - 5], [b, top - 5], [x + wide, top], [b, top + 5], [a, top + 5]]} fill={rock(random, 1.15)} />,
    );
    x += wide;
  }
  return stones;
}

/** The lava with its dark crust, and the low rim of basalt in front of it. */
export const LavaPool = memo(function LavaPool({ width, level }: { width: number; level: number }): React.ReactElement {
  const random = seeded(7);
  return (
    <>
      <rect x={0} y={level} width={width} height={LAVA} fill="url(#pool-lava)" />
      {crustPieces(width, level, random)}
      {rimStones(width, level, random)}
    </>
  );
});
