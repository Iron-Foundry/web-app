import { useEffect, useState } from "react";
import { Paperclip } from "lucide-react";
import { isImageAttachment, ticketNumber, ticketTypeLabel, type Attachment, type TicketSummary, type Transcript } from "@/components/members/tickets/ticketTypes";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import { AreaHead, AreaNote } from "@/components/members/AreaHead";
import { Listing, type Entry } from "@/components/members/Listing";

const PETE = { npc: 3291, idle: 3948, tall: 1.2, name: "Postie Pete" };
const GROUPS = [{ value: "open", label: "Open" }, { value: "closed", label: "Closed" }, { value: "archived", label: "Archived" }];

const dayOf = (iso: string): string => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const stampOf = (iso: string): string => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

const entryOf = (ticket: TicketSummary): Entry => ({
  id: String(ticket.ticket_id), group: ticket.status, mark: ticketNumber(ticket.ticket_id), title: ticketTypeLabel(ticket.ticket_type), meta: <span>{dayOf(ticket.created_at)}</span>,
});

function File({ file }: { file: Attachment }): React.ReactElement {
  return <a href={file.url} target="_blank" rel="noopener noreferrer">{isImageAttachment(file) ? <img src={file.url} alt={file.filename} /> : <><Paperclip aria-hidden="true" />{file.filename}</>}</a>;
}

function Messages({ id }: { id: number }): React.ReactElement {
  const [transcript, setTranscript] = useState<Transcript | null | undefined>(undefined);
  useEffect(() => {
    fetch(`${API_URL}/members/me/tickets/${id}/transcript`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<Transcript>) : null))
      .then(setTranscript, () => setTranscript(null));
  }, [id]);
  if (transcript === undefined) return <AreaNote>Loading transcript…</AreaNote>;
  if (!transcript) return <AreaNote>No transcript available for this ticket.</AreaNote>;
  if (!transcript.entries.length) return <AreaNote>Transcript is empty.</AreaNote>;
  return (
    <ul className="ar-talk">
      {transcript.entries.map((entry) => (
        <li key={entry.message_id} data-bot={entry.author_is_bot || undefined}>
          <img src={entry.author_avatar_url} alt={`${entry.author_display_name} avatar`} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
          <div>
            <p className="fb-meta"><b>{entry.author_display_name}</b>{entry.author_is_bot && <span>BOT</span>}<span>{stampOf(entry.timestamp)}</span></p>
            {entry.content && <p>{entry.content}</p>}
            {entry.attachments.map((file) => <File key={file.filename} file={file} />)}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Tickets(): React.ReactElement {
  const [tickets, setTickets] = useState<TicketSummary[] | "loading" | "failed">("loading");
  useEffect(() => {
    fetch(`${API_URL}/members/me/tickets`, { headers: getAuthHeaders() })
      .then((r) => (r.ok ? (r.json() as Promise<TicketSummary[]>) : Promise.reject(new Error(`The tickets answered ${r.status}`))))
      .then(setTickets)
      .catch((error: unknown) => { console.error(error); setTickets("failed"); });
  }, []);
  const whole = (id: string): React.ReactElement => {
    const reason = Array.isArray(tickets) && tickets.find((one) => one.ticket_id === Number(id))?.close_reason;
    return <>{reason && <p><b className="ar-label">Close reason:</b> {reason}</p>}<Messages id={Number(id)} /></>;
  };
  return (
    <div className="ar">
      <AreaHead title="Your Tickets" lede="Support and application tickets you've created." figure={PETE} />
      {tickets === "loading" && <AreaNote>Loading…</AreaNote>}
      {tickets === "failed" && <AreaNote>Your tickets could not be loaded. Try again later.</AreaNote>}
      {Array.isArray(tickets) && (tickets.length ? <Listing entries={tickets.map(entryOf)} groups={GROUPS} whole={whole} /> : <AreaNote>No tickets found.</AreaNote>)}
    </div>
  );
}
