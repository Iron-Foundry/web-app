import type { components } from "@/api/schema";
import { apiFetch } from "./client";

export type PublicGoal = components["schemas"]["GoalOut"];
/** One account of the clan with its goals of all years. */
export type GoalList = components["schemas"]["PlayerGoals"];
type GoalsPage = components["schemas"]["ClanGoalsPage"];

const PAGE = 200;

const page = (offset: number): Promise<GoalsPage> => apiFetch<GoalsPage>(`/clan/goals?${new URLSearchParams({ limit: String(PAGE), offset: String(offset) })}`);

/** All accounts of the clan by name, from all pages of the list. */
export async function getClanGoals(): Promise<GoalList[]> {
  const first = await page(0);
  const offsets = Array.from({ length: Math.max(0, Math.ceil(first.total / PAGE) - 1) }, (_, i) => (i + 1) * PAGE);
  const rest = await Promise.all(offsets.map(page));
  return [first, ...rest].flatMap(({ players }) => players);
}
