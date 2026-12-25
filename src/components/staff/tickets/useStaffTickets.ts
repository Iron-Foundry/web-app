import { useEffect, useState } from "react";
import { API_URL, getAuthHeaders } from "@/context/AuthContext";
import type { TicketSummary } from "./types";

/**
 * The newest 200 tickets that match, "loading" until the first answer, or "failed".
 * The server searches, because the page does not hold the transcripts.
 */
export function useStaffTickets(status: string, search: string): TicketSummary[] | "loading" | "failed" {
  const [tickets, setTickets] = useState<TicketSummary[] | "loading" | "failed">("loading");

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ limit: "200" });
    if (status) params.set("status", status);
    if (search) params.set("search", search);
    fetch(`${API_URL}/staff/tickets?${params.toString()}`, { headers: getAuthHeaders(), signal: controller.signal })
      .then((r) => (r.ok ? (r.json() as Promise<TicketSummary[]>) : Promise.reject(new Error(`/staff/tickets answered ${r.status}`))))
      .then(setTickets)
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error(error);
        setTickets("failed");
      });
    return () => controller.abort();
  }, [status, search]);

  return tickets;
}
