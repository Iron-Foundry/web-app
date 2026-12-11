import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { usePatchEvent } from "@/hooks/useFrenzyEvents";
import { TRUSTABLE_SOURCES, sourceLabel, withTrustedSource } from "@/lib/frenzySubmission";

interface Props {
  eventId: number;
  trusted: string[];
}

/** The sources whose sure submissions are approved without staff review. Each box saves on change. */
export function FrenzyTrustedSourcesEditor({ eventId, trusted }: Props): React.ReactElement {
  const patchEvent = usePatchEvent();

  function toggle(source: string, on: boolean): void {
    patchEvent.mutate(
      { id: eventId, data: { trusted_sources: withTrustedSource(trusted, source, on) } },
      {
        onSuccess: () => toast.success(`${sourceLabel(source)} ${on ? "is trusted" : "is no longer trusted"}.`),
        onError: (err) => toast.error(String(err)),
      },
    );
  }

  return (
    <div className="space-y-2">
      <Label>Trusted sources</Label>
      <div className="flex flex-wrap gap-4">
        {TRUSTABLE_SOURCES.map((source) => (
          <label key={source} className="flex cursor-pointer items-center gap-2 text-sm">
            <Checkbox checked={trusted.includes(source)} disabled={patchEvent.isPending} onCheckedChange={(v) => toggle(source, v === true)} />
            {sourceLabel(source)}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">A submission from a trusted source is approved without review. A held ClanSocket drop still waits.</p>
    </div>
  );
}
