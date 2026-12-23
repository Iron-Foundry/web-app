/** The shapes and pure helpers of the survey template editor. */

export interface TemplateEntry {
  template_id: string;
  title: string;
  description: string | null;
  is_open: boolean;
  visibility: string[] | null;
  category: "survey" | "application";
  is_active: boolean;
  response_count: number;
  web_response_count: number;
  user_submitted: boolean;
  created_at?: string | null;
}

export interface FieldDraft {
  id: string;
  type: "yes_no" | "short_text" | "long_text" | "select";
  label: string;
  description: string;
  required: boolean;
  options: string[];
  max_choices: number;
}

export const FIELD_TYPES: { value: FieldDraft["type"]; label: string }[] = [
  { value: "short_text", label: "Short text" },
  { value: "long_text", label: "Long text" },
  { value: "yes_no", label: "Yes / No" },
  { value: "select", label: "Select" },
];

export function slugify(label: string): string {
  return (
    label
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_|_$/g, "") || "field"
  );
}

export function emptyField(): FieldDraft {
  return { id: "", type: "short_text", label: "", description: "", required: false, options: [], max_choices: 1 };
}

/** A stored template field as the editor's draft. */
export function draftOf(f: Record<string, unknown>): FieldDraft {
  return {
    id: String(f.id ?? ""),
    type: (f.type as FieldDraft["type"]) ?? "short_text",
    label: String(f.label ?? ""),
    description: String(f.description ?? ""),
    required: Boolean(f.required),
    options: Array.isArray(f.options) ? (f.options as string[]) : [],
    max_choices: Number(f.max_choices ?? 1),
  };
}

/** Why a draft cannot be saved, or null when it can. */
export function draftProblem(title: string, fields: FieldDraft[]): string | null {
  if (!title.trim()) return "Title is required.";
  if (fields.some((f) => !f.label.trim())) return "All fields must have a label.";
  return null;
}

/** The fields as the API stores them: a field with no ID takes one from its label. */
export function resolvedFields(fields: FieldDraft[]): FieldDraft[] {
  return fields.map((f) => ({ ...f, id: f.id.trim() || slugify(f.label) }));
}
