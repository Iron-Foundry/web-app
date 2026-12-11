import { useState } from "react";
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubmissions } from "@/hooks/useFrenzySubmissions";
import { useSubmissionFilters, PAGE_SIZE } from "@/hooks/useSubmissionFilters";
import type { CardEntry } from "@/lib/frenzyCardEntries";
import type { FrenzySubmissionStatus } from "@/types/frenzySubmission";
import { FrenzySubmissionFilterChips, FrenzySubmissionFilterPanel } from "./FrenzySubmissionFilters";
import { FrenzySubmissionRow } from "./FrenzySubmissionRow";

interface Props {
  eventId: number;
  teams: Array<{ id: number; name: string; slug: string }>;
  items: CardEntry[];
}

const TABS: Array<{ status: FrenzySubmissionStatus | ""; label: string }> = [
  { status: "pending", label: "Pending" },
  { status: "approved", label: "Approved" },
  { status: "rejected", label: "Rejected" },
  { status: "", label: "All" },
];
const HEADS = ["Player", "Team", "Type", "Details", "Source", "Proof", "Status", "Submitted"];

/** The staff submission table: status tabs with counts, search, filters, proof and review. */
export function FrenzySubmissionFeed({ eventId, teams, items }: Props): React.ReactElement {
  const f = useSubmissionFilters();
  const [showFilters, setShowFilters] = useState(false);
  const { data, isLoading, isError } = useSubmissions(eventId, f.params);
  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1;
  const teamName = (id: number): string => teams.find((t) => t.id === id)?.name ?? String(id);
  const counts = data?.status_counts;
  const count = (status: FrenzySubmissionStatus | ""): number | undefined =>
    counts && (status ? counts[status] : counts.pending + counts.approved + counts.rejected);

  return (
    <div className="space-y-3">
      <div className="inline-flex rounded-lg border p-0.5">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            onClick={() => { f.setStatusFilter(tab.status); f.resetPage(); }}
            className={`rounded-md px-3 py-1 text-sm ${f.statusFilter === tab.status ? "bg-muted text-foreground font-medium" : "text-muted-foreground"}`}
          >
            {tab.label} <span className="tabular-nums">{count(tab.status) ?? ""}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
          <Input className="pl-8 h-8 text-sm" placeholder="Search player, item, boss, activity..." value={f.search} onChange={(e) => { f.setSearch(e.target.value); f.resetPage(); }} />
          {f.search && (
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => { f.setSearch(""); f.resetPage(); }}>
              <XCircle className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
        <Button variant="outline" size="sm" className="gap-1.5 h-8" onClick={() => setShowFilters((v) => !v)}>
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {f.activeFilterCount > 0 && (
            <span className="bg-primary text-primary-foreground text-xs rounded-full h-4 min-w-4 px-1 flex items-center justify-center">{f.activeFilterCount}</span>
          )}
        </Button>
        {(f.activeFilterCount > 0 || f.search) && (
          <Button variant="ghost" size="sm" className="h-8 text-muted-foreground" onClick={f.clearAllFilters}>Clear all</Button>
        )}
        {data && <span className="text-sm text-muted-foreground ml-auto">{data.total.toLocaleString()} result{data.total !== 1 ? "s" : ""}</span>}
      </div>

      {showFilters && <FrenzySubmissionFilterPanel f={f} teams={teams} />}
      <FrenzySubmissionFilterChips f={f} teams={teams} />

      {isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
      {isError && <p className="text-sm text-destructive">The submissions did not load.</p>}
      {data && data.submissions.length === 0 && <p className="text-sm text-muted-foreground">No submissions match the current filters.</p>}

      {data && data.submissions.length > 0 && (
        <div className="overflow-x-auto rounded border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-muted-foreground">
                {HEADS.map((h) => <th key={h} className="px-3 py-2 text-left font-medium">{h}</th>)}
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.submissions.map((sub) => <FrenzySubmissionRow key={sub.id} eventId={eventId} sub={sub} teamName={teamName(sub.team_id)} entries={items} />)}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => f.setPage((p) => Math.max(0, p - 1))} disabled={f.page === 0}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-sm text-muted-foreground">{f.page + 1} / {totalPages}</span>
          <Button variant="outline" size="sm" onClick={() => f.setPage((p) => Math.min(totalPages - 1, p + 1))} disabled={f.page >= totalPages - 1}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  );
}
