import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateCompetition, useDeleteCompetition, useParticipantSuggestions, useUpdateCompetition } from "@/hooks/useCompetitions";
import { fmtCompetitionLabel } from "@/lib/competitions";
import type { Competition, EditCompetitionInput } from "@/types/competitions";
import { Setting } from "../SettingsParts";
import { emptyForm, formFromComp, METRIC_GROUPS, toUtcIso, type CompFormState as Form } from "./competitionForm";
import { MetricPicker } from "./MetricPicker";
import { ParticipantInput } from "./ParticipantInput";
import { TeamBuilder } from "./TeamBuilder";
import { postMetrics } from "./useCompetitionAdmin";

/** The fields WOM keeps of a competition. The type and the players are set at the start only. */
function Fields({ form, change, isNew }: { form: Form; change: (next: Partial<Form>) => void; isNew: boolean }): React.ReactElement {
  const { data = [] } = useParticipantSuggestions();
  const names = data.map((one) => one.rsn);
  return (
    <div>
      <Setting label="Title"><Input aria-label="Title" placeholder="Competition title" value={form.title} onChange={(event) => change({ title: event.target.value })} /></Setting>
      <Setting label="Metric">
        <Select value={form.metric} onValueChange={(metric) => change({ metric })}>
          <SelectTrigger aria-label="Metric" className="w-full"><SelectValue placeholder="Select metric" /></SelectTrigger>
          <SelectContent className="max-h-72">{METRIC_GROUPS.map(({ name, metrics }) => <SelectGroup key={name}><SelectLabel>{name}</SelectLabel>{metrics.map((one) => <SelectItem key={one} value={one}>{fmtCompetitionLabel(one)}</SelectItem>)}</SelectGroup>)}</SelectContent>
        </Select>
      </Setting>
      <Setting label="Starts At"><Input type="datetime-local" aria-label="Starts At" value={form.starts_at} onChange={(event) => change({ starts_at: event.target.value })} /></Setting>
      <Setting label="Ends At"><Input type="datetime-local" aria-label="Ends At" value={form.ends_at} onChange={(event) => change({ ends_at: event.target.value })} /></Setting>
      {isNew && (
        <>
          <Setting label="Type"><div className="cp-words">{(["classic", "team"] as const).map((type) => <button key={type} type="button" aria-pressed={form.type === type} onClick={() => change({ type })}>{type === "team" ? "Team" : "Classic"}</button>)}</div></Setting>
          {form.type === "team"
            ? <Setting label="Teams"><TeamBuilder value={form.teams} onChange={(teams) => change({ teams })} suggestions={names} /></Setting>
            : <Setting label="Participants Override"><ParticipantInput value={form.participants} onChange={(participants) => change({ participants })} suggestions={names} /></Setting>}
        </>
      )}
    </div>
  );
}

type FormProps = { onDone: () => void };
const messageOf = (reason: unknown): string => (reason instanceof Error ? reason.message : "The request failed.");

export function CreateForm({ onDone }: FormProps): React.ReactElement {
  const [form, setForm] = useState<Form>(emptyForm);
  const [metrics, setMetrics] = useState<string[]>([]);
  const [error, setError] = useState("");
  const create = useCreateCompetition();
  const navigate = useNavigate();

  async function submit(): Promise<void> {
    if (!form.title || !form.metric || !form.starts_at || !form.ends_at) { setError("Title, metric, start and end time are required."); return; }
    const players = form.type === "team" ? { teams: form.teams } : form.participants.length ? { participants: form.participants } : {};
    try {
      const comp = await create.mutateAsync({ title: form.title, metric: form.metric, type: form.type, starts_at: toUtcIso(form.starts_at), ends_at: toUtcIso(form.ends_at), ...players });
      if (metrics.length) await postMetrics(comp.id, metrics);
      onDone();
      void navigate({ to: "/competitions/$compId", params: { compId: String(comp.id) }, search: { tab: undefined } });
    } catch (reason) { setError(messageOf(reason)); }
  }

  return (
    <div className="cp-stack">
      <Fields form={form} change={(next) => setForm({ ...form, ...next })} isNew />
      <section><div className="cp-welcome"><span className="font-rs-bold">Tracked Metrics</span></div><MetricPicker value={metrics} onChange={setMetrics} /></section>
      {error && <p className="text-destructive">{error}</p>}
      <div className="cp-acts"><Button onClick={() => void submit()} disabled={create.isPending}>{create.isPending ? "Creating..." : "Create"}</Button><Button variant="outline" onClick={onDone}>Cancel</Button></div>
    </div>
  );
}

/** Sends the changed fields only. */
function changesOf(form: Form, before: Form): EditCompetitionInput {
  return {
    ...(form.title !== before.title && { title: form.title }), ...(form.metric !== before.metric && { metric: form.metric }),
    ...(form.starts_at !== before.starts_at && { starts_at: toUtcIso(form.starts_at) }), ...(form.ends_at !== before.ends_at && { ends_at: toUtcIso(form.ends_at) }),
  };
}

export function EditForm({ comp, onDone }: FormProps & { comp: Competition }): React.ReactElement {
  const [form, setForm] = useState<Form>(() => formFromComp(comp));
  const [error, setError] = useState("");
  const update = useUpdateCompetition();
  async function submit(): Promise<void> {
    const data = changesOf(form, formFromComp(comp));
    try {
      if (Object.keys(data).length) await update.mutateAsync({ id: comp.id, data });
      onDone();
    } catch (reason) { setError(messageOf(reason)); }
  }
  return (
    <div className="cp-stack">
      <Fields form={form} change={(next) => setForm({ ...form, ...next })} isNew={false} />
      {error && <p className="text-destructive">{error}</p>}
      <div className="cp-acts"><Button onClick={() => void submit()} disabled={update.isPending}>{update.isPending ? "Saving..." : "Save"}</Button><Button variant="outline" onClick={onDone}>Cancel</Button></div>
    </div>
  );
}

export function DeleteForm({ comp, onDone }: FormProps & { comp: Competition }): React.ReactElement {
  const [typed, setTyped] = useState("");
  const remove = useDeleteCompetition();
  return (
    <div className="cp-stack">
      <p>This permanently deletes <b>{comp.title}</b> from WOM. This cannot be undone.</p>
      <Setting label="Type Delete to confirm"><Input aria-label="Type Delete to confirm" placeholder="Delete" value={typed} onChange={(event) => setTyped(event.target.value)} /></Setting>
      {remove.isError && <p className="text-destructive">{messageOf(remove.error)}</p>}
      <div className="cp-acts"><Button variant="destructive" disabled={typed !== "Delete" || remove.isPending} onClick={() => remove.mutate(comp.id, { onSuccess: onDone })}>{remove.isPending ? "Deleting..." : "Delete"}</Button><Button variant="outline" onClick={onDone}>Cancel</Button></div>
    </div>
  );
}

export type Asked = { kind: "create" } | { kind: "edit" | "delete"; comp: Competition } | null;

export function FormOf({ asked, onDone }: FormProps & { asked: NonNullable<Asked> }): React.ReactElement {
  if (asked.kind === "create") return <CreateForm onDone={onDone} />;
  return asked.kind === "edit" ? <EditForm key={asked.comp.id} comp={asked.comp} onDone={onDone} /> : <DeleteForm key={asked.comp.id} comp={asked.comp} onDone={onDone} />;
}
