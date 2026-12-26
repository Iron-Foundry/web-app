import { useMemo, useState } from "react";
import { createRoute, useNavigate } from "@tanstack/react-router";
import type { GoalList } from "@/api/goals";
import { AddGoal } from "@/components/goals/AddGoal";
import { PlayerSearch, YearSlider } from "@/components/goals/GoalControls";
import { doneIn, latestPlayers, listsOf, yearSearch } from "@/components/goals/goalLists";
import { GoalsPage, GoalsTitle, shownYear, useClanGoals } from "@/components/goals/GoalsPage";
import { PlayerReader } from "@/components/goals/PlayerReader";
import { YourGoals } from "@/components/goals/YourGoals";
import { AreaNote } from "@/components/members/AreaHead";
import { Pool } from "@/components/members/PoolFrame";
import { resolveFilterRank } from "@/lib/leaderboardRanks";
import { rootRoute } from "./__root";

export const clanGoalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/goals",
  validateSearch: yearSearch,
  component: ClanGoals,
});

/** From this width the goals of a player open beside the list. */
const WIDE = "(min-width: 64rem)";
const IN_POOL = 3;

/** The players who changed their goals last. They stay the same for all years, so the slider never builds the scene again. */
function LatestPlayers({ lists }: { lists: GoalList[] }): React.ReactElement | null {
  const latest = useMemo(() => latestPlayers(lists, IN_POOL), [lists]);
  const figures = useMemo(() => latest.map((list) => ({ rank: resolveFilterRank(list) })), [latest]);
  if (!latest.length) return null;
  return <Pool figures={figures} label={latest.map(({ rsn }) => rsn).join(", ")} />;
}

/** The goals of all players for a year. */
function ClanGoals(): React.ReactElement {
  const { lists, hasFailed } = useClanGoals();
  const { year: asked } = clanGoalsRoute.useSearch();
  const navigate = useNavigate();
  const [openRsn, setOpenRsn] = useState<string | null>(null);
  const { year, years } = useMemo(() => shownYear(asked, lists ?? []), [asked, lists]);
  const shown = useMemo(() => listsOf(lists ?? [], year), [lists, year]);
  if (!lists) return <GoalsPage><GoalsTitle>Clan Goals</GoalsTitle><AreaNote>{hasFailed ? "The list could not be loaded. Try again later." : "Loading..."}</AreaNote></GoalsPage>;

  const goals = shown.flatMap((list) => list.goals);
  const facts = [["Players", shown.length], ["Goals", goals.length], ["Complete", doneIn(goals)]] as const;
  const open = (rsn: string): void => {
    const isHere = matchMedia(WIDE).matches && shown.some((list) => list.rsn === rsn);
    if (isHere) setOpenRsn(rsn);
    else void navigate({ to: "/goals/$token", params: { token: rsn }, search: { year } });
  };
  return (
    <GoalsPage>
      <div className="mb is-pool">
        <header>
          <div>
            <GoalsTitle>Clan Goals</GoalsTitle><p className="mb-role">{year} Goals</p>
            <dl className="mb-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd className="font-rs-bold">{value.toLocaleString()}</dd></div>)}</dl>
            <div className="cg-add"><AddGoal year={year} /></div>
          </div>
          <LatestPlayers lists={lists} />
        </header>
      </div>
      <YourGoals lists={lists} year={year} />
      <div className="cg-controls">
        <YearSlider years={years} year={year} onYear={(next) => void navigate({ to: "/goals", search: { year: next }, replace: true })} />
        <PlayerSearch lists={lists} year={year} onPick={open} />
      </div>
      {shown.length ? <PlayerReader lists={shown} openRsn={openRsn} onOpen={open} /> : <AreaNote>No goals for {year}.</AreaNote>}
    </GoalsPage>
  );
}
