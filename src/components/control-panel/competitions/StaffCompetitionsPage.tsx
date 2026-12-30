import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Details, type Fact } from "@/components/staff/PortalParts";
import { Button } from "@/components/ui/button";
import { fmtCompDate, fmtCompetitionLabel } from "@/lib/competitions";
import { registerPage } from "@/lib/permissions";
import type { Competition } from "@/types/competitions";
import { headingLine, LongList, type Line } from "../LongList";
import { FormOf, type Asked } from "./forms";
import { MetricMark, TrackedMetrics } from "./MetricPicker";
import { STATES, timeOf, useCompetitionGroups, type CompetitionGroups } from "./useCompetitionAdmin";

registerPage({
  id: "staff.competitions",
  label: "Staff - Competitions",
  description: "Configure which metrics are tracked per competition.",
});

const factsOf = (comp: Competition): Fact[] => [
  { label: "Metric", value: fmtCompetitionLabel(comp.metric) }, { label: "Type", value: comp.type === "team" ? "Team" : "Classic" }, { label: "Players", value: comp.participantCount },
  { label: "Starts At", value: fmtCompDate(comp.startsAt) }, { label: "Ends At", value: fmtCompDate(comp.endsAt) }, { label: "State", value: timeOf(comp) },
];
const Acts = ({ comp, ask }: { comp: Competition; ask: (asked: Asked) => void }): React.ReactElement => <div className="cp-acts"><Button variant="outline" size="sm" onClick={() => ask({ kind: "edit", comp })}>Edit</Button><Button variant="outline" size="sm" className="text-destructive" onClick={() => ask({ kind: "delete", comp })}>Delete</Button></div>;

/** The competitions under their state at the left, the open one or a form at the right. */
function List({ groups, asked, ask }: { groups: CompetitionGroups; asked: Asked; ask: (asked: Asked) => void }): React.ReactElement {
  const [open, setOpen] = useState<number | null>(null);
  const all = STATES.flatMap(([status]) => groups[status]);
  const comp = all.find((one) => one.id === open) ?? all[0];
  const line = (one: Competition): Line => ({ key: String(one.id), body: <button type="button" aria-current={one === comp && asked?.kind !== "create" ? "true" : undefined} onClick={() => { ask(null); setOpen(one.id); }}><b>{one.title}</b><MetricMark metric={one.metric} /></button> });
  return (
    <div className="cp-reader" data-detail={open !== null || asked ? "" : undefined}>
      <div className="cp-lines"><LongList size={48} openKey={open === null ? null : String(open)} lines={STATES.flatMap(([status, label]) => (groups[status].length === 0 ? [] : [headingLine(label), ...groups[status].map(line)]))} /></div>
      <section>
        <button type="button" className="cp-back" onClick={() => { ask(null); setOpen(null); }}><ArrowLeft aria-hidden="true" />All competitions</button>
        {asked ? <div className="cp-stack"><h2 className="font-rs-bold">{asked.kind === "create" ? "Create Competition" : asked.comp.title}</h2><FormOf asked={asked} onDone={() => ask(null)} /></div>
          : comp && <div className="cp-stack" key={comp.id}><h2 className="font-rs-bold">{comp.title}</h2><Details facts={factsOf(comp)} /><Acts comp={comp} ask={ask} /><TrackedMetrics comp={comp} /></div>}
      </section>
    </div>
  );
}

export function StaffCompetitionsPage(): React.ReactElement {
  const { groups, isLoading, isError } = useCompetitionGroups();
  const [asked, ask] = useState<Asked>(null);
  return (
    <div className="cp-new">
      <div className="cp-head"><div><h1>Competitions</h1></div><Button onClick={() => ask({ kind: "create" })}>Create Competition</Button></div>
      {isError && <p className="text-destructive">Failed to load the competitions.</p>}
      {isLoading ? <p>Loading...</p> : <List groups={groups} asked={asked} ask={ask} />}
    </div>
  );
}
