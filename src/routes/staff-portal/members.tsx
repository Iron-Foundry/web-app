import { createRoute } from "@tanstack/react-router";
import { Members } from "@/components/staff/Members";
import { StaffGuard } from "@/components/StaffGuard";
import { registerPage } from "@/lib/permissions";
import { staffPortalLayoutRoute } from "./_layout";

registerPage({
  id: "staff.members",
  label: "Staff - Members",
  description: "View and manage clan member roster.",
});

export const staffPortalMembersRoute = createRoute({
  getParentRoute: () => staffPortalLayoutRoute,
  path: "/members",
  component: () => <StaffGuard pageId="staff.members" redirectTo="/staff-portal"><Members /></StaffGuard>,
});
