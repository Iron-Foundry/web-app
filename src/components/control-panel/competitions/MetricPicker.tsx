import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { fmtCompetitionLabel, RAID_GROUPS, raidSplitSentinel } from "@/lib/competitions";
import { metricIconUrl } from "@/lib/metricIcons";
import type { Competition } from "@/types/competitions";
import { METRIC_GROUPS } from "./competitionForm";
import { useTrackedMetrics } from "./useCompetitionAdmin";

const isMetric = (metric: string): boolean => !metric.startsWith("__split:");
const flip = (list: string[], one: string): string[] => (list.includes(one) ? list.filter((other) => other !== one) : [...list, one]);
const matches = (metric: string, query: string): boolean => `${metric} ${fmtCompetitionLabel(metric)}`.toLowerCase().includes(query.trim().toLowerCase());

export function MetricMark({ metric }: { metric: string }): React.ReactElement | null {
  const icon = metricIconUrl(metric);
  return icon ? <img src={icon} alt={fmtCompetitionLabel(metric)} title={fmtCompetitionLabel(metric)} loading="lazy" /> : null;
}

/** All metrics in their groups. A press tracks a metric or drops it. Two tracked variants of one raid can show as one. */
export function MetricPicker({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }): React.ReactElement {
  const [query, setQuery] = useState("");
  const raids = Object.entries(RAID_GROUPS).filter(([, { variants }]) => variants.every((one) => value.includes(one)));
  const groups = METRIC_GROUPS.map(({ name, metrics }) => ({ name, metrics: metrics.filter((one) => matches(one, query)) })).filter(({ metrics }) => metrics.length);
  const metric = (one: string): React.ReactElement => <button key={one} type="button" aria-pressed={value.includes(one)} onClick={() => onChange(flip(value, one))}><MetricMark metric={one} />{fmtCompetitionLabel(one)}</button>;
  return (
    <div className="cp-stack">
      {value.some(isMetric) ? <div className="cp-metrics">{value.filter(isMetric).map(metric)}</div> : <p>No metrics selected. Pick from the list below.</p>}
      {raids.map(([key, { label }]) => {
        const split = raidSplitSentinel(key);
        return <div key={key} className="cp-raid"><b>{label}</b><span className="cp-words"><button type="button" aria-pressed={!value.includes(split)} onClick={() => onChange(value.filter((one) => one !== split))}>Combined</button><button type="button" aria-pressed={value.includes(split)} onClick={() => onChange([...value.filter((one) => one !== split), split])}>Split</button></span></div>;
      })}
      <Input aria-label="Filter metrics" placeholder="Filter metrics..." value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="cp-metric-list">{groups.map(({ name, metrics }) => <section key={name}><h3>{name}</h3><div className="cp-metrics">{metrics.map(metric)}</div></section>)}</div>
    </div>
  );
}

/** The tracked metrics of one competition, with their own save. */
export function TrackedMetrics({ comp }: { comp: Competition }): React.ReactElement {
  const { stored, save, isSaving } = useTrackedMetrics(comp.id);
  const [value, setValue] = useState(stored);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  useEffect(() => setValue(stored), [stored]);
  const isChanged = JSON.stringify(value) !== JSON.stringify(stored);
  return (
    <section>
      <div className="cp-welcome"><span className="font-rs-bold">Tracked Metrics</span><span className="cp-save">{note && !isChanged && <em data-ok={note.ok || undefined}>{note.text}</em>}<Button size="sm" disabled={!isChanged || isSaving} onClick={() => void save(value).then(() => setNote({ ok: true, text: "Saved." }), (reason: Error) => setNote({ ok: false, text: reason.message }))}>{isSaving ? "Saving..." : "Save"}</Button></span></div>
      {note && !note.ok && <p className="text-destructive">{note.text}</p>}
      <MetricPicker value={value} onChange={setValue} />
    </section>
  );
}
