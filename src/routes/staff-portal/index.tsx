import { createRoute } from "@tanstack/react-router";
import { Overview } from "@/components/staff/Overview";
import { StaffGuard } from "@/components/StaffGuard";
import { registerPage } from "@/lib/permissions";
import { staffPortalLayoutRoute } from "./_layout";

registerPage({
  id: "staff.home",
  label: "Staff Home",
  description: "Staff dashboard and clan statistics.",
});

export const staffPortalIndexRoute = createRoute({
  getParentRoute: () => staffPortalLayoutRoute,
  path: "/",
  component: () => <StaffGuard pageId="staff.home" redirectTo="/staff-portal"><Overview /></StaffGuard>,
});
