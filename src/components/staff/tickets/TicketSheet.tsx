import { AreaNote } from "@/components/members/AreaHead";
import { Details } from "@/components/staff/PortalParts";
import { useStaffCall } from "@/hooks/useStaffCall";
import { deriveFirstResponder, firstResponseMs, fmtDateTime, fmtDuration, fmtTime, resolutionMs } from "./format";
import { StaffAvatar } from "./StaffAvatar";
import { Talk } from "./Talk";
import type { TicketSummary, Transcript } from "./types";

type Person = Pick<TicketSummary["creator"], "id" | "display_name" | "avatar_url">;

const People = ({ people }: { people: Person[] }): React.ReactElement => <span className="sf-people">{people.map((one) => <StaffAvatar key={one.id} name={one.display_name} avatarUrl={one.avatar_url} />)}</span>;

/** One ticket with its times, its people, its notes and its messages. A sensitive ticket hides its notes and messages. */
export function TicketSheet({ ticket, search }: { ticket: TicketSummary; search: string }): React.ReactElement {
  const [transcript] = useStaffCall<Transcript>(`/staff/tickets/${ticket.ticket_id}/transcript`);
  const { creator, closed_by, participants, staff_note, close_reason } = ticket;
  const isSensitive = ticket.ticket_type === "sensitive";
  const messages = typeof transcript === "object" ? transcript : null;
  const first = deriveFirstResponder(ticket, messages);
  const others = participants.filter((one) => one.id !== creator.id);
  return (
    <div className="sf-sheet">
      <Details facts={[
        { label: "Opened", value: fmtDateTime(ticket.created_at) }, { label: "Closed", value: ticket.closed_at ? fmtDateTime(ticket.closed_at) : null }, { label: "First response", value: fmtDuration(firstResponseMs(ticket)) }, { label: "Resolution", value: fmtDuration(resolutionMs(ticket)) },
        { label: "Creator", value: <People people={[{ ...creator, display_name: creator.rsn ?? creator.display_name }]} /> },
        ...(closed_by ? [{ label: "Closed by", value: <People people={[closed_by]} /> }] : []),
        ...(first ? [{ label: "First reply", value: `${first.author_display_name}, ${fmtTime(first.timestamp)}` }] : []),
        ...(others.length ? [{ label: "Participants", value: <People people={others} /> }] : []),
      ]} />
      {staff_note && !isSensitive && <p className="sf-staff-note"><b>Note:</b> {staff_note}</p>}
      {close_reason && !isSensitive && <p><b className="ar-label">Close reason:</b> {close_reason}</p>}
      {isSensitive && <AreaNote>Transcript hidden for sensitive tickets.</AreaNote>}
      {!isSensitive && transcript === "loading" && <AreaNote>Loading transcript...</AreaNote>}
      {!isSensitive && transcript !== "loading" && (messages ? <Talk key={search} transcript={{ ...messages, staff_note: null }} firstId={first?.message_id ?? null} search={search} /> : <AreaNote>No transcript available.</AreaNote>)}
    </div>
  );
}
