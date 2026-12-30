import { useState } from "react";
import type { LootCategory, LootRateRow, LootSourceRow } from "@/api/osrsclans";
import { MetricStill } from "@/components/competitions/CompetitionShelves";
import { KillRateBlock } from "@/components/reference/KillRateBlock";
import { useLootSources, useSourceRates } from "@/hooks/useLootSources";
import { useEfficiencyRates } from "@/hooks/useReference";
import { measuredBy } from "@/lib/frenzyCard";
import { rowHours } from "@/lib/frenzyRate";
import { chanceLabel, groupRows, quantityLabel } from "@/lib/lootTable";
import type { EfficiencyKind } from "@/types/reference";
import { MetricMark } from "../competitions/MetricPicker";
import { useCan } from "../Confirm";

export const CATEGORIES: [category: LootCategory, label: string][] = [["raid", "Raids"], ["boss", "Bosses"], ["minigame", "Minigames"], ["clue", "Clues"], ["skilling", "Skilling"], ["monster", "Monsters"]];

interface Sources { sources: LootSourceRow[]; isPending: boolean; isError: boolean; fetchMore: () => void }

/** The drop sources of a category, 100 at a time. */
export function useSources(category: LootCategory, query: string): Sources {
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useLootSources(category, query);
  return { sources: data?.pages.flatMap((page) => page.items) ?? [], isPending, isError, fetchMore: () => { if (hasNextPage && !isFetchingNextPage) void fetchNextPage(); } };
}

export const State = ({ found: { isPending, isError, sources } }: { found: Sources }): React.ReactElement | null => (isPending ? <p>Loading sources...</p> : isError ? <p className="text-destructive">OSRSClans did not answer.</p> : sources.length ? null : <p>No sources match.</p>);
export const rateOf = (source: LootSourceRow): string => (source.kills_per_hour == null ? "No rate" : `${source.kills_per_hour.toLocaleString(undefined, { maximumFractionDigits: 2 })} an hour`);
export const measured = (source: LootSourceRow): string => measuredBy(source.kill_rate_source);
export const SourceStill = ({ source }: { source: LootSourceRow }): React.ReactElement => <span className="cp-still">{source.wom_metric && <MetricStill metric={source.wom_metric} />}</span>;

function Drop({ row }: { row: LootRateRow }): React.ReactElement {
  const line = row.lines[0];
  const hours = rowHours(row);
  return (
    <tr><th scope="row"><span className="cp-metric">{row.image_url && <img src={row.image_url} alt={row.item_name} loading="lazy" />}{row.item_name}</span></th>
      <td>{line ? quantityLabel(line) : "-"}</td><td>{line?.rarity ?? "-"}</td><td>{chanceLabel(row)}</td><td>{hours === null ? "-" : `${hours.toLocaleString(undefined, { maximumFractionDigits: 1 })} h`}</td><td>{row.ge_price == null ? "-" : `${row.ge_price.toLocaleString()} gp`}</td></tr>
  );
}

/** One source: its kill rate with the staff controls, and its drop table under the headings of the Wiki. */
export function SourceDetail({ source }: { source: LootSourceRow }): React.ReactElement {
  const { data: rows, isError } = useSourceRates(source.source);
  const canEdit = useCan("frenzy.admin", "edit");
  const read = rows?.[0]?.read_at;
  return (
    <div className="cp-stack">
      <KillRateBlock source={source} canEdit={canEdit} />
      {isError ? <p className="text-destructive">OSRSClans did not answer.</p> : !rows ? <p>Loading drops...</p> : rows.length === 0 ? <p>OSRSClans has no drops for this source.</p> : (
        <><p>{rows.length} rows{read && `, read ${read.slice(0, 10)}`}</p>
          <div className="cp-table is-drops"><table><thead><tr>{["Item", "Quantity", "Rarity", "Chance a kill", "Hours a drop", "GE"].map((label) => <th key={label} scope="col">{label}</th>)}</tr></thead>
            {groupRows(rows).map(([group, members]) => <tbody key={group}><tr className="is-head"><th scope="rowgroup" colSpan={6}>{group}</th></tr>{members.map((row, i) => <Drop key={`${row.item_name}-${i}`} row={row} />)}</tbody>)}
          </table></div></>
      )}
    </div>
  );
}

const KINDS: [kind: EfficiencyKind, label: string, unit: string][] = [["ehb", "EHB (bosses)", "kills an hour"], ["ehp", "EHP (skills)", "xp an hour"]];

/** The Ironman efficiency rates of WiseOldMan, with the image of each boss or skill. */
export function Rates(): React.ReactElement {
  const [kind, setKind] = useState<EfficiencyKind>("ehb");
  const { data, isPending, isError } = useEfficiencyRates(kind);
  const unit = KINDS.find(([one]) => one === kind)![2];
  return (
    <div className="cp-stack">
      <div className="cp-words">{KINDS.map(([one, label]) => <button key={one} type="button" aria-pressed={one === kind} onClick={() => setKind(one)}>{label}</button>)}</div>
      {isPending && <p>Loading rates...</p>}
      {isError && <p className="text-destructive">Failed to load rates.</p>}
      {data?.length === 0 && <p>No {kind} rates ingested yet.</p>}
      {!!data?.length && <><p>In {unit}</p><ul className="cp-rates">{data.map((one) => <li key={one.metric}><span className="cp-metric capitalize"><MetricMark metric={one.metric} />{one.metric.replace(/_/g, " ")}</span><span>{one.rate.toLocaleString()}</span></li>)}</ul></>}
    </div>
  );
}
