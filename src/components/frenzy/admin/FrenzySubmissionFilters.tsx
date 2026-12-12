import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import type { SubmissionFilterState } from "@/hooks/useSubmissionFilters";
import { SOURCE_OPTIONS, sourceLabel } from "@/lib/frenzySubmission";

interface Props {
  f: SubmissionFilterState;
  teams: Array<{ id: number; name: string }>;
}

function FilterSelect({ label, value, onChange, options }: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}): React.ReactElement {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <select className="text-sm border rounded px-2 py-1.5 bg-background min-w-[130px]" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Any</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }): React.ReactElement {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border bg-muted px-2.5 py-0.5 text-xs text-foreground">
      {label}
      <button onClick={onRemove} className="text-muted-foreground hover:text-foreground ml-0.5">
        <X className="h-3 w-3" />
      </button>
    </span>
  );
}

/** The Filters panel of the staff submission table. */
export function FrenzySubmissionFilterPanel({ f, teams }: Props): React.ReactElement {
  const set = (fn: (v: string) => void) => (v: string) => { fn(v); f.resetPage(); };
  return (
    <div className="rounded-lg border bg-muted/20 p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">Player RSN</label>
        <Input className="h-8 text-sm" placeholder="e.g. Zezima" value={f.playerRsn} onChange={(e) => set(f.setPlayerRsn)(e.target.value)} />
      </div>
      <FilterSelect label="Team" value={f.teamFilter} onChange={set(f.setTeamFilter)} options={teams.map((t) => ({ value: String(t.id), label: t.name }))} />
      <FilterSelect label="Type" value={f.typeFilter} onChange={set(f.setTypeFilter)}
        options={[{ value: "item", label: "Item" }, { value: "activity", label: "Activity" }, { value: "milestone", label: "Milestone" }]} />
      <FilterSelect label="Source" value={f.sourceFilter} onChange={set(f.setSourceFilter)} options={SOURCE_OPTIONS} />
      <FilterSelect label="Auto-approved" value={f.autoApprovedFilter} onChange={set(f.setAutoApprovedFilter)}
        options={[{ value: "true", label: "Yes" }, { value: "false", label: "No" }]} />
      <FilterSelect label="Likely duplicates" value={f.likelyDuplicateFilter} onChange={set(f.setLikelyDuplicateFilter)}
        options={[{ value: "true", label: "Only" }]} />
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">Submitted after</label>
        <input type="date" className="text-sm border rounded px-2 py-1.5 bg-background h-8" value={f.submittedAfter} onChange={(e) => set(f.setSubmittedAfter)(e.target.value)} />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-medium text-muted-foreground">Submitted before</label>
        <input type="date" className="text-sm border rounded px-2 py-1.5 bg-background h-8" value={f.submittedBefore} onChange={(e) => set(f.setSubmittedBefore)(e.target.value)} />
      </div>
    </div>
  );
}

/** One removable chip per active filter. */
export function FrenzySubmissionFilterChips({ f, teams }: Props): React.ReactElement | null {
  if (f.activeFilterCount === 0) return null;
  const teamName = teams.find((t) => String(t.id) === f.teamFilter)?.name ?? f.teamFilter;
  const clear = (fn: (v: string) => void) => () => { fn(""); f.resetPage(); };
  return (
    <div className="flex flex-wrap gap-1.5">
      {f.teamFilter && <Chip label={`Team: ${teamName}`} onRemove={clear(f.setTeamFilter)} />}
      {f.typeFilter && <Chip label={`Type: ${f.typeFilter}`} onRemove={clear(f.setTypeFilter)} />}
      {f.sourceFilter && <Chip label={`Source: ${sourceLabel(f.sourceFilter)}`} onRemove={clear(f.setSourceFilter)} />}
      {f.debouncedPlayerRsn && <Chip label={`Player: ${f.debouncedPlayerRsn}`} onRemove={clear(f.setPlayerRsn)} />}
      {f.autoApprovedFilter && <Chip label={`Auto-approved: ${f.autoApprovedFilter === "true" ? "Yes" : "No"}`} onRemove={clear(f.setAutoApprovedFilter)} />}
      {f.likelyDuplicateFilter && <Chip label="Likely duplicates" onRemove={clear(f.setLikelyDuplicateFilter)} />}
      {f.submittedAfter && <Chip label={`After: ${f.submittedAfter}`} onRemove={clear(f.setSubmittedAfter)} />}
      {f.submittedBefore && <Chip label={`Before: ${f.submittedBefore}`} onRemove={clear(f.setSubmittedBefore)} />}
    </div>
  );
}
