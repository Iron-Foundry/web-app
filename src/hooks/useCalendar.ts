import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { calendarApi, type CalendarEvents } from "@/api/calendar";
import { queryKeys } from "@/lib/queryKeys";

const STALE = 60_000;
const COMPETITIONS_WAIT = 5_000;

/** All events. While the API still loads the competitions, the list is read again after a short wait. */
export function useCalendarEvents(): UseQueryResult<CalendarEvents> {
  return useQuery({
    queryKey: queryKeys.calendar.events(),
    queryFn: calendarApi.events,
    staleTime: STALE,
    refetchInterval: ({ state }) => (state.data?.has_competitions === false ? COMPETITIONS_WAIT : false),
  });
}
