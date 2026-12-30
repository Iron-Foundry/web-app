import { useState } from "react";
import { FrenzySubmissionFilterChips, FrenzySubmissionFilterPanel } from "@/components/frenzy/admin/FrenzySubmissionFilters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSubmissions } from "@/hooks/useFrenzySubmissions";
import { useSubmissionFilters } from "@/hooks/useSubmissionFilters";
import type { CardEntry } from "@/lib/frenzyCardEntries";
import type { FrenzySubmissionStatus } from "@/types/frenzySubmission";
import { LongList } from "../LongList";
import { NO_REVIEW, Submission, type Review } from "./Submission";

export interface QueueProps { eventId: number; teams: { id: number; name: string; slug: string }[]; items: CardEntry[] }

const TABS: [status: FrenzySubmissionStatus | "", label: string][] = [["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"], ["", "All"]];

/** The submissions of an event in one virtual list. A review keeps the place of the list, and a filter starts it at its top. */
export function Submissions({ eventId, teams, items }: QueueProps): React.ReactElement {
  const f = useSubmissionFilters();
  const [isFiltering, setFiltering] = useState(false);
  /* A line out of view is not drawn, so its open step and its typed reason stay here. */
  const [reviews, setReviews] = useState<Record<number, Review>>({});
  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useSubmissions(eventId, f.params);
  const subs = data?.pages.flatMap((page) => page.submissions) ?? [];
  const counts = data?.pages[0]?.status_counts;
  const countOf = (status: FrenzySubmissionStatus | ""): number | undefined => counts && (status ? counts[status] : counts.pending + counts.approved + counts.rejected);
  const lines = subs.map((sub) => ({
    key: String(sub.id),
    body: <Submission eventId={eventId} sub={sub} items={items} teamName={teams.find((one) => one.id === sub.team_id)?.name ?? String(sub.team_id)} review={reviews[sub.id] ?? NO_REVIEW} setReview={(review) => setReviews((all) => ({ ...all, [sub.id]: review }))} />,
  }));
  return (
    <div className="cp-stack">
      <div className="cp-words">{TABS.map(([status, label]) => <button key={label} type="button" aria-pressed={f.statusFilter === status} onClick={() => f.setStatusFilter(status)}>{label} {countOf(status)}</button>)}</div>
      <div className="cp-search">
        <Input aria-label="Search submissions" placeholder="Search player, item, boss, activity..." value={f.search} onChange={(event) => f.setSearch(event.target.value)} />
        <Button variant="outline" aria-expanded={isFiltering} onClick={() => setFiltering(!isFiltering)}>Filters{f.activeFilterCount > 0 && ` (${f.activeFilterCount})`}</Button>
        {(f.activeFilterCount > 0 || f.search) && <Button variant="ghost" onClick={f.clearAllFilters}>Clear all</Button>}
      </div>
      {isFiltering && <FrenzySubmissionFilterPanel f={f} teams={teams} />}
      <FrenzySubmissionFilterChips f={f} teams={teams} />
      {isLoading && <p>Loading...</p>}
      {isError && <p className="text-destructive">The submissions did not load.</p>}
      {data && subs.length === 0 && <p>No submissions match the current filters.</p>}
      {subs.length > 0 && <LongList size={103} listKey={JSON.stringify(f.params)} fetchMore={() => { if (hasNextPage && !isFetchingNextPage) void fetchNextPage(); }} lines={lines} />}
    </div>
  );
}
