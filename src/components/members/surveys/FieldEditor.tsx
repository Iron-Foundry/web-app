import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FIELD_TYPES, slugify, type FieldDraft } from "./templateDraft";

interface Props {
  field: FieldDraft;
  index: number;
  total: number;
  onChange: (idx: number, next: FieldDraft) => void;
  onRemove: (idx: number) => void;
  onMove: (idx: number, dir: -1 | 1) => void;
}

/** One question of a survey template: its label, type, ID, required flag and options. */
export function FieldEditor({ field, index, total, onChange, onRemove, onMove }: Props): React.ReactElement {
  function set<K extends keyof FieldDraft>(key: K, val: FieldDraft[K]): void {
    onChange(index, { ...field, [key]: val });
  }

  function handleLabelBlur(): void {
    if (!field.id) set("id", slugify(field.label));
  }

  function setOption(i: number, val: string): void {
    const next = [...field.options];
    next[i] = val;
    set("options", next);
  }

  return (
    <div className="rounded-md border border-border bg-muted/20 p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <Badge variant="outline" className="text-xs font-mono">
          {index + 1}
        </Badge>
        <div className="flex items-center gap-1 ml-auto">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            disabled={index === 0}
            onClick={() => onMove(index, -1)}
          >
            <ChevronUp className="h-3 w-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0"
            disabled={index === total - 1}
            onClick={() => onMove(index, 1)}
          >
            <ChevronDown className="h-3 w-3" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-destructive hover:text-destructive"
            onClick={() => onRemove(index)}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Label *</p>
          <Input
            value={field.label}
            onChange={(e) => set("label", e.target.value)}
            onBlur={handleLabelBlur}
            placeholder="Question text"
            className="h-7 text-sm"
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Type</p>
          <Select value={field.type} onValueChange={(v) => set("type", v as FieldDraft["type"])}>
            <SelectTrigger className="h-7 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {FIELD_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value} className="text-sm">
                  {t.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">Field ID</p>
          <Input
            value={field.id}
            onChange={(e) => set("id", e.target.value)}
            placeholder="auto from label"
            className="h-7 text-sm font-mono"
          />
        </div>
        <div className="flex items-end gap-2 pb-0.5">
          <label className="flex items-center gap-1.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={field.required}
              onChange={(e) => set("required", e.target.checked)}
              className="rounded"
            />
            Required
          </label>
        </div>
      </div>

      <div className="space-y-1">
        <p className="text-xs text-muted-foreground">Description (optional)</p>
        <Input
          value={field.description}
          onChange={(e) => set("description", e.target.value)}
          placeholder="Helper text shown under the question"
          className="h-7 text-sm"
        />
      </div>

      {field.type === "select" && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center gap-2">
            <p className="text-xs text-muted-foreground">Max choices</p>
            <Input
              type="number"
              min={1}
              value={field.max_choices}
              onChange={(e) => set("max_choices", Math.max(1, parseInt(e.target.value) || 1))}
              className="h-6 w-16 text-sm"
            />
            <p className="text-xs text-muted-foreground ml-auto">Options</p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-6 px-2 text-xs"
              onClick={() => set("options", [...field.options, ""])}
            >
              <Plus className="h-3 w-3 mr-1" />
              Add
            </Button>
          </div>
          {field.options.map((opt, i) => (
            <div key={i} className="flex items-center gap-1">
              <Input
                value={opt}
                onChange={(e) => setOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
                className="h-7 text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 text-destructive hover:text-destructive shrink-0"
                onClick={() => set("options", field.options.filter((_, j) => j !== i))}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
