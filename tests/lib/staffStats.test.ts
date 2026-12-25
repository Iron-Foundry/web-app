import { expect, test } from "bun:test";
import { buildStaffStats } from "../../src/components/staff/tickets/stats";
import type { StaffRef, TicketSummary } from "../../src/components/staff/tickets/types";

const HELPER: StaffRef = { id: 2, display_name: "Copper Fern", avatar_url: null, is_bot: false };
const BOT: StaffRef = { id: 1, display_name: "Iron Foundry", avatar_url: null, is_bot: true };

const closedBy = (closer: StaffRef, participants: StaffRef[]): TicketSummary => ({
  ticket_id: 1, ticket_type: "general", status: "closed", created_at: "2026-12-01T10:00:00Z", closed_at: "2026-12-01T11:00:00Z",
  last_message_at: null, first_staff_response_at: null, close_reason: null, staff_note: null,
  creator: { id: 3, display_name: "maker", avatar_url: null, rsn: null }, closed_by: closer, participants,
});

test("staff stats leave out the bot", () => {
  const stats = buildStaffStats([closedBy(BOT, [HELPER, BOT]), closedBy(HELPER, [HELPER])]);
  expect(stats.map(({ id, closed, participated }) => [id, closed, participated])).toEqual([[2, 1, 2]]);
});
