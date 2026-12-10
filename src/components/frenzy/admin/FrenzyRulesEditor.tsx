import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { usePatchEvent } from "@/hooks/useFrenzyEvents";

/** Discord allows 4000 display characters in one message; the API keeps 3800. */
export const RULES_MAX_LENGTH = 3800;

interface Props {
  eventId: number;
  rules: string | null;
}

/** The event rules, which the bot posts in the frenzy rules channel. */
export function FrenzyRulesEditor({ eventId, rules }: Props): React.ReactElement {
  const patchEvent = usePatchEvent();
  const [text, setText] = useState(rules ?? "");
  const unchanged = text.trim() === (rules ?? "");

  function save(): void {
    patchEvent.mutate(
      { id: eventId, data: { rules: text } },
      { onSuccess: () => toast.success("Rules saved."), onError: (err) => toast.error(String(err)) },
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <Label htmlFor="frenzy-rules" className="flex-1">
          Rules
        </Label>
        <span className="text-xs text-muted-foreground">
          {text.length} / {RULES_MAX_LENGTH}
        </span>
      </div>
      <Textarea
        id="frenzy-rules"
        value={text}
        maxLength={RULES_MAX_LENGTH}
        onChange={(e) => setText(e.target.value)}
        className="min-h-32 font-mono"
      />
      <Button size="sm" onClick={save} disabled={unchanged || patchEvent.isPending}>
        Save Rules
      </Button>
    </div>
  );
}
