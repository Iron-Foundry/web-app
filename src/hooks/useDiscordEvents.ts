import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import { toast } from "sonner";
import { calendarApi, type CalendarEvent, type VoiceChannel } from "@/api/calendar";
import { bodyOf, previewOf, type EventDraft } from "@/components/calendar/eventDraft";
import { getErrorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/queryKeys";

const CHANNELS_STALE = 5 * 60_000;

export function useVoiceChannels(): UseQueryResult<VoiceChannel[]> {
  return useQuery({ queryKey: queryKeys.calendar.voiceChannels(), queryFn: calendarApi.voiceChannels, staleTime: CHANNELS_STALE });
}

/** Sends the new banner, or removes the one the draft dropped. */
async function saveBanner(draft: EventDraft, id: string): Promise<void> {
  const event = { ...previewOf(draft, null, new Date()), id };
  if (draft.image) await calendarApi.setBanner(event, draft.image);
  else if (draft.event?.banner_url && !draft.imageUrl) await calendarApi.removeBanner(event);
}

/** The event is in Discord before its banner is sent, so a refused banner comes back as a message and not as a failed save. */
async function saveDraft(draft: EventDraft): Promise<string | null> {
  const body = bodyOf(draft);
  if (draft.event) await calendarApi.editDiscordEvent(draft.event.id, body);
  const id = draft.event?.id ?? (await calendarApi.createDiscordEvent(body)).id;
  return saveBanner(draft, id).then(() => null, (error: unknown) => getErrorMessage(error));
}

export function useSaveDraft(close: () => void): UseMutationResult<string | null, Error, EventDraft> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveDraft,
    onSuccess: async (bannerProblem, { event }) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.calendar.events() });
      close();
      if (bannerProblem) toast.error(`The event is saved without the banner change. ${bannerProblem}`);
      else toast.success(event ? "The event is changed in Discord." : "The event is in Discord.");
    },
    onError: (error) => toast.error(getErrorMessage(error, "The event could not be saved.")),
  });
}

export function useCancelEvent(): UseMutationResult<void, Error, CalendarEvent> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }) => calendarApi.cancelDiscordEvent(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.calendar.events() });
      toast.success("The event is cancelled in Discord.");
    },
    onError: (error) => toast.error(getErrorMessage(error, "The event could not be cancelled.")),
  });
}
