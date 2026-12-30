import { Facts } from "@/components/staff/PortalParts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fmtCompetitionLabel } from "@/lib/competitions";
import { metricIconUrl } from "@/lib/metricIcons";
import { LongList } from "../LongList";
import { Num, Remove } from "../SettingsParts";
import { rankNumber, weightsOf, type Boss, type Preview, type Ranking, type Skill } from "./useRanking";

type Part = { ranking: Ranking };

function Metric({ name }: { name: string }): React.ReactElement {
  const icon = metricIconUrl(name);
  return <span className="cp-metric">{icon && <img src={icon} alt={fmtCompetitionLabel(name)} loading="lazy" />}{fmtCompetitionLabel(name)}</span>;
}

export function RankField({ ranking: { config, change }, rankKey, name, from }: Part & { rankKey: string; name: string; from: number }): React.ReactElement {
  const { [rankKey]: _, ...rest } = config.rank_thresholds;
  return <><Num label={`${name} from points`} step={1000} value={from} onChange={(value) => change({ rank_thresholds: { ...config.rank_thresholds, [rankKey]: value } })} /><Remove label={`Remove ${name}`} disabled={!Object.keys(rest).length} onClick={() => change({ rank_thresholds: rest })} /></>;
}

export function AddRank({ ranking: { config, change } }: Part): React.ReactElement {
  const numbers = Object.keys(config.rank_thresholds).map(rankNumber);
  return <Button variant="outline" size="sm" disabled={numbers.length >= 10} onClick={() => change({ rank_thresholds: { ...config.rank_thresholds, [`rank_${Math.max(0, ...numbers) + 1}`]: 0 } })}>Add Rank</Button>;
}

export function PrestigeFields({ ranking: { config: { prestige }, change } }: Part): React.ReactElement {
  const edit = (at: number, next: object): void => change({ prestige: prestige.map((one, i) => (i === at ? { ...one, ...next } : one)) });
  return (
    <div className="cp-stack">
      <p>Completing these bosses (KC &ge; 1) multiplies the player's total score. Stacks multiplicatively.</p>
      <ul className="cp-fields is-prestige">
        {prestige.map((one, i) => <li key={i}><Input aria-label="Boss" value={one.boss_name} placeholder="boss_name (WOM key)" onChange={(event) => edit(i, { boss_name: event.target.value })} /><Num label={`Multiplier of ${one.boss_name}`} step={0.01} value={one.multiplier} onChange={(multiplier) => edit(i, { multiplier })} /><Remove label={`Remove ${one.boss_name}`} onClick={() => change({ prestige: prestige.filter((_, at) => at !== i) })} /></li>)}
      </ul>
      <Button variant="outline" size="sm" onClick={() => change({ prestige: [...prestige, { boss_name: "", multiplier: 1.1 }] })}>Add prestige boss</Button>
    </div>
  );
}

const bossEdit = ({ config, change }: Ranking) => (names: string[], next: Partial<Boss>): void => change({ bosses: config.bosses.map((boss) => (names.includes(boss.name) ? { ...boss, ...next } : boss)) });

/** The bosses in one table, under a heading for each tier weight. The field of a heading moves all its bosses. */
export function BossTable({ ranking }: Part): React.ReactElement {
  const edit = bossEdit(ranking);
  return (
    <div className="cp-stack"><p>Score = first kill bonus + points per KC x tier weight x (KC - 1).</p>
      <div className="cp-table"><table>
        <thead><tr><th scope="col">Boss</th><th scope="col">Pts/KC</th><th scope="col">First kill</th><th scope="col">Weight</th></tr></thead>
        {weightsOf(ranking.config.bosses).map(([weight, bosses]) => (
          <tbody key={weight}>
            <tr className="is-head"><th scope="rowgroup" colSpan={3}>Weight {weight}, {bosses.length} {bosses.length === 1 ? "boss" : "bosses"}</th><td><Num label={`Weight of all bosses at ${weight}`} step={0.5} value={weight} onChange={(tier_weight) => edit(bosses.map((boss) => boss.name), { tier_weight })} /></td></tr>
            {bosses.map((boss) => <tr key={boss.name}><th scope="row"><Metric name={boss.name} /></th><td><Num label={`${boss.name} points per KC`} step={0.5} value={boss.points_per_kc} onChange={(points_per_kc) => edit([boss.name], { points_per_kc })} /></td><td><Num label={`${boss.name} first kill bonus`} step={50} value={boss.first_kill_bonus} onChange={(first_kill_bonus) => edit([boss.name], { first_kill_bonus })} /></td><td><Num label={`${boss.name} tier weight`} step={0.5} value={boss.tier_weight} onChange={(tier_weight) => edit([boss.name], { tier_weight })} /></td></tr>)}
          </tbody>
        ))}
      </table></div>
    </div>
  );
}

const SKILL_FIELDS: [key: Exclude<keyof Skill, "name" | "log_scale">, label: string, step: number][] = [["points_per_million_xp", "Pts/M XP", 0.5], ["milestone_99_bonus", "99 bonus", 50], ["milestone_200m_bonus", "200M bonus", 100]];

export function SkillTable({ ranking: { config: { skills }, change } }: Part): React.ReactElement {
  return (
    <div className="cp-stack"><p>Score = points per million XP x (XP / 1M) + 99 bonus from 13,034,431 XP + 200M bonus from 200,000,000 XP.</p>
      <div className="cp-table"><table>
        <thead><tr><th scope="col">Skill</th>{SKILL_FIELDS.map(([key, label]) => <th key={key} scope="col">{label}</th>)}</tr></thead>
        <tbody>{skills.map((skill) => <tr key={skill.name}><th scope="row"><Metric name={skill.name} /></th>{SKILL_FIELDS.map(([key, label, step]) => <td key={key}><Num label={`${skill.name} ${label}`} step={step} value={skill[key]} onChange={(value) => change({ skills: skills.map((one) => (one.name === skill.name ? { ...one, [key]: value } : one)) })} /></td>)}</tr>)}</tbody>
      </table></div>
    </div>
  );
}

export function SaveBar({ ranking: { note, busy, runPreview, save } }: Part): React.ReactElement {
  return (
    <div className="cp-savebar">
      {note && <span role="status" data-ok={note.ok || undefined}>{note.text}</span>}
      <Button variant="outline" onClick={() => void runPreview()} disabled={busy !== null}>{busy === "preview" ? "Previewing..." : "Preview Changes"}</Button>
      <Button onClick={() => void save()} disabled={busy !== null}>{busy === "save" ? "Saving..." : "Save Config"}</Button>
    </div>
  );
}

/** What the unsaved config changes: the totals, and each player whose rank changes. */
export function Changes({ preview: { players, breakdown } }: { preview: Preview }): React.ReactElement {
  return (
    <section className="cp-changes" aria-label="Preview Results">
      <h2 className="font-rs-bold">Preview Results</h2>
      <Facts facts={[{ label: "Promotions", value: breakdown.promotions }, { label: "Demotions", value: breakdown.demotions }, { label: "Unchanged", value: breakdown.unchanged }, { label: "PvM avg", value: `${breakdown.avg_boss_pct}%` }, { label: "Skills avg", value: `${breakdown.avg_skill_pct}%` }]} />
      <ChangedPlayers players={players} />
    </section>
  );
}

const signed = (points: number | null): string => (points === null ? "-" : `${points > 0 ? "+" : ""}${points.toLocaleString()}`);

/** A new weight can move most of the clan, so the players stand in a virtual list. */
function ChangedPlayers({ players }: { players: Preview["players"] }): React.ReactElement {
  const changed = players.filter((player) => player.rank_changed);
  if (!changed.length) return <p>No rank changes with this config.</p>;
  return <LongList size={36} lines={changed.map((player) => ({ key: player.rsn, body: <div className="cp-changed"><b>{player.rsn}</b><span data-up={rankNumber(player.preview_rank) > rankNumber(player.current_rank) || undefined}>{player.current_rank ?? "None"} → {player.preview_rank}</span><span className="tabular-nums">{signed(player.points_delta)}</span></div> }))} />;
}
