import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { surveysApi } from "@/api/surveys";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import { FieldEditor } from "./FieldEditor";
import { draftOf, draftProblem, emptyField, resolvedFields, type FieldDraft, type TemplateEntry } from "./templateDraft";

interface Props {
  open: boolean;
  editId: string | null;
  canDelete: boolean;
  onClose: () => void;
  onSaved: (entry: TemplateEntry) => void;
  onDeleted: (templateId: string) => void;
}

/** Create or edit a survey or application template, or delete one nobody has answered. */
export function TemplateEditorDialog({ open, editId, canDelete, onClose, onSaved, onDeleted }: Props): React.ReactElement {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<"survey" | "application">("survey");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState<FieldDraft[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingEdit, setLoadingEdit] = useState(false);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (!editId) {
      setTitle("");
      setCategory("survey");
      setDescription("");
      setFields([]);
      return;
    }
    setLoadingEdit(true);
    fetch(`${API_URL}/surveys/${editId}`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => {
        setTitle(data.title ?? "");
        setCategory(data.category ?? "survey");
        setDescription(data.description ?? "");
        setFields((data.fields ?? []).map(draftOf));
      })
      .catch(() => setError("Failed to load template."))
      .finally(() => setLoadingEdit(false));
  }, [open, editId]);

  function moveField(idx: number, dir: -1 | 1): void {
    setFields((prev) => {
      const target = idx + dir;
      if (target < 0 || target >= prev.length) return prev;
      const next = [...prev];
      [next[idx], next[target]] = [next[target]!, next[idx]!];
      return next;
    });
  }

  async function handleSave(): Promise<void> {
    const problem = draftProblem(title, fields);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    const body = { title: title.trim(), category, description: description.trim() || null, fields: resolvedFields(fields) };
    try {
      const res = await fetch(editId ? `${API_URL}/surveys/${editId}` : `${API_URL}/surveys`, {
        method: editId ? "PUT" : "POST",
        headers: { ...getAuthHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.detail ?? "Save failed.");
        return;
      }
      onSaved((await res.json()) as TemplateEntry);
      onClose();
    } catch {
      setError("Network error.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(): Promise<void> {
    if (!editId || !confirm("Delete this template? This cannot be undone.")) return;
    setSaving(true);
    setError(null);
    try {
      await surveysApi.delete(editId);
      onDeleted(editId);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editId ? "Edit template" : "New template"}</DialogTitle>
        </DialogHeader>

        {loadingEdit ? (
          <p className="text-sm text-muted-foreground py-4">Loading…</p>
        ) : (
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">Title *</p>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Survey title" />
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">Category</p>
              <div className="flex gap-2">
                {(["survey", "application"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`px-3 py-1 rounded-md text-sm border transition-colors ${
                      category === c
                        ? "bg-primary text-primary-foreground border-primary"
                        : "border-border text-muted-foreground hover:bg-muted"
                    }`}
                  >
                    {c === "survey" ? "Survey" : "Application"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium">Description (optional)</p>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description shown to members"
                rows={2}
              />
            </div>

            <Separator />

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">
                  Questions
                  <span className="text-muted-foreground font-normal ml-1.5">({fields.length})</span>
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs gap-1"
                  onClick={() => setFields((prev) => [...prev, emptyField()])}
                >
                  <Plus className="h-3 w-3" />
                  Add question
                </Button>
              </div>

              {fields.length === 0 && <p className="text-sm text-muted-foreground">No questions yet.</p>}

              {fields.map((field, i) => (
                <FieldEditor
                  key={i}
                  field={field}
                  index={i}
                  total={fields.length}
                  onChange={(idx, next) => setFields((prev) => prev.map((f, j) => (j === idx ? next : f)))}
                  onRemove={(idx) => setFields((prev) => prev.filter((_, j) => j !== idx))}
                  onMove={moveField}
                />
              ))}
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              {editId && canDelete && (
                <Button type="button" variant="destructive" className="mr-auto" onClick={handleDelete} disabled={saving}>
                  Delete
                </Button>
              )}
              <Button type="button" variant="outline" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSave} disabled={saving}>
                {saving ? "Saving…" : editId ? "Save changes" : "Create template"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
