import { ChevronDown, ChevronRight, Pencil } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import type { TemplateEntry } from "./templateDraft";
import { TemplateResponses } from "./TemplateResponses";

interface Props {
  entry: TemplateEntry;
  isSeniorStaff: boolean;
  visibilityOptions: { value: string; label: string }[];
  onVisibilityChange: (templateId: string, visibility: string[] | null) => void;
  onOpenChange: (templateId: string, isOpen: boolean) => void;
  onEdit: (templateId: string) => void;
}

/** One survey or application template on the staff page: its state, its controls and its responses. */
export function StaffTemplateCard({ entry, isSeniorStaff, visibilityOptions, onVisibilityChange, onOpenChange, onEdit }: Props): React.ReactElement {
  const [expanded, setExpanded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [togglingOpen, setTogglingOpen] = useState(false);

  async function handleVisibilityChange(next: string[]): Promise<void> {
    setSaving(true);
    const body = { visibility: next.length === 0 ? null : next };
    await fetch(`${API_URL}/surveys/${entry.template_id}/visibility`, {
      method: "PATCH",
      headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    setSaving(false);
    onVisibilityChange(entry.template_id, body.visibility);
  }

  async function handleOpenToggle(): Promise<void> {
    setTogglingOpen(true);
    const next = !entry.is_open;
    await fetch(`${API_URL}/surveys/${entry.template_id}/open`, {
      method: "PATCH",
      headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
      body: JSON.stringify({ is_open: next }),
    });
    setTogglingOpen(false);
    onOpenChange(entry.template_id, next);
  }

  const noneSet = !entry.visibility || entry.visibility.length === 0;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h2 className="font-rs-bold text-lg text-primary leading-tight">{entry.title}</h2>
          <div className="flex items-center gap-2 flex-wrap">
            {isSeniorStaff && (
              <Button variant="ghost" size="sm" className="h-6 w-6 p-0" onClick={() => onEdit(entry.template_id)}>
                <Pencil className="h-3 w-3" />
              </Button>
            )}
            <Badge variant="outline" className="text-xs capitalize">
              {entry.category}
            </Badge>
            {entry.is_open ? (
              <Badge variant="default" className="text-xs">
                Open
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-xs">
                Closed
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0 space-y-3">
        {entry.description && <p className="text-sm text-muted-foreground">{entry.description}</p>}

        <div className="flex items-center gap-4 flex-wrap">
          {isSeniorStaff && (
            <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={handleOpenToggle} disabled={togglingOpen}>
              {entry.is_open ? "Close survey" : "Open survey"}
            </Button>
          )}

          {isSeniorStaff ? (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-muted-foreground shrink-0">Responses visible to:</span>
              <ToggleGroup
                type="multiple"
                variant="outline"
                value={entry.visibility ?? []}
                onValueChange={handleVisibilityChange}
                disabled={saving}
                className="flex-wrap"
              >
                {visibilityOptions.map((o) => (
                  <ToggleGroupItem key={o.value} value={o.value} className="h-6 px-2 text-xs">
                    {o.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
              {noneSet && <span className="text-xs text-muted-foreground">(Staff only)</span>}
            </div>
          ) : (
            <span className="text-xs text-muted-foreground">
              Responses visible to: {noneSet ? "Staff only" : entry.visibility?.join(", ")}
            </span>
          )}

          <span className="text-xs text-muted-foreground">
            {entry.web_response_count} web response
            {entry.web_response_count !== 1 ? "s" : ""}
            {entry.response_count > 0 && <> · {entry.response_count} via Discord</>}
          </span>
        </div>

        <Button variant="ghost" size="sm" className="h-7 px-2 text-xs gap-1" onClick={() => setExpanded((v) => !v)}>
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          {expanded ? "Hide responses" : "View responses"}
        </Button>

        {expanded && <TemplateResponses templateId={entry.template_id} />}
      </CardContent>
    </Card>
  );
}
