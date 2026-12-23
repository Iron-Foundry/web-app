import { AccountHoverCard } from "@/components/accounts/accountHoverCard";
import { npcImageUrl } from "@/api/osrsAssets";
import { useKillcountLeaderboard } from "@/hooks/useLeaderboards";
import { useOwnRsns } from "@/hooks/useOwnRsns";
import { formatCount } from "@/lib/homeFigures";
import { resolveFilterRank } from "@/lib/leaderboardRanks";
import { GEM_ICON } from "@/lib/rankGems";
import { cn } from "@/lib/utils";
import type { WomStatsResponse } from "@/types/members";
import type { KcEntry } from "@/types/leaderboard";
import { CountUp } from "./CountUp";
import { Slide } from "./Slide";

interface Raid {
  name: string;
  total: keyof WomStatsResponse;
  boss: string;
  npc: number;
  metric?: string;
}

const RAIDS: Raid[] = [
  { name: "Chambers of Xeric", total: "cox_kc", boss: "Tekton", npc: 7540, metric: "chambers_of_xeric" },
  { name: "Theatre of Blood", total: "tob_kc", boss: "Verzik Vitur", npc: 8374, metric: "theatre_of_blood" },
  { name: "Tombs of Amascut", total: "toa_kc", boss: "Akkha", npc: 11789, metric: "tombs_of_amascut_expert" },
  { name: "The Fractured Archive", total: "tfa_kc", boss: "Ocellus", npc: 16674 },
];
const TOP = 3;

function TopPlayers({ entries }: { entries: KcEntry[] }): React.ReactElement {
  const ownRsns = useOwnRsns();
  return (
    <ol className="home-top">
      {entries.slice(0, TOP).map((entry, i) => {
        const rank = resolveFilterRank(entry);
        const gem = rank ? GEM_ICON[rank] : undefined;
        return (
          <li key={entry.player_name}>
            <span className="text-muted-foreground">{i + 1}</span>
            <AccountHoverCard rsn={entry.player_name} className={cn("truncate", ownRsns.has(entry.player_name.toLowerCase()) && "own-rsn")}>{entry.player_name}</AccountHoverCard>
            {gem ? <img src={gem} alt={rank ?? ""} title={rank ?? undefined} /> : <span />}
            <b className="font-rs-bold font-normal">{formatCount(entry.kills)}</b>
          </li>
        );
      })}
    </ol>
  );
}

/** The clan's kill count of each raid beside a boss of the raid, with the three players who have the most. */
export function RaidSection({ stats }: { stats: WomStatsResponse | undefined }): React.ReactElement {
  const { data: boards = [] } = useKillcountLeaderboard();
  return (
    <ul className="home-raids">
      {RAIDS.map(({ name, total, boss, npc, metric }) => {
        const entries = boards.find((board) => board.metric === metric)?.entries;
        return (
          <li key={name} className="home-row">
            <div className="home-art" data-knot="pool"><img src={npcImageUrl(npc)} alt={boss} /></div>
            <Slide className="home-text">
              <b className="home-figure lava-hot font-rs-bold font-normal"><CountUp value={stats?.[total] || null} format={formatCount} /></b>
              <span className="text-2xl">{name}</span>
              {entries && <TopPlayers entries={entries} />}
            </Slide>
          </li>
        );
      })}
    </ul>
  );
}
