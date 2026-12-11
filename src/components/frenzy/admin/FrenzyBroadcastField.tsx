import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { frenzyApi } from "@/api/frenzy";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GAME_CHAT_COLOURS, chatSegments, stripColours, wrapInColour } from "@/lib/gameChatColour";

/** The API keeps one game chat line to 200 characters, colour tags counted. */
export const BROADCAST_MAX_LENGTH = 200;

function ChatPreview({ text }: { text: string }): React.ReactElement {
  return (
    <p className="min-h-9 rounded-md bg-muted px-3 py-2 text-sm break-words">
      {chatSegments(text).map((s, i) => (
        <span key={i} style={s.hex ? { color: `#${s.hex}` } : undefined}>
          {s.text}
        </span>
      ))}
    </p>
  );
}

/** A typed message for the game chat of every clan member online with ClanSocket. */
export function FrenzyBroadcastField(): React.ReactElement {
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const send = useMutation({ mutationFn: (message: string) => frenzyApi.sendBroadcast(message) });

  function colour(hex: string): void {
    const el = box.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const next = wrapInColour(text, start, end, hex, BROADCAST_MAX_LENGTH);
    if (!next) {
      toast.error(`A colour adds 18 characters, and the line would pass ${BROADCAST_MAX_LENGTH}.`);
      return;
    }
    setText(next.text);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(next.caret, next.caret);
    });
  }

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
      <div className="flex flex-wrap items-center gap-1">
        {GAME_CHAT_COLOURS.map((c) => (
          <Button
            key={c.hex}
            type="button"
            variant="outline"
            size="icon"
            className="h-7 w-7"
            title={c.name}
            aria-label={`Colour the selected text ${c.name.toLowerCase()}`}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => colour(c.hex)}
          >
            <span className="h-4 w-4 rounded-sm border" style={{ backgroundColor: `#${c.hex}` }} />
          </Button>
        ))}
        <Button type="button" variant="ghost" size="sm" disabled={text === stripColours(text)} onClick={() => setText(stripColours(text))}>
          Clear Colours
        </Button>
      </div>
      <Textarea
        ref={box}
        id="frenzy-broadcast"
        value={text}
        maxLength={BROADCAST_MAX_LENGTH}
        placeholder="Select text, then pick a colour"
        onChange={(e) => setText(e.target.value)}
        className="min-h-16 font-mono"
      />
      {text.trim() && <ChatPreview text={text} />}
      <Button size="sm" onClick={submit} disabled={!stripColours(text).trim() || send.isPending}>
        Send to Clan
      </Button>
    </div>
  );
}
