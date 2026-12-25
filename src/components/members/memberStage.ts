import type { ForgePlan, Prop } from "@/components/lava/forgePlans";
import { resolveFilterRank } from "@/lib/leaderboardRanks";
import { playerOutfit, type GearModels } from "@/lib/leaderboards/outfits";
import type { AccountRanking } from "@/types/members";

/** One player in the pool, by the gem of their clan rank. */
export interface PoolFigure {
  rank: string | null;
}

/** Where the other accounts stand, behind the main one. */
const BESIDE: Pick<Prop, "at" | "turn">[] = [{ at: [1.55, -0.55], turn: -0.3 }, { at: [-1.55, -0.55], turn: 0.4 }];

/** The accounts of a member, the main one first. The Discord rank counts for the main account alone, as on the leaderboards. */
export function memberFigures(rankings: AccountRanking[],clanRank: string | null, topRole: string | null): PoolFigure[] {
  const main = resolveFilterRank({ clan_rank: clanRank, discord_rank: topRole });
  const other = resolveFilterRank({ clan_rank: clanRank });
  return [{ rank: main }, ...rankings.slice(1).map(() => ({ rank: other }))];
}

/** Up to three players on rocks in a round lava pool, the first one in front, each in the gear of their gem. Null when no gear model is known. */
export function memberStage([main, ...rest]: PoolFigure[], gear: GearModels): ForgePlan | null {
  const url = playerOutfit(gear, main ?? { rank: null });
  if (!url) return null;
  return {
    ground: "pool",
    floor: 0,
    view: { look: 1.2, tilt: 0.2, half: [3.62, 2], below: 0.46, fog: [0.9, 7.5] },
    lead: { url, at: [0, 0.75], scale: 1.4, turn: 0.1, rock: [0.45, 0.85] },
    others: rest.slice(0, BESIDE.length).map((one, i): Prop => ({ url: playerOutfit(gear, one) ?? url, scale: 1.4, rock: [0.7, 0.75], ...BESIDE[i]! })),
  };
}
