import { useEffect, useMemo, useState } from "react";
import { createRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { staffPortalLayoutRoute } from "./_layout";
import { API_URL, getAuthHeaders, useAuth } from "@/context/AuthContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { usePermissions } from "@/context/PermissionsContext";
import { DISCORD_ROLE_ORDER } from "@/lib/ranks";
import { registerPage } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { StaffTemplateCard } from "@/components/members/surveys/StaffTemplateCard";
import { TemplateEditorDialog } from "@/components/members/surveys/TemplateEditorDialog";
import type { TemplateEntry } from "@/components/members/surveys/templateDraft";

registerPage({
  id: "staff.surveys",
  label: "Staff - Surveys",
  description: "Manage survey and application templates, view responses.",
});

export const staffPortalSurveysRoute = createRoute({
  getParentRoute: () => staffPortalLayoutRoute,
  path: "/surveys",
  component: StaffSurveysPage,
});

type CategoryFilter = "all" | "survey" | "application";

const TABS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "survey", label: "Surveys" },
  { value: "application", label: "Applications" },
];

const rankOrder = (label: string): number => {
  const at = DISCORD_ROLE_ORDER.indexOf(label as (typeof DISCORD_ROLE_ORDER)[number]);
  return at === -1 ? 999 : at;
};

function StaffSurveysPage(): React.ReactElement {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const [templates, setTemplates] = useState<TemplateEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [editorOpen, setEditorOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const effectiveRoles = useEffectiveRoles(user?.effective_roles ?? []);
  const isSeniorStaff = hasPermission("staff.surveys", "edit", effectiveRoles);
  // The API checks create to make a template and delete to remove one (routers/surveys/_access.py).
  const canCreate = hasPermission("staff.surveys", "create", effectiveRoles);
  const canDelete = hasPermission("staff.surveys", "delete", effectiveRoles);

  const visibilityOptions = useMemo(
    () =>
      Object.entries(user?.role_labels ?? {})
        .map(([id, label]) => ({ value: id, label }))
        .sort((a, b) => rankOrder(a.label) - rankOrder(b.label)),
    [user?.role_labels],
  );

  useEffect(() => {
    const listed = (path: string): Promise<TemplateEntry[]> =>
      fetch(`${API_URL}${path}`, { headers: getAuthHeaders() }).then((r) =>
        r.ok ? (r.json() as Promise<TemplateEntry[]>) : Promise.resolve([]),
      );
    Promise.all([listed("/surveys"), listed("/surveys/applications")])
      .then(([surveys, apps]) => setTemplates([...surveys, ...apps]))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const patch = (templateId: string, change: Partial<TemplateEntry>): void =>
    setTemplates((prev) => prev.map((e) => (e.template_id === templateId ? { ...e, ...change } : e)));

  function openEditor(templateId: string | null): void {
    setEditId(templateId);
    setEditorOpen(true);
  }

  function handleSaved(saved: TemplateEntry): void {
    setTemplates((prev) =>
      prev.some((e) => e.template_id === saved.template_id)
        ? prev.map((e) => (e.template_id === saved.template_id ? { ...e, ...saved } : e))
        : [saved, ...prev],
    );
  }

  const filtered = templates.filter((t) => categoryFilter === "all" || t.category === categoryFilter);

  return (
    <div className="w-full max-w-7xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-rs-bold text-4xl text-primary">Surveys & Applications</h1>
          <p className="text-sm text-muted-foreground">Manage visibility and review web responses.</p>
        </div>
        {canCreate && (
          <Button size="sm" className="gap-1.5 shrink-0" onClick={() => openEditor(null)}>
            <Plus className="h-4 w-4" />
            New template
          </Button>
        )}
      </div>

      <TemplateEditorDialog
        open={editorOpen}
        editId={editId}
        canDelete={canDelete}
        onClose={() => setEditorOpen(false)}
        onSaved={handleSaved}
        onDeleted={(id) => setTemplates((prev) => prev.filter((e) => e.template_id !== id))}
      />

      <Separator />

      <div className="flex gap-1">
        {TABS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setCategoryFilter(value)}
            className={cn(
              "px-3 py-1.5 text-sm rounded-md transition-colors",
              categoryFilter === value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && <p className="text-sm text-muted-foreground">Loading…</p>}
      {!loading && filtered.length === 0 && <p className="text-sm text-muted-foreground">No templates found.</p>}
      {!loading && filtered.length > 0 && (
        <div className="space-y-4">
          {filtered.map((entry) => (
            <StaffTemplateCard
              key={entry.template_id}
              entry={entry}
              isSeniorStaff={isSeniorStaff}
              visibilityOptions={visibilityOptions}
              onVisibilityChange={(id, visibility) => patch(id, { visibility })}
              onOpenChange={(id, isOpen) => patch(id, { is_open: isOpen })}
              onEdit={(id) => openEditor(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
