import { playerLoop } from "../loops";
import type { PlayerPublic } from "../types";
import { knownFacts, monthYear, plainName, type Card } from "./card";

export interface MemberFacts {
  player: PlayerPublic;
  clanRank: string | null;
  logSlots: number | null;
}

export function memberCard(facts: MemberFacts | null): Card {
  if (!facts) return { loop: "lake", text: { kicker: "Member", title: "Player not found" } };
  const { player, clanRank, logSlots } = facts;
  const kicker = player.join_date ? `Member since ${monthYear(player.join_date)}` : "Member";
  const title = plainName(player.rsn);
  if (player.stats_opt_out) return { loop: "lake", text: { kicker, title, line: "This member has opted out of public stats." } };
  return {
    loop: playerLoop(clanRank),
    text: { kicker, title, facts: knownFacts([[player.points, "points"], [logSlots, "log slots"], [player.total_loot_value, "loot value"]]) },
  };
}
