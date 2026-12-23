import { buildMetricTabs, fmtGained, type TabDescriptor } from "../../lib/competitions";
import { podiumLoop } from "../loops";
import type { CompetitionFixture, Participation } from "../types";
import { dayMonth, plainName, type Card, type Place } from "./card";

const KICKERS: Record<CompetitionFixture["status"], string> = { ongoing: "Competition", upcoming: "Upcoming competition", finished: "Finished competition" };

export const tabMetrics = (tab: TabDescriptor): string[] => (tab.kind === "raid" ? tab.variants : [tab.metric]);

/** What a card of a competition ranks: its first metric, or its first raid with all modes. */
export function firstTab({ metric, metrics }: CompetitionFixture): TabDescriptor {
  return buildMetricTabs(metrics.length ? metrics : [metric])[0] ?? { kind: "single", metric, label: metric };
}

/** The best players over some metrics. A player's gains add up, and a player with none is left out. */
export function bestGains(lists: Participation[][], metric: string, most: number): Place[] {
  const gains = new Map<string, number>();
  for (const { player_name, gained } of lists.flat()) {
    const name = plainName(player_name);
    gains.set(name, (gains.get(name) ?? 0) + Math.max(0, gained));
  }
  return [...gains]
    .filter(([, gained]) => gained > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, most)
    .map(([name, gained]) => ({ name, value: `+${fmtGained(gained, metric)}` }));
}

export function competitionCard(competition: CompetitionFixture | null, places: Place[]): Card {
  if (!competition) return { loop: "lake", text: { kicker: "Iron Foundry", title: "Competitions", line: "No active competitions" } };
  const { title, status, startsAt, endsAt, participantCount } = competition;
  const tab = firstTab(competition);
  const dates = `${dayMonth(startsAt)} to ${dayMonth(endsAt)}`;
  const isNamed = title.toLowerCase().includes(tab.label.toLowerCase());
  const kicker = participantCount ? `${KICKERS[status]}, ${participantCount} players` : KICKERS[status];
  return { loop: podiumLoop(tabMetrics(tab)[0]!), text: { kicker, title, line: isNamed ? dates : `${tab.label}, ${dates}`, places } };
}
