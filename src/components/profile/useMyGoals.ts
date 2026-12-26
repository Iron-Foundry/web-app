import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { membersApi } from "@/api/members";
import { queryKeys } from "@/lib/queryKeys";
import type { Goal } from "@/types/goals";

type SavedGoals = Awaited<ReturnType<typeof membersApi.getMyGoals>>;

interface MyGoals {
  /** Null while the saved goals are not known. An edit at that moment would replace them. */
  goals: Goal[] | null;
  hasFailed: boolean;
  shareToken: string | null;
  /** Saves the goals of the year. The goals of the other years stay. */
  save: (goals: Goal[]) => void;
}

/** The goals of one account for a year. They load again on each visit, so an edit never starts from an old list. */
export function useMyGoals(rsn: string, year: number): MyGoals {
  const queries = useQueryClient();
  const key = queryKeys.members.myGoals(rsn);
  const { data, isError } = useQuery({
    queryKey: key,
    queryFn: () => membersApi.getMyGoals(rsn),
    enabled: !!rsn,
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const saving = useMutation({
    scope: { id: "my-goals" },
    mutationFn: (saved: { rsn: string; goals: Goal[]; carriedYear: number | null }) => membersApi.saveMyGoals(saved.rsn, saved.goals, saved.carriedYear),
    onSuccess: ({ share_token }, saved) => {
      queries.setQueryData<SavedGoals>(queryKeys.members.myGoals(saved.rsn), (old) => old && { ...old, share_token });
      void queries.invalidateQueries({ queryKey: queryKeys.goals.clan() });
    },
    onError: (_error, saved) => {
      toast.error("Your goals could not be saved.");
      void queries.invalidateQueries({ queryKey: queryKeys.members.myGoals(saved.rsn) });
    },
  });

  function save(own: Goal[]): void {
    if (!data) return;
    const goals = [...data.goals.filter((goal) => goal.year !== year), ...own];
    queries.setQueryData<SavedGoals>(key, { ...data, goals });
    saving.mutate({ rsn, goals, carriedYear: data.carried_year });
  }

  return {
    goals: data ? data.goals.filter((goal) => goal.year === year) : null,
    hasFailed: isError && !data,
    shareToken: data?.share_token ?? null,
    save,
  };
}
