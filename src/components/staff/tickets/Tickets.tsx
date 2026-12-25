import { useState } from "react";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { Section } from "@/components/members/Section";
import { Bars, Facts, type Fact } from "@/components/staff/PortalParts";
import { Reader } from "@/components/staff/Reader";
import type { BriefEntry } from "@/components/staff/sortEntries";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { SEARCH_SETTLE_MS, useDebounce } from "@/hooks/useDebounce";
import { avgResolutionTime, firstResponseMs, fmtDateTime, fmtDuration, fmtType } from "./format";
import { StaffAvatar } from "./StaffAvatar";
import { StaffDetailSheet } from "./StaffDetailSheet";
import { buildResolutionData, buildStaffStats, buildTypeData } from "./stats";
import { TicketFilters } from "./TicketFilters";
import { TicketSheet } from "./TicketSheet";
import type { StaffStat, TicketSummary } from "./types";
import { useStaffTickets } from "./useStaffTickets";

const PETE = { npc: 3291, idle: 3948, tall: 1.2, name: "Postie Pete" };
const GROUPS = [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }];
const DAY_MS = 86_400_000;

const markOf = ({ ticket_id }: TicketSummary): string => `#${String(ticket_id).padStart(4, "0")}`;
const creatorOf = ({ creator }: TicketSummary): string => creator.rsn ?? creator.display_name;
const entryOf = (ticket: TicketSummary): BriefEntry => ({
  id: String(ticket.ticket_id), sortName: String(ticket.ticket_id), brief: creatorOf(ticket), group: ticket.status, mark: markOf(ticket), title: fmtType(ticket.ticket_type),
  meta: <><span>{creatorOf(ticket)}</span><span>{fmtDateTime(ticket.created_at)}</span></>,
});

function factsOf(tickets: TicketSummary[]): Fact[] {
  const open = tickets.filter((one) => one.status === "open").length;
  const waits = tickets.map(firstResponseMs).filter((ms) => ms !== null);
  return [
    { label: "Total", value: tickets.length }, { label: "Open", value: open }, { label: "Closed", value: tickets.length - open }, { label: "Avg 1st Response", value: fmtDuration(waits.length ? waits.reduce((sum, ms) => sum + ms, 0) / waits.length : null) },
    { label: "Avg Resolution", value: avgResolutionTime(tickets) }, { label: "Staff Involved", value: buildStaffStats(tickets).length },
  ];
}

/** The tickets by type and by time to close, and the staff who answered them. The counts by status stand in the facts. */
function Statistics({ tickets, onOpen }: { tickets: TicketSummary[]; onOpen: (ticket: TicketSummary) => void }): React.ReactElement {
  const [staff, setStaff] = useState<StaffStat | null>(null);
  return (
    <div className="mb-three sf-statistics">
      <Section title="By Type"><Bars bars={buildTypeData(tickets).map(({ type, count }) => ({ key: type, label: type, count }))} /></Section>
      <Section title="Resolved In"><Bars bars={buildResolutionData(tickets).map(({ bucket, count }) => ({ key: bucket, label: bucket, count }))} /></Section>
      <Section title="Staff Performance">
        <table className="sf-table">
          <thead><tr><th>Staff</th><th>Closed</th><th>Participated</th><th>Avg Close</th></tr></thead>
          <tbody>{buildStaffStats(tickets).map((one) => <tr key={one.id} onClick={() => setStaff(one)}><td><button type="button"><StaffAvatar name={one.display_name} avatarUrl={one.avatar_url} /></button></td><td>{one.closed}</td><td>{one.participated}</td><td>{fmtDuration(one.avgCloseMs)}</td></tr>)}</tbody>
        </table>
      </Section>
      <StaffDetailSheet stat={staff} tickets={tickets} onClose={() => setStaff(null)} onOpenTicket={(ticket) => { setStaff(null); onOpen(ticket); }} />
    </div>
  );
}

/** The newest tickets with their filters, and the figures of the ones the filters leave. */
export function Tickets(): React.ReactElement {
  const [text, setText] = useState("");
  const search = useDebounce(text.trim(), SEARCH_SETTLE_MS);
  const [status, setStatus] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [open, setOpen] = useState<TicketSummary | null>(null);
  const tickets = useStaffTickets(status, search);
  const found = (Array.isArray(tickets) ? tickets : [])
    .filter(({ created_at }) => (!from || Date.parse(created_at) >= Date.parse(from)) && (!to || Date.parse(created_at) < Date.parse(to) + DAY_MS))
    .sort((a, b) => b.ticket_id - a.ticket_id);
  const sheet = (id: string): React.ReactElement => <TicketSheet key={id} ticket={found.find((one) => String(one.ticket_id) === id)!} search={search} />;
  return (
    <div className="ar sf">
      <AreaHead title="All Tickets" lede={`${found.length} ticket${found.length === 1 ? "" : "s"}${status ? ` · ${status}` : ""}`} figure={PETE} />
      <Facts facts={factsOf(found)} />
      <div className="sf-filters"><TicketFilters search={text} onSearch={setText} dateFrom={from} onDateFrom={setFrom} dateTo={to} onDateTo={setTo} statusFilter={status} onStatusFilter={setStatus} /></div>
      {tickets === "loading" && <AreaNote>Loading...</AreaNote>}
      {tickets === "failed" && <AreaNote>The tickets could not be loaded. Try again later.</AreaNote>}
      {Array.isArray(tickets) && !found.length && <AreaNote>No tickets found.</AreaNote>}
      {found.length > 0 && <><Reader entries={found.map(entryOf)} heads={["Ticket", "Creator", "Status"]} groups={GROUPS} whole={sheet} /><Statistics tickets={found} onOpen={setOpen} /></>}
      <Dialog open={open !== null} onOpenChange={() => setOpen(null)}>
        <DialogContent className="fb-dialog ar sf sm:max-w-2xl" aria-describedby={undefined}>
          {open && <><DialogHeader><DialogTitle className="font-rs-bold text-2xl"><span className="ar-mark">{markOf(open)}</span>{fmtType(open.ticket_type)}</DialogTitle></DialogHeader><TicketSheet key={open.ticket_id} ticket={open} search={search} /></>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
