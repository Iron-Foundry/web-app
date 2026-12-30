import { useState } from "react";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ParticipantInputProps {
  value: string[];
  onChange: (v: string[]) => void;
  suggestions: string[];
  id?: string;
}

export function ParticipantInput({ value, onChange, suggestions, id = "participant-input" }: ParticipantInputProps) {
  const [draft, setDraft] = useState("");
  const listId = `${id}-list`;

  function addRsn(raw: string) {
    const rsns = raw
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!rsns.length) return;
    onChange([...new Set([...value, ...rsns])]);
    setDraft("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addRsn(draft);
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    if (text.includes(",") || text.includes("\n")) {
      e.preventDefault();
      addRsn(draft + text);
    }
  }

  function remove(rsn: string) {
    onChange(value.filter((v) => v !== rsn));
  }

  return (
    <div className="space-y-2">
      <datalist id={listId}>
        {suggestions.map((s) => <option key={s} value={s} />)}
      </datalist>
      <div className="flex gap-2">
        <Input
          id={id}
          list={listId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Type RSN and press Enter, or paste comma-separated list"
          className="h-8 text-sm flex-1"
        />
        <Button type="button" size="sm" variant="outline" onClick={() => addRsn(draft)} disabled={!draft.trim()}>
          Add
        </Button>
      </div>
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {value.map((rsn) => (
            <Badge key={rsn} variant="secondary" className="gap-1.5 cursor-pointer hover:bg-destructive/20 transition-colors" onClick={() => remove(rsn)}>
              {rsn}
              <X className="h-3 w-3" />
            </Badge>
          ))}
        </div>
      )}
      {value.length === 0 && (
        <p className="text-xs text-muted-foreground">Empty = all clan members added automatically.</p>
      )}
    </div>
  );
}
