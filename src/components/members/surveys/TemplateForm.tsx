import { useEffect, useState } from "react";
import { ClosedTemplate, EditableField, ReadOnlyField } from "@/components/members/surveys/SurveyFields";
import { missingRequired, submitErrorText, type TemplateDetail } from "@/components/members/surveys/surveyTypes";
import { Button } from "@/components/ui/button";
import { API_URL, getAuthHeaders, useAuth } from "@/context/AuthContext";
import { usePermissions } from "@/context/PermissionsContext";
import { useEffectiveRoles } from "@/context/ViewAsContext";
import { AreaNote } from "@/components/members/AreaHead";

export type Category = "survey" | "application";
type Answers = Record<string, unknown>;

/** One survey or application, or null when the reader cannot open it. */
export function useTemplate(id: string): TemplateDetail | null | "loading" {
  const [template, setTemplate] = useState<TemplateDetail | null | "loading">("loading");
  useEffect(() => {
    fetch(`${API_URL}/surveys/${id}`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<TemplateDetail>) : null))
      .then(setTemplate, () => setTemplate(null));
  }, [id]);
  return template;
}

function Questions({ template, onSent }: { template: TemplateDetail; onSent: (answers: Answers) => void }): React.ReactElement {
  const [answers, setAnswers] = useState<Answers>({});
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [isSending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const answer = (id: string, value: unknown): void => {
    setAnswers({ ...answers, [id]: value });
    setMissed(new Set([...missed].filter((one) => one !== id)));
  };
  const submit = async (): Promise<void> => {
    const missing = missingRequired(template.fields, answers);
    if (missing.size) return setMissed(missing);
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/surveys/${template.template_id}/responses`, { method: "POST", headers: { ...getAuthHeaders(), "Content-Type": "application/json" }, body: JSON.stringify({ answers }) });
      if (res.ok || res.status === 409) return onSent(answers);
      const data = await res.json().catch(() => null) as { detail?: unknown } | null;
      setError(submitErrorText(res.status, data?.detail));
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSending(false);
    }
  };
  return (
    <div className="ar-form">
      {template.fields.map((field) => <EditableField key={field.id} field={field} value={answers[field.id]} onChange={answer} hasError={missed.has(field.id)} />)}
      {error && <p className="text-destructive">{error}</p>}
      <div><Button onClick={() => void submit()} disabled={isSending}>{isSending ? "Submitting…" : "Submit"}</Button></div>
    </div>
  );
}

/** The questions of a template, the answers a member gave, or the line of a closed one. */
export function TemplateForm({ template, category, onSent }: { template: TemplateDetail; category: Category; onSent?: () => void }): React.ReactElement {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const isStaff = hasPermission("staff.surveys", "read", useEffectiveRoles(user?.effective_roles ?? []));
  const [sent, setSent] = useState<Answers | null>(template.user_submission);
  if (!template.fields.length) return <AreaNote>No questions defined.</AreaNote>;
  if (sent) return <div className="ar-form"><p className="fb-meta">Your submission (read-only)</p>{template.fields.map((field) => <ReadOnlyField key={field.id} field={field} value={sent[field.id]} />)}</div>;
  if (!template.is_open) return <div className="ar-form"><ClosedTemplate fields={template.fields} isStaff={isStaff} category={category} /></div>;
  return <Questions template={template} onSent={(answers) => { setSent(answers); onSent?.(); }} />;
}
