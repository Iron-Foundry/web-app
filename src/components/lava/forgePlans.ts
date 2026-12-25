import { npcModelUrl } from "@/api/osrsAssets";
import type { View } from "@/components/leaderboards/stage/runtime";

/** One model on the stage: where it stands, how large, which way it faces, and the basalt under it. */
export interface Prop {
  url: string;
  at: [number, number];
  scale: number;
  turn: number;
  /** The height of its basalt, and how far that reaches. Without it the prop stands on the floor of the plan. */
  rock?: [number, number];
}

export interface ForgePlan {
  /** A round lava pool, or a basalt floor. */
  ground: "pool" | "floor";
  /** The height all props without their own basalt stand at. */
  floor: number;
  view: View;
  lead: Prop;
  others: Prop[];
}

const object = (id: number): string => `https://osrsclans.cc/api/v1/osrs/objects/${id}.glb`;
const [SWORDS, MOULD] = [object(44634), object(44627)];

/** Kovac close by on a basalt floor, between the finished swords and a mould with fresh metal. */
export const KOVAC_AT_WORK: ForgePlan = {
  ground: "floor",
  floor: 0.55,
  view: { look: 1.75, tilt: 0.13, half: [2.85, 2.12], below: 0.46, fog: [2, 9] },
  lead: { url: npcModelUrl(11472, 6371), at: [0, 0.35], scale: 1.05, turn: -0.18 },
  others: [
    { url: SWORDS, at: [-1.35, -0.75], scale: 0.7, turn: 0.45 },
    { url: MOULD, at: [1.4, -0.65], scale: 0.62, turn: -0.35 },
  ],
};
