import { useMemo, useState } from "react";
import { toast } from "sonner";
import { DraftSetup } from "@/components/frenzy/admin/DraftSetup";
import { EventDetailHeader } from "@/components/frenzy/admin/EventDetailHeader";
import { FrenzyDiscordCard } from "@/components/frenzy/admin/FrenzyDiscordCard";
import { FrenzyFeedWebhookEditor } from "@/components/frenzy/admin/FrenzyFeedWebhookEditor";
import { FrenzyRulesEditor } from "@/components/frenzy/admin/FrenzyRulesEditor";
import { FrenzyTrustedSourcesEditor } from "@/components/frenzy/admin/FrenzyTrustedSourcesEditor";
import { SignupManager } from "@/components/frenzy/admin/SignupManager";
import { TeamManager } from "@/components/frenzy/admin/TeamManager";
import { TemplateEditor } from "@/components/frenzy/admin/TemplateEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useActiveBoard, useActiveEvent } from "@/hooks/useFrenzy";
import { useCreateEvent, useDeleteEvent, useEvent, usePatchEvent } from "@/hooks/useFrenzyEvents";
import { useDeleteTemplate, useTemplate, useTemplates } from "@/hooks/useFrenzyTemplates";
import { cardEntries } from "@/lib/frenzyCardEntries";
import { formatLocalDateTime, localInputToIso, toLocalInput } from "@/lib/localDateTime";
import type { FrenzyEventDetail, FrenzyEventSummary } from "@/types/frenzy";
import { Setting } from "../SettingsParts";
import type { QueueProps } from "./Submissions";

const fail = (reason: unknown): void => { toast.error(String(reason)); };
export const datesOf = ({ starts_at, ends_at }: FrenzyEventSummary): string => (starts_at ? `${formatLocalDateTime(starts_at)} - ${ends_at ? formatLocalDateTime(ends_at) : "ongoing"}` : "No dates set");

/** What the submissions of an event need. The card items are known for the active event only. */
export function useQueueOf(event: FrenzyEventSummary): QueueProps {
  const { data: active } = useActiveEvent();
  const { data: detail } = useEvent(event.id);
  const isActive = active?.id === event.id;
  const { data: board } = useActiveBoard(isActive);
  const items = useMemo(() => (isActive && board ? cardEntries(board).filter((one) => one.kind === "item") : []), [isActive, board]);
  return { eventId: event.id, teams: detail?.teams ?? [], items };
}

function EventSettings({ event, detail, onGone }: { event: FrenzyEventSummary; detail: FrenzyEventDetail | undefined; onGone: () => void }): React.ReactElement {
  const { data: templates } = useTemplates();
  const patch = usePatchEvent();
  const remove = useDeleteEvent();
  const [form, setForm] = useState({ name: event.name, wom: String(event.wom_comp_id ?? ""), starts: toLocalInput(event.starts_at), ends: toLocalInput(event.ends_at) });
  const change = (next: Partial<typeof form>): void => setForm((old) => ({ ...old, ...next }));
  const save = (): void => patch.mutate({ id: event.id, data: { name: form.name || undefined, wom_comp_id: form.wom ? Number(form.wom) : null, starts_at: localInputToIso(form.starts), ends_at: localInputToIso(form.ends) } }, { onSuccess: () => toast.success("Event saved."), onError: fail });
  function drop(): void {
    if (!confirm(`Delete event "${event.name}"? All team data will be lost.`)) return;
    remove.mutate(event.id, { onSuccess: () => { toast.success("Event deleted."); onGone(); }, onError: fail });
  }
  return (
    <div className="cp-stack">
      <div className="cp-eventhead"><EventDetailHeader event={event} signupsOpen={detail?.signups_open ?? event.signups_open} onBack={onGone} onSave={save} saving={patch.isPending} onSynced={(from, to) => change({ ...(from && { starts: toLocalInput(from) }), ...(to && { ends: toLocalInput(to) }) })} onCreated={(id) => change({ wom: String(id) })} /></div>
      <div>
        <Setting label="Event name"><Input aria-label="Event name" value={form.name} onChange={(one) => change({ name: one.target.value })} /></Setting>
        <Setting label="Template"><span className="text-foreground">{templates?.find((one) => one.id === event.template_id)?.name ?? "Unknown"}</span></Setting>
        <Setting label="WOM Competition ID"><Input type="number" aria-label="WOM Competition ID" placeholder="e.g. 90513" value={form.wom} onChange={(one) => change({ wom: one.target.value })} /></Setting>
        <Setting label="Starts at"><Input type="datetime-local" aria-label="Starts at" value={form.starts} onChange={(one) => change({ starts: one.target.value })} /></Setting>
        <Setting label="Ends at"><Input type="datetime-local" aria-label="Ends at" value={form.ends} onChange={(one) => change({ ends: one.target.value })} /></Setting>
        <Setting label="Delete event" hint={event.is_active ? "Deactivate before deleting." : undefined}><Button variant="outline" size="sm" className="text-destructive" disabled={event.is_active || remove.isPending} onClick={drop}>Delete Event</Button></Setting>
      </div>
    </div>
  );
}

export const EVENT_PARTS = ["Settings", "Signups", "Draft", "Teams", "Rules and feed", "Discord"] as const;
export type EventPart = (typeof EVENT_PARTS)[number];

/** One part of an event. */
export function EventPartBody({ event, part, onGone }: { event: FrenzyEventSummary; part: EventPart; onGone: () => void }): React.ReactElement {
  const { data: detail } = useEvent(event.id);
  if (part === "Settings") return <EventSettings key={event.id} event={event} detail={detail} onGone={onGone} />;
  if (part === "Signups") return <SignupManager eventId={event.id} />;
  if (part === "Draft") return <DraftSetup eventId={event.id} />;
  if (part === "Discord") return <FrenzyDiscordCard eventId={event.id} />;
  if (!detail) return <p>Loading...</p>;
  if (part === "Teams") return <TeamManager event={detail} />;
  return <div className="cp-stack"><FrenzyRulesEditor eventId={event.id} rules={detail.rules} /><FrenzyTrustedSourcesEditor eventId={event.id} trusted={detail.trusted_sources} /><FrenzyFeedWebhookEditor eventId={event.id} url={detail.feed_webhook_url} /></div>;
}

export function NewEvent({ onDone }: { onDone: () => void }): React.ReactElement {
  const { data: templates = [] } = useTemplates();
  const create = useCreateEvent();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState("");
  return (
    <div>
      <Setting label="Name"><Input aria-label="Name" placeholder="Event name" value={name} onChange={(event) => setName(event.target.value)} /></Setting>
      <Setting label="Template"><Select value={template} onValueChange={setTemplate}><SelectTrigger aria-label="Template" className="w-full"><SelectValue placeholder="Select template..." /></SelectTrigger><SelectContent>{templates.map((one) => <SelectItem key={one.id} value={String(one.id)}>{one.name}</SelectItem>)}</SelectContent></Select></Setting>
      <div className="cp-acts"><Button size="sm" disabled={!name.trim() || !template || create.isPending} onClick={() => create.mutate({ name: name.trim(), template_id: Number(template) }, { onSuccess: () => { toast.success("Event created."); onDone(); }, onError: fail })}>Create</Button><Button size="sm" variant="ghost" onClick={onDone}>Cancel</Button></div>
    </div>
  );
}

/** The template editor over the full width. `null` is a new template. */
export function TemplateBody({ id, onDone }: { id: number | null; onDone: () => void }): React.ReactElement {
  const { data, isLoading } = useTemplate(id ?? 0);
  return id !== null && isLoading ? <p>Loading template...</p> : <TemplateEditor key={id} template={id === null ? undefined : data} onSaved={onDone} onCancel={onDone} />;
}

/** The templates with their version, their last update, Edit and Delete. */
export function TemplateLines({ open }: { open: (id: number) => void }): React.ReactElement {
  const { data: templates, isLoading } = useTemplates();
  const remove = useDeleteTemplate();
  if (isLoading) return <p>Loading...</p>;
  if (!templates?.length) return <p>No templates yet. Create one to get started.</p>;
  return (
    <ul className="cp-templates">{templates.map((one) => (
      <li key={one.id}><div><b>{one.name}</b><span>Version {one.version_number}, updated {new Date(one.updated_at).toLocaleDateString()}</span>{one.description && <span>{one.description}</span>}</div>
        <div className="cp-acts"><Button size="sm" variant="outline" onClick={() => open(one.id)}>Edit</Button><Button size="sm" variant="ghost" className="text-destructive" disabled={remove.isPending} onClick={() => { if (confirm(`Delete template "${one.name}"? This cannot be undone.`)) remove.mutate(one.id, { onSuccess: () => toast.success("Template deleted."), onError: fail }); }}>Delete</Button></div></li>
    ))}</ul>
  );
}
