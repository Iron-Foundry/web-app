import { useMemo, useState } from "react";
import { ApiRequestError } from "@/api/client";
import { usePlayerCards } from "@/hooks/useFrenzy";
import { shownViews, viewsOf, type PlayerSort, type PlayerView } from "@/lib/frenzyPlayerCards";
import { FrenzyFilterLine } from "../FrenzyFilterLine";
import { CommunityVotes } from "./CommunityVotes";
import { FrenzyPlayerCard } from "./FrenzyPlayerCard";
import { COMPARE_MAX, CompareTray, CompareView } from "./FrenzyPlayerCompare";
import { FrenzyPlayerDialog } from "./FrenzyPlayerDialog";

const SORTS: { value: PlayerSort; label: string }[] = [
  { value: "points", label: "Points" },
  { value: "name", label: "Name" },
];

/** The players of the running frenzy event as H1 cards, with up to four to compare. */
export function FrenzyPlayersPage(): React.ReactElement {
  const { data, isLoading, error } = usePlayerCards();
  const views = useMemo(() => (data ? viewsOf(data) : []), [data]);
  const [team, setTeam] = useState("all");
  const [sort, setSort] = useState<PlayerSort>("points");
  const [picked, setPicked] = useState<string[]>([]);
  const [comparing, setComparing] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const byRsn = new Map(views.map((v) => [v.player.rsn, v]));
  const pickedViews = picked.map((rsn) => byRsn.get(rsn)).filter((v): v is PlayerView => v !== undefined);
  const lead = views[0]?.player.total ?? 0;
  const togglePick = (rsn: string): void => {
    setPicked((now) => (now.includes(rsn) ? now.filter((r) => r !== rsn) : [...now, rsn].slice(0, COMPARE_MAX)));
  };
  const clear = (): void => {
    setPicked([]);
    setComparing(false);
  };

  if (isLoading) return <p className="text-sm text-muted-foreground">Loading players...</p>;
  if (error instanceof ApiRequestError && error.status === 404) {
    return <p className="text-sm text-muted-foreground">No active event right now.</p>;
  }
  if (error || !data) return <p className="text-sm text-destructive">The players did not load.</p>;
  const teams = [{ value: "all", label: "All" }, ...data.teams.map((t) => ({ value: t.slug, label: t.name }))];

  return (
    <>
      <div className="rounded-xl border bg-card p-6">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-medium">PVM Frenzy</p>
          <h1 className="font-rs-bold text-4xl text-mark">Players</h1>
          <p className="text-sm text-muted-foreground">
            {data.event_name} · {views.length} players · {data.teams.length} teams
          </p>
        </div>
      </div>
      <CommunityVotes views={views} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FrenzyFilterLine label="Team" options={teams} value={team} onChange={setTeam} />
        <FrenzyFilterLine label="Sort" options={SORTS} value={sort} onChange={setSort} />
      </div>
      {comparing && pickedViews.length > 1 && <CompareView picked={pickedViews} onClose={() => setComparing(false)} />}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shownViews(views, team, sort).map((v) => (
          <FrenzyPlayerCard
            key={v.player.rsn}
            view={v}
            picked={picked.includes(v.player.rsn)}
            canPick={picked.length < COMPARE_MAX}
            onOpen={() => setOpen(v.player.rsn)}
            onPick={() => togglePick(v.player.rsn)}
          />
        ))}
      </div>
      {pickedViews.length > 0 && (
        <>
          <div className="h-20" />
          <CompareTray picked={pickedViews} onClear={clear} onCompare={() => setComparing(true)} />
        </>
      )}
      <FrenzyPlayerDialog view={open ? (byRsn.get(open) ?? null) : null} lead={lead} onClose={() => setOpen(null)} />
    </>
  );
}
