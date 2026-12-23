import { RAID_GROUPS } from "../lib/competitions";

/** The metrics that share the loop of another metric. A raid's modes have one boss. */
export const SAME_BOSS: Record<string, string> = {
  ...Object.fromEntries(Object.entries(RAID_GROUPS).flatMap(([raid, { variants }]) => variants.map((variant) => [variant, raid]))),
  the_corrupted_gauntlet: "the_gauntlet",
};
