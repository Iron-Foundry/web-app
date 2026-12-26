import { useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import { calendarApi, type CalendarEvent } from "@/api/calendar";
import { Button } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { queryKeys } from "@/lib/queryKeys";

/** The image types that Discord takes as a cover, and the size that the API takes. */
const TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
const MAX_BYTES = 10 * 1024 * 1024;

function refusalOf({ type, size }: File): string | null {
  if (!TYPES.includes(type)) return "Upload a JPEG, PNG, GIF or WebP image.";
  return size > MAX_BYTES ? "The image is larger than 10 MB." : null;
}

interface BannerButtonsProps { hasBanner: boolean; isBusy: boolean; change: (file: File | null) => void }

/** Upload and removal, over the image. `change` gets a checked file, or null for a removal. */
export function BannerButtons({ hasBanner, isBusy, change }: BannerButtonsProps): React.ReactElement {
  const input = useRef<HTMLInputElement>(null);
  const upload = (file: File): void => {
    const refusal = refusalOf(file);
    if (refusal) toast.error(refusal);
    else change(file);
  };
  return (
    <div className="banner-tools">
      <Button type="button" size="sm" variant="secondary" disabled={isBusy} onClick={() => input.current?.click()}><ImagePlus />Upload banner</Button>
      {hasBanner && <Button type="button" size="sm" variant="secondary" disabled={isBusy} onClick={() => change(null)}><X />Remove banner</Button>}
      <input ref={input} type="file" accept={TYPES.join(",")} className="hidden" aria-label="Banner image" onChange={({ target }) => {
        const file = target.files?.[0];
        if (file) upload(file);
        target.value = "";
      }} />
    </div>
  );
}

/** The controls of staff on an open event. The banner of a Discord event is its cover in Discord. */
export function BannerControls({ event }: { event: CalendarEvent }): React.ReactElement {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: (file: File | null) => (file ? calendarApi.setBanner(event, file) : calendarApi.removeBanner(event)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.calendar.events() }),
    onError: (error) => toast.error(getErrorMessage(error, "The banner could not be saved.")),
  });
  return <BannerButtons hasBanner={Boolean(event.banner_url)} isBusy={isPending} change={mutate} />;
}
