import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { Listing, type Entry } from "@/components/members/Listing";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import type { TemplateEntry } from "./templateDraft";
import { TemplateForm, useTemplate, type Category } from "./TemplateForm";

const COPY = {
  survey: { title: "Surveys", lede: "Clan surveys and feedback forms.", empty: "No surveys available.", endpoint: "/surveys", to: "/members/surveys", figure: { npc: 379, idle: 808, tall: 1.95, name: "The Quiz Master" } },
  application: { title: "Applications", lede: "Open applications for clan roles and events.", empty: "No open applications.", endpoint: "/surveys/applications", to: "/members/applications", figure: { npc: 4687, idle: 4838, tall: 1.8, name: "Sir Tiffy Cashien" } },
} as const;
const GROUPS = [{ value: "open", label: "Open" }, { value: "submitted", label: "Submitted" }, { value: "closed", label: "Closed" }];

type Listed = Pick<TemplateEntry, "template_id" | "title" | "description" | "is_open" | "user_submitted">;

/** The state a member sees a template in. An answered one is submitted, open or not. */
export const templateGroup = ({ is_open, user_submitted }: Pick<Listed, "is_open" | "user_submitted">): "open" | "submitted" | "closed" => (user_submitted ? "submitted" : is_open ? "open" : "closed");
const entryOf = (one: Listed): Entry => ({ id: one.template_id, group: templateGroup(one), title: one.title });

function Whole({ id, category, text, onSent }: { id: string; category: Category; text?: string | null; onSent: () => void }): React.ReactElement {
  const template = useTemplate(id);
  if (template === "loading") return <AreaNote>Loading…</AreaNote>;
  if (!template) return <AreaNote>Template not found or you do not have access.</AreaNote>;
  return <>{text && <p>{text}</p>}<TemplateForm template={template} category={category} onSent={onSent} /></>;
}

const Back = ({ category }: { category: Category }): React.ReactElement => <p className="ar-back"><Link to={COPY[category].to}>{COPY[category].title}</Link></p>;

/** A template that is not in the list of the member, opened from its link. */
function LinkedTemplate({ id, category }: { id: string; category: Category }): React.ReactElement {
  const template = useTemplate(id);
  if (template === "loading") return <AreaNote>Loading…</AreaNote>;
  if (!template) return <AreaNote>Template not found or you do not have access.</AreaNote>;
  const group = templateGroup({ is_open: template.is_open, user_submitted: template.user_submission !== null });
  return (
    <div className="ar">
      <AreaHead title={template.title} lede={template.description} figure={COPY[category].figure}><Back category={category} /></AreaHead>
      <div className="ar-alone">
        <p className={`ar-state is-${group}`}>{GROUPS.find(({ value }) => value === group)?.label}</p>
        <TemplateForm template={template} category={category} />
      </div>
    </div>
  );
}

function useTemplateList(endpoint: string): { list: Listed[] | "loading" | "failed"; markSent: (id: string) => void } {
  const [list, setList] = useState<Listed[] | "loading" | "failed">("loading");
  useEffect(() => {
    fetch(`${API_URL}${endpoint}`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<Listed[]>) : Promise.reject(new Error(`The list answered ${r.status}`))))
      .then(setList)
      .catch((error: unknown) => { console.error(error); setList("failed"); });
  }, [endpoint]);
  const markSent = (id: string): void => setList((now) => (Array.isArray(now) ? now.map((one) => (one.template_id === id ? { ...one, user_submitted: true } : one)) : now));
  return { list, markSent };
}

/** The surveys or the applications, with the open one beside the list. `templateId` opens the one of a link. */
export function Templates({ category, templateId = null }: { category: Category; templateId?: string | null }): React.ReactElement {
  const navigate = useNavigate();
  const copy = COPY[category];
  const { list, markSent } = useTemplateList(copy.endpoint);
  const isListed = Array.isArray(list) && list.some((one) => one.template_id === templateId);
  if (templateId && list !== "loading" && !isListed) return <LinkedTemplate key={templateId} id={templateId} category={category} />;

  const leave = (id: string): void => void navigate(category === "survey" ? { to: "/members/surveys/$templateId", params: { templateId: id } } : { to: "/members/applications/$templateId", params: { templateId: id } });
  const whole = (id: string): React.ReactElement => <Whole key={id} id={id} category={category} text={Array.isArray(list) ? list.find((one) => one.template_id === id)?.description : null} onSent={() => markSent(id)} />;
  return (
    <div className="ar">
      <AreaHead title={copy.title} lede={copy.lede} figure={copy.figure}>{templateId && <Back category={category} />}</AreaHead>
      {list === "loading" && <AreaNote>Loading…</AreaNote>}
      {list === "failed" && <AreaNote>The list could not be loaded. Try again later.</AreaNote>}
      {Array.isArray(list) && (list.length ? <Listing key={templateId} entries={list.map(entryOf)} groups={GROUPS} openId={templateId} onLeave={leave} whole={whole} /> : <AreaNote>{copy.empty}</AreaNote>)}
    </div>
  );
}
