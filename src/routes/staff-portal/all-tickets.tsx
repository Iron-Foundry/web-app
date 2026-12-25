import { createRoute } from "@tanstack/react-router";
import { Tickets } from "@/components/staff/tickets/Tickets";
import { StaffGuard } from "@/components/StaffGuard";
import { registerPage } from "@/lib/permissions";
import { staffPortalLayoutRoute } from "./_layout";

registerPage({
  id: "staff.all-tickets",
  label: "Staff - All Tickets",
  description: "View all support tickets across all members.",
});

export const staffPortalAllTicketsRoute = createRoute({
  getParentRoute: () => staffPortalLayoutRoute,
  path: "/all-tickets",
  component: () => <StaffGuard pageId="staff.all-tickets" redirectTo="/staff-portal"><Tickets /></StaffGuard>,
});
