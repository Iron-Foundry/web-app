import { Facts } from "@/components/staff/PortalParts";
import type { RankingStats } from "@/types/leaderboard";
import { AddRank, Changes, RankField } from "./config";
import { Players } from "./results";
import { ranksOf, type Ranking } from "./useRanking";

interface Rung { key: string; name: string; from: number; count: number; next?: number; now: string; after?: string }
interface Props { ranking: Ranking; stats: RankingStats; rank?: string; pick: (name: string) => void }

/** The ranks from the highest down to No Rank, with the players of each and the length of its bar. */
export function rungsOf({ config, preview }: Pick<Ranking, "config" | "preview">, stats: RankingStats): Rung[] {
  const next = preview?.breakdown.rank_distribution;
  const rows = [...ranksOf(config), { key: "", name: "No Rank", from: 0 }].map((row) => ({ ...row, count: stats.rank_distribution[row.name] ?? 0, next: next && (next[row.name] ?? 0) }));
  const most = Math.max(1, ...rows.flatMap(({ count, next: after = 0 }) => [count, after]));
  const width = (count: number): string => `${(count / most) * 100}%`;
  return rows.map((row) => ({ ...row, now: width(row.count), after: row.next === undefined ? undefined : width(row.next) }));
}

const countOf = ({ count, next }: Rung): string => `${next === undefined ? count : `${count} → ${next}`} players`;
const RungBar = ({ now, after }: Pick<Rung, "now" | "after">): React.ReactElement => <span className="cp-bars"><i style={{ width: now }} />{after && <i className="is-after" style={{ width: after }} />}</span>;
const Field = ({ ranking, rung }: { ranking: Ranking; rung: Rung }): React.ReactElement => (
  <div className="cp-from">{rung.key ? <><span>from</span><RankField ranking={ranking} rankKey={rung.key} name={rung.name} from={rung.from} /></> : <span>Under the lowest rank</span>}</div>
);

/** One line for each rank with its threshold and its players, over the full width. The players or the preview stand under it. */
export function Ladder({ ranking, stats, rank, pick }: Props): React.ReactElement {
  return (
    <>
      <ul className="cp-rungs">{rungsOf(ranking, stats).map((rung) => <li key={rung.name} data-open={rung.name === rank || undefined}><button type="button" aria-pressed={rung.name === rank} onClick={() => pick(rung.name)}><b>{rung.name}</b><RungBar now={rung.now} after={rung.after} /><span>{countOf(rung)}</span></button><Field ranking={ranking} rung={rung} /></li>)}</ul>
      <div className="cp-under"><AddRank ranking={ranking} /><Facts facts={[{ label: "PvM contribution", value: `${stats.avg_boss_pct}%` }, { label: "Skills contribution", value: `${stats.avg_skill_pct}%` }]} /></div>
      {ranking.preview ? <Changes preview={ranking.preview} /> : <div className="cp-stack"><h2 className="font-rs-bold">{rank ?? "All players"}</h2><Players rank={rank} /></div>}
    </>
  );
}
