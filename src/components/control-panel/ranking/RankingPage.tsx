import { useState } from "react";
import { useRankingStats } from "@/hooks/useLeaderboards";
import { registerPage } from "@/lib/permissions";
import { PrestigeFields, BossTable, SaveBar, SkillTable } from "./config";
import { Ladder } from "./Ladder";
import { RankingHead } from "./RankingHead";
import { useRanking, type Ranking } from "./useRanking";

registerPage({
  id: "staff.ranking",
  label: "Ranking",
  description: "Hourly WOM-based clan member ranking by boss KC and skill XP.",
});

const PARTS = [["Prestige Multipliers", PrestigeFields], ["Boss Metrics", BossTable], ["Skill Metrics", SkillTable]] as const;

function Editor({ ranking }: { ranking: Ranking }): React.ReactElement {
  const { data: stats, isError } = useRankingStats();
  const [rank, setRank] = useState<string>();
  if (isError) return <p className="text-destructive">Failed to load the ranking stats.</p>;
  if (!stats) return <p>Loading...</p>;
  return (
    <>
      <Ladder ranking={ranking} stats={stats} rank={rank} pick={(name) => setRank(name === rank ? undefined : name)} />
      {PARTS.map(([name, Part]) => <details key={name} className="cp-fold"><summary className="font-rs-bold">{name}</summary><Part ranking={ranking} /></details>)}
      <SaveBar ranking={ranking} />
    </>
  );
}

export function RankingPage(): React.ReactElement {
  const { ranking, error } = useRanking();
  return (
    <div className="cp-new">
      <RankingHead />
      {ranking ? <Editor ranking={ranking} /> : <p className={error ? "text-destructive" : undefined}>{error ?? "Loading..."}</p>}
    </div>
  );
}
