import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { getClanGoals, type GoalList } from "@/api/goals";
import { LavaPage } from "@/components/lava/LavaPage";
import { queryKeys } from "@/lib/queryKeys";
import { thisYear, yearsOf } from "./goalLists";

/** The frame of the goals pages. */
export const GoalsPage = ({ children }: { children: ReactNode }): React.ReactElement => <LavaPage name="goals"><div className="lava-inner cg">{children}</div></LavaPage>;
export const GoalsTitle = ({ children }: { children: string }): React.ReactElement => <h1 className="font-rs-bold"><span className="lava-hot">{children}</span></h1>;

/** All accounts of the clan with their goals. Undefined while they load or after a failed load. */
export function useClanGoals(): { lists: GoalList[] | undefined; hasFailed: boolean } {
  const { data, isError } = useQuery({ queryKey: queryKeys.goals.clan(), queryFn: getClanGoals, staleTime: 60_000 });
  return { lists: data, hasFailed: isError && !data };
}

/** The year asked for in the address, or this year, held inside the years the slider shows. */
export function shownYear(asked: number | undefined, lists: Pick<GoalList, "goals">[]): { year: number; years: number[] } {
  const years = yearsOf(lists);
  return { years, year: Math.max(years[0]!, Math.min(asked ?? thisYear(), years.at(-1)!)) };
}
