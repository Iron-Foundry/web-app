import { createRoute } from "@tanstack/react-router";
import { Tickets } from "@/components/members/tickets/Tickets";
import { registerPage } from "@/lib/permissions";
import { membersLayoutRoute } from "./_layout";

registerPage({
  id: "members.tickets",
  label: "Tickets",
  description: "Member support ticket list.",
});

export const membersTicketsRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/tickets",
  component: Tickets,
});
