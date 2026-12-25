import { useEffect, useState } from "react";
import { UnderlineTabs } from "@/components/layout/UnderlineTabs";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { StaffTemplateCard } from "@/components/members/surveys/StaffTemplateCard";
import type { TemplateEntry } from "@/components/members/surveys/templateDraft";
import { TemplateEditorDialog } from "@/components/members/surveys/TemplateEditorDialog";
import { Button } from "@/components/ui/button";
import { API_URL, getAuthHeaders, useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { DISCORD_ROLE_ORDER } from "@/lib/ranks";
import { Reader } from "./Reader";
import type { BriefEntry } from "./sortEntries";

const MASTER = { npc: 379, idle: 808, tall: 1.95, name: "The Quiz Master" };
const TABS = [{ value: "all", label: "All" }, { value: "survey", label: "Surveys" }, { value: "application", label: "Applications" }] as const;
const GROUPS = [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }];

/** The place of a role in the clan. A role without one comes last. */
function orderOf(label: string): number {
  const at = (DISCORD_ROLE_ORDER as readonly string[]).indexOf(label);
  return at < 0 ? DISCORD_ROLE_ORDER.length : at;
}
const answersOf = ({ web_response_count: web, response_count: discord }: TemplateEntry): string => `${web} web response${web === 1 ? "" : "s"}${discord ? ` · ${discord} via Discord` : ""}`;
const entryOf = (form: TemplateEntry): BriefEntry => ({ id: form.template_id, brief: form.category === "survey" ? "Survey" : "Application", group: form.is_open ? "open" : "closed", title: form.title, meta: <><span className="capitalize">{form.category}</span><span>{answersOf(form)}</span></> });

async function listed(path: string): Promise<TemplateEntry[]> {
  const res = await fetch(`${API_URL}${path}`, { headers: getAuthHeaders() });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return await res.json() as TemplateEntry[];
}

/** The survey and application templates, each with its controls and its responses, and the editor. */
export function Surveys(): React.ReactElement {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const roles = useEffectiveRoles(user?.effective_roles ?? []);
  // The API checks create to make a template and delete to remove one (routers/surveys/_access.py).
  const may = (act: "create" | "edit" | "delete"): boolean => hasPermission("staff.surveys", act, roles);
  const [forms, setForms] = useState<TemplateEntry[] | "loading" | "failed">("loading");
  const [kind, setKind] = useState<(typeof TABS)[number]["value"]>("all");
  const [editing, setEditing] = useState<{ id: string | null } | null>(null);

  useEffect(() => {
    Promise.all([listed("/surveys"), listed("/surveys/applications")])
      .then(([surveys, applications]) => setForms([...surveys, ...applications]))
      .catch((error: unknown) => { console.error(error); setForms("failed"); });
  }, []);

  const change = (next: (all: TemplateEntry[]) => TemplateEntry[]): void => setForms((now) => (Array.isArray(now) ? next(now) : now));
  const patch = (id: string, part: Partial<TemplateEntry>): void => change((all) => all.map((one) => (one.template_id === id ? { ...one, ...part } : one)));
  const saved = (form: TemplateEntry): void => change((all) => (all.some((one) => one.template_id === form.template_id) ? all.map((one) => (one.template_id === form.template_id ? { ...one, ...form } : one)) : [form, ...all]));
  const options = Object.entries(user?.role_labels ?? {}).map(([value, label]) => ({ value, label })).sort((a, b) => orderOf(a.label) - orderOf(b.label));
  const found = Array.isArray(forms) ? forms.filter((one) => kind === "all" || one.category === kind) : [];
  const card = (id: string): React.ReactElement => <div className="sf-forms"><StaffTemplateCard key={id} entry={found.find((one) => one.template_id === id)!} isSeniorStaff={may("edit")} visibilityOptions={options} onVisibilityChange={(form, visibility) => patch(form, { visibility })} onOpenChange={(form, is_open) => patch(form, { is_open })} onEdit={(form) => setEditing({ id: form })} /></div>;
  return (
    <div className="ar sf">
      <AreaHead title="Surveys & Applications" lede="Manage visibility and review web responses." figure={MASTER} />
      <div className="fb-bar"><UnderlineTabs label="Form type" tabs={TABS} value={kind} onChange={setKind} />{may("create") && <Button onClick={() => setEditing({ id: null })}>New template</Button>}</div>
      <TemplateEditorDialog open={editing !== null} editId={editing?.id ?? null} canDelete={may("delete")} onClose={() => setEditing(null)} onSaved={saved} onDeleted={(id) => change((all) => all.filter((one) => one.template_id !== id))} />
      {forms === "loading" && <AreaNote>Loading…</AreaNote>}
      {forms === "failed" && <AreaNote>The list could not be loaded. Try again later.</AreaNote>}
      {Array.isArray(forms) && !found.length && <AreaNote>No templates found.</AreaNote>}
      {found.length > 0 && <Reader entries={found.map(entryOf)} heads={["Title", "Type", "Status"]} groups={GROUPS} whole={card} />}
    </div>
  );
}
