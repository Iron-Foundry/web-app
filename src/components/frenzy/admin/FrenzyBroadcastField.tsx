import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { frenzyApi } from "@/api/frenzy";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** The API keeps one game chat line to 200 characters. */
export const BROADCAST_MAX_LENGTH = 200;

/** A typed message for the game chat of every clan member online with ClanSocket. */
export function FrenzyBroadcastField(): React.ReactElement {
  const [text, setText] = useState("");
  const send = useMutation({ mutationFn: (message: string) => frenzyApi.sendBroadcast(message) });

  function submit(): void {
    send.mutate(text.trim(), {
      onSuccess: ({ delivered }) => {
        toast.success(delivered > 0 ? `Shown on ${delivered} game clients.` : "Sent. Nobody was online with ClanSocket.");
        setText("");
      },
      onError: (err) => toast.error(err.message),
    });
  }

  return (
    <div className="space-y-2 rounded-lg border p-4">
      <div className="flex items-center gap-2">
        <Label htmlFor="frenzy-broadcast" className="flex-1">
          Game broadcast
        </Label>
        <span className="text-xs text-muted-foreground">
          {text.length} / {BROADCAST_MAX_LENGTH}
        </span>
      </div>
      <Textarea
        id="frenzy-broadcast"
        value={text}
        maxLength={BROADCAST_MAX_LENGTH}
        placeholder="Shown in the game chat of the whole clan"
        onChange={(e) => setText(e.target.value)}
        className="min-h-16"
      />
      <Button size="sm" onClick={submit} disabled={!text.trim() || send.isPending}>
        Send to Clan
      </Button>
    </div>
  );
}
