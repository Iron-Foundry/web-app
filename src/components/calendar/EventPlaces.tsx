import type { ReactNode } from "react";
import type { CalendarEvent } from "@/api/calendar";
import { metricsOf, useStandings } from "@/components/competitions/standings";
import { buildMetricTabs, type TabDescriptor } from "@/lib/competitions";
import { hasStarted } from "./calendarDays";

export interface EventPlace { place: number; name: string; score: string; icon?: string | null }
export interface FoundPlaces { places: EventPlace[]; players: number | null }

type Render = (found: FoundPlaces) => ReactNode;

/** The metrics an event tracks, without the marks that split a raid into its modes. */
export const trackedMetrics = ({ metrics }: CalendarEvent): string[] => metrics.filter((metric) => !metric.startsWith("__split:"));

/** One metric for each image of an event. The modes of a raid share one image. */
export const artMetrics = ({ metrics }: CalendarEvent): string[] => buildMetricTabs(metrics).map((tab) => metricsOf(tab)[0]!);

function CompetitionPlaces({ event, tab, children }: { event: CalendarEvent; tab: TabDescriptor; children: Render }): ReactNode {
  const { rows, format, isTeam } = useStandings({ id: Number(event.id), metric: metricsOf(tab)[0]!, type: "classic" }, tab);
  const places = rows.map(({ place, name, gained }) => ({ place, name, score: format(gained) }));
  return children({ places, players: rows.length && !isTeam ? rows.length : null });
}

/** Gives the places of an event to its children. The standings of a competition load once `isShown` is true. */
export function EventPlaces({ event, now, isShown, children }: { event: CalendarEvent; now: Date; isShown: boolean; children: Render }): ReactNode {
  const tab = buildMetricTabs(event.metrics)[0];
  if (event.kind === "competition" && tab && isShown && hasStarted(event, now)) return <CompetitionPlaces event={event} tab={tab}>{children}</CompetitionPlaces>;
  const places = event.teams.map(({ name, points, icon_url }, i) => ({ place: i + 1, name, score: Math.round(points).toLocaleString("en-US"), icon: icon_url }));
  return children({ places, players: event.players ?? null });
}
