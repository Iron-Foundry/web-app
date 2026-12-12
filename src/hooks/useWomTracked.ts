import { useMemo } from "react";
import { useOsrsActivities, useOsrsBosses } from "@/hooks/useFrenzy";
import { womTrackedNames } from "@/lib/frenzyWomTracked";

/** The lowercased names Wise Old Man tracks, from the boss and activity lists. */
export function useWomTracked(): ReadonlySet<string> {
  const { data: bosses = [] } = useOsrsBosses();
  const { data: activities = [] } = useOsrsActivities();
  return useMemo(
    () => womTrackedNames(bosses.map((b) => b.name), activities.map((a) => a.name)),
    [bosses, activities],
  );
}
