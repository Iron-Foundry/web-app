import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { highestRoleDisplay } from "@/lib/ranks";

export interface Field {
  id: string;
  label: string;
  type: string;
  description?: string;
  required: boolean;
}

export interface ResponseEntry {
  id: string;
  source: "web" | "discord";
  discord_user_id: number;
  discord_username: string | null;
  rsn: string | null;
  discord_roles: string[];
  answers: Record<string, unknown>;
  submitted_at: string | null;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatAnswer(val: unknown): string {
  if (val === undefined || val === null || val === "") return "-";
  if (Array.isArray(val)) return (val as string[]).join(", ");
  return String(val);
}

/** One response to a survey template, with its answers behind a toggle. */
export function StaffResponseCard({ resp, fields }: { resp: ResponseEntry; fields: Field[] }): React.ReactElement {
  const [open, setOpen] = useState(false);
  const rank = highestRoleDisplay(resp.discord_roles ?? [], {});
  const displayName = resp.rsn ?? resp.discord_username ?? String(resp.discord_user_id);

  return (
    <div className="rounded-md border border-border bg-muted/30 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">{displayName}</span>
          {rank && (
            <Badge variant="outline" className="text-xs">
              {rank}
            </Badge>
          )}
          <Badge variant={resp.source === "web" ? "default" : "secondary"} className="text-xs">
            {resp.source === "web" ? "Web" : "Discord"}
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{fmtDate(resp.submitted_at)}</span>
          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs gap-1" onClick={() => setOpen((v) => !v)}>
            {open ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            {open ? "Hide" : "Answers"}
          </Button>
        </div>
      </div>

      {open && (
        <div className="space-y-1.5 pt-2 border-t border-border">
          {fields.length > 0
            ? fields.map((field) => (
                <div key={field.id} className="grid grid-cols-[2fr_3fr] gap-3 text-sm">
                  <span className="text-muted-foreground">{field.label}</span>
                  <span>{formatAnswer(resp.answers[field.id])}</span>
                </div>
              ))
            : Object.entries(resp.answers).map(([key, val]) => (
                <div key={key} className="grid grid-cols-[2fr_3fr] gap-3 text-sm">
                  <span className="text-muted-foreground font-mono text-xs">{key}</span>
                  <span>{formatAnswer(val)}</span>
                </div>
              ))}
        </div>
      )}
    </div>
  );
}
