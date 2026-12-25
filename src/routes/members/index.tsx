import { createRoute } from "@tanstack/react-router";
import { Dashboard } from "@/components/members/Dashboard";
import { useMember } from "@/hooks/useMember";
import { membersLayoutRoute } from "./_layout";

export const membersDashboardRoute = createRoute({
  getParentRoute: () => membersLayoutRoute,
  path: "/",
  component: DashboardPage,
});

function DashboardPage(): React.ReactElement | null {
  const member = useMember();
  return member && <Dashboard member={member} />;
}
