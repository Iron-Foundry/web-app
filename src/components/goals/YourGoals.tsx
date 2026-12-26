import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAccounts, type LinkedAccount } from "@/api/accounts";
import type { GoalList } from "@/api/goals";
import { AccountSwitch } from "@/components/profile/AccountSwitch";
import { useAuth } from "@/context/AuthContext";
import { queryKeys } from "@/lib/queryKeys";
import { EditLines } from "./EditLines";
import { GoalLines } from "./GoalLines";
import { thisYear } from "./goalLists";
import { Tally } from "./PlayerReader";

function useOwnAccounts(): LinkedAccount[] {
  const { user } = useAuth();
  const { data } = useQuery({ queryKey: queryKeys.members.accounts(), queryFn: getAccounts, staleTime: 300_000, enabled: !!user });
  return (user && data) || [];
}

/** The own goals of a year. A past year has no controls. */
function OwnLines({ list, year }: { list: GoalList; year: number }): React.ReactElement {
  if (!list.goals.length) return <p className="cg-state">No goals for {year}.</p>;
  return year < thisYear() ? <GoalLines goals={list.goals} /> : <EditLines key={`${list.rsn}-${year}`} rsn={list.rsn} year={year} shown={list.goals} />;
}

/** The member's own goals with their controls, over the list of all players. A visitor does not see it. */
export function YourGoals({ lists, year }: { lists: GoalList[]; year: number }): React.ReactElement | null {
  const accounts = useOwnAccounts();
  const [picked, setPicked] = useState<string | null>(null);
  const own = accounts.find((one) => one.rsn === picked) ?? accounts.find((one) => one.is_primary) ?? accounts[0];
  if (!own) return null;
  const found = lists.find(({ rsn }) => rsn.toLowerCase() === own.rsn.toLowerCase());
  const list: GoalList = { rsn: own.rsn, clan_rank: null, discord_rank: null, updated_at: null, ...found, goals: found?.goals.filter((goal) => goal.year === year) ?? [] };
  return (
    <section className="cg-own">
      <header><h2 className="font-rs-bold">Your goals</h2>{list.goals.length > 0 && <Tally list={list} />}<AccountSwitch accounts={accounts} selected={own.rsn} onSelect={setPicked} /></header>
      <OwnLines list={list} year={year} />
    </section>
  );
}
