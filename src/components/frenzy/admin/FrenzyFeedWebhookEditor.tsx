import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePatchEvent } from "@/hooks/useFrenzyEvents";

interface Props {
  eventId: number;
  url: string | null;
}

/** The Discord webhook that gets a line per sent, approved and rejected submission. */
export function FrenzyFeedWebhookEditor({ eventId, url }: Props): React.ReactElement {
  const patchEvent = usePatchEvent();
  const [text, setText] = useState(url ?? "");
  const unchanged = text.trim() === (url ?? "");

  function save(): void {
    patchEvent.mutate(
      { id: eventId, data: { feed_webhook_url: text.trim() } },
      { onSuccess: () => toast.success("Feed webhook saved."), onError: (err) => toast.error(String(err)) },
    );
  }

  return (
    <div className="space-y-2">
      <Label htmlFor="frenzy-feed-webhook">Submission feed webhook</Label>
      <Input
        id="frenzy-feed-webhook"
        type="url"
        value={text}
        placeholder="https://discord.com/api/webhooks/..."
        onChange={(e) => setText(e.target.value)}
      />
      <p className="text-xs text-muted-foreground">Leave empty to post nothing.</p>
      <Button size="sm" onClick={save} disabled={unchanged || patchEvent.isPending}>
        Save Webhook
      </Button>
    </div>
  );
}
